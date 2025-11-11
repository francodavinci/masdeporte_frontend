import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import "./ServicesList.css";
import { useCompanyContext } from "../../context/CompanyContext";
import { providerService } from "../../services/providerService";
import { useConfirm } from "../../hooks/useConfirm";
import { toast } from "react-toastify";
import ServiceForm from "../ServiceForm/ServiceForm";

const ServicesList = () => {
  const { confirm, ConfirmModal } = useConfirm();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedService, setSelectedService] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const { companyDetails } = useCompanyContext();
  const navigate = useNavigate();
  const hasLoaded = useRef(false);

  useEffect(() => {
    if (!hasLoaded.current) {
      hasLoaded.current = true;
      loadServices();
    }
  }, []);

  const loadServices = async () => {
    try {
      setLoading(true);
      const { data } = await providerService.getCompanyServices();
      setServices(data);
    } catch (error) {
      console.error("Error al cargar los servicios:", error);
      toast.error("Error al cargar los servicios");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateService = () => {
    if (services.length >= 3) {
      toast.error("No puedes crear más de 3 servicios. Elimina uno existente para crear uno nuevo.");
      return;
    }
    setSelectedService(null);
    setShowForm(true);
  };

  const handleEditService = (service) => {
    setSelectedService(service);
    setShowForm(true);
  };

  const handleSaveService = async (serviceData) => {
    try {
      setLoading(true);
      if (serviceData.id) {
        await providerService.updateService(serviceData.id, serviceData);
        toast.success("Servicio actualizado correctamente");
      } else {
        if (services.length >= 3) {
          toast.error("No puedes crear más de 3 servicios. Elimina uno existente para crear uno nuevo.");
          setLoading(false);
          return;
        }
        await providerService.createService(serviceData);
        toast.success("Servicio creado correctamente");
      }
      await loadServices();
      setShowForm(false);
    } catch (error) {
      console.error("Error al guardar el servicio:", error);
      if (error.response && error.response.status === 400 && 
          error.response.data && error.response.data.includes("límite")) {
        toast.error("Has alcanzado el límite de 3 servicios. Elimina uno existente para crear uno nuevo.");
      } else {
        toast.error("Error al guardar el servicio");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteService = async (serviceId) => {
    try {
      setLoading(true);
      await providerService.deleteService(serviceId);
      toast.success("Servicio eliminado correctamente");
      await loadServices();
      setShowForm(false);
    } catch (error) {
      console.error("Error al eliminar el servicio:", error);
      toast.error("Error al eliminar el servicio");
    } finally {
      setLoading(false);
    }
  };

  const handleCancelForm = () => {
    setShowForm(false);
  };

  if (loading && !showForm) {
    return <div className="loading">Cargando servicios...</div>;
  }

  if (showForm) {
    return (
      <ServiceForm 
        service={selectedService}
        onSave={handleSaveService}
        onCancel={handleCancelForm}
        onDelete={handleDeleteService}
      />
    );
  }

  return (
    <div className="services-list-container">
      <div className="services-header">
        <h2>Servicios</h2>
        {services.length < 3 && services.length != 0 && (
          <button 
            className="create-service-button"
            onClick={handleCreateService}
          >
            Crear Nuevo Servicio
          </button>
        )}
      </div>

      {services.length === 0 ? (
        <div className="no-services">
          <p>No tienes servicios registrados.</p>
          <button 
            className="create-first-service-button"
            onClick={handleCreateService}
          >
            Crear tu primer servicio
          </button>
        </div>
      ) : (
        <div className="services-grid">
          {services.map(service => (
            <div 
              key={service.id} 
              className="service-card"
              onClick={() => handleEditService(service)}
            >
              <div className="service-card-inner">
                <div className="service-card-header">
                  <h3 className="service-title">{service.name}</h3>
                </div>
                <p className="service-description">{service.description}</p>
                <div className="service-card-footer">
                  <span className="chip chip-price">${service.price}</span>
                  <span className="chip chip-duration">{service.durationMinutes} min</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      
      {services.length >= 3 && (
        <div className="limit-message">
          <p>Has alcanzado el límite de 3 servicios. Para crear uno nuevo, elimina uno existente.</p>
        </div>
      )}
      
      <ConfirmModal />
    </div>
  );
};

export default ServicesList;