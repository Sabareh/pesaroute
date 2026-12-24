import { Ionicons } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BackHandler, Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { PesaRouteApiClient } from "./src/api/client";
import type { BillingEntitlementSnapshot } from "./src/api/client";
import { AssessmentsScreen } from "./src/screens/AssessmentsScreen";
import { AuthProvider, useAuth } from "./src/auth/AuthContext";
import { ThemeProvider, useTheme, type Scheme, type Theme } from "./src/theme/ThemeProvider";
import { mockProductCategories, mockProductPassports } from "./src/data/mockData";
import { AuthScreen } from "./src/screens/AuthScreen";
import { BetaSupportScreen } from "./src/screens/BetaSupportScreen";
import { DecisionChecksScreen } from "./src/screens/DecisionChecksScreen";
import { HealthDebugScreen } from "./src/screens/HealthDebugScreen";
import { HomeScreen } from "./src/screens/HomeScreen";
import { JournalScreen } from "./src/screens/JournalScreen";
import { LandDecisionSafetyScreen } from "./src/screens/LandDecisionSafetyScreen";
import { LearnScreen } from "./src/screens/LearnScreen";
import { MarketplaceScreen } from "./src/screens/MarketplaceScreen";
import { NotificationsScreen } from "./src/screens/NotificationsScreen";
import { PortfolioMirrorScreen } from "./src/screens/PortfolioMirrorScreen";
import { PracticeScreen } from "./src/screens/PracticeScreen";
import { ProductPassportsScreen } from "./src/screens/ProductPassportsScreen";
import { ProductSimulationScreen } from "./src/screens/ProductSimulationScreen";
import { ProfessionalsScreen } from "./src/screens/ProfessionalsScreen";
import { PricingScreen } from "./src/screens/PricingScreen";
import { PrivacyOnboardingScreen } from "./src/screens/PrivacyOnboardingScreen";
import { PrivacySettingsScreen } from "./src/screens/PrivacySettingsScreen";
import { RouteResultScreen } from "./src/screens/RouteResultScreen";
import { ScamCheckerScreen } from "./src/screens/ScamCheckerScreen";
import { SimulatorsScreen } from "./src/screens/SimulatorsScreen";
import { TermsScreen } from "./src/screens/TermsScreen";
import { useCloudSync } from "./src/sync/useCloudSync";
import type { AmountRangeId, CatalogState, GoalId, JournalEntryDraft, ReviewPrefill, RouteProfile } from "./src/types";
import { buildRouteProfile } from "./src/utils/routePlanner";

type ScreenKey =
  | "home"
  | "learn"
  | "practice"
  | "assessments"
  | "route"
  | "simulators"
  | "check"
  | "scam"
  | "journal"
  | "portfolio"
  | "land"
  | "marketplace"
  | "passports"
  | "professionals"
  | "pricing"
  | "notifications"
  | "support"
  | "terms"
  | "privacy"
  | "more"
  | "debug"
  | "auth";

const apiClient = new PesaRouteApiClient();

const primaryTabs: Array<{ key: ScreenKey; label: string; icon: keyof typeof Ionicons.glyphMap }> = [
  { key: "home", label: "Home", icon: "home-outline" },
  { key: "learn", label: "Learn", icon: "book-outline" },
  { key: "marketplace", label: "Compare", icon: "git-compare-outline" },
  { key: "check", label: "Check", icon: "shield-checkmark-outline" },
  { key: "privacy", label: "You", icon: "person-circle-outline" }
];

function primaryDestination(screen: ScreenKey): ScreenKey {
  if (["learn", "practice", "assessments"].includes(screen)) return "learn";
  if (["marketplace", "passports", "route"].includes(screen)) return "marketplace";
  if (["check", "simulators", "scam", "land"].includes(screen)) return "check";
  if (screen === "home") return "home";
  return "privacy";
}

type MoreScreenKey = Exclude<ScreenKey, "home" | "learn" | "practice" | "simulators" | "check" | "marketplace" | "privacy" | "more" | "auth">;

const secondaryTabs: Array<{ key: MoreScreenKey; label: string; icon: keyof typeof Ionicons.glyphMap }> = [
  { key: "journal", label: "Journal", icon: "create" },
  { key: "portfolio", label: "Mirror", icon: "pie-chart" },
  { key: "route", label: "Decision route", icon: "map" },
  { key: "assessments", label: "Assessments", icon: "clipboard" },
  { key: "passports", label: "Passports", icon: "document-text" },
  { key: "professionals", label: "Review", icon: "people" },
  { key: "pricing", label: "Premium", icon: "diamond" },
  { key: "notifications", label: "Inbox", icon: "notifications" },
  { key: "support", label: "Help", icon: "help-circle" },
  { key: "terms", label: "Terms", icon: "document" },
  { key: "debug", label: "Status", icon: "pulse" }
];

const screenLabels: Record<ScreenKey, string> = {
  home: "Home",
  learn: "Learn",
  practice: "Practice",
  assessments: "Assessments",
  route: "Route",
  simulators: "Simulators",
  check: "Check",
  scam: "Scam checker",
  journal: "Journal",
  portfolio: "Portfolio mirror",
  land: "Land decision safety",
  marketplace: "Compare",
  passports: "Product passports",
  professionals: "Professional review",
  pricing: "Premium",
  notifications: "Inbox",
  support: "Help",
  terms: "Terms",
  privacy: "You",
  more: "More",
  debug: "Status",
  auth: "Account"
};

const moreDescriptions: Record<MoreScreenKey, string> = {
  assessments: "Money profile, risk, scam, and liquidity self-checks.",
  journal: "Private investment decision journal.",
  route: "Learning route from amount and goal.",
  scam: "Check investment red flags.",
  portfolio: "Manual portfolio mirror and summary.",
  land: "Check a land deal before you pay a deposit.",
  passports: "Search public product passports.",
  professionals: "Request scoped professional review.",
  pricing: "Premium plans and learning packs.",
  notifications: "Payment and review updates.",
  support: "Private beta feedback and support.",
  terms: "Service boundaries and privacy notices.",
  debug: "Connection and catalog checks."
};

const initialCatalogState: CatalogState = {
  categories: mockProductCategories,
  passports: mockProductPassports,
  loading: false,
  error: null,
  source: "mock",
  lastUpdated: null
};

function Screen({
  active,
  catalog,
  onAuthDone,
  onChooseRoute,
  onOpenAuth,
  onOpenScam,
  onRefreshCatalog,
  onRefreshEntitlements,
  onSaveJournal,
  learningSimulatorContext,
  forceGenericSimulator,
  onOpenLearningSimulator,
  onOpenGenericSimulator,
  onRequestReview,
  reviewPrefill,
  onNavigateScreen,
  onOpenPricing,
  routeProfile,
  sync,
  entitlements
}: {
  active: ScreenKey;
  catalog: CatalogState;
  entitlements: BillingEntitlementSnapshot | null;
  learningSimulatorContext: { id: number; title: string } | null;
  forceGenericSimulator: boolean;
  onAuthDone: () => void;
  onChooseRoute: (amountRangeId: AmountRangeId, goalId: GoalId) => void;
  onOpenLearningSimulator: (lesson?: { id: number; title: string } | null) => void;
  onOpenGenericSimulator: () => void;
  onRequestReview: (prefill: ReviewPrefill) => void;
  reviewPrefill: ReviewPrefill | null;
  onOpenAuth: () => void;
  onOpenPricing: () => void;
  onNavigateScreen: (screen: ScreenKey) => void;
  onOpenScam: () => void;
  onRefreshCatalog: () => Promise<void>;
  onRefreshEntitlements: () => Promise<void>;
  onSaveJournal: (entry: JournalEntryDraft) => void;
  routeProfile: RouteProfile;
  sync: ReturnType<typeof useCloudSync>;
}) {
  const { auth, isAnonymous, isAuthenticated, loading, logout, user } = useAuth();
  const styles = useShellStyles();

  switch (active) {
    case "auth":
      return <AuthScreen onDone={onAuthDone} />;
    case "route":
      return <RouteResultScreen passports={catalog.passports} profile={routeProfile} onSaveJournal={onSaveJournal} />;
    case "learn":
      return (
        <LearnScreen
          apiClient={apiClient}
          auth={auth}
          entitlements={entitlements}
          isAuthenticated={isAuthenticated}
          onOpenJournal={() => onNavigateScreen("journal")}
          onOpenPricing={onOpenPricing}
          onOpenProfessionals={() => onNavigateScreen("professionals")}
          onOpenScam={onOpenScam}
          onOpenSimulators={onOpenLearningSimulator}
          onRequestAuth={onOpenAuth}
          onSaveJournal={onSaveJournal}
        />
      );
    case "simulators":
      if (learningSimulatorContext || forceGenericSimulator) {
        return (
          <SimulatorsScreen
            apiClient={apiClient}
            auth={auth}
            entitlements={entitlements}
            learningLessonContext={learningSimulatorContext}
            onLearningSimulationComplete={async (simulationRunId) => {
              if (!auth || !learningSimulatorContext) return;
              await apiClient.completeLearningLessonWithAction(
                learningSimulatorContext.id,
                { simulation_run_id: simulationRunId },
                auth
              );
            }}
            onOpenPricing={onOpenPricing}
            onSaveJournal={onSaveJournal}
          />
        );
      }
      return (
        <ProductSimulationScreen
          apiClient={apiClient}
          auth={auth}
          entitlements={entitlements}
          onSaveJournal={onSaveJournal}
          onOpenPricing={onOpenPricing}
          onOpenProfessionals={onRequestReview}
          onOpenGenericSimulator={onOpenGenericSimulator}
          onOpenPassports={() => onNavigateScreen("passports")}
        />
      );
    case "practice":
      return (
        <PracticeScreen
          apiClient={apiClient}
          auth={auth}
          entitlements={entitlements}
          onOpenPricing={onOpenPricing}
          onRequestAuth={onOpenAuth}
        />
      );
    case "assessments":
      return (
        <AssessmentsScreen
          apiClient={apiClient}
          auth={auth}
          entitlements={entitlements}
          onOpenPricing={onOpenPricing}
          onRequestAuth={onOpenAuth}
        />
      );
    case "check":
      return (
        <DecisionChecksScreen
          onOpenLandSafety={() => onNavigateScreen("land")}
          onOpenPassports={() => onNavigateScreen("passports")}
          onOpenScamCheck={() => onNavigateScreen("scam")}
          onOpenSimulations={onOpenGenericSimulator}
        />
      );
    case "scam":
      return <ScamCheckerScreen apiClient={apiClient} entitlements={entitlements} onOpenPricing={onOpenPricing} />;
    case "journal":
      return (
        <JournalScreen
          entries={sync.journalEntries}
          isAuthenticated={isAuthenticated}
          lastSyncAt={sync.lastSyncAt}
          onDeleteEntry={sync.deleteJournalEntry}
          onRequestAuth={onOpenAuth}
          onSaveEntry={sync.saveJournalEntry}
          onSyncNow={sync.syncNow}
          syncError={sync.syncError}
          syncing={sync.syncing}
          syncSummary={sync.syncSummary}
        />
      );
    case "portfolio":
      return (
        <PortfolioMirrorScreen
          isAuthenticated={isAuthenticated}
          items={sync.portfolioItems}
          lastSyncAt={sync.lastSyncAt}
          onDeleteItem={sync.deletePortfolioItem}
          onRequestAuth={onOpenAuth}
          onSaveItem={sync.savePortfolioItem}
          onOpenPricing={onOpenPricing}
          onSyncNow={sync.syncNow}
          portfolioSummary={sync.portfolioSummary}
          premiumEnabled={Boolean(entitlements?.features.portfolio_mirror)}
          syncError={sync.syncError}
          syncing={sync.syncing}
          syncSummary={sync.syncSummary}
        />
      );
    case "land":
      return <LandDecisionSafetyScreen apiClient={apiClient} auth={auth} onRequestAuth={onOpenAuth} />;
    case "marketplace":
      return <MarketplaceScreen apiClient={apiClient} auth={auth} onRequestAuth={onOpenAuth} />;
    case "passports":
      return <ProductPassportsScreen apiClient={apiClient} catalog={catalog} />;
    case "professionals":
      return <ProfessionalsScreen apiClient={apiClient} auth={auth} onRequestAuth={onOpenAuth} prefill={reviewPrefill} />;
    case "pricing":
      return (
        <PricingScreen
          apiClient={apiClient}
          auth={auth}
          entitlements={entitlements}
          isAuthenticated={isAuthenticated}
          onRefreshEntitlements={onRefreshEntitlements}
          onRequestAuth={onOpenAuth}
        />
      );
    case "notifications":
      return <NotificationsScreen apiClient={apiClient} auth={auth} onRequestAuth={onOpenAuth} />;
    case "support":
      return <BetaSupportScreen apiClient={apiClient} auth={auth} />;
    case "terms":
      return <TermsScreen />;
    case "privacy":
      return (
        <View style={styles.profileTab}>
          <MoreScreen onNavigate={onNavigateScreen} />
          <PrivacySettingsScreen
            apiClient={apiClient}
            auth={auth}
            isAnonymous={isAnonymous}
            isAuthenticated={isAuthenticated}
            loading={loading}
            onLogout={logout}
            onOpenAuth={onOpenAuth}
            user={user}
          />
        </View>
      );
    case "more":
      return <MoreScreen onNavigate={onNavigateScreen} />;
    case "debug":
      return (
        <HealthDebugScreen
          apiClient={apiClient}
          catalog={catalog}
          isAnonymous={isAnonymous}
          isAuthenticated={isAuthenticated}
          onRefreshCatalog={onRefreshCatalog}
          user={user}
        />
      );
    default:
      return (
        <HomeScreen
          apiClient={apiClient}
          auth={auth}
          catalog={catalog}
          onChooseRoute={onChooseRoute}
          onOpenLearn={() => onNavigateScreen("learn")}
          onRefreshCatalog={onRefreshCatalog}
          selectedGoalId={routeProfile.goalId}
          userName={user?.first_name || user?.username || null}
        />
      );
  }
}

function MoreScreen({ onNavigate }: { onNavigate: (screen: ScreenKey) => void }) {
  const t = useTheme();
  const styles = useShellStyles();
  const [expanded, setExpanded] = useState(false);
  const essentialKeys = new Set<ScreenKey>(["journal", "portfolio", "professionals", "notifications"]);
  const visibleItems = expanded ? secondaryTabs : secondaryTabs.filter((item) => essentialKeys.has(item.key));
  return (
    <View style={styles.moreScreen}>
      <Text style={styles.moreTitle}>Saved work</Text>
      <Text style={styles.moreCopy}>Return to private notes, planning work, and review preparation.</Text>
      <View style={styles.moreGrid}>
        {visibleItems.map((item) => (
          <Pressable
            accessibilityRole="button"
            key={item.key}
            onPress={() => onNavigate(item.key)}
            style={({ pressed }) => [styles.moreItem, pressed && styles.pressed]}
          >
            <Ionicons name={item.icon} size={20} color={t.colors.textTertiary} />
            <View style={styles.moreItemText}>
              <Text style={styles.moreItemTitle}>{screenLabels[item.key]}</Text>
              <Text style={styles.moreItemMeta}>{moreDescriptions[item.key]}</Text>
            </View>
          </Pressable>
        ))}
      </View>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded }} onPress={() => setExpanded((current) => !current)} style={({ pressed }) => [styles.moreToggle, pressed && styles.pressed]}>
        <Text style={styles.moreToggleText}>{expanded ? "Show fewer tools" : "More tools"}</Text>
        <Ionicons name={expanded ? "chevron-up" : "chevron-down"} size={18} color={t.colors.textSecondary} />
      </Pressable>
    </View>
  );
}

function AppShell() {
  const { auth, initializing, isAnonymous, isAuthenticated, needsPrivacyOnboarding } = useAuth();
  const t = useTheme();
  const styles = useShellStyles();
  const [navigationStack, setNavigationStack] = useState<ScreenKey[]>(["home"]);
  const active = navigationStack[navigationStack.length - 1] ?? "home";
  const [routeProfile, setRouteProfile] = useState<RouteProfile>(() => buildRouteProfile("5k-20k", "first-investment"));
  const [catalog, setCatalog] = useState<CatalogState>(initialCatalogState);
  const [entitlements, setEntitlements] = useState<BillingEntitlementSnapshot | null>(null);
  const [learningSimulatorContext, setLearningSimulatorContext] = useState<{ id: number; title: string } | null>(null);
  const [forceGenericSimulator, setForceGenericSimulator] = useState(false);
  const [reviewPrefill, setReviewPrefill] = useState<ReviewPrefill | null>(null);
  const sync = useCloudSync({ apiClient, auth, isAuthenticated });
  const scrollRef = useRef<ScrollView>(null);
  const catalogCacheRef = useRef({
    categories: initialCatalogState.categories,
    passports: initialCatalogState.passports
  });
  const title = useMemo(() => screenLabels[active], [active]);

  const refreshCatalog = useCallback(async () => {
    setCatalog((current) => ({ ...current, loading: true, error: null }));
    try {
      const [categories, passports] = await Promise.all([apiClient.productCategories(), apiClient.productPassports()]);
      catalogCacheRef.current = { categories, passports };
      setCatalog({
        categories,
        passports,
        loading: false,
        error: null,
        source: "api",
        lastUpdated: new Date().toLocaleTimeString("en-KE", { hour: "2-digit", minute: "2-digit" })
      });
    } catch {
      const hasCache = catalogCacheRef.current.categories.length > 0 || catalogCacheRef.current.passports.length > 0;
      setCatalog({
        categories: catalogCacheRef.current.categories,
        passports: catalogCacheRef.current.passports,
        loading: false,
        error: "Connection unavailable",
        source: hasCache ? "cache" : "mock",
        lastUpdated: null
      });
    }
  }, []);

  const refreshEntitlements = useCallback(async () => {
    try {
      setEntitlements(await apiClient.billingEntitlements(auth));
    } catch {
      setEntitlements(null);
    }
  }, [auth?.token]);

  useEffect(() => {
    void refreshCatalog();
  }, [refreshCatalog]);

  useEffect(() => {
    if (isAnonymous || isAuthenticated) {
      void refreshEntitlements();
    }
  }, [isAnonymous, isAuthenticated, refreshEntitlements]);

  useEffect(() => {
    if (navigationStack.length <= 1) return;
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      setNavigationStack((current) => current.length > 1 ? current.slice(0, -1) : current);
      return true;
    });
    return () => subscription.remove();
  }, [navigationStack.length]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ animated: false, y: 0 });
  }, [active]);

  function chooseRoute(amountRangeId: AmountRangeId, goalId: GoalId) {
    setLearningSimulatorContext(null);
    setRouteProfile(buildRouteProfile(amountRangeId, goalId));
    if (goalId === "scam-check") {
      navigateScreen("scam");
      return;
    }
    if (goalId === "speak-to-professional") {
      navigateScreen("professionals");
      return;
    }
    navigateScreen("route");
  }

  function navigateScreen(screen: ScreenKey) {
    if (screen !== "simulators") {
      setLearningSimulatorContext(null);
    }
    if (screen !== "professionals") {
      setReviewPrefill(null);
    }
    setNavigationStack((current) => current[current.length - 1] === screen ? current : [...current, screen]);
  }

  function navigatePrimary(screen: ScreenKey) {
    setLearningSimulatorContext(null);
    setReviewPrefill(null);
    setForceGenericSimulator(false);
    setNavigationStack([screen]);
  }

  function goBack() {
    setNavigationStack((current) => current.length > 1 ? current.slice(0, -1) : current);
  }

  function openLearningSimulator(lesson?: { id: number; title: string } | null) {
    setLearningSimulatorContext(lesson ?? null);
    setForceGenericSimulator(false);
    navigateScreen("simulators");
  }

  function openGenericSimulator() {
    setLearningSimulatorContext(null);
    setForceGenericSimulator(true);
    navigateScreen("simulators");
  }

  function requestReview(prefill: ReviewPrefill) {
    setReviewPrefill(prefill);
    navigateScreen("professionals");
  }

  function mainContent() {
    if (initializing) {
      return (
        <View style={styles.centerState}>
          <Image source={require("./assets/pesaroute-mark.png")} style={styles.loadingMark} resizeMode="contain" accessibilityIgnoresInvertColors />
          <Text style={styles.centerTitle}>Loading PesaRoute</Text>
          <Text style={styles.centerCopy}>Checking whether this device has a saved account session.</Text>
        </View>
      );
    }
    if (!isAuthenticated && !isAnonymous) {
      return <AuthScreen onDone={() => navigatePrimary("home")} />;
    }
    if (isAuthenticated && needsPrivacyOnboarding) {
      return <PrivacyOnboardingScreen />;
    }
    return (
      <Screen
        active={active}
        catalog={catalog}
        entitlements={entitlements}
        learningSimulatorContext={learningSimulatorContext}
        forceGenericSimulator={forceGenericSimulator}
        reviewPrefill={reviewPrefill}
        routeProfile={routeProfile}
        onAuthDone={() => navigatePrimary("privacy")}
        onChooseRoute={chooseRoute}
        onOpenAuth={() => navigateScreen("auth")}
        onOpenLearningSimulator={openLearningSimulator}
        onOpenGenericSimulator={openGenericSimulator}
        onRequestReview={requestReview}
        onNavigateScreen={navigateScreen}
        onOpenPricing={() => navigateScreen("pricing")}
        onOpenScam={() => navigateScreen("scam")}
        onRefreshCatalog={refreshCatalog}
        onRefreshEntitlements={refreshEntitlements}
        onSaveJournal={sync.saveJournalEntry}
        sync={sync}
      />
    );
  }

  const showTabs = !initializing && (isAnonymous || isAuthenticated) && !needsPrivacyOnboarding && active !== "auth";
  const activePrimary = primaryDestination(active);

  return (
    <SafeAreaView edges={["top", "bottom", "left", "right"]} style={styles.safe}>
      <StatusBar style={t.isDark ? "light" : "dark"} />
      <View style={styles.shellRow}>
        <View style={styles.shellMain}>
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              {showTabs && navigationStack.length > 1 ? (
                <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={goBack} style={({ pressed }) => [styles.iconBtn, pressed && styles.pressed]}>
                  <Ionicons name="arrow-back" size={22} color={t.colors.textPrimary} />
                </Pressable>
              ) : <Image source={require("./assets/pesaroute-mark.png")} style={styles.brandMark} resizeMode="contain" accessibilityIgnoresInvertColors />}
              <View>
                <Text style={styles.brand}>PesaRoute</Text>
                <Text style={styles.headerScreen}>{needsPrivacyOnboarding ? "Privacy setup" : title}</Text>
              </View>
            </View>
            <View style={styles.headerRight}>
              {showTabs ? (
                <Pressable accessibilityRole="button" accessibilityLabel="Inbox" onPress={() => navigateScreen("notifications")} style={({ pressed }) => [styles.iconBtn, pressed && styles.pressed]}>
                  <Ionicons name="notifications-outline" size={20} color={t.colors.textSecondary} />
                </Pressable>
              ) : null}
            </View>
          </View>
          <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.keyboardWrap}>
            <ScrollView
              key={active}
              ref={scrollRef}
              contentContainerStyle={[
                styles.content,
                active === "land" && styles.contentEdgeToEdge,
                !showTabs && styles.contentNoTabs
              ]}
              keyboardShouldPersistTaps="handled"
            >
              {mainContent()}
            </ScrollView>
          </KeyboardAvoidingView>
          {showTabs ? (
            <View style={styles.tabBar}>
              <View style={styles.tabContent}>
                {primaryTabs.map((item) => {
                  const selected = activePrimary === item.key;
                  return (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      key={item.key}
                      onPress={() => navigatePrimary(item.key)}
                      style={({ pressed }) => [styles.tab, selected && styles.tabActive, pressed && styles.pressed]}
                    >
                      <Ionicons name={item.icon} size={20} color={selected ? t.colors.primary : t.colors.textTertiary} />
                      <Text style={[styles.tabLabel, selected && styles.tabLabelActive]}>{item.label}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ) : null}
        </View>
      </View>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthProvider apiClient={apiClient}>
          <AppShell />
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

// The shell styles depend on the active palette; cache one StyleSheet per scheme
// so switching screens does not rebuild them.
const shellCache: Record<Scheme, ReturnType<typeof makeStyles> | undefined> = { light: undefined, dark: undefined };

function useShellStyles() {
  const t = useTheme();
  return shellCache[t.scheme] ?? (shellCache[t.scheme] = makeStyles(t));
}

function makeStyles(t: Theme) {
  const c = t.colors;
  const r = t.radius;
  const sp = t.spacing;
  const minimumTouchTarget = Platform.OS === "android" ? 48 : 44;
  return StyleSheet.create({
    safe: { backgroundColor: c.page, flex: 1, minHeight: "100%" },
    shellRow: { flex: 1, flexDirection: "row", minHeight: 0 },
    shellMain: { flex: 1, minHeight: 0, minWidth: 0 },
    header: {
      alignItems: "center",
      backgroundColor: c.surface,
      borderBottomColor: c.border,
      borderBottomWidth: 1,
      flexDirection: "row",
      justifyContent: "space-between",
      paddingHorizontal: 18,
      paddingVertical: 14
    },
    brand: { color: c.textPrimary, fontSize: 22, fontWeight: "600" },
    brandMark: { backgroundColor: c.onPrimary, borderColor: c.border, borderRadius: 6, borderWidth: 1, height: 32, width: 32 },
    loadingMark: { height: 72, marginBottom: 16, width: 72 },
    headerRight: { alignItems: "flex-end", gap: 2 },
    headerScreen: { color: c.textSecondary, fontSize: 12, fontWeight: "600", marginTop: 2 },
    content: { padding: 18, paddingBottom: 104 },
    contentEdgeToEdge: { paddingHorizontal: 0 },
    contentNoTabs: { paddingBottom: 32 },
    keyboardWrap: { flex: 1 },
    centerState: {
      alignItems: "center",
      backgroundColor: c.surface,
      borderColor: c.border,
      borderRadius: r.lg,
      borderWidth: 1,
      marginTop: 28,
      padding: 20
    },
    centerTitle: { color: c.textPrimary, fontSize: 18, fontWeight: "600", textAlign: "center" },
    centerCopy: { color: c.textSecondary, fontSize: 14, lineHeight: 20, marginTop: 8, textAlign: "center" },
    tabBar: {
      backgroundColor: c.surface,
      borderTopColor: c.border,
      borderTopWidth: 1,
      bottom: 0,
      left: 0,
      paddingBottom: 8,
      paddingTop: 6,
      position: "absolute",
      right: 0
    },
    tabContent: { flexDirection: "row", gap: 2, paddingHorizontal: 6 },
    tab: {
      alignItems: "center",
      borderTopColor: "transparent",
      borderTopWidth: 2,
      flex: 1,
      gap: 3,
      justifyContent: "center",
      minHeight: Platform.OS === "android" ? 60 : 58,
      paddingTop: 5
    },
    tabActive: { borderTopColor: c.primary },
    tabLabel: { color: c.textTertiary, fontSize: 12, fontWeight: "600" },
    tabLabelActive: { color: c.primary },
    pressed: { opacity: 0.72 },
    profileTab: { gap: sp.xl },
    moreScreen: { gap: sp.lg },
    moreTitle: { color: c.textPrimary, fontSize: 30, fontWeight: "600", lineHeight: 36 },
    moreCopy: { color: c.textSecondary, fontSize: 15, lineHeight: 22 },
    moreGrid: { gap: 10 },
    moreItem: {
      alignItems: "center",
      backgroundColor: c.surface,
      borderColor: c.border,
      borderRadius: r.lg,
      borderWidth: 1,
      flexDirection: "row",
      gap: 12,
      padding: 14
    },
    moreItemText: { flex: 1 },
    moreItemTitle: { color: c.textPrimary, fontSize: 15, fontWeight: "600" },
    moreItemMeta: { color: c.textSecondary, fontSize: 13, lineHeight: 18, marginTop: 3 },
    moreToggle: { alignItems: "center", borderBottomColor: c.border, borderBottomWidth: 1, borderTopColor: c.border, borderTopWidth: 1, flexDirection: "row", justifyContent: "space-between", minHeight: minimumTouchTarget, paddingVertical: 10 },
    moreToggleText: { color: c.textPrimary, fontSize: 14, fontWeight: "600" },
    headerLeft: { alignItems: "center", flexDirection: "row", gap: 10 },
    iconBtn: { alignItems: "center", borderRadius: minimumTouchTarget / 2, height: minimumTouchTarget, justifyContent: "center", width: minimumTouchTarget }
  });
}
