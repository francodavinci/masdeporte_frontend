// src/services/couponService.js
import { api } from '../utils/api';

export const couponService = {
  // Obtener cupones de una compañía
  getCompanyCoupons: async (companyId) => {
    try {
      const response = await api.get(`/api/coupons/company/${companyId}`);
      return response.data;
    } catch (error) {
      console.error('Error obteniendo cupones:', error);
      throw error;
    }
  },

  // Crear cupón
  createCoupon: async (companyId, couponData) => {
    try {
      const response = await api.post(`/api/coupons/company/${companyId}`, couponData);
      return response.data;
    } catch (error) {
      console.error('Error creando cupón:', error);
      throw error;
    }
  },

  // Actualizar cupón
  updateCoupon: async (couponId, couponData) => {
    try {
      const response = await api.put(`/api/coupons/${couponId}`, couponData);
      return response.data;
    } catch (error) {
      console.error('Error actualizando cupón:', error);
      throw error;
    }
  },

  // Desactivar cupón
  deactivateCoupon: async (couponId) => {
    try {
      const response = await api.put(`/api/coupons/${couponId}/deactivate`);
      return response.data;
    } catch (error) {
      console.error('Error desactivando cupón:', error);
      throw error;
    }
  },

  // Activar cupón
  activateCoupon: async (couponId) => {
    try {
      const response = await api.put(`/api/coupons/${couponId}/activate`);
      return response.data;
    } catch (error) {
      console.error('Error activando cupón:', error);
      throw error;
    }
  },

  // Eliminar cupón
  deleteCoupon: async (couponId) => {
    try {
      const response = await api.delete(`/api/coupons/${couponId}`);
      return response.data;
    } catch (error) {
      console.error('Error eliminando cupón:', error);
      throw error;
    }
  },

  // Aplicar cupón (validar)
  applyCoupon: async (couponCode, companyId, originalAmount, userEmail) => {
    try {
      const response = await api.post('/api/coupons/apply', {
        couponCode,
        companyId,
        originalAmount,
        userEmail
      });
      return response.data;
    } catch (error) {
      console.error('Error aplicando cupón:', error);
      throw error;
    }
  },

  // Usar cupón (confirmar uso)
  useCoupon: async (couponCode) => {
    try {
      const response = await api.post('/api/coupons/use', {
        couponCode,
      });
      return response.data;
    } catch (error) {
      console.error('Error usando cupón:', error);
      throw error;
    }
  }
};