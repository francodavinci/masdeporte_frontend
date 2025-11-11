// src/components/CouponManagement/CouponForm.jsx
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import './CouponForm.css';

const couponSchema = z.object({
  name: z.string().min(1, 'El nombre es requerido'),
  description: z.string().optional(),
  discountPercentage: z.number().min(1).max(100, 'El porcentaje debe estar entre 1 y 100'),
  maxDiscountAmount: z.number().min(1, 'El monto máximo debe ser mayor a 0'),
  validFrom: z.string().min(1, 'La fecha de inicio es requerida'),
  validUntil: z.string().min(1, 'La fecha de fin es requerida'),
  maxUses: z.number().min(-1, 'El máximo de usos debe ser -1 (ilimitado) o mayor a 0')
});

const CouponForm = ({ coupon, onSubmit, onCancel }) => {
  const [loading, setLoading] = useState(false);
  
  const { register, handleSubmit, formState: { errors }, watch } = useForm({
    resolver: zodResolver(couponSchema),
    defaultValues: {
      name: coupon?.name || '',
      description: coupon?.description || '',
      discountPercentage: coupon?.discountPercentage || 10,
      maxDiscountAmount: coupon?.maxDiscountAmount || 1000,
      validFrom: coupon?.validFrom ? coupon.validFrom.split('T')[0] : '',
      validUntil: coupon?.validUntil ? coupon.validUntil.split('T')[0] : '',
      maxUses: coupon?.maxUses || -1
    }
  });

  const handleFormSubmit = async (data) => {
    setLoading(true);
    try {
      // Convertir fechas a formato ISO
      const formData = {
        ...data,
        validFrom: new Date(data.validFrom).toISOString(),
        validUntil: new Date(data.validUntil).toISOString()
      };
      await onSubmit(formData);
    } catch (error) {
      console.error('Error en formulario:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="coupon-form-overlay">
      <div className="coupon-form">
        <div className="form-header">
          <h3>{coupon ? 'Editar Cupón' : 'Crear Cupón'}</h3>
          <button className="close-btn" onClick={onCancel}>
            <i className="fas fa-times"></i>
          </button>
        </div>

        <form onSubmit={handleSubmit(handleFormSubmit)}>
          <div className="form-group">
            <label>Nombre del Cupón</label>
            <input
              type="text"
              {...register('name')}
              placeholder="Ej: Descuento de Verano"
            />
            {errors.name && <span className="error">{errors.name.message}</span>}
          </div>

          <div className="form-group">
            <label>Descripción</label>
            <textarea
              {...register('description')}
              placeholder="Descripción opcional del cupón"
              rows="3"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Porcentaje de Descuento (%)</label>
              <input
                type="number"
                min="1"
                max="100"
                {...register('discountPercentage', { valueAsNumber: true })}
              />
              {errors.discountPercentage && <span className="error">{errors.discountPercentage.message}</span>}
            </div>

            <div className="form-group">
              <label>Monto Máximo de Descuento ($)</label>
              <input
                type="number"
                min="1"
                {...register('maxDiscountAmount', { valueAsNumber: true })}
              />
              {errors.maxDiscountAmount && <span className="error">{errors.maxDiscountAmount.message}</span>}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Válido Desde</label>
              <input
                type="date"
                {...register('validFrom')}
              />
              {errors.validFrom && <span className="error">{errors.validFrom.message}</span>}
            </div>

            <div className="form-group">
              <label>Válido Hasta</label>
              <input
                type="date"
                {...register('validUntil')}
              />
              {errors.validUntil && <span className="error">{errors.validUntil.message}</span>}
            </div>
          </div>

          <div className="form-group">
            <label>Máximo de Usos</label>
            <select {...register('maxUses', { valueAsNumber: true })}>
              <option value={10}>10 usos</option>
              <option value={25}>25 usos</option>
              <option value={50}>50 usos</option>
              <option value={100}>100 usos</option>
            </select>
            {errors.maxUses && <span className="error">{errors.maxUses.message}</span>}
          </div>

          <div className="form-actions">
            <button type="button" onClick={onCancel} className="cancel-btn">
              Cancelar
            </button>
            <button type="submit" className="submit-btn" disabled={loading}>
              {loading ? 'Guardando...' : (coupon ? 'Actualizar' : 'Crear')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CouponForm;