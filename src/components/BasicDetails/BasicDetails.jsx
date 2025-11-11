import React, { useState } from "react";
import { validateString } from "../../utils/common";
import "./BasicDetails.css";

const BasicDetails = ({ prevStep, nextStep, propertyDetails, setPropertyDetails }) => {
  const [formData, setFormData] = useState({
    title: propertyDetails.title || "",
    description: propertyDetails.description || "",
    price: propertyDetails.price || "",
  });
  
  const [errors, setErrors] = useState({});

  const validate = () => {
    const newErrors = {};
    
    if (!validateString(formData.title)) {
      newErrors.title = "El título es requerido";
    }
    
    if (!validateString(formData.description)) {
      newErrors.description = "La descripción es requerida";
    }
    
    if (!formData.price || formData.price < 1000) {
      newErrors.price = "El precio debe ser mayor a 999 dólares";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Limpiar error del campo cuando el usuario empiece a escribir
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ""
      }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (validate()) {
      setPropertyDetails(prev => ({
        ...prev,
        title: formData.title,
        description: formData.description,
        price: Number(formData.price)
      }));
      nextStep();
    }
  };

  return (
    <div className="basic-details-container">
      <form onSubmit={handleSubmit} className="basic-details-form">
        <div className="form-group">
          <label htmlFor="title" className="form-label">
            Título <span className="required">*</span>
          </label>
          <input
            type="text"
            id="title"
            value={formData.title}
            onChange={(e) => handleInputChange("title", e.target.value)}
            className={`form-input ${errors.title ? "error" : ""}`}
            placeholder="Nombre de la propiedad"
          />
          {errors.title && <span className="error-message">{errors.title}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="description" className="form-label">
            Descripción <span className="required">*</span>
          </label>
          <textarea
            id="description"
            value={formData.description}
            onChange={(e) => handleInputChange("description", e.target.value)}
            className={`form-textarea ${errors.description ? "error" : ""}`}
            placeholder="Descripción de la propiedad"
            rows={4}
          />
          {errors.description && <span className="error-message">{errors.description}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="price" className="form-label">
            Precio <span className="required">*</span>
          </label>
          <input
            type="number"
            id="price"
            value={formData.price}
            onChange={(e) => handleInputChange("price", e.target.value)}
            className={`form-input ${errors.price ? "error" : ""}`}
          placeholder="1000"
            min="0"
            step="1"
          />
          {errors.price && <span className="error-message">{errors.price}</span>}
        </div>

        <div className="form-actions">
          <button 
            type="button" 
            onClick={prevStep}
            className="btn btn-outline"
          >
            Anterior
          </button>
          <button 
            type="submit"
            className="btn btn-primary"
          >
            Siguiente Paso
          </button>
        </div>
      </form>
    </div>
  );
};

export default BasicDetails;
