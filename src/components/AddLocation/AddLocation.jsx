import React, { useState } from "react";
import { validateString } from "../../utils/common";
import useCountries from "../../hooks/useCountries";
import Map from "../Map/Map";
import "./AddLocation.css";

const AddLocation = ({ propertyDetails, setPropertyDetails, nextStep }) => {
  const { getAll } = useCountries();
  
  const [formData, setFormData] = useState({
    country: propertyDetails?.country || "",
    city: propertyDetails?.city || "",
    address: propertyDetails?.address || "",
  });
  
  const [errors, setErrors] = useState({});

  const validate = () => {
    const newErrors = {};
    
    if (!validateString(formData.country)) {
      newErrors.country = "El país es requerido";
    }
    
    if (!validateString(formData.city)) {
      newErrors.city = "La ciudad es requerida";
    }
    
    if (!validateString(formData.address)) {
      newErrors.address = "La dirección es requerida";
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
        country: formData.country,
        city: formData.city,
        address: formData.address
      }));
      nextStep();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="add-location-form">
      <div className="form-content">
        {/* Left side - Form inputs */}
        <div className="form-inputs">
          {/* Country Select */}
          <div className="form-group">
            <label htmlFor="country" className="form-label">
              País <span className="required">*</span>
            </label>
            <select
              id="country"
              value={formData.country}
              onChange={(e) => handleInputChange("country", e.target.value)}
              className={`form-select ${errors.country ? "error" : ""}`}
            >
              <option value="">Selecciona un país</option>
              {getAll().map(country => (
                <option key={country.value} value={country.value}>
                  {country.label}
                </option>
              ))}
            </select>
            {errors.country && <span className="error-message">{errors.country}</span>}
          </div>

          {/* City Input */}
          <div className="form-group">
            <label htmlFor="city" className="form-label">
              Ciudad <span className="required">*</span>
            </label>
            <input
              type="text"
              id="city"
              value={formData.city}
              onChange={(e) => handleInputChange("city", e.target.value)}
              className={`form-input ${errors.city ? "error" : ""}`}
              placeholder="Ingresa la ciudad"
            />
            {errors.city && <span className="error-message">{errors.city}</span>}
          </div>

          {/* Address Input */}
          <div className="form-group">
            <label htmlFor="address" className="form-label">
              Dirección <span className="required">*</span>
            </label>
            <input
              type="text"
              id="address"
              value={formData.address}
              onChange={(e) => handleInputChange("address", e.target.value)}
              className={`form-input ${errors.address ? "error" : ""}`}
              placeholder="Ingresa la dirección completa"
            />
            {errors.address && <span className="error-message">{errors.address}</span>}
          </div>
        </div>

        {/* Right side - Map */}
        <div className="map-container">
          <Map 
            address={formData.address} 
            city={formData.city} 
            country={formData.country} 
          />
        </div>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary">
          Siguiente Paso
        </button>
      </div>
    </form>
  );
};

export default AddLocation;
