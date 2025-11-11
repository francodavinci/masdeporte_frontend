import React, { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useNavigate } from "react-router-dom";
import { providerService } from "../../services/providerService";
import { PuffLoader } from "react-spinners";
import useProperties from "../../hooks/useProperties";
import "./MapExplorer.css";

// Crear icono personalizado para los marcadores
const customIcon = new L.Icon({
  iconUrl: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTEyIDJDNi40OCAyIDIgNi40OCAyIDEyQzIgMTcuNTIgNi40OCAyMiAxMiAyMkMxNy41MiAyMiAyMiAxNy41MiAyMiAxMkMyMiA2LjQ4IDE3LjUyIDIgMTIgMloiIGZpbGw9IiM0MDY2ZmYiLz4KPHBhdGggZD0iTTEyIDZDNi40OCA2IDIgMTAuNDggMiAxNkMyIDIxLjUyIDYuNDggMjYgMTIgMjZDMjEuNTIgMjYgMjYgMjEuNTIgMjYgMTZDMjYgMTAuNDggMjEuNTIgNiAxMiA2WiIgZmlsbD0id2hpdGUiLz4KPHBhdGggZD0iTTEyIDEwQzE0LjIwOTEgMTAgMTYgMTEuNzkwOSAxNiAxNEMxNiAxNi4yMDkxIDE0LjIwOTEgMTggMTIgMThDOS43OTA5IDE4IDggMTYuMjA5MSA4IDE0QzggMTEuNzkwOSA5Ljc5MDkgMTAgMTIgMTBaIiBmaWxsPSIjNDA2NmZmIi8+Cjwvc3ZnPgo=",
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32]
});

// Datos de ejemplo con coordenadas válidas para demostración
const EXAMPLE_COMPANIES = [
  {
    id: 1,
    companyName: "Club de Padel Los Pibes",
    category: "padel",
    address: "Colombo 2487, Sierras Bayas, Olavarria, CP 7403",
    urlSlug: "clubdepadellospibardos",
    latitude: -34.6037,
    longitude: -58.3816
  },
  {
    id: 2,
    companyName: "Club de Padel Los Pibes 2",
    category: "padel",
    address: "Colombo 2487, Sierras Bayas, Olavarria, CP 7403",
    urlSlug: "clubdepadellospibardos2",
    latitude: -34.6137,
    longitude: -58.3916
  },
  {
    id: 3,
    companyName: "Tierra de Chingotto",
    category: "padel",
    address: "Colombo 2487, B7403 Sierras Bayas, Provincia de Buenos Aires, Argentina",
    urlSlug: "chingoland",
    latitude: -34.5937,
    longitude: -58.3716
  }
];

const MapExplorer = ({ isOpen, onClose }) => {
  const { data: companiesData, isLoading, isError } = useProperties();
  const [useExampleData, setUseExampleData] = useState(false);
  const navigate = useNavigate();

  // Usar datos de ejemplo si hay error o no hay datos
  const companies = isError || !companiesData ? EXAMPLE_COMPANIES : (companiesData || []);
  const loading = isLoading;
  const error = isError;

  useEffect(() => {
    if (isError) {
      setUseExampleData(true);
    } else {
      setUseExampleData(false);
    }
  }, [isError]);

  const handleCompanyClick = (urlSlug) => {
    navigate(`/reservar/${urlSlug}`);
    onClose();
  };

  // Calcular el centro del mapa basado en las empresas
  const getMapCenter = () => {
    if (companies.length === 0) {
      return [-34.6037, -58.3816]; // Buenos Aires por defecto
    }

    const validCompanies = companies.filter(
      company => company.latitude && company.longitude
    );

    if (validCompanies.length === 0) {
      return [-34.6037, -58.3816]; // Buenos Aires por defecto
    }

    const totalLat = validCompanies.reduce((sum, company) => sum + parseFloat(company.latitude), 0);
    const totalLng = validCompanies.reduce((sum, company) => sum + parseFloat(company.longitude), 0);

    return [totalLat / validCompanies.length, totalLng / validCompanies.length];
  };

  if (!isOpen) return null;

  return (
    <div className="map-explorer-overlay">
      <div className="map-explorer-container">
        <div className="map-explorer-header">
          <h2>Explorar Empresas en el Mapa</h2>
          <button className="close-button" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="map-explorer-content">
          {loading ? (
            <div className="map-loading">
              <PuffLoader size={60} color="#4066ff" />
              <p>Cargando empresas...</p>
            </div>
          ) : error ? (
            <div className="map-error">
              <p>{error}</p>
              <button onClick={fetchCompanies} className="retry-button">
                Reintentar
              </button>
            </div>
          ) : (
            <div className="map-wrapper">
              {useExampleData && (
                <div className="example-data-notice">
                  <p>⚠️ Mostrando datos de ejemplo. Las empresas reales necesitan tener coordenadas de ubicación.</p>
                </div>
              )}

              <MapContainer
                center={getMapCenter()}
                zoom={10}
                className="companies-map"
                style={{ height: "500px", width: "100%" }}
              >
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                />

                {companies.map((company) => (
                  <Marker
                    key={company.id}
                    position={[parseFloat(company.latitude), parseFloat(company.longitude)]}
                    icon={customIcon}
                  >
                    <Popup>
                      <div className="company-popup">
                        <h3>{company.companyName}</h3>
                        <p className="company-category">{company.category}</p>
                        <p className="company-address">{company.address}</p>
                        <button
                          className="view-details-button"
                          onClick={() => handleCompanyClick(company.urlSlug)}
                        >
                          Ver Detalles
                        </button>
                      </div>
                    </Popup>
                  </Marker>
                ))}
              </MapContainer>

              <div className="map-info">
                <p>
                  <strong>{companies.length}</strong> empresas encontradas en el mapa
                </p>
                {useExampleData && (
                  <p className="example-info">
                    Estos son datos de demostración. Las empresas reales aparecerán cuando tengan coordenadas registradas.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MapExplorer; 