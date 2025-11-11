import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';
import './CompanyDetailModal.css';

const CompanyDetailModal = ({ isOpen, onClose, companyId }) => {
  const [companyDetails, setCompanyDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isOpen && companyId) {
      fetchCompanyDetails();
    }
  }, [isOpen, companyId]);

  const fetchCompanyDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await adminService.getCompanyDetails(companyId);
      setCompanyDetails(response.data);
    } catch (err) {
      console.error('Error al cargar detalles de la empresa:', err);
      setError('Error al cargar los detalles de la empresa');
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (timeString) => {
    if (!timeString) return 'No configurado';
    return timeString.substring(0, 5); // HH:MM
  };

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
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      console.error('Error al formatear fecha:', error);
      return 'Error al formatear fecha';
    }
  };

  const getDayName = (dayString) => {
    const dayMap = {
      'MONDAY': 'Lunes',
      'TUESDAY': 'Martes', 
      'WEDNESDAY': 'Miércoles',
      'THURSDAY': 'Jueves',
      'FRIDAY': 'Viernes',
      'SATURDAY': 'Sábado',
      'SUNDAY': 'Domingo'
    };
    return dayMap[dayString] || dayString;
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Detalles de la Empresa</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          {loading && (
            <div className="loading-container">
              <div className="loading-spinner"></div>
              <p>Cargando detalles...</p>
            </div>
          )}

          {error && (
            <div className="error-container">
              <p className="error-message">{error}</p>
              <button className="retry-btn" onClick={fetchCompanyDetails}>
                Reintentar
              </button>
            </div>
          )}

          {companyDetails && !loading && (
            <div className="company-details">
              {/* Información básica */}
              <div className="detail-section">
                <h3>📋 Información Básica</h3>
                <div className="detail-grid">
                  <div className="detail-item">
                    <label>Nombre de la Empresa:</label>
                    <span>{companyDetails.companyName}</span>
                  </div>
                  <div className="detail-item">
                    <label>Categoría:</label>
                    <span>{companyDetails.category}</span>
                  </div>
                  <div className="detail-item">
                    <label>Teléfono:</label>
                    <span>{companyDetails.phone}</span>
                  </div>
                  <div className="detail-item">
                    <label>Dirección:</label>
                    <span>{companyDetails.address}</span>
                  </div>
                  <div className="detail-item">
                    <label>URL Personalizada:</label>
                    <span className="url-slug">{companyDetails.urlSlug}</span>
                  </div>
                  <div className="detail-item">
                    <label>Estado:</label>
                    <span className={`status ${companyDetails.requestStatus?.toLowerCase()}`}>
                      {companyDetails.requestStatus === 'PENDING' ? 'Pendiente' : 
                       companyDetails.requestStatus === 'ACCEPTED' ? 'Aceptada' :
                       companyDetails.requestStatus === 'CANCELLED' ? 'Rechazada' : 
                       companyDetails.requestStatus}
                    </span>
                  </div>
                </div>
              </div>

              {/* Información del propietario */}
              <div className="detail-section">
                <h3>👤 Información del Propietario</h3>
                <div className="detail-grid">
                  <div className="detail-item">
                    <label>Nombre:</label>
                    <span>{companyDetails?.ownerName}</span>
                  </div>
                  <div className="detail-item">
                    <label>Email:</label>
                    <span>{companyDetails?.ownerEmail}</span>
                  </div>
                </div>
              </div>

              {/* Configuración de turnos */}
              <div className="detail-section">
                <h3>⏰ Configuración de Turnos</h3>
                <div className="detail-grid">
                  <div className="detail-item">
                    <label>Días mínimos de anticipación:</label>
                    <span>{companyDetails.minAdvanceDays} días</span>
                  </div>
                  <div className="detail-item">
                    <label>Días máximos de anticipación:</label>
                    <span>{companyDetails.maxAdvanceDays} días</span>
                  </div>
                  <div className="detail-item">
                    <label>Tiempo entre turnos:</label>
                    <span>{companyDetails.hasTimeBetweenTurns ? 'Sí' : 'No'}</span>
                  </div>
                  {companyDetails.hasTimeBetweenTurns && (
                    <div className="detail-item">
                      <label>Minutos entre turnos:</label>
                      <span>{companyDetails.minutesBetweenTurns} minutos</span>
                    </div>
                  )}
                  <div className="detail-item">
                    <label>Horas de cancelación:</label>
                    <span>{companyDetails.cancellationHours} horas</span>
                  </div>
                </div>
              </div>

              {/* Horarios de atención */}
              <div className="detail-section">
                <h3>🕒 Horarios de Atención</h3>
                <div className="business-hours">
                  {companyDetails.businessHours && companyDetails.businessHours.length > 0 ? (
                    <div className="hours-grid">
                      {companyDetails.businessHours.map((hour, index) => (
                        <div key={index} className="hour-item">
                          <span className="day">{getDayName(hour.day)}</span>
                          <span className="time">
                            {formatTime(hour.openTime)} - {formatTime(hour.closeTime)}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="no-data">No hay horarios configurados</p>
                  )}
                </div>
              </div>

              {/* Servicios */}
              <div className="detail-section">
                <h3>🛍️ Servicios Ofrecidos</h3>
                <div className="services-list">
                  {companyDetails.services && companyDetails.services.length > 0 ? (
                    companyDetails.services.map((service, index) => (
                      <div key={index} className="service-item">
                        <div className="service-header">
                          <h4>{service.name}</h4>
                          <span className="service-price">${service.price}</span>
                        </div>
                        <p className="service-description">{service.description}</p>
                        <div className="service-details">
                          <span>Duración: {service.durationMinutes} minutos</span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="no-data">No hay servicios configurados aún</p>
                  )}
                </div>
              </div>

              {/* Información adicional */}
              <div className="detail-section">
                <h3>📊 Información Adicional</h3>
                <div className="detail-grid">
                  <div className="detail-item">
                    <label>Fecha de Registro:</label>
                    <span>{formatDate(companyDetails.registrationDate)}</span>
                  </div>
                  <div className="detail-item">
                    <label>Coordenadas:</label>
                    <span>
                      Lat: {companyDetails.latitude?.toFixed(6)} | 
                      Lng: {companyDetails.longitude?.toFixed(6)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Logo */}
              <div className="detail-section">
                <h3>🖼️ Logo de la Empresa</h3>
                <div className="logo-container">
                  {companyDetails.logoData ? (
                    <img
                      src={`data:image/jpeg;base64,${companyDetails.logoData}`}
                      alt={`Logo de ${companyDetails.companyName}`}
                      className="company-logo"
                    />
                  ) : (
                    <p className="no-data">No se ha subido logo</p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="close-modal-btn" onClick={onClose}>
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};

export default CompanyDetailModal;
