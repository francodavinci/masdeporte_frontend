import React from "react";
import { Link } from "react-router-dom";
import { AiFillLinkedin, AiFillInstagram, AiFillYoutube, AiOutlineWhatsApp, AiOutlineLinkedin, AiOutlineInstagram, AiOutlineYoutube } from 'react-icons/ai';
import "./Footer.css";

const Footer = () => {
  return (
    <div className="f-wrapper">
      <div className="paddings innerWidth flexCenter f-container">
        {/* Left side */}
        <div className="flexColStart f-left">
          <span className="logo-text">MasDeporte</span>
          <span className="secondaryText">
            La solución perfecta para gestionar y reservar tus turnos.
          </span>
        </div>


        {/* Right side */}
        <div className="flexColStart f-right">
          <div className="flexCenter f-menu">
            <a href="https://wa.me/5491131313131" className="social-icon whatsapp-color"><AiOutlineWhatsApp size={30} /></a>
            <a href="https://linkedin.com" className="social-icon linkedin-color"><AiOutlineLinkedin size={30} /></a>
            <a href="https://instagram.com" className="social-icon instagram-color"><AiOutlineInstagram size={30} /></a>
            <a href="https://youtube.com" className="social-icon youtube-color"><AiOutlineYoutube size={30} /></a>
          </div>
          <div className="f-links">
            <Link to="/faq" className="secondaryText faq-link">
              Preguntas Frecuentes
            </Link>
          </div>
          <div className="secondaryText rights-text">
            Todos los derechos reservados &copy; {new Date().getFullYear()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Footer;
