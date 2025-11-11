// src/components/CouponManagement/CouponCard.jsx
import React from 'react';
import './CouponCard.css';

const CouponCard = ({ coupon, onEdit, onDeactivate, onActivate, onDelete }) => {
  const isExpired = new Date(coupon.validUntil) < new Date();
  const isMaxUsesReached = coupon.maxUses !== -1 && coupon.currentUses >= coupon.maxUses;
  const isActive = coupon.isActive && !isExpired && !isMaxUsesReached;

  return (
    <div className={`coupon-card ${!isActive ? 'inactive' : ''}`}>
      {/* Header con código y estado */}
      <div className="coupon-header">
        <div className="coupon-code">
          <span className="code">{coupon.code}</span>
          <span className={`status ${isActive ? 'active' : 'inactive'}`}>
            {isActive ? 'Activo' : 'Inactivo'}
          </span>
        </div>
        {isExpired && <div className="expired-badge">Expirado</div>}
        {isMaxUsesReached && <div className="max-uses-badge">Límite alcanzado</div>}
      </div>

      {/* Contenido principal */}
      <div className="coupon-content">
        <h3>{coupon.name}</h3>
        {coupon.description && <p className="description">{coupon.description}</p>}
        
        <div className="coupon-details">
          <div className="detail">
            <span className="label">Descuento:</span>
            <span className="value">{coupon.discountPercentage}%</span>
          </div>
          <div className="detail">
            <span className="label">Máximo:</span>
            <span className="value">${coupon.maxDiscountAmount}</span>
          </div>
          <div className="detail">
            <span className="label">Usos:</span>
            <span className="value">
              {coupon.currentUses} / {coupon.maxUses === -1 ? '∞' : coupon.maxUses}
            </span>
          </div>
        </div>

        <div className="coupon-dates">
          <div className="date">
            <span className="label">Desde:</span>
            <span className="value">{new Date(coupon.validFrom).toLocaleDateString()}</span>
          </div>
          <div className="date">
            <span className="label">Hasta:</span>
            <span className="value">{new Date(coupon.validUntil).toLocaleDateString()}</span>
          </div>
        </div>
      </div>

      {/* Botones de acción en la parte inferior */}
      <div className="coupon-actions">
        <button onClick={onEdit} className="edit-btn" title="Editar">
          <i className="fas fa-edit"></i>
          <span>Editar</span>
        </button>
        {coupon.isActive ? (
          <button onClick={onDeactivate} className="deactivate-btn" title="Desactivar">
            <i className="fas fa-pause"></i>
            <span>Desactivar</span>
          </button>
        ) : (
          <button onClick={onActivate} className="activate-btn" title="Activar">
            <i className="fas fa-play"></i>
            <span>Activar</span>
          </button>
        )}
        <button onClick={onDelete} className="delete-btn" title="Eliminar">
          <i className="fas fa-trash"></i>
          <span>Eliminar</span>
        </button>
      </div>
    </div>
  );
};

export default CouponCard;