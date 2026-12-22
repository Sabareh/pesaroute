export type SiteNavItem = {
  href: string;
  label: string;
  prefixes: string[];
};

export const SITE_NAV_ITEMS: SiteNavItem[] = [
  { href: "/learn", label: "Learn", prefixes: ["/learn", "/learning"] },
  { href: "/simulate", label: "Simulate", prefixes: ["/simulate"] },
  { href: "/marketplace", label: "Markets", prefixes: ["/marketplace", "/product-passports", "/check"] },
  { href: "/land", label: "Land", prefixes: ["/land", "/land-decision-safety"] },
  { href: "/pricing", label: "Pricing", prefixes: ["/pricing"] }
];

export function siteNavItemIsActive(pathname: string, item: SiteNavItem): boolean {
  return item.prefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}
