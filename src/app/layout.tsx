import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata } from "next";
import { Lato, Roboto_Mono } from "next/font/google";
import { PrintModeListener } from "@/lib/print-mode";
import { loadResume } from "@/lib/resume";
import { THEME_COLORS } from "@/lib/theme-color";
import "./globals.css";

const lato = Lato({
  variable: "--font-lato",
  subsets: ["latin"],
  weight: ["300", "400", "700", "900"],
  display: "swap",
});

const robotoMono = Roboto_Mono({
  variable: "--font-roboto-mono",
  subsets: ["latin"],
  display: "swap",
});

const description =
  "Senior backend engineer building distributed systems — .NET, Go, and Kubernetes-native architectures across insurance, e-commerce, and enterprise platforms.";

export function generateMetadata(): Metadata {
  const { resume } = loadResume();
  const title = `${resume.name} — ${resume.title}`;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || resume.website;

  return {
    metadataBase: siteUrl ? new URL(siteUrl) : undefined,
    title: {
      default: title,
      template: `%s — ${resume.name}`,
    },
    description,
    openGraph: {
      title,
      description,
      url: siteUrl,
      siteName: title,
      type: "profile",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
    robots: {
      index: true,
      follow: true,
    },
    alternates: {
      canonical: siteUrl,
    },
  };
}

export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: THEME_COLORS.dark },
    { media: "(prefers-color-scheme: dark)", color: THEME_COLORS.dark },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${lato.variable} ${robotoMono.variable} h-full antialiased`}
    >
      <head>
        <script id="theme">{`try {
          const theme = localStorage.getItem("theme");
          if (theme === "light" || theme === "system") document.documentElement.dataset.theme = theme;
        } catch {}`}</script>
      </head>
      <body className="min-h-full flex flex-col">
        <PrintModeListener />
        {children}
        {process.env.VERCEL && (
          <>
            <Analytics />
            <SpeedInsights />
          </>
        )}
      </body>
    </html>
  );
}
