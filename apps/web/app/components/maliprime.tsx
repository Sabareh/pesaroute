import Link from "next/link";
import Image from "next/image";
import TopicArt from "./TopicArt";
import { forwardRef } from "react";
import type {
  ButtonHTMLAttributes,
  ComponentType,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes
} from "react";

type IconType = ComponentType<{ className?: string; "aria-hidden"?: boolean }>;

type ActionProps = {
  children: ReactNode;
  className?: string;
  href?: string;
};

type EditorialImageProps = {
  alt: string;
  caption?: string;
  className?: string;
  imgClassName?: string;
  src: string;
};

type PageBannerVisual = {
  alt: string;
  src: string;
};

type BadgeTone = "primary" | "emerald" | "amber" | "danger" | "muted";

const badgeToneClass: Record<BadgeTone, string> = {
  primary: "text-textSecondary",
  emerald: "text-emerald",
  amber: "text-amber",
  danger: "text-danger",
  muted: "text-textSecondary"
};

// The global sidebar + top bar now live in AppFrame (rendered from the root layout),
// so the app shell is applied end-to-end. These keep their old call sites working:
// AppShell is a passthrough (no second <main>), and AppleLikeNav renders nothing.
export function AppShell({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

export function PageShell({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`pr-page-container py-8 ${className}`}>{children}</div>;
}

type BannerAccent = "green" | "amber" | "blue" | "violet";
type BannerArtKind = "layers" | "rings" | "shield" | "bars" | "compare" | "search";

// Legacy art/accent props remain accepted so deep links share the new header grammar.
export function PageBanner({
  eyebrow,
  title,
  description,
  badge,
  art,
  visual,
  children
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  badge?: string;
  accent?: BannerAccent;
  art?: BannerArtKind;
  visual?: PageBannerVisual;
  children?: ReactNode;
}) {
  return (
    <section className={`grid gap-6 border-b border-border pb-7 text-textPrimary ${art || visual ? "md:grid-cols-[minmax(0,1fr)_220px] md:items-center" : ""}`}>
      <div className="min-w-0">
        <h1 className="pr-page-title">{title}</h1>
        {description ? <p className="mt-3 max-w-3xl text-base leading-7 text-textSecondary">{description}</p> : null}
        {eyebrow || badge ? <p className="mt-3 text-xs text-textSecondary">{[eyebrow, badge].filter(Boolean).join(" / ")}</p> : null}
        {children ? <div className="mt-4">{children}</div> : null}
      </div>
      {art || visual ? <TopicArt subject={art === "shield" ? "evidence" : title} className="aspect-[5/2] md:aspect-[4/3]" /> : null}
    </section>
  );
}

export function AppleLikeNav() {
  return null;
}

export function PremiumCard({ children, className = "", id }: { children: ReactNode; className?: string; id?: string }) {
  return (
    <div className={`rounded-md border border-border bg-surface p-5 sm:p-6 ${className}`} id={id}>
      {children}
    </div>
  );
}

export function DashboardCard({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <PremiumCard className={className}>{children}</PremiumCard>;
}

export function HeroCard({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <section className={`relative overflow-hidden rounded-lg border border-border bg-surface p-6 shadow-soft sm:p-8 ${className}`}>
      <div className="relative">{children}</div>
    </section>
  );
}

export function EditorialImage({ alt, caption, className = "", imgClassName = "", src }: EditorialImageProps) {
  return (
    <figure className={`overflow-hidden rounded-lg border border-border bg-surface shadow-soft ${className}`}>
      <Image
        alt={alt}
        className={`h-full w-full object-cover ${imgClassName}`}
        height={800}
        sizes="(min-width: 1024px) 42vw, 100vw"
        src={src}
        width={1200}
      />
      {caption ? (
        <figcaption className="border-t border-border bg-surface px-4 py-3 text-xs leading-5 text-textSecondary">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}

export function LiquidHeroSection({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <section className={`relative isolate overflow-hidden bg-background px-5 py-16 sm:px-8 sm:py-24 ${className}`}>
      <div className="mx-auto max-w-7xl">{children}</div>
    </section>
  );
}

export function PrimaryButton({ children, className = "", href }: ActionProps) {
  const classes = `pr-action inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-primary px-5 text-sm font-semibold text-white hover:bg-primaryDark ${className}`;
  if (href) {
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }
  return <button className={classes}>{children}</button>;
}

export function SecondaryButton({ children, className = "", href }: ActionProps) {
  const classes = `pr-action inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-border bg-surface px-5 text-sm font-semibold text-textPrimary hover:border-borderStrong hover:bg-surfaceSubtle ${className}`;
  if (href) {
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }
  return <button className={classes}>{children}</button>;
}

export function AmountRangeSelector({ ranges }: { ranges: string[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {ranges.map((range, index) => (
        <button
          className={`min-h-14 rounded-lg border px-4 text-left text-sm font-semibold transition ${
            index === 1
              ? "border-primary bg-primary text-white"
              : "border-border bg-surface text-textPrimary hover:border-borderStrong hover:bg-surfaceSubtle"
          }`}
          key={range}
        >
          {range}
        </button>
      ))}
    </div>
  );
}

export function GoalChip({ active = false, children }: { active?: boolean; children: ReactNode }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3.5 py-2 text-sm font-semibold ${
        active ? "border-primary bg-primary text-white" : "border-border bg-surface text-textSecondary"
      }`}
    >
      {children}
    </span>
  );
}

export function LiquidPill({ active = false, children }: { active?: boolean; children: ReactNode }) {
  return <GoalChip active={active}>{children}</GoalChip>;
}

export function RiskBadge({ level }: { level: string }) {
  const tone: BadgeTone = level.toLowerCase().includes("high") ? "danger" : "muted";
  return <TrustBadge tone={tone}>{level} risk</TrustBadge>;
}

export function LiquidityBadge({ level }: { level: string }) {
  const tone: BadgeTone = level.toLowerCase().includes("high") ? "emerald" : "muted";
  return <TrustBadge tone={tone}>{level} liquidity</TrustBadge>;
}

export function PrivacyPromiseCard({ icon: Icon, text }: { icon?: IconType; text: string }) {
  return (
    <PremiumCard className="flex items-start gap-3">
      {Icon ? (
        <Icon className="mt-0.5 h-5 w-5 flex-none text-textTertiary" aria-hidden />
      ) : (
        <span className="mt-1 h-2.5 w-2.5 rounded-full bg-textTertiary" />
      )}
      <p className="text-sm font-medium leading-6 text-textSecondary">{text}</p>
    </PremiumCard>
  );
}

export function FeatureCard({ body, icon: Icon, title }: { body: string; icon?: IconType; title: string }) {
  return (
    <PremiumCard className="transition hover:-translate-y-0.5 hover:border-borderStrong">
      {Icon ? <Icon className="h-5 w-5 text-textTertiary" aria-hidden /> : null}
      <h3 className="mt-4 text-lg font-semibold">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-textSecondary">{body}</p>
    </PremiumCard>
  );
}

export function SimulatorCard(props: { body: string; icon?: IconType; title: string }) {
  return <FeatureCard {...props} />;
}

export function ProductPassportCard({
  body,
  category,
  href,
  liquidity,
  name,
  risk
}: {
  body: string;
  category: string;
  href: string;
  liquidity: string;
  name: string;
  risk: string;
}) {
  return (
    <Link href={href} className="block rounded-lg border border-border bg-surface p-5 shadow-card transition hover:-translate-y-0.5 hover:border-borderStrong sm:p-6">
      <p className="text-xs font-semibold uppercase text-textTertiary">{category}</p>
      <h3 className="mt-3 text-lg font-semibold text-textPrimary">{name}</h3>
      <p className="mt-3 text-sm leading-6 text-textSecondary">{body}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <RiskBadge level={risk} />
        <LiquidityBadge level={liquidity} />
      </div>
    </Link>
  );
}

export function ProfessionalCard({ body, firm, name, specialty }: { body: string; firm: string; name: string; specialty: string }) {
  return (
    <PremiumCard>
      <TrustBadge tone="emerald">Verified</TrustBadge>
      <h3 className="mt-4 text-lg font-semibold">{name}</h3>
      <p className="mt-1 text-sm font-medium text-textSecondary">{firm}</p>
      <p className="mt-3 text-sm font-semibold text-textPrimary">{specialty}</p>
      <p className="mt-3 text-sm leading-6 text-textSecondary">{body}</p>
    </PremiumCard>
  );
}

export function PricingCard({ body, ctaHref, ctaLabel, name, price }: { body: string; ctaHref: string; ctaLabel: string; name: string; price: string }) {
  return (
    <PremiumCard className="flex h-full flex-col">
      <h3 className="text-lg font-semibold">{name}</h3>
      <p className="mt-3 text-3xl font-semibold text-textPrimary">{price}</p>
      <p className="mt-3 flex-1 text-sm leading-6 text-textSecondary">{body}</p>
      <SecondaryButton href={ctaHref} className="mt-6">
        {ctaLabel}
      </SecondaryButton>
    </PremiumCard>
  );
}

export function EmptyState({ body, title }: { body: string; title: string }) {
  return (
    <PremiumCard className="text-center">
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-textSecondary">{body}</p>
    </PremiumCard>
  );
}

export function LoadingState({ label = "Loading..." }: { label?: string }) {
  return <p className="rounded-lg border border-border bg-surface px-4 py-3 text-sm font-medium text-textSecondary shadow-subtle">{label}</p>;
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="rounded-lg border border-danger/15 bg-danger/[0.06] px-4 py-3" role="alert">
      <p className="text-sm font-medium text-danger">{message}</p>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="mt-3 inline-flex min-h-10 items-center justify-center rounded-[4px] border border-danger/25 bg-surface px-4 text-sm font-semibold text-textPrimary transition hover:bg-surfaceSubtle"
        >
          Try again
        </button>
      ) : null}
    </div>
  );
}

// Shared form primitives — token-Tailwind styling so every input/select/textarea
// gets the same focus ring, borders, and disabled treatment across the app.
const controlBase =
  "w-full rounded-control border border-border bg-surface px-3 py-2 text-sm text-textPrimary placeholder:text-textTertiary transition focus:border-primary/50 focus:outline-none focus-visible:ring-4 focus-visible:ring-accent/25 disabled:opacity-60";

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(function Input(
  { className = "", ...props },
  ref
) {
  return <input ref={ref} className={`${controlBase} ${className}`} {...props} />;
});

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(function Select(
  { className = "", children, ...props },
  ref
) {
  return (
    <select ref={ref} className={`${controlBase} ${className}`} {...props}>
      {children}
    </select>
  );
});

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(function Textarea(
  { className = "", ...props },
  ref
) {
  return <textarea ref={ref} className={`${controlBase} min-h-[88px] resize-y ${className}`} {...props} />;
});

export function Field({ label, hint, children, className }: { label: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <label className={"block " + (className || "")}>
      <span className="mb-1.5 block text-[13px] font-semibold text-textSecondary">{label}</span>
      {children}
      {hint ? <span className="mt-1 block text-xs text-textTertiary">{hint}</span> : null}
    </label>
  );
}

export function FilterChip({
  active,
  children,
  className = "",
  ...props
}: { active?: boolean; children: ReactNode } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={
        "rounded-pill border px-3.5 py-[7px] text-[13px] font-semibold transition focus:outline-none focus-visible:ring-4 focus-visible:ring-accent/25 " +
        (active ? "border-primary bg-primary text-white" : "border-border text-textSecondary hover:border-borderStrong") +
        (className ? ` ${className}` : "")
      }
      {...props}
    >
      {children}
    </button>
  );
}

export function SectionHeader({ eyebrow, title, body }: { body?: string; eyebrow?: string; title: string }) {
  return (
    <header className="max-w-3xl">
      {eyebrow ? <p className="text-xs font-semibold uppercase text-textTertiary">{eyebrow}</p> : null}
      <h2 className="mt-3 text-3xl font-semibold leading-tight sm:text-4xl">{title}</h2>
      {body ? <p className="mt-4 text-base leading-7 text-textSecondary">{body}</p> : null}
    </header>
  );
}

export function TrustBadge({ children, className = "", tone = "primary" }: { children: ReactNode; className?: string; tone?: BadgeTone }) {
  return (
    <span className={`inline-flex items-center text-xs font-medium leading-5 ${badgeToneClass[tone]} ${className}`}>
      {children}
    </span>
  );
}

// Circular progress ring with one green progress colour. Centre slot renders
// whatever you pass as children (e.g. the percentage).
export function ProgressRing({
  value,
  size = 132,
  stroke = 10,
  children
}: {
  value: number;
  size?: number;
  stroke?: number;
  children?: ReactNode;
}) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = Math.max(0, Math.min(100, value));
  const offset = circumference - (pct / 100) * circumference;
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="rgb(var(--c-surfaceSubtle))" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgb(var(--c-accent))"
          strokeWidth={stroke}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 600ms ease" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">{children}</div>
    </div>
  );
}

const statToneClass: Record<"accent" | "amber" | "sky" | "muted", string> = {
  accent: "text-accent",
  amber: "text-amber",
  sky: "text-sky",
  muted: "text-textSecondary"
};

export function StatPill({
  icon: Icon,
  value,
  label,
  tone = "accent"
}: {
  icon?: IconType;
  value: ReactNode;
  label: string;
  tone?: "accent" | "amber" | "sky" | "muted";
}) {
  return (
    <div className="flex items-center gap-2.5 rounded-lg border border-border bg-surface px-4 py-3 shadow-card">
      {Icon ? <Icon className={`h-5 w-5 ${statToneClass[tone]}`} aria-hidden /> : null}
      <div>
        <p className="text-lg font-bold leading-none text-textPrimary">{value}</p>
        <p className="mt-1 text-xs font-medium text-textSecondary">{label}</p>
      </div>
    </div>
  );
}

const tileToneClass: Record<"accent" | "amber" | "violet" | "sky", string> = {
  accent: "bg-accent/15 text-accent",
  amber: "bg-amber/15 text-amber",
  violet: "bg-violet/15 text-violet",
  sky: "bg-sky/15 text-sky"
};

export function IconTile({
  icon: Icon,
  tone = "accent",
  title,
  body,
  href
}: {
  icon: IconType;
  tone?: "accent" | "amber" | "violet" | "sky";
  title: string;
  body: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="group flex flex-col rounded-lg border border-border bg-surface p-4 shadow-card transition hover:-translate-y-0.5 hover:border-borderStrong"
    >
      <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${tileToneClass[tone]}`}>
        <Icon className="h-5 w-5" aria-hidden />
      </span>
      <p className="mt-3 text-base font-semibold text-textPrimary">{title}</p>
      <p className="mt-1 text-sm leading-6 text-textSecondary">{body}</p>
    </Link>
  );
}

export function PortalShell({ children, title }: { children: ReactNode; title: string }) {
  return (
    <AppShell>
      <AppleLikeNav />
      <PageShell>
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase text-textTertiary">PesaRoute portal</p>
          <h1 className="mt-2 text-3xl font-semibold">{title}</h1>
        </div>
        {children}
      </PageShell>
    </AppShell>
  );
}
