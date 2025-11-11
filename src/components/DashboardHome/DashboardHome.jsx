import React, { useState, useEffect, useRef } from "react";
import { useCompanyContext } from "../../context/CompanyContext";
import { appointmentService } from "../../services/appointmentService";
import { toast } from "react-toastify";
import "./DashboardHome.css";

const DashboardHome = () => {
  const { companyDetails } = useCompanyContext();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    appointmentsToday: 0,
    appointmentsWeek: 0,
    totalServices: 0,
    completedAppointments: 0
  });

  // Ref para evitar llamadas duplicadas a loadAppointments
  const hasLoadedAppointments = useRef(false);

  // Estado de la cuenta de Mercado Pago (esto vendría de tu API)
  const [mercadopagoStatus, setMercadopagoStatus] = useState({
    isConnected: false,
    accountStatus: "pending", // pending, verified, rejected
    lastSync: null
  });

  // Cargar los turnos cuando se obtenga la compañía
  useEffect(() => {
    if (companyDetails && companyDetails.companyId && !hasLoadedAppointments.current) {
      // Solo cargar si no se han cargado los turnos antes
      hasLoadedAppointments.current = true;
      loadAppointments();
    } else if (!companyDetails || !companyDetails.companyId) {
      // Si no hay compañía y no está cargando, mostrar error
      setLoading(false);
      setError("No se encontró una compañía para este usuario");
    }
  }, [companyDetails]); // Solo depender de companyDetails

  const loadAppointments = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await appointmentService.getCompanyAppointments();
      
      if (response.success) {
        setAppointments(response.data || []);
        calculateStats(response.data || []);
        toast.success("Datos del dashboard cargados correctamente");
      } else {
        setError(response.message || "Error al cargar los turnos");
        toast.error(response.message || "Error al cargar los turnos");
      }
    } catch (err) {
      setError("Error al cargar los turnos");
      toast.error("Error al cargar los turnos");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Calcular estadísticas basadas en los datos reales
  const calculateStats = (appointmentsData) => {
    const today = new Date();
    const todayString = today.toISOString().split('T')[0];
    
    // Obtener fecha de hace 7 días
    const weekAgo = new Date();
    weekAgo.setDate(today.getDate() - 7);
    const weekAgoString = weekAgo.toISOString().split('T')[0];

    const appointmentsToday = appointmentsData.filter(app => {
      const appointmentDate = new Date(app.startTime || app.date);
      const appointmentDateString = appointmentDate.toISOString().split('T')[0];
      return appointmentDateString === todayString;
    }).length;

    const appointmentsWeek = appointmentsData.filter(app => {
      const appointmentDate = new Date(app.startTime || app.date);
      const appointmentDateString = appointmentDate.toISOString().split('T')[0];
      return appointmentDateString >= weekAgoString && appointmentDateString <= todayString;
    }).length;

    const completedAppointments = appointmentsData.filter(app => 
      app.status === "COMPLETED"
    ).length;

    // Obtener el número total de servicios únicos de los turnos
    const uniqueServices = new Set();
    appointmentsData.forEach(app => {
      if (app.serviceName) {
        uniqueServices.add(app.serviceName);
      }
    });
    const totalServices = uniqueServices.size;

    setStats({
      appointmentsToday,
      appointmentsWeek,
      totalServices,
      completedAppointments
    });
  };

  // Obtener próximos turnos (hoy y próximos días)
  const getUpcomingAppointments = () => {
    const today = new Date();
    const todayString = today.toISOString().split('T')[0];
    
    return appointments
      .filter(app => {
        const appointmentDate = new Date(app.startTime || app.date);
        const appointmentDateString = appointmentDate.toISOString().split('T')[0];
        return appointmentDateString >= todayString && app.status !== "CANCELLED";
      })
      .sort((a, b) => new Date(a.startTime || a.date) - new Date(b.startTime || b.date))
      .slice(0, 3); // Solo mostrar los próximos 3 turnos
  };

  // Obtener actividad reciente (últimos 3 turnos modificados)
  const getRecentActivity = () => {
    return appointments
      .sort((a, b) => new Date(b.updatedAt || b.createdAt || b.date) - new Date(a.updatedAt || a.createdAt || a.date))
      .slice(0, 3);
  };

  const handleConnectMercadoPago = () => {
    // Aquí irá la lógica para conectar con Mercado Pago
    console.log("Conectando con Mercado Pago...");
  };

  // Ya no necesitamos verificar companyLoading porque usamos el contexto

  // Ya no necesitamos verificar companyError porque usamos el contexto

  // Renderizar estado de carga de los turnos
  if (loading) {
    return (
      <div className="dashboard-home">
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Cargando datos del dashboard...</p>
        </div>
      </div>
    );
  }

  // Renderizar estado de error de los turnos
  if (error) {
    return (
      <div className="dashboard-home">
        <div className="error-state">
          <h3>Error al cargar los turnos</h3>
          <p>{error}</p>
          <button 
            className="retry-button"
            onClick={loadAppointments}
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  const upcomingAppointments = getUpcomingAppointments();
  const recentActivity = getRecentActivity();

  return (
    <div className="dashboard-home">
      <h2>Bienvenido a tu Dashboard</h2>
      
      {companyDetails && companyDetails.companyName && (
        <div className="company-info-card">
          <h3>{companyDetails.companyName}</h3>
          <p>Gestionando tu negocio desde el dashboard</p>
          {companyDetails.category && (
            <span className="company-category">{companyDetails.category}</span>
          )}
          {companyDetails.companyUrlSlug && (
            <div className="url-reminder">
              <div className="url-content">
                <i className="fas fa-link"></i>
                <span>Tu URL es: <strong>masdeporte.com/reservar/{companyDetails.companyUrlSlug}</strong></span>
              </div>
              <button 
                className="copy-button"
                onClick={() => {
                  navigator.clipboard.writeText(`masdeporte.com/reservar/${companyDetails.companyUrlSlug}`);
                  toast.success('URL copiada al portapapeles');
                }}
                title="Copiar URL"
              >
                📋
              </button>
            </div>
          )}
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">
            <i className="fas fa-calendar-day"></i>
          </div>
          <div className="stat-info">
            <h3>{stats.appointmentsToday}</h3>
            <p>Turnos Hoy</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">
            <i className="fas fa-calendar-week"></i>
          </div>
          <div className="stat-info">
            <h3>{stats.appointmentsWeek}</h3>
            <p>Turnos esta Semana</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">
            <i className="fas fa-concierge-bell"></i>
          </div>
          <div className="stat-info">
            <h3>{stats.totalServices}</h3>
            <p>Servicios Activos</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">
            <i className="fas fa-check-circle"></i>
          </div>
          <div className="stat-info">
            <h3>{stats.completedAppointments}</h3>
            <p>Turnos Completados</p>
          </div>
        </div>
      </div>
      
      <div className="dashboard-sections">
        <div className="upcoming-appointments">
          <h3>Próximos Turnos</h3>
          <div className="appointment-list">
            {upcomingAppointments.length > 0 ? (
              upcomingAppointments.map((appointment, index) => {
                const appointmentDate = new Date(appointment.startTime || appointment.date);
                const timeString = appointmentDate.toLocaleTimeString('es-ES', { 
                  hour: '2-digit', 
                  minute: '2-digit' 
                });
                
                return (
                  <div key={appointment.id || index} className="appointment-item">
                    <div className="appointment-time">{timeString}</div>
                    <div className="appointment-details">
                      <h4>{appointment.serviceName || 'Servicio'}</h4>
                      <p>Cliente: {appointment.clientName || appointment.userName || 'Cliente'}</p>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="empty-state">
                <p>No hay turnos programados</p>
              </div>
            )}
          </div>
        </div>
        
        <div className="recent-activity">
          <h3>Actividad Reciente</h3>
          <div className="activity-list">
            {recentActivity.length > 0 ? (
              recentActivity.map((appointment, index) => {
                const appointmentDate = new Date(appointment.updatedAt || appointment.createdAt || appointment.date);
                const timeAgo = getTimeAgo(appointmentDate);
                
                return (
                  <div key={appointment.id || index} className="activity-item">
                    <div className="activity-icon">
                      <i className="fas fa-calendar-check"></i>
                    </div>
                    <div className="activity-details">
                      <p>
                        Turno {appointment.status === 'COMPLETED' ? 'completado' : 
                               appointment.status === 'CANCELLED' ? 'cancelado' : 
                               appointment.status === 'CONFIRMED' ? 'confirmado' : 'creado'}: 
                        <strong>{appointment.serviceName || 'Servicio'}</strong>
                      </p>
                      <span className="activity-time">{timeAgo}</span>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="empty-state">
                <p>No hay actividad reciente</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Función auxiliar para calcular tiempo transcurrido
const getTimeAgo = (date) => {
  const now = new Date();
  const diffInMs = now - date;
  const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
  const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
  const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

  if (diffInMinutes < 60) {
    return `Hace ${diffInMinutes} minutos`;
  } else if (diffInHours < 24) {
    return `Hace ${diffInHours} horas`;
  } else if (diffInDays < 7) {
    return `Hace ${diffInDays} días`;
  } else {
    return date.toLocaleDateString('es-ES');
  }
};

export default DashboardHome;