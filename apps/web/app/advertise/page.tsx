import type { Metadata } from "next";

import { AdvertiseClient } from "./AdvertiseClient";

// Server wrapper: owns metadata; the interactive page lives in AdvertiseClient.
export const metadata: Metadata = {
  title: "Advertise on PesaRoute — reach Kenyans ready to invest",
  description:
    "County-targeted, clearly-labelled Sponsored placement for verified land sellers, developers, SACCOs and agents. From KES 4,500 per county per month — pause anytime.",
  alternates: { canonical: "/advertise" },
  openGraph: {
    title: "Reach Kenyans who are ready to invest.",
    description: "Verified partners, labelled Sponsored placement, county-level targeting. Paid placement never bends the facts.",
    url: "/advertise",
    images: ["/og/og-default.png"]
  }
};

export default function AdvertisePage() {
  return <AdvertiseClient />;
}
