import React from "react";
import "./TimeSlotSelector.css";

const TimeSlotSelector = ({ slots, selectedSlot, onSelectSlot }) => {
  if (!slots || slots.length === 0) {
    return <p className="no-slots-message">No hay horarios disponibles para esta fecha</p>;
  }

  return (
    <div className="time-slot-selector">
      <div className="time-slots-grid">
        {slots.map((slot) => (
          <button
            key={slot}
            className={`time-slot-button ${selectedSlot === slot ? 'selected' : ''}`}
            onClick={() => onSelectSlot(slot)}
          >
            {formatTimeSlot(slot)}
          </button>
        ))}
      </div>
    </div>
  );
};

const formatTimeSlot = (timeString) => {
  const [hours, minutes] = timeString.split(":");
  return `${hours}:${minutes}`;
};

export default TimeSlotSelector;