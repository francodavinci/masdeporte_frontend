import React, { useState } from "react";
import { motion } from "framer-motion";
import "./Hero.css";
import { MdLocationOn, MdBusiness, MdMap, MdSearch } from "react-icons/md";
import { providerService } from "../../services/providerService";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import MapExplorer from "./MapExplorer";

const Hero = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchLocation, setSearchLocation] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [isMapOpen, setIsMapOpen] = useState(false);
  const navigate = useNavigate();

  const handleSearch = async (e) => {
    e.preventDefault();
    
    if (!searchQuery.trim() && !searchLocation.trim()) {
      // Si no hay búsqueda, ir a la página principal
      navigate("/");
      return;
    }

    setIsSearching(true);
    
    try {
      console.log("🔍 Búsqueda iniciada:", {
        query: searchQuery.trim() || null,
        location: searchLocation.trim() || null
      });

      const response = await providerService.searchCompanies(
        searchQuery.trim() || null, 
        searchLocation.trim() || null
      );
      
      console.log("✅ Respuesta de búsqueda:", response);
      
      if (response.success && response.data && response.data.length > 0) {
        console.log(`✅ Encontradas ${response.data.length} empresas`);
        // Navegar a una página de resultados con los datos
        navigate("/search-results", { 
          state: { 
            companies: response.data,
            query: searchQuery,
            location: searchLocation
          }
        });
      } else {
        console.log("❌ No se encontraron empresas");
        // Mostrar mensaje de no resultados
        toast.info("No se encontraron empresas con los criterios especificados");
      }
    } catch (error) {
      console.error("❌ Error en la búsqueda:", error);
      toast.error("Error al realizar la búsqueda");
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <section className="hero-wrapper">
      <div className="paddings innerWidth hero-container">
        {/* left side */}
        <div className="flexColStart hero-left">
          <motion.div
            initial={{ y: "2rem", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{
              duration: 2,
              type: "ease-in",
            }}
            className="hero-title"
          >
            <div className="orange-circle" />
            <h1>Bienvenido a MasDeporte</h1>
          </motion.div>

          <motion.div
            initial={{ y: "2rem", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{
              duration: 2,
              type: "ease-in",
            }}
            className="secondaryTextForHero"
          >
            La solución perfecta para gestionar y reservar tus turnos.
          </motion.div>

          {/* Barra de búsqueda y botones */}
          <motion.div
            initial={{ y: "2rem", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{
              duration: 2,
              type: "ease-in",
            }}
            className="search-container"
          >
            {/* Primera fila: Inputs y botón buscar */}
            <div className="search-form">
              <div className="search-bar">
                <div className="search-input-group">
                  <MdBusiness className="search-icon" />
                  <input
                    type="text"
                    placeholder="Nombre de empresa..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <div className="search-input-group">
                  <MdLocationOn className="search-icon" />
                  <input
                    type="text"
                    placeholder="Ubicación..."
                    value={searchLocation}
                    onChange={(e) => setSearchLocation(e.target.value)}
                  />
                </div>
              </div>
              <button 
                type="submit" 
                className="search-button"
                disabled={isSearching}
                onClick={handleSearch}
              >
                <MdSearch className="search-icon-button" />
                {isSearching ? "Buscando..." : "Buscar"}
              </button>
            </div>
            
            {/* Segunda fila: Botón explorar mapa centrado */}
            <motion.div
              initial={{ y: "2rem", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{
                duration: 2,
                delay: 0.3,
                type: "ease-in",
              }}
              className="map-explorer-button-container"
            >
              <button 
                type="button"
                className="map-explorer-button"
                onClick={() => setIsMapOpen(true)}
              >
                <MdMap className="map-icon" />
                Explorar en el Mapa
              </button>
            </motion.div>
          </motion.div>
        </div>

        {/* right side */}
        <div className="flexCenter hero-right">
          <motion.div
            initial={{ x: "7rem", opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{
              duration: 2,
              type: "ease-in",
            }}
            className="image-container"
          >
            {/* <img src="/logo4.jpg" alt="agendalo logo" /> */}
            <img src="/LOGOFINAL.jpeg" alt="masdeporte logo" />
          </motion.div>
        </div>
      </div>
      
      {/* Componente del explorador de mapa */}
      <MapExplorer 
        isOpen={isMapOpen} 
        onClose={() => setIsMapOpen(false)} 
      />
    </section>
  );
};

export default Hero;
