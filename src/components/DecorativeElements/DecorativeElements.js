import styles from './DecorativeElements.module.css';

export default function DecorativeElements({ type = 'beans', position = 'left' }) {
  if (type === 'beans') {
    return (
      <div className={`${styles.decorativeContainer} ${styles[position]}`}>
        <svg
          className={styles.coffeeBean}
          viewBox="0 0 100 100"
          xmlns="http://www.w3.org/2000/svg"
        >
          <ellipse cx="50" cy="50" rx="35" ry="50" fill="rgba(139, 69, 19, 0.1)" />
          <path
            d="M 50 20 Q 60 35 50 50 Q 40 65 50 80"
            stroke="rgba(139, 69, 19, 0.2)"
            strokeWidth="2"
            fill="none"
          />
        </svg>
        <svg
          className={`${styles.coffeeBean} ${styles.bean2}`}
          viewBox="0 0 100 100"
          xmlns="http://www.w3.org/2000/svg"
        >
          <ellipse cx="50" cy="50" rx="35" ry="50" fill="rgba(139, 69, 19, 0.08)" />
          <path
            d="M 50 20 Q 60 35 50 50 Q 40 65 50 80"
            stroke="rgba(139, 69, 19, 0.15)"
            strokeWidth="2"
            fill="none"
          />
        </svg>
        <svg
          className={`${styles.coffeeBean} ${styles.bean3}`}
          viewBox="0 0 100 100"
          xmlns="http://www.w3.org/2000/svg"
        >
          <ellipse cx="50" cy="50" rx="35" ry="50" fill="rgba(139, 69, 19, 0.06)" />
          <path
            d="M 50 20 Q 60 35 50 50 Q 40 65 50 80"
            stroke="rgba(139, 69, 19, 0.1)"
            strokeWidth="2"
            fill="none"
          />
        </svg>
      </div>
    );
  }

  if (type === 'stain') {
    return (
      <div className={`${styles.stainContainer} ${styles[position]}`}>
        <div className={styles.stain1}></div>
        <div className={styles.stain2}></div>
        <div className={styles.stain3}></div>
      </div>
    );
  }

  return null;
}



