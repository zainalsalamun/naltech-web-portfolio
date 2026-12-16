'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
const steps = [
  [0, 'Depo', 'DARI DEPO.', 'Tanjung Priok · Jakarta'],
  [0.18, 'Pemuatan', 'ANGKAT & MUAT.', 'Gantry crane · Kontainer 20 kaki'],
  [0.38, 'Jalur darat', 'MENUJU DERMAGA.', 'Haulage · Terminal peti kemas'],
  [0.65, 'Terminal', 'SIAP BERLAYAR.', 'Transfer ke kapal · Jakarta'],
  [0.96, 'Jalur laut', 'LINTAS LAUT.', 'Laut Jawa · Menuju Surabaya'],
] as const;
export default function Cargo() {
  const canvas = useRef<HTMLCanvasElement>(null),
    track = useRef<HTMLElement>(null),
    dialog = useRef<HTMLDialogElement>(null);
  const [stage, set] = useState(0),
    [error, fail] = useState(false);
  useEffect(() => {
    let dead = false,
      frame = 0,
      view: ReturnType<typeof import('./scene').create> | undefined;
    const el = track.current!,
      root = el.firstElementChild as HTMLElement;
    const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;
    let last = -1,
      prev = -1;
    function draw(ms: number) {
      const target = Math.min(
        1,
        Math.max(
          0,
          -el.getBoundingClientRect().top /
            (el.offsetHeight - root.offsetHeight),
        ),
      );
      const gap = target - last;
      const t =
        reduced || last < 0 || Math.abs(gap) < 0.00008
          ? target
          : last + gap * (1 - Math.exp(-Math.min(42, ms - prev) / 66));
      const i =
        t < 0.115 ? 0 : t < 0.319 ? 1 : t < 0.458 ? 2 : t < 0.755 ? 3 : 4;
      if (
        t !== last ||
        (!reduced &&
          i === 4 &&
          ms - prev > 42 &&
          el.getBoundingClientRect().bottom > 0)
      ) {
        set(i);
        root.style.setProperty('--progress', String(t));
        view?.draw(t, reduced ? 0 : ms * 0.001);
        last = t;
        prev = ms;
      }
      frame = requestAnimationFrame(draw);
    }
    const resize = () => {
      last = -1;
    };
    window.addEventListener('resize', resize);
    import('./scene')
      .then(({ create }) => {
        if (!dead) {
          view = create(canvas.current!);
          draw(0);
        }
      })
      .catch(() => {
        if (!dead) fail(true);
      });
    return () => {
      dead = true;
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      view?.dispose();
    };
  }, []);
  function jump(t: number) {
    dialog.current?.close();
    const el = track.current!;
    window.scrollTo({
      top:
        el.offsetTop +
        (el.offsetHeight - el.firstElementChild!.clientHeight) * t,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'instant'
        : 'smooth',
    });
  }
  return (
    <main className="nc">
      <article ref={track}>
        <section data-step={stage}>
          <canvas
            ref={canvas}
            aria-label="Animasi 3D perjalanan kontainer kuning dari depo ke kapal"
          />
          <header>
            <button onClick={() => jump(0)}>
              <i />
              NALA CARGO
            </button>
            <span>JKT　 ──────　 SBY</span>
            <button onClick={() => dialog.current?.showModal()}>
              Lacak kargo　↗
            </button>
          </header>
          <div className="nc-title" key={stage}>
            <small>
              0{stage + 1} / 05　 ·　{steps[stage][3]}
            </small>
            <h1>{steps[stage][2]}</h1>
          </div>
          {error && (
            <p className="nc-error">
              Tampilan 3D memerlukan WebGL. Ikuti rute lewat menu Lacak kargo.
            </p>
          )}
          <footer>
            <button
              onClick={() =>
                stage < 4
                  ? jump(steps[stage + 1][0])
                  : document.getElementById('nc-route')?.scrollIntoView()
              }
            >
              ↓　{stage === 4 ? 'Lihat rute' : 'Gulir untuk mengikuti'}
            </button>
            <nav>
              {steps.map(([t, s], i) => (
                <button
                  key={s}
                  aria-pressed={i === stage}
                  onClick={() => jump(t)}
                >
                  0{i + 1} <span>{s}</span>
                </button>
              ))}
            </nav>
          </footer>
        </section>
      </article>
      <div id="nc-route">
        <small>SIMULASI PENGIRIMAN　 /　 NLC-2048</small>
        <h2>Jakarta → Surabaya</h2>
        <p>
          Satu kontainer, tiga tahap perjalanan. Pilih tahap untuk mengulang
          adegan.
        </p>
        {[0, 2, 4].map((i, j) => (
          <button key={i} onClick={() => jump(steps[i][0])}>
            <small>0{j + 1}</small>
            {
              ['Penanganan di depo', 'Angkutan truk', 'Pelayaran antarpulau'][j]
            }{' '}
            <b>↗</b>
          </button>
        ))}
        <Link href="/#work">← Naltech Studio</Link>
      </div>
      <dialog ref={dialog}>
        <button onClick={() => dialog.current?.close()} aria-label="Tutup">
          ×
        </button>
        <small>SIMULASI　 /　 NLC-2048</small>
        <h2>Posisi kargo</h2>
        <p>{steps[stage][3]}</p>
        {steps.map(([t, s], i) => (
          <button key={s} onClick={() => jump(t)}>
            0{i + 1}　{s} {i === stage ? '●' : i < stage ? '✓' : '↗'}
          </button>
        ))}
      </dialog>
    </main>
  );
}
