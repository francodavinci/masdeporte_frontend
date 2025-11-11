import React from "react";
import FormStep from "../FormStep/FormStep";
import "./SchedulingForm.css";
import FormInput from "../FormInput/FormInput";

const daysOfWeek = [
  { id: "monday", label: "Lunes" },
  { id: "tuesday", label: "Martes" },
  { id: "wednesday", label: "Miércoles" },
  { id: "thursday", label: "Jueves" },
  { id: "friday", label: "Viernes" },
  { id: "saturday", label: "Sábado" },
  { id: "sunday", label: "Domingo" }
];

const SchedulingForm = ({ register, errors }) => {
  return (
    <FormStep title="Configuración de turnos">
      <div className="days-container">
        <h4>Días de atención</h4>
        <div className="days-grid">
          {daysOfWeek.map((day) => (
            <label key={day.id} className="day-checkbox">
              <input
                type="checkbox"
                {...register(`workingDays.${day.id}`)}
              />
              {day.label}
            </label>
          ))}
        </div>
        {errors?.workingDays && (
          <span className="error-message">{errors.workingDays.message}</span>
        )}
      </div>

      <div className="scheduling-limits">
        <FormInput
          name="minAdvanceDays"
          label="Días mínimos de anticipación"
          type="number"
          min="0"
          max="30"
          register={register}
          error={errors?.minAdvanceDays}
          required
        />

        <FormInput
          name="maxAdvanceDays"
          label="Días máximos de anticipación"
          type="number"
          min="1"
          max="90"
          register={register}
          error={errors?.maxAdvanceDays}
          required
        />
      </div>
    </FormStep>
  );
};

export default SchedulingForm;