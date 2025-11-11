import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./ProfileMenu.css";

const ProfileMenu = ({ role, onLogout }) => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();

  // Cerrar el menú cuando se hace clic fuera
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleMenuItemClick = (action) => {
    setIsOpen(false);
    action();
  };

  return (
    <div className="profile-menu" ref={menuRef}>
      <div
        className="profile-avatar"
        onClick={() => { setIsOpen(!isOpen); console.log(role); }}
      >
        <div className="avatar-icon">👤</div>
      </div>

      {isOpen && (
        <div className="menu-dropdown">
          {role === "USER" && (
            <div
              className="menu-item"
              onClick={() => handleMenuItemClick(() => navigate("/perfil"))}
            >
              Mi Perfil
            </div>
          )}
          {/* Opciones específicas para ADMIN */}
          {role === "ADMIN" && (
            <div
              className="menu-item"
              onClick={() => handleMenuItemClick(() => navigate("/admin"))}
            >
              Panel Administrativo
            </div>
          )}
          {role === "OWNER" && (
            <div
              className="menu-item"
              onClick={() => handleMenuItemClick(() => navigate("/dashboard"))}
            >
              Mi Club
            </div>
          )}
          {/* Opción de Mis Citas para todos los usuarios */}


          {role === "USER" && (
            <div
              className="menu-item"
              onClick={() => handleMenuItemClick(() => navigate("/mis-turnos"))}
            >
              Mis Turnos
            </div>
          )}
          {/* Opción de cerrar sesión */}
          <div
            className="menu-item logout"
            onClick={() => handleMenuItemClick(onLogout)}
          >
            Cerrar Sesión
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfileMenu;