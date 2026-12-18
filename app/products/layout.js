import Image from 'next/image';
import RangeArt from '@/components/RangeArt';
import { shimlaSketch } from '@/lib/images';
import './products.css';

export default function ShopLayout({ children }) {
  return (
    <div className="shop-layout">
      <div className="shop-scene" aria-hidden="true">
        <Image src={shimlaSketch} alt="" />
        <RangeArt />
        <RangeArt />
      </div>
      {children}
    </div>
  );
}
