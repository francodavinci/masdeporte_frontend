import React, { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { appointmentService } from '../../services/appointmentService';
import { api } from '../../utils/api';
import './Profile.css';

const Profile = () => {
  const { isAuthenticated, role } = useAuth();
  const [userInfo, setUserInfo] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [activeTab, setActiveTab] = useState('info');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Función para formatear fechas en formato ISO 8601
  const formatDate = (dateString) => {
    if (!dateString) return 'No disponible';
    
    try {
      // Crear el objeto Date de manera más robusta
      const date = new Date(dateString);
      
      // Verificar si la fecha es válida
      if (isNaN(date.getTime())) {
        return 'Fecha inválida';
      }
      
      return date.toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch (error) {
      console.error('Error al formatear fecha:', error);
      return 'Error al formatear fecha';
    }
  };

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        setLoading(true);
        // Obtener información del usuario
        const userResponse = await api.get('/users/profile');
        setUserInfo(userResponse.data);

        // Obtener las reservas del usuario
        const appointmentsResponse = await appointmentService.getUserAppointments();
        if (appointmentsResponse.success) {
          setAppointments(appointmentsResponse.data);
        }
      } catch (err) {
        setError('Error al cargar los datos del perfil');
        console.error('Error:', err);
      } finally {
        setLoading(false);
      }
    };

    if (isAuthenticated) {
      fetchUserData();
    }
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return (
      <div className="profile-unauthorized">
        <h2>Acceso no autorizado</h2>
        <p>Por favor, inicia sesión para ver tu perfil.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="profile-loading">
        <div className="loading-spinner"></div>
        <p>Cargando información del perfil...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="profile-error">
        <h2>Error</h2>
        <p>{error}</p>
        <button onClick={() => window.location.reload()}>Reintentar</button>
      </div>
    );
  }

  return (
    <div className="profile-container">
      {/* Header del perfil */}
      <div className="profile-header">
        <div className="profile-avatar">
          {userInfo?.name?.charAt(0).toUpperCase() || 'U'}
        </div>
        <div className="profile-info">
          <h1>{userInfo?.name}</h1>
          <p className="profile-email">{userInfo?.email}</p>
          <span className="profile-role">{role === 'USER' ? 'Cliente' : 'Proveedor'}</span>
        </div>
      </div>

      {/* Navegación por pestañas */}
      <div className="profile-tabs">
        <button
          className={`tab-button ${activeTab === 'info' ? 'active' : ''}`}
          onClick={() => setActiveTab('info')}
        >
          Información Personal
        </button>
      </div>

      {/* Contenido de las pestañas */}
      <div className="profile-content">
        {activeTab === 'info' && (
          <div className="profile-personal-info">
            <div className="info-card">
              <h3>Información Personal</h3>
              <div className="info-group">
                <label>Nombre</label>
                <p>{userInfo?.name}</p>
              </div>
              <div className="info-group">
                <label>Email</label>
                <p>{userInfo?.email}</p>
              </div>
              <div className="info-group">
                <label>Tipo de cuenta</label>
                <p>{role === 'USER' ? 'Cliente' : 'Proveedor'}</p>
              </div>
              <div className="info-group">
                <label>Fecha de registro</label>
                <p>{formatDate(userInfo?.registrationDate || userInfo?.createdAt)}</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'appointments' && (
          <div className="profile-appointments">
            {appointments.length > 0 ? (
              appointments.map((appointment) => (
                <div key={appointment.id} className="appointment-card">
                  <div className="appointment-header">
                    <h3>{appointment.serviceName}</h3>
                    <span className={`status status-${appointment.status.toLowerCase()}`}>
                      {getStatusText(appointment.status)}
                    </span>
                  </div>
                  <div className="appointment-details">
                    <p>
                      <strong>Fecha:</strong>{' '}
                      {formatDate(appointment.date || appointment.startTime)}
                    </p>
                    <p>
                      <strong>Hora:</strong> {appointment.time}
                    </p>
                    <p>
                      <strong>Empresa:</strong> {appointment.companyName}
                    </p>
                    <p>
                      <strong>Precio:</strong> ${appointment.price}
                    </p>
                  </div>
                  {appointment.status === 'PENDING' && (
                    <div className="appointment-actions">
                      <button 
                        className="cancel-button"
                        onClick={() => handleCancelAppointment(appointment.id)}
                      >
                        Cancelar Reserva
                      </button>
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="no-appointments">
                <p>No tienes reservas activas</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const getStatusText = (status) => {
  const statusMap = {
    'PENDING': 'Pendiente',
    'CONFIRMED': 'Confirmado',
    'CANCELLED': 'Cancelado',
    'COMPLETED': 'Completado'
  };
  return statusMap[status] || status;
};

export default Profile; 