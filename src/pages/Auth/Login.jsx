import React, { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "react-toastify";
import UserDetailContext from "../../context/UserDetailContext";
import { loginWithGoogle } from "../../utils/api"; // Solo importamos loginWithGoogle
import { getRedirectPathAfterLogin, shouldAutoRedirect, getRedirectMessage } from "../../utils/redirectUtils";
import "./Auth.css";
import { GoogleLogin } from "@react-oauth/google";

// Esquema de validación para el login
const loginSchema = z.object({
  email: z
    .string()
    .min(1, "El email es obligatorio")
    .email("Debe ser un email válido"),
  password: z
    .string()
    .min(1, "La contraseña es obligatoria")
    .min(6, "La contraseña debe tener al menos 6 caracteres")
});

const Login = ({ login }) => {
  const { setUserDetails } = useContext(UserDetailContext);
  const navigate = useNavigate();
  
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm({
    resolver: zodResolver(loginSchema),
    mode: "onChange"
  });

  const onSubmit = async (data) => {
    console.log("🚀 EJECUTANDO onSubmit - Datos del formulario:", data);
    try {
      console.log("📞 Llamando a la API de login...");
      const response = await login(data.email, data.password);
      console.log("✅ Respuesta de login:", response);
      
      if (response.statusCode !== 200) {
        toast.error("Error al iniciar sesión: " + response.message);
        return;
      }
      
      // Guardamos todos los datos relevantes en localStorage
      localStorage.setItem("accessToken", response.token);
      localStorage.setItem("refreshToken", response.refreshToken);
      localStorage.setItem("userRole", response.role);
      localStorage.setItem("email", data.email);
      
      // Actualizamos el contexto con los nuevos datos
      setUserDetails((prev) => ({ 
        ...prev, 
        token: response.token,
        isAuthenticated: true,
        role: response.role
      }));
      
      // Determinar la ruta de redirección basada en el rol
      const redirectPath = getRedirectPathAfterLogin(response.role);
      
      // Mostrar mensaje de éxito con información de redirección
      if (shouldAutoRedirect(response.role)) {
        toast.success(getRedirectMessage(response.role));
      } else {
        toast.success("Inicio de sesión exitoso");
      }
      
      navigate(redirectPath, { 
        state: { fromLogin: true } 
      });
    } catch (error) {
      console.error("❌ Error en login:", error);
      toast.error("Error al iniciar sesión: " + (error.response?.data.message || error.message));
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      const data = await loginWithGoogle(credentialResponse.credential);
      
      if (data.statusCode !== 200) {
        toast.error("Error al iniciar sesión con Google: " + data.message);
        return;
      }

      setUserDetails({
        token: data.token,
        refreshToken: data.refreshToken,
        role: data.role,
        isAuthenticated: true
      });

      // Determinar la ruta de redirección basada en el rol
      const redirectPath = getRedirectPathAfterLogin(data.role);
      
      // Mostrar mensaje de éxito con información de redirección
      if (shouldAutoRedirect(data.role)) {
        toast.success(`Inicio de sesión con Google exitoso. ${getRedirectMessage(data.role)}`);
      } else {
        toast.success("Inicio de sesión con Google exitoso");
      }
      
      navigate(redirectPath, { 
        state: { fromLogin: true } 
      });
    } catch (error) {
      toast.error("Error al iniciar sesión con Google: " + 
        (error.response?.data.message || error.message));
    }
  };

  return (
    <div className="auth-container">
      <form className="auth-form" onSubmit={handleSubmit(onSubmit)}>
        <Link to="/" className="auth-logo">
          <img src="/MasDeporteWords.png" alt="Agéndalo" />
        </Link>
        <h2 className="auth-title">Iniciar Sesión</h2>
        
        {/* Campo de email con validación */}
        <div className="form-group">
          <input
            type="email"
            placeholder="Email"
            {...register("email")}
            className={errors.email ? "error" : ""}
          />
          {errors.email && (
            <span className="error-message">{errors.email.message}</span>
          )}
        </div>
        
        {/* Campo de contraseña con validación */}
        <div className="form-group">
          <input
            type="password"
            placeholder="Contraseña"
            {...register("password")}
            className={errors.password ? "error" : ""}
          />
          {errors.password && (
            <span className="error-message">{errors.password.message}</span>
          )}
        </div>
        
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Ingresando..." : "Ingresar"}
        </button>

        {/* Separador */}
        <div className="auth-divider">
          <span>O</span>
        </div>

        {/* Botón de Google */}
        <div className="google-login-container">
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() => {
              toast.error("Error al iniciar sesión con Google");
            }}
            useOneTap={false}
            theme="filled_black"
            text="continue_with"
            shape="rectangular"
            locale="es"
          />
        </div>

        <div className="auth-link">
          ¿No tienes cuenta? <Link to="/register">Regístrate aquí</Link>
        </div>
      </form>
    </div>
  );
};
 
export default Login;