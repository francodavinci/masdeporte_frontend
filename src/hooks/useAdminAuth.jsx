import { useAuth } from './useAuth';

/**
 * Hook personalizado para manejar la autenticación de administradores
 * Utiliza el hook useAuth existente para mantener consistencia
 */
export const useAdminAuth = () => {
  const { isAuthenticated, isAdmin, role } = useAuth();

  const hasAdminAccess = () => {
    return isAuthenticated && isAdmin;
  };

  return {
    isAdmin: hasAdminAccess(),
    isAuthenticated,
    role,
    hasAdminAccess
  };
};

export default useAdminAuth;
