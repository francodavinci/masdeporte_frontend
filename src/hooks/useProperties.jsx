import React from "react";
import { useQuery } from "react-query";
import { providerService } from "../services/providerService";

const useProperties = () => {
  const { data, isLoading, isError, refetch } = useQuery(
    ["allCompanies"], // Query key consistente
    () => providerService.getAllCompanies(), // Usar el mismo servicio
    { 
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5 minutos de cache
      cacheTime: 10 * 60 * 1000, // 10 minutos en memoria
    }
  );

  return {
    data: data?.data || data,
    isError,
    isLoading,
    refetch,
  };
};

export default useProperties;
