import React, { useEffect, useMemo, useRef, useState } from "react";
import "./MyAppointments.css";
import { toast } from "react-toastify";
import { appointmentService } from "../../services/appointmentService";

const MyAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("");
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const isInitialMount = useRef(true);

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      loadAppointments();
    }
  }, []);

  const loadAppointments = async () => {
    try {
      setLoading(true);
      // Basado en AppointmentsList pero para usuario
      const response = await appointmentService.getUserAppointments?.();
      if (response?.success) {
        setAppointments(response.data || []);
        toast.success("Turnos cargados correctamente");
      } else {
        setError(response?.message || "Error al cargar los turnos");
        toast.error(response?.message || "Error al cargar los turnos");
      }
    } catch (err) {
      setError("Error al cargar los turnos");
      toast.error("Error al cargar los turnos");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const isSameDay = (dateTimeISO, yyyyMmDd) => {
    if (!dateTimeISO || !yyyyMmDd) return false;
    const dateOnly = String(dateTimeISO).split("T")[0];
    return dateOnly === yyyyMmDd;
  };

  const filteredAppointments = useMemo(() => {
    return appointments.filter((appointment) => {
      const serviceMatch = (appointment.serviceName || "")
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
      const statusMatch =
        statusFilter === "all" || appointment.status === statusFilter;
      const dateMatch = !dateFilter || isSameDay(appointment.startTime, dateFilter);
      return serviceMatch && statusMatch && dateMatch;
    });
  }, [appointments, searchTerm, statusFilter, dateFilter]);

  const handleCancelAppointment = async () => {
    if (!selectedAppointment) return;
    try {
      setLoading(true);
      const response = await appointmentService.cancelAppointment(selectedAppointment.id);
      if (response?.success) {
        setAppointments((prev) =>
          prev.map((app) =>
            app.id === selectedAppointment.id ? { ...app, status: "CANCELLED" } : app
          )
        );
        toast.success("Turno cancelado correctamente");
        setShowModal(false);
      } else {
        setError(response?.message);
        toast.error(response?.message || "Error al cancelar el turno");
      }
    } catch (err) {
      setError("Error al cancelar el turno");
      toast.error("Error al cancelar el turno");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const renderStatusBadge = (status) => {
    const statusConfig = {
      PENDING: { class: "badge-yellow", text: "Pendiente" },
      CONFIRMED: { class: "badge-green", text: "Confirmado" },
      CANCELLED: { class: "badge-red", text: "Cancelado" },
      COMPLETED: { class: "badge-blue", text: "Completado" },
    };
    const config = statusConfig[status] || { class: "badge-gray", text: "Desconocido" };
    return <span className={`badge ${config.class}`}>{config.text}</span>;
  };

  const openModal = (appointment) => {
    setSelectedAppointment(appointment);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedAppointment(null);
  };

  if (loading && appointments.length === 0)
    return (
      <div className="appointments-loading">
        <div className="loader"></div>
        <p>Cargando turnos...</p>
      </div>
    );

  if (error && appointments.length === 0)
    return (
      <div className="appointments-error">
        <p className="error-text">Error: {error}</p>
        <button className="btn btn-outline" onClick={loadAppointments}>
          Reintentar
        </button>
      </div>
    );

  return (
    <div className="my-appointments-container">
      <div className="appointments-header">
        <h2>Mis Turnos</h2>
        <button onClick={loadAppointments} className="btn btn-outline" disabled={loading}>
          {loading ? "Actualizando..." : "Actualizar"}
        </button>
      </div>

      <div className="appointments-filters">
        <div className="filter-row">
          <input
            type="text"
            placeholder="Buscar por servicio"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />

          <div className="filter-group">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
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
              onChange={(e) => setDateFilter(e.target.value)}
              className="date-filter"
            />
          </div>
        </div>
      </div>

      {filteredAppointments.length === 0 ? (
        <div className="no-appointments">
          <p>No hay turnos que coincidan con los filtros</p>
        </div>
      ) : (
        <div className="appointments-table-container">
          <table className="appointments-table">
            <thead>
              <tr>
                <th>Prestador</th>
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
                  <td>{appointment.companyName || appointment.providerName || "-"}</td>
                  <td>{appointment.serviceName}</td>
                  <td>{new Date(appointment.startTime).toLocaleDateString()}</td>
                  <td>
                    {new Date(appointment.startTime).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </td>
                  <td>{renderStatusBadge(appointment.status)}</td>
                  <td>
                    <div className="action-buttons">
                      {(appointment.status === "PENDING" || appointment.status === "CONFIRMED") && (
                        <button
                          className="action-btn cancel-btn"
                          onClick={() => openModal(appointment)}
                          title="Cancelar turno"
                          disabled={loading}
                        >
                          Cancelar
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Confirmar cancelación</h3>
              <button className="modal-close" onClick={closeModal}>
                ✕
              </button>
            </div>
            <div className="modal-body">
              <p>
                ¿Estás seguro de que deseas cancelar este turno? Esta acción no se puede deshacer.
              </p>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={closeModal} disabled={loading}>
                Volver
              </button>
              <button className="btn btn-danger" onClick={handleCancelAppointment} disabled={loading}>
                {loading ? "Cancelando..." : "Confirmar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyAppointments;
