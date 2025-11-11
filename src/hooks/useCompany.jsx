import { useState, useEffect, useRef } from 'react';
import { useCompanyContext } from '../context/CompanyContext';
import { providerService } from '../services/providerService';
import { useAuth } from './useAuth';

export const useCompany = () => {
  // console.log("useCompany hook ejecutado"); // Comentado para evitar logs excesivos
  const { companyDetails, updateCompanyDetails } = useCompanyContext();
  const { email } = useAuth();
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(false); // Cambiado a false por defecto
  const [error, setError] = useState(null);
  const hasLoaded = useRef(false);

  const loadCompanyData = async () => {
    if (!email) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      // console.log("useCompany - cargando datos para email:", email); // Comentado para evitar logs excesivos
      
      const response = await providerService.getMyCompany(email);
      // console.log("useCompany - respuesta:", response); // Comentado para evitar logs excesivos
      
      if (response.success !== false) {
        const companyData = response.data || response;
        setCompany(companyData);
        
        // Actualizar también el contexto con los datos obtenidos
        updateCompanyDetails({
          companyId: companyData.id,
          companyName: companyData.companyName || companyData.name,
          companyLogo: companyData.logo || companyData.companyLogo,
          companyUrlSlug: companyData.urlSlug || companyData.companyUrlSlug,
          category: companyData.category || companyData.category,
          isActive: companyData.requestStatus === 'ACCEPTED'
        });
      } else {
        setCompany(null);
        setError(response.message || 'Error al cargar la empresa');
      }
    } catch (err) {
      console.error("useCompany - error:", err);
      setCompany(null);
      setError(err.message || 'Error al cargar la empresa');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // console.log("useCompany useEffect ejecutado con email:", email, "hasLoaded:", hasLoaded.current); // Comentado para evitar logs excesivos
    if (email && !hasLoaded.current) {
      hasLoaded.current = true;
      loadCompanyData();
    }
  }, [email]);

  const updateCompany = (newDetails) => {
    updateCompanyDetails(newDetails);
    if (newDetails.companyId) {
      setCompany(prev => ({
        ...prev,
        id: newDetails.companyId,
        name: newDetails.companyName,
        logo: newDetails.companyLogo
      }));
    }
  };

  return {
    company,
    companyDetails,
    loading,
    error,
    updateCompany,
    loadCompanyData
  };
};

export default useCompany;