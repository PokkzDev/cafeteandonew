'use client';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronDown, faCalendar, faComment } from '@fortawesome/free-solid-svg-icons';
import styles from './SidebarIcons.module.css';

export default function SidebarIcons() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className={styles.sidebar}>
      <button 
        className={styles.iconButton}
        onClick={scrollToTop}
        aria-label="Scroll to top"
      >
        <FontAwesomeIcon icon={faChevronDown} className={styles.scrollIcon} />
      </button>
      <button 
        className={styles.iconButton}
        aria-label="Calendar"
      >
        <FontAwesomeIcon icon={faCalendar} />
      </button>
      <button 
        className={styles.iconButton}
        aria-label="Chat"
      >
        <FontAwesomeIcon icon={faComment} />
      </button>
    </div>
  );
}



