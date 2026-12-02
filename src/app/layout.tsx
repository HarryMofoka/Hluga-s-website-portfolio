import type { Metadata } from "next";
import "@/styles.css";
import { SiteNav } from "@/components/SiteNav";
import { SplashScreen } from "@/components/SplashScreen";
import { CMSProvider } from "@/context/CMSContext";
import { getCMSConfig } from "@/lib/cms-db";

export const metadata: Metadata = {
  title: {
    default: "Lehlohonolo Mofokeng — Frontend Developer in Johannesburg",
    template: "%s | HLUGA.",
  },
  description:
    "HLUGA. — the portfolio of Lehlohonolo Mofokeng, a frontend developer in Johannesburg building fast, accessible, and interactive web experiences.",
  authors: [{ name: "Lehlohonolo Mofokeng" }],
  icons: {
    icon: "/images/hluga-mark.svg",
  },
  openGraph: {
    type: "website",
    title: "Lehlohonolo Mofokeng — HLUGA. Portfolio",
    description:
      "Frontend developer in Johannesburg building fast, accessible, and interactive web experiences.",
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const initialConfig = await getCMSConfig();
  // Strip private analytics from public SSR payload; analytics is loaded only inside authenticated CMS
  const publicConfig = {
    ...initialConfig,
    analytics: {
      totalViews: 0,
      uniqueVisitors: 0,
      avgTimeOnSite: "0m 00s",
      bounceRate: "0%",
      dailyMetrics: [],
      trafficSources: [],
      pageViews: [],
      topProjects: [],
      deviceStats: [],
      countryStats: [],
    },
  };

  return (
    <html lang="en" className="hluga">
      <head>
        <link rel="icon" href="/images/hluga-mark.svg" type="image/svg+xml" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap"
        />
      </head>
      <body className="hluga">
        <CMSProvider initialConfig={publicConfig}>
          <SplashScreen />
          <SiteNav />
          {children}
        </CMSProvider>
      </body>
    </html>
  );
}
