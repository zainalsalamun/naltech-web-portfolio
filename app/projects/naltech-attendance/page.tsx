import type { Metadata } from 'next';
import Link from 'next/link';
import './attendance.css';

export const metadata: Metadata = {
  title: 'Naltech Attendance — Aplikasi Absensi Karyawan',
  description: 'Proyek aplikasi absensi karyawan dari Naltech Studio. Flutter untuk karyawan, dashboard Laravel untuk admin, validasi radius lokasi dan QR di server.',
  alternates: { canonical: '/projects/naltech-attendance' },
};

const features = [
  ['01', 'Datang dan pulang, tercatat.', 'Check-in dan check-out dengan validasi radius lokasi di server. Pengiriman berulang ditolak agar catatan kehadiran tetap konsisten.'],
  ['02', 'QR sesuai hari dan perusahaan.', 'Kode QR diperiksa kembali saat absensi disimpan, sesuai tanggal, perusahaan, serta tindakan datang atau pulang.'],
  ['03', 'Satu ruang untuk admin.', 'Kelola karyawan, shift, pengajuan izin, lembur, serta rekap kehadiran melalui dashboard web.'],
  ['04', 'Akses mengikuti perusahaan.', 'Hubungan pengguna dengan perusahaan menjadi dasar pembatasan query data operasional dan akses administrasi.'],
];

export default function AttendanceProject() {
  return (
    <main className="nat-project">
      <nav className="nat-nav">
        <Link href="/#work">← Portfolio Naltech</Link>
        <span>NALTECH STUDIO / PRODUCT DEVELOPMENT</span>
      </nav>

      <header className="nat-hero">
        <p className="nat-kicker"><span /> Dalam pengembangan</p>
        <h1>Naltech<br /><em>Attendance.</em></h1>
        <p className="nat-intro">Kehadiran tercatat.<br />Administrasi lebih teratur.</p>
        <p className="nat-description">Aplikasi mobile untuk absensi karyawan, terhubung dengan dashboard web bagi admin dan HR. Dibangun untuk mengelola kehadiran, lokasi kerja, dan jadwal dalam satu alur.</p>
      </header>

      <section className="nat-facts" aria-label="Informasi proyek">
        <div><span>Produk</span><strong>Absensi & operasional HR</strong></div>
        <div><span>Platform</span><strong>Flutter mobile + Laravel web</strong></div>
        <div><span>Status</span><strong>Stabilisasi MVP</strong></div>
      </section>

      <section className="nat-features" aria-labelledby="nat-feature-title">
        <div className="nat-section-heading"><p>RUANG LINGKUP PRODUK</p><h2>Alur sederhana.<br />Fondasi yang diperkuat.</h2></div>
        <div>{features.map(([number, title, description]) => (
          <article key={number} className="nat-feature"><span>{number}</span><div><h3>{title}</h3><p>{description}</p></div></article>
        ))}</div>
      </section>

      <section className="nat-progress">
        <p>CATATAN PENGEMBANGAN</p>
        <h2>Masih dikerjakan,<br />dengan arah yang jelas.</h2>
        <div><p>Fokus saat ini adalah konsistensi absensi, pemeriksaan lokasi di server, dan pemisahan data operasional perusahaan. Tahap berikutnya mencakup pengujian perangkat dan penyempurnaan pengalaman pengguna.</p><p>Halaman ini adalah ringkasan proyek, bukan demo aplikasi live. Verifikasi wajah sisi server belum tersedia dan mode tersebut sementara dinonaktifkan.</p></div>
      </section>

      <footer className="nat-footer"><Link href="/#work">← Lihat proyek lainnya</Link><span>Naltech Studio · Web & Mobile Development</span></footer>
    </main>
  );
}
