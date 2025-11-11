import { z } from "zod";

export const serviceSchema = z.object({
  name: z.string().min(3, "El nombre debe tener al menos 3 caracteres"),
  description: z.string().min(10, "La descripción debe tener al menos 10 caracteres"),
  price: z.coerce.number().min(1, "El precio debe ser mayor a 0"),
  durationMinutes: z.coerce.number()
    .min(5, "La duración mínima es de 5 minutos")
    .max(480, "La duración máxima es de 8 horas (480 minutos)")
});

export default serviceSchema;