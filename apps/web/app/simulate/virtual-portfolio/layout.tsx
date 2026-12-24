import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "What-if portfolio",
  description:
    "Build a private educational portfolio with virtual money, visible assumptions, and no investment execution.",
  alternates: { canonical: "/simulate/virtual-portfolio" }
};

export default function VirtualPortfolioLayout({ children }: { children: ReactNode }) {
  return children;
}
