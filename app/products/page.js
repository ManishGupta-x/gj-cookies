import Image from 'next/image';
import RangeArt from '@/components/RangeArt';
import { shimlaSketch } from '@/lib/images';
import { pageUrl } from '@/lib/site';
import Catalog from './Catalog';
import './products.css';

export const metadata = {
  title: 'Our cookies',
  description: 'Choose Jowar, Ragi or Coconut cookies for a single or bulk order.',
  alternates: { canonical: pageUrl('/products') },
  openGraph: { title: 'Our cookies · GuptaJees', url: pageUrl('/products') },
};

export default async function Products({ searchParams }) {
  const { mode } = await searchParams;
  return (
    <div className="shop-layout">
      <div className="shop-scene" aria-hidden="true">
        <Image src={shimlaSketch} alt="" />
        <RangeArt />
        <RangeArt />
      </div>
      <Catalog bulk={mode === 'bulk'} />
    </div>
  );
}
