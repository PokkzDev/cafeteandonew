'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import { config } from '@fortawesome/fontawesome-svg-core';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSun, faMoon, faSearch, faPhone } from '@fortawesome/free-solid-svg-icons';
import { faFacebook, faInstagram } from '@fortawesome/free-brands-svg-icons';
import '@fortawesome/fontawesome-svg-core/styles.css';
import { useTheme } from '@/lib/useTheme';
import styles from './Navbar.module.css';

// Configure FontAwesome
config.autoAddCss = false;

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();

  const isAuthenticated = status === 'authenticated';

  // Ocultar navbar en páginas públicas de cliente
  const shouldHideNavbar = pathname?.startsWith('/cafe/');
  
  if (shouldHideNavbar) {
    return null;
  }

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  const handleLogout = async () => {
    await signOut({ callbackUrl: '/login' });
    closeMenu();
  };

  return (
    <>
      {/* Overlay para móvil */}
      {isMenuOpen && (
        <div 
          className={`${styles.menuOverlay} ${isMenuOpen ? styles.menuOverlayOpen : ''}`}
          onClick={closeMenu}
          aria-hidden="true"
        />
      )}
      
      <nav className={styles.navbar}>
        <div className={styles.container}>
          {/* Left Navigation Links */}
          <div className={styles.navLeft}>
            {isAuthenticated ? (
              <>
                <Link
                  href="/app"
                  className={`${styles.navLink} ${pathname === '/app' ? styles.active : ''}`}
                  onClick={closeMenu}
                >
                  Dashboard
                </Link>
                <Link
                  href="/app/settings"
                  className={`${styles.navLink} ${pathname === '/app/settings' ? styles.active : ''}`}
                  onClick={closeMenu}
                >
                  Configuración
                </Link>
                <Link
                  href="/app/billing"
                  className={`${styles.navLink} ${pathname === '/app/billing' ? styles.active : ''}`}
                  onClick={closeMenu}
                >
                  Facturación
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/"
                  className={`${styles.navLink} ${pathname === '/' ? styles.active : ''}`}
                  onClick={closeMenu}
                >
                  HOME
                </Link>
                <Link
                  href="/login"
                  className={`${styles.navLink} ${pathname === '/login' ? styles.active : ''}`}
                  onClick={closeMenu}
                >
                  Iniciar Sesión
                </Link>
                <Link
                  href="/register"
                  className={`${styles.navLink} ${pathname === '/register' ? styles.active : ''}`}
                  onClick={closeMenu}
                >
                  Registrarse
                </Link>
              </>
            )}
          </div>

          {/* Centered Logo */}
          <Link href="/" className={styles.logo} onClick={closeMenu}>
            <div className={styles.logoCircle}>
              <Image
                src="/logo.png"
                alt="Cafeteando Logo"
                width={120}
                height={120}
                className={styles.logoImage}
                priority
              />
            </div>
          </Link>

          {/* Right Side - Social Icons and Phone */}
          <div className={styles.navRight}>
            <a 
              href="https://facebook.com" 
              target="_blank" 
              rel="noopener noreferrer"
              className={styles.socialIcon}
              aria-label="Facebook"
            >
              <FontAwesomeIcon icon={faFacebook} />
            </a>
            <a 
              href="https://instagram.com" 
              target="_blank" 
              rel="noopener noreferrer"
              className={styles.socialIcon}
              aria-label="Instagram"
            >
              <FontAwesomeIcon icon={faInstagram} />
            </a>
            <button 
              className={styles.socialIcon}
              aria-label="Search"
            >
              <FontAwesomeIcon icon={faSearch} />
            </button>
            <div className={styles.phone}>
              <FontAwesomeIcon icon={faPhone} className={styles.phoneIcon} />
              <span>234.567.3455</span>
            </div>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            className={`${styles.menuToggle} ${isMenuOpen ? styles.menuToggleOpen : ''}`}
            onClick={toggleMenu}
            aria-label="Toggle menu"
            aria-expanded={isMenuOpen}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>

          {/* Mobile Menu */}
          <div className={`${styles.menu} ${isMenuOpen ? styles.menuOpen : ''}`}>
            {isAuthenticated ? (
              <>
                <Link
                  href="/app"
                  className={`${styles.menuLink} ${pathname === '/app' ? styles.active : ''}`}
                  onClick={closeMenu}
                >
                  Dashboard
                </Link>
                <Link
                  href="/app/settings"
                  className={`${styles.menuLink} ${pathname === '/app/settings' ? styles.active : ''}`}
                  onClick={closeMenu}
                >
                  Configuración
                </Link>
                <Link
                  href="/app/billing"
                  className={`${styles.menuLink} ${pathname === '/app/billing' ? styles.active : ''}`}
                  onClick={closeMenu}
                >
                  Facturación
                </Link>
                <button
                  className={styles.logoutButton}
                  onClick={handleLogout}
                >
                  Cerrar Sesión
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/"
                  className={`${styles.menuLink} ${pathname === '/' ? styles.active : ''}`}
                  onClick={closeMenu}
                >
                  HOME
                </Link>
                <Link
                  href="/login"
                  className={`${styles.menuLink} ${pathname === '/login' ? styles.active : ''}`}
                  onClick={closeMenu}
                >
                  Iniciar Sesión
                </Link>
                <Link
                  href="/register"
                  className={`${styles.menuLink} ${pathname === '/register' ? styles.active : ''} ${styles.registerButton}`}
                  onClick={closeMenu}
                >
                  Registrarse
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>
    </>
  );
}

