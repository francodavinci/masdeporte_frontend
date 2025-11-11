import { useAuth0 } from "@auth0/auth0-react";
import React, { useContext, useState } from "react";
import UserDetailContext from "../../context/UserDetailContext";
import useProperties from "../../hooks/useProperties.jsx";
import { useMutation } from "react-query";
import { toast } from "react-toastify";
import { createResidency } from "../../utils/api";
import "./Facilities.css";

const Facilities = ({
  prevStep,
  propertyDetails,
  setPropertyDetails,
  setOpened,
  setActiveStep,
}) => {
  const [formData, setFormData] = useState({
    bedrooms: propertyDetails.facilities?.bedrooms || 0,
    parkings: propertyDetails.facilities?.parkings || 0,
    bathrooms: propertyDetails.facilities?.bathrooms || 0,
  });
  
  const [errors, setErrors] = useState({});

  const validate = () => {
    const newErrors = {};
    
    if (formData.bedrooms < 1) {
      newErrors.bedrooms = "Debe tener al menos una habitación";
    }
    
    if (formData.bathrooms < 1) {
      newErrors.bathrooms = "Debe tener al menos un baño";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field, value) => {
    const numValue = Math.max(0, parseInt(value) || 0);
    setFormData(prev => ({
      ...prev,
      [field]: numValue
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
        facilities: formData
      }));
      mutate();
    }
  };

  // ==================== upload logic
  const { user } = useAuth0();
  const {
    userDetails: { token },
  } = useContext(UserDetailContext);
  const { refetch: refetchProperties } = useProperties();

  const { mutate, isLoading } = useMutation({
    mutationFn: () => createResidency({
      ...propertyDetails, 
      facilities: formData,
    }, token),
    onError: ({ response }) => toast.error(response.data.message, { position: "bottom-right" }),
    onSettled: () => {
      toast.success("Propiedad agregada exitosamente", { position: "bottom-right" });
      setPropertyDetails({
        title: "",
        description: "",
        price: 0,
        country: "",
        city: "",
        address: "",
        image: null,
        facilities: {
          bedrooms: 0,
          parkings: 0,
          bathrooms: 0,
        },
        userEmail: user?.email,
      });
      setOpened(false);
      setActiveStep(0);
      refetchProperties();
    }
  });

  return (
    <div className="facilities-container">
      <form onSubmit={handleSubmit} className="facilities-form">
        <div className="form-group">
          <label htmlFor="bedrooms" className="form-label">
            Número de Habitaciones <span className="required">*</span>
          </label>
          <input
            type="number"
            id="bedrooms"
            value={formData.bedrooms}
            onChange={(e) => handleInputChange("bedrooms", e.target.value)}
            className={`form-input ${errors.bedrooms ? "error" : ""}`}
            min="0"
            step="1"
          />
          {errors.bedrooms && <span className="error-message">{errors.bedrooms}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="parkings" className="form-label">
            Número de Estacionamientos
          </label>
          <input
            type="number"
            id="parkings"
            value={formData.parkings}
            onChange={(e) => handleInputChange("parkings", e.target.value)}
            className="form-input"
            min="0"
            step="1"
          />
        </div>

        <div className="form-group">
          <label htmlFor="bathrooms" className="form-label">
            Número de Baños <span className="required">*</span>
          </label>
          <input
            type="number"
            id="bathrooms"
            value={formData.bathrooms}
            onChange={(e) => handleInputChange("bathrooms", e.target.value)}
            className={`form-input ${errors.bathrooms ? "error" : ""}`}
            min="0"
            step="1"
          />
          {errors.bathrooms && <span className="error-message">{errors.bathrooms}</span>}
        </div>

        <div className="form-actions">
          <button 
            type="button" 
            onClick={prevStep}
            className="btn btn-outline"
            disabled={isLoading}
          >
            Anterior
          </button>
          <button 
            type="submit"
            className="btn btn-success"
            disabled={isLoading}
          >
            {isLoading ? "Enviando..." : "Agregar Propiedad"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Facilities;
