import React from "react";
import FormStep from "../FormStep/FormStep";
import FormInput from "../FormInput/FormInput";
import "./TurnSettingsForm.css";

const TurnSettingsForm = ({ register, errors, watch }) => {
  const hasTimeBetweenTurns = watch("hasTimeBetweenTurns");

  return (
    <FormStep title="Configuración de Turnos">
      <div className="turn-settings-container">
        <div className="time-between-turns">
          <h4>Tiempo entre turnos</h4>
          <div className="radio-group">
            <label>
              <input
                type="radio"
                value="yes"
                {...register("hasTimeBetweenTurns")}
              />
              Sí, necesito tiempo entre turnos
            </label>
            <label>
              <input
                type="radio"
                value="no"
                {...register("hasTimeBetweenTurns")}
              />
              No, los turnos pueden ser consecutivos
            </label>
          </div>
        </div>

        {hasTimeBetweenTurns === "yes" && (
          <div className="time-between-input">
            <FormInput
              name="minutesBetweenTurns"
              label="Minutos entre turnos"
              type="number"
              min="0"
              max="120"
              placeholder="Ej: 15"
              register={register}
              error={errors?.minutesBetweenTurns}
              required
            />
          </div>
        )}

        <div className="cancellation-policy">
          <h4>Política de cancelación</h4>
          <FormInput
            name="cancellationHours"
            label="Horas mínimas de anticipación para cancelar"
            type="number"
            min="1"
            max="48"
            placeholder="Ej: 24"
            register={register}
            error={errors?.cancellationHours}
            required
          />
        </div>
      </div>
    </FormStep>
  );
};

export default TurnSettingsForm; 