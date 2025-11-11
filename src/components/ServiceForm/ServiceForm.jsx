import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import FormInput from "../FormInput/FormInput";
import FormTextArea from "../FormTextArea/FormTextArea";
import FormStep from "../FormStep/FormStep";
import "./ServiceForm.css";
import { useCompanyContext } from "../../context/CompanyContext";
import { useConfirm } from "../../hooks/useConfirm";

// Esquema de validación para el servicio
const serviceSchema = z.object({
  name: z.string().min(3, "El nombre debe tener al menos 3 caracteres"),
  description: z.string().min(10, "La descripción debe tener al menos 10 caracteres"),
  price: z.coerce.number().min(1, "El precio debe ser mayor a 0"),
  durationMinutes: z.coerce.number().min(5, "La duración mínima es de 5 minutos").max(480, "La duración máxima es de 8 horas (480 minutos)")
});

const ServiceForm = ({ service, onSave, onCancel, onDelete }) => {
  const { companyDetails } = useCompanyContext();
  const { confirm, ConfirmModal } = useConfirm();
  const isEditing = !!service?.id;

  const { register, handleSubmit, formState: { errors }, reset } = useForm({
    resolver: zodResolver(serviceSchema),
    defaultValues: service || {
      name: "",
      description: "",
      price: "",
      durationMinutes: ""
    }
  });

  useEffect(() => {
    if (service) {
      reset(service);
    }
  }, [service, reset]);
  const handleDeleteService = async (serviceId) => {
    await confirm(
      "¿Estás seguro de que deseas eliminar este servicio?",
      async () => {
        if (onDelete) {
          await onDelete(serviceId);
        }
      }
    );
  };
  const onSubmit = (data) => {
    // Si estamos editando, incluir el ID
    if (isEditing) {
      data.id = service.id;
    }
    
    // Añadir el ID de la empresa
    data.companyId = companyDetails.companyId;
    
    onSave(data);
  };

  return (
    <div className="service-form-container">
      <form onSubmit={handleSubmit(onSubmit)} className="service-form">
        <FormStep title={isEditing ? "Editar Servicio" : "Crear Nuevo Servicio"}>
          <FormInput
            register={register}
            name="name"
            label="Nombre del Servicio"
            placeholder="Ej: Corte de Cabello"
            error={errors.name}
          />

          <FormTextArea
            register={register}
            name="description"
            label="Descripción del Servicio"
            placeholder="Describe los detalles del servicio que ofreces"
            error={errors.description}
          />

          <FormInput
            register={register}
            name="price"
            label="Precio del Servicio"
            type="number"
            placeholder="Ej: 1500"
            error={errors.price}
          />

          <FormInput
            register={register}
            name="durationMinutes"
            label="Duración del Servicio (minutos)"
            type="number"
            placeholder="Ej: 30"
            error={errors.durationMinutes}
          />

          <div className="form-buttons">
            <button 
              type="button" 
              className="service-cancel-btn" 
              onClick={onCancel}
            >
              Cancelar
            </button>
            
            <button 
              type="submit" 
              className="service-save-btn"
            >
              Guardar
            </button>
            
            {isEditing && (
              <button 
                type="button" 
                className="service-delete-btn" 
                onClick={() => handleDeleteService(service.id)}
              >
                Eliminar
              </button>
            )}
          </div>
        </FormStep>
      </form>
      <ConfirmModal />
    </div>
  );
};

export default ServiceForm;