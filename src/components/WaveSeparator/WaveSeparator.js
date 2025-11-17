import styles from './WaveSeparator.module.css';

export default function WaveSeparator({ flip = false, fadeColor = 'beige' }) {
  const fillColor = fadeColor === 'beige' ? '#F5F5F0' : '#2C2C2C';
  
  // Smooth organic wave path
  const smoothWavePath = `M0,0 L0,128 L1440,128 L1440,0 C1200,60 960,60 720,40 C480,60 240,60 0,0 Z`;

  return (
    <div className={`${styles.tornEdgeContainer} ${flip ? styles.flip : ''}`}>
      <svg
        className={styles.tornEdge}
        viewBox="0 0 1440 128"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d={smoothWavePath}
          className={styles.shapeFill}
          style={{ fill: fillColor }}
        />
      </svg>
    </div>
  );
}

