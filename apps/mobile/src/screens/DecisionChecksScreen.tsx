import { Ionicons } from "@expo/vector-icons";
import { useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { useTheme, type Theme } from "../theme/ThemeProvider";

type Props = {
  onOpenLandSafety: () => void;
  onOpenPassports: () => void;
  onOpenScamCheck: () => void;
  onOpenSimulations: () => void;
};

type CheckKey = "simulate" | "scam" | "land" | "passport";

const CHECKS: Array<{ key: CheckKey; title: string; body: string; icon: keyof typeof Ionicons.glyphMap }> = [
  {
    key: "simulate",
    title: "Test a product assumption",
    body: "Change the amount, timeline, rate, and fees to see what drives the educational estimate.",
    icon: "calculator-outline" as const
  },
  {
    key: "scam",
    title: "Inspect an investment pitch",
    body: "Check pressure, secrecy, payment requests, licensing claims, and other red flags before responding.",
    icon: "shield-checkmark-outline" as const
  },
  {
    key: "land",
    title: "Check a land decision before paying",
    body: "Work through ownership, documents, site evidence, professionals, and payment-stage checks.",
    icon: "map-outline" as const
  },
  {
    key: "passport",
    title: "Read the product passport",
    body: "Review how a product works, where access can fail, and which facts require an official source.",
    icon: "document-text-outline" as const
  }
];

export function DecisionChecksScreen({ onOpenLandSafety, onOpenPassports, onOpenScamCheck, onOpenSimulations }: Props) {
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const actions = {
    simulate: onOpenSimulations,
    scam: onOpenScamCheck,
    land: onOpenLandSafety,
    passport: onOpenPassports
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Check the claim before it becomes your assumption.</Text>
        <Text style={styles.subtitle}>
          Use deterministic tools and practical checklists to find what needs verification. A check reduces uncertainty; it does not guarantee an outcome.
        </Text>
      </View>

      <View style={styles.list}>
        {CHECKS.map((check) => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${check.title}. ${check.body}`}
            key={check.key}
            onPress={actions[check.key]}
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}
          >
            <View style={styles.iconBox}>
              <Ionicons color={theme.colors.primary} name={check.icon} size={21} />
            </View>
            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>{check.title}</Text>
              <Text style={styles.rowBody}>{check.body}</Text>
            </View>
            <Ionicons color={theme.colors.textTertiary} name="chevron-forward" size={19} />
          </Pressable>
        ))}
      </View>

      <Text style={styles.boundary}>PesaRoute provides education and decision support. Verify current facts with official sources before you act elsewhere.</Text>
    </View>
  );
}

function makeStyles(theme: Theme) {
  const colors = theme.colors;
  return StyleSheet.create({
    container: { gap: 24, paddingBottom: 48 },
    header: { borderBottomColor: colors.border, borderBottomWidth: 1, paddingBottom: 22 },
    title: { color: colors.textPrimary, fontSize: 28, fontWeight: "600", lineHeight: 34 },
    subtitle: { color: colors.textSecondary, fontSize: 15, lineHeight: 23, marginTop: 12 },
    list: { borderBottomColor: colors.border, borderBottomWidth: 1 },
    row: { alignItems: "center", flexDirection: "row", gap: 12, minHeight: 92, paddingVertical: 14 },
    pressed: { backgroundColor: colors.surfaceMuted },
    iconBox: { alignItems: "center", backgroundColor: colors.surfaceMuted, borderColor: colors.border, borderRadius: 10, borderWidth: 1, height: 44, justifyContent: "center", width: 44 },
    rowText: { flex: 1 },
    rowTitle: { color: colors.textPrimary, fontSize: 16, fontWeight: "600", lineHeight: 21 },
    rowBody: { color: colors.textSecondary, fontSize: 13, lineHeight: 19, marginTop: 4 },
    boundary: { color: colors.textTertiary, fontSize: 12, lineHeight: 18 }
  });
}
