import React, { useState, useEffect, useRef } from "react";
import { checkCompanySlugExists } from "../../utils/api";
import { toast } from "react-toastify";
import FormStep from "../FormStep/FormStep";
import FormInput from "../FormInput/FormInput";
import AddressAutocomplete from "../AddressAutocomplete/AddressAutocomplete";
import "./BusinessForm.css";

const BusinessForm = ({ register, errors, setValue, watch }) => {
  const [previewImage, setPreviewImage] = useState(null);
  const [coordinates, setCoordinates] = useState({ lat: null, lng: null });
  const logoFile = watch("logoFile");
  const businessName = watch("businessName");
  const urlSlug = watch("urlSlug");
  const [isCheckingSlug, setIsCheckingSlug] = useState(false);
  const [slugExists, setSlugExists] = useState(false);
  const [hasValidAddress, setHasValidAddress] = useState(false);


  // Función para manejar la selección de lugar
  const handlePlaceSelect = (placeData) => {
    console.log('Lugar seleccionado en BusinessForm:', placeData);
    // Actualizar el formulario con la dirección y coordenadas
    setValue('address', placeData.address);
    setValue('latitude', placeData.latitude);
    setValue('longitude', placeData.longitude);

    // Actualizar el estado local de coordenadas
    setCoordinates({
      lat: placeData.latitude,
      lng: placeData.longitude
    });
  };

  // Función para manejar cambios en la validación de la dirección
  const handleAddressValidationChange = (isValid) => {
    setHasValidAddress(isValid);
  };


  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) {
      setPreviewImage(null);
      setValue("logoFile", null);
      return;
    }

    // Validar tipo de archivo
    const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      toast.warning("Por favor selecciona una imagen válida (JPG, PNG, GIF, WEBP)");
      e.target.value = null;
      return;
    }

    // Validar tamaño (máximo 2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast.warning("La imagen no debe superar los 2MB");
      e.target.value = null;
      return;
    }

    // Crear preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewImage(reader.result);
    };
    reader.readAsDataURL(file);

    // Guardar archivo en el formulario
    setValue("logoFile", file, { shouldValidate: true });
  };

  // Manejar cambios en el slug manualmente
  const handleSlugChange = (e) => {
    const value = e.target.value;
    const cleanSlug = generateSlug(value);
    setValue("urlSlug", cleanSlug, { shouldValidate: true, shouldDirty: true, shouldTouch: true });
  };

  const handleSlugBlur = async () => {
    const value = watch("urlSlug");
    if (!value) {
      setSlugExists(false);
      return;
    }
    try {
      setIsCheckingSlug(true);
      const { exists } = await checkCompanySlugExists(value);
      setSlugExists(exists);
    } catch (e) {
      // ya se notificó
    } finally {
      setIsCheckingSlug(false);
    }
  };

  return (
    <FormStep title="Información de tu negocio">
      <FormInput
        name="businessName"
        label="Nombre del negocio"
        placeholder="Ingresa el nombre de tu negocio"
        register={register}
        error={errors?.businessName}
        required
      />

      <FormInput
        name="urlSlug"
        label="URL de tu página"
        placeholder="url-de-tu-negocio"
        register={register}
        error={errors?.urlSlug}
        onChange={handleSlugChange}
        onBlur={handleSlugBlur}
        rules={{
          required: "La URL es obligatoria",
          minLength: { value: 3, message: "Debe tener al menos 3 caracteres" },
          validate: {
            unique: async (value) => {
              if (!value) return true;
              try {
                setIsCheckingSlug(true);
                const { exists } = await checkCompanySlugExists(value);
                setSlugExists(exists);
                return !exists || "Esta URL ya está en uso";
              } catch (e) {
                // Si hay error de red, no bloquear por validación pero mantener feedback previo
                return true;
              } finally {
                setIsCheckingSlug(false);
              }
            }
          }
        }}
        required
      />

      <div className="url-preview">
        <span className="url-base">Tu página será: masdeporte.com/reservar/</span>
        <span className="url-slug">{urlSlug || "tu-url-aqui"}</span>
      </div>
      {isCheckingSlug && (
        <div className="url-info"><small>Verificando disponibilidad…</small></div>
      )}
      {!isCheckingSlug && urlSlug && (
        <div className="url-info">
          {slugExists ? (
            <small style={{ color: '#b91c1c' }}>Este URL ya está en uso</small>
          ) : (
            <small style={{ color: '#15803d' }}>Este URL está disponible</small>
          )}
        </div>
      )}

      <div className="url-info">
        <small>La URL se genera automáticamente sin tildes, espacios ni caracteres especiales.</small>
      </div>

      <FormInput
        name="phone"
        label="Teléfono de contacto"
        type="tel"
        placeholder="Ingresa tu número de contacto"
        pattern="[0-9]{12}"
        register={register}
        error={errors?.phone}
        onChange={(e) => {
          // Solo permitir números y máximo 12 dígitos
          const value = e.target.value.replace(/\D/g, '').slice(0, 12);
          e.target.value = value;
          setValue("phone", value, { shouldValidate: true });
        }}
        required
      />

      <AddressAutocomplete
        value={watch('address') || ''}
        onChange={(e) => setValue('address', e.target.value)}
        onPlaceSelect={handlePlaceSelect}
        onValidationChange={handleAddressValidationChange}
        placeholder="Buscar dirección..."
        label="Dirección"
        error={errors?.address?.message}
        required
      />

      <div className="form-group logo-upload-container">
        <label htmlFor="logo-upload" className="form-label">Logo del negocio</label>
        <div className="logo-upload-centered">
          <div className="logo-preview-area">
            {previewImage ? (
              <div className="logo-preview">
                <img src={previewImage} alt="Logo preview" />
                <button
                  type="button"
                  className="remove-logo-btn"
                  onClick={() => {
                    setPreviewImage(null);
                    setValue("logoFile", null);
                    document.getElementById("logo-upload").value = "";
                  }}
                >
                  ✕
                </button>
              </div>
            ) : (
              <div className="logo-placeholder">
                <span className="upload-icon">📷</span>
                <span>Sube el logo de tu negocio</span>
              </div>
            )}
          </div>

          <div className="logo-controls">
            <input
              type="file"
              id="logo-upload"
              accept="image/jpeg, image/png, image/gif, image/webp"
              className="logo-input"
              onChange={handleImageChange}
            />
            <input
              type="hidden"
              {...register("logoFile", { required: "El logo del negocio es obligatorio" })}
            />
            <label htmlFor="logo-upload" className="logo-upload-btn">
              Seleccionar imagen
            </label>

            <p className="logo-requirements">
              Formatos aceptados: JPG, PNG, GIF, WEBP. Tamaño máximo: 2MB
            </p>
          </div>
        </div>

        {errors?.logoFile && (
          <span className="error-message">{errors.logoFile.message}</span>
        )}
      </div>
    </FormStep>
  );
};

export default BusinessForm;