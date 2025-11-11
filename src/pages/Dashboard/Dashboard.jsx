import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./Dashboard.css";
import SideMenu from "../../components/SideMenu/SideMenu";
import DashboardHome from "../../components/DashboardHome/DashboardHome";
import ServicesList from "../../components/ServicesList/ServicesList";
import AppointmentsList from "../../components/AppointmentsList/AppointmentsList"; // Nuevo componente
import PaymentsPage from "../../components/PaymentsPage/PaymentsPage"; // Nueva sección de pagos
import ConfigurationPage from "../ConfigurationPage/ConfigurationPage"; // Nueva página de configuración
import GoogleCalendarConfig from "../../components/GoogleCalendarConfig/GoogleCalendarConfig"; // Configuración de Google Calendar
import CouponManagement from "../../components/CouponManagement/CouponManagement";
import PendingApproval from "../../components/PendingApproval/PendingApproval";
import CompanyStatusToggle from "../../components/CompanyStatusToggle/CompanyStatusToggle";
import { useCompany } from "../../hooks/useCompany";

const Dashboard = () => {
  const [activeSection, setActiveSection] = useState("home");
  const navigate = useNavigate();
  const { company, loading, error } = useCompany();

  // Debug: Log para verificar el estado
  console.log("Dashboard - loading:", loading, "company:", company, "error:", error);

  // Si está cargando, mostrar loading
  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Verificando acceso al dashboard...</p>
      </div>
    );
  }

  // Si no hay empresa o hay error, redirigir
  if (error || !company) {
    navigate('/');
    return null;
  }

  // Si la empresa no está aceptada ni desactivada (solo PENDING o CANCELLED), mostrar componente de pendiente
  if (company.requestStatus && company.requestStatus !== 'ACCEPTED' && company.requestStatus !== 'DELETED') {
    return <PendingApproval />;
  }

  // Función para renderizar la sección activa
  const renderSection = () => {
    switch (activeSection) {
      case "home":
        return <DashboardHome />;
      case "services":
        return <ServicesList />;
      case "appointments":
        return <AppointmentsList />; // Nueva sección de turnos
      case "payments":
        return <PaymentsPage />; // Nueva sección de pagos
      case "configuration":
        return <ConfigurationPage company={company} />; // Pasar company como prop
      case "google-calendar":
        return <GoogleCalendarConfig />; // Nueva sección de Google Calendar
        case 'coupons':
          return <CouponManagement />;
  
      // case "settings":
      //   return <BusinessSettings />;
      default:
        return <DashboardHome />;
    }
  };

  return (
    <div className="dashboard-container">
      <SideMenu activeSection={activeSection} setActiveSection={setActiveSection} />
      <div className="dashboard-content">
        <div className="dashboard-main">
          {renderSection()}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;