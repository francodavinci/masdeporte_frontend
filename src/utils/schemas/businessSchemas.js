import { z } from "zod";

const hoursSchema = z.object({
  same: z.object({
    open: z.string().min(1, "Selecciona una hora de apertura"),
    close: z.string().min(1, "Selecciona una hora de cierre")
  }).optional(),
  monday: z.object({
    open: z.string().min(1, "Selecciona una hora de apertura"),
    close: z.string().min(1, "Selecciona una hora de cierre")
  }).optional(),
  tuesday: z.object({
    open: z.string().min(1, "Selecciona una hora de apertura"),
    close: z.string().min(1, "Selecciona una hora de cierre")
  }).optional(),
  wednesday: z.object({
    open: z.string().min(1, "Selecciona una hora de apertura"),
    close: z.string().min(1, "Selecciona una hora de cierre")
  }).optional(),
  thursday: z.object({
    open: z.string().min(1, "Selecciona una hora de apertura"),
    close: z.string().min(1, "Selecciona una hora de cierre")
  }).optional(),
  friday: z.object({
    open: z.string().min(1, "Selecciona una hora de apertura"),
    close: z.string().min(1, "Selecciona una hora de cierre")
  }).optional(),
  saturday: z.object({
    open: z.string().min(1, "Selecciona una hora de apertura"),
    close: z.string().min(1, "Selecciona una hora de cierre")
  }).optional(),
  sunday: z.object({
    open: z.string().min(1, "Selecciona una hora de apertura"),
    close: z.string().min(1, "Selecciona una hora de cierre")
  }).optional()
}).refine((data) => {
  // Validar que al menos se hayan configurado los horarios para los días seleccionados
  const hasSameHours = data.same?.open && data.same?.close;
  const hasDifferentHours = Object.entries(data).some(([key, value]) => 
    key !== 'same' && value?.open && value?.close
  );
  return hasSameHours || hasDifferentHours;
}, {
  message: "Debes configurar los horarios para al menos un día"
});

// Función para validar slug
const validateSlug = (value) => {
  if (!value) return false;
  
  // Solo permitir letras minúsculas, números y guiones
  const slugRegex = /^[a-z0-9-]+$/;
  return slugRegex.test(value);
};

export const businessSchema = z.object({
  category: z.string().min(1, "Debe seleccionar una categoría"),
  
  businessName: z.string()
    .min(2, "El nombre debe tener al menos 2 caracteres")
    .max(100, "El nombre no puede exceder 100 caracteres"),
  
  urlSlug: z.string()
    .min(3, "La URL debe tener al menos 3 caracteres")
    .max(50, "La URL no puede exceder 50 caracteres")
    .refine(validateSlug, {
      message: "La URL solo puede contener letras minúsculas, números y guiones"
    }),
  
  phone: z.string()
    .min(10, "El teléfono debe tener al menos 10 caracteres")
    .regex(/^[\+]?[0-9\s\-\(\)]+$/, "Formato de teléfono inválido"),
  
  address: z.string()
    .min(10, "La dirección debe tener al menos 10 caracteres")
    .max(200, "La dirección no puede exceder 200 caracteres"),
  
  latitude: z.coerce.number().min(-90).max(90, "Latitud inválida").optional(),
  longitude: z.coerce.number().min(-180).max(180, "Longitud inválida").optional(),
  
  logoFile: z.any()
    .refine((file) => file !== null, "Debe subir un logo"),

  workingDays: z.object({
    monday: z.boolean(),
    tuesday: z.boolean(),
    wednesday: z.boolean(),
    thursday: z.boolean(),
    friday: z.boolean(),
    saturday: z.boolean(),
    sunday: z.boolean()
  }).refine((days) => Object.values(days).some(day => day === true), {
    message: "Debe seleccionar al menos un día de trabajo"
  }),

  minAdvanceDays: z.coerce.number().min(0, "Debe ser al menos 0 días"),
  maxAdvanceDays: z.coerce.number().min(1, "Debe ser al menos 1 día"),
  
  hasTimeBetweenTurns: z.enum(["yes", "no"]),
  minutesBetweenTurns: z.coerce.number().min(0),
  cancellationHours: z.coerce.number().min(1, "Debe ser al menos 1 hora"),
  
  sameHoursForAllDays: z.boolean(),
  hours: z.object({
    same: z.object({
      open: z.string(),
      close: z.string()
    }),
    monday: z.object({ open: z.string(), close: z.string() }),
    tuesday: z.object({ open: z.string(), close: z.string() }),
    wednesday: z.object({ open: z.string(), close: z.string() }),
    thursday: z.object({ open: z.string(), close: z.string() }),
    friday: z.object({ open: z.string(), close: z.string() }),
    saturday: z.object({ open: z.string(), close: z.string() }),
    sunday: z.object({ open: z.string(), close: z.string() })
  })
}).refine((data) => {
  // Validar que el máximo sea mayor que el mínimo
  const daysValid = data.maxAdvanceDays > data.minAdvanceDays;
  
  // Validar que si se seleccionó "Sí" para tiempo entre turnos, minutesBetweenTurns es requerido
  const timeBetweenValid = data.hasTimeBetweenTurns === "no" || 
    (data.hasTimeBetweenTurns === "yes" && data.minutesBetweenTurns !== undefined);
  
  return daysValid && timeBetweenValid;
}, {
  message: "Los días máximos deben ser mayores que los días mínimos y debes especificar los minutos entre turnos si es necesario",
  path: ["maxAdvanceDays"]
});