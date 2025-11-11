// src/components/CouponManagement/CouponManagement.jsx
import React, { useState, useEffect, useRef } from 'react';
import { useCompanyContext } from '../../context/CompanyContext';
import { couponService } from '../../services/couponService';
import { useConfirm } from '../../hooks/useConfirm';
import { toast } from 'react-toastify';
import './CouponManagement.css';
import CouponForm from './CouponForm';
import CouponCard from './CouponCard';

const CouponManagement = () => {
  const { companyDetails } = useCompanyContext();
  const { confirm, ConfirmModal } = useConfirm();
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState(null);
  const hasLoaded = useRef(false);

  useEffect(() => {
    if (companyDetails?.companyId && !hasLoaded.current) {
      hasLoaded.current = true;
      loadCoupons();
    }
  }, [companyDetails]);

  const loadCoupons = async () => {
    try {
      setLoading(true);
      const response = await couponService.getCompanyCoupons(companyDetails.companyId);
      setCoupons(response.data);
    } catch (error) {
      toast.error('Error cargando cupones');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCoupon = async (couponData) => {
    try {
      await couponService.createCoupon(companyDetails.companyId, couponData);
      toast.success('Cupón creado exitosamente');
      setShowCreateForm(false);
      loadCoupons();
    } catch (error) {
      toast.error('Error creando cupón');
    }
  };

  const handleUpdateCoupon = async (couponId, couponData) => {
    try {
      await couponService.updateCoupon(couponId, couponData);
      toast.success('Cupón actualizado exitosamente');
      setEditingCoupon(null);
      loadCoupons();
    } catch (error) {
      toast.error('Error actualizando cupón');
    }
  };

  const handleDeactivateCoupon = async (couponId) => {
    await confirm(
      '¿Estás seguro de que quieres desactivar este cupón?',
      async () => {
        try {
          await couponService.deactivateCoupon(couponId);
          toast.success('Cupón desactivado exitosamente');
          loadCoupons();
        } catch (error) {
          toast.error('Error desactivando cupón');
        }
      }
    );
  };

  const handleActivateCoupon = async (couponId) => {
    await confirm(
      '¿Estás seguro de que quieres activar este cupón?',
      async () => {
        try {
          await couponService.activateCoupon(couponId);
          toast.success('Cupón activado exitosamente');
          loadCoupons();
        } catch (error) {
          toast.error('Error activando cupón');
        }
      }
    );
  };

  const handleDeleteCoupon = async (couponId) => {
    await confirm(
      '¿Estás seguro de que quieres eliminar este cupón? Esta acción no se puede deshacer.',
      async () => {
        try {
          await couponService.deleteCoupon(couponId);
          toast.success('Cupón eliminado exitosamente');
          loadCoupons();
        } catch (error) {
          toast.error('Error eliminando cupón');
        }
      }
    );
  };

  if (loading) {
    return (
      <div className="coupon-management">
        <div className="loading">Cargando cupones...</div>
      </div>
    );
  }

  return (
    <div className="coupon-management">
      <div className="coupon-header">
        <h2>Gestión de Cupones</h2>
        <button 
          className="create-coupon-btn"
          onClick={() => setShowCreateForm(true)}
        >
          <i className="fas fa-plus"></i>
          Crear Cupón
        </button>
      </div>

      {showCreateForm && (
        <CouponForm
          onSubmit={handleCreateCoupon}
          onCancel={() => setShowCreateForm(false)}
        />
      )}

      {editingCoupon && (
        <CouponForm
          coupon={editingCoupon}
          onSubmit={(data) => handleUpdateCoupon(editingCoupon.id, data)}
          onCancel={() => setEditingCoupon(null)}
        />
      )}

      <div className="coupons-list">
        {coupons.length === 0 ? (
          <div className="no-coupons">
            <i className="fas fa-ticket-alt"></i>
            <p>No tienes cupones creados</p>
            <button 
              className="create-first-coupon"
              onClick={() => setShowCreateForm(true)}
            >
              Crear tu primer cupón
            </button>
          </div>
        ) : (
          coupons.map(coupon => (
            <CouponCard
              key={coupon.id}
              coupon={coupon}
              onEdit={() => setEditingCoupon(coupon)}
              onDeactivate={() => handleDeactivateCoupon(coupon.id)}
              onActivate={() => handleActivateCoupon(coupon.id)}
              onDelete={() => handleDeleteCoupon(coupon.id)}
            />
          ))
        )}
      </div>
      
      <ConfirmModal />
    </div>
  );
};

export default CouponManagement;