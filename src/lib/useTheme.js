'use client';

import { useState, useEffect } from 'react';

/**
 * Hook personalizado para manejar el tema (dark/light mode)
 * @returns {Object} { theme, toggleTheme, setTheme }
 */
export function useTheme() {
  const [theme, setThemeState] = useState('light');
  const [mounted, setMounted] = useState(false);

  // Inicializar el tema desde localStorage o preferencia del sistema
  useEffect(() => {
    setMounted(true);
    
    // Obtener tema guardado en localStorage
    const savedTheme = localStorage.getItem('theme');
    
    if (savedTheme && (savedTheme === 'light' || savedTheme === 'dark')) {
      // Usar tema guardado (ya debería estar aplicado por el script inline)
      setThemeState(savedTheme);
      // Asegurar que el atributo esté establecido (por si el script no se ejecutó)
      if (document.documentElement.getAttribute('data-theme') !== savedTheme) {
        document.documentElement.setAttribute('data-theme', savedTheme);
      }
    } else {
      // Detectar preferencia del sistema
      const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const systemTheme = systemPrefersDark ? 'dark' : 'light';
      setThemeState(systemTheme);
      // Remover data-theme si existe para que CSS maneje el fallback
      document.documentElement.removeAttribute('data-theme');
    }
  }, []);

  // Escuchar cambios en la preferencia del sistema (solo si no hay tema guardado)
  useEffect(() => {
    if (!mounted) return;
    
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) return; // Si hay tema guardado, ignorar cambios del sistema

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e) => {
      const newTheme = e.matches ? 'dark' : 'light';
      setThemeState(newTheme);
      // Remover data-theme para permitir que CSS maneje el fallback
      document.documentElement.removeAttribute('data-theme');
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [mounted]);

  // Función para cambiar el tema manualmente
  const setTheme = (newTheme) => {
    if (newTheme !== 'light' && newTheme !== 'dark') {
      console.warn('Tema inválido. Usar "light" o "dark"');
      return;
    }

    setThemeState(newTheme);
    
    if (newTheme === 'light') {
      document.documentElement.setAttribute('data-theme', 'light');
      localStorage.setItem('theme', 'light');
    } else {
      document.documentElement.setAttribute('data-theme', 'dark');
      localStorage.setItem('theme', 'dark');
    }
  };

  // Función para alternar entre light y dark
  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
  };

  return {
    theme: mounted ? theme : 'light', // Evitar flash de contenido incorrecto durante SSR
    toggleTheme,
    setTheme,
    mounted,
  };
}

