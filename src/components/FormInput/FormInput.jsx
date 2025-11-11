import React from "react";
import "./FormInput.css";

const FormInput = ({
  register,
  name,
  label,
  type = "text",
  placeholder,
  error,
  className = "",
  rules = {},
  ...props
}) => {
  const registered = register ? register(name, rules) : {};
  const { onChange, onBlur, ...restProps } = props;

  return (
    <div className={`form-group ${className}`}>
      {label && <label htmlFor={name}>{label}</label>}
      <input
        id={name}
        name={registered.name}
        ref={registered.ref}
        type={type}
        placeholder={placeholder}
        className={`form-input ${error ? "error" : ""}`}
        onChange={(e) => {
          if (registered.onChange) registered.onChange(e);
          if (onChange) onChange(e);
        }}
        onBlur={(e) => {
          if (registered.onBlur) registered.onBlur(e);
          if (onBlur) onBlur(e);
        }}
        {...restProps}
      />
      {error && <span className="error-message">{error.message}</span>}
    </div>
  );
};

export default FormInput;