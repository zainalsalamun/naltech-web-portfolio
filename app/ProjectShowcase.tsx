'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import styles from './ProjectShowcase.module.css';

const railwayChapters = [
  ['Heritage', 0],
  ['Urban', 533 / 24],
  ['Velocity', 1066 / 24],
  ['Kabin', 1599 / 24],
  ['Tiket', 2116 / 24],
] as const;

type ShowcaseProps = {
  slug: string;
  name: string;
  number: string;
  category: string;
  description: string;
};

export default function ProjectShowcase({
  slug,
  name,
  number,
  category,
  description,
}: ShowcaseProps) {
  const [choice, setChoice] = useState('desktop');
  const player = useRef<HTMLVideoElement>(null);
  const [chapter, setChapter] = useState(0);
  const railway = slug === 'nala-railway';

  function playFrom(seconds: number) {
    const video = player.current;
    if (!video) return;
    video.currentTime = seconds;
    void video.play().catch(() => {
      // Native controls remain available if playback is blocked.
    });
  }

  return (
    <article id={slug} data-project={slug} className={styles.feature}>
      <div className={styles.copy}>
        <small>
          {number} &nbsp; / &nbsp; {category}
        </small>
        <h3>
          NALA <br />
          {name}
        </h3>
        <p>{description}</p>
        <div
          role="group"
          aria-label={`Pilih versi video NALA ${name}`}
          className={styles.switcher}
        >
          {['desktop', 'mobile'].map((mode) => (
            <button
              key={mode}
              type="button"
              aria-pressed={choice === mode}
              onClick={() => { if (mode !== choice) { setChoice(mode); setChapter(0); } }}
            >
              {mode}
            </button>
          ))}
        </div>
        <Link href={`/demo/${slug}`} prefetch={false}>
          Coba demo 3D <span>↗</span>
        </Link>
      </div>
      <div className={styles.stage}>
        <video
          key={choice}
          ref={player}
          onTimeUpdate={railway ? (event) => {
            const time = event.currentTarget.currentTime;
            setChapter(railwayChapters.filter(([, start]) => start <= time).length - 1);
          } : undefined}
          controls
          playsInline
          preload="none"
          aria-label={`Tur NALA ${name} versi ${choice} tanpa suara`}
          poster={`/${slug}/tour-${choice}.jpg`}
          src={`/${slug}/tour-${choice}.mp4`}
        />
        {railway && (
          <div className={styles.chapters} role="group" aria-label="Pilih bagian video Railway">
            {railwayChapters.map(([title, start], index) => (
              <button key={title} type="button" aria-current={chapter === index ? 'true' : undefined}
                onClick={() => playFrom(start)}>
                {title}
              </button>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
