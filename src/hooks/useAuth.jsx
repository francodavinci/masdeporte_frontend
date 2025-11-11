import { useContext } from 'react';
import UserDetailContext from '../context/UserDetailContext';

export const useAuth = () => {
  const { userDetails, setUserDetails } = useContext(UserDetailContext);

  // Verificamos el estado de autenticación basándonos en localStorage
  const isAuthenticated = !!localStorage.getItem('accessToken');
  const role = localStorage.getItem('userRole');
  const email = localStorage.getItem('email');

  return {
    isAuthenticated,
    role,
    token: localStorage.getItem('accessToken'),
    refreshToken: localStorage.getItem('refreshToken'),
    isAdmin: role === 'ADMIN',
    isUser: role === 'USER',
    setUserDetails,
    email,
  };
};