import api from "../utils/api";

export const imagesService = {
  /**
* Sube el logo de una empresa
* @param {number} companyId - ID de la empresa
* @param {File} logoFile - Archivo de imagen del logo
* @returns {Promise} - Promesa con la respuesta de la API
*/
  uploadCompanyLogo: async (companyId, logoFile) => {
    try {
      const formData = new FormData();
      formData.append('logo', logoFile);

      console.log(`Enviando logo a: /api/images/companies/${companyId}/logo`);
      console.log("FormData:", formData);

      // Asegurarnos de que el Content-Type sea undefined para que el navegador establezca el boundary correcto
      const response = await api.post(`/api/images/companies/${companyId}/logo`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      console.log("Respuesta del servidor:", response.data);
      return response.data;
    } catch (error) {
      console.error("Error al subir el logo:", error);
      console.error("Detalles del error:", error.response?.data);
      throw error;
    }
  },
}