/**
 * Utilidades para manejar redirecciones basadas en roles de usuario
 */

/**
 * Determina la ruta de redirección después del login basada en el rol del usuario
 * @param {string} role - Rol del usuario (ADMIN, USER, OWNER)
 * @returns {string} - Ruta de redirección apropiada
 */
export const getRedirectPathAfterLogin = (role) => {
  switch (role) {
    case 'ADMIN':
      return '/admin';
    case 'OWNER':
      return '/dashboard';
    case 'USER':
    default:
      return '/';
  }
};

/**
 * Verifica si un usuario debe ser redirigido automáticamente después del login
 * @param {string} role - Rol del usuario
 * @returns {boolean} - True si debe redirigir automáticamente
 */
export const shouldAutoRedirect = (role) => {
  return role === 'ADMIN' || role === 'OWNER';
};

/**
 * Obtiene un mensaje personalizado para la redirección
 * @param {string} role - Rol del usuario
 * @returns {string} - Mensaje de redirección
 */
export const getRedirectMessage = (role) => {
  switch (role) {
    case 'ADMIN':
      return 'Redirigiendo al panel de administración...';
    case 'OWNER':
      return 'Redirigiendo a tu dashboard...';
    default:
      return 'Redirigiendo...';
  }
};
