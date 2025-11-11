import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./CongratsPage.css";

const CongratsPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { businessData, responseData } = location.state || {};
  const logoPreview = businessData?.logoFile ? URL.createObjectURL(businessData.logoFile) : null;

  console.log("Datos recibidos en Congrats:", businessData, responseData); // Para debug

  return (
    <div className="congrats-container">
      <div className="congrats-content">
        <div className="congrats-icon">📋</div>
        <h1>¡Solicitud Enviada!</h1>
        <p className="congrats-subtitle">Tu solicitud para crear una empresa ha sido enviada exitosamente.</p>
        
        <div className="review-info">
          <div className="review-icon">⏰</div>
          <h2>Próximos Pasos</h2>
          <p>Nuestro equipo de administración revisará tu solicitud en un plazo de <strong>24-48 horas</strong>.</p>
          <p>Te notificaremos por email una vez que hayamos evaluado tu solicitud.</p>
        </div>

        <div className="business-info">
          {logoPreview && (
            <div className="business-logo">
              <img src={logoPreview} alt="Logo del negocio" />
            </div>
          )}
          <h2>Resumen de tu solicitud</h2>
          <div className="info-grid">
            <div className="info-item">
              <span className="info-label">Nombre del negocio:</span>
              <span className="info-value">{businessData?.businessName}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Categoría:</span>
              <span className="info-value">{businessData?.category}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Dirección:</span>
              <span className="info-value">{businessData?.address}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Teléfono:</span>
              <span className="info-value">{businessData?.phone}</span>
            </div>
            
            {responseData?.id && (
              <div className="info-item">
                <span className="info-label">ID de solicitud:</span>
                <span className="info-value">{responseData.id}</span>
              </div>
            )}
          </div>
        </div>

        <div className="action-buttons">
          <button 
            className="continue-button primary"
            onClick={() => navigate("/")}
          >
            Regresar al inicio
          </button>
        </div>
      </div>
    </div>
  );
};

export default CongratsPage; 