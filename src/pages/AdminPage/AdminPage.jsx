import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { adminService } from '../../services/adminService';
import RejectionModal from '../../components/RejectionModal/RejectionModal';
import CompanyDetailModal from '../../components/CompanyDetailModal/CompanyDetailModal';
import { useAdminAuth } from '../../hooks/useAdminAuth';
import NotFound from '../../components/NotFound/NotFound';
import './AdminPage.css';

const AdminPage = () => {
  const [requests, setRequests] = useState([]);
  const [contactForms, setContactForms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [contactLoading, setContactLoading] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [showRejectionModal, setShowRejectionModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showContactDetailModal, setShowContactDetailModal] = useState(false);
  const [selectedCompanyId, setSelectedCompanyId] = useState(null);
  const [selectedContactForm, setSelectedContactForm] = useState(null);
  const [actionLoading, setActionLoading] = useState(null);
  const [activeTab, setActiveTab] = useState('requests'); // 'requests' o 'contact'
  const { isAdmin, isAuthenticated } = useAdminAuth();
  const location = useLocation();

  useEffect(() => {
    if (isAdmin) {
      fetchRequests();
      fetchContactForms();
    }
  }, [isAdmin]);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const {data} = await adminService.getCompanyRequests();
      setRequests(data);
    } catch (error) {
      console.error('Error al cargar las solicitudes:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchContactForms = async () => {
    try {
      setContactLoading(true);
      const {data} = await adminService.getContactForms();
      setContactForms(data);
    } catch (error) {
      console.error('Error al cargar los formularios de contacto:', error);
    } finally {
      setContactLoading(false);
    }
  };

  const handleApprove = async (companyId) => {
    try {
      setActionLoading(companyId);
      await adminService.approveCompanyRequest(companyId);
      // Actualizar la lista después de la acción
      await fetchRequests();
    } catch (error) {
      console.error('Error al aprobar:', error);
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = (request) => {
    setSelectedRequest(request);
    setShowRejectionModal(true);
  };

  const handleRejectionConfirm = async (rejectionReason) => {
    try {
      setActionLoading(selectedRequest.companyName);
      await adminService.rejectCompanyRequest(selectedRequest.id, rejectionReason);
      setShowRejectionModal(false);
      setSelectedRequest(null);
      // Actualizar la lista después de la acción
      await fetchRequests();
    } catch (error) {
      console.error('Error al rechazar:', error);
    } finally {
      setActionLoading(null);
    }
  };

  const handleToggle = async (companyId, status) => {
    try {
      await adminService.updateCompanyStatus(companyId, status);
      await fetchRequests();
    } catch (error) {
      console.error('Error al rechazar:', error);
    } finally {
      setActionLoading(null);
    }
  };

  const handleViewDetails = (companyId) => {
    setSelectedCompanyId(companyId);
    setShowDetailModal(true);
  };

  const handleCloseDetailModal = () => {
    setShowDetailModal(false);
    setSelectedCompanyId(null);
  };

  const handleViewContactDetails = (contactForm) => {
    setSelectedContactForm(contactForm);
    setShowContactDetailModal(true);
  };

  const handleCloseContactDetailModal = () => {
    setShowContactDetailModal(false);
    setSelectedContactForm(null);
  };

  const handleMarkAsRead = async (contactId) => {
    try {
      setActionLoading(contactId);
      await adminService.markContactFormAsRead(contactId);
      await fetchContactForms();
    } catch (error) {
      console.error('Error al marcar como leído:', error);
    } finally {
      setActionLoading(null);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'No disponible';
    
    try {
      // Crear el objeto Date de manera más robusta
      const date = new Date(dateString);
      
      // Verificar si la fecha es válida
      if (isNaN(date.getTime())) {
        return 'Fecha inválida';
      }
      
      return date.toLocaleDateString('es-ES', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      console.error('Error al formatear fecha:', error);
      return 'Error al formatear fecha';
    }
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      'PENDING': { text: 'Pendiente de aprobación', class: 'status-pending' },
      'ACCEPTED': { text: 'Activa', class: 'status-approved' },
      'CANCELLED': { text: 'Rechazada', class: 'status-rejected' },
      'DELETED': { text: 'Inactiva', class: 'status-unknown' }
    };
    
    const statusInfo = statusMap[status] || { text: status, class: 'status-unknown' };
    
    return (
      <span className={`status-badge ${statusInfo.class}`}>
        {statusInfo.text}
      </span>
    );
  };

  const getReadStatusBadge = (isRead) => {
    return (
      <span className={`read-status-badge ${isRead ? 'read' : 'unread'}`}>
        {isRead ? 'Leído' : 'No leído'}
      </span>
    );
  };

  // Si no está autenticado o no es admin, mostrar página 404
  if (!isAuthenticated || !isAdmin) {
    return <NotFound />;
  }

  if (loading && activeTab === 'requests') {
    return (
      <div className="admin-page">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Cargando solicitudes...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <div className="admin-header">
        <h1>Panel de Administración</h1>
        <p>Gestiona las solicitudes de empresas y formularios de contacto</p>
        {location.state?.fromLogin && (
          <div className="welcome-message">
            <span className="welcome-icon">👋</span>
            ¡Bienvenido! Has sido redirigido automáticamente al panel de administración.
          </div>
        )}
      </div>

      <div className="admin-tabs">
        <button 
          className={`tab-button ${activeTab === 'requests' ? 'active' : ''}`}
          onClick={() => setActiveTab('requests')}
        >
          Solicitudes de Empresas ({requests.length})
        </button>
        <button 
          className={`tab-button ${activeTab === 'contact' ? 'active' : ''}`}
          onClick={() => setActiveTab('contact')}
        >
          Formularios de Contacto ({contactForms.length})
        </button>
      </div>

      <div className="admin-content">
        {activeTab === 'requests' && (
          <>
            {requests.length === 0 ? (
              <div className="no-requests">
                <p>No hay solicitudes pendientes</p>
              </div>
            ) : (
              <div className="requests-table-container">
                <table className="requests-table">
                  <thead>
                    <tr>
                      <th>Empresa</th>
                      <th>Propietario</th>
                      <th>Fecha de Registro</th>
                      <th>Estado</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {requests.map((request, index) => (
                      <tr key={request.companyName || index}>
                        <td>
                          <div className="company-info">
                            <strong>{request.companyName}</strong>
                          </div>
                        </td>
                        <td>
                          <div className="owner-info">
                            <span>{request.ownerName}</span>
                          </div>
                        </td>
                        <td>{formatDate(request.registrationDate)}</td>
                        <td>{getStatusBadge(request.status)}</td>
                        <td>
                          <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
                            <button
                              className="action-btn detail-btn"
                              onClick={() => handleViewDetails(request.id)}
                              title="Ver detalles de la solicitud"
                            >
                              👁️
                            </button>
                            {request.status === 'PENDING' && (
                              <>
                                <button
                                  className="action-btn approve-btn"
                                  onClick={() => handleApprove(request.id)}
                                  disabled={actionLoading === request.companyName}
                                  title="Aprobar solicitud"
                                >
                                  {actionLoading === request.companyName ? '...' : '✓'}
                                </button>
                                <button
                                  className="action-btn reject-btn"
                                  onClick={() => handleReject(request)}
                                  disabled={actionLoading === request.companyName}
                                  title="Rechazar solicitud"
                                >
                                  {actionLoading === request.companyName ? '...' : '✕'}
                                </button>
                              </>
                            )}
                            {request.status === 'ACCEPTED' && (
                              <>
                                <div
                                  className="toggle-switch toggle-on"
                                  onClick={() => {handleToggle(request.id, "DELETED")}}
                                  title="Toggle ON/OFF"
                                >
                                  <div className="toggle-slider"></div>
                                </div>
                              </>
                            )}
                            {request.status === 'DELETED' && (
                              <>
                                <div
                                  className="toggle-switch toggle-off"
                                  onClick={() => {handleToggle(request.id, "ACCEPTED")}}
                                  title="Toggle ON/OFF"
                                >
                                  <div className="toggle-slider"></div>
                                </div>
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
          </>
        )}

        {activeTab === 'contact' && (
          <>
            {contactLoading ? (
              <div className="loading-container">
                <div className="loading-spinner"></div>
                <p>Cargando formularios de contacto...</p>
              </div>
            ) : contactForms.length === 0 ? (
              <div className="no-requests">
                <p>No hay formularios de contacto</p>
              </div>
            ) : (
              <div className="requests-table-container">
                <table className="requests-table">
                  <thead>
                    <tr>
                      <th>Nombre</th>
                      <th>Email</th>
                      <th>Teléfono</th>
                      <th>Fecha de Envío</th>
                      <th>Estado</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {contactForms.map((form, index) => (
                      <tr key={form.id || index}>
                        <td>
                          <div className="company-info">
                            <strong>{form.name}</strong>
                          </div>
                        </td>
                        <td>
                          <div className="owner-info">
                            <span>{form.email}</span>
                          </div>
                        </td>
                        <td>
                          <div className="owner-info">
                            <span>{form.phone || 'No proporcionado'}</span>
                          </div>
                        </td>
                        <td>{formatDate(form.createdAt)}</td>
                        <td>{getReadStatusBadge(form.read)}</td>
                        <td>
                          <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
                            <button
                              className="action-btn detail-btn"
                              onClick={() => handleViewContactDetails(form)}
                              title="Ver detalles del formulario"
                            >
                              👁️
                            </button>
                            {!form.read && (
                              <button
                                className="action-btn approve-btn"
                                onClick={() => handleMarkAsRead(form.id)}
                                disabled={actionLoading === form.id}
                                title="Marcar como leído"
                              >
                                {actionLoading === form.id ? '...' : '✓'}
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
          </>
        )}
      </div>

      {showRejectionModal && (
        <RejectionModal
          isOpen={showRejectionModal}
          onClose={() => {
            setShowRejectionModal(false);
            setSelectedRequest(null);
          }}
          onConfirm={handleRejectionConfirm}
          companyName={selectedRequest?.companyName}
        />
      )}

      {showDetailModal && (
        <CompanyDetailModal
          isOpen={showDetailModal}
          onClose={handleCloseDetailModal}
          companyId={selectedCompanyId}
        />
      )}

      {showContactDetailModal && selectedContactForm && (
        <div className="modal-overlay">
          <div className="contact-detail-modal">
            <div className="modal-header">
              <h2>Detalles del Formulario de Contacto</h2>
              <button 
                className="close-btn"
                onClick={handleCloseContactDetailModal}
              >
                ✕
              </button>
            </div>
            <div className="modal-content">
              <div className="contact-detail-section">
                <h3>Información del Contacto</h3>
                <div className="detail-grid">
                  <div className="detail-item">
                    <label>Nombre:</label>
                    <span>{selectedContactForm.name}</span>
                  </div>
                  <div className="detail-item">
                    <label>Email:</label>
                    <span>{selectedContactForm.email}</span>
                  </div>
                  <div className="detail-item">
                    <label>Teléfono:</label>
                    <span>{selectedContactForm.phone || 'No proporcionado'}</span>
                  </div>
                  <div className="detail-item">
                    <label>Fecha de Envío:</label>
                    <span>{formatDate(selectedContactForm.createdAt)}</span>
                  </div>
                  <div className="detail-item">
                    <label>Estado:</label>
                    <span>{getReadStatusBadge(selectedContactForm.read)}</span>
                  </div>
                </div>
              </div>
              
              <div className="contact-detail-section">
                <h3>Consulta</h3>
                <div className="inquiry-content">
                  <p>{selectedContactForm.inquiry}</p>
                </div>
              </div>

              {selectedContactForm.response && (
                <div className="contact-detail-section">
                  <h3>Respuesta</h3>
                  <div className="response-content">
                    <p>{selectedContactForm.response}</p>
                    {selectedContactForm.respondedAt && (
                      <small>Respondido el: {formatDate(selectedContactForm.respondedAt)}</small>
                    )}
                  </div>
                </div>
              )}

              <div className="modal-actions">
                {!selectedContactForm.read && (
                  <button
                    className="action-btn approve-btn"
                    onClick={() => {
                      handleMarkAsRead(selectedContactForm.id);
                      handleCloseContactDetailModal();
                    }}
                    disabled={actionLoading === selectedContactForm.id}
                  >
                    {actionLoading === selectedContactForm.id ? '...' : 'Marcar como leído'}
                  </button>
                )}
                <button
                  className="action-btn close-btn"
                  onClick={handleCloseContactDetailModal}
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPage;
