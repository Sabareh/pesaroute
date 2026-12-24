"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";

const LEARN_NAV = [
  { href: "/learn", label: "Overview", matches: (path: string) => path === "/learn" },
  { href: "/learn/tracks", label: "Tracks", matches: (path: string) => path.startsWith("/learn/tracks") || path.startsWith("/learn/courses") },
  { href: "/learn/practice", label: "Practice", matches: (path: string) => path === "/learn/practice" },
  { href: "/learn/assessments", label: "Assess", matches: (path: string) => path.startsWith("/learn/assessments") },
  { href: "/learn/resources", label: "Resources", matches: (path: string) => path.startsWith("/learn/resources") },
  { href: "/learn/my-activity", label: "Activity", matches: (path: string) => path.startsWith("/learn/my-activity") }
];

export function LearnLayoutShell({ children }: { children: ReactNode }) {
  const pathname = usePathname() || "";
  const navRef = useRef<HTMLElement>(null);
  const isFocusedPlayer =
    pathname.startsWith("/learn/lessons/") ||
    pathname.startsWith("/learn/practice/");

  useEffect(() => {
    const nav = navRef.current;
    const active = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!nav || !active || nav.scrollWidth <= nav.clientWidth) return;
    const navRect = nav.getBoundingClientRect();
    const activeRect = active.getBoundingClientRect();
    const centeredLeft = nav.scrollLeft + activeRect.left - navRect.left - (nav.clientWidth - activeRect.width) / 2;
    nav.scrollTo({ left: Math.max(0, centeredLeft), behavior: "auto" });
  }, [pathname]);

  if (isFocusedPlayer) {
    return <>{children}</>;
  }

  return (
    <div className="pr-page-container pb-10">
      <nav ref={navRef} aria-label="Learning" className="scrollbar-none sticky top-16 z-20 -mx-5 overflow-x-auto border-b border-border bg-background px-5 sm:mx-0 sm:px-0">
        <div className="flex min-w-max snap-x snap-mandatory gap-6">
          {LEARN_NAV.map((item) => {
            const active = item.matches(pathname);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex min-h-12 min-w-11 snap-start items-center justify-center border-b-2 text-sm font-semibold transition ${
                  active
                    ? "border-primary text-textPrimary"
                    : "border-transparent text-textSecondary hover:border-borderStrong hover:text-textPrimary"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
      <div className="py-8">{children}</div>
    </div>
  );
}
