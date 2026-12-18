'use client';
import { useEffect, useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Plane, ArrowUpRight, ArrowDown, Download } from 'lucide-react';
const chapters = [
  [0, 'Hanggar', 'Siap terbang.', '01   /   Hanggar NALA'],
  [0.161, 'Mesin', 'Tenaga dorong.', '02   /   Turbofan'],
  [0.315, 'Runway', 'Menuju langit.', '03   /   Landasan pacu'],
  [0.412, 'Lepas landas', 'Lepas landas.', '04   /   Roda terlipat'],
  [0.561, 'Laut', 'Di atas laut.', '05   /   Laut Jawa'],
  [0.621, 'Jelajah', 'Di atas awan.', '06   /   Penerbangan'],
  [0.84, 'Ekonomi', 'Kelas ekonomi.', '07   /   Kabin'],
  [0.946, 'Bisnis', 'Selamat datang.', '08   /   Kabin bisnis'],
  [1, 'Kokpit', 'Di kokpit.', '09   /   Awak penerbangan'],
] as const;
const routes = [
  ['DPS', 'Denpasar', '08.30', '11.20', 1250000, 86, 72],
  ['SUB', 'Surabaya', '10.15', '11.45', 940000, 63, 48],
  ['YIA', 'Yogyakarta', '14.00', '15.15', 860000, 45, 69],
] as const;
const money = (n: number) => 'Rp' + n.toLocaleString('id-ID');
import { taken } from './seats';
export default function Airline() {
  const article = useRef<HTMLElement>(null),
    canvas = useRef<HTMLCanvasElement>(null);
  const [step, setStep] = useState(0),
    [failed, fail] = useState(false);
  const [dest, route] = useState(0),
    [seat, pick] = useState(''),
    [date, day] = useState(''),
    [name, rename] = useState(''),
    [pass, issue] = useState(false);
  const [code, city, start, end, price, x, y] = routes[dest];
  const business = !!seat && parseInt(seat) <= 4;
  const ticket = 'NL' + (210 + dest * 2);
  const ref = ticket + '-' + date.replaceAll('-', '') + '-' + seat;
  const [notice, say] = useState('');
  useEffect(() => {
    if (pass)
      document.querySelector('.na-pass')?.scrollIntoView({ block: 'center' });
  }, [pass]);
  useEffect(() => {
    let stop = false,
      id = 0,
      last = -1,
      previous = 0,
      scene: ReturnType<typeof import('./flight').flight> | undefined;
    const el = article.current!,
      stage = el.firstElementChild as HTMLElement;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    function draw(ms: number) {
      const target = Math.min(
        1,
        Math.max(
          0,
          -el.getBoundingClientRect().top /
            (el.offsetHeight - stage.offsetHeight),
        ),
      );
      const t =
        last < 0 || reduced || Math.abs(last - target) < 0.00003
          ? target
          : last +
            (target - last) * (1 - Math.exp(-Math.min(50, ms - previous) / 74));
      previous = ms;
      if (last !== t) {
        const i = [
          0.112, 0.225, 0.355, 0.49, 0.593, 0.786, 0.905, 0.957,
        ].filter((n) => t >= n).length;
        setStep(i);
        stage.style.setProperty('--f', String(t));
        stage.style.setProperty(
          '--mist',
          String(Math.max(0, 1 - Math.abs(t - 0.518) / 0.06)),
        );
        scene?.render(t);
        last = t;
      }
      id = requestAnimationFrame(draw);
    }
    const resize = () => {
      last = -1;
    };
    const targetCanvas = canvas.current!;
    function choose(e: MouseEvent) {
      const bounds = targetCanvas.getBoundingClientRect();
      const id = scene?.seatAt(
        (2 * (e.clientX - bounds.left)) / bounds.width - 1,
        1 - (2 * (e.clientY - bounds.top)) / bounds.height,
      );
      if (!id) return;
      if (taken.includes(id)) {
        say('Kursi ' + id + ' sudah terisi. Pilih kursi lain.');
        return;
      }
      pick(id);
      issue(false);
      say('Kursi ' + id + ' dipilih');
    }
    targetCanvas.addEventListener('click', choose);
    window.addEventListener('resize', resize);
    import('./flight')
      .then(({ flight }) => {
        if (!stop) {
          scene = flight(canvas.current!);
          draw(0);
        }
      })
      .catch(() => {
        if (!stop) {
          fail(true);
          draw(0);
        }
      });
    return () => {
      targetCanvas.removeEventListener('click', choose);
      stop = true;
      cancelAnimationFrame(id);
      window.removeEventListener('resize', resize);
      scene?.dispose();
    };
  }, []);
  function jump(t: number) {
    const el = article.current!;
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
    <main className="na">
      <article ref={article}>
        <section data-cabin={step === 6 || step === 7}>
          {(step === 6 || step === 7) && (
            <a href="#na-book" className="na-tip">
              {notice || 'Ketuk kursi di kabin atau buka denah'} ↗
            </a>
          )}
          <div className="na-sea" />
          <canvas
            ref={canvas}
            aria-label="Perjalanan pesawat NALA dari hanggar hingga ke dalam kabin"
          />
          <header>
            <button onClick={() => jump(0)}>
              <Plane fill="currentColor" /> NALA <em>AIRLINES</em>
            </button>
            <span>FLIGHT EXPERIENCE　 /　 {ticket}</span>
            <a href="#na-book">
              Pilih tiket <ArrowUpRight size={17} />
            </a>
          </header>
          <div className="na-words" key={step}>
            <small>{chapters[step][3]}</small>
            <h1>{chapters[step][2]}</h1>
          </div>
          {failed && (
            <p className="na-error">
              Aktifkan WebGL untuk tur 3D. Simulasi tiket tetap tersedia.
            </p>
          )}
          <footer>
            <nav>
              {chapters.map(([t, title], i) => (
                <button
                  key={title}
                  aria-pressed={step === i}
                  onClick={() => jump(t)}
                  aria-label={title}
                >
                  0{i + 1}
                  <span>{title}</span>
                </button>
              ))}
            </nav>
            <button
              onClick={() =>
                step === 8
                  ? document.getElementById('na-book')?.scrollIntoView()
                  : jump(chapters[step + 1][0])
              }
            >
              {step === 8 ? 'Pilih kursi' : 'Gulir untuk menjelajah'}{' '}
              <ArrowDown size={16} />
            </button>
          </footer>
        </section>
      </article>
      <div id="na-book">
        <div className="na-route">
          <small>NALA AIRLINES　 /　 SIMULASI</small>
          <h2>
            Ke mana kita
            <br />
            terbang?
          </h2>
          <svg viewBox="0 0 100 90" aria-label="Skema rute dari Jakarta">
            <path
              d="M2 35L12 30 24 35 33 45 55 41 74 49 69 58 59 59 47 65 35 58 11 51Z M76 65L96 68 90 79 80 73Z"
              fill="#284779"
            />
            <path
              d={'M12 39 Q48 -10 ' + x + ' ' + y}
              stroke="#72caff"
              strokeDasharray="2 1"
              fill="none"
              strokeWidth=".6"
            />
            <circle cx="12" cy="39" r="2" fill="white" />
            <text x="5" y="33">
              CGK
            </text>
            {routes.map(([id, , , , , a, b], i) => (
              <g
                key={id}
                onClick={() => {
                  if (!pass) route(i);
                }}
                style={{ cursor: pass ? 'default' : 'pointer' }}
              >
                <circle
                  cx={a}
                  cy={b}
                  r="2.5"
                  fill={dest === i ? '#71d6ff' : '#92a0b8'}
                />
                <text x={a - 5} y={b + 8}>
                  {id}
                </text>
              </g>
            ))}
          </svg>
          <p>
            Jakarta (CGK) → {city} ({code})
          </p>
          <small>
            {start} WIB　—　{end} {dest === 0 ? 'WITA' : 'WIB'}
          </small>
        </div>
        {pass ? (
          <div className="na-card na-pass">
            <small>BOARDING PASS　 /　 DEMO</small>
            <h2>CGK → {code}</h2>
            <h3>{name}</h3>
            <p>
              {ticket} · {date} · {start} WIB
            </p>
            <p>
              {business ? 'Bisnis' : 'Ekonomi'} · Kursi {seat}
            </p>
            <QRCodeSVG
              value={'NALA DEMO | CGK-' + code + ' | ' + ref}
              size={125}
              marginSize={2}
            />
            <small>{ref}</small>
            <p>Simulasi portofolio. Tidak berlaku untuk penerbangan.</p>
            <button className="na-primary" onClick={() => window.print()}>
              <Download size={18} /> Cetak / Simpan PDF
            </button>
            <button
              onClick={() => {
                issue(false);
                pick('');
                say('');
                rename('');
              }}
            >
              Buat tiket lain
            </button>
          </div>
        ) : (
          <form
            className="na-card"
            onSubmit={(e) => {
              e.preventDefault();
              if (name.trim() && seat) issue(true);
            }}
          >
            <h3>Pilih penerbangan</h3>
            <div className="na-fields">
              <label>
                Tujuan
                <select value={dest} onChange={(e) => route(+e.target.value)}>
                  {routes.map(([id, c], i) => (
                    <option key={id} value={i}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Berangkat
                <input
                  type="date"
                  required
                  min={new Date().toLocaleDateString('sv-SE', {
                    timeZone: 'Asia/Jakarta',
                  })}
                  value={date}
                  onChange={(e) => day(e.target.value)}
                />
              </label>
            </div>
            <label>
              Nama penumpang
              <input
                placeholder="Gunakan nama contoh"
                maxLength={42}
                pattern=".*\S.*"
                required
                value={name}
                onChange={(e) => rename(e.target.value)}
              />
            </label>
            <div className="na-fields na-seat-area">
              <div>
                <b>Pilih kursi</b>
                <p>Bisnis · 1–4</p>
                <small>{money(price * 2)}</small>
                <p>Ekonomi · 5–11</p>
                <small>{money(price)}</small>
                <p>× Terisi</p>
              </div>
              <div className="na-seats">
                {Array.from({ length: 11 }, (_, i) => (
                  <div key={i}>
                    {['A', 'B', 'C', 'D'].map((l) => {
                      const s = i + 1 + l,
                        off = taken.includes(s);
                      return i < 4 && 'BC'.includes(l) ? null : (
                        <button
                          key={s}
                          type="button"
                          disabled={off}
                          aria-label={'Kursi ' + s}
                          aria-pressed={seat === s}
                          onClick={() => {
                            pick(s);
                            say('Kursi ' + s + ' dipilih');
                          }}
                        >
                          {off ? '×' : s}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
            <button className="na-primary" disabled={!seat}>
              {seat
                ? seat +
                  ' · ' +
                  money(price * (business ? 2 : 1)) +
                  ' — Buat tiket'
                : 'Pilih kursi dahulu'}
            </button>
            <p>Demo tanpa pembayaran. Data hanya digunakan di halaman ini.</p>
          </form>
        )}
      </div>
    </main>
  );
}
