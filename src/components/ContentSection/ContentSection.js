'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import WaveSeparator from '../WaveSeparator/WaveSeparator';
import DecorativeElements from '../DecorativeElements/DecorativeElements';
import styles from './ContentSection.module.css';

export default function ContentSection({
  imageUrl,
  imageAlt,
  title,
  quote,
  text,
  signature,
  signatureTitle,
  imagePosition = 'left',
  showWave = true,
  waveFlip = false,
  fadeColor = 'beige',
  decorativeType = 'beans',
  decorativePosition = 'left',
}) {
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            // Una vez que se hace visible, no necesitamos seguir observando
            observer.unobserve(entry.target);
          }
        });
      },
      { 
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
      }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => {
      if (sectionRef.current) {
        observer.unobserve(sectionRef.current);
      }
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className={`${styles.section} ${styles[imagePosition]} ${isVisible ? styles.visible : ''}`}
    >
      <DecorativeElements type={decorativeType} position={decorativePosition} />
      <div className={styles.container}>
        {imagePosition === 'left' ? (
          <>
            <div className={styles.imageWrapper}>
              <Image
                src={imageUrl}
                alt={imageAlt}
                fill
                className={styles.image}
                style={{ objectFit: 'cover' }}
              />
            </div>
            <div className={styles.content}>
              {title && <h2 className={styles.title}>{title}</h2>}
              {quote && <p className={styles.quote}>{quote}</p>}
              {text && <p className={styles.text}>{text}</p>}
              {signature && (
                <div className={styles.signatureBlock}>
                  <p className={styles.signature}>{signature}</p>
                  {signatureTitle && <p className={styles.signatureTitle}>{signatureTitle}</p>}
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            <div className={styles.content}>
              {title && <h2 className={styles.title}>{title}</h2>}
              {quote && <p className={styles.quote}>{quote}</p>}
              {text && <p className={styles.text}>{text}</p>}
              {signature && (
                <div className={styles.signatureBlock}>
                  <p className={styles.signature}>{signature}</p>
                  {signatureTitle && <p className={styles.signatureTitle}>{signatureTitle}</p>}
                </div>
              )}
            </div>
            <div className={styles.imageWrapper}>
              <Image
                src={imageUrl}
                alt={imageAlt}
                fill
                className={styles.image}
                style={{ objectFit: 'cover' }}
              />
            </div>
          </>
        )}
      </div>
      {showWave && <WaveSeparator flip={waveFlip} fadeColor={fadeColor} />}
    </section>
  );
}

