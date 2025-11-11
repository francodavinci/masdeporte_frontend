import React, { useEffect, useState, useRef } from "react";
import { useCompanyContext } from "../../context/CompanyContext";
import { googleCalendarService } from "../../services/googleCalendarService";
import { toast } from "react-toastify";
import "./GoogleCalendarConfig.css";

const GoogleCalendarConfig = () => {
  const { companyDetails } = useCompanyContext();
  const [gcStatus, setGcStatus] = useState({ isConnected: false, status: "not_connected" });
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState(false);
  const hasLoaded = useRef(false);

  useEffect(() => {
    if (companyDetails?.companyId && !hasLoaded.current) {
      hasLoaded.current = true;
      checkGoogleCalendarStatus();
    }
  }, [companyDetails]);

  const checkGoogleCalendarStatus = async () => {
    try {
      setLoading(true);
      const response = await googleCalendarService.getStatus(companyDetails.companyId);
      setGcStatus({ 
        isConnected: response.configured, 
        status: response.configured ? "connected" : "not_connected" 
      });
    } catch (error) {
      console.error('Error verificando estado de Google Calendar:', error);
      setGcStatus({ isConnected: false, status: "not_connected" });
    } finally {
      setLoading(false);
    }
  };

  const handleConnectGoogleCalendar = async () => {
    try {
      setConnecting(true);
      await googleCalendarService.authorize(companyDetails.companyId);
      
      // Verificar el estado después de la autorización
      await checkGoogleCalendarStatus();
      
      toast.success("Google Calendar configurado exitosamente");
    } catch (error) {
      console.error('Error conectando con Google Calendar:', error);
      toast.error(error.message || "Error conectando con Google Calendar");
    } finally {
      setConnecting(false);
    }
  };

  const handleDisconnect = async () => {
    try {
      setLoading(true);
      // Aquí podrías implementar un endpoint para desconectar
      // Por ahora solo actualizamos el estado local
      setGcStatus({ isConnected: false, status: "not_connected" });
      toast.success("Google Calendar desconectado");
    } catch (error) {
      console.error('Error desconectando Google Calendar:', error);
      toast.error("Error desconectando Google Calendar");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="google-calendar-config">
      <div className="gc-header">
        <h2>Google Calendar</h2>
      </div>
      
      <div className="gc-main">
        <div className={`google-calendar-section ${gcStatus.isConnected ? "connected" : ""}`}>
          <div className="gc-info">
            <div className="gc-icon">
              <i className="fab fa-google"></i>
            </div>
            <div className="gc-details">
              <h3>Google Calendar</h3>
              {loading ? (
                <p className="loading-message">Cargando estado...</p>
              ) : gcStatus.isConnected ? (
                <>
                  <p className="success-message">
                    ¡Tu calendario está conectado! Los turnos se sincronizarán automáticamente.
                  </p>
                  <span className="gc-status-badge active">Conectado</span>
                </>
              ) : (
                <p>
                  Conecta tu cuenta de Google para sincronizar turnos automáticamente.
                </p>
              )}
            </div>
          </div>
          
          {!gcStatus.isConnected && (
            <button
              className="gc-connect-btn"
              onClick={handleConnectGoogleCalendar}
              disabled={loading || connecting}
            >
              {connecting ? (
                <>
                  <div className="loading-spinner small"></div>
                  Conectando...
                </>
              ) : (
                <>
                  <i className="fab fa-google"></i>
                  Conectar con Google
                </>
              )}
            </button>
          )}
          
          {gcStatus.isConnected && (
            <button
              className="gc-connect-btn disconnect"
              onClick={handleDisconnect}
              disabled={loading}
            >
              <i className="fas fa-unlink"></i>
              Desconectar
            </button>
          )}
        </div>

        {/* Información sobre la integración */}
        <div className="gc-info-box">
          <h4>¿Qué hace esta integración?</h4>
          <ul>
            <li>✅ Crea eventos automáticamente cuando se agende un turno</li>
            <li>✅ Incluye información del cliente y servicio</li>
            <li>✅ Configura recordatorios automáticos</li>
            <li>✅ Sincroniza con tu calendario personal</li>
            <li>✅ Te permite gestionar turnos desde Google Calendar</li>
          </ul>
        </div>

        {/* Espacio para futuras funcionalidades */}
        <div className="gc-features-placeholder">
          <h4>Próximas funcionalidades</h4>
          <p>Aquí podrás ver estadísticas de sincronización y configurar opciones avanzadas de Google Calendar.</p>
        </div>
      </div>
    </div>
  );
};

export default GoogleCalendarConfig;
