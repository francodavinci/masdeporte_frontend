// src/components/BookingError/BookingError.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import './BookingError.css';

const BookingError = () => {
  const navigate = useNavigate();

  return (
    <div className="booking-error-container">
      <div className="booking-error-content">
        <div className="error-icon">
          <div className="error-mark">✕</div>
        </div>
        
        <h1>Error en el Pago</h1>
        <p className="error-message">
          Hubo un problema al procesar tu pago. No se realizó ningún cargo.
        </p>
        
        <div className="info-card">
          <p className="info-text">
            Por favor, intenta nuevamente o contacta a soporte si el problema persiste.
            Puedes revisar tus turnos anteriores en "Mis Turnos".
          </p>
        </div>
        
        <div className="error-actions">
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

export default BookingError;