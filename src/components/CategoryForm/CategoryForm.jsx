import React, { useState } from "react";
import FormStep from "../FormStep/FormStep";
import "./CategoryForm.css";

const categories = [
  { 
    id: "padel", 
    name: "Pádel/Tenis", 
    icon: "🎾",
    description: "Canchas de pádel/tenis indoor y outdoor"
  },

  { 
    id: "futbol", 
    name: "Fútbol", 
    icon: "⚽",
    description: "Canchas de fútbol 5, 7 y 11"
  },
  { 
    id: "basquet", 
    name: "Básquet", 
    icon: "🏀",
    description: "Canchas de básquet"
  },
  { 
    id: "voley", 
    name: "Vóley", 
    icon: "🏐",
    description: "Canchas de vóley"
  },
  { 
    id: "multideportivo", 
    name: "Multideportivo", 
    icon: "🏟️",
    description: "Complejo con múltiples deportes"
  },
  { 
    id: "otro", 
    name: "Otro", 
    icon: "🏋️",
    description: "Otro tipo de instalación deportiva"
  }
];

const CategoryForm = ({ register, errors, setValue, watch }) => {
  const selectedCategory = watch("category");
  
  const handleCategorySelect = (categoryId) => {
    setValue("category", categoryId, { shouldValidate: true });
  };

  return (
    <FormStep title="Selecciona tu categoría">
      <div className="categories-grid">
        {categories.map((category) => (
          <div
            key={category.id}
            className={`category-card ${
              selectedCategory === category.id ? "selected" : ""
            }`}
            onClick={() => handleCategorySelect(category.id)}
          >
            <span className="category-icon">{category.icon}</span>
            <span className="category-name">{category.name}</span>
          </div>
        ))}
      </div>
      <input
        type="hidden"
        {...register("category", { required: true })}
      />
      {errors?.category && (
        <span className="error-message">{errors.category.message}</span>
      )}
    </FormStep>
  );
};

export default CategoryForm;