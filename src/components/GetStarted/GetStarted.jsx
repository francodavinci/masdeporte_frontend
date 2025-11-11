import React from "react";
import { FaCalendarCheck, FaClipboardList, FaComments, FaTools } from "react-icons/fa";
import "./GetStarted.css";
import { toast } from "react-toastify";

import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { useCompanyContext } from "../../context/CompanyContext";

const FeatureCard = ({ icon, title, description }) => (


  <div className="feature-card">
    {icon}
    <p className="feature-title">{title}</p>
    <p className="feature-description">{description}</p>
  </div>
);



const GetStarted = () => {

  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { companyDetails } = useCompanyContext();

  const handleClick = async (event) => {
    if (!isAuthenticated) {
      event.preventDefault();
      toast.error("Debes iniciar sesión para crear un servicio");
      return;
    }
    
    if (companyDetails && companyDetails.companyId) {
      // Si hay companyDetails, significa que ya tiene una empresa
      event.preventDefault();
      toast.error("Ya tienes un club creado. No puedes crear otro.");
      navigate("/dashboard");
      return;
    }
    navigate("/prestador/crear");
  }

  return (
    <div id="get-started" className="g-wrapper">
      <div className="paddings innerWidth g-container">
        <div className="flexColCenter inner-container">
          <span className="primaryText">
            Gestiona la agenda de tu emprendimiento de forma sencilla con Agendalo
          </span>
          <span className="secondaryText">
            Optimiza tu tiempo y aumenta tu eficiencia. Con nuestra aplicación, puedes:
          </span>
          <div className="features-container">
            <FeatureCard
              icon={<FaCalendarCheck size={50} color="#007BFF" />}
              title="Recibir y gestionar turnos"
              description="en tiempo real"
            />
            <FeatureCard
              icon={<FaClipboardList size={50} color="#007BFF" />}
              title="Organizar tus citas"
              description="de manera eficiente"
            />
            <FeatureCard
              icon={<FaComments size={50} color="#007BFF" />}
              title="Mejorar la comunicación"
              description="con tus clientes"
            />
            <FeatureCard
              icon={<FaTools size={50} color="#007BFF" />}
              title="Acceder a herramientas avanzadas"
              description="de planificación"
            />
          </div>
          <button className="button" onClick={handleClick}>
            Comenzar ahora
          </button>
        </div>
      </div>
    </div>
  );
};

export default GetStarted;
