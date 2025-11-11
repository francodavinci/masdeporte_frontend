import React from "react";
import FormStep from "../FormStep/FormStep";
import "./BusinessHoursForm.css";

const daysOfWeek = [
  { id: "monday", label: "Lunes" },
  { id: "tuesday", label: "Martes" },
  { id: "wednesday", label: "Miércoles" },
  { id: "thursday", label: "Jueves" },
  { id: "friday", label: "Viernes" },
  { id: "saturday", label: "Sábado" },
  { id: "sunday", label: "Domingo" }
];

const BusinessHoursForm = ({ register, errors, watch, setValue }) => {
  const selectedDays = watch("workingDays");
  const sameHoursForAllDays = watch("sameHoursForAllDays");

  const handleSameHoursChange = (e) => {
    const isSame = e.target.value === "same";
    setValue("sameHoursForAllDays", isSame, { shouldValidate: true });
    
    if (isSame) {
      // Resetear los horarios individuales
      daysOfWeek.forEach(day => {
        setValue(`hours.${day.id}.open`, "");
        setValue(`hours.${day.id}.close`, "");
      });
    } else {
      // Resetear el horario común
      setValue("hours.same.open", "");
      setValue("hours.same.close", "");
    }
  };

  return (
    <FormStep title="Horarios de atención">
      <div className="hours-type-selection">
        <label>
          <input
            type="radio"
            name="hoursType"
            value="same"
            checked={sameHoursForAllDays === true}
            onChange={handleSameHoursChange}
          />
          Mismo horario para todos los días
        </label>
        <label>
          <input
            type="radio"
            name="hoursType"
            value="different"
            checked={sameHoursForAllDays === false}
            onChange={handleSameHoursChange}
          />
          Horarios diferentes por día
        </label>
      </div>

      <div className="time-format-info">
        <div className="info-icon">ℹ️</div>
        <div className="info-text">
          <strong>Formato de hora:</strong> Utiliza el formato de 12 horas (AM/PM). 
          Por ejemplo: 9:00 AM, 1:00 PM, 12:00 AM (medianoche), 12:00 PM (mediodía)
        </div>
      </div>

      {sameHoursForAllDays ? (
        <div className="same-hours-container">
          <div className="time-input-group">
            <label>Apertura</label>
            <input
              type="time"
              {...register("hours.same.open", { required: true })}
            />
            {errors?.hours?.same?.open && (
              <span className="error-message">Selecciona una hora de apertura</span>
            )}
          </div>
          <div className="time-input-group">
            <label>Cierre</label>
            <input
              type="time"
              {...register("hours.same.close", { required: true })}
            />
            {errors?.hours?.same?.close && (
              <span className="error-message">Selecciona una hora de cierre</span>
            )}
          </div>
        </div>
      ) : (
        <div className="different-hours-container">
          {daysOfWeek.map((day) => (
            selectedDays[day.id] && (
              <div key={day.id} className="day-hours">
                <h4>{day.label}</h4>
                <div className="time-input-group">
                  <label>Apertura</label>
                  <input
                    type="time"
                    {...register(`hours.${day.id}.open`, { required: selectedDays[day.id] })}
                  />
                  {errors?.hours?.[day.id]?.open && (
                    <span className="error-message">Selecciona una hora de apertura</span>
                  )}
                </div>
                <div className="time-input-group">
                  <label>Cierre</label>
                  <input
                    type="time"
                    {...register(`hours.${day.id}.close`, { required: selectedDays[day.id] })}
                  />
                  {errors?.hours?.[day.id]?.close && (
                    <span className="error-message">Selecciona una hora de cierre</span>
                  )}
                </div>
              </div>
            )
          ))}
        </div>
      )}
    </FormStep>
  );
};

export default BusinessHoursForm; 