import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { products } from '../../products';
import CheckoutForm from './CheckoutForm';

export function generateStaticParams() {
  return products.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = products.find(item => item.slug === slug);
  return { title: product ? `Checkout ${product.name}` : 'Produk tidak ditemukan', robots: { index: false, follow: true }, alternates: { canonical: `/source-code/checkout/${slug}` } };
}

export default async function CheckoutPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = products.find(item => item.slug === slug);
  if (!product) notFound();
  return <CheckoutForm product={product} />;
}
