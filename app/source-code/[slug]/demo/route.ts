import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { products } from '../../products';

export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return products.filter(product => product.standalone).map(({ slug }) => ({ slug }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!products.some(product => product.standalone && product.slug === slug)) {
    return new Response(null, { status: 404 });
  }
  const html = await readFile(path.join(process.cwd(), 'app/source-code/templates', slug, 'index.html'), 'utf8');
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}
