import React, { createContext, useState, useEffect } from "react";

const UserDetailContext = createContext();

export const UserDetailProvider = ({ children }) => {
  const [userDetails, setUserDetails] = useState(() => ({
    token: localStorage.getItem('accessToken'),
    refreshToken: localStorage.getItem('refreshToken'),
    role: localStorage.getItem('userRole'),
    isAuthenticated: !!localStorage.getItem('accessToken')
  }));

  // Actualizamos el estado cuando cambian los valores en localStorage
  useEffect(() => {
    const handleStorageChange = () => {
      setUserDetails({
        token: localStorage.getItem('accessToken'),
        refreshToken: localStorage.getItem('refreshToken'),
        role: localStorage.getItem('userRole'),
        isAuthenticated: !!localStorage.getItem('accessToken')
      });
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  return (
    <UserDetailContext.Provider value={{ userDetails, setUserDetails }}>
      {children}
    </UserDetailContext.Provider>
  );
};

export default UserDetailContext;