import React from "react";
import { useNavigate } from "react-router-dom";
import "./ErrorPage.css";

const ErrorPage = ({ 
  title = "¡Oops! Algo salió mal", 
  message = "No pudimos encontrar lo que buscas.",
  showRetry = true,
  onRetry = null 
}) => {
  const navigate = useNavigate();

  const handleGoHome = () => {
    navigate("/");
  };

  const handleRetry = () => {
    if (onRetry) {
      onRetry();
    } else {
      window.location.reload();
    }
  };

  return (
    <div className="error-page-container">
      <div className="error-content">
        <div className="error-icon">
          <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="#e03131" strokeWidth="2">
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" y1="8" x2="12" y2="12"/>
            <line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
        </div>
        
        <h1 className="error-title">
          {title}
        </h1>
        
        <p className="error-message">
          {message}
        </p>
        
        <div className="error-actions">
          <button 
            className="btn btn-primary"
            onClick={handleGoHome}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
              <polyline points="9,22 9,12 15,12 15,22"/>
            </svg>
            Ir al Inicio
          </button>
          
          {showRetry && (
            <button 
              className="btn btn-outline"
              onClick={handleRetry}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="23,4 23,10 17,10"/>
                <polyline points="1,20 1,14 7,14"/>
                <path d="m3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
              </svg>
              Intentar de nuevo
            </button>
          )}
        </div>

        <div className="error-suggestions">
          <p className="suggestions-title">
            Sugerencias:
          </p>
          <ul className="suggestions-list">
            <li>Verifica que la URL esté escrita correctamente</li>
            <li>La empresa podría haber cambiado su nombre de URL</li>
            <li>Revisa tu conexión a internet</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ErrorPage;