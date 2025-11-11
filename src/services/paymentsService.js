import { api } from "../utils/api";

export const paymentsService = {
    getStatus: async () => {
        const response = await api.get("api/mercadopago/oauth/status");
        if (!response.data) throw new Error("No se pudo obtener el estado de Mercado Pago");
        return response.data;
    },
    disconnect: async () => {
        const response = await api.delete("api/mercadopago/oauth/disconnect");
        if (!response.data) throw new Error("No se pudo desvincular Mercado Pago");
        return true;
    },
    createPaymentPreference: async (paymentData) => {
        const response = await api.post("api/mercadopago/preferences", paymentData);
        if (!response.data) throw new Error("No se pudo crear la preferencia de pago");
        return response.data;
    },
    
    // Confirmar turno después del pago exitoso (para callbacks)
    confirmAppointmentAfterPayment: async (paymentData) => {
        const response = await api.post("api/mercadopago/confirm-appointment", paymentData);
        if (!response.data) throw new Error("No se pudo confirmar el turno");
        return response.data;
    },

    // Verificar estado de un pago específico
    getPaymentStatus: async (paymentId) => {
        const response = await api.get(`api/mercadopago/payment/${paymentId}/status`);
        if (!response.data) throw new Error("No se pudo obtener el estado del pago");
        return response.data;
    }
};