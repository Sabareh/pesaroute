export type EditorialTopic = "foundations" | "mmf" | "time" | "land";

export function editorialTopic(subject: string): EditorialTopic {
  const text = subject.toLowerCase();
  if (/land|property|title deed|boundary/.test(text)) return "land";
  if (/treasury|bond|maturity|timeline|time and access/.test(text)) return "time";
  if (/money.market|mmf|pooled|fund manager/.test(text)) return "mmf";
  return "foundations";
}

export const editorialArt: Record<EditorialTopic, { src: string; alt: string }> = {
  foundations: { src: "/editorial/photos/foundations-photo.webp", alt: "A woman taking notes beside a laptop during online study." },
  mmf: { src: "/editorial/photos/mmf-photo.webp", alt: "A woman reviewing printed documents beside a laptop." },
  time: { src: "/editorial/photos/time-photo.webp", alt: "A person making notes with a calculator and laptop on the desk." },
  land: { src: "/editorial/photos/land-photo.webp", alt: "A dirt road through Oserengoni Wildlife Sanctuary in Kenya. Landscape context, not a property listing." }
};

export type ConceptKind = "return" | "access" | "buffer";

export function conceptKind(subject: string): ConceptKind {
  if (/emergency|buffer/i.test(subject)) return "buffer";
  if (/timeline|maturity|holding period|withdrawal/i.test(subject)) return "access";
  if (/fee|tax|return|yield|net outcome/i.test(subject)) return "return";
  if (/time|maturity|access|liquid|treasury/i.test(subject)) return "access";
  return "buffer";
}

// Fixed teaching examples, separate from provider rates and saved scenarios.
export function conceptNumbers(kind: ConceptKind, input: number) {
  const value = Number.isFinite(input) ? Math.max(0, Math.min(kind === "access" ? 120 : kind === "buffer" ? 60000 : 1000, input)) : 0;
  if (kind === "return") return { start: 1000, used: value, left: 1000 - value, total: 1000 };
  if (kind === "access") return { start: 91, used: value, left: Math.max(0, 91 - value), total: 120 };
  return { start: 60000, used: value, left: 60000 - value, total: 60000 };
}
