'use client';
import { useEffect, useState, useRef } from 'react';

const stories = [
  [
    'NALA SIGNATURE',
    'THE BIG',
    'STACK.',
    'Brioche panggang, patty sapi juicy, cheddar leleh, dan saus khas NALA dalam satu gigitan.',
  ],
  [
    '01 / BEDAH BURGER',
    'EIGHT',
    'LAYERS.',
    'Delapan lapisan, dari dasar brioche sampai taburan wijen. Scroll lagi untuk merakitnya.',
  ],
  [
    '02 / DASAR',
    'FRESH',
    'CRUNCH.',
    'Selada keriting dan tomat segar di atas brioche yang dipanggang dengan mentega.',
  ],
  [
    '03 / PANGGANG',
    'SMASH',
    '& MELT.',
    'Patty sapi ditekan di atas pelat panas hingga pinggirannya garing. Cheddar meleleh di atasnya.',
  ],
  [
    '04 / SENTUHAN AKHIR',
    'SAUCE',
    'IT UP.',
    'Irisan bawang merah dan saus khas NALA yang creamy, sedikit asam, sedikit pedas.',
  ],
  [
    '05 / SIAP DISANTAP',
    'BIG',
    'BITE.',
    'Tutup dengan brioche wijen. Suka ekstra daging atau tanpa bawang? Sekarang giliranmu.',
  ],
];
const choices = ['Selada', 'Tomat', 'Cheddar', 'Bawang', 'Saus NALA'];
const original = { meat: 1, extras: choices, bun: 'Brioche' };
type Recipe = typeof original;
const price = (r: Recipe) =>
  45000 +
  18000 * (r.meat - 1) +
  (r.bun === 'Charcoal' ? 4000 : 0) -
  (r.extras.includes('Cheddar') ? 0 : 5000);
const rupiah = (n: number) => 'Rp' + n.toLocaleString('id-ID');
const clamp = (n: number) => Math.max(0, Math.min(n, 1));
const ease = (n: number) => clamp(n) ** 2 * (3 - 2 * clamp(n));
function Stack({
  recipe,
  custom = false,
}: {
  recipe: Recipe;
  custom?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const has = (i: number) => recipe.extras.includes(choices[i]);
  // image, width, height, rise, assembly time
  const layers = [
    [1, 93, 24, 0, 0],
    ...(has(0) ? [[4, 106, 23, 11, 1.15]] : []),
    ...(has(1) ? [[5, 96, 19, 9, 1.65]] : []),
    ...[...Array(recipe.meat)].map((_, i) => [2, 102, 27, i ? 17 : 12, 2.2]),
    ...(has(2) ? [[3, 104, 22, 6, 2.7]] : []),
    ...(has(3) ? [[6, 90, 15, 9, 3.2]] : []),
    ...(has(4) ? [[7, 94, 16, 5, 3.65]] : []),
    [0, 97, 39, 18, 4.35],
  ];
  const total = layers.reduce((n, l) => n + l[3], 0);
  useEffect(() => {
    if (custom) return;
    const root = ref.current!;
    const track = root.closest('article')!;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;
    function draw() {
      frame = 0;
      const t =
        5.4 *
        clamp(
          -track.getBoundingClientRect().top /
            (track.offsetHeight - track.firstElementChild!.clientHeight),
        );
      const open = ease(t / 0.95);
      const scale = 1 - 0.46 * open + 0.42 * ease((t - 4.35) / 0.85);
      root.style.transform =
        'rotateZ(' +
        (-9 * (1 - open) + 3 * Math.sin(t) * open) +
        'deg) scale(' +
        scale +
        ')';
      Array.from(root.children).forEach((node, i) => {
        const el = node as HTMLElement;
        const start = Number(el.dataset.start);
        const u = ease((t - start) / 0.68);
        const flight = open * (1 - u);
        const y =
          (i * 14 - 48) * flight -
          48 * open * u * (1 - ease((t - 1.25) / 3.75));
        el.style.transform =
          'translate3d(' +
          (reduced ? 0 : Math.sin(i * 4) * flight * 6) +
          'cqw,' +
          -y +
          'cqw,' +
          (flight * 12 + i * 0.3) +
          'cqw) rotateZ(' +
          (reduced ? 0 : Math.cos(i * 4) * flight * 4) +
          'deg)';
      });
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    draw();
    window.addEventListener('scroll', schedule);
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [custom]);
  return (
    <div className="nb-scene" aria-label="Susunan burger" role="img">
      <div
        ref={ref}
        className="nb-stack"
        style={
          custom
            ? { transform: 'scale(' + Math.min(1, 86 / (total + 20)) + ')' }
            : undefined
        }
      >
        {layers.map(([id, w, h, , start], i) => {
          const rise = layers.slice(0, i + 1).reduce((n, l) => n + l[3], 0);
          return (
            <div
              key={id === 2 ? 'meat' + (layers.length - i) : id}
              data-start={start}
              style={{
                width: w + '%',
                height: h + '%',
                left: (100 - w) / 2 + '%',
                top: 54 + total / 2 - rise - h / 2 + '%',
                backgroundImage: 'url(/nala-burger/' + id + '.webp)',
                filter:
                  id < 2 && recipe.bun === 'Charcoal'
                    ? 'grayscale(1) brightness(.33)'
                    : undefined,
                scale: id === 2 && layers[i - 1][0] === 2 ? '-1 1' : undefined,
              }}
            />
          );
        })}
      </div>
    </div>
  );
}
export default function Burger() {
  const [step, setStep] = useState(0);
  const [recipe, set] = useState(original);
  const [bag, update] = useState<Recipe[]>([]);
  const [done, finish] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const story = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = story.current!;
    function read() {
      setStep(
        Math.min(
          5,
          Math.round(
            5.4 *
              clamp(
                -el.getBoundingClientRect().top /
                  (el.offsetHeight - el.firstElementChild!.clientHeight),
              ),
          ),
        ),
      );
    }
    read();
    window.addEventListener('scroll', read);
    window.addEventListener('resize', read);
    return () => {
      window.removeEventListener('scroll', read);
      window.removeEventListener('resize', read);
    };
  }, []);
  function open() {
    finish(false);
    dialog.current?.showModal();
  }
  const [label, a, b, desc] = stories[step];
  return (
    <main className="nb" id="nala">
      <header>
        <a href="#nala" className="nb-logo">
          <svg width="43" height="38" viewBox="0 0 44 38" fill="currentColor">
            <path d="M2 15C2 -4 42 -4 42 15ZM2 28H42Q42 37 34 37H10Q2 37 2 28" />
            <path
              d="M3 22q5-5 10 0t10 0t10 0t8 0"
              fill="none"
              stroke="currentColor"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </svg>
          NALA BURGER
        </a>
        <nav>
          <a href="#nala">The Big Stack</a>
          <a href="#build">Racik sendiri</a>
        </nav>
        <button onClick={open}>
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M4 7H20L21 22H3ZM8 10V6a4 4 0 018 0V10" />
          </svg>{' '}
          Tas ({bag.length})
        </button>
      </header>
      <article ref={story}>
        <section>
          <div className="nb-copy" key={step}>
            <small>✦　{label}</small>
            <h1>
              {a} <br />
              {b}
            </h1>
            <p>{desc}</p>
            <div className="nb-action">
              <a href="#build">
                Racik burger <span>↗</span>
              </a>
              <strong>Rp45.000</strong>
            </div>
          </div>
          <div className="nb-art">
            <Stack recipe={original} />
            {step === 0 && (
              <>
                <aside>
                  100%
                  <br />
                  BEEF
                </aside>
                <svg
                  className="nb-rays"
                  viewBox="0 0 100 90"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeWidth="8"
                >
                  <path d="M76 45L63 6M50 58L10 27M43 79L7 78" />
                </svg>
              </>
            )}
          </div>
          <footer>
            <a
              href={step === 5 ? '#build' : '#nala'}
              onClick={(e) => {
                if (step < 5) {
                  e.preventDefault();
                  const el = story.current!;
                  window.scrollTo({
                    top:
                      el.offsetTop +
                      ((step + 1) *
                        (el.offsetHeight -
                          el.firstElementChild!.clientHeight)) /
                        5.4,
                    behavior: matchMedia('(prefers-reduced-motion:reduce)')
                      .matches
                      ? 'instant'
                      : 'smooth',
                  });
                }
              }}
            >
              ↓　{step === 5 ? 'RACIK SENDIRI' : 'SCROLL UNTUK MERAKIT'}
            </a>
            <div>
              0{step + 1}{' '}
              {stories.map((s, i) => (
                <i key={s[0]} className={i <= step ? 'on' : ''} />
              ))}{' '}
              06
            </div>
          </footer>
        </section>
      </article>
      <div id="build">
        <div>
          <small>✦　NALA BURGER LAB</small>
          <h2>BUILD YOUR OWN</h2>
          <Stack custom recipe={recipe} />
        </div>
        <div className="nb-panel">
          <h3>Racik burgermu</h3>
          <p>Roti</p>
          {['Brioche', 'Charcoal'].map((bun) => (
            <button
              key={bun}
              aria-pressed={recipe.bun === bun}
              onClick={() => set({ ...recipe, bun })}
            >
              {bun}
              {bun === 'Charcoal' ? ' +4k' : ''}
            </button>
          ))}
          <p>Patty sapi · ekstra Rp18.000 / buah</p>
          {['Single', 'Double', 'Triple'].map((s, i) => (
            <button
              key={s}
              aria-pressed={recipe.meat === i + 1}
              onClick={() => set({ ...recipe, meat: i + 1 })}
            >
              {s}
            </button>
          ))}
          <p>Topping · tanpa cheddar hemat Rp5.000</p>
          {choices.map((x) => {
            const on = recipe.extras.includes(x);
            return (
              <button
                key={x}
                aria-pressed={on}
                onClick={() =>
                  set({
                    ...recipe,
                    extras: on
                      ? recipe.extras.filter((y) => y !== x)
                      : [...recipe.extras, x],
                  })
                }
              >
                {on ? '✓ ' : '+ '}
                {x}
              </button>
            );
          })}
          <button
            className="nb-red"
            onClick={() => {
              update([...bag, recipe]);
              open();
            }}
          >
            Masukkan tas　{rupiah(price(recipe))}
          </button>
          <button onClick={() => set(original)}>Reset racikan</button>
        </div>
      </div>
      <dialog ref={dialog}>
        <button
          style={{ float: 'right' }}
          onClick={() => dialog.current?.close()}
        >
          Tutup ×
        </button>
        <h3>{done ? 'Selesai!' : 'Tas kamu'}</h3>
        {done ? (
          'Simulasi berhasil. Tidak ada pesanan atau pembayaran nyata.'
        ) : bag.length ? (
          <>
            {bag.map((r, i) => (
              <div key={i}>
                <b>
                  {r.bun} · {r.meat} patty · {rupiah(price(r))}
                </b>
                <p>{r.extras.join(', ') || 'Tanpa topping'}</p>
                <button onClick={() => update(bag.filter((_, j) => j !== i))}>
                  Hapus
                </button>
              </div>
            ))}
            <button
              className="nb-red"
              onClick={() => {
                finish(true);
                update([]);
              }}
            >
              Checkout demo · {rupiah(bag.reduce((n, r) => n + price(r), 0))}
            </button>
          </>
        ) : (
          <a href="#build" onClick={() => dialog.current?.close()}>
            Tas masih kosong. Racik sekarang ↗
          </a>
        )}
      </dialog>
    </main>
  );
}
