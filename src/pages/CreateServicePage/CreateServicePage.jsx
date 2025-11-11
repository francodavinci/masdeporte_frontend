import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";
import CategoryForm from "../../components/CategoryForm/CategoryForm";
import BusinessForm from "../../components/BusinessForm/BusinessForm";
import SchedulingForm from "../../components/SchedulingForm/SchedulingForm";
import BusinessHoursForm from "../../components/BusinessHoursForm/BusinessHoursForm";
import TurnSettingsForm from "../../components/TurnSettingsForm/TurnSettingsForm";
import { businessSchema } from "../../utils/schemas/businessSchemas";
import { checkCompanySlugExists } from "../../utils/api";
import { providerService } from "../../services/providerService";
import "./CreateServicePage.css";

const CreateServicePage = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);

  const {
    register,
    handleSubmit,
    formState: { errors },
    trigger,
    setValue,
    getValues,
    watch
  } = useForm({
    resolver: zodResolver(businessSchema),
    defaultValues: {
      category: "",
      businessName: "",
      urlSlug: "",
      phone: "",
      address: "",
      latitude: "",
      longitude: "",
      logoFile: null,
      workingDays: {
        monday: false,
        tuesday: false,
        wednesday: false,
        thursday: false,
        friday: false,
        saturday: false,
        sunday: false
      },
      minAdvanceDays: 0,
      maxAdvanceDays: 30,
      hasTimeBetweenTurns: "no",
      minutesBetweenTurns: 0,
      cancellationHours: 24,
      sameHoursForAllDays: true,
      hours: {
        same: {
          open: "",
          close: ""
        },
        monday: { open: "", close: "" },
        tuesday: { open: "", close: "" },
        wednesday: { open: "", close: "" },
        thursday: { open: "", close: "" },
        friday: { open: "", close: "" },
        saturday: { open: "", close: "" },
        sunday: { open: "", close: "" }
      }
    }
  });

  const steps = [
    { id: 1, title: "Categoría", component: CategoryForm },
    { id: 2, title: "Información del Negocio", component: BusinessForm },
    { id: 3, title: "Configuración de Turnos", component: SchedulingForm },
    { id: 4, title: "Horarios de Atención", component: BusinessHoursForm },
    { id: 5, title: "Configuración de Turnos", component: TurnSettingsForm }
  ];

  const validateStep = async (step) => {
    let fields = [];
    const sameHoursForAllDays = watch("sameHoursForAllDays");
    
    switch (step) {
      case 1:
        fields = ["category"];
        break;
      case 2:
        fields = ["businessName", "urlSlug", "phone", "address", "latitude", "longitude", "logoFile"];
        break;
      case 3:
        fields = ["workingDays", "minAdvanceDays", "maxAdvanceDays"];
        break;
      case 4:
        fields = sameHoursForAllDays 
          ? ["hours.same.open", "hours.same.close"] 
          : Object.keys(getValues("workingDays"))
              .filter(day => getValues(`workingDays.${day}`))
              .flatMap(day => [`hours.${day}.open`, `hours.${day}.close`]);
        break;
      case 5:
        fields = ["hasTimeBetweenTurns", "cancellationHours"];
        if (getValues("hasTimeBetweenTurns") === "yes") {
          fields.push("minutesBetweenTurns");
        }
        break;
    }

    console.log(`Validando paso ${step}, campos:`, fields);
    const isValid = await trigger(fields);
    console.log(`Resultado validación paso ${step}:`, isValid);
    
    if (!isValid) {
      toast.error("Por favor complete todos los campos requeridos correctamente");
      return false;
    }

    // Validación adicional: bloquear si el slug ya existe
    if (step === 2) {
      try {
        const urlSlug = getValues("urlSlug");
        if (urlSlug) {
          const { exists } = await checkCompanySlugExists(urlSlug);
          if (exists) {
            toast.error("Este URL ya está en uso");
            return false;
          }
        }
      } catch (e) {
        // Si hay error de red, no bloquear aquí
      }

      // Validación adicional: verificar que se haya seleccionado una dirección válida
      const latitude = getValues("latitude");
      const longitude = getValues("longitude");
      const address = getValues("address");
      
      if (!latitude || !longitude || !address) {
        toast.error("Debe seleccionar una dirección válida del autocompletado");
        return false;
      }
    }

    return true;
  };

  const handleNext = async () => {
    const isValid = await validateStep(currentStep);
    if (isValid) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handleBack = () => {
    setCurrentStep(prev => prev - 1);
  };

  const onSubmit = async (data) => {
    try {
      // Validar el último paso antes de enviar
      const isLastStepValid = await validateStep(currentStep);
      console.log("¿Es válido el último paso?", isLastStepValid);
      
      if (!isLastStepValid) return;
      
      console.log("Datos del formulario:", data);

      // Llamar al servicio para crear la empresa
      const response = await providerService.createCompany(data);
      
      toast.success("Negocio registrado exitosamente");
      navigate("/congrats", { 
        state: { businessData: data, responseData: response }
      });
    } catch (error) {
      console.error("Error en onSubmit:", error);
      toast.error("Error al registrar: " + (error.message || "Ocurrió un error inesperado"));
    }
  };

  const CurrentStepComponent = steps[currentStep - 1].component;

  return (
    <div className="create-service-container">
      <div className="steps-container">
        {steps.map((step) => (
          <div
            key={step.id}
            className={`step ${currentStep === step.id ? "active" : ""} ${currentStep > step.id ? "completed" : ""
              }`}
          >
            <div className="step-number">{step.id}</div>
            <div className="step-title">{step.title}</div>
          </div>
        ))}
      </div>

      <form 
        className="create-service-form" 
        onSubmit={handleSubmit(onSubmit)}
        noValidate
      >
        <h2>Registro de Negocio</h2>

        <CurrentStepComponent
          register={register}
          errors={errors}
          setValue={setValue}
          watch={watch}
        />

        <div className="form-actions">
          {currentStep > 1 && (
            <button type="button" onClick={handleBack} className="back-button">
              Atrás
            </button>
          )}
          {currentStep < steps.length ? (
            <button type="button" onClick={handleNext} className="next-button">
              Siguiente
            </button>
          ) : (
            <button 
              type="button" 
              className="submit-button"
              onClick={() => {
                console.log("Botón Registrar clickeado");
                onSubmit(getValues());
              }}
            >
              Registrar
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default CreateServicePage;