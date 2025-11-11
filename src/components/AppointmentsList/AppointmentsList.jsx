import React, { useState, useEffect, useRef } from "react";
import "./AppointmentsList.css";
import { toast } from "react-toastify";
import { appointmentService } from "../../services/appointmentService";
import { useConfirm } from "../../hooks/useConfirm";

const AppointmentsList = () => {
  const { confirm, ConfirmModal } = useConfirm();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("");
  
  // Ref para evitar doble carga
  const isInitialMount = useRef(true);

  // Cargar los turnos al montar el componente
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      loadAppointments();
    }
  }, []);

  const loadAppointments = async () => {
    try {
      setLoading(true);
      const response = await appointmentService.getCompanyAppointments();
      
      if (response.success) {
        setAppointments(response.data);
        toast.success("Turnos cargados correctamente");
      } else {
        setError(response.message);
        toast.error(response.message || "Error al cargar los turnos");
      }
    } catch (err) {
      setError("Error al cargar los turnos");
      toast.error("Error al cargar los turnos");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Función auxiliar para comparar fechas solo por día, mes y año
  const isSameDay = (date1, date2) => {
    console.log("Fecha 1 sin formatear:", date1, "Fecha 2 sin formatear:", date2);
    
    // Extraer solo la parte de la fecha (YYYY-MM-DD) de ambas fechas
    const dateOnly1 = date1.split('T')[0];
    const dateOnly2 = date2; // Ya está en formato YYYY-MM-DD
    
    console.log("Fecha 1 (solo fecha):", dateOnly1, "Fecha 2 (solo fecha):", dateOnly2);
    
    return dateOnly1 === dateOnly2;
  };

  // Filtrar los turnos según los criterios
  const filteredAppointments = appointments.filter((appointment) => {
    // Filtro por término de búsqueda (email del cliente)
    const searchMatch = 
      appointment.userEmail.toLowerCase().includes(searchTerm.toLowerCase());
    
    // Filtro por estado
    const statusMatch = statusFilter === "all" || appointment.status === statusFilter;
    
    // Filtro por fecha - versión mejorada
    const dateMatch = !dateFilter || isSameDay(appointment.startTime, dateFilter);
    
    return searchMatch && statusMatch && dateMatch;
  });

  // Actualizar el estado de un turno
  const handleStatusUpdate = async (appointmentId, newStatus) => {
    try {
      setLoading(true);
      const response = await appointmentService.updateAppointmentStatus(appointmentId, { status: newStatus });
      
      if (response.success) {
        // Actualizar la lista de turnos
        setAppointments(appointments.map(app => 
          app.id === appointmentId ? { ...app, status: newStatus } : app
        ));
        
        // Mostrar mensaje según el nuevo estado
        if (newStatus === "CONFIRMED") {
          toast.success("Turno confirmado correctamente");
        } else if (newStatus === "COMPLETED") {
          toast.success("Turno marcado como completado correctamente");
        } else {
          toast.success("Estado del turno actualizado correctamente");
        }
      } else {
        setError(response.message);
        toast.error(response.message || "Error al actualizar el estado del turno");
      }
    } catch (err) {
      setError("Error al actualizar el estado del turno");
      toast.error("Error al actualizar el estado del turno");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Cancelar un turno
  const handleCancelAppointment = async (appointmentId) => {
    await confirm(
      '¿Estás seguro de que deseas cancelar este turno? Esta acción no se puede deshacer.',
      async () => {
        try {
          setLoading(true);
          const response = await appointmentService.cancelAppointment(appointmentId);
          
          if (response.success) {
            // Actualizar la lista de turnos
            setAppointments(appointments.map(app => 
              app.id === appointmentId ? { ...app, status: "CANCELLED" } : app
            ));
            toast.success("Turno cancelado correctamente");
          } else {
            setError(response.message);
            toast.error(response.message || "Error al cancelar el turno");
          }
        } catch (err) {
          setError("Error al cancelar el turno");
          toast.error("Error al cancelar el turno");
          console.error(err);
        } finally {
          setLoading(false);
        }
      }
    );
  };

  // Renderizar el badge según el estado
  const renderStatusBadge = (status) => {
    const statusConfig = {
      PENDING: { class: "badge-yellow", text: "Pendiente" },
      CONFIRMED: { class: "badge-green", text: "Confirmado" },
      CANCELLED: { class: "badge-red", text: "Cancelado" },
      COMPLETED: { class: "badge-blue", text: "Completado" }
    };
    
    const config = statusConfig[status] || { class: "badge-gray", text: "Desconocido" };
    return <span className={`badge ${config.class}`}>{config.text}</span>;
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleStatusFilterChange = (e) => {
    setStatusFilter(e.target.value);
  };

  const handleDateFilterChange = (e) => {
    setDateFilter(e.target.value);
    console.log("Fecha seleccionada:", e.target.value); // Para depuración
  };


  if (loading && appointments.length === 0) return (
    <div className="appointments-loading">
      <div className="loader"></div>
      <p>Cargando turnos...</p>
    </div>
  );
  
  if (error && appointments.length === 0) return (
    <div className="appointments-error">
      <p className="error-text">Error: {error}</p>
      <button className="btn btn-outline" onClick={loadAppointments}>Reintentar</button>
    </div>
  );

  return (
    <div className="appointments-list-container">
      <div className="appointments-header">
        <h2>Gestión de Turnos</h2>
        <button 
          onClick={loadAppointments} 
          className="btn btn-outline"
          disabled={loading}
        >
          {loading ? "Actualizando..." : "Actualizar"}
        </button>
      </div>
      
      {/* Filtros y búsqueda */}
      <div className="appointments-filters">
        <div className="filter-row">
          <input
            type="text"
            placeholder="Buscar por email del cliente"
            value={searchTerm}
            onChange={handleSearchChange}
            className="search-input"
          />
          
          <div className="filter-group">
            <select 
              value={statusFilter} 
              onChange={handleStatusFilterChange}
              className="status-filter"
            >
              <option value="all">Todos los estados</option>
              <option value="PENDING">Pendientes</option>
              <option value="CONFIRMED">Confirmados</option>
              <option value="CANCELLED">Cancelados</option>
              <option value="COMPLETED">Completados</option>
            </select>
            
            <input
              type="date"
              value={dateFilter}
              onChange={handleDateFilterChange}
              className="date-filter"
            />
          </div>
        </div>
      </div>
      
      {/* Tabla de turnos */}
      {filteredAppointments.length === 0 ? (
        <div className="no-appointments">
          <p>No hay turnos que coincidan con los filtros</p>
        </div>
      ) : (
        <div className="appointments-table-container">
          <table className="appointments-table">
            <thead>
              <tr>
                <th>Cliente</th>
                <th>Servicio</th>
                <th>Fecha</th>
                <th>Hora</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredAppointments.map((appointment) => (
                <tr key={appointment.id}>
                  <td>{appointment.userEmail}</td>
                  <td>{appointment.serviceName}</td>
                  <td>{new Date(appointment.startTime).toLocaleDateString()}</td>
                  <td>{new Date(appointment.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
                  <td>{renderStatusBadge(appointment.status)}</td>
                  <td>
                    <div className="action-buttons">
                      {appointment.status === "PENDING" && (
                        <>
                          <button 
                            className="action-btn confirm-btn"
                            onClick={() => handleStatusUpdate(appointment.id, "CONFIRMED")}
                            title="Confirmar"
                            disabled={loading}
                          >
                            ✓
                          </button>
                          <button 
                            className="action-btn reject-btn"
                            onClick={() => handleCancelAppointment(appointment.id)}
                            title="Rechazar"
                            disabled={loading}
                          >
                            ✕
                          </button>
                        </>
                      )}
                      {appointment.status === "CONFIRMED" && (
                        <>
                          <button 
                            className="action-btn complete-btn"
                            onClick={() => handleStatusUpdate(appointment.id, "COMPLETED")}
                            title="Marcar como completado"
                            disabled={loading}
                          >
                            ✓
                          </button>
                          <button 
                            className="action-btn cancel-btn"
                            onClick={() => handleCancelAppointment(appointment.id)}
                            title="Cancelar"
                            disabled={loading}
                          >
                            🗑
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      
      <ConfirmModal />
    </div>
  );
};

export default AppointmentsList;