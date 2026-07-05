"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export function LearnLayoutShell({ children }: { children: ReactNode }) {
  const pathname = usePathname() || "";
  if (pathname.startsWith("/learn/lessons/") || pathname.startsWith("/learn/practice/")) {
    return <>{children}</>;
  }
  return <div className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8">{children}</div>;
}
