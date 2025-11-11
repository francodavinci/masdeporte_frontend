// src/pages/MobileRedirect/MobileRedirect.jsx
import React, { useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import './MobileRedirect.css';

const MobileRedirect = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    const status = searchParams.get('status');
    const paymentId = searchParams.get('payment_id');

    console.log('🔄 Mobile Redirect - Status:', status);
    console.log('🔄 Mobile Redirect - Payment ID:', paymentId);

    // Redirigir automáticamente según el estado
    setTimeout(() => {
      if (status === 'approved') {
        navigate('/booking-success', { replace: true });
      } else if (status === 'pending') {
        navigate('/booking-pending', { replace: true });
      } else {
        navigate('/booking-error', { replace: true });
      }
    }, 1000);
  }, [searchParams, navigate]);

  return (
    <div className="mobile-redirect-container">
      <div className="redirect-content">
        <div className="loading-spinner"></div>
        <h2>Procesando tu pago...</h2>
        <p>Serás redirigido en un momento</p>
      </div>
    </div>
  );
};

export default MobileRedirect;
