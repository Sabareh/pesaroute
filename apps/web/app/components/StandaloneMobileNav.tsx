"use client";

import { ArrowRight, Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { SITE_NAV_ITEMS } from "./siteNavigation";

type MobileAction = {
  href: string;
  label: string;
  primary?: boolean;
};

export function StandaloneMobileNav({ actions = [] }: { actions?: MobileAction[] }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusFirst = window.requestAnimationFrame(() => navRef.current?.querySelector<HTMLElement>("a[href]")?.focus());

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = Array.from(navRef.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])') ?? []);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.cancelAnimationFrame(focusFirst);
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-controls="standalone-mobile-navigation"
        aria-expanded={open}
        aria-label={open ? "Close navigation" : "Open navigation"}
        onClick={() => setOpen((value) => !value)}
        data-open={open}
        className="pr-nav-trigger flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-[#D7DEE7] text-[#0D253D] transition-colors hover:border-[#533AFD] hover:text-[#533AFD] lg:hidden"
      >
        {open ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
      </button>
      <div
        data-open={open}
        className={`pr-mobile-nav-backdrop fixed inset-0 top-16 z-40 bg-[#0D253D]/25 lg:hidden ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />
      <nav
        ref={navRef}
        id="standalone-mobile-navigation"
        aria-label="Mobile main navigation"
        aria-hidden={!open}
        inert={!open}
        data-open={open}
        className={`pr-app-mobile-nav-panel pr-overlay-surface fixed inset-x-0 top-16 z-[60] border-b border-[#D7DEE7] bg-white lg:hidden ${open ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-3 opacity-0"}`}
      >
        <div className="mx-auto flex max-h-[calc(100vh-4rem)] max-w-[1280px] flex-col overflow-y-auto px-5 py-3 sm:px-8">
          {SITE_NAV_ITEMS.map((item) => (
            <Link key={item.label} href={item.href} onClick={() => setOpen(false)} className="pr-mobile-nav-link inline-flex min-h-11 items-center justify-between border-b border-[#E3E8EE] text-[15px] font-semibold text-[#0D253D]">
              {item.label}
              <ArrowRight className="h-4 w-4 text-[#697386]" aria-hidden />
            </Link>
          ))}
          {actions.map((action) => (
            <Link
              key={action.label}
              href={action.href}
              onClick={() => setOpen(false)}
              className={action.primary ? "pr-action pr-mobile-nav-link mt-3 inline-flex min-h-11 items-center justify-center rounded-full bg-[#533AFD] px-5 text-[14.5px] font-semibold text-white" : "pr-mobile-nav-link inline-flex min-h-11 items-center justify-between border-b border-[#E3E8EE] text-[15px] font-semibold text-[#0D253D]"}
            >
              {action.label}
              {!action.primary ? <ArrowRight className="h-4 w-4 text-[#697386]" aria-hidden /> : null}
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
}
