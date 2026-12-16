'use client';

import Link from 'next/link';
import { useState } from 'react';
import styles from './ProjectShowcase.module.css';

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
              onClick={() => setChoice(mode)}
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
          controls
          playsInline
          preload="none"
          aria-label={`Tur NALA ${name} versi ${choice} tanpa suara`}
          poster={`/${slug}/tour-${choice}.jpg`}
          src={`/${slug}/tour-${choice}.mp4`}
        />
      </div>
    </article>
  );
}
