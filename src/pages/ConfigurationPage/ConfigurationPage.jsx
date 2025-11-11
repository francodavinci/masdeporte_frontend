import React, { useState, useEffect } from "react";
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
// Removido useCompany - ahora recibe company como prop
import CompanyStatusToggle from "../../components/CompanyStatusToggle/CompanyStatusToggle";
import "./ConfigurationPage.css";

const ConfigurationPage = ({ company }) => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1); // Empezar en el paso 1
  const [loading, setLoading] = useState(true);

  const {
    register,
    handleSubmit,
    formState: { errors },
    trigger,
    setValue,
    getValues,
    watch,
    reset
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
    { id: 2, title: "Configuración de Turnos", component: SchedulingForm },
    { id: 3, title: "Horarios de Atención", component: BusinessHoursForm },
    { id: 4, title: "Configuración de Turnos", component: TurnSettingsForm }
  ];

  // Cargar datos de la empresa cuando esté disponible
  useEffect(() => {
    if (company) {
      console.log("Company data received:", company);
      loadCompanyData();
    }
  }, [company]);

  const loadCompanyData = () => {
    if (!company) return;

    try {
      console.log("Datos de la empresa a cargar:", company);

      // Procesar workingDays - puede venir como array de strings o como objeto
      let workingDays = company.businessHours.reduce((acc, dayObject) => {
        acc[dayObject.day.toLowerCase()] = true;
        return acc;
      }, {
        monday: false,
        tuesday: false,
        wednesday: false,
        thursday: false,
        friday: false,
        saturday: false,
        sunday: false
      });

      if (company.workingDays) {
        if (Array.isArray(company.workingDays)) {
          // Si viene como array de strings
          company.workingDays.forEach(day => {
            const dayLower = day.toLowerCase();
            if (workingDays.hasOwnProperty(dayLower)) {
              workingDays[dayLower] = true;
            }
          });
        } else if (typeof company.workingDays === 'object') {
          // Si viene como objeto
          workingDays = { ...workingDays, ...company.workingDays };
        }
      }

      // Procesar businessHours - convertir de HH:mm:ss a HH:mm
      let hours = {
        same: { open: "", close: "" },
        monday: { open: "", close: "" },
        tuesday: { open: "", close: "" },
        wednesday: { open: "", close: "" },
        thursday: { open: "", close: "" },
        friday: { open: "", close: "" },
        saturday: { open: "", close: "" },
        sunday: { open: "", close: "" }
      };

      if (company.businessHours && Array.isArray(company.businessHours)) {
        // Convertir de HH:mm:ss a HH:mm y mapear a los días
        company.businessHours.forEach(schedule => {
          const dayLower = schedule.day.toLowerCase();
          if (hours.hasOwnProperty(dayLower)) {
            // Convertir de "10:20:00" a "10:20"
            const openTime = schedule.openTime ? schedule.openTime.substring(0, 5) : "";
            const closeTime = schedule.closeTime ? schedule.closeTime.substring(0, 5) : "";
            
            hours[dayLower] = {
              open: openTime,
              close: closeTime
            };
          }
        });

        // Si todos los días tienen el mismo horario, establecer en 'same'
        const allDays = Object.keys(hours).filter(day => day !== 'same');
        const workingDaysList = allDays.filter(day => workingDays[day]);
        
        if (workingDaysList.length > 0) {
          const firstWorkingDay = workingDaysList[0];
          const firstDayHours = hours[firstWorkingDay];
          
          if (firstDayHours.open && firstDayHours.close) {
            const allSameHours = workingDaysList.every(day => 
              hours[day].open === firstDayHours.open && 
              hours[day].close === firstDayHours.close
            );
            
            if (allSameHours) {
              hours.same = { ...firstDayHours };
              console.log("Todos los días tienen el mismo horario, estableciendo en 'same':", firstDayHours);
            }
          }
        }
      } else if (company.hours) {
        // Si viene como objeto directo
        hours = { ...hours, ...company.hours };
      }

      // Determinar si todos los días de trabajo tienen el mismo horario
      const workingDaysList = Object.keys(workingDays).filter(day => workingDays[day]);
      let allSameHours = false;
      
      if (workingDaysList.length > 0 && hours.same.open && hours.same.close) {
        allSameHours = true;
      }

      // Mapear los datos de la empresa al formulario
      const formData = {
        category: company.category || "",
        businessName: company.companyName || company.name || "",
        urlSlug: company.urlSlug || "",
        phone: company.phone || "",
        address: company.address || "",
        latitude: company.latitude || "",
        longitude: company.longitude || "",
        logoFile: null, // No cargamos archivos existentes
        workingDays: workingDays,
        minAdvanceDays: company.minAdvanceDays || 0,
        maxAdvanceDays: company.maxAdvanceDays || 30,
        hasTimeBetweenTurns: company.hasTimeBetweenTurns ? "yes" : "no",
        minutesBetweenTurns: company.minutesBetweenTurns || 0,
        cancellationHours: company.cancellationHours || 24,
        sameHoursForAllDays: allSameHours || company.sameHoursForAllDays !== false,
        hours: hours
      };

      console.log("Datos procesados para el formulario:", formData);

      // Usar setTimeout para asegurar que los componentes se rendericen primero
      setTimeout(() => {
        // Establecer campos básicos primero
        setValue("category", formData.category);
        setValue("businessName", formData.businessName);
        setValue("urlSlug", formData.urlSlug);
        setValue("phone", formData.phone);
        setValue("address", formData.address);
        setValue("latitude", formData.latitude);
        setValue("longitude", formData.longitude);
        
        // Establecer workingDays ANTES que hours para que BusinessHoursForm pueda leerlos
        setValue("workingDays", formData.workingDays);
        console.log("Working days establecidos:", formData.workingDays);
        
        // Establecer configuración de turnos
        setValue("minAdvanceDays", formData.minAdvanceDays);
        setValue("maxAdvanceDays", formData.maxAdvanceDays);
        setValue("hasTimeBetweenTurns", formData.hasTimeBetweenTurns);
        setValue("minutesBetweenTurns", formData.minutesBetweenTurns);
        setValue("cancellationHours", formData.cancellationHours);
        
        // Establecer configuración de horarios
        setValue("sameHoursForAllDays", formData.sameHoursForAllDays);
        console.log("Same hours for all days:", formData.sameHoursForAllDays);
        
        // Establecer hours después de workingDays con un pequeño delay adicional
        setTimeout(() => {
          setValue("hours", formData.hours);
          console.log("Hours establecidos:", formData.hours);
          
          // Forzar re-render de los componentes
          setValue("sameHoursForAllDays", formData.sameHoursForAllDays, { shouldValidate: true });
          
          console.log("Valores establecidos en el formulario", formData);
          setLoading(false);
        }, 50);
      }, 100);
    } catch (error) {
      console.error("Error al cargar datos de la empresa:", error);
      toast.error("Error al cargar los datos de la empresa");
      setLoading(false);
    }
  };

  const validateStep = async (step) => {
    let fields = [];
    const sameHoursForAllDays = watch("sameHoursForAllDays");
    
    switch (step) {
      case 1:
        fields = ["category"];
        break;
      case 2:
        fields = ["workingDays", "minAdvanceDays", "maxAdvanceDays"];
        break;
      case 3:
        fields = sameHoursForAllDays 
          ? ["hours.same.open", "hours.same.close"] 
          : Object.keys(getValues("workingDays"))
              .filter(day => getValues(`workingDays.${day}`))
              .flatMap(day => [`hours.${day}.open`, `hours.${day}.close`]);
        break;
      case 4:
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

    // No hay validación adicional de slug ya que no se puede modificar en configuración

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

      // Llamar al servicio para actualizar la empresa
      const response = await providerService.updateCompany(company.id, data);
      
      toast.success("Datos actualizados exitosamente");
      
      // Recargar la página para ver los cambios
      setTimeout(() => {
        window.location.reload();
      }, 1500); // Esperar 1.5 segundos para que se vea el toast
    } catch (error) {
      console.error("Error en onSubmit:", error);
      toast.error("Error al actualizar: " + (error.message || "Ocurrió un error inesperado"));
    }
  };

  const CurrentStepComponent = steps[currentStep - 1].component;

  if (loading) {
    return (
      <div className="configuration-page">
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Cargando configuración...</p>
        </div>
      </div>
    );
  }

  if (!company) {
    return (
      <div className="configuration-page">
        <div className="error-state">
          <h3>No se encontró la empresa</h3>
          <p>No se pudo cargar la información de la empresa</p>
        </div>
      </div>
    );
  }

  return (
    <div className="configuration-page">
      <CompanyStatusToggle />
      
      <div className="section-separator">
        <div className="separator-line"></div>
        <div className="separator-text">Configuración del Negocio</div>
        <div className="separator-line"></div>
      </div>
      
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
        className="configuration-form" 
        onSubmit={handleSubmit(onSubmit)}
        noValidate
      >
        <h2>Configuración del Negocio</h2>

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
                console.log("Botón Actualizar clickeado");
                onSubmit(getValues());
              }}
            >
              Actualizar
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default ConfigurationPage;
