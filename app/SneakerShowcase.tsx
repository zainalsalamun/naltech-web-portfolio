'use client';

import Link from 'next/link';
import { useState } from 'react';
import styles from './SneakerShowcase.module.css';

export default function SneakerShowcase() {
  const [choice, setChoice] = useState('desktop');
  return (
    <article id="nala-sneakers" className={styles.feature}>
      <div className={styles.copy}>
        <small>40 &nbsp; / &nbsp; 3D E-commerce</small>
        <h3>NALA <br />Sneakers</h3>
        <p>Gulir untuk melihat lapisan Flux 01 terpisah. Putar sembilan pilihan sepatu di katalog, pilih ukuran, lalu coba simulasi checkout.</p>
        <div role="group" aria-label="Pilih versi video" className={styles.switcher}>
          {['desktop', 'mobile'].map(mode => (
            <button key={mode} type="button" aria-pressed={choice === mode}
              onClick={() => setChoice(mode)}>{mode}</button>
          ))}
        </div>
        <Link href="/demo/nala-sneakers" prefetch={false}>Coba demo 3D <span>↗</span></Link>
      </div>
      <div className={styles.stage}>
        <video key={choice} controls playsInline preload="none"
          aria-label={`Tur NALA Sneakers versi ${choice} tanpa suara`}
          poster={`/nala-sneakers/tour-${choice}.jpg`}
          src={`/nala-sneakers/tour-${choice}.mp4`} />
      </div>
    </article>
  );
}
