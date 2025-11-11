import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "react-toastify";
import "./Auth.css";

// Esquema de validación para el registro
const registerSchema = z.object({
  name: z
    .string()
    .min(1, "El nombre es obligatorio")
    .min(2, "El nombre debe tener al menos 2 caracteres")
    .max(50, "El nombre no puede exceder 50 caracteres"),
  email: z
    .string()
    .min(1, "El email es obligatorio")
    .email("Debe ser un email válido"),
  password: z
    .string()
    .min(1, "La contraseña es obligatoria")
    .min(6, "La contraseña debe tener al menos 6 caracteres")
    .max(100, "La contraseña no puede exceder 100 caracteres")
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      "La contraseña debe contener al menos una letra minúscula, una mayúscula y un número"
    )
});

const Register = ({ register: registerUser }) => {
  const navigate = useNavigate();
  
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm({
    resolver: zodResolver(registerSchema),
    mode: "onChange"
  });

  const onSubmit = async (data) => {
    console.log("🚀 EJECUTANDO onSubmit - Datos del formulario:", data);
    try {
      console.log("📞 Llamando a la API de registro...");
      const response = await registerUser(data.name, data.email, data.password);
      console.log("✅ Respuesta de registro:", response);
      toast.success("Registro exitoso. Ahora puedes iniciar sesión.");
      navigate("/login"); // Redirige a la página de login
    } catch (error) {
      console.error("❌ Error en registro:", error);
      toast.error("Error al registrarse: " + (error.response?.data.message || error.message));
    }
  };

  return (
    <div className="auth-container">
      <form className="auth-form" onSubmit={handleSubmit(onSubmit)}>
        <a href="/" className="auth-logo">
          <img src="/MasDeporteWords.png" alt="Agéndalo" />
        </a>
        <h2 className="auth-title">Registro</h2>
        
        {/* Campo de nombre con validación */}
        <div className="form-group">
          <input
            type="text"
            placeholder="Nombre"
            {...register("name")}
            className={errors.name ? "error" : ""}
          />
          {errors.name && (
            <span className="error-message">{errors.name.message}</span>
          )}
        </div>
        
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
          {isSubmitting ? "Registrando..." : "Registrarse"}
        </button>
        
        <div className="auth-link">
          ¿Ya tienes cuenta? <a href="/login">Inicia sesión aquí</a>
        </div>
      </form>
    </div>
  );
};

export default Register;
