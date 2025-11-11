import React from "react";
import "./ServiceCard.css";

const ServiceCard = ({ service, isSelected, onSelect, compact = false }) => {
  return (
    <div 
      className={`service-card ${isSelected ? "selected" : ""} ${compact ? "compact" : ""}`}
      onClick={onSelect}
    >
      <h3 className={`service-title ${compact ? "compact-title" : ""}`}>
        {service.name}
      </h3>
      
      {!compact && (
        <p className="service-description">{service.description}</p>
      )}
      
      <div className="service-details">
        <div className="service-detail">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10"/>
            <polyline points="12,6 12,12 16,14"/>
          </svg>
          <span className={compact ? "detail-text-small" : "detail-text"}>
            {service.durationMinutes} minutos
          </span>
        </div>
        
        <div className="service-detail">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="2" r="3"/>
            <path d="m12 5v14l6-6-6-6-6 6"/>
          </svg>
          <span className={compact ? "detail-text-small" : "detail-text"}>
            ${service.price}
          </span>
        </div>
      </div>
      
      {!compact && (
        <button 
          className={`service-button ${isSelected ? "selected" : ""}`}
          onClick={onSelect}
        >
          {isSelected ? "Seleccionado" : "Seleccionar"}
        </button>
      )}
    </div>
  );
};

export default ServiceCard;