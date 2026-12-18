import { COOKIES } from '@/lib/cookies';
import { pageUrl, productsPath } from '@/lib/site';

export default function sitemap() {
  return [
    { url: pageUrl('/'), changeFrequency: 'weekly', priority: 1 },
    { url: pageUrl('/products'), changeFrequency: 'weekly', priority: 0.9 },
    ...COOKIES.map(({ id }) => ({ url: pageUrl(productsPath(id)), changeFrequency: 'weekly', priority: 0.8 })),
  ];
}
