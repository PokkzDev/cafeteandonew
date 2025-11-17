'use client';

import Image from 'next/image';
import WaveSeparator from '../WaveSeparator/WaveSeparator';
import styles from './HeroSection.module.css';

export default function HeroSection() {
  // Placeholder image from Unsplash - barista/coffee preparation
  const heroImageUrl = 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=1920&q=80';

  return (
    <section className={styles.hero}>
      <div className={styles.imageContainer}>
        <Image
          src={heroImageUrl}
          alt="Barista preparing coffee"
          fill
          priority
          className={styles.heroImage}
          style={{ objectFit: 'cover' }}
        />
        <div className={styles.overlay}></div>
      </div>
      <div className={styles.content}>
        <div className={styles.textContainer}>
          <p className={styles.scriptText}>Transforma tu</p>
          <h1 className={styles.mainTitle}>CAFETERÍA</h1>
          <p className={styles.subtitle}>* CON FIDELIZACIÓN DIGITAL *</p>
        </div>
      </div>
      <WaveSeparator fadeColor="beige" />
    </section>
  );
}

