'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  RotateCcw,
  ShoppingBag,
  X,
} from 'lucide-react';
import { mount, metals, dials, type Style } from './viewer';

const chapters = [
  [
    0,
    'Prolog',
    'Aureum',
    '01',
    'Satu putaran untuk menelusuri jantung sebuah jam mekanis.',
  ],
  [
    0.16,
    'Siluet',
    'Garis',
    'waktu',
    'Mahkota beralur, bezel berlapis, dan lengkung tali mengikuti bentuk pergelangan.',
  ],
  [
    0.305,
    'Dial',
    'Detik',
    'hidup',
    'Jarum mengikuti waktu lokal perangkat Anda. Di balik bukaan dial, roda gigi terus berputar.',
  ],
  [
    0.498,
    'Lapisan',
    'Anatomi',
    'jam',
    'Kaca, bezel, dial, mesin, dan cangkang terpisah sepanjang satu sumbu.',
  ],
  [
    0.692,
    'Kaliber',
    'Di balik',
    'detik',
    'Lima roda gigi berputar berlawanan arah. Roda kecil bergerak lebih cepat untuk mengikuti roda besar.',
  ],
  [
    0.852,
    'Perakitan',
    'Kembali',
    'utuh',
    'Dari mesin hingga kaca, setiap lapisan kembali ke tempatnya.',
  ],
  [
    1,
    'Desain',
    'Aureum',
    'Anda',
    'Pilih sentuhan akhir, lalu geser jam untuk melihatnya dari berbagai sisi.',
  ],
] as const;
const editions = [
  { name: 'Verdant', metal: 0, dial: 0, bracelet: false },
  { name: 'Nocturne', metal: 1, dial: 1, bracelet: true },
  { name: 'Éclipse', metal: 2, dial: 2, bracelet: false },
];
const amount = (s: Style) => 18900000 + (s.bracelet ? 1500000 : 0);
const price = (s: Style) => amount(s).toLocaleString('id-ID');
const format = (s: Style) =>
  [metals[s.metal].name, dials[s.dial][0], s.bracelet ? 'Baja' : 'Kulit'].join(
    ' · ',
  );

export default function Timepiece() {
  const track = useRef<HTMLDivElement>(null),
    canvas = useRef<HTMLCanvasElement>(null),
    world = useRef<ReturnType<typeof mount> | null>(null);
  const [step, setStep] = useState(0),
    [status, setStatus] = useState('loading');
  const [style, setStyle] = useState<Style>(editions[0]);
  const [bag, setBag] = useState<Style[]>([]),
    [done, setDone] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null),
    drag = useRef<number | null>(null);
  useEffect(() => {
    const area = track.current!,
      el = canvas.current!;
    let cancel = false;
    try {
      world.current = mount(el, (ok) => setStatus(ok ? 'ready' : 'error'));
    } catch (error) {
      console.error(error);
      queueMicrotask(() => {
        if (!cancel) setStatus('error');
      });
    }
    let frame = 0,
      last = 0,
      p = -1;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    function tick(t: number) {
      frame = 0;
      const target = Math.max(
        0,
        Math.min(
          1,
          -area.getBoundingClientRect().top /
            (area.offsetHeight - el.offsetHeight),
        ),
      );
      const dt = Math.min(70, t - last);
      last = t;
      if (p < 0 || reduce.matches || Math.abs(p - target) < 0.00025) p = target;
      else p += (target - p) * (1 - Math.exp(-dt / 86));
      world.current?.update(p);
      setStep(
        [0.067, 0.227, 0.366, 0.57, 0.797, 0.919].filter((n) => p >= n).length,
      );
      area.style.setProperty('--tp-progress', p * 100 + '%');
      if (p !== target) request();
    }
    function request() {
      if (!frame) frame = requestAnimationFrame(tick);
    }
    const observer = new ResizeObserver(request);
    observer.observe(el);
    window.addEventListener('scroll', request, { passive: true });
    request();
    return () => {
      cancel = true;
      world.current?.dispose();
      world.current = null;
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('scroll', request);
    };
  }, []);
  function jump(i: number) {
    const area = track.current!;
    window.scrollTo({
      top:
        scrollY +
        area.getBoundingClientRect().top +
        chapters[i][0] * (area.offsetHeight - canvas.current!.offsetHeight),
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'instant'
        : 'smooth',
    });
  }
  function choose(s: Style) {
    setStyle(s);
    world.current?.choose(s);
  }
  function showBag() {
    setDone(false);
    dialog.current?.showModal();
  }
  const custom = step === 6;
  const [, label, title, italic, copy] = chapters[step];
  return (
    <main className="tp">
      <div ref={track} className="tp-track">
        <section
          className={'tp-stage step-' + step}
          aria-label="Tur jam Aureum 01"
        >
          <canvas
            ref={canvas}
            aria-label="Model 3D jam tangan mekanis Aureum 01"
          />
          {status !== 'ready' && (
            <div role="status" className="tp-loading">
              {status === 'loading'
                ? 'Memuat Aureum 01…'
                : 'Tur 3D memerlukan WebGL 2. Periksa koneksi dan muat ulang.'}
            </div>
          )}
          <header>
            <button className="tp-logo" onClick={() => jump(0)}>
              <svg
                viewBox="0 0 42 46"
                width="36"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
              >
                <path d="M21 2 40 23 21 44 2 23Z M13 34V12L29 34V12 M8 29 21 9 34 29 M8 29H34" />
              </svg>
              <span>
                NALA<small>TIMEPIECE</small>
              </span>
            </button>
            <nav>
              <button onClick={() => jump(0)}>Aureum 01</button>
              <button onClick={() => jump(4)}>Mesin</button>
              <a href="#koleksi">Koleksi</a>
            </nav>
            <div className="tp-actions">
              <button onClick={() => jump(6)}>
                Personalisasi <ArrowUpRight size={15} />
              </button>
              <button
                aria-label={'Tas belanja, ' + bag.length + ' jam'}
                onClick={showBag}
              >
                <ShoppingBag size={20} strokeWidth={1.4} />
                {bag.length > 0 && <b>{bag.length}</b>}
              </button>
            </div>
          </header>
          <div className="tp-copy" key={step}>
            <div className="tp-eyebrow">
              <i />
              {step === 0
                ? 'Koleksi perdana'
                : '0' + (step + 1) + ' / ' + label}
            </div>
            <h1>
              {title} <em>{italic}</em>
            </h1>
            {!custom && <p>{copy}</p>}
            {step === 0 && (
              <button className="tp-explore" onClick={() => jump(1)}>
                <span>
                  <ArrowDown size={17} />
                </span>
                Mulai perjalanan
              </button>
            )}
            {step === 3 && (
              <small className="tp-fine">
                05 lapisan &nbsp; / &nbsp; Exploded view
              </small>
            )}
            {step === 4 && (
              <small className="tp-fine">
                CAL. 01 &nbsp; / &nbsp; Simulasi mekanis
              </small>
            )}
            {custom && (
              <div className="tp-options">
                <div>
                  {metals.map((m, i) => (
                    <button
                      key={m.name}
                      aria-label={m.name}
                      aria-pressed={i === style.metal}
                      style={{ background: m.base }}
                      onClick={() => choose({ ...style, metal: i })}
                    />
                  ))}
                  <span>Casing · {metals[style.metal].name}</span>
                </div>
                <div>
                  {dials.map(([name, color], i) => (
                    <button
                      key={name}
                      aria-label={name}
                      aria-pressed={i === style.dial}
                      style={{ background: color }}
                      onClick={() => choose({ ...style, dial: i })}
                    />
                  ))}
                  <span>Dial · {dials[style.dial][0]}</span>
                </div>
                <div className="tp-straps">
                  {['Kulit', 'Baja'].map((name, i) => (
                    <button
                      key={name}
                      aria-pressed={style.bracelet === !!i}
                      onClick={() => choose({ ...style, bracelet: !!i })}
                    >
                      {name}
                    </button>
                  ))}
                </div>
                <button
                  className="tp-buy"
                  onClick={() => {
                    setBag([...bag, style]);
                    showBag();
                  }}
                >
                  Tambah ke tas · Rp{price(style)}
                  <ArrowUpRight size={16} />
                </button>
              </div>
            )}
          </div>
          {custom && (
            <>
              <div
                className="tp-rotate"
                role="group"
                tabIndex={0}
                aria-label="Putar jam dengan tombol panah"
                onPointerDown={(e) => {
                  drag.current = e.clientX;
                  e.currentTarget.setPointerCapture(e.pointerId);
                }}
                onPointerMove={(e) => {
                  if (drag.current !== null) {
                    world.current?.rotate(
                      (e.clientX - drag.current) * 0.016,
                      0,
                    );
                    drag.current = e.clientX;
                  }
                }}
                onLostPointerCapture={() => {
                  drag.current = null;
                }}
                onKeyDown={(e) => {
                  if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
                    e.preventDefault();
                    world.current?.rotate(
                      e.key === 'ArrowLeft' ? -0.25 : 0.25,
                      0,
                    );
                  }
                }}
              />
              <button
                className="tp-reset"
                onClick={() => world.current?.reset()}
              >
                <RotateCcw size={14} /> Reset sudut
              </button>
            </>
          )}
          <div className="tp-bottom">
            <span>
              0{step + 1} <i>/</i> 07
            </span>
            <div className="tp-timeline">
              {chapters.map((ch, i) => (
                <button
                  key={ch[1]}
                  aria-label={ch[1]}
                  aria-current={step === i ? 'step' : undefined}
                  onClick={() => jump(i)}
                >
                  <i />
                  <span>{ch[1]}</span>
                </button>
              ))}
            </div>
            <div className="tp-arrows">
              <button
                disabled={!step}
                aria-label="Sebelumnya"
                onClick={() => jump(step - 1)}
              >
                <ArrowLeft />
              </button>
              <button
                aria-label={custom ? 'Ulangi' : 'Selanjutnya'}
                onClick={() => jump((step + 1) % 7)}
              >
                {custom ? <RotateCcw /> : <ArrowRight />}
              </button>
            </div>
          </div>
        </section>
      </div>
      <section className="tp-collection" id="koleksi">
        <div className="tp-eyebrow">
          <i />
          NALA / Seri 01
        </div>
        <h2>
          Tiga <em>karakter</em>
        </h2>
        <div className="tp-editions">
          {editions.map((item, i) => (
            <button
              key={item.name}
              onClick={() => {
                choose(item);
                world.current?.reset();
                jump(6);
              }}
            >
              <span
                className="tp-poster"
                style={{
                  backgroundImage: 'url(/nala-timepiece/' + i + '.webp)',
                }}
              />
              <strong>
                {item.name} <ArrowUpRight size={21} />
              </strong>
              <span>{format(item)}</span>
            </button>
          ))}
        </div>
      </section>
      <section className="tp-info">
        <div>
          <div className="tp-eyebrow">
            <i />
            Catatan studio
          </div>
          <h2>
            Dari dalam <br />
            <em>ke luar.</em>
          </h2>
        </div>
        <div>
          <p>
            Desain Aureum 01 berawal dari satu bukaan kecil di posisi pukul
            enam. Di sanalah gerak mesin menjadi bagian dari wajah jam.
          </p>
          {[
            [
              'Konstruksi',
              'Casing berdiameter 40 mm dengan bezel beralur, mahkota bergerigi, dan indeks berlapis. Ukuran merupakan spesifikasi konsep.',
            ],
            [
              'Kaliber 01',
              'Lima roda dengan 16, 24, 12, 22, dan 14 gigi membentuk rangkaian visual. Jarum memakai jam lokal perangkat. Gerak mekanisme ini adalah simulasi desain.',
            ],
            [
              'Material dan pilihan',
              'Pilih warna casing Champagne, Platinum, atau Rose. Padukan dengan dial dan tali kulit atau gelang baja. Seluruh produk dan harga merupakan konsep portofolio.',
            ],
          ].map(([title, text]) => (
            <details key={title}>
              <summary>
                {title}
                <ChevronDown size={18} />
              </summary>
              <p>{text}</p>
            </details>
          ))}
        </div>
      </section>
      <footer>
        <Link href="/">← Naltech Studio</Link>
        <button onClick={() => jump(0)}>Kembali ke awal ↑</button>
      </footer>
      <dialog ref={dialog} aria-label="Tas belanja">
        <button aria-label="Tutup" onClick={() => dialog.current?.close()}>
          <X />
        </button>
        <h2>{done ? 'Simulasi selesai' : 'Tas belanja'}</h2>
        {bag.map((item, i) => (
          <div className="tp-item" key={i}>
            <div>
              Aureum 01<p>{format(item)}</p>Rp{price(item)}
            </div>
            <button
              aria-label={'Hapus jam ' + (i + 1)}
              onClick={() => setBag(bag.filter((_, j) => i !== j))}
            >
              Hapus
            </button>
          </div>
        ))}
        {bag.length ? (
          <button
            className="tp-buy"
            onClick={() => {
              setBag([]);
              setDone(true);
            }}
          >
            Simulasi checkout · Rp
            {bag.reduce((n, it) => n + amount(it), 0).toLocaleString('id-ID')}
            <Check size={16} />
          </button>
        ) : (
          <p>
            {done ? 'Tidak ada pembayaran yang diproses.' : 'Tas masih kosong.'}
          </p>
        )}
      </dialog>
    </main>
  );
}
