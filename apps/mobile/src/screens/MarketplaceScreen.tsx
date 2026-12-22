import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { ApiError, type PesaRouteApiClient } from "../api/client";
import {
  EmptyState,
  ErrorState,
  GoalChip,
  LoadingState,
  PremiumCard,
  PrimaryButton,
  SecondaryButton,
  TrustBadge,
  useMaliText
} from "../components/maliprime";
import { useTheme, type Theme } from "../theme/ThemeProvider";
import { DiagonalSection } from "../components/DiagonalSection";
import type { AuthCredentials, MarketplaceProduct } from "../types";

type MarketView = "home" | "list" | "detail" | "compare" | "watchlist" | "brief";

type Props = {
  apiClient: PesaRouteApiClient;
  auth: AuthCredentials | null;
  onRequestAuth: () => void;
};

const TYPE_FILTERS = [
  { value: "", label: "All" },
  { value: "money_market_fund", label: "Money market" },
  { value: "sacco_deposit", label: "SACCO" },
  { value: "treasury_bill", label: "T-bill" },
  { value: "fixed_deposit", label: "Fixed deposit" }
];
const FINDER_GOALS = ["emergency_fund", "first_investment", "school_fees", "land_deposit", "retirement", "chama_sacco", "diaspora_investing"];
const TIMELINES = ["within_3_months", "3_to_12_months", "1_to_3_years", "over_3_years"];
const ACCESS_NEEDS = ["same_day", "within_days", "can_wait"];
const SACCO_TYPES = new Set(["sacco_deposit", "sacco_share_capital"]);
const PURPOSE_TYPE: Record<string, string> = {
  emergency_fund: "money_market_fund",
  school_fees: "money_market_fund",
  land_deposit: "money_market_fund",
  chama_sacco: "sacco_deposit"
};

const DISCLAIMER =
  "Educational information only. PesaRoute does not hold money, execute investments, recommend providers, or promise returns. Verify with the provider, regulator, and a licensed professional before committing money.";

function label(v: string): string {
  const words = v.replace(/_/g, " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

function readableError(error: unknown, fallback: string): string {
  if (error instanceof ApiError) {
    if (error.status === 401) return "Your session has expired. Sign in again to continue.";
    if (error.status === 403) return "This action is not available for your account.";
    if (error.status === 404) return "That item is no longer available.";
    if (error.status === 429) return "Too many requests were sent. Wait a moment, then try again.";
    if (error.status && error.status >= 500) return "PesaRoute is temporarily unavailable. Try again shortly.";
    const detail = error.message.toLowerCase();
    if (detail.includes("abort")) return "The request took too long. Check your connection and try again.";
    if (detail.includes("network") || detail.includes("fetch")) return "PesaRoute could not connect. Check your internet connection and try again.";
  }
  return fallback;
}

export function MarketplaceScreen({ apiClient, auth, onRequestAuth }: Props) {
  const t = useTheme();
  const s = useMemo(() => makeStyles(t), [t]);
  const mt = useMaliText();
  const [view, setView] = useState<MarketView>("home");
  const [products, setProducts] = useState<MarketplaceProduct[]>([]);
  const [selected, setSelected] = useState<Record<string, unknown> | null>(null);
  const [compareSlugs, setCompareSlugs] = useState<string[]>([]);
  const [compareRows, setCompareRows] = useState<Array<Record<string, unknown>>>([]);
  const [watchlist, setWatchlist] = useState<Array<Record<string, unknown>>>([]);
  const [brief, setBrief] = useState<Record<string, unknown> | null>(null);
  const [netCalc, setNetCalc] = useState<Record<string, unknown> | null>(null);
  const [saccoScore, setSaccoScore] = useState<Record<string, unknown> | null>(null);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [purpose, setPurpose] = useState("emergency_fund");
  const [timeline, setTimeline] = useState("3_to_12_months");
  const [accessNeed, setAccessNeed] = useState("within_days");
  const [showTimingAndAccess, setShowTimingAndAccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [actionBusy, setActionBusy] = useState<string | null>(null);
  const listRequestId = useRef(0);

  const loadList = useCallback(async () => {
    const requestId = ++listRequestId.current;
    setLoading(true);
    setError(null);
    try {
      const params: Record<string, string> = { sort: "name" };
      if (search) params.search = search;
      if (type) params.product_type = type;
      const res = await apiClient.marketplaceProducts(params);
      if (requestId !== listRequestId.current) return;
      setProducts(res.results);
    } catch (e) {
      if (requestId === listRequestId.current) setError(readableError(e, "Could not load products. Try again."));
    } finally {
      if (requestId === listRequestId.current) setLoading(false);
    }
  }, [apiClient, search, type]);

  useEffect(() => {
    if (view === "list") {
      const timer = setTimeout(() => void loadList(), 250);
      return () => {
        clearTimeout(timer);
        listRequestId.current += 1;
      };
    }
  }, [view, loadList]);

  function findProducts() {
    setType(PURPOSE_TYPE[purpose] ?? "");
    setView("list");
  }

  async function openDetail(slug: string) {
    setLoading(true);
    setError(null);
    setNetCalc(null);
    setSaccoScore(null);
    try {
      const product = await apiClient.marketplaceProduct(slug);
      setSelected(product);
      setView("detail");
      if (SACCO_TYPES.has(String(product.product_type))) {
        setSaccoScore(await apiClient.marketplaceSaccoScore(slug));
      }
    } catch (e) {
      setError(readableError(e, "Could not open this product. Try again."));
    } finally {
      setLoading(false);
    }
  }

  async function runNetAfterTax() {
    if (!selected || actionBusy) return;
    setActionBusy("estimate");
    setError(null);
    try {
      const result = await apiClient.marketplaceNetAfterTax({
        initial_amount: "100000",
        timeline_months: 12,
        annual_yield: selected.annual_yield ?? "10",
        yield_treatment: selected.yield_type === "net_of_management_fee" ? "net_of_management_fee" : "unknown",
        management_fee: selected.management_fee_rate ?? "0",
        withholding_tax_rate: "15"
      });
      setNetCalc(result);
    } catch (e) {
      setError(readableError(e, "The estimate could not be calculated. Try again."));
    } finally {
      setActionBusy(null);
    }
  }

  function toggleCompare(slug: string) {
    setCompareSlugs((prev) => (prev.includes(slug) ? prev.filter((s) => s !== slug) : prev.length >= 4 ? prev : [...prev, slug]));
  }

  async function runCompare() {
    if (compareSlugs.length < 2) return;
    setLoading(true);
    try {
      const data = await apiClient.marketplaceCompare(compareSlugs);
      setCompareRows((data.rows as Array<Record<string, unknown>>) ?? []);
      setView("compare");
    } catch (e) {
      setError(readableError(e, "The comparison could not be loaded. Try again."));
    } finally {
      setLoading(false);
    }
  }

  async function loadWatchlist() {
    if (!auth) {
      onRequestAuth();
      return;
    }
    setLoading(true);
    try {
      setWatchlist(await apiClient.listWatchlist(auth));
      setView("watchlist");
    } catch (e) {
      setError(readableError(e, "Could not load your watchlist. Try again."));
    } finally {
      setLoading(false);
    }
  }

  async function loadBrief() {
    if (!auth) {
      onRequestAuth();
      return;
    }
    setLoading(true);
    try {
      setBrief(await apiClient.personalBrief(auth));
      setView("brief");
    } catch (e) {
      setError(readableError(e, "Could not load your money brief. Try again."));
    } finally {
      setLoading(false);
    }
  }

  async function watch() {
    if (!auth || !selected) {
      onRequestAuth();
      return;
    }
    if (actionBusy) return;
    setActionBusy("watch");
    setError(null);
    try {
      await apiClient.addToWatchlist(String(selected.slug), "", auth);
      setNotice("Added to your watchlist.");
    } catch (e) {
      setError(readableError(e, "Could not add this product to your watchlist. Try again."));
    } finally {
      setActionBusy(null);
    }
  }

  async function journal() {
    if (!auth || !selected) {
      onRequestAuth();
      return;
    }
    if (actionBusy) return;
    setActionBusy("journal");
    setError(null);
    try {
      await apiClient.saveProductToJournal(String(selected.slug), "Considering this product.", auth);
      setNotice("Saved to your private journal with assumptions.");
    } catch (e) {
      setError(readableError(e, "Could not save this product to your journal. Try again."));
    } finally {
      setActionBusy(null);
    }
  }

  async function review() {
    if (!auth || !selected) {
      onRequestAuth();
      return;
    }
    if (actionBusy) return;
    setActionBusy("review");
    setError(null);
    try {
      await apiClient.requestProductReview(String(selected.slug), { question: "Please review my assumptions.", goal: "first_investment" }, auth);
      setNotice("Review requested. Amount shared as a range; access expires automatically.");
    } catch (e) {
      setError(readableError(e, "Could not request a review. Try again."));
    } finally {
      setActionBusy(null);
    }
  }

  async function removeWatchlistItem(id: number) {
    if (!auth || actionBusy) return;
    setActionBusy(`remove-${id}`);
    setError(null);
    try {
      await apiClient.removeFromWatchlist(id, auth);
      await loadWatchlist();
    } catch (e) {
      setError(readableError(e, "Could not remove this product. Try again."));
    } finally {
      setActionBusy(null);
    }
  }

  // --- renders ---------------------------------------------------------------

  function card(p: MarketplaceProduct) {
    const isSacco = SACCO_TYPES.has(p.product_type);
    const freshness = String(p.freshness_status ?? "unknown");
    const sourceLabel = p.source_confidence === "official" ? "Official source" : "Provider-reported source";
    return (
      <PremiumCard key={p.slug}>
        <Text style={mt.sectionTitle}>{p.name}</Text>
        <View style={s.sourceLine}>
          <View
            style={[
              s.sourceDot,
              freshness === "fresh" && s.sourceDotFresh,
              freshness === "stale" && s.sourceDotStale
            ]}
          />
          <Text numberOfLines={1} style={s.sourceText}>
            Freshness {freshness} · {sourceLabel}{p.current_rate?.snapshot_date ? ` · ${p.current_rate.snapshot_date}` : ""}
          </Text>
        </View>
        <Text style={s.muted}>{p.provider_name ?? "Provider not listed"} · {p.currency}</Text>
        <View style={s.row}>
          <TrustBadge tone={p.freshness_status === "stale" ? "danger" : p.freshness_status === "fresh" ? "emerald" : "muted"}>
            {p.freshness_status}
          </TrustBadge>
          <TrustBadge tone="muted">{p.source_confidence === "official" ? "Official source" : "Provider-reported"}</TrustBadge>
          {p.mpesa_paybill_available ? <TrustBadge tone="emerald">M-Pesa</TrustBadge> : null}
        </View>
        {isSacco ? (
          <Text style={s.body}>
            Dividend {p.dividend_rate_latest ?? "-"}% · Deposit interest {p.interest_on_deposits_latest ?? "-"}% · DD score {p.sacco_due_diligence_score ?? "-"}/100
          </Text>
        ) : p.annual_yield ? (
          <Text style={s.body}>{p.annual_yield}% annual yield{p.current_rate ? ` · as of ${p.current_rate.snapshot_date}` : ""}</Text>
        ) : (
          <Text style={s.warn}>Latest rate unavailable. Use a custom educational rate.</Text>
        )}
        <View style={s.row}>
          <SecondaryButton onPress={() => openDetail(p.slug)}>Details</SecondaryButton>
          <GoalChip active={compareSlugs.includes(p.slug)} label={compareSlugs.includes(p.slug) ? "In compare" : "Compare"} onPress={() => toggleCompare(p.slug)} />
        </View>
      </PremiumCard>
    );
  }

  function renderHome() {
    return (
      <View style={s.stack}>
        <DiagonalSection position={FINDER_GOALS.indexOf(purpose) / (FINDER_GOALS.length - 1)}>
          <View style={s.stack}>
            <Text style={mt.title}>Compare evidence against the job your money must do.</Text>
            <Text style={mt.subtitle}>Set the purpose, then inspect two to four products. PesaRoute never picks a winner.</Text>
          </View>
        </DiagonalSection>
        <View style={s.requirementBlock}>
          <Text style={mt.sectionTitle}>What must this money do?</Text>
          <Text style={s.muted}>Purpose</Text>
          <View style={s.chips}>
            {FINDER_GOALS.slice(0, 5).map((goal) => <GoalChip key={goal} active={purpose === goal} label={label(goal)} onPress={() => setPurpose(goal)} />)}
          </View>
          <Pressable accessibilityRole="button" accessibilityState={{ expanded: showTimingAndAccess }} onPress={() => setShowTimingAndAccess((current) => !current)} style={({ pressed }) => [s.requirementSummary, pressed && s.pressed]}>
            <View>
              <Text style={s.requirementSummaryLabel}>Timing and access</Text>
              <Text style={s.requirementSummaryValue}>{label(timeline)} · {label(accessNeed)}</Text>
            </View>
            <Text style={s.savedLink}>{showTimingAndAccess ? "Done" : "Change"}</Text>
          </Pressable>
          {showTimingAndAccess ? (
            <>
              <Text style={s.muted}>When might you need it?</Text>
              <View style={s.chips}>
                {TIMELINES.map((value) => <GoalChip key={value} active={timeline === value} label={label(value)} onPress={() => setTimeline(value)} />)}
              </View>
              <Text style={s.muted}>Access you need</Text>
              <View style={s.chips}>
                {ACCESS_NEEDS.map((value) => <GoalChip key={value} active={accessNeed === value} label={label(value)} onPress={() => setAccessNeed(value)} />)}
              </View>
            </>
          ) : null}
        </View>
        <PrimaryButton onPress={findProducts}>Find products worth comparing</PrimaryButton>
        <View style={s.savedLinks}>
          <Pressable accessibilityRole="button" onPress={loadBrief} style={({ pressed }) => [s.savedAction, pressed && s.pressed]}>
            <Text style={s.savedLink}>Comparison Brief</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={loadWatchlist} style={({ pressed }) => [s.savedAction, pressed && s.pressed]}>
            <Text style={s.savedLink}>Shortlist</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  function renderList() {
    return (
      <View style={s.stack}>
        <Text style={mt.sectionTitle}>Products worth inspecting</Text>
        <Text style={s.muted}>Select two to four products that could serve the same purpose. Missing data remains visible.</Text>
        <TextInput
          style={s.input}
          value={search}
          onChangeText={setSearch}
          maxLength={120}
          autoCapitalize="none"
          returnKeyType="search"
          placeholder="Search product or provider"
          placeholderTextColor={t.colors.textTertiary}
        />
        <View style={s.chips}>
          {TYPE_FILTERS.map((f) => (
            <GoalChip key={f.value} active={type === f.value} label={f.label} onPress={() => setType(f.value)} />
          ))}
        </View>
        {compareSlugs.length >= 2 ? <PrimaryButton onPress={runCompare}>Compare {compareSlugs.length} products</PrimaryButton> : <Text style={s.muted}>{compareSlugs.length}/4 selected · add at least two</Text>}
        {loading ? <LoadingState label="Loading products..." /> : error ? null : products.length === 0 ? <EmptyState title="No products" body="Try a different search or filter." /> : products.map(card)}
        <SecondaryButton onPress={() => setView("home")}>Back</SecondaryButton>
      </View>
    );
  }

  function renderDetail() {
    if (!selected) return null;
    const isSacco = SACCO_TYPES.has(String(selected.product_type));
    return (
      <View style={s.stack}>
        <Text style={mt.sectionTitle}>{String(selected.name)}</Text>
        <Text style={s.muted}>{String(selected.provider_name ?? "")} · {String(selected.currency)}</Text>
        {notice ? <PremiumCard tone="success"><Text style={s.body}>{notice}</Text></PremiumCard> : null}

        {!isSacco ? (
          <PremiumCard>
            <Text style={mt.sectionTitle}>Net-after-tax estimate</Text>
            <Text style={s.muted}>Educational, KES 100,000 over 12 months, 15% withholding tax on growth.</Text>
            <PrimaryButton disabled={actionBusy !== null} onPress={runNetAfterTax}>{actionBusy === "estimate" ? "Estimating..." : "Estimate"}</PrimaryButton>
            {netCalc ? (
              <Text style={s.body}>
                Gross KES {String(netCalc.gross_estimate)} · Fee KES {String(netCalc.fee_estimate)} · Tax KES {String(netCalc.tax_estimate)} · Net KES {String(netCalc.net_estimated_total_value)}
              </Text>
            ) : null}
          </PremiumCard>
        ) : null}

        {isSacco && saccoScore ? (
          <PremiumCard>
            <Text style={mt.sectionTitle}>SACCO due-diligence score: {String(saccoScore.score)}/100</Text>
            <Text style={s.muted}>{String(saccoScore.note)}</Text>
          </PremiumCard>
        ) : null}

        <SecondaryButton disabled={actionBusy !== null} onPress={watch}>{actionBusy === "watch" ? "Saving..." : "Save to watchlist"}</SecondaryButton>
        <SecondaryButton disabled={actionBusy !== null} onPress={journal}>{actionBusy === "journal" ? "Saving..." : "Save to journal"}</SecondaryButton>
        <SecondaryButton disabled={actionBusy !== null} onPress={review}>{actionBusy === "review" ? "Requesting..." : "Request professional review"}</SecondaryButton>
        <SecondaryButton onPress={() => setView("list")}>Back to products</SecondaryButton>
      </View>
    );
  }

  function renderCompare() {
    const rows = compareRows.map((row) => ({ row, product: row.product as MarketplaceProduct }));
    const dimensions = [
      { label: "Displayed annual rate", value: (product: MarketplaceProduct) => product.annual_yield ? `${product.annual_yield}%` : "Not published - verify" },
      { label: "Withdrawal or access", value: (product: MarketplaceProduct) => product.withdrawal_timeline || "Not published - verify" },
      { label: "Management fee", value: (product: MarketplaceProduct) => product.management_fee_rate ? `${product.management_fee_rate}%` : "Not published - verify" },
      { label: "Minimum amount", value: (product: MarketplaceProduct) => product.minimum_amount ? `KES ${product.minimum_amount}` : "Not published - verify" },
      { label: "Risk and liquidity", value: (product: MarketplaceProduct) => `${label(product.risk_level)} risk · ${label(product.liquidity_level)} liquidity` },
      { label: "Source and review status", value: (product: MarketplaceProduct) => `${label(product.source_confidence)} · ${label(product.freshness_status)}` },
      { label: "Source date", value: (product: MarketplaceProduct) => product.current_rate?.snapshot_date ?? "Not published - verify" }
    ];
    return (
      <View style={s.stack}>
        <Text style={mt.title}>Compare the evidence, not only the rates.</Text>
        <Text style={s.muted}>Purpose: {label(purpose)} · Timeline: {label(timeline)} · Access: {label(accessNeed)}</Text>
        <View style={s.compareNames}>
          {rows.map(({ product }) => <Text key={product.slug} style={s.compareName}>{product.name}</Text>)}
        </View>
        {dimensions.map((dimension) => (
          <View key={dimension.label} style={s.dimension}>
            <Text style={s.dimensionLabel}>{dimension.label}</Text>
            {rows.map(({ product }) => {
              const value = dimension.value(product);
              const missing = value.startsWith("Not published");
              return (
                <View key={product.slug} style={s.dimensionRow}>
                  <Text style={s.dimensionProduct}>{product.name}</Text>
                  <Text style={[s.dimensionValue, missing && s.dimensionMissing]}>{value}</Text>
                </View>
              );
            })}
          </View>
        ))}
        <PremiumCard>
          <Text style={mt.sectionTitle}>Questions to verify</Text>
          {Array.from(new Set(compareRows.flatMap((row) => (row.questions_to_ask as string[] | undefined) ?? []))).slice(0, 6).map((question) => <Text key={question} style={s.body}>• {question}</Text>)}
        </PremiumCard>
        <Text style={s.footer}>{DISCLAIMER}</Text>
        <SecondaryButton onPress={() => setView("list")}>Change products</SecondaryButton>
      </View>
    );
  }

  function renderWatchlist() {
    return (
      <View style={s.stack}>
        <Text style={mt.sectionTitle}>Your watchlist</Text>
        {watchlist.length === 0 ? (
          <EmptyState title="Nothing watched" body="Watch a product and we'll tell you when its rate changes." />
        ) : null}
        {watchlist.map((w) => {
          const p = w.product as MarketplaceProduct;
          return (
            <PremiumCard key={String(w.id)}>
              <Text style={mt.sectionTitle}>{p.name}</Text>
              <View style={s.row}>
                {p.annual_yield ? <TrustBadge tone="muted">{p.annual_yield}% now</TrustBadge> : null}
                {(w.rate_changed as boolean) ? <TrustBadge tone="amber">Rate changed</TrustBadge> : null}
                {(w.stale as boolean) ? <TrustBadge tone="danger">Data may be stale</TrustBadge> : null}
              </View>
              <SecondaryButton disabled={actionBusy !== null} onPress={() => removeWatchlistItem(Number(w.id))}>
                {actionBusy === `remove-${String(w.id)}` ? "Removing..." : "Remove"}
              </SecondaryButton>
            </PremiumCard>
          );
        })}
        <SecondaryButton onPress={() => setView("home")}>Back</SecondaryButton>
      </View>
    );
  }

  function renderBrief() {
    if (!brief) return null;
    const section = (title: string, rows: string[]) => (
      <PremiumCard>
        <Text style={mt.sectionTitle}>{title}</Text>
        {rows.length ? rows.map((r, i) => <Text key={i} style={s.body}>- {r}</Text>) : <Text style={s.muted}>No items in this section yet.</Text>}
      </PremiumCard>
    );
    return (
      <View style={s.stack}>
        <Text style={mt.title}>Your Comparison Brief</Text>
        {section("Watching", (brief.products_you_are_watching as Array<Record<string, unknown>>).map((p) => String(p.name)))}
        {section("Data that is stale", (brief.data_that_is_stale as Array<Record<string, unknown>>).map((p) => `${String(p.name)} - verify before committing`))}
        {section("Simulations to rerun", (brief.simulations_to_rerun as Array<Record<string, unknown>>).map((sx) => String(sx.name)))}
        {section("Journal decisions to review", (brief.journal_decisions_to_review as Array<Record<string, unknown>>).map((j) => String(j.goal) || "Decision"))}
        <SecondaryButton onPress={() => setView("home")}>Back</SecondaryButton>
      </View>
    );
  }

  return (
    <View style={s.container}>
      {error ? <ErrorState message={error} onRetry={view === "list" ? loadList : undefined} /> : null}
      {view === "home" && renderHome()}
      {view === "list" && renderList()}
      {view === "detail" && renderDetail()}
      {view === "compare" && renderCompare()}
      {view === "watchlist" && renderWatchlist()}
      {view === "brief" && renderBrief()}
    </View>
  );
}

function makeStyles(t: Theme) {
  const c = t.colors;
  const r = t.radius;
  const sp = t.spacing;
  return StyleSheet.create({
    container: { gap: sp.lg, paddingBottom: 64 },
    stack: { gap: sp.md },
    pressed: { opacity: 0.7 },
    row: { flexDirection: "row", gap: 8, flexWrap: "wrap", marginVertical: 6, alignItems: "center" },
    chips: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
    savedLinks: { flexDirection: "row", flexWrap: "wrap", gap: 20, justifyContent: "center", paddingVertical: 4 },
    savedAction: { minHeight: 48, minWidth: 48, justifyContent: "center" },
    savedLink: { color: c.primary, fontSize: 13, fontWeight: "600", textDecorationLine: "underline" },
    requirementBlock: { borderBottomColor: c.border, borderBottomWidth: 1, borderTopColor: c.border, borderTopWidth: 1, gap: 10, paddingVertical: 16 },
    requirementSummary: { alignItems: "center", borderBottomColor: c.border, borderBottomWidth: 1, borderTopColor: c.border, borderTopWidth: 1, flexDirection: "row", justifyContent: "space-between", minHeight: 52, paddingVertical: 8 },
    requirementSummaryLabel: { color: c.textTertiary, fontSize: 11, fontWeight: "600", textTransform: "uppercase" },
    requirementSummaryValue: { color: c.textPrimary, fontSize: 13, fontWeight: "600", marginTop: 3 },
    compareNames: { borderBottomColor: c.border, borderBottomWidth: 1, borderTopColor: c.border, borderTopWidth: 1, gap: 8, paddingVertical: 14 },
    compareName: { color: c.textPrimary, fontSize: 14, fontWeight: "600", lineHeight: 20 },
    dimension: { borderBottomColor: c.border, borderBottomWidth: 1, paddingBottom: 14 },
    dimensionLabel: { color: c.textPrimary, fontSize: 15, fontWeight: "600", marginBottom: 8 },
    dimensionRow: { alignItems: "flex-start", flexDirection: "row", gap: 12, justifyContent: "space-between", paddingVertical: 7 },
    dimensionProduct: { color: c.textSecondary, flex: 1, fontSize: 12, fontWeight: "600", lineHeight: 18 },
    dimensionValue: { color: c.textPrimary, flex: 1, fontSize: 13, lineHeight: 19, textAlign: "right" },
    dimensionMissing: { color: c.amber, fontWeight: "600" },
    input: {
      backgroundColor: c.surface,
      borderColor: c.border,
      borderRadius: r.md,
      borderWidth: 1,
      color: c.textPrimary,
      paddingHorizontal: 12,
      paddingVertical: 10,
      fontSize: 15
    },
    body: { color: c.textPrimary, fontSize: 14, lineHeight: 21 },
    muted: { color: c.textSecondary, fontSize: 13, lineHeight: 19 },
    sourceLine: { alignItems: "center", flexDirection: "row", gap: 7, marginTop: 8 },
    sourceDot: { backgroundColor: c.textTertiary, borderRadius: 4, height: 8, width: 8 },
    sourceDotFresh: { backgroundColor: c.emerald },
    sourceDotStale: { backgroundColor: c.danger },
    sourceText: { color: c.textTertiary, flex: 1, fontSize: 12, fontWeight: "600" },
    warn: { color: c.amber, fontSize: 13, fontWeight: "600" },
    footer: { color: c.textTertiary, fontSize: 12, lineHeight: 18 }
  });
}
