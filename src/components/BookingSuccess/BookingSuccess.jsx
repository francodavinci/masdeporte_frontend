// src/pages/BookingSuccess/BookingSuccess.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import './BookingSuccess.css';

const BookingSuccess = () => {
  return (
    <div className="booking-success-container">
      <div className="success-icon">✓</div>
      <h1>¡Reserva Confirmada!</h1>
      <p>Tu pago ha sido procesado exitosamente.</p>
      <p>Te enviaremos un email con los detalles de tu reserva.</p>
      <Link to="/dashboard" className="btn btn-primary">
        Ir a mis reservas
      </Link>
    </div>
  );
};

export default BookingSuccess;