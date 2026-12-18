'use client';
import { useState, useEffect, useRef } from 'react';
import {
  ArrowDown,
  ArrowUpRight,
  Volume2,
  VolumeX,
  RotateCcw,
} from 'lucide-react';
const steps = [
  [0, 'Studio', 'NALA R07', 'Sport series   /   649 cc'],
  [0.29, 'Exploded view', 'INSIDE R07', 'Komponen terurai'],
  [0.35, 'Rangka', 'POWER UNIT', 'Rangka & mesin dua silinder'],
  [0.44, 'Roda', 'GRIP', 'Suspensi, roda & rem cakram'],
  [0.54, 'Bodi', 'AERO', 'Tangki, fairing & jok'],
  [0.64, 'Ignition', 'IGNITION', 'Sistem kelistrikan aktif'],
  [0.748, 'Jalan', 'THE PASS', 'Jalur pegunungan'],
  [0.923, 'POV', 'RIDER VIEW', 'Perspektif pengendara'],
  [1, 'Konfigurasi', 'R07', 'Konfigurasi motor'],
] as const;
const models = [
  { name: 'R07', type: 'Sport / 649 cc', base: 138000000, c: 0 },
  { name: 'NIMAX', type: 'Konsep Maxi / 155 cc', base: 34000000, c: 4 },
  { name: 'PICEX', type: 'Konsep Touring / 160 cc', base: 36000000, c: 5 },
  { name: 'VAKRIYO', type: 'Konsep Urban / 160 cc', base: 27000000, c: 1 },
];
const colors = [
  ['Racing Red', '#e51c12'],
  ['Arctic White', '#e5e7e6'],
  ['Volt Lime', '#b6ed14'],
  ['Cobalt Blue', '#184ada'],
  ['Graphite', '#454346'],
  ['Burgundy', '#821830'],
];
const rupiah = (n: number) => 'Rp' + Math.round(n).toLocaleString('id-ID');
export default function Motors() {
  const stage = useRef<HTMLElement>(null),
    canvas = useRef<HTMLCanvasElement>(null),
    dialog = useRef<HTMLDialogElement>(null);
  const [step, setStep] = useState(0),
    [model, choose] = useState(1),
    [color, paint] = useState(models[1].c),
    [wheel, rims] = useState(0),
    [pipe, exhaust] = useState(0),
    [sound, toggle] = useState(false),
    [dp, pay] = useState(30),
    [months, term] = useState(24),
    [done, finish] = useState(''),
    [error, fail] = useState(false);
  const angle = useRef(0.53),
    settings = useRef([models[1].c, 0, 0, 1]),
    audio = useRef<AudioContext | null>(null),
    tone = useRef<OscillatorNode | null>(null);
  const price =
    models[model].base +
    wheel * (model ? 1500000 : 4500000) +
    pipe * (model ? 2200000 : 6200000);
  useEffect(() => {
    settings.current = [color, wheel, pipe, model];
  }, [color, wheel, pipe, model]);
  function engine() {
    if (audio.current) {
      void audio.current.close();
      audio.current = null;
      tone.current = null;
      toggle(false);
      return;
    }
    const ac = new AudioContext();
    audio.current = ac;
    const oscillator = ac.createOscillator(),
      gain = ac.createGain(),
      filter = ac.createBiquadFilter();
    filter.frequency.value = 510;
    gain.gain.value = 0.055;
    oscillator.type = 'sawtooth';
    oscillator.connect(filter).connect(gain).connect(ac.destination);
    oscillator.frequency.value = 46;
    oscillator.start();
    tone.current = oscillator;
    toggle(true);
  }
  useEffect(() => {
    let dead = false,
      id = 0,
      prev = -1,
      last = -1,
      old = '',
      viewer: ReturnType<typeof import('./motor').motor> | undefined;
    const el = stage.current!,
      root = el.firstElementChild as HTMLElement;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    function run(ms: number) {
      const target = Math.max(
        0,
        Math.min(
          1,
          -el.getBoundingClientRect().top /
            (el.offsetHeight - root.offsetHeight - 1),
        ),
      );
      const t =
        prev < 0 || reduced || Math.abs(target - prev) < 0.00005
          ? target
          : prev +
            (target - prev) * (1 - Math.exp(-Math.min(ms - last, 48) / 70));
      last = ms;
      const [c, r, p, modelId] = settings.current,
        hash = [c, r, p, modelId, angle.current, !!tone.current].join();
      if (t !== prev || old !== hash) {
        const i = [0.204, 0.32, 0.394, 0.48, 0.6, 0.68, 0.833, 0.953].filter(
          (n) => t >= n,
        ).length;
        setStep(i);
        root.style.setProperty('--t', String(t));
        root.style.setProperty(
          '--fade',
          String(
            Math.max(
              0,
              1 - Math.min(Math.abs(t - 0.68), Math.abs(t - 0.953)) / 0.018,
            ),
          ),
        );
        root.dataset.road = String(i === 6 || i === 7);
        root.dataset.setup = String(i === 8);
        if (tone.current && audio.current) {
          tone.current.type = p ? 'square' : 'sawtooth';
          tone.current.frequency.setTargetAtTime(
            (p ? 36 : 47) +
              (i === 6 || i === 7 ? (122 * (t - 0.68)) / 0.273 : 0),
            audio.current.currentTime,
            0.08,
          );
        }
        viewer?.draw(
          i === 8 ? 1 : t,
          angle.current,
          colors[c][1],
          r,
          p,
          modelId,
        );
        prev = t;
        old = hash;
      }
      id = requestAnimationFrame(run);
    }
    const resize = () => {
      prev = -1;
    };
    window.addEventListener('resize', resize);
    import('./motor')
      .then(({ motor }) => {
        if (!dead) {
          viewer = motor(canvas.current!);
          run(0);
        }
      })
      .catch(() => {
        if (!dead) {
          fail(true);
          run(0);
        }
      });
    return () => {
      dead = true;
      cancelAnimationFrame(id);
      window.removeEventListener('resize', resize);
      viewer?.dispose();
      void audio.current?.close();
    };
  }, []);
  function go(i: number) {
    const el = stage.current!;
    window.scrollTo({
      top:
        el.offsetTop +
        (el.offsetHeight - el.firstElementChild!.clientHeight) * steps[i][0],
      behavior: matchMedia('(prefers-reduced-motion:reduce)').matches
        ? 'instant'
        : 'smooth',
    });
  }
  const selected = models[model];
  const selector = (
    <div role="group" className="nm-lineup" aria-label="Pilih model">
      {[1, 2, 3, 0].map((i) => (
        <button
          key={i}
          data-model={i}
          aria-pressed={model === i}
          onClick={() => {
            if (i === model) return;
            choose(i);
            paint(models[i].c);
            rims(0);
            exhaust(0);
            angle.current = 0.53;
            finish('');
          }}
        >
          {models[i].name}
        </button>
      ))}
    </div>
  );
  const summary = [
    selected.name,
    colors[color][0],
    wheel ? 'Split 10' : 'Five spoke',
    pipe ? 'Carbon' : 'Titanium',
  ].join(' · ');
  return (
    <main className="nm">
      <article ref={stage}>
        <section>
          <header>
            <button onClick={() => go(0)}>
              <i />
              NALA <b>MOTORS</b>
            </button>
            <div>
              <button
                onClick={engine}
                aria-pressed={sound}
                aria-label="Suara mesin"
              >
                {sound ? <Volume2 /> : <VolumeX />}
                <span>{sound ? 'Matikan suara' : 'Suara mesin'}</span>
              </button>
              <button
                className="nm-cta"
                onClick={() =>
                  step === 8 ? dialog.current?.showModal() : go(8)
                }
              >
                {step === 8 ? 'Test ride' : 'Konfigurasi'}{' '}
                <ArrowUpRight size={17} />
              </button>
            </div>
          </header>
          {step !== 8 && (
            <div className="nm-title" data-stage={step}>
              <small>
                0{step + 1}　 /　
                {step === 0
                  ? selected.type
                  : model && step === 2
                    ? 'Mesin & transmisi CVT'
                    : model && step === 4
                      ? 'Panel bodi & jok'
                      : steps[step][3]}
              </small>
              <h1>
                {step === 0
                  ? 'NALA ' + selected.name
                  : step === 1
                    ? 'INSIDE ' + selected.name
                    : steps[step][2]}
              </h1>
            </div>
          )}
          {step !== 8 && selector}
          <canvas
            ref={canvas}
            aria-label={'Motor NALA ' + selected.name + ' tiga dimensi'}
            onPointerDown={(e) => {
              if (step === 8) e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (e.currentTarget.hasPointerCapture(e.pointerId))
                angle.current += e.movementX * 0.013;
            }}
          />
          {error && (
            <p className="nm-error">Aktifkan WebGL untuk melihat motor 3D.</p>
          )}
          {step !== 8 ? (
            <footer>
              <button onClick={() => go(step + 1)}>
                <ArrowDown size={17} />
                {step ? 'Lanjut' : 'Gulir untuk merakit'}
              </button>
              <nav>
                {steps.map(([t, s], i) => (
                  <button
                    key={t}
                    aria-label={s}
                    onClick={() => go(i)}
                    aria-pressed={i === step}
                  >
                    0{i + 1}
                  </button>
                ))}
              </nav>
              <small>{selected.name}　 /　 SERIES 01</small>
            </footer>
          ) : (
            <>
              <button
                className="nm-reset"
                onClick={() => {
                  angle.current = 0.53;
                  paint(selected.c);
                  rims(0);
                  exhaust(0);
                }}
              >
                <RotateCcw size={14} /> Reset　 ·　 Geser motor untuk memutar
              </button>
              <aside>
                <small>09 / Konsep independen · harga simulasi</small>
                <h2>Racik {selected.name}</h2>
                {selector}
                <p>Fairing · {colors[color][0]}</p>
                <div>
                  {colors.map(([name, hex], i) => (
                    <button
                      key={name}
                      aria-label={name}
                      className="nm-dot"
                      style={{ background: hex }}
                      aria-pressed={i === color}
                      onClick={() => paint(i)}
                    />
                  ))}
                </div>
                <p>Velg</p>
                <div>
                  {[
                    'Five spoke',
                    model ? 'Split 10 +1,5 jt' : 'Split 10 +4,5 jt',
                  ].map((x, i) => (
                    <button
                      key={x}
                      onClick={() => rims(i)}
                      aria-pressed={wheel === i}
                    >
                      {x}
                    </button>
                  ))}
                </div>
                <p>Knalpot</p>
                <div>
                  {[
                    'Titanium',
                    model ? 'Carbon +2,2 jt' : 'Carbon +6,2 jt',
                  ].map((x, i) => (
                    <button
                      key={x}
                      onClick={() => exhaust(i)}
                      aria-pressed={pipe === i}
                    >
                      {x}
                    </button>
                  ))}
                </div>
                <h3>{rupiah(price)}</h3>
                <details>
                  <summary>Simulasi cicilan</summary>
                  <p>
                    Uang muka {dp}% · {rupiah((price * dp) / 100)}
                  </p>
                  <input
                    aria-label="Persentase uang muka"
                    type="range"
                    min="10"
                    max="70"
                    step="5"
                    value={dp}
                    onChange={(e) => pay(+e.target.value)}
                  />
                  <select
                    aria-label="Tenor"
                    value={months}
                    onChange={(e) => term(+e.target.value)}
                  >
                    {[12, 24, 36, 48].map((n) => (
                      <option key={n} value={n}>
                        {n} bulan
                      </option>
                    ))}
                  </select>
                  <p>{rupiah((price * (1 - dp / 100)) / months)} / bulan</p>
                  <small>Contoh tanpa bunga dan biaya.</small>
                </details>
                <button
                  className="nm-cta"
                  onClick={() => {
                    finish('');
                    dialog.current?.showModal();
                  }}
                >
                  Jadwalkan test ride <ArrowUpRight size={16} />
                </button>
                <button onClick={() => go(0)}>Ulangi tur ↑</button>
              </aside>
            </>
          )}
        </section>
      </article>
      <dialog ref={dialog} onClose={() => finish('')}>
        <button onClick={() => dialog.current?.close()}>Tutup ×</button>
        <small>NALA MOTORS　 /　 DEMO</small>
        <h2>{done ? 'Simulasi selesai' : 'Test ride ' + selected.name}</h2>
        <p>{summary}</p>
        <p>{rupiah(price)}</p>
        {done ? (
          <p>{done}</p>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget);
              finish(
                data.get('rider') +
                  ' · ' +
                  data.get('city') +
                  ' · ' +
                  data.get('date'),
              );
            }}
          >
            <label>
              Nama pengendara
              <input
                name="rider"
                required
                maxLength={45}
                placeholder="Gunakan nama contoh"
              />
            </label>
            <label>
              Studio
              <select name="city">
                <option>Yogyakarta</option>
                <option>Jakarta</option>
                <option>Bandung</option>
              </select>
            </label>
            <label>
              Tanggal
              <input
                name="date"
                type="date"
                required
                min={new Date().toLocaleDateString('sv-SE', {
                  timeZone: 'Asia/Jakarta',
                })}
              />
            </label>
            <button className="nm-cta">Konfirmasi simulasi</button>
          </form>
        )}
        <p>Demo portofolio. Tidak ada reservasi nyata atau pengiriman data.</p>
      </dialog>
    </main>
  );
}
