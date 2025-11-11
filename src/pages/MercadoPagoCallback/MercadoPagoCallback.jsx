import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";

const MercadoPagoCallback = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");
    const token = localStorage.getItem("accessToken");

    if (code) {
      fetch(`${import.meta.env.VITE_BACKEND_URL}/api/mercadopago/oauth/callback`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ code }),
        credentials: "include"
      })
        .then(res => res.json())
        .then(() => {
          // Redirige a la página de pagos y fuerza el refresco del estado
          navigate("/dashboard?mp=success", { replace: true });
        })
        .catch(() => {
          navigate("/dashboard?mp=error", { replace: true });
        });
    } else {
      navigate("/dashboard?mp=error", { replace: true });
    }
  }, [navigate]);

  return (
    <div style={{ padding: "2rem", textAlign: "center" }}>
      <h2>Conectando con Mercado Pago...</h2>
      <p>Por favor, espera un momento.</p>
    </div>
  );
};

export default MercadoPagoCallback;