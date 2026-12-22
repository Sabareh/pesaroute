import type { ReactNode } from "react";
import { LandNavigation } from "./LandNavigation";

export default function LandLayout({ children }: { children: ReactNode }) {
  return <><LandNavigation />{children}</>;
}
