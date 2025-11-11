import { api } from "../utils/api";
import { toast } from "react-toastify";

/**
 * Servicio para gestionar operaciones de administración
 */
export const adminService = {
  /**
   * Obtiene todas las solicitudes de empresas pendientes
   * @returns {Promise} - Promesa con la lista de solicitudes
   */
  getCompanyRequests: async () => {
    try {
      const response = await api.get("/companies/pending");
      return response.data;
    } catch (error) {
      console.error("Error al obtener las solicitudes de empresas:", error);
      toast.error("Error al obtener las solicitudes");
      throw error;
    }
  },

  /**
   * Aprueba una solicitud de empresa
   * @param {string} companyName - Nombre de la empresa
   * @returns {Promise} - Promesa con la respuesta de la API
   */
  approveCompanyRequest: async (companyId) => {
    try {
      const response = await api.put(`/companies/${companyId}/status`, { status: "ACCEPTED" });
      toast.success("Solicitud aprobada exitosamente");
      return response.data;
    } catch (error) {
      console.error("Error al aprobar la solicitud:", error);
      toast.error("Error al aprobar la solicitud");
      throw error;
    }
  },

  /**
   * Rechaza una solicitud de empresa
   * @param {string} companyName - Nombre de la empresa
   * @param {string} rejectionReason - Motivo del rechazo
   * @returns {Promise} - Promesa con la respuesta de la API
   */
  rejectCompanyRequest: async (companyId, rejectionReason) => {
    try {
      const response = await api.put(`/companies/${companyId}/status`, {
        status: "CANCELLED",
        reason: rejectionReason
      });
      toast.success("Solicitud rechazada exitosamente");
      return response.data;
    } catch (error) {
      console.error("Error al rechazar la solicitud:", error);
      toast.error("Error al rechazar la solicitud");
      throw error;
    }
  },
  /**
     * Actualiza el estado de una empresa
     * @param {string} companyId - Id de la empresa
     * @param {string} status - Nuevo estado de la empresa (ACCEPTED o DELETED)
     * @returns {Promise} - Promesa con la respuesta de la API
     */
  updateCompanyStatus: async (companyId, status) => {
    try {
      const response = await api.put(`/companies/${companyId}/status`, {
        status
      });
      toast.success("Estado de la empresa actualizado exitosamente");
      return response.data;
    } catch (error) {
      console.error("Error al actualizar empresa:", error);
      toast.error("Error al actualizar empresa");
      throw error;
    }
  },
  /**
   * Obtiene el detalle de una solicitud específica
   * @param {number} companyId - ID de la empresa
   * @returns {Promise} - Promesa con los detalles de la solicitud
   */
  getCompanyRequestDetails: async (companyId) => {
    try {
      const response = await api.get(`/admin/companies/${companyId}/details`);
      return response.data;
    } catch (error) {
      console.error("Error al obtener los detalles de la solicitud:", error);
      toast.error("Error al obtener los detalles");
      throw error;
    }
  },

  /**
   * Obtiene los detalles completos de una empresa para el modal de administración
   * @param {number} companyId - ID de la empresa
   * @returns {Promise} - Promesa con los detalles completos de la empresa
   */
  getCompanyDetails: async (companyId) => {
    try {
      const response = await api.get(`/companies/${companyId}`);
      return response.data;
    } catch (error) {
      console.error("Error al obtener los detalles completos de la empresa:", error);
      toast.error("Error al obtener los detalles de la empresa");
      throw error;
    }
  },

  /**
   * Elimina una empresa (eliminación lógica)
   * @param {number} companyId - ID de la empresa
   * @returns {Promise} - Promesa con la respuesta de la API
   */
  deleteCompany: async (companyId) => {
    // TODO: Implementar funcionalidad de eliminación
    console.log("Eliminar empresa:", companyId);
    return Promise.resolve();
  },

  /**
   * Obtiene todos los formularios de contacto
   * @returns {Promise} - Promesa con la lista de formularios de contacto
   */
  getContactForms: async () => {
    try {
      const response = await api.get("api/contact");
      return response.data;
    } catch (error) {
      console.error("Error al obtener los formularios de contacto:", error);
      toast.error("Error al obtener los formularios de contacto");
      throw error;
    }
  },

  /**
   * Marca un formulario de contacto como leído
   * @param {number} contactId - ID del formulario de contacto
   * @returns {Promise} - Promesa con la respuesta de la API
   */
  markContactFormAsRead: async (contactId) => {
    try {
      const response = await api.put(`/api/contact/${contactId}/mark-read`);
      toast.success("Formulario marcado como leído");
      return response.data;
    } catch (error) {
      console.error("Error al marcar como leído:", error);
      toast.error("Error al marcar como leído");
      throw error;
    }
  },

  /**
   * Responde a un formulario de contacto
   * @param {number} contactId - ID del formulario de contacto
   * @param {string} response - Respuesta del administrador
   * @returns {Promise} - Promesa con la respuesta de la API
   */
  respondToContactForm: async (contactId, response) => {
    try {
      const responseData = await api.put(`/api/contact/${contactId}/response`, { response });
      toast.success("Respuesta enviada exitosamente");
      return responseData.data;
    } catch (error) {
      console.error("Error al responder al formulario:", error);
      toast.error("Error al enviar la respuesta");
      throw error;
    }
  }
};

export default adminService;
