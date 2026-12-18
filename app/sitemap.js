import { pageUrl } from '@/lib/site';

export default function sitemap() {
  return [
    { url: pageUrl('/'), changeFrequency: 'weekly', priority: 1 },
    { url: pageUrl('/products'), changeFrequency: 'weekly', priority: 0.9 },
  ];
}
