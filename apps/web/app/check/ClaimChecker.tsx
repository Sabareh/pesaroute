"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { LoaderCircle, ShieldAlert } from "lucide-react";
import { postClaimCheck, type ClaimCheckResult } from "../lib/api";

export function ClaimChecker() {
  const [text, setText] = useState("");
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<ClaimCheckResult | null>(null);
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setResult(null);
    if (!text.trim() || text.length > 5000) { setError("Enter a claim between 1 and 5,000 characters."); return; }
    if (!consent) { setError("Confirm that you are comfortable sending this redacted text for checking."); return; }
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setError(""); setBusy(true);
    try {
      const checked = await postClaimCheck(text.trim(), controller.signal);
      if (!controller.signal.aborted) setResult(checked);
    } catch {
      if (!controller.signal.aborted) setError("The check could not be completed. Your text is still here; try again when the connection is available. No safety conclusion has been made.");
    } finally {
      if (request.current === controller) setBusy(false);
    }
  }

  return <section className="border-b border-border py-7" aria-labelledby="claim-title">
    <h2 id="claim-title" className="text-heading text-ink">Check an investment pitch</h2>
    <p className="mt-2 max-w-3xl text-small text-ink2">This checks for known warning phrases, not the truth of an offer. It does not look up a provider or establish whether an investment is safe.</p>
    <form onSubmit={submit} noValidate className="mt-5 max-w-3xl">
      <label htmlFor="claim-text" className="text-small font-semibold text-ink">Claim or message to check</label>
      <textarea id="claim-text" value={text} maxLength={5000} rows={5} onChange={(event) => {
        request.current?.abort(); setBusy(false); setResult(null); setError(""); setText(event.target.value);
      }} aria-describedby="claim-privacy claim-count claim-error" aria-invalid={Boolean(error)} className="mt-2 block w-full resize-y rounded-control border border-border bg-surface p-3 text-body text-ink" />
      <p id="claim-count" className="mt-1 text-caption tabular-nums text-ink3">{text.length.toLocaleString("en-KE")} / 5,000 characters</p>
      <p id="claim-privacy" className="mt-3 text-small text-ink2">Remove names, phone numbers, account details, PINs, passwords, and private financial information. Submitting sends this text to PesaRoute&apos;s API, which stores the submitted check. Typing alone sends nothing.</p>
      <label className="mt-4 flex items-start gap-3 text-small text-ink">
        <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-1 h-4 w-4 flex-none accent-primary" />
        I have removed private details and agree to submit this text for checking.
      </label>
      <p id="claim-error" role="alert" className="mt-3 text-small text-danger">{error}</p>
      <button type="submit" disabled={busy || !consent} className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-control bg-primary px-5 text-small font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">
        {busy ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden /> : <ShieldAlert className="h-4 w-4" aria-hidden />}{busy ? "Checking claim" : "Check for warning phrases"}
      </button>
    </form>
    {result ? <div className="mt-7 max-w-3xl border-t border-border pt-6" role="status">
      <h3 className="text-subhead text-ink">{result.flags.length ? `${result.flags.length} ${result.flags.length === 1 ? "phrase" : "phrases"} to inspect` : "No listed warning phrases matched"}</h3>
      <p className="mt-2 text-small font-semibold text-warning">This is not a safety verdict. Missing warning phrases do not mean the offer is legitimate.</p>
      <ul className="mt-4 divide-y divide-border">{result.flags.map((flag, index) => <li key={index} className="py-3 text-small text-ink2"><strong className="text-ink">{flag.phrase}</strong><p className="mt-1">{flag.reason}</p></li>)}</ul>
      <h3 className="mt-5 text-subhead text-ink">Questions to verify independently</h3>
      <ul className="mt-3 list-disc space-y-2 pl-5 text-small text-ink2">{result.questions_to_ask.map((question) => <li key={question}>{question}</li>)}</ul>
      <p className="mt-5 text-caption text-ink3">{result.disclaimer}</p>
    </div> : null}
  </section>;
}
