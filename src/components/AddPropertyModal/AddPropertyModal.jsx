import React, { useState } from "react";
import AddLocation from "../AddLocation/AddLocation";
import { useAuth0 } from "@auth0/auth0-react";
import UploadImage from "../UploadImage/UploadImage";
import BasicDetails from "../BasicDetails/BasicDetails";
import Facilities from "../Facilities/Facilities";
import "./AddPropertyModal.css";

const AddPropertyModal = ({ opened, setOpened }) => {
  const [active, setActive] = useState(0);
  const { user } = useAuth0();

  const [propertyDetails, setPropertyDetails] = useState({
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

  const steps = [
    {
      label: "Ubicación",
      description: "Dirección",
      component: AddLocation
    },
    {
      label: "Imágenes",
      description: "Subir foto",
      component: UploadImage
    },
    {
      label: "Detalles",
      description: "Información básica",
      component: BasicDetails
    },
    {
      label: "Instalaciones",
      description: "Características",
      component: Facilities
    }
  ];

  const nextStep = () => {
    setActive((current) => (current < 3 ? current + 1 : current));
  };

  const prevStep = () => {
    setActive((current) => (current > 0 ? current - 1 : current));
  };

  const closeModal = () => {
    setOpened(false);
    setActive(0);
  };

  const renderStepContent = () => {
    const StepComponent = steps[active].component;
    
    switch (active) {
      case 0:
  return (
          <StepComponent
              nextStep={nextStep}
              propertyDetails={propertyDetails}
              setPropertyDetails={setPropertyDetails}
            />
        );
      case 1:
        return (
          <StepComponent
              prevStep={prevStep}
              nextStep={nextStep}
              propertyDetails={propertyDetails}
              setPropertyDetails={setPropertyDetails}
            />
        );
      case 2:
        return (
          <StepComponent
              prevStep={prevStep}
              nextStep={nextStep}
              propertyDetails={propertyDetails}
              setPropertyDetails={setPropertyDetails}
            />
        );
      case 3:
        return (
          <StepComponent
              prevStep={prevStep}
              propertyDetails={propertyDetails}
              setPropertyDetails={setPropertyDetails}
              setOpened={setOpened}
              setActiveStep={setActive}
            />
        );
      default:
        return null;
    }
  };

  if (!opened) return null;

  return (
    <div className="modal-overlay" onClick={closeModal}>
      <div className="modal-content large" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Agregar Nueva Propiedad</h2>
          <button className="modal-close" onClick={closeModal}>✕</button>
        </div>
        
        <div className="modal-body">
          {/* Custom Stepper */}
          <div className="stepper-container">
            <div className="stepper-header">
              {steps.map((step, index) => (
                <div
                  key={index}
                  className={`step ${index === active ? 'active' : ''} ${index < active ? 'completed' : ''}`}
                  onClick={() => index <= active && setActive(index)}
                >
                  <div className="step-number">
                    {index < active ? '✓' : index + 1}
                  </div>
                  <div className="step-content">
                    <div className="step-label">{step.label}</div>
                    <div className="step-description">{step.description}</div>
                  </div>
                  {index < steps.length - 1 && (
                    <div className={`step-connector ${index < active ? 'completed' : ''}`}></div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Step Content */}
          <div className="step-content-container">
            {renderStepContent()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddPropertyModal;
