"use client";

import { RotateCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

export function RetryChecklist() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return <button type="button" disabled={pending} onClick={() => startTransition(() => router.refresh())} className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary disabled:opacity-60"><RotateCw size={16} aria-hidden="true" />{pending ? "Retrying..." : "Retry checklist"}</button>;
}
