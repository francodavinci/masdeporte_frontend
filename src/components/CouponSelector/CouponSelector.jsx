import React, { useState } from 'react';
import { couponService } from '../../services/couponService';
import { toast } from 'react-toastify';
import './CouponSelector.css';

const CouponSelector = ({ 
  companyId, 
  originalAmount, 
  userEmail, 
  onCouponApplied, 
  appliedCoupon,
  onRemoveCoupon 
}) => {
  const [couponCode, setCouponCode] = useState('');
  const [isApplying, setIsApplying] = useState(false);
  const [showCouponInput, setShowCouponInput] = useState(false);

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    
    if (!couponCode.trim()) {
      toast.warning('Por favor ingresa un código de cupón');
      return;
    }

    setIsApplying(true);
    try {
      const response = await couponService.applyCoupon(
        couponCode.trim().toUpperCase(),
        companyId,
        originalAmount,
        userEmail
      );

      if (response.success) {
        const couponData = response.data;
        // Validar que el cupón tenga datos válidos
        if (couponData && couponData.valid && couponData.discountAmount !== undefined) {
          onCouponApplied(couponData);
          toast.success(couponData.message || '¡Cupón aplicado exitosamente!');
          setCouponCode('');
          setShowCouponInput(false);
        } else {
          throw new Error('Datos del cupón inválidos');
        }
      } else {
        throw new Error(response.message || 'Error aplicando cupón');
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Error aplicando cupón';
      toast.error(errorMessage);
      // Limpiar el cupón si había uno aplicado previamente
      onRemoveCoupon();
    } finally {
      setIsApplying(false);
    }
  };

  const handleRemoveCoupon = () => {
    onRemoveCoupon();
    toast.info('Cupón removido');
  };

  const formatDiscount = (discountType, discountValue) => {
    if (!discountType || discountValue === undefined || discountValue === null) {
      return 'Descuento no disponible';
    }
    
    if (discountType === 'PERCENTAGE') {
      return `${discountValue}% de descuento`;
    } else {
      return `$${discountValue} de descuento`;
    }
  };

  return (
    <div className="coupon-selector">
      {appliedCoupon && appliedCoupon.valid && appliedCoupon.discountAmount !== undefined ? (
        <div className="applied-coupon">
          <div className="coupon-info">
            <span className="coupon-icon">🎟️</span>
              <span className="coupon-code">{appliedCoupon.coupon?.code}</span>
              <span className="coupon-discount">-${appliedCoupon.discountAmount?.toFixed(2) || '0.00'}</span>
          </div>
          <button 
            className="remove-coupon-btn"
            onClick={handleRemoveCoupon}
            title="Remover cupón"
          >
            ✕
          </button>
        </div>
      ) : (
        <div className="coupon-input-section">
          {!showCouponInput ? (
            <button 
              className="apply-coupon-btn"
              onClick={() => setShowCouponInput(true)}
            >
              🎟️ ¿Tienes un cupón?
            </button>
          ) : (
            <form onSubmit={handleApplyCoupon} className="coupon-form">
              <div className="coupon-input-group">
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="Ingresa tu código de cupón"
                  className="coupon-code-input"
                  maxLength={20}
                />
                <button 
                  type="submit" 
                  className="apply-btn"
                  disabled={isApplying || !couponCode.trim()}
                >
                  {isApplying ? 'Aplicando...' : 'Aplicar'}
                </button>
              </div>
              <button 
                type="button" 
                className="cancel-btn"
                onClick={() => {
                  setShowCouponInput(false);
                  setCouponCode('');
                }}
              >
                Cancelar
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
};

export default CouponSelector;
