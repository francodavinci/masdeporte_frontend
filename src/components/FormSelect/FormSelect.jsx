import React from "react";
import "./FormSelect.css";

const FormSelect = ({
  register,
  name,
  label,
  options,
  placeholder,
  error,
  className = "",
  ...props
}) => {
  return (
    <div className={`form-group ${className}`}>
      {label && <label htmlFor={name}>{label}</label>}
      <select
        {...register(name)}
        id={name}
        className={`form-select ${error ? "error" : ""}`}
        {...props}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && <span className="error-message">{error.message}</span>}
    </div>
  );
};

export default FormSelect;