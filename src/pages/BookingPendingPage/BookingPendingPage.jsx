import React from "react";
import { useNavigate } from "react-router-dom";
import "./BookingPendingPage.css";

const BookingPendingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="booking-pending-container">
      <div className="booking-pending-content">
        <div className="pending-icon">
          <div className="clock">⏳</div>
        </div>
        
        <h1>Pago Pendiente</h1>
        <p className="pending-message">
          Tu pago está siendo procesado. Esto puede tomar unos minutos.
        </p>
        
        <div className="info-card">
          <p className="info-text">
            Te notificaremos por email cuando el pago sea confirmado.
            Puedes revisar el estado de tu reserva en "Mis Turnos".
          </p>
        </div>
        
        <div className="pending-actions">
          <button 
            onClick={() => navigate('/mis-turnos')} 
            className="primary-button"
          >
            Ver Mis Turnos
          </button>
          <button 
            onClick={() => navigate('/')} 
            className="secondary-button"
          >
            Volver al inicio
          </button>
        </div>
      </div>
    </div>
  );
};

export default BookingPendingPage; 