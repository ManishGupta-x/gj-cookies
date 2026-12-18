import Image from 'next/image';
import { gjMark } from '@/lib/images';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-inner">
        <p className="footer-brand"><Image src={gjMark} alt="" className="brand-g" sizes="40px" /><span className="brand-name">GuptaJees Cookies</span></p>
        <a href="#top">Back to top ↑</a>
      </div>
    </footer>
  );
}
