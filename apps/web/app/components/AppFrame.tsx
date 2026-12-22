"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { useAuth } from "../lib/auth";
import { BrandLogo } from "./BrandLogo";
import { SignInModal } from "../learn/ui";
import { SITE_NAV_ITEMS, siteNavItemIsActive } from "./siteNavigation";

/* Monochrome line icons (stroke = currentColor). No fills, no colour. */
type IconProps = { className?: string };
type IconFn = (p: IconProps) => ReactNode;
const I = ({ children, className }: { children: ReactNode; className?: string }) => (
  <svg className={className} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);
const GridIcon: IconFn = (p) => <I {...p}><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></I>;
const CalcIcon: IconFn = (p) => <I {...p}><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M8 7h8M8 11h0M12 11h0M16 11h0M8 15h0M12 15h0M16 15v3" /></I>;
const BookIcon: IconFn = (p) => <I {...p}><path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2z" /><path d="M4 19a2 2 0 0 0 2 2h12" /></I>;
const FileIcon: IconFn = (p) => <I {...p}><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5" /></I>;
const ShieldIcon: IconFn = (p) => <I {...p}><path d="M12 3 5 6v5c0 4 3 7 7 9 4-2 7-5 7-9V6z" /><path d="m9.5 12 2 2 3.5-4" /></I>;
const BookmarkIcon: IconFn = (p) => <I {...p}><path d="M6 3h12v18l-6-4-6 4z" /></I>;
const ClipboardIcon: IconFn = (p) => <I {...p}><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4V3h6v1" /><path d="M9 11h6M9 15h4" /></I>;
const SearchIcon: IconFn = (p) => <I {...p}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.2-3.2" /></I>;
const UserIcon: IconFn = (p) => <I {...p}><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></I>;
const TargetIcon: IconFn = (p) => <I {...p}><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="3" /></I>;
const LayersIcon: IconFn = (p) => <I {...p}><path d="m12 3 9 5-9 5-9-5z" /><path d="m3 13 9 5 9-5" /></I>;
const ActivityIcon: IconFn = (p) => <I {...p}><path d="M3 12h4l3 8 4-16 3 8h4" /></I>;

type NavLink = { href: string; label: string; icon: IconFn };
type SidebarGroup = { group: string; items: NavLink[] };
type Section = { key: string; label: string; href: string; prefixes: string[]; sidebar: SidebarGroup[] };

const SECTIONS: Section[] = [
  {
    key: "workspace",
    label: "Workspace",
    href: "/workspace",
    prefixes: ["/workspace", "/home"],
    sidebar: []
  },
  {
    key: "learn",
    label: "Learn",
    href: "/learn",
    prefixes: ["/learn", "/learning"],
    sidebar: [
      {
        group: "Learn",
        items: [
          { href: "/learn/tracks", label: "Tracks", icon: LayersIcon },
          { href: "/learn/practice", label: "Practice", icon: ActivityIcon },
          { href: "/learn/assessments", label: "Assessments", icon: ClipboardIcon },
          { href: "/learn/resources", label: "Guides and glossary", icon: BookIcon }
        ]
      }
    ]
  },
  {
    key: "compare",
    label: "Compare",
    href: "/marketplace/compare",
    prefixes: ["/marketplace", "/product-passports"],
    sidebar: [
      {
        group: "Compare",
        items: [
          { href: "/marketplace/finder", label: "Find by purpose", icon: TargetIcon },
          { href: "/marketplace/products", label: "Product directory", icon: GridIcon },
          { href: "/product-passports", label: "Product passports", icon: FileIcon },
          { href: "/marketplace/watchlist", label: "Shortlist", icon: BookmarkIcon }
        ]
      }
    ]
  },
  {
    key: "check",
    label: "Check",
    href: "/check",
    prefixes: ["/check", "/simulate", "/land-decision-safety", "/land"],
    sidebar: [
      {
        group: "Test assumptions",
        items: [
          { href: "/simulate", label: "Simulations", icon: CalcIcon },
          { href: "/land", label: "Land", icon: ShieldIcon }
        ]
      }
    ]
  },
  {
    key: "you",
    label: "You",
    href: "/you",
    prefixes: ["/you", "/provider", "/payments", "/terms", "/privacy", "/pricing"],
    sidebar: [
      {
        group: "Your work",
        items: [
          { href: "/marketplace/brief", label: "Comparison brief", icon: ClipboardIcon },
          { href: "/marketplace/watchlist", label: "Shortlist", icon: BookmarkIcon },
          { href: "/learn/my-activity", label: "Learning progress", icon: ActivityIcon },
          { href: "/professional", label: "Review preparation", icon: UserIcon }
        ]
      }
    ]
  }
];

function matchesPrefix(pathname: string, prefix: string): boolean {
  if (prefix === "/") return pathname === "/";
  return pathname === prefix || pathname.startsWith(prefix);
}

function activeSection(pathname: string): Section {
  if (pathname === "/marketplace/brief" || pathname === "/learn/my-activity") {
    return SECTIONS.find((section) => section.key === "you") ?? SECTIONS[0];
  }
  return SECTIONS.find((s) => s.prefixes.some((p) => matchesPrefix(pathname, p))) ?? SECTIONS[0];
}

function itemMatches(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

// The most specific (longest) matching item href in the section is the active one.
function activeItemHref(pathname: string, section: Section): string | null {
  let best: string | null = null;
  for (const grp of section.sidebar) {
    for (const item of grp.items) {
      if (itemMatches(pathname, item.href) && item.href.length > (best?.length ?? -1)) best = item.href;
    }
  }
  return best;
}

function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);
  function toggle() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("pesaroute_theme", next ? "dark" : "light");
    } catch {
      /* ignore */
    }
  }
  const SunIcon: IconFn = (p) => <I {...p}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></I>;
  const MoonIcon: IconFn = (p) => <I {...p}><path d="M21 12.8A8 8 0 0 1 11.2 3a7 7 0 1 0 9.8 9.8" /></I>;
  return (
    <button type="button" onClick={toggle} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-border text-textSecondary transition hover:bg-surfaceSubtle hover:text-textPrimary">
      {dark ? <SunIcon /> : <MoonIcon />}
    </button>
  );
}

export function AppFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? "/";
  const { ready, isAuthenticated, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const [signInOpen, setSignInOpen] = useState(false);
  const menuTriggerRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusDrawer = window.requestAnimationFrame(() => drawerRef.current?.querySelector<HTMLElement>("a[href]")?.focus());

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        menuTriggerRef.current?.focus();
        return;
      }
      if (event.key !== "Tab") return;

      const focusable = Array.from(
        drawerRef.current?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        ) ?? []
      );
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
      window.cancelAnimationFrame(focusDrawer);
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  // Standalone shells that ship their own chrome and must NOT use the app frame:
  //  - "/"            the marketing landing page
  //  - "/advertise"   the advertiser / partner marketing page
  //  - "/start" and "/mmf" acquisition landers (MarketingShell)
  //  - "/professional" the professional-review preview (its own top-nav + sidebar)
  //  - "/learning/*", "/learn/lessons/*", and "/learn/practice/*" immersive learning players
  // (Hooks above run unconditionally before this early return.)
  if (
    pathname === "/" ||
    pathname === "/advertise" ||
    pathname.startsWith("/advertise/") ||
    pathname === "/start" ||
    pathname === "/mmf" ||
    pathname.startsWith("/learning/") ||
    pathname.startsWith("/learn/lessons/") ||
    pathname.startsWith("/learn/practice/") ||
    pathname === "/professional" ||
    pathname.startsWith("/professional/")
  ) {
    return <>{children}</>;
  }

  const section = activeSection(pathname);
  const activeHref = activeItemHref(pathname, section);

  const MenuIcon: IconFn = (p) => <I {...p}><path d="M4 6h16M4 12h16M4 18h16" /></I>;
  const CloseIcon: IconFn = (p) => <I {...p}><path d="M6 6l12 12M18 6 6 18" /></I>;

  return (
    <div className="min-h-screen bg-background text-textPrimary">
      {/* Top navbar: primary sections. Stays the same on every page. */}
      <header className="sticky top-0 z-50 h-16 border-b border-border bg-surface/95 backdrop-blur">
        <div className="pr-page-container flex h-16 min-w-0 items-center gap-4 border-x border-border">
          <Link href="/" className="flex min-h-11 min-w-0 flex-none items-center" aria-label="PesaRoute home">
            <BrandLogo className="h-8 w-auto" priority />
          </Link>
          <nav className="mx-auto hidden h-full items-center gap-1 lg:flex" aria-label="Primary navigation">
            {SITE_NAV_ITEMS.map((item) => {
              const active = siteNavItemIsActive(pathname, item);
              return (
                <Link key={item.label} href={item.href} aria-current={active ? "page" : undefined} className={`pr-site-nav-link inline-flex h-full min-h-11 items-center px-3 text-sm transition-colors ${active ? "font-semibold text-primary" : "text-textSecondary hover:text-primary"}`}>
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="ml-auto flex shrink-0 items-center gap-2">
            <Link href="/marketplace/products" aria-label="Search products" title="Search products" className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-md border border-border text-textSecondary transition-colors hover:border-primary hover:text-primary sm:inline-flex">
              <SearchIcon />
            </Link>
            <div className="hidden sm:block">
              <ThemeToggle />
            </div>
            {ready && isAuthenticated ? (
              <div className="flex items-center gap-2">
                <Link href="/workspace" className="pr-action hidden min-h-11 items-center justify-center rounded-full bg-primary px-5 text-sm font-semibold text-white transition-colors hover:bg-primaryDark sm:inline-flex">
                  Open workspace
                </Link>
                <button type="button" onClick={signOut} aria-label="Sign out" title="Sign out" className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-border text-textPrimary transition-colors hover:border-primary hover:bg-surfaceSubtle hover:text-primary">
                  <UserIcon />
                </button>
              </div>
            ) : (
              <>
                <button type="button" onClick={() => setSignInOpen(true)} className="inline-flex min-h-11 items-center whitespace-nowrap px-2 text-sm font-medium text-textPrimary transition-colors hover:text-primary">
                  Log in
                </button>
                <Link href="/learn" className="pr-action hidden min-h-11 items-center justify-center rounded-full bg-primary px-5 text-sm font-semibold text-white transition-colors hover:bg-primaryDark sm:inline-flex">
                  Start free
                </Link>
              </>
            )}
          </div>
          <button
            ref={menuTriggerRef}
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-controls="app-section-navigation"
            aria-expanded={open}
            aria-label={open ? "Close navigation" : "Open navigation"}
            data-open={open}
            className="pr-nav-trigger flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-border text-textSecondary transition-colors hover:border-primary hover:bg-surfaceSubtle hover:text-primary lg:hidden"
          >
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </header>

      <div
        data-open={open}
        onClick={() => setOpen(false)}
        className={`pr-mobile-nav-backdrop fixed inset-0 top-16 z-30 bg-black/40 lg:hidden ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
        aria-hidden="true"
      />

      {/* Mobile navigation: the same primary destinations, followed by local task links. */}
      <aside
        ref={drawerRef}
        id="app-section-navigation"
        aria-label={`${section.label} navigation`}
        aria-hidden={!open}
        inert={!open}
        data-open={open}
        className={`pr-app-mobile-nav-panel pr-overlay-surface fixed inset-x-0 top-16 z-40 max-h-[calc(100vh-4rem)] overflow-y-auto border-b border-border bg-surface lg:hidden ${open ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-3 opacity-0"}`}
      >
        <nav className="mx-auto w-full max-w-[1280px] px-5 py-3 sm:px-8">
          {SITE_NAV_ITEMS.map((item) => {
            const active = siteNavItemIsActive(pathname, item);
            return (
              <Link key={item.label} href={item.href} aria-current={active ? "page" : undefined} className={`pr-mobile-nav-link flex min-h-11 items-center justify-between border-b border-border px-2 text-sm transition-colors ${active ? "bg-primarySoft font-semibold text-primary" : "font-medium text-textPrimary hover:bg-surfaceSubtle hover:text-primary"}`}>
                {item.label}
                <ArrowRight className="h-4 w-4 text-textTertiary" aria-hidden />
              </Link>
            );
          })}
          {section.sidebar.map((grp) => (
            <div key={grp.group} className="mt-4 border-t border-border pt-3">
              <p className="pb-2 text-[11px] font-semibold uppercase tracking-wider text-textTertiary">{grp.group}</p>
              {grp.items.map((item) => {
                const active = item.href === activeHref;
                const Icon = item.icon;
                return (
                  <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={`pr-mobile-nav-link flex min-h-11 items-center gap-3 border-b border-border px-2 text-sm transition-colors ${active ? "bg-primarySoft font-semibold text-primary" : "text-textSecondary hover:bg-surfaceSubtle hover:text-primary"}`}>
                    <Icon className="shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

      </aside>

      <div>
        <main className="pr-content-frame bg-background">{children}</main>
      </div>

      <SignInModal open={signInOpen} onClose={() => setSignInOpen(false)} />
    </div>
  );
}
