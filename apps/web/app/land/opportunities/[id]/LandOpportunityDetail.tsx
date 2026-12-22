"use client";

import { useEffect, useRef, useState } from "react";

import { EmptyState, ErrorState, LoadingState, PremiumCard, RiskBadge, TrustBadge } from "../../../components/maliprime";
import { useAuth } from "../../../lib/auth";
import { SignInModal } from "../../../learn/ui";
import {
  getLandOpportunity,
  saveLandToJournal,
  scoreLandRisk,
  updateLandChecklistItem,
  type LandOpportunity,
  type LandRiskResult
} from "../../../lib/api";

const STATUSES: Record<string, string> = { not_started: "Not started", requested: "Evidence requested", verified_by_user: "Checked by you", failed: "Failed check" };

function statusTone(status: string): "emerald" | "danger" | "muted" {
  if (status === "verified_by_user" || status === "reviewed_by_professional") return "emerald";
  if (status === "failed") return "danger";
  return "muted";
}

export function LandOpportunityDetail({ opportunityId }: { opportunityId: number }) {
  const { token, ready, isAuthenticated } = useAuth();
  const [opp, setOpp] = useState<LandOpportunity | null>(null);
  const [risk, setRisk] = useState<LandRiskResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, setPending] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [signInOpen, setSignInOpen] = useState(false);
  const operation = useRef<AbortController | null>(null);

  useEffect(() => {
    operation.current?.abort();
    operation.current = null;
    setPending(null);
    setOpp(null);
    setRisk(null);
    setNote("");
    setNotice(null);
    setError(null);
    if (!ready || !token) { setLoading(!ready); return; }
    const controller = new AbortController();
    setLoading(true);
    void getLandOpportunity(opportunityId, token, controller.signal)
      .then((data) => { if (!controller.signal.aborted) setOpp(data); })
      .catch(() => { if (!controller.signal.aborted) setError("This opportunity could not be loaded. It may be unavailable or you may not have access."); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => { controller.abort(); operation.current?.abort(); };
  }, [ready, token, opportunityId, attempt]);

  async function mutate(name: string, action: (signal: AbortSignal) => Promise<void>) {
    if (!token || operation.current) return;
    const controller = new AbortController();
    operation.current = controller;
    setPending(name);
    setError(null);
    setNotice(null);
    try { await action(controller.signal); }
    catch { if (!controller.signal.aborted) setError(name === "risk" ? "We could not complete the risk check. Check your connection, then select Check risk to try again." : name === "journal" ? "We could not confirm whether your note was saved. Check your private journal before saving it again to avoid a duplicate." : "We could not confirm the checklist update. Reload this opportunity to check its saved status before trying again."); }
    finally { if (!controller.signal.aborted) { operation.current = null; setPending(null); } }
  }

  async function runRisk() {
    await mutate("risk", async (signal) => {
      setRisk(null);
      const result = await scoreLandRisk(opportunityId, token!, signal);
      if (signal.aborted) return;
      setRisk(result);
    });
  }

  async function updateItem(itemId: number, status: string) {
    await mutate(`item-${itemId}`, async (signal) => {
      setRisk(null);
      const updated = await updateLandChecklistItem(itemId, status, token!, signal);
      if (signal.aborted) return;
      setOpp((prev) =>
        prev
          ? {
              ...prev,
              due_diligence_items: (prev.due_diligence_items ?? []).map((i) =>
                i.id === itemId ? updated : i
              )
            }
          : prev
      );
      setNotice("Checklist updated. Select Check risk to review your latest answers.");
    });
  }

  async function journal() {
    if (!note.trim()) { setError("Write your decision note before saving."); return; }
    await mutate("journal", async (signal) => {
      await saveLandToJournal(opportunityId, note.trim(), token!, signal);
      if (signal.aborted) return;
      setNote("");
      setNotice("Saved to your private journal.");
    });
  }

  if (!ready || loading) return <LoadingState label="Loading your saved land opportunity..." />;
  if (!isAuthenticated) {
    return <div><EmptyState title="Sign in required" body="Sign in to view and manage your private land decision workspace." /><button type="button" onClick={() => setSignInOpen(true)} className="min-h-11 text-primary">Sign in</button><SignInModal open={signInOpen} onClose={() => setSignInOpen(false)} /></div>;
  }
  if (error && !opp) return <div><ErrorState message={error} /><button type="button" onClick={() => setAttempt((n) => n + 1)} className="min-h-11 text-primary">Retry loading</button></div>;
  if (!opp) return <EmptyState title="Not found" body="This land opportunity could not be found." />;

  const items = opp.due_diligence_items ?? [];
  const highRisk = risk && (risk.risk_level === "high" || risk.risk_level === "very_high");

  return (
    <div className="flex min-w-0 flex-col gap-5 [overflow-wrap:anywhere]">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold text-textPrimary">{opp.title}</h1>
        <p className="text-sm text-textSecondary">{opp.location_text}</p>
        <div className="flex flex-wrap gap-2">
          {risk ? <RiskBadge level={risk.risk_level} /> : <TrustBadge tone="muted">Assessment required</TrustBadge>}
          <TrustBadge tone="muted">{opp.decision_stage.replace(/_/g, " ")}</TrustBadge>
          <TrustBadge tone="muted">{opp.privacy_mode.replace(/_/g, " ")}</TrustBadge>
        </div>
      </header>

      {error ? <div role="alert"><ErrorState message={error} />{note.trim() ? <p className="mt-2 text-sm text-textSecondary">Reloading will clear the note you have typed here. Keep a copy before reloading.</p> : null}<button type="button" disabled={!!pending} onClick={() => setAttempt((n) => n + 1)} className="min-h-11 text-primary">Reload opportunity</button></div> : null}
      {notice ? (
        <PremiumCard className="border-emerald/20 bg-mint">
          <p role="status" className="text-sm text-emerald">{notice}</p>
        </PremiumCard>
      ) : null}

      <PremiumCard className={highRisk ? "border-danger/20 bg-danger/[0.06]" : ""}>
        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <h2 className="text-base font-semibold text-textPrimary">Risks from your checklist</h2>
          <button type="button" disabled={!!pending} onClick={runRisk} className="min-h-11 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
            {pending === "risk" ? "Checking..." : risk ? "Re-check risk" : "Check risk"}
          </button>
        </div>
        {risk ? (
          <div className="mt-3 flex flex-col gap-3">
            <p className="text-sm text-textSecondary">{risk.summary}</p>
            {risk.risk_flags.map((f, idx) => (
              <div key={idx} className="border-t border-border pt-2">
                <p className="text-sm font-semibold capitalize text-textPrimary">
                  {f.flag_type.replace(/_/g, " ")} · {f.severity}
                </p>
                <p className="text-sm text-textSecondary">{f.message}</p>
                {f.suggested_action ? <p className="text-xs text-textTertiary">→ {f.suggested_action}</p> : null}
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-2 text-sm text-textSecondary">Select Check risk to review the information you have recorded. This does not verify your evidence or confirm that the plot is safe.</p>
        )}
      </PremiumCard>

      <section className="flex flex-col gap-3">
        <h2 className="text-base font-semibold text-textPrimary">Due-diligence checklist</h2>
        {items.map((item) => (
          <PremiumCard key={item.id}>
            <div className="flex flex-col items-start justify-between gap-3 sm:flex-row">
              <div className="min-w-0 flex-1">
                <p className="text-sm text-textPrimary">{item.title}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <TrustBadge tone={statusTone(item.status)}>{STATUSES[item.status] ?? item.status.replace(/_/g, " ")}</TrustBadge>
                  {item.importance === "critical" ? <TrustBadge tone="danger">critical</TrustBadge> : null}
                </div>
                {item.source_note ? <p className="mt-2 text-xs text-textTertiary">{item.source_note}</p> : null}
              </div>
              <label className="flex w-full max-w-full flex-col gap-1 text-sm sm:w-auto sm:max-w-[50%]">Your check status
                <select aria-label={`Status: ${item.title}`} value={item.status} disabled={!!pending || item.status === "reviewed_by_professional"} onChange={(event) => void updateItem(item.id, event.target.value)} className="min-h-11 max-w-full rounded-md border border-border bg-surface px-2 text-base text-textPrimary disabled:opacity-60">
                  {Object.entries(STATUSES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                  {!(item.status in STATUSES) ? <option value={item.status}>{item.status.replace(/_/g, " ")}</option> : null}
                </select>
              </label>
            </div>
          </PremiumCard>
        ))}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-base font-semibold text-textPrimary">Record your decision</h2>
        <label className="flex flex-col gap-2 text-sm">Your private decision note
          <textarea aria-describedby="land-note-hint" value={note} onChange={(event) => setNote(event.target.value)} disabled={!!pending} maxLength={5000} rows={4} className="w-full rounded-md border border-border bg-surface p-3 text-base text-textPrimary" />
        </label>
        <p id="land-note-hint" className="text-sm text-textSecondary">What have you checked, what remains uncertain, and what will you do next? Your note is saved only when you select Save note to journal.</p>
        <button type="button" disabled={!!pending || !note.trim()} onClick={journal} className="min-h-11 self-start rounded-full border border-border px-4 py-2 text-sm hover:border-borderStrong disabled:opacity-60">
          {pending === "journal" ? "Saving..." : "Save note to journal"}
        </button>
        <p className="text-sm text-textSecondary">Professional booking is not available here. Engage a qualified advocate or surveyor independently; no documents are shared by these actions.</p>
      </section>
    </div>
  );
}
