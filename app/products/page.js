import { BRAND, META, NAV } from '@/lib/texts';
import { pageUrl } from '@/lib/site';
import Catalog from './Catalog';

export const metadata = {
  title: NAV.cookies,
  description: META.catalog,
  alternates: { canonical: pageUrl('/products') },
  openGraph: { title: NAV.cookies + ' · ' + BRAND, url: pageUrl('/products') },
};

export default async function Products({ searchParams }) {
  const { mode } = await searchParams;
  return <Catalog bulk={mode === 'bulk'} />;
}
