import React from "react";
import "./FormTextArea.css";

const FormTextArea = ({
  register,
  name,
  label,
  placeholder,
  error,
  className = "",
  ...props
}) => {
  return (
    <div className={`form-group ${className}`}>
      {label && <label htmlFor={name}>{label}</label>}
      <textarea
        {...register(name)}
        id={name}
        placeholder={placeholder}
        className={`form-textarea ${error ? "error" : ""}`}
        {...props}
      />
      {error && <span className="error-message">{error.message}</span>}
    </div>
  );
};

export default FormTextArea;