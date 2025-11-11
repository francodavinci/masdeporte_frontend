import React, { useState } from 'react';
import './FAQFooter.css';

const FAQFooter = () => {
  const [expandedItems, setExpandedItems] = useState({});
  const [showAll, setShowAll] = useState(false);

  const toggleExpanded = (itemId) => {
    setExpandedItems(prev => ({
      ...prev,
      [itemId]: !prev[itemId]
    }));
  };

  const faqData = [
    {
      id: 'reservas-1',
      question: '¿Necesito descargar una app o puedo usarlo desde el navegador?',
      answer: 'Podés usar MasDeporte desde cualquier navegador para cualquier gestión o descargar nuestra app si querés reservar un turno.'
    },
    {
      id: 'reservas-2',
      question: '¿Cómo reservo un turno?',
      answer: 'Podés hacerlo directamente desde el perfil del comercio o club que elijas, únicamente si ya registraste tu cuenta en la plataforma. Seleccionás el servicio, el horario disponible y confirmás la reserva en pocos clics.'
    },
    {
      id: 'reservas-3',
      question: '¿Recibo una confirmación al reservar?',
      answer: 'Sí. Una vez realizada la reserva, el sistema te enviará una notificación por correo o WhatsApp confirmando tu turno. Además, podrás verla en tu perfil de usuario.'
    },
    {
      id: 'reservas-4',
      question: '¿Puedo modificar mi reserva?',
      answer: 'No se pueden modificar las reservas. En caso de no poder asistir, se deberá cancelar el turno activo (según las políticas de cada comercio) y volver a reservar otro desde cero.'
    },
    {
      id: 'pagos-1',
      question: '¿Cómo realizo el pago de mi turno?',
      answer: 'MasDeporte utiliza MercadoPago como pasarela segura. Podés abonar con tarjeta de crédito, débito o saldo de tu cuenta MercadoPago, según la configuración de cada comercio.'
    },
    {
      id: 'pagos-2',
      question: '¿Qué pasa si cancelo un turno ya pago?',
      answer: 'Si el comercio admite cancelaciones dentro del plazo permitido, el reembolso se procesará automáticamente a través de MercadoPago. El tiempo de acreditación dependerá del método de pago.'
    },
    {
      id: 'pagos-3',
      question: '¿Puedo pedir devolución si no asisto al turno?',
      answer: 'No. Las devoluciones aplican solo si la cancelación se realiza dentro del período que cada comercio define en sus políticas.'
    },
    {
      id: 'pagos-4',
      question: '¿Es seguro pagar a través de MasDeporte?',
      answer: 'Sí. Todos los pagos se gestionan mediante MercadoPago, garantizando seguridad y confidencialidad en cada transacción.'
    },
    {
      id: 'pagos-5',
      question: '¿Quién realiza los reembolsos: MasDeporte o el comercio?',
      answer: 'Las devoluciones se gestionan directamente entre el comercio y MercadoPago, según la política de cada negocio.'
    },
    {
      id: 'pagos-6',
      question: '¿Qué pasa si MercadoPago rechaza un pago?',
      answer: 'Podés volver a intentar con otro método o contactar al soporte de MercadoPago.'
    },
    {
      id: 'moderacion-1',
      question: '¿Cualquier comercio puede registrarse en MasDeporte?',
      answer: 'Sí, pero todas las cuentas de comercios pasan por un proceso de revisión y validación para garantizar la calidad y confiabilidad de los servicios ofrecidos.'
    },
    {
      id: 'moderacion-2',
      question: '¿Qué verifica MasDeporte antes de aprobar un comercio?',
      answer: 'El equipo revisa la información registrada (datos del titular, dirección, categoría, etc.) y valida que cumpla con las condiciones de uso de la plataforma.'
    },
    {
      id: 'moderacion-3',
      question: '¿Cuánto demora la aprobación de mi cuenta?',
      answer: 'Generalmente entre 24 y 48 horas hábiles, dependiendo del volumen de solicitudes. Recibirás una notificación cuando tu cuenta esté activa.'
    },
    {
      id: 'moderacion-4',
      question: '¿Puedo operar antes de ser aprobado?',
      answer: 'No. La publicación del comercio y la gestión de reservas solo se habilitan una vez que la cuenta fue verificada y aceptada por el equipo de MasDeporte.'
    }
  ];

  // Mostrar solo las primeras 3 preguntas por defecto
  const displayedFAQs = showAll ? faqData : faqData.slice(0, 3);

  return (
    <div className="faq-footer-container">
      <div className="faq-footer-header">
        <h3 className="faq-footer-title">💬 Preguntas Frecuentes</h3>
      </div>

      <div className="faq-footer-content">
        {displayedFAQs.map((item) => (
          <div key={item.id} className="faq-footer-item">
            <button
              className="faq-footer-question"
              onClick={() => toggleExpanded(item.id)}
            >
              <span className="faq-footer-question-text">{item.question}</span>
              <span className={`faq-footer-icon ${expandedItems[item.id] ? 'expanded' : ''}`}>
                ▼
              </span>
            </button>
            
            {expandedItems[item.id] && (
              <div className="faq-footer-answer">
                <p>{item.answer}</p>
              </div>
            )}
          </div>
        ))}

        {!showAll && (
          <button
            className="faq-footer-show-more"
            onClick={() => setShowAll(true)}
          >
            Ver más preguntas frecuentes
            <span className="faq-footer-show-more-icon">▼</span>
          </button>
        )}

        <div className="faq-footer-contact">
          <h4 className="faq-footer-contact-title">💡 ¿No encontrás tu respuesta?</h4>
          <p className="faq-footer-contact-text">
            Podés escribirnos a{' '}
            <a href="mailto:soporte@masdeporte.com" className="faq-footer-email-link">
              soporte@masdeporte.com
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default FAQFooter;