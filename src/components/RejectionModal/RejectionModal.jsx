import React, { useState } from 'react';
import { toast } from 'react-toastify';
import './RejectionModal.css';

const RejectionModal = ({ isOpen, onClose, onConfirm, companyName }) => {
  const [rejectionReason, setRejectionReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!rejectionReason.trim()) {
      toast.warning('Por favor, ingresa un motivo de rechazo');
      return;
    }

    setIsSubmitting(true);
    try {
      await onConfirm(rejectionReason);
    } catch (error) {
      console.error('Error al rechazar:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setRejectionReason('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div className="rejection-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Rechazar Solicitud</h2>
          <button className="close-btn" onClick={handleClose}>
            ×
          </button>
        </div>
        
        <div className="modal-body">
          <p>
            ¿Estás seguro de que deseas rechazar la solicitud de la empresa{' '}
            <strong>{companyName}</strong>?
          </p>
          
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="rejectionReason">
                Motivo del rechazo <span className="required">*</span>
              </label>
              <textarea
                id="rejectionReason"
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Describe el motivo por el cual se rechaza esta solicitud..."
                rows={4}
                required
                disabled={isSubmitting}
              />
              <small className="help-text">
                Este mensaje será enviado al solicitante para explicar el motivo del rechazo.
              </small>
            </div>
            
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleClose}
                disabled={isSubmitting}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="btn btn-danger"
                disabled={isSubmitting || !rejectionReason.trim()}
              >
                {isSubmitting ? 'Rechazando...' : 'Rechazar Solicitud'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default RejectionModal;
