import type React from "react"
import type { Metadata, Viewport } from "next"
import "./globals.css"
import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import { Toaster } from "@/components/ui/sonner"
import Script from "next/script"
import { ThemeProvider } from "@/components/theme-provider"
import { DirectionProvider } from "@/components/direction-provider"
import { ClientDashboardWrapper } from "@/components/client-dashboard-wrapper"
import { ClerkProviderWrapper } from "@/components/clerk-provider-wrapper"
import { ProjectsProvider } from "@/components/providers/projects-provider"
import { QueryProvider } from "@/components/providers/query-provider"
import { SentryUserContext } from "@/components/sentry-user-context"
import { getLanguageFromCookies, isRTL } from "@/lib/server-i18n"
import { config } from "@/lib/config"
import { projectsEnabled } from "@/lib/projects-switch"

const siteDescription =
  "GDG Qassim is a student-led community fostering innovation and technical skills through workshops, events, and collaborative projects. Track your points and climb the leaderboard."

export const metadata: Metadata = {
  metadataBase: new URL(config.thisAppUrl),
  title: {
    default: "GDG Qassim",
    template: "%s - GDG Qassim",
  },
  description: siteDescription,
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: "/favicon.ico",
  },
  manifest: "/site.webmanifest",
  openGraph: {
    type: "website",
    siteName: "GDG Qassim",
    title: "GDG Qassim",
    description: siteDescription,
    images: ["/gdg.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "GDG Qassim",
    description: siteDescription,
    images: ["/gdg.png"],
  },
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // The tab bar sits above the home indicator (env(safe-area-inset-bottom)).
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f8fc" },
    { media: "(prefers-color-scheme: dark)", color: "#0e1014" },
  ],
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const [lang, projects] = await Promise.all([getLanguageFromCookies(), projectsEnabled()]);
  const rtl = isRTL(lang);

  return (
    <html lang={lang} dir={rtl ? 'rtl' : 'ltr'} suppressHydrationWarning>
      <head>
        {["GoogleSans-400-700", "Tajawal-500", "Tajawal-700", "Tajawal-800"].map((font) => (
          <link key={font} rel="preload" as="font" type="font/woff2" href={`/fonts/${font}.woff2`} crossOrigin="anonymous" />
        ))}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-Z62ENW3LFQ"
          strategy="afterInteractive"
        />
        <Script id="gtag-init" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-Z62ENW3LFQ');
          `}
        </Script>
        <Script
          defer
          data-domain="gdg-q.com"
          src="https://plausible.albrrak773.com/js/script.file-downloads.hash.outbound-links.pageview-props.tagged-events.js"
          strategy="afterInteractive"
        />
        <Script id="plausible-init" strategy="afterInteractive">
          {`window.plausible = window.plausible || function() { (window.plausible.q = window.plausible.q || []).push(arguments) }`}
        </Script>
      </head>
      <body className="font-sans antialiased overflow-x-clip max-lg:has-data-tab-bar:pb-26">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <ClientDashboardWrapper lang={lang}>
            <ClerkProviderWrapper>
              <SentryUserContext />
              <DirectionProvider dir={rtl ? 'rtl' : 'ltr'}>
                <QueryProvider>
                  <ProjectsProvider enabled={projects}>
                    <Navigation />
                    <main className="min-h-[60vh]">{children}</main>
                    <Footer />
                    <Toaster />
                  </ProjectsProvider>
                </QueryProvider>
              </DirectionProvider>
            </ClerkProviderWrapper>
          </ClientDashboardWrapper>
        </ThemeProvider>
      </body>
    </html>
  )
}
