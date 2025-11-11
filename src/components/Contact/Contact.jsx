import React, { useState } from "react";
import { contactService } from "../../services/contactService";
import { toast } from "react-toastify";
import "./Contact.css";

const Contact = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    inquiry: ""
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validateForm = () => {
    const newErrors = {};

    // Validar nombre
    if (!formData.name.trim()) {
      newErrors.name = "El nombre es obligatorio";
    } else if (formData.name.length > 100) {
      newErrors.name = "El nombre no puede exceder los 100 caracteres";
    }

    // Validar email
    if (!formData.email.trim()) {
      newErrors.email = "El email es obligatorio";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "El formato del email no es válido";
    } else if (formData.email.length > 100) {
      newErrors.email = "El email no puede exceder los 100 caracteres";
    }

    // Validar teléfono (opcional pero con límite)
    if (formData.phone && formData.phone.length > 20) {
      newErrors.phone = "El teléfono no puede exceder los 20 caracteres";
    }

    // Validar consulta
    if (!formData.inquiry.trim()) {
      newErrors.inquiry = "La consulta es obligatoria";
    } else if (formData.inquiry.length > 1000) {
      newErrors.inquiry = "La consulta no puede exceder los 1000 caracteres";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    // Para el campo de teléfono, solo permitir números
    let processedValue = value;
    if (name === 'phone') {
      processedValue = value.replace(/[^0-9]/g, '').slice(0, 12);
    }
    
    setFormData(prev => ({
      ...prev,
      [name]: processedValue
    }));
    
    // Limpiar error del campo cuando el usuario empiece a escribir
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ""
      }));
    }
  };

  const handleKeyPress = (e) => {
    // Para el campo de teléfono, prevenir caracteres no numéricos
    if (e.target.name === 'phone') {
      const char = String.fromCharCode(e.which);
      if (!/[0-9]/.test(char)) {
        e.preventDefault();
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      await contactService.createContactForm(formData);
      toast.success("¡Mensaje enviado exitosamente! Te contactaremos pronto.");
      
      // Limpiar el formulario
      setFormData({
        name: "",
        email: "",
        phone: "",
        inquiry: ""
      });
      setErrors({});
    } catch (error) {
      console.error("Error enviando mensaje:", error);
      toast.error("Error al enviar el mensaje. Por favor, inténtalo de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="contact-us" className="c-wrapper">
      <div className="paddings innerWidth flexCenter c-container">
        {/* left side */}
        <div className="flexColStart c-left">
          <span className="orangeText">Contacto</span>
          <span className="primaryText">Rellena el formulario y contactanos facilmente</span>
          <span className="secondaryText">
            Siempre estamos listos para ayudarte proporcionando la mejor experiencia en reserva de turnos. Creemos que una buena organización puede mejorar tu vida.
          </span>
          <form className="contact-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <input 
                type="text" 
                name="name" 
                placeholder="Nombre Completo" 
                value={formData.name}
                onChange={handleInputChange}
                className={errors.name ? "error" : ""}
              />
              {errors.name && <span className="error-message">{errors.name}</span>}
            </div>
            
            <div className="form-group">
              <input 
                type="email" 
                name="email" 
                placeholder="Email" 
                value={formData.email}
                onChange={handleInputChange}
                className={errors.email ? "error" : ""}
              />
              {errors.email && <span className="error-message">{errors.email}</span>}
            </div>
            
            <div className="form-group">
              <input 
                type="tel" 
                name="phone" 
                placeholder="Teléfono (opcional)" 
                value={formData.phone}
                onChange={handleInputChange}
                onKeyPress={handleKeyPress}
                className={errors.phone ? "error" : ""}
              />
              {errors.phone && <span className="error-message">{errors.phone}</span>}
            </div>
            
            <div className="form-group">
              <textarea 
                name="inquiry" 
                placeholder="Consulta" 
                value={formData.inquiry}
                onChange={handleInputChange}
                className={errors.inquiry ? "error" : ""}
                rows="4"
              />
              {errors.inquiry && <span className="error-message">{errors.inquiry}</span>}
            </div>
            
            <button type="submit" disabled={loading}>
              {loading ? "Enviando..." : "Enviar"}
            </button>
          </form>
        </div>

        {/* right side */}
        <div className="flexEnd c-right">
          <div className="image-container">
            <img src="/Contacto.jpg" alt="" />
          </div>
        </div>
      </div>
    </div>
  );
};


export default Contact;
