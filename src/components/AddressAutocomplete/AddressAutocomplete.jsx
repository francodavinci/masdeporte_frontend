import React, { useRef, useEffect, useState } from 'react';
import { useJsApiLoader } from '@react-google-maps/api';
import './AddressAutocomplete.css';

const AddressAutocomplete = ({ 
  value, 
  onChange, 
  onPlaceSelect, 
  placeholder = "Buscar dirección...",
  label = "Dirección",
  error,
  required = false,
  onValidationChange
}) => {
  const inputRef = useRef(null);
  const [autocomplete, setAutocomplete] = useState(null);
  const [isPlaceSelected, setIsPlaceSelected] = useState(false);
  const [hasValidCoordinates, setHasValidCoordinates] = useState(false);

  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
    libraries: ['places']
  });

  useEffect(() => {
    if (isLoaded && inputRef.current && !autocomplete) {
      console.log('Inicializando autocompletado...');
      
      const newAutocomplete = new window.google.maps.places.Autocomplete(inputRef.current, {
        types: ['address'],
        componentRestrictions: { country: 'AR' } // Restringir a Argentina
      });

      newAutocomplete.addListener('place_changed', () => {
        const place = newAutocomplete.getPlace();
        
        if (place.geometry) {
          const lat = place.geometry.location.lat();
          const lng = place.geometry.location.lng();
          
          // Marcar que se seleccionó un lugar válido
          setIsPlaceSelected(true);
          setHasValidCoordinates(true);
                    
          // Llamar a la función callback con los datos del lugar
          if (onPlaceSelect) {
            onPlaceSelect({
              address: place.formatted_address,
              latitude: lat,
              longitude: lng,
              placeId: place.place_id,
              place: place
            });
          }
        } else {
          // Si no hay geometría, no es una selección válida
          setIsPlaceSelected(false);
          setHasValidCoordinates(false);
        }
      });

      setAutocomplete(newAutocomplete);
    }
  }, [isLoaded, autocomplete, onPlaceSelect]);

  // Notificar al componente padre sobre el estado de validación
  useEffect(() => {
    if (onValidationChange) {
      onValidationChange(hasValidCoordinates);
    }
  }, [hasValidCoordinates, onValidationChange]);

  // Manejar cambios manuales en el input
  const handleInputChange = (e) => {
    const newValue = e.target.value;
    onChange(e);
    
    // Si el usuario está escribiendo manualmente, marcar como no seleccionado
    if (newValue !== value) {
      setIsPlaceSelected(false);
      setHasValidCoordinates(false);
    }
  };

  return (
    <div className="address-autocomplete">
      <label className="address-label">
        {label} {required && '*'}
      </label>
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={handleInputChange}
        placeholder={placeholder}
        className={`address-input ${error ? 'error' : ''} ${hasValidCoordinates ? 'valid' : ''}`}
      />
      {error && <span className="error-message">{error}</span>}
      {isLoaded && (
        <small className="help-text">
          {hasValidCoordinates 
            ? "✓ Dirección válida seleccionada" 
            : "Escribe para ver sugerencias de Google Maps"
          }
        </small>
      )}
      {value && !hasValidCoordinates && (
        <small className="warning-text">
          ⚠️ Selecciona una dirección de las sugerencias para continuar
        </small>
      )}
    </div>
  );
};

export default AddressAutocomplete; 