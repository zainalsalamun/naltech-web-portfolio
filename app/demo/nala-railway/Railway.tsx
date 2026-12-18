'use client';
import { useState, useEffect, useRef } from 'react';
import {
  ArrowDown,
  ArrowUpRight,
  Volume2,
  VolumeX,
  Ticket,
  RotateCcw,
  ArrowRight,
  Check,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
const fleet = ['Velocity', 'Heritage', 'Urban'];
const specs = ['Kereta cepat', 'Lokomotif diesel', 'Kereta listrik'];
const classes = ['Ekonomi', 'Eksekutif', 'Luxury'];
const routes = ['Jakarta', 'Yogyakarta', 'Surabaya'];
const chapters = [
  'Studio',
  'Komponen',
  'Perakitan',
  'Rangkaian',
  'Peron',
  'Perjalanan',
  'Terowongan',
  'POV Masinis',
  'Kabin',
  'Tiket',
];
const offsets = [0, 0.134, 0.213, 0.332, 0.378, 0.58, 0.655, 0.778, 0.838, 1];
const cabinStops = [offsets[8], 0.886, 0.951, 1.026, 1.085];
const tourLabels = [...classes, 'Bistro', 'Toilet'];
const tourBreaks = [0.86, 0.908, 0.99, 1.056];
const duration = 1.12;
const dates = () => {
  const d = new Date();
  return new Date(+d - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
};
const money = (x: number) => 'Rp' + x.toLocaleString('id-ID');
export default function Railway() {
  const [model, choose] = useState(0),
    [tier, upgrade] = useState(1),
    [preview, previewCabin] = useState(0),
    [step, setStep] = useState(0),
    [sound, mute] = useState(false),
    [fail, error] = useState(false);
  const root = useRef<HTMLDivElement>(null),
    canvas = useRef<HTMLCanvasElement>(null),
    config = useRef([0, 1]),
    audio = useRef<AudioContext | null>(null),
    tone = useRef<OscillatorNode | null>(null),
    gain = useRef<GainNode | null>(null);
  const [from, setFrom] = useState(0),
    [to, setTo] = useState(1),
    [date, setDate] = useState(''),
    [time, setTime] = useState('08:30'),
    [seat, sit] = useState(''),
    [name, rename] = useState(''),
    [pay, setPay] = useState('QRIS'),
    [booked, confirm] = useState(false);
  useEffect(() => {
    config.current = [model, tier];
  }, [model, tier]);
  useEffect(() => {
    const el = root.current!,
      cv = canvas.current!;
    let active = true,
      raf = 0,
      last = -1,
      key = '',
      viewer: ReturnType<typeof import('./train').createRail> | undefined;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tick = () => {
      const goal = Math.max(
        0,
        Math.min(
          duration,
          (-duration * el.getBoundingClientRect().top) /
            (el.offsetHeight - cv.offsetHeight),
        ),
      );
      const t =
        last < 0 || reduce || Math.abs(goal - last) < 0.00008
          ? goal
          : last +
            Math.sign(goal - last) *
              Math.min(
                Math.abs(goal - last) > 0.19
                  ? 0.06
                  : last > 0.595 && last < 0.815
                    ? 0.004
                    : 0.017,
                Math.abs(goal - last) * 0.156,
              );
      const [m, c] = config.current,
        k = [
          m,
          c,
          cv.clientWidth,
          cv.clientHeight,
          !!viewer,
          !!tone.current,
        ].join();
      if (last !== t || key !== k) {
        const n = [
          0.079, 0.173, 0.267, 0.345, 0.436, 0.61, 0.683, 0.812, 1.111,
        ].filter((x) => t >= x).length;
        setStep(n);
        const previous = last;
        last = t;
        key = k;
        const fade = Math.min(...[0.345, 0.812].map((x) => Math.abs(x - t)));
        el.style.setProperty(
          '--fade',
          String(
            Math.max(
              0,
              1 - fade / 0.019,
              0.6 *
                (1 -
                  Math.min(...tourBreaks.map((x) => Math.abs(t - x))) / 0.005),
            ),
          ),
        );
        el.style.setProperty('--progress', (t / duration) * 100 + '%');
        if (gain.current && audio.current && tone.current) {
          const a = audio.current,
            now = a.currentTime;
          function pulse(
            hz: number,
            start: number,
            seconds: number,
            volume: number,
          ) {
            const note = a.createOscillator(),
              env = a.createGain();
            note.frequency.value = hz;
            note.connect(env);
            env.connect(a.destination);
            env.gain.setValueAtTime(0.0001, start);
            env.gain.exponentialRampToValueAtTime(volume, start + 0.008);
            env.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
            note.start(start);
            note.stop(start + seconds);
          }
          if (previous < 0.345 && n === 4) {
            pulse(659, now, 0.63, 0.089);
            pulse(494, now + 0.31, 0.85, 0.076);
          }
          if (
            n >= 5 &&
            n < 9 &&
            Math.floor(t * 70) !== Math.floor(previous * 70)
          ) {
            pulse(109, now, 0.07, 0.065);
            pulse(83, now + 0.084, 0.065, 0.045);
          }
          gain.current.gain.setTargetAtTime(
            t > 0.43 && t < 0.97 ? 0.039 : 0,
            now,
            0.16,
          );
          tone.current.frequency.setTargetAtTime(
            40 + Math.sin(t * 3.14) * m * 7 + Math.max(0, t - 0.43) * 161,
            now,
            0.12,
          );
        }
        const car = tourBreaks.filter((x) => t >= x).length;
        if (n === 8) previewCabin(car);
        viewer?.draw(t, m, t >= 0.812 ? car : c);
      }
      raf = requestAnimationFrame(tick);
    };
    import('./train')
      .then((mod) => {
        if (active) viewer = mod.createRail(cv);
      })
      .catch(() => error(true));
    tick();
    return () => {
      active = false;
      cancelAnimationFrame(raf);
      viewer?.dispose();
      audio.current?.close();
    };
  }, []);
  function toggle() {
    if (sound) {
      audio.current?.close();
      tone.current = null;
      mute(false);
      return;
    }
    const a = new AudioContext(),
      o = a.createOscillator(),
      g = a.createGain();
    o.type = 'triangle';
    o.frequency.value = 44;
    g.gain.value = 0.012;
    o.connect(g);
    g.connect(a.destination);
    o.start();
    audio.current = a;
    tone.current = o;
    gain.current = g;
    mute(true);
  }
  function jump(i: number, stop = offsets[i]) {
    const e = root.current!;
    window.scrollTo({
      top:
        i === 9
          ? e.offsetTop + e.offsetHeight
          : e.offsetTop +
            ((e.offsetHeight - canvas.current!.offsetHeight) * stop) / duration,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'instant'
        : 'smooth',
    });
  }
  const train = fleet[model],
    fare =
      ([340000, 215000, 135000][model] + [0, 115000, 355000][tier]) *
      Math.abs(from - to);
  const code =
    'NR' +
    (470 + model) +
    '-' +
    date.replaceAll('-', '') +
    '-' +
    from +
    to +
    tier +
    seat +
    '-' +
    time.replace(':', '');
  const options = (
    <div className="nr-models">
      {fleet.map((v, i) => (
        <button
          type="button"
          key={v}
          aria-pressed={model === i}
          onClick={() => {
            choose(i);
            confirm(false);
            sit('');
          }}
        >
          {v}
        </button>
      ))}
    </div>
  );
  const cabins = (tour: boolean) => (
    <div className="nr-models">
      {(tour ? tourLabels : classes).map((v, i) => (
        <button
          type="button"
          key={v}
          aria-pressed={(tour ? preview : tier) === i}
          onClick={() => {
            if (tour) jump(8, cabinStops[i]);
            if (i >= classes.length) return;
            upgrade(i);
            confirm(false);
            sit('');
          }}
        >
          {v}
        </button>
      ))}
    </div>
  );
  return (
    <main className="nr">
      <div className="nr-scroll" ref={root}>
        <section className="nr-stage" data-scene={step}>
          <canvas
            ref={canvas}
            aria-label={'Kereta NALA ' + train + ' dalam 3D'}
          />
          <header>
            <button onClick={() => jump(0)} className="nr-logo">
              <i />
              NALA <span>RAILWAY</span>
            </button>
            <div>
              <button
                className="nr-sound"
                aria-label="Suara mesin"
                aria-pressed={sound}
                onClick={toggle}
              >
                {sound ? <Volume2 /> : <VolumeX />}
              </button>
              <button className="nr-book" onClick={() => jump(9)}>
                Pesan tiket <ArrowUpRight size={17} />
              </button>
            </div>
          </header>
          {step === 0 ? (
            <div className="nr-hero">
              <small>
                NR 0{model + 1}　 /　 {specs[model]}
              </small>
              <h1>{train}</h1>
            </div>
          ) : (
            <div className="nr-caption">
              <small>
                0{step}　 /　 NALA {train}
              </small>
              <h2>
                {step === 8
                  ? preview === 3
                    ? 'Gerbong Makan'
                    : preview === 4
                      ? 'Toilet'
                      : 'Kabin ' + classes[preview]
                  : chapters[step]}
              </h2>
            </div>
          )}
          {fail && (
            <p className="nr-error">
              WebGL tidak tersedia. Pemesanan simulasi tetap dapat dicoba.
            </p>
          )}
          <div className="nr-choose">{step === 8 ? cabins(true) : options}</div>
          <footer>
            <button
              onClick={() =>
                step === 8 && preview < tourLabels.length - 1
                  ? jump(8, cabinStops[preview + 1])
                  : jump(Math.min(9, step + 1))
              }
            >
              <ArrowDown size={17} />
              {step === 0
                ? 'Gulir untuk merakit'
                : step === 8 && preview < tourLabels.length - 1
                  ? preview === 3
                    ? 'Lihat toilet'
                    : 'Gerbong berikutnya'
                  : step >= 8
                    ? 'Pilih kursi'
                    : 'Lanjut'}
            </button>
            <nav>
              {chapters.map((v, i) => (
                <button
                  key={v}
                  aria-label={v}
                  aria-current={i === step ? 'step' : undefined}
                  onClick={() => jump(i)}
                >
                  {String(i + 1).padStart(2, '0')}
                </button>
              ))}
            </nav>
            <small>JKT　→　YK　→　SBY</small>
          </footer>
        </section>
      </div>
      <section className="nr-checkout">
        <div className="nr-wrap">
          <button className="nr-back" onClick={() => jump(0)}>
            <RotateCcw size={15} /> Ulangi perjalanan
          </button>
          {booked ? (
            <article className="nr-ticket">
              <small>NALA RAILWAY　 /　 E-TICKET DEMO</small>
              <h2>
                {routes[from]} → {routes[to]}
              </h2>
              <p>
                {train} · {classes[tier]} · Gerbong 0{tier + 1} · Kursi {seat}
              </p>
              <h3>{name}</h3>
              <p>
                {date} · {time} WIB
              </p>
              <p>
                {pay} · {money(fare)}
              </p>
              <QRCodeSVG size={115} value={'DEMO-' + code} />
              <p>{code}</p>
              <small>Simulasi · Tidak berlaku untuk perjalanan</small>
              <button
                className="nr-book"
                onClick={() => {
                  confirm(false);
                  sit('');
                }}
              >
                Pesan lagi <ArrowRight size={16} />
              </button>
            </article>
          ) : (
            <>
              <small>10　 /　 SIMULASI PEMESANAN</small>
              <h2>Pilih perjalanan</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (seat && name.trim()) {
                    confirm(true);
                    requestAnimationFrame(() => jump(9));
                  }
                }}
              >
                <div className="nr-panel">
                  <h3>01　Kereta & rute</h3>
                  {options}
                  {cabins(false)}
                  <div className="nr-grid">
                    {['Asal', 'Tujuan'].map((v, i) => (
                      <label key={v}>
                        {v}
                        <select
                          value={i ? to : from}
                          onChange={(e) => {
                            const x = +e.target.value;
                            if (i) {
                              if (x === from) setFrom(to);
                              setTo(x);
                            } else {
                              if (x === to) setTo(from);
                              setFrom(x);
                            }
                          }}
                        >
                          {routes.map((city, j) => (
                            <option key={city} value={j}>
                              {city}
                            </option>
                          ))}
                        </select>
                      </label>
                    ))}
                    <label>
                      Tanggal
                      <input
                        required
                        type="date"
                        min={dates()}
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                      />
                    </label>
                    <label>
                      Jam (WIB)
                      <select
                        value={time}
                        onChange={(e) => setTime(e.target.value)}
                      >
                        {['08:30', '13:00', '18:45'].map((v) => (
                          <option key={v}>{v}</option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <label>
                    Nama penumpang
                    <input
                      required
                      maxLength={50}
                      value={name}
                      placeholder="Nama untuk tiket demo"
                      onChange={(e) => rename(e.target.value)}
                    />
                  </label>
                  <label>
                    Pembayaran simulasi
                    <select
                      value={pay}
                      onChange={(e) => setPay(e.target.value)}
                    >
                      <option>QRIS</option>
                      <option>Virtual Account</option>
                    </select>
                  </label>
                </div>
                <div className="nr-panel">
                  <h3>02　Pilih kursi</h3>
                  <small>Gerbong 0{tier + 1} · Abu-abu sudah terisi</small>
                  <div className="nr-seats">
                    {Array.from({ length: 5 }, (_, i) => (
                      <div key={i}>
                        {(tier === 2 ? ['A', 'D'] : ['A', 'B', 'C', 'D']).map(
                          (letter) => {
                            const s = i + 1 + letter;
                            return (
                              <button
                                key={s}
                                type="button"
                                aria-pressed={seat === s}
                                disabled={['2D', '3A', '4B', '5C'].includes(s)}
                                onClick={() => sit(s)}
                              >
                                {s}
                              </button>
                            );
                          },
                        )}
                      </div>
                    ))}
                  </div>
                  <p>
                    {train} · {classes[tier]} · {seat || 'Belum pilih kursi'}
                  </p>
                  <button className="nr-book" disabled={!seat || !name.trim()}>
                    <Ticket size={18} /> Bayar {money(fare)} <Check size={17} />
                  </button>
                  <p>
                    Demo portofolio. Tidak ada transaksi atau pengiriman data.
                  </p>
                </div>
              </form>
            </>
          )}
        </div>
      </section>
    </main>
  );
}
