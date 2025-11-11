import React from "react";
import { useNavigate } from "react-router-dom";
import "./BookingSuccessPage.css";

const BookingSuccessPage = () => {
  const navigate = useNavigate();

  return (
    <div className="booking-success-container">
      <div className="booking-success-content">
        <div className="success-icon">
          <div className="checkmark">✅</div>
        </div>
        
        <h1>¡Pago Exitoso!</h1>
        <p className="success-message">
          Tu pago ha sido procesado correctamente. Tu turno será confirmado en los próximos minutos.
        </p>
        
        <div className="info-card">
          <p className="info-text">
            Puedes ver todos los detalles de tu reserva en la sección "Mis Turnos".
            Recibirás un email de confirmación cuando tu turno sea confirmado.
          </p>
        </div>
        
        <div className="success-actions">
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

export default BookingSuccessPage; 