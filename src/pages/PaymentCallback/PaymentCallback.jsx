// src/pages/PaymentCallback/PaymentCallback.jsx
import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { paymentsService } from '../../services/paymentsService';
import { couponService } from '../../services/couponService';
import { useAuth } from '../../hooks/useAuth';
import './PaymentCallback.css';

const PaymentCallback = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const handleCallback = async () => {
      try {
        const status = searchParams.get('status');
        const paymentId = searchParams.get('payment_id');
        const preferenceId = searchParams.get('preference_id');
        const externalReference = searchParams.get('external_reference');

        // Obtener los datos del turno del localStorage (guardados antes del pago)
        const appointmentData = localStorage.getItem('pendingAppointment');
        let parsedAppointmentData = null;
        
        if (appointmentData) {
          parsedAppointmentData = JSON.parse(appointmentData);
        }

        if (status === 'approved') {
          toast.success('¡Pago exitoso! Verificando confirmación...');
          
          try {
            // Verificar el estado del pago con Mercado Pago
              // El pago está confirmado, pero el turno se confirmará via webhook
              // Mostrar confirmación inmediata al usuario
              
              // Registrar el uso del cupón si se aplicó uno
                try {
                  await couponService.useCoupon(
                    parsedAppointmentData.appliedCoupon.coupon?.code
                  );
                  console.log('Uso de cupón registrado exitosamente');
                } catch (couponError) {
                  console.error('Error al registrar el uso del cupón:', couponError);
                  // No mostrar error al usuario ya que el pago fue exitoso
                }
               
              // Limpiar los datos del turno pendiente
              localStorage.removeItem('pendingAppointment');
              
              // Navegar a la página de éxito con los datos del turno
              navigate('/booking-success', { 
                state: { 
                  appointmentData: {
                    ...parsedAppointmentData,
                    paymentId: paymentId,
                    status: 'PENDING_CONFIRMATION' // El webhook lo cambiará a CONFIRMED
                  },
                  paymentId: paymentId,
                  message: 'Tu pago fue exitoso. El turno será confirmado automáticamente en los próximos minutos.'
                } 
              });
          } catch (verificationError) {
            console.error('Error al verificar el pago:', verificationError);
            // Aún así, mostrar confirmación al usuario
            toast.success('¡Pago procesado! Verificando confirmación...');
            
            // Registrar el uso del cupón si se aplicó uno (en caso de error de verificación)
            if (parsedAppointmentData?.appliedCoupon && user?.id) {
              try {
                await couponService.useCoupon(
                  parsedAppointmentData.appliedCoupon.coupon?.code,
                );
                console.log('Cupón registrado exitosamente (verificación fallida)');
              } catch (couponError) {
                console.error('Error al registrar el uso del cupón:', couponError);
                // No mostrar error al usuario ya que el pago fue procesado
              }
            }
            
            localStorage.removeItem('pendingAppointment');
            navigate('/booking-success', { 
              state: { 
                appointmentData: {
                  ...parsedAppointmentData,
                  paymentId: paymentId,
                  status: 'PENDING_CONFIRMATION'
                },
                paymentId: paymentId,
                message: 'Tu pago fue procesado. El turno será confirmado automáticamente.'
              } 
            });
          }
          
        } else if (status === 'pending') {
          toast.info('Pago pendiente de confirmación');
          navigate('/booking-pending', {
            state: {
              paymentId: paymentId,
              appointmentData: parsedAppointmentData
            }
          });
        } else {
          toast.error('El pago no pudo ser procesado');
          // Limpiar los datos del turno pendiente en caso de error
          localStorage.removeItem('pendingAppointment');
          navigate('/booking-error');
        }
      } catch (error) {
        console.error('Error procesando el callback:', error);
        toast.error('Error al procesar el pago');
        // Limpiar los datos del turno pendiente en caso de error
        localStorage.removeItem('pendingAppointment');
        navigate('/booking-error');
      } finally {
        setLoading(false);
      }
    };

    handleCallback();
  }, [searchParams, navigate]);

  if (loading) {
    return (
      <div className="payment-callback-container">
        <div className="loading-spinner"></div>
        <p>Procesando tu pago...</p>
      </div>
    );
  }

  return null;
};

export default PaymentCallback;