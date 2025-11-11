import React, { useState, useEffect } from "react";
import './PropertyCard.css'
import {AiFillHeart} from 'react-icons/ai'
import { useNavigate } from "react-router-dom";
import Heart from "../Heart/Heart";

const PropertyCard = ({card}) => {
  console.log("🔍 CARD DATA completo:", card);
  console.log("🔍 logoId:", card.logoId);
  console.log("🔍 companyName:", card.companyName);
  
  const navigate = useNavigate();
  const [imageUrl, setImageUrl] = useState('/logo.png');
  
  const handleClick = () => {
    if (card.urlSlug) {
      navigate(`/reservar/${card.urlSlug}`);
    }
  };

  // Efecto para establecer la URL de la imagen
  useEffect(() => {
    if (card.logoId) {
      const logoUrl = `${import.meta.env.VITE_BACKEND_URL}/api/images/${card.logoId}`;
      console.log("🖼️ Intentando cargar logo:", logoUrl);
      setImageUrl(logoUrl);
    } else {
      console.log("❌ No hay logoId, usando imagen por defecto");
      setImageUrl('/logo.png');
    }
  }, [card.logoId]);

  return (
    <div className="flexColStart r-card"
    onClick={handleClick}
    style={{ cursor: card.urlSlug ? 'pointer' : 'default' }}
    >
      {/* <Heart id={card?.id}/> */}
      <img 
        src={imageUrl} 
        alt={`Logo de ${card.companyName}`}
        onLoad={() => {
          console.log("✅ Logo cargado exitosamente:", imageUrl);
        }}
        onError={(e) => {
          console.log("❌ Error cargando logo:", e.target.src);
          console.log("🔄 Cambiando a imagen por defecto");
          setImageUrl('/logo.png');
        }}
      />
      <div className="card-content">
        <h3 className="card-title" style={{wordBreak: 'break-word'}}>
          {card.companyName}
        </h3>
        <p className="card-category">
          {card.category}
        </p>
      </div>
    </div>
  );
};

export default PropertyCard;
