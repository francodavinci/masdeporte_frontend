import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { Calendar } from "react-calendar";
import "react-calendar/dist/Calendar.css";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import ServiceCard from "../../components/ServiceCard/ServiceCard";
import TimeSlotSelector from "../../components/TimeSlotSelector/TimeSlotSelector";
import BookingForm from "../../components/BookingForm/BookingForm";
import "./CompanyDetail.css";
import { providerService } from "../../services/providerService";
import ErrorPage from "../ErrorPage/ErrorPage";

const CompanyDetail = () => {
  const { urlSlug } = useParams();
  console.log("🔍 CompanyDetail - urlSlug recibido:", urlSlug);
  
  const [company, setCompany] = useState(null);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedService, setSelectedService] = useState(null);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [activeTab, setActiveTab] = useState("info");
  const [errorType, setErrorType] = useState(null);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [slotsError, setSlotsError] = useState(null);

  useEffect(() => {
    console.log("🚀 useEffect ejecutado con urlSlug:", urlSlug);
    
    const fetchCompanyData = async () => {
      console.log("📡 Iniciando fetchCompanyData para:", urlSlug);
      
      try {
        setLoading(true);
        setError(null);
        setErrorType(null);
        
        console.log("🌐 Llamando a providerService.getCompanyBySlug...");
        const response = await providerService.getCompanyBySlug(urlSlug);
        console.log("✅ Respuesta recibida:", response);
        
        if (response.success) {
          const mappedCompany = mapBackendToFrontend(response.data);
          setCompany(mappedCompany);
          
          // Los servicios ya vienen en la respuesta del backend
          if (response.data.services) {
            const mappedServices = response.data.services.map(service => ({
              id: service.id,
              name: service.name,
              description: service.description,
              price: service.price,
              durationMinutes: service.durationMinutes
            }));
            setServices(mappedServices);
          }
        } else {
          if (response.message?.includes("no encontrada") || response.status === 404) {
            setErrorType('not-found');
          } else {
            setErrorType('server-error');
          }
          setError(response.message || "Error al cargar los datos de la empresa");
        }
      } catch (err) {
        console.error("❌ Error en fetchCompanyData:", err);
        
        if (err.response?.status === 404) {
          setErrorType('not-found');
          setError("La empresa que buscas no existe o no está disponible");
        } else if (err.response?.status >= 500) {
          setErrorType('server-error');
          setError("Hay un problema con nuestros servidores. Intenta de nuevo más tarde");
        } else if (err.code === 'NETWORK_ERROR' || !err.response) {
          setErrorType('network-error');
          setError("Problema de conexión. Verifica tu internet e intenta de nuevo");
        } else {
          setErrorType('server-error');
          setError("Error inesperado al cargar la empresa");
        }
      } finally {
        setLoading(false);
      }
    };

    if (urlSlug) {
      console.log("✅ urlSlug existe, ejecutando fetchCompanyData");
      fetchCompanyData();
    } else {
      console.log("❌ urlSlug no existe o está vacío");
      setLoading(false);
      setError("URL de empresa no válida");
    }
  }, [urlSlug]); // Solo depender de urlSlug

  // Función para obtener la fecha mínima permitida
  const getMinDate = () => {
    const today = new Date();
    const minDate = new Date(today);
    minDate.setDate(today.getDate() + company.minAdvanceDays);
    return minDate;
  };

  // Función para obtener la fecha máxima permitida
  const getMaxDate = () => {
    const today = new Date();
    const maxDate = new Date(today);
    maxDate.setDate(today.getDate() + company.maxAdvanceDays);
    return maxDate;
  };

  // Función para verificar si una fecha es seleccionable
  const isDateSelectable = (date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const checkDate = new Date(date);
    checkDate.setHours(0, 0, 0, 0);
    
    // Calcular diferencia en días
    const diffTime = checkDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays >= company.minAdvanceDays && diffDays <= company.maxAdvanceDays;
  };

  // Función para validar si una fecha es válida según las políticas de la empresa
  const isDateValid = (date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const selectedDate = new Date(date);
    selectedDate.setHours(0, 0, 0, 0);
    
    // Calcular diferencia en días
    const diffTime = selectedDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    // Validar días mínimos de anticipación
    if (diffDays < company.minAdvanceDays) {
      return {
        valid: false,
        message: `Debes reservar con al menos ${company.minAdvanceDays} día(s) de anticipación`
      };
    }
    
    // Validar días máximos de anticipación
    if (diffDays > company.maxAdvanceDays) {
      return {
        valid: false,
        message: `No puedes reservar con más de ${company.maxAdvanceDays} días de anticipación`
      };
    }
    
    return { valid: true };
  };

  // Función para obtener disponibilidad
  const fetchAvailability = async (serviceId, date) => {
    try {
      setLoadingSlots(true);
      setSlotsError(null);
      
      // Validar fecha según políticas de la empresa
      const dateValidation = isDateValid(date);
      if (!dateValidation.valid) {
        setAvailableSlots([]);
        setSlotsError(dateValidation.message);
        console.warn("Fecha no válida:", dateValidation.message);
        return;
      }
      
      const dateString = date.toISOString().split("T")[0];
      console.log("📅 Obteniendo disponibilidad para:", { serviceId, date: dateString });
      
      const response = await providerService.getAvailability(serviceId, dateString);
      
      if (response.success) {
        const slots = response.data.availableSlots || [];
          setAvailableSlots(slots);
        
        if (slots.length === 0) {
          setSlotsError("No hay horarios disponibles para esta fecha");
        }
      } else {
        setAvailableSlots([]);
        setSlotsError(response.message || "No hay horarios disponibles");
        console.warn("No hay horarios disponibles:", response.message);
      }
    } catch (err) {
      console.error("Error al cargar horarios:", err);
      setAvailableSlots([]);
      setSlotsError("Error al cargar los horarios disponibles");
    } finally {
      setLoadingSlots(false);
      }
    };

  useEffect(() => {
    if (selectedService && selectedDate) {
      fetchAvailability(selectedService.id, selectedDate);
    }
  }, [selectedService, selectedDate]);

  const handleServiceSelect = (service) => {
    setSelectedService(service);
    setSelectedSlot(null);
    setSlotsError(null);
    if (selectedDate) {
      fetchAvailability(service.id, selectedDate);
    }
  };

  const handleDateChange = (date) => {
    setSelectedDate(date);
    setSelectedSlot(null);
    setSlotsError(null);
    if (selectedService) {
      fetchAvailability(selectedService.id, date);
    }
  };

  const handleSlotSelect = (slot) => {
    setSelectedSlot(slot);
  };

  // Función para obtener todos los días con su estado (abierto/cerrado)
  const getAllDaysWithStatus = () => {
    if (!company || !company.businessHours) return [];
    
    const allDays = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];
    
    return allDays.map(day => {
      const businessHour = company.businessHours.find(bh => bh.day === day);
      
      if (businessHour && businessHour.workingDay) {
        return {
          dayName: getDayName(day),
          isOpen: true,
          openTime: businessHour.openTime,
          closeTime: businessHour.closeTime
        };
      } else {
        return {
          dayName: getDayName(day),
          isOpen: false,
          openTime: null,
          closeTime: null
        };
      }
    });
  };

  const sliderSettings = {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 5000,
    pauseOnHover: true
  };

  const mapBackendToFrontend = (backendData) => {
    return {
      id: backendData.id,
      name: backendData.name,
      category: backendData.category || "Sin categoría",
      urlSlug: backendData.urlSlug,
      logoUrl: backendData.logoUrl || null,
      address: backendData.address || "Dirección no disponible",
      phone: backendData.phone || "Teléfono no disponible",
      cancellationHours: backendData.cancellationHours || 24,
      minAdvanceDays: backendData.minAdvanceDays || 0,
      maxAdvanceDays: backendData.maxAdvanceDays || 30,
      hasTimeBetweenTurns: backendData.hasTimeBetweenTurns || false,
      minutesBetweenTurns: backendData.minutesBetweenTurns || 0,
      
      // Mapear businessHours si vienen del backend
      businessHours: backendData.businessHours ? backendData.businessHours.map(hours => ({
        day: hours.dayOfWeek,
        workingDay: hours.workingDay,
        openTime: hours.openingTime,
        closeTime: hours.closingTime
      })) : [],
      
      // Coordenadas por defecto (Buenos Aires)
      latitude: backendData.latitude,
      longitude: backendData.longitude,
      gallery: [],
      reviews: []
    };
  };

  const handleRetry = () => {
    const fetchCompanyData = async () => {
      try {
        setLoading(true);
        setError(null);
        setErrorType(null);
        
        const response = await providerService.getCompanyBySlug(urlSlug);
        
        if (response.success) {
          const mappedCompany = mapBackendToFrontend(response.data);
          setCompany(mappedCompany);
          
          // Los servicios ya vienen en la respuesta del backend
          if (response.data.services) {
            const mappedServices = response.data.services.map(service => ({
              id: service.id,
              name: service.name,
              description: service.description,
              price: service.price,
              durationMinutes: service.durationMinutes
            }));
            setServices(mappedServices);
          }
        } else {
          throw new Error(response.message);
        }
      } catch (err) {
        console.error("Error al reintentar:", err);
        setErrorType('server-error');
        setError("Error al cargar los datos de la empresa");
      } finally {
        setLoading(false);
      }
    };

    fetchCompanyData();
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <div>Cargando información de la empresa...</div>
      </div>
    );
  }

  if (error || !company) {
    const getErrorProps = () => {
      switch (errorType) {
        case 'not-found':
          return {
            title: "Empresa no encontrada",
            message: "La empresa que buscas no existe o no está disponible en este momento. Puede que haya cambiado su URL o ya no esté activa.",
            showRetry: false
          };
        case 'network-error':
          return {
            title: "Problema de conexión",
            message: "No pudimos conectar con nuestros servidores. Verifica tu conexión a internet e intenta de nuevo.",
            showRetry: true,
            onRetry: handleRetry
          };
        case 'server-error':
        default:
          return {
            title: "Error del servidor",
            message: "Hay un problema temporal en nuestros servidores. Por favor intenta de nuevo en unos momentos.",
            showRetry: true,
            onRetry: handleRetry
          };
      }
    };

    return <ErrorPage {...getErrorProps()} />;
  }

  return (
    <div className="company-detail-container">
        {/* Header */}
        <div className="company-header">
        <div className="company-header-content">
            {company.logoUrl && (
              <img 
                src={company.logoUrl} 
                alt={`Logo de ${company.name}`}
                className="company-logo"
              />
            )}
          <div className="company-info">
              <h1 className="company-name">{company.name}</h1>
              <span className="company-category">{company.category}</span>
              <p className="company-description">{company.description}</p>
          
          <div className="company-contact">
            <div className="contact-item">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                <circle cx="12" cy="10" r="3"/>
              </svg>
              <span>{company.address}</span>
            </div>
            <div className="contact-item">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
              </svg>
              <span>{company.phone}</span>
              </div>
            </div>
            </div>
          </div>
        </div>

        {/* Tabs Navigation */}
        <div className="tabs-container">
          <div className="tabs-nav">
            <button 
              className={`tab-button ${activeTab === "info" ? "active" : ""}`}
              onClick={() => setActiveTab("info")}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="3"/>
                <path d="M12 1v6m0 6v6m11-7h-6m-6 0H1"/>
              </svg>
              Información
            </button>
            <button 
              className={`tab-button ${activeTab === "booking" ? "active" : ""}`}
              onClick={() => setActiveTab("booking")}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                <line x1="16" y1="2" x2="16" y2="6"/>
                <line x1="8" y1="2" x2="8" y2="6"/>
                <line x1="3" y1="10" x2="21" y2="10"/>
              </svg>
              Reservar
            </button>
          </div>

          {/* Tab Content */}
          <div className="tab-content">
            {activeTab === "info" && (
              <div className="info-content">
                <div className="grid">
                  {/* Business Hours */}
                  <div className="grid-item">
                    <div className="card">
                      <h3 className="card-title">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <circle cx="12" cy="12" r="10"/>
                          <polyline points="12,6 12,12 16,14"/>
                        </svg>
                        Horarios de atención
                      </h3>
                      <div className="business-hours">
                      {company.businessHours.length > 0 ? (
                        getAllDaysWithStatus().map((dayInfo, index) => (
                          <div key={index} className={`hours-row ${dayInfo.isOpen ? 'open' : 'closed'}`}>
                            <span className="day-name">{dayInfo.dayName}</span>
                              <span className="time-range">
                              {dayInfo.isOpen 
                                ? `${formatTime(dayInfo.openTime)} - ${formatTime(dayInfo.closeTime)}`
                                : 'Cerrado'
                              }
                              </span>
                            </div>
                        ))
                      ) : (
                        <p className="no-data">Horarios no disponibles</p>
                      )}
                      </div>
                    </div>
                  </div>

                  {/* Services */}
                  <div className="grid-item">
                    <div className="card">
                      <h3 className="card-title">Servicios disponibles</h3>
                      <div className="services-grid">
                      {services.length > 0 ? (
                        services.map((service) => (
                          <ServiceCard 
                            key={service.id}
                            service={service}
                            compact={true}
                          />
                        ))
                      ) : (
                        <p className="no-data">No hay servicios disponibles</p>
                      )}
                      </div>
                    </div>
                  </div>

                  {/* Map */}
                  <div className="grid-item full-width">
                    <div className="card">
                      <h3 className="card-title">Ubicación</h3>
                      <div className="map-container">
                        {company.latitude && company.longitude ? (
                          <MapContainer
                            center={[parseFloat(company.latitude), parseFloat(company.longitude)]}
                            zoom={13}
                            className="leaflet-map"
                          >
                            <TileLayer
                              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                            />
                            <Marker position={[parseFloat(company.latitude), parseFloat(company.longitude)]}>
                              <Popup>
                                <strong>{company.name}</strong><br />
                                {company.address}
                              </Popup>
                            </Marker>
                          </MapContainer>
                        ) : (
                          <div className="no-map-message">
                            <p>📍 Ubicación no disponible</p>
                            <p>No se pudo cargar el mapa para esta empresa</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "booking" && (
              <div className="booking-content">
                <div className="grid">
                  {/* Service Selection */}
                  <div className="grid-item">
                    <div className="card">
                      <h3 className="card-title">1. Selecciona un servicio</h3>
                      <div className="services-list">
                      {services.length > 0 ? (
                        services.map((service) => (
                          <ServiceCard
                            key={service.id}
                            service={service}
                            isSelected={selectedService?.id === service.id}
                            onSelect={() => handleServiceSelect(service)}
                          />
                        ))
                      ) : (
                        <p className="no-data">No hay servicios disponibles para reservar</p>
                      )}
                      </div>
                    </div>
                  </div>

                  {/* Date Selection */}
                  <div className="grid-item">
                    <div className="card">
                      <h3 className="card-title">2. Selecciona una fecha</h3>
                      <div className="calendar-container">
                        <Calendar
                          onChange={handleDateChange}
                          value={selectedDate}
                        minDate={getMinDate()}
                        maxDate={getMaxDate()}
                        tileDisabled={({ date }) => !isDateSelectable(date)}
                          locale="es"
                        />
                      {company.minAdvanceDays > 0 || company.maxAdvanceDays < 365 ? (
                        <div className="date-policies">
                          <p className="policy-text">
                            📅 Puedes reservar entre {company.minAdvanceDays} y {company.maxAdvanceDays} días de anticipación
                          </p>
                        </div>
                      ) : null}
                      </div>
                    </div>
                  </div>

                  {/* Time Selection */}
                  <div className="grid-item">
                    <div className="card">
                      <h3 className="card-title">3. Selecciona un horario</h3>
                      {selectedService ? (
                      loadingSlots ? (
                        <div className="loading-slots">
                          <div className="loading-spinner small"></div>
                          <p>Cargando horarios disponibles...</p>
                        </div>
                      ) : slotsError ? (
                        <div className="slots-error">
                          <div className="error-icon">⚠️</div>
                          <p className="error-message">{slotsError}</p>
                          <p className="error-suggestion">
                            Intenta seleccionar otra fecha o servicio
                          </p>
                        </div>
                      ) : availableSlots.length > 0 ? (
                        <TimeSlotSelector 
                          slots={availableSlots} 
                          selectedSlot={selectedSlot}
                          onSelectSlot={handleSlotSelect}
                        />
                      ) : (
                        <div className="no-slots">
                          <div className="info-icon">📅</div>
                          <p>No hay horarios disponibles para esta fecha</p>
                          <p className="suggestion">Prueba con otra fecha</p>
                        </div>
                      )
                      ) : (
                        <p className="helper-text">Selecciona un servicio primero</p>
                      )}
                    </div>
                  </div>
                  
                  {selectedSlot && (
                    <div className="grid-item full-width">
                      <div className="card">
                        <h3 className="card-title">4. Completar reserva</h3>
                        <BookingForm 
                          service={selectedService}
                          date={selectedDate}
                          timeSlot={selectedSlot}
                          companyId={company.id}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
        </div>
      </div>
    </div>
  );
};

const getDayName = (dayEnum) => {
  const dayNames = {
    'MONDAY': 'Lunes',
    'TUESDAY': 'Martes', 
    'WEDNESDAY': 'Miércoles',
    'THURSDAY': 'Jueves',
    'FRIDAY': 'Viernes',
    'SATURDAY': 'Sábado',
    'SUNDAY': 'Domingo'
  };
  return dayNames[dayEnum] || dayEnum;
};

const formatTime = (timeString) => {
  if (!timeString) return '';
  // Si viene en formato HH:mm:ss, tomar solo HH:mm
  return timeString.substring(0, 5);
};

export default CompanyDetail;