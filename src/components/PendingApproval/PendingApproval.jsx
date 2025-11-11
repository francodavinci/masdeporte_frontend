import React from 'react';
import { useNavigate } from 'react-router-dom';
import './PendingApproval.css';

const PendingApproval = () => {
  const navigate = useNavigate();

  return (
    <div className="pending-approval-container">
      <div className="pending-approval-content">
        <div className="pending-icon">⏳</div>
        <h1>Solicitud Pendiente de Aprobación</h1>
        <p className="pending-message">
          Tu solicitud para crear una empresa está siendo revisada por nuestro equipo de administración.
        </p>
        
        <div className="review-timeline">
          <div className="timeline-item">
            <div className="timeline-icon completed">✓</div>
            <div className="timeline-content">
              <h3>Solicitud Enviada</h3>
              <p>Tu solicitud ha sido recibida exitosamente</p>
            </div>
          </div>
          
          <div className="timeline-item current">
            <div className="timeline-icon pending">⏳</div>
            <div className="timeline-content">
              <h3>En Revisión</h3>
              <p>Nuestro equipo está evaluando tu solicitud</p>
            </div>
          </div>
          
          <div className="timeline-item">
            <div className="timeline-icon upcoming">📧</div>
            <div className="timeline-content">
              <h3>Notificación</h3>
              <p>Te notificaremos por email una vez aprobada</p>
            </div>
          </div>
        </div>

        <div className="estimated-time">
          <h3>⏰ Tiempo Estimado</h3>
          <p>Nuestro equipo revisará tu solicitud en un plazo de <strong>24-48 horas</strong>.</p>
        </div>

        <div className="action-buttons">
          <button 
            className="btn-primary"
            onClick={() => navigate('/')}
          >
            Regresar al Inicio
          </button>
        </div>

        <div className="contact-info">
          <p>¿Tienes preguntas? <a href="/contact">Contáctanos</a></p>
        </div>
      </div>
    </div>
  );
};

export default PendingApproval;
