import React, { useState } from "react";
import "./Header.css";
import { BiMenuAltRight } from "react-icons/bi";
import { getMenuStyles } from "../../utils/common";
import OutsideClickHandler from "react-outside-click-handler";
import { Link, NavLink, useNavigate } from "react-router-dom";
import ProfileMenu from "../ProfileMenu/ProfileMenu";
import AddPropertyModal from "../AddPropertyModal/AddPropertyModal";
import { useAuth } from "../../hooks/useAuth";
import { handleLogout } from "../../utils/api";
import { toast } from "react-toastify";

const Header = () => {
  const [menuOpened, setMenuOpened] = useState(false);
  const [modalOpened, setModalOpened] = useState(false);
  const navigate = useNavigate();
  const { isAuthenticated, role } = useAuth();

  const handleAddPropertyClick = () => {
    if (isAuthenticated) {
      setModalOpened(true);
    } else {
      navigate("/login", { replace: true });
    }
  };

  const onLogout = () => {
    handleLogout();
    navigate("/", { replace: true });
  };

  return (
    <section className="h-wrapper">
      <div className="flexCenter innerWidth paddings h-container">
        {/* logo */}
        <Link to="/" className="primaryText" style={{ color: "#FFF" }}>
          MasDeporte
        </Link>

        {/* menu */}
        <OutsideClickHandler
          onOutsideClick={() => {
            setMenuOpened(false);
          }}
        >
          <div
            className="flexCenter h-menu"
            style={getMenuStyles(menuOpened)}
          >
            <NavLink to="/">Servicios</NavLink>
            <a href="mailto:contacto@agendalo.com">Contacto</a>

            {/* Prestadores - solo visible para admin */}
            {role === "ADMIN" && (
              <div onClick={handleAddPropertyClick}>Prestadores</div>
            )}
            <AddPropertyModal opened={modalOpened} setOpened={setModalOpened} />

            {/* Botones de autenticación */}
            {!isAuthenticated ? (
              <>
                <button
                  className="button"
                  onClick={() => navigate("/login")}
                >
                  Iniciar Sesión
                </button>
                <button
                  className="button register-btn"
                  onClick={() => navigate("/register")}
                >
                  Registrarse
                </button>
              </>
            ) : (
              <>
                {/* Menú para usuarios autenticados */}
                <NavLink to="/mis-turnos">Mis turnos</NavLink>
                <ProfileMenu 
                  role={role}
                  onLogout={onLogout}
                />
              </>
            )}
          </div>
        </OutsideClickHandler>

        {/* Menu hamburguesa para pantallas pequeñas */}
        <div
          className="menu-icon"
          onClick={() => setMenuOpened((prev) => !prev)}
        >
          <BiMenuAltRight size={30} />
        </div>
      </div>
    </section>
  );
};

export default Header;