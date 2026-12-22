import { Ionicons } from "@expo/vector-icons";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { useMemo, type ReactNode } from "react";

import { lightColors, radius as RADIUS, spacing as SPACING } from "../theme/tokens";
import { useTheme, type Scheme, type Theme } from "../theme/ThemeProvider";

// Back-compat light palette. Screens that have not yet moved to useTheme() import
// `maliPrime.colors.*` directly; deriving it from the canonical light tokens keeps
// them on the new MaliPrime palette (blue primary, cool neutrals) in light mode.
// New/updated screens should read colours from useTheme() so dark mode works too.
export const maliPrime = {
  colors: {
    pageBackground: lightColors.page,
    background: lightColors.page,
    surface: lightColors.surface,
    surfaceElevated: lightColors.surface,
    surfaceAlt: lightColors.surfaceAlt,
    surfaceSubtle: lightColors.surfaceMuted,
    textPrimary: lightColors.textPrimary,
    textSecondary: lightColors.textSecondary,
    textTertiary: lightColors.textTertiary,
    border: lightColors.border,
    borderStrong: lightColors.borderStrong,
    primary: lightColors.primary,
    primaryPressed: lightColors.primaryPressed,
    primaryDark: lightColors.primaryPressed,
    emerald: lightColors.emerald,
    success: lightColors.emerald,
    amber: lightColors.amber,
    warning: lightColors.amber,
    danger: lightColors.danger,
    purpleAccent: lightColors.purple,
    purple: lightColors.purple,
    teal: lightColors.emerald
  },
  radius: { sm: RADIUS.sm, md: RADIUS.md, lg: RADIUS.lg, xl: RADIUS.xl, pill: RADIUS.pill },
  spacing: { xs: SPACING.xs, sm: SPACING.sm, md: SPACING.md, lg: SPACING.lg, xl: SPACING.xl, xxl: SPACING.xxl },
  shadow: {
    shadowColor: lightColors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 2,
    elevation: 1
  }
} as const;

type PressableProps = {
  children: ReactNode;
  disabled?: boolean;
  onPress?: () => void;
};

function pressedStyle({ pressed }: { pressed: boolean }) {
  return pressed ? { opacity: 0.82 } : null;
}

// One StyleSheet per scheme, built lazily from the active theme tokens and cached
// so a long list of cards does not rebuild styles per row.
const styleCache: Record<Scheme, ReturnType<typeof makeStyles> | undefined> = {
  light: undefined,
  dark: undefined
};

function useMp(): { t: Theme; s: ReturnType<typeof makeStyles> } {
  const t = useTheme();
  const s = styleCache[t.scheme] ?? (styleCache[t.scheme] = makeStyles(t));
  return { t, s };
}

export function Screen({ children }: { children: ReactNode }) {
  const { s } = useMp();
  return <View style={s.screen}>{children}</View>;
}

export function PremiumCard({
  children,
  tone = "default"
}: {
  children: ReactNode;
  tone?: "default" | "alt" | "warning" | "success" | "info" | "danger";
}) {
  const { s } = useMp();
  return (
    <View
      style={[
        s.card,
        tone === "alt" && s.cardAlt,
        tone === "warning" && s.cardWarning,
        tone === "success" && s.cardSuccess,
        tone === "info" && s.cardInfo,
        tone === "danger" && s.cardDanger
      ]}
    >
      {children}
    </View>
  );
}

export function HeroCard({ children }: { children: ReactNode }) {
  const { s } = useMp();
  return (
    <View style={s.heroCard}>
      <View style={s.heroContent}>{children}</View>
    </View>
  );
}

export function LiquidHero({ children }: { children: ReactNode }) {
  return <HeroCard>{children}</HeroCard>;
}

export function PrimaryButton({ children, disabled, onPress }: PressableProps) {
  const { s } = useMp();
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={(state) => [s.primaryButton, disabled && s.disabled, pressedStyle(state)]}
    >
      <Text style={s.primaryButtonText}>{children}</Text>
    </Pressable>
  );
}

export function SecondaryButton({ children, disabled, onPress }: PressableProps) {
  const { s } = useMp();
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={(state) => [s.secondaryButton, disabled && s.disabledSecondary, pressedStyle(state)]}
    >
      <Text style={s.secondaryButtonText}>{children}</Text>
    </Pressable>
  );
}

export function AmountRangeButton({ active = false, label, onPress }: { active?: boolean; label: string; onPress: () => void }) {
  const { t, s } = useMp();
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: active }} onPress={onPress} style={(state) => [s.amountButton, active && s.amountButtonActive, pressedStyle(state)]}>
      <View style={s.amountButtonRow}>
        <Text style={[s.amountButtonText, active && s.amountButtonTextActive]}>{label}</Text>
        {active ? <Ionicons name="checkmark" size={18} color={t.colors.onPrimary} /> : null}
      </View>
    </Pressable>
  );
}

export function GoalChip({ active = false, label, onPress }: { active?: boolean; label: string; onPress: () => void }) {
  const { t, s } = useMp();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: active }} onPress={onPress} style={(state) => [s.goalChip, active && s.goalChipActive, pressedStyle(state)]}>
      <Ionicons name="checkmark" size={16} color={t.colors.onPrimary} accessible={false} style={{ opacity: active ? 1 : 0 }} />
      <Text style={[s.goalChipText, active && s.goalChipTextActive]}>{label}</Text>
    </Pressable>
  );
}

export function LiquidPill({ active = false, label, onPress }: { active?: boolean; label: string; onPress: () => void }) {
  return <GoalChip active={active} label={label} onPress={onPress} />;
}

export function RiskBadge({ level }: { level: string }) {
  const normalized = level.toLowerCase();
  const tone = normalized.includes("high") ? "danger" : "muted";
  return <TrustBadge tone={tone}>{level} risk</TrustBadge>;
}

export function LiquidityBadge({ level }: { level: string }) {
  const normalized = level.toLowerCase();
  const tone = normalized.includes("high") ? "emerald" : "muted";
  return <TrustBadge tone={tone}>{level} liquidity</TrustBadge>;
}

export function PrivacyPromiseCard({ text }: { text: string }) {
  const { s } = useMp();
  return (
    <PremiumCard>
      <View style={s.promiseRow}>
        <View style={s.promiseDot} />
        <Text style={s.promiseText}>{text}</Text>
      </View>
    </PremiumCard>
  );
}

export function TrustBadge({ children, tone = "primary" }: { children: ReactNode; tone?: "primary" | "emerald" | "amber" | "danger" | "muted" }) {
  const { s } = useMp();
  return (
    <Text
      style={[
        s.badge,
        tone === "emerald" && s.badgeEmerald,
        tone === "amber" && s.badgeAmber,
        tone === "danger" && s.badgeDanger,
        tone === "muted" && s.badgeMuted
      ]}
    >
      {children}
    </Text>
  );
}

export function SimulatorCard({ meta, title, value }: { meta?: string; title: string; value: string }) {
  const { s } = useMp();
  return (
    <PremiumCard>
      <Text style={s.cardTitle}>{title}</Text>
      <Text style={s.cardValue}>{value}</Text>
      {meta ? <Text style={s.cardMeta}>{meta}</Text> : null}
    </PremiumCard>
  );
}

export function ProductPassportCard({
  body,
  freshness,
  liquidity,
  name,
  onPress,
  risk,
  source
}: {
  body: string;
  freshness?: string;
  liquidity: string;
  name: string;
  onPress?: () => void;
  risk: string;
  source?: string;
}) {
  const { s } = useMp();
  const freshnessLabel = freshness?.trim();
  const normalizedFreshness = freshnessLabel?.toLowerCase() ?? "";
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={(state) => [s.card, pressedStyle(state)]}>
      <Text style={s.cardTitle}>{name}</Text>
      <Text numberOfLines={3} style={s.cardBody}>{body}</Text>
      {source || freshnessLabel ? (
        <View style={s.sourceRow}>
          {freshnessLabel ? (
            <View
              style={[
                s.sourceDot,
                normalizedFreshness.includes("fresh") && s.sourceDotFresh,
                normalizedFreshness.includes("acceptable") && s.sourceDotAcceptable,
                normalizedFreshness.includes("stale") && s.sourceDotStale
              ]}
            />
          ) : null}
          <Text numberOfLines={1} style={s.sourceText}>
            {freshnessLabel ? `${freshnessLabel} · ` : ""}{source}
          </Text>
        </View>
      ) : null}
      <View style={s.badgeRow}>
        <RiskBadge level={risk} />
        <LiquidityBadge level={liquidity} />
      </View>
    </Pressable>
  );
}

export function ProfessionalCard({
  body,
  firm,
  name,
  onPress,
  specialty
}: {
  body: string;
  firm: string;
  name: string;
  onPress?: () => void;
  specialty: string;
}) {
  const { s } = useMp();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={(state) => [s.card, pressedStyle(state)]}>
      <TrustBadge tone="emerald">Verified</TrustBadge>
      <Text style={[s.cardTitle, s.cardTitleSpaced]}>{name}</Text>
      <Text style={s.cardMeta}>{firm}</Text>
      <Text style={s.cardAccent}>{specialty}</Text>
      <Text style={s.cardBody}>{body}</Text>
    </Pressable>
  );
}

export function EmptyState({ body, title }: { body: string; title: string }) {
  const { s } = useMp();
  return (
    <PremiumCard>
      <Text style={s.emptyTitle}>{title}</Text>
      <Text style={s.emptyBody}>{body}</Text>
    </PremiumCard>
  );
}

export function LoadingState({ label = "Loading..." }: { label?: string }) {
  const { t, s } = useMp();
  return (
    <View style={s.stateRow}>
      <ActivityIndicator color={t.colors.primary} />
      <Text style={s.stateText}>{label}</Text>
    </View>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  const { s } = useMp();
  return (
    <View accessibilityLiveRegion="polite" style={s.errorState}>
      <Text style={s.errorText}>{message}</Text>
      {onRetry ? <SecondaryButton onPress={onRetry}>Try again</SecondaryButton> : null}
    </View>
  );
}

// Static text styles (light) for back-compat with screens that import
// maliPrimeText directly. Dark-converted screens should build text colour from
// useTheme() instead.
export const maliPrimeText = StyleSheet.create({
  eyebrow: {
    color: maliPrime.colors.primary,
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 0,
    textTransform: "uppercase"
  },
  title: {
    color: maliPrime.colors.textPrimary,
    fontSize: 32,
    fontWeight: "600",
    lineHeight: 38
  },
  subtitle: {
    color: maliPrime.colors.textSecondary,
    fontSize: 16,
    lineHeight: 24
  },
  sectionTitle: {
    color: maliPrime.colors.textPrimary,
    fontSize: 16,
    fontWeight: "600"
  }
});

// Theme-aware text styles (dark-safe). Screens should prefer this over the static
// maliPrimeText: `const mt = useMaliText();` then `<Text style={mt.title}>`.
export function useMaliText() {
  const t = useTheme();
  return useMemo(() => makeText(t), [t]);
}

function makeText(t: Theme) {
  const c = t.colors;
  return StyleSheet.create({
    eyebrow: { color: c.primary, fontSize: 12, fontWeight: "600", letterSpacing: 0, textTransform: "uppercase" },
    title: { color: c.textPrimary, fontSize: 32, fontWeight: "600", lineHeight: 38 },
    subtitle: { color: c.textSecondary, fontSize: 16, lineHeight: 24 },
    sectionTitle: { color: c.textPrimary, fontSize: 16, fontWeight: "600" }
  });
}

// Build the component StyleSheet from the active theme tokens.
function makeStyles(t: Theme) {
  const c = t.colors;
  const r = t.radius;
  const sp = t.spacing;
  const shadow = t.shadow("card");
  return StyleSheet.create({
    screen: {
      gap: sp.lg
    },
    card: {
      backgroundColor: c.surface,
      borderColor: c.border,
      borderRadius: r.lg,
      borderWidth: 1,
      padding: sp.lg
    },
    cardAlt: {
      backgroundColor: c.surfaceAlt
    },
    cardWarning: {
      backgroundColor: c.amberSoft,
      borderColor: c.border
    },
    cardSuccess: {
      backgroundColor: c.emeraldSoft,
      borderColor: c.border
    },
    cardInfo: {
      backgroundColor: c.surfaceAlt,
      borderColor: c.border
    },
    cardDanger: {
      backgroundColor: c.dangerSoft,
      borderColor: c.border
    },
    heroCard: {
      backgroundColor: c.surface,
      borderColor: c.border,
      borderRadius: r.xl,
      borderWidth: 1,
      overflow: "hidden",
      padding: sp.xl,
      ...shadow
    },
    heroContent: {
      position: "relative"
    },
    primaryButton: {
      alignItems: "center",
      backgroundColor: c.primary,
      borderRadius: r.pill,
      justifyContent: "center",
      minHeight: 52,
      paddingHorizontal: sp.lg
    },
    primaryButtonText: {
      color: c.onPrimary,
      fontSize: 15,
      fontWeight: "600"
    },
    secondaryButton: {
      alignItems: "center",
      backgroundColor: c.surface,
      borderColor: c.borderStrong,
      borderRadius: r.pill,
      borderWidth: 1,
      justifyContent: "center",
      minHeight: 50,
      paddingHorizontal: sp.lg
    },
    secondaryButtonText: {
      color: c.textPrimary,
      fontSize: 14,
      fontWeight: "600"
    },
    disabled: {
      backgroundColor: c.textTertiary
    },
    disabledSecondary: {
      opacity: 0.6
    },
    amountButton: {
      backgroundColor: c.surface,
      borderColor: c.border,
      borderRadius: r.lg,
      borderWidth: 1,
      justifyContent: "center",
      minHeight: 58,
      paddingHorizontal: sp.lg
    },
    amountButtonActive: {
      backgroundColor: c.primary,
      borderColor: c.primary
    },
    amountButtonRow: {
      alignItems: "center",
      flexDirection: "row",
      gap: sp.sm,
      justifyContent: "space-between"
    },
    amountButtonText: {
      color: c.textPrimary,
      fontSize: 16,
      fontWeight: "600"
    },
    amountButtonTextActive: {
      color: c.onPrimary
    },
    goalChip: {
      alignItems: "center",
      flexDirection: "row",
      gap: 6,
      backgroundColor: c.surface,
      borderColor: c.border,
      borderRadius: r.pill,
      borderWidth: 1,
      justifyContent: "center",
      minHeight: 48,
      minWidth: 48,
      maxWidth: "100%",
      paddingHorizontal: 14,
      paddingVertical: 8
    },
    goalChipActive: {
      backgroundColor: c.primary,
      borderColor: c.primary
    },
    goalChipText: {
      color: c.textSecondary,
      flexShrink: 1,
      fontSize: 13,
      fontWeight: "600"
    },
    goalChipTextActive: {
      color: c.onPrimary
    },
    promiseRow: {
      alignItems: "center",
      flexDirection: "row",
      gap: sp.md
    },
    promiseDot: {
      backgroundColor: c.emerald,
      borderRadius: 6,
      height: 12,
      width: 12
    },
    promiseText: {
      color: c.textPrimary,
      flex: 1,
      fontSize: 14,
      fontWeight: "600",
      lineHeight: 20
    },
    cardTitle: {
      color: c.textPrimary,
      fontSize: 16,
      fontWeight: "600"
    },
    cardTitleSpaced: {
      marginTop: 12
    },
    cardValue: {
      color: c.textPrimary,
      fontSize: 18,
      fontWeight: "600",
      lineHeight: 25,
      marginTop: 8
    },
    cardMeta: {
      color: c.textSecondary,
      fontSize: 13,
      lineHeight: 19,
      marginTop: 5
    },
    cardAccent: {
      color: c.textPrimary,
      fontSize: 13,
      fontWeight: "600",
      marginTop: 8
    },
    cardBody: {
      color: c.textSecondary,
      fontSize: 14,
      lineHeight: 21,
      marginTop: 8
    },
    sourceRow: {
      alignItems: "center",
      flexDirection: "row",
      gap: 7,
      marginTop: 10
    },
    sourceDot: {
      backgroundColor: c.textTertiary,
      borderRadius: 4,
      height: 8,
      width: 8
    },
    sourceDotFresh: {
      backgroundColor: c.emerald
    },
    sourceDotAcceptable: {
      backgroundColor: c.amber
    },
    sourceDotStale: {
      backgroundColor: c.danger
    },
    sourceText: {
      color: c.textTertiary,
      flex: 1,
      fontSize: 12,
      fontWeight: "600"
    },
    badgeRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
      marginTop: 12
    },
    badge: {
      color: c.textSecondary,
      fontSize: 11,
      fontWeight: "600",
      lineHeight: 16
    },
    badgeEmerald: {
      color: c.emerald
    },
    badgeAmber: {
      color: c.amber
    },
    badgeDanger: {
      color: c.danger
    },
    badgeMuted: {
      color: c.textSecondary
    },
    emptyTitle: {
      color: c.textPrimary,
      fontSize: 16,
      fontWeight: "600",
      textAlign: "center"
    },
    emptyBody: {
      color: c.textSecondary,
      fontSize: 14,
      lineHeight: 21,
      marginTop: 6,
      textAlign: "center"
    },
    stateRow: {
      alignItems: "center",
      backgroundColor: c.surface,
      borderColor: c.border,
      borderRadius: r.md,
      borderWidth: 1,
      flexDirection: "row",
      gap: sp.sm,
      padding: sp.lg
    },
    stateText: {
      color: c.textSecondary,
      fontSize: 14,
      fontWeight: "600"
    },
    errorState: {
      backgroundColor: c.dangerSoft,
      borderColor: c.border,
      borderRadius: r.md,
      borderWidth: 1,
      padding: sp.lg
    },
    errorText: {
      color: c.danger,
      fontSize: 13,
      fontWeight: "600",
      lineHeight: 19
    }
  });
}
