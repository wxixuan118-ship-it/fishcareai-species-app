import type { Metadata } from 'next'
import './globals.css'
import Script from 'next/script'
import NavBar from '@/components/NavBar'
import Footer from '@/components/Footer'

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://www.fishcareai.com'),
  title: {
    default: 'Fish Species Database | FishCare AI',
    template: '%s | FishCare AI',
  },
  description: 'Comprehensive fish species profiles and care guides for freshwater and saltwater aquarium fish.',
  robots: { index: true, follow: true },
  other: {
    'google-adsense-account': 'ca-pub-6697313643773879',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-global-chrome="false" data-adsense-content="true">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* Same two families as every static page. */}
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
        />
        {/* Shared navbar look, served by the www site (same file as every static page). */}
        {/* eslint-disable-next-line @next/next/no-css-tags */}
        <link id="fishcare-nav-styles" rel="stylesheet" href="/assets/site-navigation.css?v=20261122b" />
      </head>
      <body>
        <NavBar />
        <main>{children}</main>
        <Footer />
        {/* GA4 + Clarity + cookie consent, shared with the static site.
            data-global-chrome="false" keeps this app's own NavBar/Footer. */}
        <Script
          src="/assets/site-compliance.js?v=20261207c"
          strategy="afterInteractive"
        />
        <Script src="/assets/app-cta.js?v=20261207c" strategy="afterInteractive" />
      </body>
    </html>
  )
}
