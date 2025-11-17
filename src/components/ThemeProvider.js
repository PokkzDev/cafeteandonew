'use client';

import { useEffect } from 'react';
import { useTheme } from '@/lib/useTheme';

/**
 * Provider de tema que inicializa el tema en el cliente
 * Debe envolver la aplicación en layout.js
 */
export default function ThemeProvider({ children }) {
  const { theme, mounted } = useTheme();

  // Asegurar que el tema se aplique al montar
  useEffect(() => {
    if (mounted) {
      const savedTheme = localStorage.getItem('theme');
      if (savedTheme === 'light' || savedTheme === 'dark') {
        document.documentElement.setAttribute('data-theme', savedTheme);
      } else {
        // Si no hay tema guardado, remover data-theme para usar preferencia del sistema
        document.documentElement.removeAttribute('data-theme');
      }
    }
  }, [mounted, theme]);

  return <>{children}</>;
}





