import { PRODUCTS } from '@/lib/products';
import { pageUrl } from '@/lib/site';

export default function sitemap() {
  return [
    { url: pageUrl('/'), changeFrequency: 'weekly', priority: 1 },
    ...PRODUCTS.map((p) => ({ url: pageUrl(`/cookies/${p.id}`), changeFrequency: 'monthly', priority: 0.8 })),
  ];
}
