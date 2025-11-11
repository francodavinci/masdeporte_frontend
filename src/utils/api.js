import axios from "axios";
import dayjs from "dayjs";
import { toast } from "react-toastify";

// backend url - configuración para desarrollo y producción
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:8080";

// Log para debugging (remover en producción)
console.log("Backend URL:", BACKEND_URL);

export const api = axios.create({
  baseURL: BACKEND_URL,
});

// Variable para evitar múltiples redirects simultáneos
let isRedirecting = false;

// Función helper para redirigir al login
const redirectToLogin = (message = 'Tu sesión ha expirado. Por favor, inicia sesión nuevamente.') => {
  if (isRedirecting) return;
  isRedirecting = true;
  
  // Limpiar el localStorage directamente
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('userRole');
  localStorage.removeItem('companyId');
  localStorage.removeItem('companyName');
  localStorage.removeItem('companyUrlSlug');
  localStorage.removeItem('category');
  localStorage.removeItem('isActive');
  localStorage.removeItem('email');
  
  // Disparar eventos para actualizar contexto
  window.dispatchEvent(new Event('storage'));
  window.dispatchEvent(new CustomEvent('clearCompanyContext'));
  
  // Mostrar toast con el mensaje…
  toast.error(message);
  
  // Redirigir al login después de un pequeño delay para que se vea el toast
  setTimeout(() => {
    // Si ya estamos en login, no hacer nada
    if (window.location.pathname !== '/login') {
      window.location.href = '/login';
    }
    isRedirecting = false;
  }, 1000);
};

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      // Validación básica del token: debe tener al menos 10 caracteres
      // Un JWT válido tiene formato: header.payload.signature
      // Un token muy corto probablemente está corrupto
      if (token.length < 10) {
        console.warn('Token demasiado corto, posiblemente corrupto. Limpiando...');
        // Limpiar token inválido
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('userRole');
        // No agregar el header de autorización para evitar errores 500
        return config;
      }
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Lista de rutas que no deberían intentar refresh token
    const authRoutes = [
      '/users/auth/login',
      '/users/auth/register',
      '/users/auth/refresh',
      '/users/auth/google'
    ];

    // Función helper para detectar errores relacionados con JWT
    const isJWTError = (error) => {
      const message = error.response?.data?.message?.toLowerCase() || '';
      const errorMsg = error.response?.data?.error?.toLowerCase() || '';
      const trace = error.response?.data?.trace?.toLowerCase() || '';
      
      return (
        message.includes('jwt') ||
        message.includes('token') ||
        message.includes('malformed') ||
        errorMsg.includes('jwt') ||
        trace.includes('jwt') ||
        trace.includes('malformedjwt')
      );
    };

    // Detectar errores JWT expired - NO depende del status code (puede ser 401, 500, etc.)
    // Busca en el mensaje Y en el trace (el trace contiene ExpiredJwtException)
    const errorMessage = error.response?.data?.message?.toLowerCase() || '';
    const trace = error.response?.data?.trace?.toLowerCase() || '';
    
    const isJWTExpired = (
      ((errorMessage.includes('jwt') && errorMessage.includes('expired')) ||
       errorMessage.includes('token expired') ||
       (errorMessage.includes('expired') && errorMessage.includes('milliseconds')) ||
       trace.includes('expiredjwtexception') ||
       trace.includes('jwt expired'))
    );
    
    // Detectar si el token está malformado (no solo expirado)
    const isJWTMalformed = (
      errorMessage.includes('malformed') ||
      trace.includes('malformedjwt') ||
      trace.includes('malformed') ||
      errorMessage.includes('unable to deserialize') ||
      errorMessage.includes('deserialization')
    );

    const isAuthRoute = authRoutes.some(route => originalRequest.url?.includes(route));
    const hasAlreadyRetried = originalRequest._retry;

    // ============================================
    // LÓGICA DE REFRESH TOKEN - JWT EXPIRED
    // ============================================
    // Cuando el access token está expirado (cualquier status code), intentamos refrescarlo:
    // 1. Detectamos JWT expired (en mensaje o trace, cualquier status code)
    // 2. Verificamos que NO esté malformado (ese es otro caso)
    // 3. Verificamos que no sea una ruta de autenticación
    // 4. Verificamos que no hayamos intentado refresh antes (_retry)
    // 5. Obtenemos el refresh token del localStorage
    // 6. Llamamos al endpoint /users/auth/refresh con el refresh token (sin interceptores)
    // 7. Si exitoso: guardamos el nuevo access token y reintentamos el request original
    // 8. Si falla: redirigimos al login
    // ============================================
    
    // IMPORTANTE: Si es JWT expired (pero NO malformado), intentar refresh PRIMERO
    // También intentar refresh si es 403 (Forbidden) - puede ser token expirado con nueva configuración
    if (
      (isJWTExpired || error.response?.status === 403) && 
      !isJWTMalformed &&
      !isAuthRoute &&
      !hasAlreadyRetried
    ) {
      console.log('🔍 Error de autenticación detectado. Intentando refresh...', {
        status: error.response?.status,
        isJWTExpired,
        message: errorMessage,
        isAuthRoute,
        hasAlreadyRetried,
        url: originalRequest.url
      });
      
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        
        if (!refreshToken) {
          console.warn('❌ No hay refresh token disponible');
          redirectToLogin('No hay sesión activa. Por favor, inicia sesión.');
          return new Promise(() => {});
        }

        console.log('📡 Llamando al endpoint de refresh token...');
        const response = await axios.post(`${BACKEND_URL}/users/auth/refresh`, {
          token: refreshToken
        }, {
          headers: {
            'Content-Type': 'application/json'
          }
        });

        console.log('✅ Refresh token exitoso');
        
        if (response.data.statusCode === 200) {
          const { token: newAccessToken, refreshToken: newRefreshToken } = response.data;
          
          localStorage.setItem('accessToken', newAccessToken);
          console.log('💾 Nuevo access token guardado');
          
          if (newRefreshToken) {
            localStorage.setItem('refreshToken', newRefreshToken);
            console.log('💾 Nuevo refresh token guardado');
          }
          
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          window.dispatchEvent(new Event('storage'));
          
          console.log('🔄 Reintentando request original con nuevo token...');
          return api(originalRequest);
        } else {
          redirectToLogin('Tu sesión ha expirado. Por favor, inicia sesión nuevamente.');
          return new Promise(() => {});
        }
      } catch (refreshError) {
        console.error('❌ Error al refrescar token:', refreshError.response?.data || refreshError.message);
        
        const errorMsg = refreshError.response?.data?.message || 
                        refreshError.message ||
                        'Tu sesión ha expirado. Por favor, inicia sesión nuevamente.';
        
        redirectToLogin(errorMsg);
        return new Promise(() => {});
      }
    }

    // Manejar errores relacionados con JWT malformado/inválido
    // Estos errores ocurren cuando el token está corrupto o mal formado
    // Si el token está malformado, NO intentar refresh - redirigir directamente
    if (
      (error.response?.status === 500 || error.response?.status === 401 || error.response?.status === 403) && 
      isJWTError(error) &&
      isJWTMalformed &&
      !authRoutes.some(route => originalRequest.url?.includes(route)) &&
      !hasAlreadyRetried // Asegurar que no intentemos refresh si ya lo intentamos
    ) {
      // Si el token está malformado, no intentar refresh - redirigir directamente
      redirectToLogin('El token de sesión está corrupto. Por favor, inicia sesión nuevamente.');
      return new Promise(() => {});
    }

    // También manejar el caso de error 401 o 403 tradicional (sin mensaje JWT específico)
    // Esta es una red de seguridad por si la primera condición no capturó el caso
    if (
      (error.response?.status === 401 || error.response?.status === 403) && 
      !isAuthRoute && 
      !hasAlreadyRetried &&
      !isJWTExpired // Si ya detectamos JWT expired arriba, no entrar aquí
    ) {
      console.log('🔍 Condiciones para refresh:', {
        status: error.response?.status,
        isAuthRoute,
        hasAlreadyRetried,
        url: originalRequest.url
      });
      console.log('🔄 Access token expirado detectado. Intentando refrescar token...');
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        
        // Si no hay refresh token, redirigir directamente
        if (!refreshToken) {
          console.warn('❌ No hay refresh token disponible');
          redirectToLogin('No hay sesión activa. Por favor, inicia sesión.');
          return new Promise(() => {});
        }

        // Intentar refrescar el token
        // IMPORTANTE: Usar axios directamente sin interceptores para evitar loops infinitos
        // El backend espera el refresh token en el campo "token" del UserRequest
        console.log('📡 Llamando al endpoint de refresh token...');
        const response = await axios.post(`${BACKEND_URL}/users/auth/refresh`, {
          token: refreshToken
        }, {
          headers: {
            'Content-Type': 'application/json'
          }
        });

        console.log('✅ Refresh token exitoso');
        
        if (response.data.statusCode === 200) {
          const { token: newAccessToken, refreshToken: newRefreshToken } = response.data;
          
          // Actualizar el access token
          localStorage.setItem('accessToken', newAccessToken);
          console.log('💾 Nuevo access token guardado');
          
          // Si el backend devuelve un nuevo refresh token, tomarlo. Si no, mantener el actual
          if (newRefreshToken) {
            localStorage.setItem('refreshToken', newRefreshToken);
            console.log('💾 Nuevo refresh token guardado');
          }
          
          // Actualizar el header del request original con el nuevo token
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          
          // Disparar evento storage para actualizar contexto
          window.dispatchEvent(new Event('storage'));
          
          console.log('🔄 Reintentando request original con nuevo token...');
          // Reintentar el request original con el nuevo token
          return api(originalRequest);
        } else {
          // Si el refresh no fue exitoso, redirigir al login
          redirectToLogin('Tu sesión ha expirado. Por favor, inicia sesión nuevamente.');
          // Retornar una promesa que nunca resuelve para evitar que el componente reciba el error
          return new Promise(() => {});
        }
      } catch (refreshError) {
        // Error al refrescar el token (expired, invalid, etc.)
        console.error('❌ Error al refrescar token:', refreshError.response?.data || refreshError.message);
        
        const errorMessage = refreshError.response?.data?.message || 
                           refreshError.message ||
                           'Tu sesión ha expirado. Por favor, inicia sesión nuevamente.';
        
        redirectToLogin(errorMessage);
        // Retornar una promesa que nunca resuelve para evitar que el componente reciba el error
        return new Promise(() => {});
      }
    }

    // Si es 401 o 403 pero no entró al bloque de refresh, registrar por qué
    if (error.response?.status === 401 || error.response?.status === 403) {
      if (!hasAlreadyRetried && !isAuthRoute) {
        console.warn(`⚠️ Error ${error.response?.status} pero no se intentó refresh:`, {
          isAuthRoute,
          hasAlreadyRetried,
          isJWTExpired,
          isJWTMalformed,
          url: originalRequest.url,
          message: error.response?.data?.message
        });
      }
    }

    // Si es un error 401 de login, mostrar el mensaje de error específico
    if (error.response?.status === 401 && originalRequest.url?.includes('/users/auth/login')) {
      return Promise.reject({
        ...error,
        response: {
          ...error.response,
          data: {
            ...error.response.data,
            message: error.response.data.message || 'Credenciales incorrectas'
          }
        }
      });
    }

    // Manejar errores JWT expired explícitamente (solo si YA intentamos refresh y falló)
    // Este bloque solo se ejecuta si el bloque anterior (refresh token) no se ejecutó
    // porque ya se intentó refresh anteriormente (_retry = true)
    if (
      error.response?.status === 401 && 
      originalRequest._retry && // IMPORTANTE: Solo si ya intentamos refresh
      (error.response?.data?.message?.toLowerCase().includes('jwt') ||
       error.response?.data?.message?.toLowerCase().includes('expired') ||
       error.response?.data?.message?.toLowerCase().includes('token'))
    ) {
      // Si ya intentamos refresh y aún así falla, o si es una ruta de auth, redirigir
      if (authRoutes.some(route => originalRequest.url?.includes(route))) {
        redirectToLogin('Tu token ha expirado. Por favor, inicia sesión nuevamente.');
        return new Promise(() => {});
      }
      // Si no es ruta de auth, el catch del refresh ya manejó la redirección
    }
    
    // Manejo de errores específicos para la creación de empresas
    if (error.response?.status === 400 && originalRequest.url?.includes('/companies')) {
      toast.error(error.response.data.message || "Error en los datos enviados");
    } else if (error.response?.status === 403 && originalRequest.url?.includes('/companies')) {
      toast.error("No tienes permisos para crear una empresa");
    }

    return Promise.reject(error);
  }
);

export const checkAuth = () => {
  const token = localStorage.getItem('accessToken');
  const refreshToken = localStorage.getItem('refreshToken');
  const role = localStorage.getItem('userRole');
  
  return !!(token && refreshToken && role);
};

// Función de login
export const login = async (email, password) => {
  try {
    const response = await api.post('/users/auth/login', { email, password });
    const data = response.data;

    if (data.statusCode === 200) {
      // Guardamos en localStorage
      localStorage.setItem('accessToken', data.token);
      localStorage.setItem('refreshToken', data.refreshToken);
      localStorage.setItem('userRole', data.role);
      
      // Disparamos el evento storage manualmente
      window.dispatchEvent(new Event('storage'));
    }

    return data;
  } catch (error) {
    throw error;
  }
};

// Función de logout
export const handleLogout = () => {
  // Limpiamos localStorage
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('userRole');
  localStorage.removeItem('companyId');
  localStorage.removeItem('companyName');
  localStorage.removeItem('companyUrlSlug');
  localStorage.removeItem('category');
  localStorage.removeItem('isActive');
  localStorage.removeItem('email');
  
  // Disparamos el evento storage manualmente para actualizar el estado
  window.dispatchEvent(new Event('storage'));
  
  // Disparamos un evento personalizado para limpiar el contexto de empresa
  window.dispatchEvent(new CustomEvent('clearCompanyContext'));
  
  toast.success("¡Hasta pronto! Has cerrado sesión correctamente");
};

export const getAllCompanies = async () => {
  try {
    const response = await api.get("/companies/all", {
      timeout: 10 * 1000,
    });

    if (response.status === 400 || response.status === 500) {
      throw response.data;
    }
    console.log("RESPONSE: ", response)
    return response.data;
  } catch (error) {
    toast.error("Something went wrong");
    throw error;
  }
};

// Verificar existencia de URL Slug de empresa
export const checkCompanySlugExists = async (urlSlug) => {
  if (!urlSlug) return { exists: false };
  try {
    const response = await api.get(`/companies/exists/${encodeURIComponent(urlSlug)}`);
    const data = response.data;
    // Soporta respuestas booleanas o con propiedad 'exists'
    if (data && typeof data.success === 'boolean') return { exists: data.success };
    return { exists: data.success };
  } catch (error) {
    // No bloquear el flujo por error de red, solo informar
    toast.error("No se pudo verificar la disponibilidad de la URL");
    throw error;
  }
};

export const getProperty = async (id) => {
  try {
    const response = await api.get(`/residency/${id}`, {
      timeout: 10 * 1000,
    });

    if (response.status === 400 || response.status === 500) {
      throw response.data;
    }
    return response.data;
  } catch (error) {
    toast.error("Something went wrong");
    throw error;
  }
};

export const createUser = async (email, token) => {
  try {
    await api.post(
      `/user/register`,
      { email },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
  } catch (error) {
    toast.error("Something went wrong, Please try again");
    throw error;
  }
};

export const bookVisit = async (date, propertyId, email, token) => {
  try {
    await api.post(
      `/user/bookVisit/${propertyId}`,
      {
        email,
        id: propertyId,
        date: dayjs(date).format("DD/MM/YYYY"),
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
  } catch (error) {
    toast.error("Something went wrong, Please try again");
    throw error;
  }
};

export const removeBooking = async (id, email, token) => {
  try {
    await api.post(
      `/user/removeBooking/${id}`,
      {
        email,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
  } catch (error) {
    toast.error("Something went wrong, Please try again");

    throw error;
  }
};

export const toFav = async (id, email, token) => {
  try {
    await api.post(
      `/user/toFav/${id}`,
      {
        email,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
  } catch (e) {
    throw e;
  }
};


export const getAllFav = async (email, token) => {
  if(!token) return 
  try{

    const res = await api.post(
      `/user/allFav`,
      {
        email,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
      
    return res.data["favResidenciesID"]

  }catch(e)
  {
    toast.error("Something went wrong while fetching favs");
    throw e
  }
} 


export const getAllBookings = async (email, token) => {
  
  if(!token) return 
  try {
    const res = await api.post(
      `/user/allBookings`,
      {
        email,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return res.data["bookedVisits"];

    
  } catch (error) {
    toast.error("Something went wrong while fetching bookings");
    throw error
  }
}


export const createResidency = async (data, token) => {
  console.log(data)
  try{
    const res = await api.post(
      `/residency/create`,
      {
        data
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    )
  }catch(error)
  {
    throw error
  }
}

export const register = async (name, email, password) => {
  try {
    const response = await api.post("users/auth/register", {
      name,
      role: "USER", // Por ahora fijo
      email,
      password,
    });
    if (response.status === 400 || response.status === 500) {
      throw response.data;
    }
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const loginWithGoogle = async (credential) => {
  try {
    const response = await api.post('/users/auth/google', { credential });
    const data = response.data;

    if (data.statusCode === 200) {
      // Guardamos en localStorage igual que en el login normal
      localStorage.setItem('accessToken', data.token);
      localStorage.setItem('refreshToken', data.refreshToken);
      localStorage.setItem('userRole', data.role);
      
      // Disparamos el evento storage manualmente
      window.dispatchEvent(new Event('storage'));
    }

    return data;
  } catch (error) {
    throw error;
  }
};

export const getCompanyByName = async (companyName) => {
  // En un entorno real, esto sería una llamada a la API
  // Por ahora, devolvemos datos de ejemplo
  return {
    id: 1,
    name: companyName,
    category: "Peluquería",
    address: "Av. Corrientes 1234, Buenos Aires",
    phone: "+54 11 1234-5678",
    description: "Somos un salón de belleza con más de 10 años de experiencia, ofreciendo servicios de alta calidad para todos nuestros clientes.",
    latitude: -34.603722,
    longitude: -58.381592,
    logoUrl: "https://via.placeholder.com/150x150?text=Logo",
    minAdvanceDays: 1,
    maxAdvanceDays: 30,
    hasTimeBetweenTurns: true,
    minutesBetweenTurns: 15,
    cancellationHours: 24,
    businessHours: [
      { day: 1, openTime: "09:00", closeTime: "18:00", workingDay: true },
      { day: 2, openTime: "09:00", closeTime: "18:00", workingDay: true },
      { day: 3, openTime: "09:00", closeTime: "18:00", workingDay: true },
      { day: 4, openTime: "09:00", closeTime: "18:00", workingDay: true },
      { day: 5, openTime: "09:00", closeTime: "18:00", workingDay: true },
      { day: 6, openTime: "10:00", closeTime: "14:00", workingDay: true },
      { day: 7, openTime: "00:00", closeTime: "00:00", workingDay: false }
    ],
    services: [
      {
        id: 1,
        name: "Corte de cabello",
        description: "Corte de cabello profesional para damas y caballeros",
        durationMinutes: 30,
        price: 1500
      },
      {
        id: 2,
        name: "Tintura",
        description: "Coloración completa con productos de primera calidad",
        durationMinutes: 120,
        price: 4500
      },
      {
        id: 3,
        name: "Peinado",
        description: "Peinado para eventos especiales",
        durationMinutes: 60,
        price: 2500
      }
    ],
    gallery: [
      { url: "https://picsum.photos/800/400?random=1", description: "Nuestro salón" },
      { url: "https://picsum.photos/800/400?random=2", description: "Área de corte" },
      { url: "https://picsum.photos/800/400?random=3", description: "Área de color" },
      { url: "https://picsum.photos/800/400?random=4", description: "Recepción" },
      { url: "https://picsum.photos/800/400?random=5", description: "Productos" }
    ],
    reviews: [
      { userName: "María García", date: "2023-10-15", rating: 5, comment: "Excelente servicio, muy profesionales y puntuales." },
      { userName: "Juan Pérez", date: "2023-09-22", rating: 4, comment: "Muy buena atención, recomendable." },
      { userName: "Laura Rodríguez", date: "2023-08-30", rating: 5, comment: "La mejor experiencia, volveré pronto." },
      { userName: "Carlos Sánchez", date: "2023-07-18", rating: 4, comment: "Buen servicio, precios razonables." }
    ]
  };
};

export const getAvailableSlots = async (serviceId, date) => {
  // En un entorno real, esto sería una llamada a la API
  // Por ahora, devolvemos datos de ejemplo
  
  // Simulamos algunos horarios disponibles
  const slots = [];
  const startHour = 9;
  const endHour = 18;
  
  for (let hour = startHour; hour < endHour; hour++) {
    // Agregamos slots cada 30 minutos
    slots.push(`${hour.toString().padStart(2, '0')}:00`);
    slots.push(`${hour.toString().padStart(2, '0')}:30`);
  }
  
  // Simulamos que algunos horarios ya están ocupados
  const unavailableSlots = [
    "10:00", "11:30", "14:00", "15:30", "16:30"
  ];
  
  return slots.filter(slot => !unavailableSlots.includes(slot));
};

export const createAppointment = async (appointmentData) => {
  // En un entorno real, esto sería una llamada a la API
  console.log("Creando turno:", appointmentData);
  
  // Simulamos una respuesta exitosa
  return {
    success: true,
    message: "Turno creado exitosamente",
    data: {
      id: Math.floor(Math.random() * 1000),
      ...appointmentData,
      status: "PENDING"
    }
  };
};

export default api;