import { api } from "../utils/api";
import { toast } from "react-toastify";
import { imagesService } from "./imagesService";
/**
 * Servicio para gestionar operaciones relacionadas con proveedores de servicios
 */
export const providerService = {

  /**
   * Crea una nueva empresa/negocio
   * @param {Object} companyData - Datos de la empresa a crear
   * @returns {Promise} - Promesa con la respuesta de la API
   */
  createCompany: async (companyData) => {
    try {
      // Transformar los datos del formulario al formato esperado por la API
      const companyRegistrationDto = transformCompanyData(companyData);

      console.log("Datos enviados a la API:", companyRegistrationDto);

      // Extraer el archivo de logo para enviarlo por separado después
      const logoFile = companyData.logoFile;

      // Primero creamos la compañía enviando solo el DTO
      const response = await api.post("/companies", companyRegistrationDto);

      console.log("Respuesta de creación de compañía:", response);

      // Verificar que la respuesta tenga un ID de compañía
      const companyId = response.data?.id || response.data?.data?.id;

      if (response.status === 200 || response.status === 201) {
        // Si la compañía se creó correctamente y tenemos un logo, lo subimos
        if (logoFile && companyId) {
          try {
            console.log(`Subiendo logo para compañía ID: ${companyId}`);
            const logoResponse = await imagesService.uploadCompanyLogo(companyId, logoFile);
            console.log("Logo subido exitosamente:", logoResponse);
          } catch (logoError) {
            console.error("Error al subir el logo:", logoError);
            toast.warning("La empresa se creó correctamente, pero hubo un problema al subir el logo");
          }
        } else if (logoFile) {
          console.warn("No se pudo obtener el ID de la compañía para subir el logo");
          toast.warning("La empresa se creó pero no se pudo subir el logo");
        }

        return response.data;
      }

      throw new Error("Error al crear la empresa");
    } catch (error) {
      console.error("Error en createCompany:", error);
      toast.error(error.response?.data?.message || "Error al crear la empresa");
      throw error;
    }
  },

  createService: async (serviceData) => {
    try {
      const response = await api.post("/services", serviceData);
      return response.data;
    } catch (error) {
      console.error("Error en createService:", error);
      throw error;
    }
  },

  /**
   * Obtiene todas las empresas
   * @returns {Promise} - Promesa con la lista de empresas
   */
  getAllCompanies: async () => {
    try {
      const response = await api.get("/companies/all");
      return response.data;
    } catch (error) {
      console.error("Error en getAllCompanies:", error);
      toast.error("Error al obtener las empresas");
      throw error;
    }
  },

  /**
 * Obtiene los servicios de una empresa
 * @param {number} companyId - ID de la empresa
 * @returns {Promise} - Promesa con la lista de servicios
 */
  getCompanyServices: async () => {
    try {
      const response = await api.get(`/companies/services`);
      console.log(response.data);
      return response.data;
    } catch (error) {
      console.error(`Error al obtener los servicios de la empresa`, error);
      throw error;
    }
  },

  /**
   * Crea un nuevo servicio
   * @param {Object} serviceData - Datos del servicio a crear
   * @returns {Promise} - Promesa con la respuesta de la API
   */
  createService: async (serviceData) => {
    try {

      // Crear el servicio
      const response = await api.post(`/companies/services`, serviceData);

      return response.data;
    } catch (error) {
      console.error("Error al crear el servicio:", error);
      throw error;
    }
  },

  /**
   * Actualiza un servicio existente
   * @param {number} serviceId - ID del servicio
   * @param {Object} serviceData - Nuevos datos del servicio
   * @returns {Promise} - Promesa con la respuesta de la API
   */
  updateService: async (serviceId, serviceData) => {
    try {
      // Eliminar el archivo de imagen y el ID del objeto de datos
      const { id: __, ...serviceDto } = serviceData;

      // Actualizar el servicio
      const response = await api.put(`/companies/services/${serviceId}`, serviceDto);

      return response.data;
    } catch (error) {
      console.error(`Error al actualizar el servicio con ID ${serviceId}:`, error);
      throw error;
    }
  },

  /**
   * Elimina un servicio
   * @param {number} serviceId - ID del servicio
   * @returns {Promise} - Promesa con la respuesta de la API
   */
  deleteService: async (serviceId) => {
    try {
      console.log(`Eliminando servicio con ID ${serviceId}`);
      const response = await api.delete(`/companies/services/${serviceId}`);
      return response.data;
    } catch (error) {
      console.error(`Error al eliminar el servicio con ID ${serviceId}:`, error);
      throw error;
    }
  },

  /**
   * Obtiene una empresa por su slug (público)
   * @param {string} urlSlug - Slug de la empresa
   * @returns {Promise} - Promesa con los datos de la empresa
   */
  getCompanyBySlug: async (urlSlug) => {
    try {
      const response = await api.get(`/companies/public/${urlSlug}`);
      console.log("Empresa obtenida por slug:", response.data);
      return response.data;
    } catch (error) {
      console.error("Error al obtener empresa por slug:", error);
      toast.error("Error al cargar la información de la empresa");
      throw error;
    }
  },

  /**
   * Obtiene la disponibilidad de horarios para un servicio en una fecha específica
   * @param {number} serviceId - ID del servicio
   * @param {string} date - Fecha en formato YYYY-MM-DD
   * @returns {Promise} - Promesa con los horarios disponibles
   */
  getAvailability: async (serviceId, date) => {
    try {
      console.log(`🕐 Obteniendo disponibilidad para servicio ${serviceId} en fecha ${date}`);
      
      const response = await api.get(
        `/appointments/availability?serviceId=${serviceId}&date=${date}`
      );
      
      console.log("Respuesta de disponibilidad:", response.data);
      
      if (response.data.success) {
        // Formatear los horarios de HH:mm:ss a HH:mm si es necesario
        const availableSlots = response.data.data.availableSlots.map(slot => {
          // Si el slot viene en formato HH:mm:ss, convertir a HH:mm
          return slot.length > 5 ? slot.substring(0, 5) : slot;
        });
        
        return {
          success: true,
          data: {
            availableSlots: availableSlots,
            serviceId: serviceId,
            date: date
          }
        };
      } else {
        return {
          success: false,
          message: response.data.message || "No hay horarios disponibles",
          data: { availableSlots: [] }
        };
      }
      
    } catch (error) {
      console.error("Error al obtener disponibilidad:", error);
      
      // Manejar diferentes tipos de errores
      if (error.response?.status === 404) {
        return {
          success: false,
          message: "Servicio no encontrado o no disponible",
          data: { availableSlots: [] }
        };
      } else if (error.response?.status === 400) {
        return {
          success: false,
          message: "Fecha o servicio inválido",
          data: { availableSlots: [] }
        };
      } else {
        return {
          success: false,
          message: "Error al cargar horarios disponibles",
          data: { availableSlots: [] }
        };
      }
    }
  },

  /**
   * Crea una nueva cita/turno
   * @param {Object} appointmentData - Datos de la cita
   * @returns {Promise} - Promesa con la respuesta de la API
   */
  createAppointment: async (appointmentData) => {
    try {
      console.log("🗓️ Creando cita con datos:", appointmentData);
      
      const response = await api.post("/appointments", appointmentData);
      
      console.log("✅ Cita creada exitosamente:", response.data);
      
      return {
        success: true,
        data: response.data,
        message: "Cita reservada exitosamente"
      };
      
    } catch (error) {
      console.error("❌ Error al crear la cita:", error);
      
      let errorMessage = "Error al reservar el turno";
      
      if (error.response?.status === 400) {
        errorMessage = error.response.data?.message || "Datos de la cita inválidos";
      } else if (error.response?.status === 401) {
        errorMessage = "Debes iniciar sesión para reservar un turno";
      } else if (error.response?.status === 409) {
        errorMessage = "El horario seleccionado ya no está disponible";
      } else if (error.response?.status >= 500) {
        errorMessage = "Error interno del servidor. Intenta de nuevo más tarde";
      }
      
      return {
        success: false,
        message: errorMessage,
        data: null
      };
    }
  },
    /**
   * Busca empresas por nombre o ubicación
   * @param {string} query - Término de búsqueda (nombre)
   * @param {string} location - Ubicación para buscar
   * @returns {Promise} - Promesa con la lista de empresas encontradas
   */
    searchCompanies: async (query = null, location = null) => {
      try {
        const params = new URLSearchParams();
        if (query) params.append('query', query);
        if (location) params.append('location', location);
  
        const response = await api.get(`/companies/search?${params.toString()}`);
        console.log("Búsqueda de empresas:", response.data);
        return response.data;
      } catch (error) {
        console.error("Error en searchCompanies:", error);
        toast.error("Error al buscar empresas");
        throw error;
      }
    },
  /**
   * Obtiene una empresa por su slug junto con la disponibilidad de horarios
   * @param {string} urlSlug - Slug de la empresa
   * @param {string} serviceId - ID del servicio (opcional)
   * @param {string} date - Fecha en formato YYYY-MM-DD (opcional)
   * @returns {Promise} - Promesa con los datos de la empresa y disponibilidad
   */
  getCompanyWithAvailability: async (urlSlug, serviceId = null, date = null) => {
    try {
      // Obtener información de la empresa
      const companyResponse = await api.get(`/companies/public/${urlSlug}`);
      console.log("Empresa obtenida por slug:", companyResponse.data);
      
      let availabilityData = null;
      
      // Si se proporcionan serviceId y fecha, obtener disponibilidad
      if (serviceId && date) {
        const availabilityResponse = await providerService.getAvailability(serviceId, date);
        availabilityData = availabilityResponse.data;
      }
      
      // Retornar datos combinados
      return {
        ...companyResponse.data,
        availability: availabilityData
      };
      
    } catch (error) {
      console.error("Error al obtener empresa con disponibilidad:", error);
      toast.error("Error al cargar la información de la empresa");
      throw error;
    }
  },

  /**
   * Obtiene la compañía del usuario autenticado
   * @param {string} userEmail - Email del usuario autenticado
   * @returns {Promise} - Promesa con los datos de la compañía
   */
  getMyCompany: async (userEmail) => {
    try {
      const response = await api.post(`/companies/my-company`, { userEmail });
      console.log("Compañía del usuario obtenida:", response.data);
      return response.data;
    } catch (error) {
      console.error("Error al obtener la compañía del usuario:", error);
      if (error.response?.status === 404) {
        return {
          success: false,
          message: "No se encontró una compañía para este usuario",
          data: null
        };
      }
      throw error;
    }
  },

  /**
   * Actualiza una empresa existente
   * @param {number} companyId - ID de la empresa a actualizar
   * @param {Object} companyData - Datos actualizados de la empresa
   * @returns {Promise} - Promesa con la respuesta de la API
   */
  updateCompany: async (companyId, companyData) => {
    try {
      // Transformar los datos del formulario al formato esperado por la API
      const companyUpdateDto = transformCompanyData(companyData);
      
      // Agregar el ID de la compañía al DTO
      companyUpdateDto.id = companyId;

      console.log("Datos enviados para actualizar:", companyUpdateDto);

      // Extraer el archivo de logo para enviarlo por separado después
      const logoFile = companyData.logoFile;

      // Actualizar la compañía enviando solo el DTO
      const response = await api.patch(`/companies/update`, companyUpdateDto);

      console.log("Respuesta de actualización de compañía:", response);

      if (response.status === 200 || response.status === 201) {
        // Si la compañía se actualizó correctamente y tenemos un logo, lo subimos
        if (logoFile && companyId) {
          try {
            console.log(`Subiendo nuevo logo para compañía ID: ${companyId}`);
            const logoResponse = await imagesService.uploadCompanyLogo(companyId, logoFile);
            console.log("Logo actualizado exitosamente:", logoResponse);
          } catch (logoError) {
            console.error("Error al subir el logo:", logoError);
            toast.warning("La empresa se actualizó correctamente, pero hubo un problema al subir el logo");
          }
        }

        return response.data;
      }

      throw new Error("Error al actualizar la empresa");
    } catch (error) {
      console.error("Error en updateCompany:", error);
      toast.error(error.response?.data?.message || "Error al actualizar la empresa");
      throw error;
    }
  },
  updateCompanyStatus: async (companyId, status) => {
    try {
      const response = await api.put(`/companies/owner/${companyId}/status`, {
        status
      });
      return response.data;
    } catch (error) {
      console.error("Error al actualizar empresa:", error);
      toast.error("Error al actualizar empresa");
      throw error;
    }
  },
};

/**
 * Transforma los datos del formulario al formato esperado por la API
 * @param {Object} formData - Datos del formulario
 * @returns {Object} - Datos transformados para la API
 */
function transformCompanyData(formData) {
  // Procesamos los horarios
  let businessHours = [];

  // Obtenemos los días de trabajo seleccionados
  const workingDays = Object.entries(formData.workingDays)
    .filter(([_, isWorking]) => isWorking)
    .map(([day]) => day.toUpperCase());

  if (formData.sameHoursForAllDays) {
    // Si usa el mismo horario para todos los días
    workingDays.forEach(day => {
      businessHours.push({
        day,
        openTime: formData.hours.same.open,
        closeTime: formData.hours.same.close
      });
    });
  } else {
    // Si usa horarios diferentes por día
    workingDays.forEach(day => {
      const dayLower = day.toLowerCase();
      businessHours.push({
        day,
        openTime: formData.hours[dayLower].open,
        closeTime: formData.hours[dayLower].close
      });
    });
  }
  console.log(formData.urlSlug);
  // Construimos el objeto final según el DTO esperado por el backend
  return {
    category: formData.category,
    companyName: formData.businessName,
    phone: formData.phone,
    address: formData.address,
    latitude: formData.latitude,
    longitude: formData.longitude,
    minAdvanceDays: formData.minAdvanceDays,
    maxAdvanceDays: formData.maxAdvanceDays,
    hasTimeBetweenTurns: formData.hasTimeBetweenTurns === "yes",
    minutesBetweenTurns: formData.hasTimeBetweenTurns === "yes" ? formData.minutesBetweenTurns : 0,
    cancellationHours: formData.cancellationHours,
    businessHours: businessHours,
    urlSlug: formData.urlSlug,
  };
}

export default providerService;
