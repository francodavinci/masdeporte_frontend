import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import PropertyCard from '../../components/PropertyCard/PropertyCard';
import { providerService } from '../../services/providerService';
import './SearchResults.css';

const SearchResults = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [companies, setCompanies] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchLocation, setSearchLocation] = useState('');

  useEffect(() => {
    // Si hay datos en el state de navegación, usarlos
    if (location.state?.companies) {
      setCompanies(location.state.companies);
      setSearchQuery(location.state.query || '');
      setSearchLocation(location.state.location || '');
    } else {
      // Si no hay datos, redirigir a la página principal
      navigate('/');
    }
  }, [location.state, navigate]);

  const handleNewSearch = async (e) => {
    e.preventDefault();
    
    if (!searchQuery.trim() && !searchLocation.trim()) {
      navigate('/');
      return;
    }

    setIsLoading(true);
    
    try {
      const response = await providerService.searchCompanies(
        searchQuery.trim() || null, 
        searchLocation.trim() || null
      );
      
      if (response.success && response.data) {
        setCompanies(response.data);
      } else {
        setCompanies([]);
      }
    } catch (error) {
      console.error('Error en la búsqueda:', error);
      setCompanies([]);
    } finally {
      setIsLoading(false);
    }
  };

  const getSearchDescription = () => {
    if (searchQuery && searchLocation) {
      return `Resultados para "${searchQuery}" en "${searchLocation}"`;
    } else if (searchQuery) {
      return `Resultados para "${searchQuery}"`;
    } else if (searchLocation) {
      return `Resultados en "${searchLocation}"`;
    }
    return 'Resultados de búsqueda';
  };

  return (
    <div className="search-results-wrapper">
      <div className="paddings innerWidth search-results-container">
        {/* Header con búsqueda */}
        <div className="search-header">
          <h1>Resultados de Búsqueda</h1>
          <p className="search-description">{getSearchDescription()}</p>
          
          {/* Barra de búsqueda */}
          <form onSubmit={handleNewSearch} className="search-form">
            <div className="search-inputs">
              <input
                type="text"
                placeholder="Nombre de empresa..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="search-input"
              />
              <input
                type="text"
                placeholder="Ubicación..."
                value={searchLocation}
                onChange={(e) => setSearchLocation(e.target.value)}
                className="search-input"
              />
              <button 
                type="submit" 
                className="search-button"
                disabled={isLoading}
              >
                {isLoading ? 'Buscando...' : 'Buscar'}
              </button>
            </div>
          </form>
        </div>

        {/* Resultados */}
        <div className="results-section">
          {isLoading ? (
            <div className="loading-container">
              <div className="loading-spinner"></div>
              <p>Buscando empresas...</p>
            </div>
          ) : companies.length > 0 ? (
            <>
              <div className="results-count">
                <span>{companies.length} empresa{companies.length !== 1 ? 's' : ''} encontrada{companies.length !== 1 ? 's' : ''}</span>
              </div>
              <div className="companies-grid">
                {companies.map((company, index) => (
                  <PropertyCard key={company.id || index} card={company} />
                ))}
              </div>
            </>
          ) : (
            <div className="no-results">
              <div className="no-results-icon">🔍</div>
              <h3>No se encontraron empresas</h3>
              <p>Intenta con otros términos de búsqueda o ubicación</p>
              <button 
                onClick={() => navigate('/')} 
                className="back-button"
              >
                Volver al inicio
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SearchResults; 