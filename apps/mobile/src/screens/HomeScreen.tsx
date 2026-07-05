import { useCallback, useEffect, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { LearningDashboardApiResponse, PesaRouteApiClient } from "../api/client";
import { AmountRangeButton, ErrorState, GoalChip, PremiumCard, PrimaryButton } from "../components/maliprime";
import { useTheme, type Theme } from "../theme/ThemeProvider";
import type { AmountRangeId, AuthCredentials, CatalogState, GoalId } from "../types";
import { amountRanges, goalChips } from "../utils/routePlanner";

export function HomeScreen({
  apiClient,
  auth,
  catalog,
  onChooseRoute,
  onOpenLearn,
  onOpenScam,
  onOpenSimulate,
  onOpenJournal,
  onOpenProfessionals,
  onRefreshCatalog,
  selectedGoalId,
  userName
}: {
  apiClient: PesaRouteApiClient;
  auth: AuthCredentials | null;
  catalog: CatalogState;
  onChooseRoute: (amountRangeId: AmountRangeId, goalId: GoalId) => void;
  onOpenLearn: () => void;
  onOpenScam: () => void;
  onOpenSimulate: () => void;
  onOpenJournal: () => void;
  onOpenProfessionals: () => void;
  onRefreshCatalog: () => Promise<void>;
  selectedGoalId: GoalId;
  userName?: string | null;
}) {
  const [selectedAmountRangeId, setSelectedAmountRangeId] = useState<AmountRangeId>("5k-20k");
  const [selectedGoal, setSelectedGoal] = useState<GoalId>(selectedGoalId);
  const [dashboard, setDashboard] = useState<LearningDashboardApiResponse | null>(null);
  const t = useTheme();
  const styles = useMemo(() => makeStyles(t), [t]);

  const loadDashboard = useCallback(async () => {
    try {
      setDashboard(await apiClient.learningDashboard(auth));
    } catch {
      setDashboard(null);
    }
  }, [apiClient, auth?.token]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const continueItem = dashboard?.continue_learning ?? null;
  const isAuthenticated = Boolean(auth?.token);
  const name = userName?.trim();
  const greetingName = name ? `, ${name}` : "";
  const visibleAmountRanges = amountRanges.filter((range) => range.id !== "prefer-not-to-say");

  return (
    <View style={styles.screen}>
      <View style={styles.greetingBlock}>
        <Text style={styles.greeting}>Karibu{greetingName}. Where is your money today?</Text>
        <Text numberOfLines={1} style={styles.trustStrip}>
          No M-Pesa PIN | No passwords | Ranges welcome
        </Text>
      </View>

      <View style={styles.routeBlock}>
        <Text style={styles.sectionTitle}>Start with my amount</Text>
        <View style={styles.amountGrid}>
          {visibleAmountRanges.map((range) => (
            <AmountRangeButton
              active={range.id === selectedAmountRangeId}
              key={range.id}
              label={range.label}
              onPress={() => setSelectedAmountRangeId(range.id)}
            />
          ))}
        </View>
        <Text style={styles.subSectionTitle}>Choose a goal</Text>
        <View style={styles.chips}>
          {goalChips.map((goal) => (
            <GoalChip active={goal.id === selectedGoal} key={goal.id} label={goal.label} onPress={() => setSelectedGoal(goal.id)} />
          ))}
        </View>
        <PrimaryButton onPress={() => onChooseRoute(selectedAmountRangeId, selectedGoal)}>Start with my amount</PrimaryButton>
      </View>

      {catalog.error ? (
        <View style={styles.errorWrap}>
          <ErrorState message="Connection issue. Showing saved learning data." />
          <Pressable accessibilityRole="button" onPress={onRefreshCatalog} style={styles.retryButton}>
            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </View>
      ) : null}

      <PremiumCard>
        <View style={styles.learningTopRow}>
          <Text style={styles.cardKicker}>Continue learning</Text>
          {dashboard?.premium_status === "premium" ? <Text style={styles.premiumPill}>Premium</Text> : null}
        </View>
        <Text style={styles.continueTitle}>
          {continueItem?.lesson.title ?? dashboard?.current_track?.title ?? "Jifunze kwanza: Money Foundations"}
        </Text>
        <Text style={styles.continueMeta}>
          {continueItem ? `${continueItem.track.title} · ${continueItem.course.title}` : "Short lessons before you compare products."}
        </Text>
        <View style={styles.spacer} />
        <PrimaryButton onPress={onOpenLearn}>Continue learning</PrimaryButton>
        {!isAuthenticated ? <Text style={styles.anonNote}>Sign in to save XP, streaks, and progress across web and mobile.</Text> : null}
      </PremiumCard>

      <ActionTile
        body="Paste a pitch or WhatsApp offer before you send money."
        cta="Check red flags"
        onPress={onOpenScam}
        styles={styles}
        title="Check red flags"
      />
      <ActionTile
        body="Try MMF, T-bill, SACCO, and global route assumptions with KES examples."
        cta="Open simulators"
        onPress={onOpenSimulate}
        styles={styles}
        title="Simulate before you commit"
      />
      <ActionTile
        body="Write the decision before money moves. Ranges are welcome."
        cta="Open journal"
        onPress={onOpenJournal}
        styles={styles}
        title="Save the thinking"
      />
      <ActionTile
        body="Ask for scoped review only when a decision needs a licensed human check."
        cta="Request review"
        onPress={onOpenProfessionals}
        styles={styles}
        title="Professional review"
      />

      <View style={styles.summaryRow}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryValue}>{dashboard?.total_xp ?? 0}</Text>
          <Text style={styles.summaryLabel}>Total XP</Text>
        </View>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryValue}>{dashboard?.daily_streak?.current_streak_days ?? 0}</Text>
          <Text style={styles.summaryLabel}>Day streak</Text>
        </View>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryValue}>{dashboard?.review_count ?? 0}</Text>
          <Text style={styles.summaryLabel}>To review</Text>
        </View>
      </View>
    </View>
  );
}

function ActionTile({
  body,
  cta,
  onPress,
  styles,
  title
}: {
  body: string;
  cta: string;
  onPress: () => void;
  styles: ReturnType<typeof makeStyles>;
  title: string;
}) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.actionCard, pressed && styles.pressed]}>
      <View style={styles.actionText}>
        <Text style={styles.actionTitle}>{title}</Text>
        <Text style={styles.actionBody}>{body}</Text>
      </View>
      <Text style={styles.actionCta}>{cta}</Text>
    </Pressable>
  );
}

function makeStyles(t: Theme) {
  const c = t.colors;
  const r = t.radius;
  return StyleSheet.create({
    screen: { gap: 16 },
    pressed: { opacity: 0.8 },
    spacer: { height: 12 },
    greetingBlock: { gap: 6 },
    greeting: { color: c.textPrimary, fontSize: 27, fontWeight: "800", lineHeight: 33 },
    trustStrip: { color: c.textTertiary, fontSize: 13, fontWeight: "700" },
    routeBlock: { gap: 12 },
    summaryRow: { flexDirection: "row", gap: 10 },
    summaryCard: {
      backgroundColor: c.surface,
      borderColor: c.border,
      borderRadius: r.lg,
      borderWidth: 1,
      flex: 1,
      padding: 14,
      ...t.shadow("card")
    },
    summaryValue: { color: c.textPrimary, fontSize: 22, fontWeight: "900" },
    summaryLabel: { color: c.textSecondary, fontSize: 11, fontWeight: "800", marginTop: 4 },
    learningTopRow: {
      alignItems: "center",
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
      justifyContent: "space-between",
      marginBottom: 8
    },
    cardKicker: { color: c.textSecondary, fontSize: 11, fontWeight: "900", textTransform: "uppercase" },
    premiumPill: {
      backgroundColor: c.amberSoft,
      borderRadius: r.pill,
      color: c.amber,
      fontSize: 11,
      fontWeight: "900",
      overflow: "hidden",
      paddingHorizontal: 9,
      paddingVertical: 4
    },
    continueTitle: { color: c.textPrimary, fontSize: 17, fontWeight: "900", lineHeight: 23 },
    continueMeta: { color: c.textSecondary, fontSize: 13, lineHeight: 19, marginTop: 4 },
    anonNote: { color: c.textTertiary, fontSize: 12, lineHeight: 18, marginTop: 10 },
    sectionTitle: { color: c.textPrimary, fontSize: 15, fontWeight: "900" },
    subSectionTitle: { color: c.textSecondary, fontSize: 13, fontWeight: "900" },
    actionCard: {
      alignItems: "center",
      backgroundColor: c.surface,
      borderColor: c.border,
      borderRadius: r.lg,
      borderWidth: 1,
      flexDirection: "row",
      gap: 12,
      justifyContent: "space-between",
      padding: 16,
      ...t.shadow("card")
    },
    actionText: { flex: 1 },
    actionTitle: { color: c.textPrimary, fontSize: 16, fontWeight: "900" },
    actionBody: { color: c.textSecondary, fontSize: 13, lineHeight: 19, marginTop: 5 },
    actionCta: { color: c.primary, fontSize: 12, fontWeight: "900" },
    amountGrid: { gap: 10 },
    chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    errorWrap: { gap: 10 },
    retryButton: { alignItems: "center", backgroundColor: c.primaryPressed, borderRadius: r.md, paddingVertical: 12 },
    retryText: { color: c.onPrimary, fontSize: 13, fontWeight: "900" }
  });
}
