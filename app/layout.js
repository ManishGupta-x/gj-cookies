import { Inter, Playfair_Display, Poppins } from 'next/font/google';
import './styles/brand.css';
import './styles/shop.css';
import './styles/pop.css';
import './styles/home.css';
import './styles/cookies.css';
import './styles/fx.css';
import './styles/improve.css';
import CartProvider from '@/components/CartProvider';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';
import AddPopup from '@/components/AddPopup';
import StickyBar from '@/components/StickyBar';
import FX from '@/components/FX';
import logoMark from '@/assets/logo-mark.png';
import { SITE_ORIGIN, SITE_URL, absolute } from '@/lib/site';

// Self-hosted by next/font (the design pulled these from Google Fonts at runtime).
const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const poppins = Poppins({ subsets: ['latin'], weight: ['500', '600'], variable: '--font-poppins', display: 'swap' });
const playfair = Playfair_Display({ subsets: ['latin'], weight: ['600', '700'], variable: '--font-playfair', display: 'swap' });

const DESCRIPTION =
  'Premium health cookies from Shimla. No maida, no refined sugar, no preservatives — whole wheat, mountain jaggery and pure cow ghee, baked fresh to order.';

export const metadata = {
  // Origin only: Next adds basePath itself to the icon / share-image routes.
  metadataBase: new URL(SITE_ORIGIN),
  title: {
    default: 'GuptaJees Shimlawale — Premium Health Cookies, Pure & Authentic',
    template: '%s — GuptaJees Shimlawale',
  },
  description: DESCRIPTION,
  applicationName: 'GuptaJees Shimlawale',
  openGraph: { type: 'website', siteName: 'GuptaJees Shimlawale', locale: 'en_IN', description: DESCRIPTION },
  twitter: { card: 'summary_large_image' },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#FFF3E0',
};

const orgJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'GuptaJees Shimlawale',
  url: SITE_URL,
  logo: absolute(logoMark.src),
  description: DESCRIPTION,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${poppins.variable} ${playfair.variable}`}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <CartProvider>
          <Nav />
          <main id="main" tabIndex={-1}>{children}</main>
          <Footer />
          <CartDrawer />
          <AddPopup />
          <StickyBar />
          <FX />
        </CartProvider>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd).replace(/</g, '\\u003c') }}
        />
      </body>
    </html>
  );
}
