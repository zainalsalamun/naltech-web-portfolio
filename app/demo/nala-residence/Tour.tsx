'use client';

import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  RotateCcw,
} from 'lucide-react';
import Link from 'next/link';
import { build } from './scene';
import './tour.css';

const chapters = [
  [0, 'Tapak', 'Lahan awal', 'Kavling 16 × 12 meter di antara pepohonan.'],
  [
    0.158,
    'Denah',
    'Garis pertama',
    'Jejak bangunan menyisakan ruang untuk taman dan kolam.',
  ],
  [
    0.336,
    'Struktur',
    'Rangka rumah',
    'Kolom dan balok membentuk ruang terbuka tanpa sekat.',
  ],
  [
    0.57,
    'Fasad',
    'Bingkai tropis',
    'Kisi kayu dan balkon menaungi bukaan kaca yang lebar.',
  ],
  [
    0.68,
    'Taman',
    'Teras terbuka',
    'Kolam dan taman membingkai jalur masuk ke rumah.',
  ],
  [
    0.92,
    'Interior',
    'Ruang bersama',
    'Pintu kaca bergeser, menyatukan teras dan ruang keluarga.',
  ],
  [
    1.05,
    'Dapur',
    'Meja sarapan',
    'Kabinet hijau dan lampu gantung mengapit area sarapan untuk dua orang.',
  ],
  [
    1.2,
    'Utama',
    'Kamar utama',
    'Panel kayu, lampu gantung di kedua sisi ranjang dan bangku berlapis kain.',
  ],
  [
    1.35,
    'Mandi',
    'Kamar mandi',
    'Dua wastafel, cermin bundar dan area pancuran dengan partisi kaca.',
  ],
  [
    1.5,
    'Anak',
    'Kamar anak',
    'Ranjang berbentuk rumah, mainan kayu dan meja belajar di bawah rak buku.',
  ],
  [
    1.65,
    'Tamu',
    'Kamar tamu',
    'Ranjang tunggal dan sudut kerja untuk tamu yang menginap.',
  ],
  [
    1.8,
    'Malam',
    'Selepas senja',
    'Cahaya hangat menonjolkan serat kayu di ruang keluarga.',
  ],
] as const;
const duration = chapters[chapters.length - 1][0];
const destinations: Record<string, number> = {
  'Kamar utama': 7,
  'Kamar anak': 9,
  'Kamar tamu': 10,
  'Kamar mandi': 8,
  Dapur: 6,
  'Ruang keluarga': 5,
  'Ruang makan': 6,
  Teras: 4,
  Kolam: 4,
};
const palette = [
  ['Pasir', '#e9dfc9'],
  ['Sage', '#92a185'],
  ['Arang', '#454843'],
];
export default function Tour() {
  const track = useRef<HTMLDivElement>(null),
    canvas = useRef<HTMLCanvasElement>(null);
  const [step, setStep] = useState(0),
    [tone, setTone] = useState(0),
    [failed, setFailed] = useState(false);
  const [floor, setFloor] = useState(0);
  const color = useRef(palette[0][1]),
    refresh = useRef(() => {});
  useEffect(() => {
    const area = track.current!,
      view = canvas.current!;
    const init = () => {
      try {
        return build(view);
      } catch (error) {
        console.error(error);
        return null;
      }
    };
    const world = init();
    if (!world) queueMicrotask(() => setFailed(true));
    let raf = 0,
      value = -1;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let previous = 0;
    function draw(now: number) {
      const delta = Math.min(50, now - previous);
      previous = now;
      raf = 0;
      const target = Math.max(
        0,
        Math.min(
          1,
          -area.getBoundingClientRect().top /
            (area.offsetHeight - view.offsetHeight),
        ),
      );
      if (value < 0 || reduced.matches || Math.abs(value - target) < 0.00025)
        value = target;
      else value += (target - value) * (1 - Math.exp(-delta / 90));
      const p = value * duration;
      const active = [
        0.084, 0.208, 0.366, 0.588, 0.765, 0.985, 1.125, 1.275, 1.425, 1.575,
        1.725,
      ].filter((x) => p >= x).length;
      setStep(active);

      area.style.setProperty('--intro', String(1 - Math.min(1, p * 12)));
      area.style.setProperty(
        '--night',
        String(Math.min(1, Math.max(0, (p - 1.695) * 10))),
      );
      area.style.setProperty(
        '--shade',
        String(Math.min(1, Math.max(0, (p - 0.71) * 11))),
      );
      world?.render(p, color.current);
      if (value !== target) request();
    }
    function request() {
      if (!raf) raf = requestAnimationFrame(draw);
    }
    refresh.current = request;
    const resize = new ResizeObserver(request);
    resize.observe(view);
    window.addEventListener('scroll', request, { passive: true });
    request();
    return () => {
      cancelAnimationFrame(raf);
      resize.disconnect();
      window.removeEventListener('scroll', request);
      world?.dispose();
    };
  }, []);
  function jump(i: number) {
    const node = track.current!;
    const y =
      node.getBoundingClientRect().top +
      window.scrollY +
      (chapters[i][0] / duration) *
        (node.offsetHeight - canvas.current!.offsetHeight);
    window.scrollTo({
      top: y,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'instant'
        : 'smooth',
    });
  }
  function choose(i: number) {
    setTone(i);
    color.current = palette[i][1];
    refresh.current();
  }
  const [, , title, desc] = chapters[step];
  return (
    <main className="nr">
      <div ref={track} className="nr-track" id="tur">
        <section className={'nr-stage' + (step >= 5 ? ' inside' : '')}>
          <canvas
            ref={canvas}
            aria-label="Maket interaktif NALA Residence dari lahan kosong hingga interior malam"
          />
          <span className="nr-dim">16 m</span>
          <span className="nr-dim second">12 m</span>
          <header>
            <button
              className="nr-brand"
              onClick={() => jump(0)}
              aria-label="NALA Residence, kembali ke awal"
            >
              <svg
                viewBox="0 0 44 40"
                width="40"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
              >
                <path d="M3 36V13L20 3v33L3 13m8 23V17L28 7v29L11 17m8 19V21L36 11v25L19 21" />
              </svg>
              NALA
            </button>
            <nav>
              <button onClick={() => jump(0)}>Tur 3D</button>
              <a href="#hunian">Spesifikasi</a>
              <a href="#denah">Denah</a>
            </nav>
            <a className="nr-cta" href="#hunian">
              Lihat hunian <ArrowUpRight size={16} />
            </a>
          </header>
          <div className="nr-intro">
            <p>
              <i /> Sleman, Yogyakarta <i />
            </p>
            <h1>
              NALA <em>Residence</em>
            </h1>
          </div>
          {failed && (
            <div className="nr-error">
              Tur 3D membutuhkan WebGL 2.{' '}
              <a href="#hunian">Buka spesifikasi hunian ↓</a>
            </div>
          )}
          <div className="nr-compass" aria-hidden="true">
            N
            <svg viewBox="0 0 40 40">
              <circle
                cx="20"
                cy="20"
                r="19"
                stroke="currentColor"
                fill="none"
                strokeWidth=".7"
              />
              <path
                d="M20 4l5 21-5-4-5 4z"
                fill="currentColor"
                transform="rotate(27 20 20)"
              />
            </svg>
          </div>
          {step === 0 && (
            <button className="nr-hint" onClick={() => jump(1)}>
              <ArrowDown size={15} /> Gulir untuk membangun
            </button>
          )}
          {step === 3 && (
            <div className="nr-colors">
              Fasad · {palette[tone][0]}
              {palette.map(([name, c], i) => (
                <button
                  key={name}
                  style={{ background: c }}
                  aria-label={name}
                  aria-pressed={tone === i}
                  onClick={() => choose(i)}
                />
              ))}
            </div>
          )}
          {step >= 5 && (
            <label className="nr-picker">
              <select
                aria-label="Pilih ruang"
                value={step}
                onChange={(e) => jump(Number(e.target.value))}
              >
                {chapters.map((ch, i) =>
                  i >= 5 ? (
                    <option value={i} key={ch[1]}>
                      {ch[2]}
                    </option>
                  ) : null,
                )}
              </select>
              <ChevronDown size={15} />
            </label>
          )}
          <div className="nr-bottom">
            <div className="nr-caption" key={step}>
              <small>
                {String(step + 1).padStart(2, '0')} / {chapters.length} &nbsp; ·
                &nbsp; {chapters[step][1]}
              </small>
              <h2>{title}</h2>
              <p>{desc}</p>
            </div>
            <div className="nr-steps" aria-label="Tahapan tur">
              {chapters.map((ch, i) => (
                <button
                  key={ch[1]}
                  aria-label={ch[1]}
                  onClick={() => jump(i)}
                  aria-current={step === i ? 'step' : undefined}
                >
                  <i />
                  <span>{ch[1]}</span>
                </button>
              ))}
            </div>
            <div className="nr-arrows">
              <button
                aria-label="Tahap sebelumnya"
                disabled={!step}
                onClick={() => jump(step - 1)}
              >
                <ArrowLeft />
              </button>
              <button
                aria-label={
                  step === chapters.length - 1
                    ? 'Ulangi tur'
                    : 'Tahap berikutnya'
                }
                onClick={() => jump((step + 1) % chapters.length)}
              >
                {step === chapters.length - 1 ? <RotateCcw /> : <ArrowRight />}
              </button>
            </div>
          </div>
        </section>
      </div>
      <section className="nr-spec" id="hunian">
        <div>
          <small>01 &nbsp; / &nbsp; Konsep hunian</small>
          <h2>
            Vila <em>Aruna</em>
          </h2>
          <p>
            Rumah dua lantai dengan teras teduh dan ruang keluarga yang terbuka
            ke taman. Kisi kayu di lantai atas menjaga privasi kamar tanpa
            menutup pandangan ke luar.
          </p>
          <button className="nr-cta" onClick={() => jump(4)}>
            Lihat eksterior <ArrowUpRight size={17} />
          </button>
        </div>
        <dl>
          {[
            ['Luas tanah', '192 m²'],
            ['Luas bangunan', '140 m²'],
            ['Kamar tidur', '3'],
            ['Kamar mandi', '2'],
          ].map(([a, b]) => (
            <div key={a}>
              <dt>{a}</dt>
              <dd>{b}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="nr-plan" id="denah">
        <div>
          <small>02 &nbsp; / &nbsp; Denah konseptual</small>
          <h2>
            Ruang <em>hidup</em>
          </h2>
          <div className="nr-tabs">
            {[0, 1].map((i) => (
              <button
                key={i}
                aria-pressed={floor === i}
                onClick={() => setFloor(i)}
              >
                Lantai {i + 1}
              </button>
            ))}
          </div>
          <p>
            {floor
              ? 'Tiga kamar tidur mengelilingi koridor menuju balkon depan.'
              : 'Ruang keluarga terbuka ke teras. Dapur dan ruang makan berada di sisi timur.'}
          </p>
          <button className="nr-link" onClick={() => jump(floor ? 7 : 5)}>
            {floor ? 'Masuk ke kamar utama' : 'Masuk ke ruang keluarga'}{' '}
            <ArrowRight size={17} />
          </button>
        </div>
        <div className={'nr-map floor' + floor}>
          {(floor
            ? [
                'Kamar utama',
                'Kamar anak',
                'Kamar tamu',
                'Kamar mandi',
                'Koridor',
                'Tangga',
                'Balkon',
              ]
            : [
                'Kamar mandi',
                'Tangga',
                'Dapur',
                'Ruang keluarga',
                'Ruang makan',
                'Teras',
                'Kolam',
              ]
          ).map((label) => (
            <span key={label}>
              {destinations[label] !== undefined &&
              (floor === 1 || label !== 'Kamar mandi') ? (
                <button onClick={() => jump(destinations[label])}>
                  {label} ↗
                </button>
              ) : (
                label
              )}
            </span>
          ))}
        </div>
      </section>
      <footer>
        <Link href="/">← Naltech Studio</Link>
        <span>Proyek konsep · NALA Residence</span>
        <button onClick={() => jump(0)}>
          Kembali ke awal <ChevronDown size={15} />
        </button>
      </footer>
    </main>
  );
}
