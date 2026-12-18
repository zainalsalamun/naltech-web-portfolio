import ProjectShowcase from './ProjectShowcase';
import './home-themes.css';
import './home-motion.css';
import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  alternates: {
    canonical: '/',
  },
};

const whatsappUrl = 'https://wa.me/6281573550017?text=Halo%20Naltech%2C%20saya%20ingin%20konsultasi%20tentang%20website.';
const emailUrl = 'mailto:naltechai@gmail.com';

const projects = [
  { slug: 'nala-timepiece', type: 'Luxury Watches', name: 'NALA Timepiece', result: '3D mechanical scrollytelling', theme: 'timepiece', number: '42' },
  { slug: 'senja-coffee', type: 'Food & Beverage', name: 'Senja Coffee', result: 'Tropical editorial concept', theme: 'coffee', number: '01' },
  { slug: 'ruang-arsitek', type: 'Architecture & Interior Studio', name: 'RUANG/STUDIO', result: 'Architecture portfolio & building cost estimator', theme: 'space', number: '02' },
  { slug: 'lumiere-skincare', type: 'Beauty & Wellness', name: 'Lumière', result: 'Beauty commerce concept', theme: 'lumiere', number: '03' },
  { slug: 'naltech-pay', type: 'Fintech Concept', name: 'Naltech Pay', result: 'Product landing experience', theme: 'pay', number: '04' },
  { slug: 'nalaride', type: 'Vehicle Rental', name: 'NalaRide', result: 'Rental booking experience', theme: 'ride', number: '05' },
  { slug: 'karsa-coffee', type: 'Coffee Shop', name: 'Karsa Coffee', result: 'Coffee shop brand experience', theme: 'karsa', number: '06' },
  { slug: 'nara-atelier', type: 'Fashion & Apparel', name: 'NARA Atelier', result: 'Editorial commerce experience', theme: 'nara', number: '07' },
  { slug: 'nalatix', type: 'Travel & Ticketing', name: 'NalaTiket', result: 'Online travel & ticketing experience', theme: 'tix', number: '08' },
  { slug: 'nalafood', type: 'Food Delivery', name: 'NalaFood', result: 'Online food ordering experience', theme: 'food', number: '09' },
  { slug: 'nalahijab', type: 'Modest Fashion', name: 'NalaHijab', result: 'Hijab brand landing experience', theme: 'hijab', number: '10' },
  { slug: 'nalasablon', type: 'Printing & Packaging', name: 'NalaSablon', result: 'Screen printing & packaging experience', theme: 'sablon', number: '11' },
  { slug: 'nalajewels', type: 'Fine Jewelry', name: 'NalaJewels', result: 'Luxury jewelry brand experience', theme: 'jewels', number: '12' },
  { slug: 'nalacatering', type: 'Wedding & Catering', name: 'NalaCatering', result: 'Luxury wedding & catering experience', theme: 'catering', number: '13' },
  { slug: 'nalacandi', type: 'Heritage Tourism', name: 'NalaCandi', result: 'Temple heritage booking experience', theme: 'candi', number: '14' },
  { slug: 'nalaedu', type: 'EdTech & E-Learning', name: 'NalaEdu', result: 'Interactive learning app experience', theme: 'edu', number: '15' },
  { slug: 'nalainvest', type: 'Fintech & Investment', name: 'NalaInvest', result: 'Mutual fund marketplace experience', theme: 'invest', number: '16' },
  { slug: 'nalacode', type: 'Coding & Tech Bootcamp', name: 'NalaCode', result: 'Interactive coding academy experience', theme: 'code', number: '17' },
  { slug: 'nalastay', type: 'Hospitality & Vacation Rentals', name: 'NalaStay', result: 'Vacation rental & host experience', theme: 'stay', number: '18' },
  { slug: 'nalalaundry', type: 'Daily Services & Laundry', name: 'NalaLaundry', result: 'Premium laundry & pickup experience', theme: 'laundry', number: '19' },
  { slug: 'nalafarm', type: 'Healthy Food & UMKM Profile', name: 'NalaFarm', result: 'Gluten-free brand company profile', theme: 'farm', number: '20' },
  { slug: 'laundro', type: 'On-Demand Laundry & Pickup', name: 'Laundro', result: 'Doorstep pickup laundry experience', theme: 'laundro', number: '21' },
  { slug: 'motocare', type: 'Automotive & Workshop Service', name: 'MotoCare', result: 'Motorcycle repair & diagnostic experience', theme: 'motocare', number: '22' },
  { slug: 'acfix', type: 'HVAC & Climate Service', name: 'ACFix', result: 'Air conditioning repair & cost estimator experience', theme: 'acfix', number: '23' },
  { slug: 'naltech-digital', type: 'Mobile & Software Agency', name: 'Naltech Digital', result: 'Mobile app & web software solution', theme: 'digital', number: '24' },
  { slug: 'nalcut', type: 'Gentlemen Grooming & Barbershop', name: 'Nalcut Barber', result: 'On-demand barbershop booking system', theme: 'barber', number: '25' },
  { slug: 'seraya-wedding', type: 'Luxury Wedding Organizer', name: 'Seraya Wedding', result: 'Interactive wedding budget simulator & planning', theme: 'wedding', number: '26' },
  { slug: 'lensa-cerita', type: 'Photography & Visual Studio', name: 'Lensa Cerita', result: 'Graduation, wedding, & product photo booking', theme: 'photo', number: '27' },
  { slug: 'rasa-nusantara', type: 'Local Food & Reseller Platform', name: 'Rasa Nusantara', result: 'Authentic local snack e-catalog & reseller profit simulator', theme: 'food-local', number: '28' },
  { slug: 'lumiera-clinic', type: 'Aesthetic Clinic & Skin Health', name: 'Lumiera Clinic', result: 'Consultation & treatment booking experience', theme: 'clinic', number: '29' },
  { slug: 'ringnet', type: 'Internet Service Provider', name: 'RingNet', result: 'Fiber coverage, package finder & business consultation', theme: 'ringnet', number: '30' },
  { slug: 'nalchester', type: 'Football Media & Fan Community', name: 'Nalchester', result: 'Manchester United fan-media brand experience', theme: 'nalchester', number: '31' },
  { slug: 'the-united-wave', type: 'Football Media & Fan Community', name: 'The United Wave', result: 'Fan-media editorial hub & community experience', theme: 'united-wave', number: '32' },
  { slug: 'podkesan-cur', type: 'Comedy Podcast & Community', name: 'PODKESAN CUR', result: 'Podcast episode hub & community experience', theme: 'podkesan', number: '33' },
  { slug: 'nala-mobile', type: 'Mobile Showroom', name: 'Nala Mobile', result: 'Smartphone showroom landing experience', theme: 'mobile', number: '34' },
  { slug: 'nala-auto', type: 'Car Showroom', name: 'Nala Auto', result: 'Premium used-car showroom experience', theme: 'auto', number: '35' },
  { slug: 'nala-soda', type: 'Food & Beverage', name: 'Nala Soda', result: 'Interactive beverage launch experience', theme: 'soda', number: '36' },
  { slug: 'pixi-creative', type: 'Event Organizer & MICE Planner', name: 'PIXI CREATIVE', result: 'Interactive event budget simulator & MICE planner', theme: 'pixi', number: '37' },
  { slug: 'umrah-checklist', type: 'Travel Utility', name: 'Checklist Umrah', result: 'Interactive 10-day preparation checklist', theme: 'umrah', number: '38', href: '/umrah-checklist' },
  { slug: 'naltech-attendance', type: 'Web & Mobile Application', name: 'Naltech Attendance', result: 'Absensi karyawan · Dalam pengembangan', theme: 'space', number: '39', href: '/projects/naltech-attendance' },
];

const services = [
  { icon: '✦', title: 'Website Bisnis', text: 'Landing page dan company profile yang menjelaskan value bisnis dengan cepat dan meyakinkan.' },
  { icon: '◎', title: 'Mobile App', text: 'Pengembangan aplikasi Android dan iOS (Flutter) yang responsif, cepat, dan siap rilis ke Play Store & App Store.' },
  { icon: '↗', title: 'Web Development', text: 'Website modern yang cepat, aman, mudah dirawat, dan siap tumbuh bersama bisnis.' },
  { icon: '◌', title: 'Growth Support', text: 'Optimasi performa, analitik, SEO dasar, serta dukungan setelah website diluncurkan.' },
];

const faqs = [
  ['Berapa lama proses pembuatan website?', 'Rata-rata 2–5 minggu, tergantung jumlah halaman dan kompleksitas fitur. Timeline final kami sepakati sebelum project dimulai.'],
  ['Apakah saya bisa mengubah konten sendiri?', 'Bisa. Kami dapat menyiapkan sistem pengelolaan konten yang sederhana serta panduan penggunaan untuk tim Anda.'],
  ['Apakah sudah termasuk domain dan hosting?', 'Kami membantu memilih dan menyiapkan domain serta hosting. Biaya layanan pihak ketiga akan dijelaskan secara transparan sejak awal.'],
  ['Bagaimana proses revisinya?', 'Setiap tahap memiliki sesi review terjadwal. Anda dapat memberi masukan terarah sebelum kami lanjut ke tahap berikutnya.'],
];

const structuredData = [
  {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    '@id': 'https://studio.naltech.web.id/#organization',
    name: 'Naltech Studio',
    alternateName: ['Naltech Web Studio', 'Naltech'],
    description: 'Jasa pembuatan website profesional, landing page konversi tinggi, aplikasi mobile (Android & iOS), dan web development modern untuk UMKM dan bisnis di Indonesia.',
    url: 'https://studio.naltech.web.id',
    logo: 'https://studio.naltech.web.id/naltech-logo.png',
    image: 'https://studio.naltech.web.id/og.png',
    email: 'naltechai@gmail.com',
    telephone: '+6281573550017',
    priceRange: '$$',
    areaServed: {
      '@type': 'Country',
      name: 'Indonesia',
    },
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Jakarta',
      addressLocality: 'Jakarta',
      addressRegion: 'DKI Jakarta',
      postalCode: '12410',
      addressCountry: 'ID',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: -6.2088,
      longitude: 106.8456,
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        opens: '08:00',
        closes: '21:00',
      },
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: '+6281573550017',
      contactType: 'customer service',
      availableLanguage: ['Indonesian', 'English'],
    },
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Layanan Pembuatan Website Naltech Studio',
      itemListElement: services.map((s, idx) => ({
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: s.title,
          description: s.text,
        },
        position: idx + 1,
      })),
    },
    sameAs: [
      'https://www.instagram.com/naltech.ai/',
      'https://www.tiktok.com/@naltech.ai',
      'https://www.facebook.com/share/1EUS6YwWAt/?mibextid=wwXIfr',
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': 'https://studio.naltech.web.id/#website',
    url: 'https://studio.naltech.web.id',
    name: 'Naltech Studio',
    description: 'Jasa Pembuatan Website Profesional & Desain Web Modern',
    publisher: {
      '@id': 'https://studio.naltech.web.id/#organization',
    },
    inLanguage: 'id-ID',
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': 'https://studio.naltech.web.id/#faq',
    mainEntity: faqs.map(([question, answer]) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: answer,
      },
    })),
  },
  {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: 'https://studio.naltech.web.id',
      },
    ],
  },
];

export default function Home() {
  return (
    <main className="nl-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <header className="nl-header shell">
        <a className="nl-logo" href="#top" aria-label="Naltech home">
          <img src="/naltech-logo.webp" alt="Logo Naltech Studio" width={256} height={259} fetchPriority="high" />
          NALTECH
        </a>
        <nav className="nl-nav" aria-label="Navigasi utama">
          <a href="#services">Layanan</a>
          <a href="#about">Tentang</a>
          <a href="#work">Portfolio</a>
          <a href="#process">Proses</a>
          <a href="#faq">FAQ</a>
        </nav>
        <a className="nl-contact" href={whatsappUrl} target="_blank" rel="noreferrer">
          Konsultasi gratis <b>↗</b>
        </a>
      </header>

      <section id="top" className="nl-hero shell">
        <div className="nl-hero-copy">
          <p className="nl-kicker">Web design & development studio</p>
          <h1>
            Website keren.<br />
            <span>Bisnis makin jalan.</span>
          </h1>
          <p className="nl-intro">
            Dari ide sampai online, Naltech membantu bisnis Anda punya website yang profesional, cepat, dan siap mendatangkan pelanggan.
          </p>
          <div className="nl-actions">
            <a className="nl-primary" href={whatsappUrl} target="_blank" rel="noreferrer">
              Mulai project <b>↗</b>
            </a>
            <a className="nl-secondary" href="#work">
              Lihat portfolio
            </a>
          </div>
          <div className="nl-proof">
            <strong>Partner digital untuk bisnis bertumbuh</strong>
            <span>Strategi jelas · Desain orisinal · Support responsif</span>
          </div>
        </div>
        <div className="nl-showcase" aria-label="Preview website buatan Naltech">
          <div className="nl-glow" />
          <div className="nl-browser">
            <div className="nl-browser-top">
              <i />
              <i />
              <i />
              <span>studio.naltech.web.id</span>
            </div>
            <div className="nl-browser-body">
              <div className="nl-mini-nav">
                <b>MODU.</b>
                <span>Work&nbsp;&nbsp; Studio&nbsp;&nbsp; Contact</span>
              </div>
              <p>Architecture for<br />better living.</p>
              <div className="nl-photo">
                <i />
                <i />
              </div>
            </div>
          </div>
          <div className="nl-float nl-float-one">
            <span>↗</span>
            <div>
              <b>Mobile-first</b>
              <small>nyaman di setiap layar</small>
            </div>
          </div>
          <div className="nl-float nl-float-two">
            <span>✓</span>
            <div>
              <b>SEO-ready</b>
              <small>struktur mudah ditemukan</small>
            </div>
          </div>
          <div className="nl-float nl-float-three">
            <span>●</span> Support setelah launch
          </div>
        </div>
      </section>

      <section className="nl-trust shell" aria-label="Keunggulan Naltech">
        <p>Dirancang untuk bisnis yang serius tumbuh</p>
        <div>
          <span>Mobile-first</span>
          <span>SEO-ready</span>
          <span>Fast loading</span>
          <span>Easy to manage</span>
          <span>After-launch support</span>
        </div>
      </section>

      <section id="services" className="nl-services">
        <div className="shell">
          <header className="nl-section-head">
            <p><span>01</span> Yang kami kerjakan</p>
            <h2>Semua yang Anda butuhkan<br />untuk tampil <em>meyakinkan.</em></h2>
          </header>
          <div className="nl-service-grid">
            {services.map((service, index) => (
              <article className="nl-service-card" key={service.title}>
                <span>{service.icon}</span>
                <small>0{index + 1}</small>
                <h3>{service.title}</h3>
                <p>{service.text}</p>
                <a href={whatsappUrl} target="_blank" rel="noreferrer" aria-label={`Diskusikan ${service.title}`}>
                  Diskusikan layanan ↗
                </a>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="about" className="nl-about shell">
        <div className="nl-about-mark">
          <img src="/naltech-logo.webp" alt="Logo Naltech Studio Jakarta" width={256} height={259} loading="lazy" decoding="async" />
          <span>Web studio<br />Jakarta, Indonesia</span>
        </div>
        <div className="nl-about-copy">
          <p className="nl-kicker">Tentang Naltech</p>
          <h2>Partner digital yang<br />berpikir seperti <em>tim Anda.</em></h2>
          <p>
            Naltech membantu bisnis menerjemahkan ide menjadi website yang jelas, menarik, dan mudah digunakan. Setiap project dikerjakan dengan komunikasi langsung, scope transparan, serta perhatian pada tujuan bisnis.
          </p>
          <div>
            <span>Komunikasi langsung</span>
            <span>Scope transparan</span>
            <span>Desain orisinal</span>
            <span>Support responsif</span>
          </div>
          <a href={whatsappUrl} target="_blank" rel="noreferrer">
            Kenalan dengan Naltech <b>↗</b>
          </a>
        </div>
      </section>

      <section id="work" className="nl-work shell">
        <header className="nl-section-head dark">
          <p><span>02</span> Portfolio pilihan</p>
          <h2>Beda bisnis,<br /><em>beda cerita.</em></h2>
          <a href={whatsappUrl} target="_blank" rel="noreferrer">
            Diskusikan project Anda ↗
          </a>
        </header>
        <ProjectShowcase
          slug="nala-railway"
          name="Railway"
          number="47"
          category="3D Railway Scrollytelling"
          description="Rakit Heritage, Urban, atau Velocity, lalu lihat perjalanan dari balik kemudi masinis. Bandingkan tiga kelas kabin, kunjungi gerbong makan, dan pilih kursi hingga e-ticket simulasi terbit."
        />
        <ProjectShowcase
          slug="nala-motors"
          name="Motors"
          number="46"
          category="3D Automotive Scrollytelling"
          description="Pilih NIMAX, PICEX, VAKRIYO, atau R07. Gulir untuk merakit motor dan melihat jalan dari balik setang. Atur warna, velg, dan knalpot sebelum simulasi booking test ride."
        />
        <ProjectShowcase
          slug="nala-airlines"
          name="Airlines"
          number="45"
          category="3D Aviation Scrollytelling"
          description="Ikuti pesawat dari hanggar hingga terbang di atas laut. Jelajahi kabin dan kokpit, lalu pilih kursi dan buat boarding pass dalam simulasi pemesanan."
        />
        <ProjectShowcase
          slug="nala-cargo"
          name="Cargo"
          number="44"
          category="3D Logistics Scrollytelling"
          description="Ikuti kontainer kuning dari depo ke dermaga. Gulir untuk melihat crane memindahkannya dari truk ke kapal yang berlayar menuju Surabaya."
        />
        <ProjectShowcase
          slug="nala-burger"
          name="Burger"
          number="43"
          category="3D Food Scrollytelling"
          description="Gulir untuk melihat delapan lapisan burger terurai dan tersusun kembali. Pilih roti, jumlah patty, dan topping, lalu coba simulasi checkout."
        />
        <ProjectShowcase
          slug="nala-residence"
          name="Residence"
          number="41"
          category="3D Architecture"
          description="Gulir dari lahan kosong hingga vila dua lantai berdiri. Pilih warna fasad, lalu jelajahi setiap ruang lewat denah interaktif."
        />
        <ProjectShowcase
          slug="nala-sneakers"
          name="Sneakers"
          number="40"
          category="3D E-commerce"
          description="Gulir untuk melihat lapisan Flux 01 terpisah. Putar sembilan pilihan sepatu di katalog, pilih ukuran, lalu coba simulasi checkout."
        />
        <p className="nl-swipe">Geser untuk melihat project lainnya →</p>
        <div className="nl-projects">
          {projects.map((project) => (
            <Link className="nl-project" href={project.href ?? `/demo/${project.slug}`} key={project.slug}>
              <div className={`nl-project-art ${project.theme}`}>
                <span>{project.number}</span>
                <div className="nl-project-browser">
                  <div><i /><i /><i /></div>
                  <section>
                    <small>{project.type}</small>
                    <strong>{project.name}</strong>
                    <b>Lihat project</b>
                  </section>
                </div>
              </div>
              <div className="nl-project-meta">
                <div>
                  <small>{project.type}</small>
                  <h3>{project.name}</h3>
                </div>
                <p>{project.result}</p>
                <span>↗</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section id="process" className="nl-process">
        <div className="shell">
          <header className="nl-section-head">
            <p><span>03</span> Proses kerja</p>
            <h2>Terarah dari awal.<br /><em>Tenang sampai online.</em></h2>
          </header>
          <div className="nl-steps">
            <article>
              <span>01</span>
              <div>✦</div>
              <h3>Kenalan & strategi</h3>
              <p>Kami memahami bisnis, audiens, dan target Anda sebelum mulai mendesain.</p>
            </article>
            <article>
              <span>02</span>
              <div>⌁</div>
              <h3>Desain & validasi</h3>
              <p>Arah visual diterjemahkan menjadi tampilan nyata untuk direview bersama.</p>
            </article>
            <article>
              <span>03</span>
              <div>⌘</div>
              <h3>Development</h3>
              <p>Desain dibangun menjadi website responsif, cepat, dan mudah digunakan.</p>
            </article>
            <article>
              <span>04</span>
              <div>↗</div>
              <h3>Launch & support</h3>
              <p>Kami bantu website online dan tetap mendampingi setelah peluncuran.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="nl-results shell">
        <div className="nl-result-copy">
          <p className="nl-kicker">Hasil yang bisa dirasakan</p>
          <h2>Desain bagus itu penting.<br /><em>Dampaknya lebih penting.</em></h2>
          <p>Kami menggabungkan pemikiran bisnis, komunikasi yang jernih, dan teknologi modern agar website bekerja sebagai aset—bukan sekadar pajangan.</p>
        </div>
        <div className="nl-numbers">
          <article>
            <strong>2–5<span>mgg</span></strong>
            <p>estimasi umum pengerjaan</p>
          </article>
          <article>
            <strong>100<span>%</span></strong>
            <p>tampilan responsif</p>
          </article>
          <article>
            <strong>30<span>hari</span></strong>
            <p>support setelah launch</p>
          </article>
          <article>
            <strong>1:1</strong>
            <p>komunikasi langsung</p>
          </article>
        </div>
      </section>

      <section className="nl-testimonial">
        <div className="shell">
          <span>✦</span>
          <blockquote>
            Setiap website dirancang untuk menjelaskan bisnis dengan lebih jernih, membangun kepercayaan, dan memudahkan pelanggan mengambil langkah berikutnya.
          </blockquote>
          <div>
            <strong>Standar kerja Naltech</strong>
            <small>Strategi jelas · Desain orisinal · Implementasi rapi</small>
          </div>
        </div>
      </section>

      <section id="faq" className="nl-faq shell">
        <header>
          <p className="nl-kicker">Frequently asked questions</p>
          <h2>Yang sering<br /><em>ditanyakan.</em></h2>
          <p>
            Belum menemukan jawaban? <a href={whatsappUrl} target="_blank" rel="noreferrer">Ngobrol dengan kami ↗</a>
          </p>
        </header>
        <div>
          {faqs.map(([question, answer], index) => (
            <details key={question} open={index === 0}>
              <summary>
                <span>0{index + 1}</span>{question}<b>+</b>
              </summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="nl-final shell">
        <div className="nl-final-orb">
          <span>N</span><i /><i />
        </div>
        <p>Punya rencana website?</p>
        <h2>Mari bikin sesuatu<br />yang <em>berdampak.</em></h2>
        <a href={whatsappUrl} target="_blank" rel="noreferrer">
          Ceritakan project Anda <span>↗</span>
        </a>
      </section>

      <footer className="nl-footer shell">
        <div className="nl-footer-brand">
          <a className="nl-logo" href="#top">
            <img src="/naltech-logo.webp" alt="Logo Naltech Studio" width={256} height={259} loading="lazy" decoding="async" />
            NALTECH
          </a>
          <p>Web design & development studio untuk bisnis yang ingin tumbuh lebih percaya diri.</p>
          <span><i /> Tersedia untuk project baru</span>
        </div>
        <nav className="nl-footer-nav" aria-label="Navigasi footer">
          <small>Jelajahi</small>
          <a href="#services">Layanan</a>
          <a href="#about">Tentang</a>
          <a href="#work">Portfolio</a>
          <a href="#process">Proses</a>
          <a href="#faq">FAQ</a>
        </nav>
        <div className="nl-socials">
          <header>
            <small>Mari terhubung</small>
            <strong>Pilih cara paling nyaman.</strong>
          </header>
          <a className="nl-social-primary nl-social-light" href={whatsappUrl} target="_blank" rel="noreferrer">
            <span>WA</span>
            <div>
              <small>WhatsApp</small>
              <strong>+62 815 7355 0017</strong>
            </div>
            <b>↗</b>
          </a>
          <a className="nl-social-primary" href={emailUrl}>
            <span>@</span>
            <div>
              <small>Email</small>
              <strong>naltechai@gmail.com</strong>
            </div>
            <b>↗</b>
          </a>
          <div className="nl-social-grid">
            <a href="https://www.instagram.com/naltech.ai/" target="_blank" rel="noreferrer">
              <span>IG</span>
              <div>
                <small>Instagram</small>
                <strong>@naltech.ai</strong>
              </div>
              <b>↗</b>
            </a>
            <a href="https://www.tiktok.com/@naltech.ai" target="_blank" rel="noreferrer">
              <span>TT</span>
              <div>
                <small>TikTok</small>
                <strong>@naltech.ai</strong>
              </div>
              <b>↗</b>
            </a>
            <a href="https://www.facebook.com/share/1EUS6YwWAt/?mibextid=wwXIfr" target="_blank" rel="noreferrer">
              <span>FB</span>
              <div>
                <small>Facebook</small>
                <strong>Naltech AI</strong>
              </div>
              <b>↗</b>
            </a>
          </div>
        </div>
        <small>© 2026 Naltech Studio. All rights reserved. <span>Made with intention in Jakarta.</span></small>
      </footer>
      <a className="nl-back-top" href="#top" aria-label="Kembali ke atas">
        <span>↑</span>
        <small>Kembali ke atas</small>
      </a>
    </main>
  );
}
