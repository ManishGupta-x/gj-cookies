import { notFound } from 'next/navigation';
import { COOKIES } from '@/lib/cookies';
import { BRAND, PRODUCT } from '@/lib/texts';
import { pageUrl, productsPath } from '@/lib/site';
import Catalog from '../Catalog';

async function getCookie(params) {
  const { flavour } = await params;
  const cookie = COOKIES.find(item => item.id === flavour);
  if (!cookie) notFound();
  return cookie;
}

export async function generateMetadata({ params }) {
  const { id, name, description } = await getCookie(params);
  const title = name + ' ' + PRODUCT;
  const url = pageUrl(productsPath(id));
  return { title, description, alternates: { canonical: url }, openGraph: { title: title + ' · ' + BRAND, description, url } };
}

export default async function Flavour({ params, searchParams }) {
  const cookie = await getCookie(params);
  return <Catalog selected={cookie} bulk={(await searchParams).mode === 'bulk'} />;
}
