import { api } from '../utils/api';

export const googleCalendarService = {
  /**
   * Obtiene la URL de autorización de Google Calendar
   * @param {number} companyId - ID de la empresa
   * @returns {Promise} - Promesa con la URL de autorización
   */
  getAuthUrl: async (companyId) => {
    try {
      const response = await api.get(`/api/google-calendar/auth-url/${companyId}`);
      return response.data;
    } catch (error) {
      console.error('Error obteniendo URL de autorización:', error);
      throw error;
    }
  },

  /**
   * Verifica si Google Calendar está configurado para la empresa
   * @param {number} companyId - ID de la empresa
   * @returns {Promise} - Promesa con el estado de configuración
   */
  getStatus: async (companyId) => {
    try {
      const response = await api.get(`/api/google-calendar/status/${companyId}`);
      return response.data;
    } catch (error) {
      console.error('Error verificando estado:', error);
      throw error;
    }
  },

  /**
   * Abre la ventana de autorización de Google Calendar
   * @param {number} companyId - ID de la empresa
   * @returns {Promise} - Promesa que se resuelve cuando se completa la autorización
   */
  authorize: async (companyId) => {
    try {
      const { authUrl } = await googleCalendarService.getAuthUrl(companyId);
      
      return new Promise((resolve, reject) => {
        // Abrir ventana de autorización
        const authWindow = window.open(
          authUrl,
          'google-calendar-auth',
          'width=500,height=600,scrollbars=yes,resizable=yes,top=100,left=100'
        );

        if (!authWindow) {
          reject(new Error('No se pudo abrir la ventana de autorización. Verifica que los popups estén habilitados.'));
          return;
        }

        // Verificar si la ventana se cerró (usuario completó o canceló)
        const checkClosed = setInterval(() => {
          try {
            if (authWindow.closed) {
              clearInterval(checkClosed);
              // Verificar si se configuró correctamente
              setTimeout(async () => {
                try {
                  const status = await googleCalendarService.getStatus(companyId);
                  if (status.configured) {
                    resolve({ success: true, message: 'Google Calendar configurado exitosamente' });
                  } else {
                    reject(new Error('La autorización fue cancelada o falló'));
                  }
                } catch (error) {
                  reject(error);
                }
              }, 1000);
            }
          } catch (error) {
            clearInterval(checkClosed);
            reject(error);
          }
        }, 1000);

        // Timeout después de 5 minutos
        setTimeout(() => {
          if (!authWindow.closed) {
            authWindow.close();
          }
          clearInterval(checkClosed);
          reject(new Error('Tiempo de autorización agotado'));
        }, 300000); // 5 minutos
      });
    } catch (error) {
      console.error('Error en autorización de Google Calendar:', error);
      throw error;
    }
  }
};

export default googleCalendarService;
