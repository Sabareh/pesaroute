import { useEffect, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { DataGrantApiResponse, PesaRouteApiClient, UserApiResponse } from "../api/client";
import { useTheme, type Theme, type ThemeMode } from "../theme/ThemeProvider";
import type { AuthCredentials } from "../types";

const THEME_OPTIONS: Array<{ mode: ThemeMode; label: string }> = [
  { mode: "system", label: "System" },
  { mode: "light", label: "Light" },
  { mode: "dark", label: "Dark" }
];

export function PrivacySettingsScreen({
  apiClient,
  auth,
  isAnonymous,
  isAuthenticated,
  loading,
  onLogout,
  onOpenAuth,
  user
}: {
  apiClient: PesaRouteApiClient;
  auth: AuthCredentials | null;
  isAnonymous: boolean;
  isAuthenticated: boolean;
  loading: boolean;
  onLogout: () => Promise<void>;
  onOpenAuth: () => void;
  user: UserApiResponse | null;
}) {
  const t = useTheme();
  const styles = useMemo(() => makeStyles(t), [t]);
  const accountLabel = isAuthenticated
    ? `Logged in as ${user?.username ?? "PesaRoute user"}`
    : isAnonymous
      ? "Using anonymous mode"
      : "Not started";
  const [grants, setGrants] = useState<DataGrantApiResponse[]>([]);
  const [grantsLoading, setGrantsLoading] = useState(false);
  const [grantsError, setGrantsError] = useState<string | null>(null);

  async function loadGrants() {
    if (!auth) {
      setGrants([]);
      return;
    }
    setGrantsLoading(true);
    setGrantsError(null);
    try {
      setGrants(await apiClient.listDataGrants(auth));
    } catch (error) {
      setGrantsError(error instanceof Error ? error.message : "Could not load active sharing.");
    } finally {
      setGrantsLoading(false);
    }
  }

  async function revokeGrant(id: number) {
    if (!auth) return;
    setGrantsError(null);
    try {
      const revoked = await apiClient.revokeDataGrant(id, auth);
      setGrants((current) => current.map((grant) => (grant.id === id ? revoked : grant)));
    } catch (error) {
      setGrantsError(error instanceof Error ? error.message : "Could not revoke sharing.");
    }
  }

  useEffect(() => {
    void loadGrants();
  }, [auth?.token]);

  return (
    <View>
      <Text style={styles.title}>Profile & Privacy</Text>
      <Text style={styles.subtitle}>Plan privately. Share only when ready. Keep control of your money and your information.</Text>

      <Text style={styles.sectionTitle}>Appearance</Text>
      <View style={styles.card}>
        <Text style={styles.label}>Theme</Text>
        <Text style={styles.meta}>Choose how PesaRoute looks. System follows your device setting.</Text>
        <View style={styles.segment}>
          {THEME_OPTIONS.map((option) => {
            const active = t.mode === option.mode;
            return (
              <Pressable
                key={option.mode}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => t.setMode(option.mode)}
                style={[styles.segmentItem, active && styles.segmentItemActive]}
              >
                <Text style={[styles.segmentText, active && styles.segmentTextActive]}>{option.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <Text style={styles.sectionTitle}>Profile/account</Text>
      <View style={styles.card}>
        <Text style={styles.label}>Account status</Text>
        <Text style={styles.account}>{accountLabel}</Text>
        {user ? (
          <Text style={styles.meta}>
            Role: {user.profile.role} - Privacy mode: {user.profile.privacy_mode_enabled ? "on" : "off"}
          </Text>
        ) : (
          <Text style={styles.meta}>Learn, simulate, route, and scam-check without logging in.</Text>
        )}
        {isAuthenticated ? (
          <Pressable accessibilityRole="button" disabled={loading} onPress={onLogout} style={styles.primaryButton}>
            <Text style={styles.primaryText}>{loading ? "Signing out..." : "Log out"}</Text>
          </Pressable>
        ) : (
          <Pressable accessibilityRole="button" onPress={onOpenAuth} style={styles.primaryButton}>
            <Text style={styles.primaryText}>Log in or create account</Text>
          </Pressable>
        )}
      </View>
      <Text style={styles.sectionTitle}>Privacy Mode</Text>
      <View style={styles.card}>
        <Text style={styles.label}>Default privacy posture</Text>
        <Text style={styles.meta}>
          Use ranges instead of exact amounts, keep anonymous learning available, and share with professionals only when
          you explicitly choose scopes.
        </Text>
      </View>
      <Text style={styles.sectionTitle}>Data Sharing</Text>
      <View style={styles.card}>
        <Text style={styles.label}>Active sharing</Text>
        <Text style={styles.meta}>You control what professionals see. Access expires automatically. You can revoke access anytime.</Text>
        {!auth ? <Text style={styles.meta}>Log in to manage professional data sharing.</Text> : null}
        {grantsError ? <Text style={styles.error}>{grantsError}</Text> : null}
        {auth ? (
          <Pressable accessibilityRole="button" onPress={loadGrants} style={styles.secondaryButton}>
            <Text style={styles.secondaryText}>{grantsLoading ? "Refreshing..." : "Refresh sharing"}</Text>
          </Pressable>
        ) : null}
        {auth && grants.filter((grant) => grant.status === "active" && !grant.revoked_at).length === 0 ? (
          <Text style={styles.meta}>No active sharing grants.</Text>
        ) : null}
        {grants
          .filter((grant) => grant.status === "active" && !grant.revoked_at)
          .map((grant) => (
            <View key={grant.id} style={styles.grantRow}>
              <Text style={styles.grantTitle}>
                {grant.grantee_type} #{grant.grantee_id}
              </Text>
              <Text style={styles.meta}>Scopes: {grant.scopes.join(", ")}</Text>
              <Text style={styles.meta}>Expires: {new Date(grant.expires_at).toLocaleDateString("en-KE")}</Text>
              <Pressable accessibilityRole="button" onPress={() => revokeGrant(grant.id)} style={styles.revokeButton}>
                <Text style={styles.revokeText}>Revoke access</Text>
              </Pressable>
            </View>
          ))}
      </View>
      <Text style={styles.sectionTitle}>Account Security</Text>
      <View style={styles.card}>
        <Text style={styles.label}>Security roadmap</Text>
        <Text style={styles.meta}>Coming soon: biometric app lock.</Text>
        <Text style={styles.meta}>Coming soon: password reset and email verification.</Text>
      </View>
      <Text style={styles.sectionTitle}>Delete/Export</Text>
      <View style={styles.card}>
        <Text style={styles.label}>Data controls roadmap</Text>
        <Text style={styles.meta}>Coming soon: export your data and request deletion from the app.</Text>
      </View>
    </View>
  );
}

function makeStyles(t: Theme) {
  const c = t.colors;
  const r = t.radius;
  return StyleSheet.create({
    title: { color: c.textPrimary, fontSize: 28, fontWeight: "700", lineHeight: 34 },
    subtitle: { color: c.textSecondary, fontSize: 15, lineHeight: 22, marginTop: 6 },
    card: {
      backgroundColor: c.surface,
      borderColor: c.border,
      borderRadius: r.lg,
      borderWidth: 1,
      marginTop: 16,
      padding: 14,
      ...t.shadow("card")
    },
    label: { color: c.textPrimary, fontSize: 15, fontWeight: "900" },
    sectionTitle: { color: c.textPrimary, fontSize: 17, fontWeight: "900", marginTop: 22 },
    account: { color: c.primary, fontSize: 16, fontWeight: "900", marginTop: 6 },
    meta: { color: c.textSecondary, fontSize: 13, lineHeight: 19, marginTop: 6 },
    segment: { backgroundColor: c.surfaceMuted, borderRadius: r.md, flexDirection: "row", gap: 4, marginTop: 12, padding: 4 },
    segmentItem: { alignItems: "center", borderRadius: r.sm, flex: 1, justifyContent: "center", paddingVertical: 10 },
    segmentItemActive: { backgroundColor: c.primary },
    segmentText: { color: c.textSecondary, fontSize: 13, fontWeight: "800" },
    segmentTextActive: { color: c.onPrimary },
    primaryButton: {
      alignItems: "center",
      backgroundColor: c.primary,
      borderRadius: r.md,
      justifyContent: "center",
      marginTop: 14,
      minHeight: 48
    },
    primaryText: { color: c.onPrimary, fontSize: 14, fontWeight: "900" },
    secondaryButton: {
      alignItems: "center",
      backgroundColor: c.surfaceAlt,
      borderRadius: r.md,
      justifyContent: "center",
      marginTop: 12,
      minHeight: 44
    },
    secondaryText: { color: c.primary, fontSize: 13, fontWeight: "900" },
    error: { color: c.danger, fontSize: 13, lineHeight: 19, marginTop: 8 },
    grantRow: {
      borderTopColor: c.border,
      borderTopWidth: 1,
      marginTop: 12,
      paddingTop: 12
    },
    grantTitle: { color: c.textPrimary, fontSize: 14, fontWeight: "900" },
    revokeButton: {
      alignItems: "center",
      backgroundColor: c.dangerSoft,
      borderRadius: r.md,
      justifyContent: "center",
      marginTop: 10,
      minHeight: 42
    },
    revokeText: { color: c.danger, fontSize: 13, fontWeight: "900" }
  });
}
