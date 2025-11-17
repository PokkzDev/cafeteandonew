import crypto from 'crypto';

/**
 * Genera un token único para reset de contraseña
 * @returns {string} Token único
 */
export function generateResetToken() {
  return crypto.randomBytes(32).toString('hex');
}

/**
 * Calcula la fecha de expiración para el token (1 hora desde ahora)
 * @returns {Date}
 */
export function getTokenExpiration() {
  const expiration = new Date();
  expiration.setHours(expiration.getHours() + 1);
  return expiration;
}

/**
 * Verifica si un token ha expirado
 * @param {Date} expirationDate - Fecha de expiración del token
 * @returns {boolean}
 */
export function isTokenExpired(expirationDate) {
  if (!expirationDate) return true;
  return new Date() > new Date(expirationDate);
}



