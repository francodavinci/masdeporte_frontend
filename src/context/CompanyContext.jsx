import React, { createContext, useContext, useState, useEffect } from 'react';

// Crear el contexto
const CompanyContext = createContext();

// Estado inicial
const initialState = {
  companyId: localStorage.getItem('companyId') || null,
  companyLogo: null,
  companyName: localStorage.getItem('companyName') || null,
  companyUrlSlug: localStorage.getItem('companyUrlSlug') || null,
  category: localStorage.getItem('category') || null,
  isActive: localStorage.getItem('isActive') === 'true' || false,
};

// Proveedor del contexto
export const CompanyProvider = ({ children }) => {
  const [companyDetails, setCompanyDetails] = useState(initialState);

  // Función para actualizar el estado
  const updateCompanyDetails = (newDetails) => {
    setCompanyDetails(prevDetails => ({ ...prevDetails, ...newDetails }));
  };

  // Función para limpiar el contexto (útil para logout)
  const clearCompanyDetails = () => {
    console.log("🧹 Limpiando contexto de empresa...");
    
    // Limpiar localStorage
    localStorage.removeItem('companyId');
    localStorage.removeItem('companyName');
    localStorage.removeItem('companyUrlSlug');
    localStorage.removeItem('category');
    localStorage.removeItem('isActive');
    
    // Resetear al estado inicial
    setCompanyDetails({
      companyId: null,
      companyLogo: null,
      companyName: null,
      companyUrlSlug: null,
      category: null,
      isActive: false,
    });
    
    console.log("✅ Contexto de empresa limpiado correctamente");
  };

  // Escuchar evento de logout para limpiar el contexto
  useEffect(() => {
    const handleClearContext = () => {
      clearCompanyDetails();
    };

    window.addEventListener('clearCompanyContext', handleClearContext);
    
    return () => {
      window.removeEventListener('clearCompanyContext', handleClearContext);
    };
  }, []);

  // Guardar en localStorage cuando cambien los datos
  useEffect(() => {
    // Solo guardar si hay cambios reales para evitar re-renders infinitos
    const currentStored = {
      companyId: localStorage.getItem('companyId'),
      companyName: localStorage.getItem('companyName'),
      companyUrlSlug: localStorage.getItem('companyUrlSlug'),
      category: localStorage.getItem('category'),
      isActive: localStorage.getItem('isActive')
    };

    if (companyDetails.companyId && companyDetails.companyId !== currentStored.companyId) {
      localStorage.setItem('companyId', companyDetails.companyId);
    }
    if (companyDetails.companyName && companyDetails.companyName !== currentStored.companyName) {
      localStorage.setItem('companyName', companyDetails.companyName);
    }
    if (companyDetails.companyUrlSlug && companyDetails.companyUrlSlug !== currentStored.companyUrlSlug) {
      localStorage.setItem('companyUrlSlug', companyDetails.companyUrlSlug);
    }
    if (companyDetails.category && companyDetails.category !== currentStored.category) {
      localStorage.setItem('category', companyDetails.category);
    }
    if (companyDetails.isActive !== currentStored.isActive) {
      localStorage.setItem('isActive', companyDetails.isActive);
    }
  }, [companyDetails.companyId, companyDetails.companyName, companyDetails.companyUrlSlug, companyDetails.category, companyDetails.isActive]);

  return (
    <CompanyContext.Provider value={{ companyDetails, updateCompanyDetails, clearCompanyDetails }}>
      {children}
    </CompanyContext.Provider>
  );
};

export const useCompanyContext = () => {
  const context = useContext(CompanyContext);
  if (!context) {
    throw new Error('useCompanyContext debe ser usado dentro de un CompanyProvider');
  }
  return context;
};

export default CompanyContext;
