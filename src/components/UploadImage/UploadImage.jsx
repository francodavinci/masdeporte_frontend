import React, { useEffect, useRef, useState } from "react";
import { AiOutlineCloudUpload } from "react-icons/ai";
import "./UploadImage.css";

const UploadImage = ({
  propertyDetails,
  setPropertyDetails,
  nextStep,
  prevStep,
}) => {
  const [imageURL, setImageURL] = useState(propertyDetails.image);
  const cloudinaryRef = useRef();
  const widgetRef = useRef();
  
  const handleNext = () => {
    setPropertyDetails((prev) => ({ ...prev, image: imageURL }));
    nextStep();
  };
  
  useEffect(() => {
    cloudinaryRef.current = window.cloudinary;
    widgetRef.current = cloudinaryRef.current.createUploadWidget(
      {
        cloudName: "dcdhklrjc",
        uploadPreset: "vx0dyjgc",
        maxFiles: 1,
      },
      (err, result) => {
        if (result.event === "success") {
          setImageURL(result.info.secure_url);
        }
      }
    );
  }, []);

  return (
    <div className="upload-container">
      <div className="upload-content">
      {!imageURL ? (
        <div
            className="upload-zone"
          onClick={() => widgetRef.current?.open()}
        >
          <AiOutlineCloudUpload size={50} color="grey" />
            <span>Subir Imagen</span>
        </div>
      ) : (
        <div
            className="uploaded-image"
          onClick={() => widgetRef.current?.open()}
        >
            <img src={imageURL} alt="Imagen subida" />
        </div>
      )}
      </div>

      <div className="upload-actions">
        <button 
          type="button" 
          onClick={prevStep}
          className="btn btn-outline"
        >
          Anterior
        </button>
        <button 
          onClick={handleNext} 
          disabled={!imageURL}
          className="btn btn-primary"
        >
          Siguiente
        </button>
      </div>
    </div>
  );
};

export default UploadImage;
