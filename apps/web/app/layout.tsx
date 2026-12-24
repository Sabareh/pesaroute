import type { Metadata } from "next";
import "@fontsource-variable/inter/wght.css";
import "./globals.css";
import { AppFrame } from "./components/AppFrame";
import { AuthProvider } from "./lib/auth";

export const metadata: Metadata = {
  metadataBase: new URL("https://pesaroute.co.ke"),
  title: {
    template: "%s | PesaRoute",
    default: "PesaRoute — Understand the route before you invest | Kenya"
  },
  description:
    "PesaRoute helps Kenyans learn, compare, simulate, journal, and prepare evidence-based questions before moving money into MMFs, SACCOs, Treasury bills, stocks, land, chamas, and global investments.",
  openGraph: {
    type: "website",
    siteName: "PesaRoute",
    locale: "en_KE",
    images: ["/og/og-default.png"]
  },
  twitter: {
    card: "summary_large_image",
    images: ["/og/og-default.png"]
  }
};

// Sets the theme class before first paint to avoid a flash. Saved choice wins;
// otherwise fall back to the OS/browser preference.
const themeScript = `(function(){try{var t=localStorage.getItem('pesaroute_theme');var d=t?t==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;if(d)document.documentElement.classList.add('dark');}catch(e){}})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <AuthProvider>
          <AppFrame>{children}</AppFrame>
        </AuthProvider>
      </body>
    </html>
  );
}
