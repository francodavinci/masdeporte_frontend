import { useState } from 'react';
import { toast } from 'react-toastify';

export const useConfirm = () => {
  const [showConfirm, setShowConfirm] = useState(false);
  const [confirmConfig, setConfirmConfig] = useState(null);

  const confirm = (message, onConfirm, onCancel = null) => {
    return new Promise((resolve) => {
      setConfirmConfig({
        message,
        onConfirm: () => {
          if (typeof onConfirm === 'function') {
            onConfirm();
          }
          setShowConfirm(false);
          setConfirmConfig(null);
          resolve(true);
        },
        onCancel: () => {
          if (typeof onCancel === 'function') {
            onCancel();
          }
          setShowConfirm(false);
          setConfirmConfig(null);
          resolve(false);
        }
      });
      setShowConfirm(true);
    });
  };

  const ConfirmModal = () => {
    if (!showConfirm || !confirmConfig) return null;

    return (
      <div className="confirm-modal-overlay">
        <div className="confirm-modal">
          <div className="confirm-modal-header">
            <h3>Confirmar Acción</h3>
          </div>
          
          <div className="confirm-modal-body">
            <p>{confirmConfig.message}</p>
          </div>
          
          <div className="confirm-modal-actions">
            <button 
              className="cancel-btn"
              onClick={confirmConfig.onCancel}
            >
              Cancelar
            </button>
            <button 
              className="confirm-btn"
              onClick={confirmConfig.onConfirm}
            >
              Confirmar
            </button>
          </div>
        </div>
      </div>
    );
  };

  return { confirm, ConfirmModal };
};
