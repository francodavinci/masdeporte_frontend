import { api } from "../utils/api";

// Objeto de servicio para mantener consistencia con otros servicios
export const appointmentService = {
  // Obtener todos los turnos de la compañía
  getCompanyAppointments: async () => {
    try {
      const response = await api.get('/appointments/company');
      return response.data;
    } catch (error) {
      console.error('Error al obtener los turnos de la compañía:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Error al obtener los turnos'
      };
    }
  },

  // Obtener los turnos del usuario actual
  getUserAppointments: async () => {
    try {
      const response = await api.get('/appointments/user');
      return response.data;
    } catch (error) {
      console.error('Error al obtener los turnos del usuario:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Error al obtener los turnos'
      };
    }
  },

  // Obtener un turno por ID
  getAppointmentById: async (id) => {
    try {
      const response = await api.get(`/appointments/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error al obtener el turno:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Error al obtener el turno'
      };
    }
  },

  // Actualizar el estado de un turno
  updateAppointmentStatus: async (id, data) => {
    try {
      const response = await api.patch(`/appointments/${id}/status`, data);
      return response.data;
    } catch (error) {
      console.error('Error al actualizar el estado del turno:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Error al actualizar el estado'
      };
    }
  },

  // Cancelar un turno
  cancelAppointment: async (id) => {
    try {
      const response = await api.delete(`/appointments/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error al cancelar el turno:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Error al cancelar el turno'
      };
    }
  },

  // Crear un nuevo turno
  createAppointment: async (data) => {
    try {
      const response = await api.post('/appointments', data);
      return response.data;
    } catch (error) {
      console.error('Error al crear el turno:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Error al crear el turno'
      };
    }
  },

  // Verificar disponibilidad
  checkAvailability: async (serviceId, date) => {
    try {
      const response = await api.get(`/appointments/availability?serviceId=${serviceId}&date=${date}`);
      return response.data;
    } catch (error) {
      console.error('Error al verificar disponibilidad:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Error al verificar disponibilidad'
      };
    }
  }
};