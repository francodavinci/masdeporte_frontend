import React, { useState } from 'react';
import { providerService } from '../../services/providerService';
import { useCompanyContext } from '../../context/CompanyContext';
import { toast } from 'react-toastify';
import './CompanyStatusToggle.css';

const CompanyStatusToggle = () => {
  const { companyDetails, updateCompanyDetails } = useCompanyContext();
  const [isLoading, setIsLoading] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  // Usar el estado del contexto
  const isActive = companyDetails.isActive || false;
  const isInactive = !isActive;

  const handleToggle = () => {
    if (isLoading) return;
    setShowConfirmModal(true);
  };

  const confirmToggle = async () => {
    if (isLoading) return;

    const newStatus = isActive ? 'DELETED' : 'ACCEPTED';
    const action = isActive ? 'desactivar' : 'activar';
    const newIsActive = !isActive;
    
    try {
      setIsLoading(true);
      setShowConfirmModal(false);
      
      // Actualizar el estado en el backend
      await providerService.updateCompanyStatus(companyDetails.companyId, newStatus);
      
      // Actualizar el contexto local inmediatamente
      updateCompanyDetails({ isActive: newIsActive });
      
      toast.success(`Empresa ${action === 'desactivar' ? 'desactivada' : 'activada'} exitosamente`);
    } catch (error) {
      console.error('Error al cambiar estado:', error);
      toast.error('Error al cambiar el estado de la empresa');
    } finally {
      setIsLoading(false);
    }
  };

  const cancelToggle = () => {
    setShowConfirmModal(false);
  };

  if (!companyDetails || !companyDetails.companyId) return null;

  return (
    <div className="company-status-toggle">
      <div className="status-info">
        <div className="status-indicator">
          <div className={`status-dot ${isActive ? 'active' : 'inactive'}`}></div>
          <span className="status-text">
            {isActive ? 'Empresa Activa' : 'Empresa Desactivada'}
          </span>
        </div>
        
        <div className="status-description">
          {isActive ? (
            <p>Tu empresa está activa y visible para los clientes</p>
          ) : (
            <p>Tu empresa está desactivada y no es visible para los clientes</p>
          )}
        </div>
      </div>

      <div className="toggle-container">
        <div 
          className={`toggle-switch ${isActive ? 'toggle-on' : 'toggle-off'} ${isLoading ? 'loading' : ''}`}
          onClick={handleToggle}
          title={isActive ? 'Desactivar empresa' : 'Activar empresa'}
        >
          <div className="toggle-slider"></div>
        </div>
        
        <button 
          className={`toggle-button ${isActive ? 'deactivate' : 'activate'}`}
          onClick={handleToggle}
          disabled={isLoading}
        >
          {isLoading ? (
            <span className="loading-spinner"></span>
          ) : (
            <>
              {isActive ? '⏸️ Desactivar' : '▶️ Activar'}
            </>
          )}
        </button>
      </div>

      {isInactive && (
        <div className="inactive-warning">
          <div className="warning-icon">⚠️</div>
          <div className="warning-content">
            <h4>Empresa Desactivada</h4>
            <p>Los clientes no podrán ver tu empresa ni hacer reservas. Actívala cuando estés listo para recibir clientes.</p>
          </div>
        </div>
      )}

      {/* Modal de confirmación */}
      {showConfirmModal && (
        <div className="confirm-modal-overlay">
          <div className="confirm-modal">
            <div className="confirm-modal-header">
              <h3>
                {isActive ? '⏸️ Desactivar Empresa' : '▶️ Activar Empresa'}
              </h3>
            </div>
            
            <div className="confirm-modal-body">
              <p>
                {isActive 
                  ? '¿Estás seguro de que quieres desactivar tu empresa? Los clientes no podrán verla ni hacer reservas.'
                  : '¿Estás seguro de que quieres activar tu empresa? Los clientes podrán verla y hacer reservas.'
                }
              </p>
            </div>
            
            <div className="confirm-modal-actions">
              <button 
                className="cancel-btn"
                onClick={cancelToggle}
                disabled={isLoading}
              >
                Cancelar
              </button>
              <button 
                className={`confirm-btn ${isActive ? 'deactivate' : 'activate'}`}
                onClick={confirmToggle}
                disabled={isLoading}
              >
                {isLoading ? (
                  <span className="loading-spinner"></span>
                ) : (
                  isActive ? 'Desactivar' : 'Activar'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CompanyStatusToggle;
