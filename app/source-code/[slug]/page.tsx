import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowUpRight, Check } from 'lucide-react';
import { demoUrl, products, inquiryUrl } from '../products';

export function generateStaticParams() { return products.map(({ slug }) => ({ slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = products.find(item => item.slug === slug);
  return product ? { title: `${product.name} — Source Code`, description: product.description, alternates: { canonical: `/source-code/${slug}` }, openGraph: { title: `${product.name} — Naltech Source Code`, description: product.description, url: `/source-code/${slug}`, images: [{ url: product.image }] } } : { title: 'Produk tidak ditemukan' };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = products.find(item => item.slug === slug);
  if (!product) notFound();
  const sections = [
    { title: 'Tampilan & fitur demo', label: `${product.features.length} fitur`, items: product.features },
    { title: 'Teknologi & kebutuhan penggunaan', label: 'Spesifikasi', items: product.standalone ? ['Satu file index.html berisi HTML, CSS, JavaScript, dan aset visual.', 'Buka langsung di browser tanpa instalasi Node.js.'] : ['Dibangun menggunakan Next.js dan React dengan TypeScript.', 'Memerlukan lingkungan Node.js yang kompatibel serta package manager untuk menjalankan source code.', 'Pengetahuan dasar React dan CSS membantu saat mengubah desain dan konten. Versi runtime dan panduan instalasi dikonfirmasi bersama paket.'] },
    { title: 'Cakupan template frontend', label: 'Baca sebelum beli', items: ['Fokus pada tampilan dan interaksi yang bisa dicoba melalui live demo.', 'Database, login pengguna, payment gateway, dan pengelolaan data produksi tidak termasuk.', 'Konten, gambar, font, dan aset pihak ketiga perlu diperiksa hak penggunaannya untuk project komersial. Konfirmasikan aset yang disertakan saat konsultasi.'] },
    { title: 'Lisensi, pengiriman & support', label: 'Sesuai kesepakatan', items: ['Harga, file yang diterima, jumlah project yang diizinkan, serta penggunaan untuk klien dikonfirmasi sebelum pembayaran.', 'Source code dikirim sesuai metode yang disepakati setelah pembayaran; belum tersedia unduhan otomatis.', 'Bantuan instalasi, dokumentasi, periode support, dan update mengikuti paket yang disepakati.'] },
  ];
  const related = products.filter(item => item.slug !== slug).sort((a, b) => Number(b.category === product.category) - Number(a.category === product.category)).slice(0, 3);
  return (
    <main id="sc-main" className="sc-wrap sc-product">
      <nav className="sc-breadcrumb" aria-label="Breadcrumb"><Link href="/">Studio</Link><span>/</span><Link href="/source-code#katalog">Source code</Link><span>/</span><span aria-current="page">{product.name}</span></nav>
      <Link className="sc-back" href="/source-code#katalog"><ArrowLeft size={16} /> Kembali ke katalog</Link>
      <header className="sc-detail-heading"><span className="sc-eyebrow">{product.category} / FRONTEND TEMPLATE</span><h1>{product.name}<em> — your next start.</em></h1><p>{product.description}</p><div className="sc-tags"><span>{product.standalone ? 'HTML' : 'Next.js'}</span><span>{product.standalone ? 'CSS' : 'React'}</span><span>{product.standalone ? 'JavaScript' : 'TypeScript'}</span><span>Live demo tersedia</span></div></header>
      <div className="sc-product-grid sc-detail-grid"><div>
        <div className="sc-product-art" style={{ backgroundColor: product.color, backgroundImage: `linear-gradient(0deg,rgba(0,0,0,.6),transparent),url("${product.image}")` }}><span>THE NALTECH COLLECTION</span><strong>{product.name}</strong><a href={demoUrl(product)} target="_blank" rel="noopener noreferrer">Jelajahi live demo <ArrowUpRight size={18} /></a></div>
        <nav className="sc-detail-nav" aria-label="Bagian detail produk"><a href="#ringkasan">Ringkasan</a><a href="#fitur">Fitur & paket</a><a href="#pembuat">Pembuat</a></nav>
        <section id="ringkasan" className="sc-product-section"><span className="sc-eyebrow">ABOUT THE TEMPLATE</span><h2>Fondasi untuk ide Anda.</h2><p>{product.description} Template ini dapat menjadi titik awal tampilan website Anda. Coba demo untuk menilai desain dan interaksinya, lalu diskusikan bagian yang ingin disesuaikan dengan bisnis Anda.</p><h3>Yang dapat Anda jelajahi</h3><ul>{product.features.map(feature => <li key={feature}><Check size={17} />{feature}</li>)}</ul></section>
        <section id="fitur" className="sc-product-section sc-package"><span className="sc-eyebrow">EXPLORE THE DETAILS</span><h2>Kenali sebelum memilih.</h2><p>Fitur demo dan informasi paket dalam satu tempat.</p><div className="sc-detail-accordion">{sections.map((section, index) => <details key={section.title} open={index === 0}><summary><span className="sc-detail-number">0{index + 1}</span><span>{section.title}<small>{section.label}</small></span><b>+</b></summary><ul>{section.items.map(item => <li key={item}><Check size={15} /><span>{item}</span></li>)}</ul></details>)}</div></section>
        <section id="pembuat" className="sc-product-section sc-maker"><div className="sc-maker-mark">N<span>↗</span></div><div><span className="sc-eyebrow">DESIGNED & BUILT BY</span><h2>Naltech Studio</h2><p>Studio desain dan pengembangan website di Jakarta. Diskusikan penyesuaian desain, integrasi, dan kebutuhan deployment langsung dengan tim pembuat.</p><Link href="/">Kenali studio kami ↗</Link></div></section>
        <section className="sc-product-section sc-review-note"><h3>Ulasan pembeli</h3><p>Belum ada ulasan pembeli yang dipublikasikan untuk template ini. Anda dapat mencoba live demo dan bertanya langsung sebelum memilih paket.</p></section>
      </div><aside className="sc-product-info sc-purchase-panel" aria-label="Konsultasi paket source code"><div className="sc-offer"><small>PAKET SOURCE CODE</small><h2>Mulai dari desain<br />yang Anda suka.</h2><p className="sc-price-label">Harga via konsultasi</p><p>Konfirmasi ketersediaan, file yang disertakan, dan lisensi untuk kebutuhan Anda.</p><Link className="sc-button" href={`/source-code/checkout/${slug}`}>Pilih paket & lanjutkan <ArrowUpRight size={17} /></Link><a className="sc-demo-button" href={demoUrl(product)} target="_blank" rel="noopener noreferrer">Coba live demo ↗</a><dl className="sc-specs"><div><dt>Jenis produk</dt><dd>Template frontend</dd></div><div><dt>Teknologi</dt><dd>{product.standalone ? 'HTML, CSS & JavaScript' : 'Next.js & React'}</dd></div><div><dt>Backend</dt><dd>Belum termasuk</dd></div><div><dt>Pengiriman</dt><dd>Sesuai kesepakatan</dd></div></dl></div><div className="sc-scope"><h3>Butuh versi yang lebih personal?</h3><p>Perubahan konten, desain, backend, dan deployment dapat didiskusikan sebagai pekerjaan tambahan.</p><a href={inquiryUrl(product.name)} target="_blank" rel="noopener noreferrer">Diskusikan kebutuhan custom ↗</a></div></aside></div>
      <section className="sc-related"><div className="sc-section-heading"><div><span className="sc-eyebrow">MORE TO EXPLORE</span><h2>Pilihan lainnya.</h2></div><Link href="/source-code#katalog">Lihat semua template ↗</Link></div><div className="sc-related-grid">{related.map(item => <Link className="sc-related-card" href={`/source-code/${item.slug}`} key={item.slug}><div style={{ backgroundImage: `linear-gradient(0deg,rgba(0,0,0,.4),transparent),url("${item.image}")`, backgroundColor: item.color }}><span>{item.name}</span><ArrowUpRight size={22} /></div><small>{item.category}</small><h3>{item.name}</h3><p>{item.description}</p></Link>)}</div></section>
    </main>
  );
}
