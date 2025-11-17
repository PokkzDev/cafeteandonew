import Image from 'next/image';
import HeroSection from '@/components/HeroSection/HeroSection';
import ContentSection from '@/components/ContentSection/ContentSection';
import WaveSeparator from '@/components/WaveSeparator/WaveSeparator';
import styles from './page.module.css';

export default function Home() {
  // Placeholder images from Unsplash
  const coffeePouringUrl = 'https://images.unsplash.com/photo-1517487881594-2787fef5ebf7?w=800&q=80';
  const croissantsUrl = 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=800&q=80';
  const espressoUrl = 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?w=800&q=80';

  return (
    <main className={styles.main}>
      <HeroSection />
      
      <ContentSection
        imageUrl={coffeePouringUrl}
        imageAlt="Coffee shop owner using digital loyalty system"
        title="SISTEMA DE SELLOS DIGITAL"
        quote="GESTIONA TU PROGRAMA DE FIDELIZACIÓN DE MANERA FÁCIL Y PROFESIONAL. TUS CLIENTES ACUMULAN SELLOS Y OBTIENEN RECOMPENSAS."
        imagePosition="left"
        decorativeType="beans"
        decorativePosition="left"
        fadeColor="beige"
      />

      <ContentSection
        imageUrl={croissantsUrl}
        imageAlt="QR code loyalty program"
        title="FÁCIL DE USAR"
        text="Crea tu cafetería en minutos, genera un código QR único y compártelo con tus clientes. Sin complicaciones, sin apps adicionales. Tus clientes escanean el QR desde su teléfono y acumulan sellos automáticamente. Dashboard completo para ver métricas en tiempo real y gestionar recompensas."
        imagePosition="right"
        decorativeType="stain"
        decorativePosition="right"
        fadeColor="beige"
      />

      <div className={styles.waveWrapper}>
        <WaveSeparator flip={false} fadeColor="dark" />
      </div>

      <section className={styles.storySection}>
        <div className={styles.storyContainer}>
          <div className={styles.storyImageWrapper}>
            <Image
              src={espressoUrl}
              alt="Coffee shop dashboard"
              fill
              className={styles.storyImage}
              style={{ objectFit: 'cover' }}
            />
          </div>
          <div className={styles.storyContent}>
            <p className={styles.storyScript}>Comienza tu</p>
            <h2 className={styles.storyTitle}>PRUEBA GRATIS</h2>
            <p className={styles.storySubtext}>14 días gratis para que pruebes todas las funcionalidades. Sin tarjeta de crédito requerida.</p>
            <div className={styles.ctaButtons}>
              <a href="/register" className={styles.ctaPrimary}>Comenzar Gratis</a>
              <a href="/login" className={styles.ctaSecondary}>Iniciar Sesión</a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
