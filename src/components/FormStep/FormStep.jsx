import React from "react";
import "./FormStep.css";

const FormStep = ({ title, children, register, errors }) => {
  return (
    <div className="form-step">
      <h3>{title}</h3>
      <div className="form-fields">
        {React.Children.map(children, (child) => {
          if (React.isValidElement(child)) {
            return child;
          }
          return child;
        })}
      </div>
    </div>
  );
};

export default FormStep;