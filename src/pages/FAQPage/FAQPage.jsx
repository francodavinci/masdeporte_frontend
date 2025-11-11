import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import './FAQPage.css';

const FAQPage = () => {
  const [expandedItems, setExpandedItems] = useState({});

  const toggleExpanded = (itemId) => {
    setExpandedItems(prev => ({
      ...prev,
      [itemId]: !prev[itemId]
    }));
  };

  const faqData = [
    {
      id: 'reservas-1',
      category: '🕒 Reservas de Turnos',
      question: '¿Necesito descargar una app o puedo usarlo desde el navegador?',
      answer: 'Podés usar MasDeporte desde cualquier navegador para cualquier gestión o descargar nuestra app si querés reservar un turno.'
    },
    {
      id: 'reservas-2',
      category: '🕒 Reservas de Turnos',
      question: '¿Cómo reservo un turno?',
      answer: 'Podés hacerlo directamente desde el perfil del comercio o club que elijas, únicamente si ya registraste tu cuenta en la plataforma. Seleccionás el servicio, el horario disponible y confirmás la reserva en pocos clics.'
    },
    {
      id: 'reservas-3',
      category: '🕒 Reservas de Turnos',
      question: '¿Recibo una confirmación al reservar?',
      answer: 'Sí. Una vez realizada la reserva, el sistema te enviará una notificación por correo o WhatsApp confirmando tu turno. Además, podrás verla en tu perfil de usuario.'
    },
    {
      id: 'reservas-4',
      category: '🕒 Reservas de Turnos',
      question: '¿Puedo modificar mi reserva?',
      answer: 'No se pueden modificar las reservas. En caso de no poder asistir, se deberá cancelar el turno activo (según las políticas de cada comercio) y volver a reservar otro desde cero.'
    },
    {
      id: 'pagos-1',
      category: '💳 Pagos y Cancelaciones (MercadoPago)',
      question: '¿Cómo realizo el pago de mi turno?',
      answer: 'MasDeporte utiliza MercadoPago como pasarela segura. Podés abonar con tarjeta de crédito, débito o saldo de tu cuenta MercadoPago, según la configuración de cada comercio.'
    },
    {
      id: 'pagos-2',
      category: '💳 Pagos y Cancelaciones (MercadoPago)',
      question: '¿Qué pasa si cancelo un turno ya pago?',
      answer: 'Si el comercio admite cancelaciones dentro del plazo permitido, el reembolso se procesará automáticamente a través de MercadoPago. El tiempo de acreditación dependerá del método de pago.'
    },
    {
      id: 'pagos-3',
      category: '💳 Pagos y Cancelaciones (MercadoPago)',
      question: '¿Puedo pedir devolución si no asisto al turno?',
      answer: 'No. Las devoluciones aplican solo si la cancelación se realiza dentro del período que cada comercio define en sus políticas.'
    },
    {
      id: 'pagos-4',
      category: '💳 Pagos y Cancelaciones (MercadoPago)',
      question: '¿Es seguro pagar a través de MasDeporte?',
      answer: 'Sí. Todos los pagos se gestionan mediante MercadoPago, garantizando seguridad y confidencialidad en cada transacción.'
    },
    {
      id: 'pagos-5',
      category: '💳 Pagos y Cancelaciones (MercadoPago)',
      question: '¿Quién realiza los reembolsos: MasDeporte o el comercio?',
      answer: 'Las devoluciones se gestionan directamente entre el comercio y MercadoPago, según la política de cada negocio.'
    },
    {
      id: 'pagos-6',
      category: '💳 Pagos y Cancelaciones (MercadoPago)',
      question: '¿Qué pasa si MercadoPago rechaza un pago?',
      answer: 'Podés volver a intentar con otro método o contactar al soporte de MercadoPago.'
    },
    {
      id: 'moderacion-1',
      category: 'Moderación y Aprobación de Cuentas',
      question: '¿Cualquier comercio puede registrarse en MasDeporte?',
      answer: 'Sí, pero todas las cuentas de comercios pasan por un proceso de revisión y validación para garantizar la calidad y confiabilidad de los servicios ofrecidos.'
    },
    {
      id: 'moderacion-2',
      category: 'Moderación y Aprobación de Cuentas',
      question: '¿Qué verifica MasDeporte antes de aprobar un comercio?',
      answer: 'El equipo revisa la información registrada (datos del titular, dirección, categoría, etc.) y valida que cumpla con las condiciones de uso de la plataforma.'
    },
    {
      id: 'moderacion-3',
      category: 'Moderación y Aprobación de Cuentas',
      question: '¿Cuánto demora la aprobación de mi cuenta?',
      answer: 'Generalmente entre 24 y 48 horas hábiles, dependiendo del volumen de solicitudes. Recibirás una notificación cuando tu cuenta esté activa.'
    },
    {
      id: 'moderacion-4',
      category: 'Moderación y Aprobación de Cuentas',
      question: '¿Puedo operar antes de ser aprobado?',
      answer: 'No. La publicación del comercio y la gestión de reservas solo se habilitan una vez que la cuenta fue verificada y aceptada por el equipo de MasDeporte.'
    }
  ];

  // Agrupar por categorías
  const groupedFAQs = faqData.reduce((acc, item) => {
    if (!acc[item.category]) {
      acc[item.category] = [];
    }
    acc[item.category].push(item);
    return acc;
  }, {});

  return (
    <div className="faq-page-container">
      <div className="faq-page-header">
        <Link to="/" className="faq-page-back-btn">
          ← Volver al inicio
        </Link>
        <h1 className="faq-page-title">Preguntas Frecuentes (FAQ)</h1>
        <p className="faq-page-subtitle">
          Encontrá respuestas a las preguntas más comunes sobre MasDeporte
        </p>
      </div>

      <div className="faq-page-content">
        {Object.entries(groupedFAQs).map(([category, items]) => (
          <div key={category} className="faq-page-category">
            <h2 className="faq-page-category-title">{category}</h2>
            
            {items.map((item) => (
              <div key={item.id} className="faq-page-item">
                <button
                  className="faq-page-question"
                  onClick={() => toggleExpanded(item.id)}
                >
                  <span className="faq-page-question-text">{item.question}</span>
                  <span className={`faq-page-icon ${expandedItems[item.id] ? 'expanded' : ''}`}>
                    ▼
                  </span>
                </button>
                
                {expandedItems[item.id] && (
                  <div className="faq-page-answer">
                    <p>{item.answer}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        ))}

        <div className="faq-page-contact">
          <h2 className="faq-page-contact-title">¿No encontrás tu respuesta?</h2>
          <p className="faq-page-contact-text">
            Si no encontraste la respuesta que buscabas, no dudes en contactarnos. 
            Nuestro equipo de soporte está aquí para ayudarte.
          </p>
          <div className="faq-page-contact-actions">
            <a href="mailto:soporte@masdeporte.com" className="faq-page-email-btn">
              Enviar Email
            </a>
            <Link to="/contact" className="faq-page-contact-btn">
              Formulario de Contacto
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FAQPage;
