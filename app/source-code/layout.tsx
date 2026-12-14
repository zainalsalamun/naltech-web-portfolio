import Link from 'next/link';
import { ArrowUpRight, Code2 } from 'lucide-react';
import { inquiryUrl } from './products';
import './store.css';

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return <div className="sc-store"><a className="sc-skip" href="#sc-main">Lewati ke konten</a><header className="sc-header sc-wrap"><Link className="sc-brand" href="/source-code"><span><Code2 size={21} /></span>naltech<span className="sc-brand-label">/ source code</span></Link><nav aria-label="Navigasi toko"><Link href="/source-code#katalog">Katalog</Link><Link href="/source-code#cara-beli">Cara beli</Link><Link href="/source-code#faq">FAQ</Link></nav><Link className="sc-studio-link" href="/">Studio <ArrowUpRight size={15} /></Link></header>{children}<footer className="sc-footer sc-wrap"><div><Link className="sc-brand" href="/source-code">naltech / source code</Link><p>Awal yang baik untuk website berikutnya.</p></div><a href={inquiryUrl()} target="_blank" rel="noopener noreferrer">Hubungi Naltech ↗</a><small>© {new Date().getFullYear()} Naltech Studio</small></footer></div>;
}
