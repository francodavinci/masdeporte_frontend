import React, { useEffect, useState, useRef } from "react";
import { paymentsService } from "../../services/paymentsService";
import "./PaymentsPage.css";

const CLIENT_ID = import.meta.env.VITE_MERCADOPAGO_CLIENT_ID;
const REDIRECT_URI = import.meta.env.VITE_MERCADOPAGO_REDIRECT_URI;

const PaymentsPage = () => {
  const [mpStatus, setMpStatus] = useState({ isConnected: false, status: "not_connected" });
  const [loading, setLoading] = useState(true);
  const hasLoaded = useRef(false);

  const loadStatus = async () => {
    try {
      setLoading(true);
      const data = await paymentsService.getStatus();
      setMpStatus(data.data);
    } catch (error) {
      setMpStatus({ isConnected: false, status: "not_connected" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!hasLoaded.current) {
      hasLoaded.current = true;
      loadStatus();
    }
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("mp") === "success") {
      loadStatus();
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  const handleConnectMercadoPago = () => {
    const authUrl = `https://auth.mercadopago.com.ar/authorization?client_id=${CLIENT_ID}&response_type=code&platform_id=mp&redirect_uri=${encodeURIComponent(REDIRECT_URI)}`;
    window.location.href = authUrl;
  };

  const handleDisconnect = () => {
    setLoading(true);
    paymentsService.disconnect()
      .then(() => setMpStatus({ isConnected: false, status: "not_connected" }))
      .finally(() => setLoading(false));
  };

  return (
    <div className="payments-page-container">
      <div className="payments-header">
        <h2>Pagos</h2>
      </div>
      <div className="payments-main">
        <div className={`mercadopago-section ${mpStatus.isConnected ? "connected" : ""}`}>
          <div className="mp-info">
            <div className="mp-details">
              <h3>Mercado Pago</h3>
              {loading ? (
                <p className="loading-message">Cargando estado...</p>
              ) : mpStatus.isConnected ? (
                <>
                  <p className="success-message">
                    ¡Tu cuenta está conectada y lista para recibir pagos!
                  </p>
                  <span className="mp-status-badge active">Activa</span>
                </>
              ) : (
                <p>
                  Conecta tu cuenta de Mercado Pago para recibir pagos online.
                </p>
              )}
            </div>
          </div>
          {!mpStatus.isConnected && (
            <button
              className="mp-connect-btn"
              onClick={handleConnectMercadoPago}
              disabled={loading}
            >
              <i className="fas fa-link"></i> Conectar con Mercado Pago
            </button>
          )}
          {mpStatus.isConnected && (
            <button
              className="mp-connect-btn disconnect"
              onClick={handleDisconnect}
              disabled={loading}
            >
              <i className="fas fa-unlink"></i> Desvincular cuenta
            </button>
          )}
        </div>

        {/* Espacio para el futuro listado de pagos */}
        <div className="payments-list-placeholder">
          <h4>Historial de Pagos</h4>
          <p>Aquí podrás ver el listado de pagos recibidos una vez que conectes tu cuenta de Mercado Pago.</p>
        </div>
      </div>
    </div>
  );
};

export default PaymentsPage; 