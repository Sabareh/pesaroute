import { useCallback, useEffect, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { LearningDashboardApiResponse, PesaRouteApiClient } from "../api/client";
import { ErrorState, GoalChip, PremiumCard, PrimaryButton } from "../components/maliprime";
import { useTheme, type Theme } from "../theme/ThemeProvider";
import type { AmountRangeId, AuthCredentials, CatalogState, GoalId } from "../types";
import { amountRanges, goalChips } from "../utils/routePlanner";
import { TopicArt } from "../components/TopicArt";
import { DiagonalSection } from "../components/DiagonalSection";
import { GlobalLearning } from "../components/GlobalLearning";

export function HomeScreen({
  apiClient,
  auth,
  catalog,
  onChooseRoute,
  onOpenLearn,
  onRefreshCatalog,
  selectedGoalId,
  userName
}: {
  apiClient: PesaRouteApiClient;
  auth: AuthCredentials | null;
  catalog: CatalogState;
  onChooseRoute: (amountRangeId: AmountRangeId, goalId: GoalId) => void;
  onOpenLearn: () => void;
  onRefreshCatalog: () => Promise<void>;
  selectedGoalId: GoalId;
  userName?: string | null;
}) {
  const [selectedAmountRangeId, setSelectedAmountRangeId] = useState<AmountRangeId>("5k-20k");
  const [selectedGoal, setSelectedGoal] = useState<GoalId>(selectedGoalId);
  const [showAllGoals, setShowAllGoals] = useState(() => goalChips.findIndex((goal) => goal.id === selectedGoalId) >= 5);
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
  const visibleGoals = showAllGoals ? goalChips : goalChips.slice(0, 5);
  return (
    <View style={styles.screen}>
      <DiagonalSection position={goalChips.findIndex((goal) => goal.id === selectedGoal) / (goalChips.length - 1)}>
        <View style={styles.greetingBlock}>
          <Text style={styles.greeting}>Karibu{greetingName}. Start with the job your money must do.</Text>
          <Text style={styles.intro}>Set the purpose and amount range before you compare products.</Text>
        </View>
      </DiagonalSection>

      <View style={styles.routeBlock}>
        <Text style={styles.sectionTitle}>What must this money do?</Text>
        <View style={styles.chips}>
          {visibleGoals.map((goal) => (
            <GoalChip active={goal.id === selectedGoal} key={goal.id} label={goal.label} onPress={() => setSelectedGoal(goal.id)} />
          ))}
        </View>
        <Pressable accessibilityRole="button" accessibilityState={{ expanded: showAllGoals }} onPress={() => setShowAllGoals((current) => !current)} style={({ pressed }) => [styles.goalDisclosure, pressed && styles.pressed]}>
          <Text style={styles.goalDisclosureText}>{showAllGoals ? "Fewer goals" : "More goals"}</Text>
        </Pressable>
        <Text style={styles.subSectionTitle}>Amount range</Text>
        <View style={styles.amountGrid}>
          {amountRanges.map((range) => (
            <GoalChip active={range.id === selectedAmountRangeId} key={range.id} label={range.label} onPress={() => setSelectedAmountRangeId(range.id)} />
          ))}
        </View>
        <PrimaryButton onPress={() => onChooseRoute(selectedAmountRangeId, selectedGoal)}>Build my decision route</PrimaryButton>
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
        <TopicArt subject={continueItem?.track.title ?? "foundations"} />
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

      <GlobalLearning onOpenLearn={onOpenLearn} />

    </View>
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
    greeting: { color: c.textPrimary, fontSize: 27, fontWeight: "600", lineHeight: 33 },
    intro: { color: c.textSecondary, fontSize: 15, lineHeight: 23 },
    routeBlock: { gap: 12 },
    learningTopRow: {
      alignItems: "center",
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
      justifyContent: "space-between",
      marginBottom: 8
    },
    cardKicker: { color: c.textSecondary, fontSize: 11, fontWeight: "600", textTransform: "uppercase" },
    premiumPill: {
      backgroundColor: c.amberSoft,
      borderRadius: r.pill,
      color: c.amber,
      fontSize: 11,
      fontWeight: "600",
      overflow: "hidden",
      paddingHorizontal: 9,
      paddingVertical: 4
    },
    continueTitle: { color: c.textPrimary, fontSize: 17, fontWeight: "600", lineHeight: 23 },
    continueMeta: { color: c.textSecondary, fontSize: 13, lineHeight: 19, marginTop: 4 },
    anonNote: { color: c.textTertiary, fontSize: 12, lineHeight: 18, marginTop: 10 },
    sectionTitle: { color: c.textPrimary, fontSize: 15, fontWeight: "600" },
    subSectionTitle: { color: c.textSecondary, fontSize: 13, fontWeight: "600" },
    goalDisclosure: { alignSelf: "flex-start", minHeight: 48, minWidth: 48, justifyContent: "center" },
    goalDisclosureText: { color: c.primary, fontSize: 13, fontWeight: "600", textDecorationLine: "underline" },
    amountGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    errorWrap: { gap: 10 },
    retryButton: { alignItems: "center", justifyContent: "center", minHeight: 48, backgroundColor: c.primaryPressed, borderRadius: r.md, paddingVertical: 12 },
    retryText: { color: c.onPrimary, fontSize: 13, fontWeight: "600" }
  });
}
