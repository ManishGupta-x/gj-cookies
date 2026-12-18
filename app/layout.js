import { Bricolage_Grotesque, Poppins, Signika } from 'next/font/google';
import './styles/site.css';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import { OrderProvider } from '@/components/OrderProvider';
import Reveal from '@/components/Reveal';
import { gjMark } from '@/lib/images';
import { SITE_ORIGIN, SITE_URL, absolute } from '@/lib/site';

// The Golden Bake design system's three faces, self-hosted by next/font.
// Bricolage loads as a variable font with its width axis: the hero's giant word is set condensed (font-stretch).
const display = Bricolage_Grotesque({ subsets: ['latin'], axes: ['wdth', 'opsz'], variable: '--font-display', display: 'swap' });
const headline = Poppins({ subsets: ['latin'], weight: ['600', '700', '800'], variable: '--font-headline', display: 'swap' });
const note = Poppins({ subsets: ['latin'], weight: '300', style: 'italic', variable: '--font-note', display: 'swap' });
const sans = Signika({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-sans', display: 'swap' });

const DESCRIPTION = 'GuptaJees Cookies. Jowar, Ragi and Coconut. Baked in Shimla.';

export const metadata = {
  metadataBase: new URL(SITE_ORIGIN), // origin only: Next adds basePath to the icon and share-image routes
  title: {
    default: 'GuptaJees Cookies | Baked in Shimla',
    template: '%s · GuptaJees Shimlawale',
  },
  description: DESCRIPTION,
  applicationName: 'GuptaJees Shimlawale',
  alternates: { canonical: SITE_URL },
  openGraph: { type: 'website', siteName: 'GuptaJees Shimlawale', locale: 'en_IN', description: DESCRIPTION, url: SITE_URL },
  twitter: { card: 'summary_large_image' },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#1C120B',
};

const orgJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'GuptaJees Shimlawale',
  url: SITE_URL,
  logo: absolute(gjMark.src),
  description: DESCRIPTION,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${display.variable} ${headline.variable} ${sans.variable} ${note.variable}`}>
      <body id="top">
        <a className="skip" href="#main">Skip to content</a>
        <OrderProvider>
          <Nav />
          <main id="main" tabIndex={-1}>{children}</main>
        </OrderProvider>
        <Footer />
        <Reveal />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd).replace(/</g, '\\u003c') }}
        />
      </body>
    </html>
  );
}
