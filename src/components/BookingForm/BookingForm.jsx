import React, { useState } from "react";
import { providerService } from "../../services/providerService";
import { paymentsService } from "../../services/paymentsService";
import { useAuth } from "../../hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import CouponSelector from "../CouponSelector/CouponSelector";
import "./BookingForm.css";

const BookingForm = ({ service, date, timeSlot, companyId }) => {
  const [loading, setLoading] = useState(false);
  const [paymentUrl, setPaymentUrl] = useState(null);
  const [showManualPayment, setShowManualPayment] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [formData, setFormData] = useState({
      notes: "",
      address: '',
      latitude: null,
      longitude: null
  });
  
  const { isAuthenticated, user , email} = useAuth();
  const navigate = useNavigate();

  // Calcular el precio total con descuento
  const totalPriceWithDiscount = appliedCoupon && appliedCoupon.discountAmount 
    ? Math.max(0, service.price - appliedCoupon.discountAmount)
    : service.price;

  // Calcular el monto de la seña (25% del precio total CON descuento)
  const depositAmount = totalPriceWithDiscount * 0.25;

  // Calcular el saldo restante
  const remainingBalance = totalPriceWithDiscount - depositAmount;

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };


  // ... existing code ...

  const handleCouponApplied = (couponData) => {
    // Validar que el cupón tenga datos válidos antes de aplicarlo
    if (couponData && couponData.valid && couponData.discountAmount !== undefined) {
      setAppliedCoupon(couponData);
    } else {
      // Si los datos no son válidos, limpiar el cupón
      setAppliedCoupon(null);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!isAuthenticated) {
      navigate("/login", { 
        state: { returnTo: window.location.pathname } 
      });
      return;
    }

    try {
      setLoading(true);
      
      // Preparar los datos del turno
      const appointmentData = {
        service: service,
        date: date,
        timeSlot: timeSlot,
        companyId: companyId,
        notes: formData.notes,
        depositAmount: depositAmount,
        totalAmount: service.price,
        originalAmount: service.price, // Precio original sin descuento
        totalAmountWithDiscount: totalPriceWithDiscount, // Precio final con descuento
        appliedCoupon: appliedCoupon, // Información del cupón aplicado
        status: 'PENDING_PAYMENT' // Estado inicial antes del pago
      };

      // Guardar los datos del turno en localStorage para recuperarlos después del pago
      localStorage.setItem('pendingAppointment', JSON.stringify(appointmentData));
      console.log(user)
      // 1. Crear la preferencia de pago
      const paymentData = {
        title: `Seña - ${service.name}`,
        description: `Seña del 25% para reserva de ${service.name} - ${date.toLocaleDateString()} ${timeSlot}`,
        amount: depositAmount,
        quantity: 1,
        currency: "ARS",
        external_reference: `appointment_${Date.now()}`, // Referencia única para el turno
        back_urls: {
          success: `${window.location.origin}/payment-callback`,
          failure: `${window.location.origin}/payment-callback`,
          pending: `${window.location.origin}/payment-callback`
        },
        companyId,
        serviceId: service.id,
        userEmail: email,
        startTime: `${date.toISOString().split('T')[0]}T${timeSlot}:00`,
      };

      const preference = await paymentsService.createPaymentPreference(paymentData);

      // 2. Redirigir a Mercado Pago usando múltiples métodos
      const paymentUrl = preference.data.init_point;
      setPaymentUrl(paymentUrl);
      
      // Redirigir a Mercado Pago en la misma pestaña
      toast.success("Redirigiendo a Mercado Pago para completar el pago...");
      window.location.href = paymentUrl;

    } catch (error) {
      console.error("Error al procesar el pago:", error);
      
      // Mostrar mensaje de error más específico
      if (error.response?.status === 400) {
        toast.error("Datos de pago inválidos. Verifica la información e intenta de nuevo.");
      } else if (error.response?.status === 401) {
        toast.error("Sesión expirada. Por favor inicia sesión nuevamente.");
      } else if (error.response?.status >= 500) {
        toast.error("Error del servidor. Intenta de nuevo en unos momentos.");
      } else {
        toast.error("Error al procesar el pago. Intenta de nuevo.");
      }
      
      // Limpiar los datos del turno pendiente en caso de error
      localStorage.removeItem('pendingAppointment');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="booking-form-container">
      <div className="booking-summary">
        <h4>Resumen de la reserva:</h4>
        <div className="summary-details">
          <p><strong>Servicio:</strong> {service.name}</p>
          <p><strong>Fecha:</strong> {date.toLocaleDateString()}</p>
          <p><strong>Hora:</strong> {timeSlot}</p>
          <p><strong>Duración:</strong> {service.durationMinutes} minutos</p>
          <p className="price"><strong>Precio original del servicio:</strong> ${service.price.toFixed(2)}</p>
          {appliedCoupon && appliedCoupon.discountAmount && appliedCoupon.discountAmount > 0 && (
            <>
              <p className="discount"><strong>Descuento aplicado:</strong> -${appliedCoupon.discountAmount.toFixed(2)}</p>
              <p className="price-with-discount"><strong>Precio total con descuento:</strong> ${totalPriceWithDiscount.toFixed(2)}</p>
            </>
          )}
          <hr className="summary-divider" />
          <p className="final-price"><strong>Seña a pagar (25%):</strong> ${depositAmount.toFixed(2)}</p>
          <p className="remaining-balance"><strong>Saldo restante a pagar:</strong> ${remainingBalance.toFixed(2)}</p>
        </div>
      </div>

      {isAuthenticated && (
        <CouponSelector
          companyId={companyId}
          originalAmount={service.price} // Enviar el precio total del servicio
          userEmail={email}
          onCouponApplied={handleCouponApplied}
          appliedCoupon={appliedCoupon}
          onRemoveCoupon={handleRemoveCoupon}
        />
      )}
      
      <hr className="divider" />
      
      {!isAuthenticated ? (
        <div className="login-prompt">
          <p>Para reservar un turno, necesitas iniciar sesión</p>
          <button 
            onClick={() => navigate("/login", { 
              state: { returnTo: window.location.pathname } 
            })} 
            className="btn btn-primary"
          >
            Iniciar sesión
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="booking-form">          
          <div className="form-actions">
            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="loading-spinner small"></span>
                  Procesando pago...
                </>
              ) : (
                "Pagar seña y confirmar reserva"
              )}
            </button>
          </div>
        </form>
      )}
      
      {/* Botón manual de pago como respaldo */}
      {showManualPayment && paymentUrl && (
        <div className="manual-payment-section">
          <hr className="divider" />
          <div className="manual-payment-info">
            <p>Si no se abrió automáticamente la página de pago, puedes hacer clic en el botón de abajo:</p>
            <button 
              onClick={() => window.open(paymentUrl)}
              className="btn btn-secondary"
            >
              Abrir página de pago manualmente
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookingForm;