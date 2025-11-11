import React from "react";
import "./SideMenu.css";

const SideMenu = ({ activeSection, setActiveSection }) => {
  const menuItems = [
    { id: "home", label: "Inicio", icon: "🏠" },
    { id: "services", label: "Servicios", icon: "🏢" },
    { id: "appointments", label: "Turnos", icon: "📅" }, // Añadida opción de Turnos
    { id: "payments", label: "Pagos", icon: "💳" }, // Nuevo ítem de Pagos
    { id: "google-calendar", label: "Google Calendar", icon: "🗓️" }, // Nueva opción de Google Calendar
    {
      id: 'coupons',
      label: 'Cupones',
      icon: '🎫'
    },
    { id: "configuration", label: "Configuración", icon: "⚙️" }, // Nuevo ítem de Agenda
    // { id: "settings", label: "Configuración", icon: "⚙️" } // Comentado hasta implementar
  ];

  return (
    <div className="side-menu">
      <div className="menu-header">
        <h3>Mi Negocio</h3>
      </div>
      <div className="menu-items">
        {menuItems.map((item) => (
          <div
            key={item.id}
            className={`menu-item ${activeSection === item.id ? "active" : ""}`}
            onClick={() => setActiveSection(item.id)}
          >
            <span className="menu-icon">{item.icon}</span>
            <span className="menu-label">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SideMenu;