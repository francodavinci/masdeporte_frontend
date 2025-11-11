# Flujo de Cupones - Sistema de Reservas

## Resumen de Cambios Realizados

Se ha implementado el registro completo del uso de cupones en el sistema de reservas. Ahora cuando un usuario aplica un cupón y confirma su reserva, el uso del cupón se registra correctamente en la base de datos.

## Flujo Completo

### 1. Aplicación del Cupón (CouponSelector)
- El usuario ingresa un código de cupón
- Se valida el cupón con `couponService.applyCoupon()`
- Se muestra el descuento aplicado
- El cupón se almacena en el estado del componente

### 2. Preparación de la Reserva (BookingForm)
- Se incluye la información del cupón aplicado en `appointmentData`
- Se calculan los precios con descuento
- Los datos se guardan en `localStorage` para recuperarlos después del pago

### 3. Procesamiento del Pago
- Se crea la preferencia de pago con Mercado Pago
- El usuario es redirigido a Mercado Pago
- Después del pago, se redirige a `PaymentCallback`

### 4. Registro del Uso del Cupón (PaymentCallback)
- Se verifica que el pago sea exitoso
- Si hay un cupón aplicado, se llama a `couponService.useCoupon()`
- Se registra el uso en la base de datos
- Se actualiza el contador de usos del cupón

## Archivos Modificados

### BookingForm.jsx
```javascript
// Se agregó información del cupón a los datos del turno
const appointmentData = {
  // ... otros campos
  originalAmount: service.price,
  totalAmountWithDiscount: totalPriceWithDiscount,
  appliedCoupon: appliedCoupon,
  // ...
};
```

### PaymentCallback.jsx
```javascript
// Se agregó el registro del uso del cupón después del pago exitoso
if (parsedAppointmentData?.appliedCoupon && user?.id) {
  try {
    await couponService.useCoupon(
      parsedAppointmentData.appliedCoupon.coupon?.code,
      paymentId,
      user.id
    );
  } catch (couponError) {
    console.error('Error al registrar el uso del cupón:', couponError);
  }
}
```

## Beneficios

1. **Control de Uso**: Ahora se puede rastrear cuántas veces se ha usado cada cupón
2. **Límites de Uso**: Se puede verificar si un cupón ha alcanzado su límite máximo
3. **Auditoría**: Se mantiene un registro completo de todos los usos
4. **Estadísticas**: Se pueden generar reportes de uso de cupones

## Consideraciones Técnicas

- El uso del cupón se registra solo después de confirmar el pago exitoso
- Si hay un error al registrar el uso, no se interrumpe el flujo de pago
- Se usa el `paymentId` como referencia temporal para el `appointmentId`
- El sistema es robusto ante fallos en la verificación del pago
