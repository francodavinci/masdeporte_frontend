import React, { useState, useEffect } from "react";
import {
  Accordion,
  AccordionItem,
  AccordionItemHeading,
  AccordionItemButton,
  AccordionItemPanel,
  AccordionItemState,
} from "react-accessible-accordion";
import "react-accessible-accordion/dist/fancy-example.css";
import { MdOutlineArrowDropDown } from "react-icons/md";
import data from "../../utils/accordion.jsx";
import "./Value.css";

const Value = () => {
  return (
    <section id="value" className="v-wrapper">
      <div className="paddings innerWidth about-section">
        <div className="flexColStart">
          <span className="orangeText">Sobre Nosotros</span>
          <span className="primaryText">Nuestra Historia</span>
        </div>

        <div className="about-content">
          <p className="secondaryText">
            Somos una empresa comprometida con la excelencia y la innovación en la gestión de reservas deportivas. Nos dedicamos a ofrecer soluciones que simplifican y optimizan la experiencia de quienes buscan alquilar canchas de manera rápida y eficiente.
          </p>
          <p className="secondaryText">
            Ser referentes en la transformación digital del sector deportivo, liderando la evolución en la forma en que se reservan y administran espacios deportivos.          </p>
        </div>

        <div className="stats-container">
          <div className="stats-grid">
            <div className="stat-item">
              <span className="stat-number">+1000</span>
              <span className="stat-label">Clientes Satisfechos</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">5</span>
              <span className="stat-label">Años de Experiencia</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">+50</span>
              <span className="stat-label">Profesionales</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">98%</span>
              <span className="stat-label">Tasa de Satisfacción</span>
            </div>
          </div>
        </div>

        <div className="features-container">
          <div className="features-grid">
            <div className="feature-item">
              <div className="feature-icon">🎯</div>
              <h3>Misión</h3>
              <p>Brindar soluciones tecnológicas innovadoras que faciliten y mejoren la experiencia de reservar y gestionar canchas deportivas.</p>
            </div>
            <div className="feature-item">
              <div className="feature-icon">👁️</div>
              <h3>Visión</h3>
              <p>Ser referentes en la transformación digital del sector deportivo, liderando la evolución en la forma en que se reservan y administran espacios deportivos.</p>
            </div>
            <div className="feature-item">
              <div className="feature-icon">⭐</div>
              <h3>Valores</h3>
              <p>Excelencia, innovación, compromiso con el deporte y foco en el usuario.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="paddings innerWidth flexCenter v-container">
        <div className="v-left">
          <div className="image-container">
            <img src="/man_bookin.jpg" alt="" />
          </div>
        </div>

        <div className="flexColStart v-right">
          <span className="orangeText">Nuestro Valor</span>
          <span className="primaryText">El valor que te brindamos</span>

          <Accordion
            className="accordion"
            allowMultipleExpanded={false}
            preExpanded={[0]}
          >
            {data.map((item, i) => {
              return (
                <AccordionItem className="accordionItem" uuid={i} key={i}>
                  <AccordionItemHeading>
                    <AccordionItemButton className="flexCenter accordionButton ">
                      <div className="flexCenter icon">{item.icon}</div>
                      <span
                        className="primaryText"
                      >
                        {item.heading}
                      </span>
                      <div className="flexCenter icon">
                        <MdOutlineArrowDropDown size={20} />
                      </div>
                    </AccordionItemButton>
                  </AccordionItemHeading>
                  <AccordionItemPanel>
                    <p className="secondaryText">{item.detail}</p>
                  </AccordionItemPanel>
                </AccordionItem>
              );
            })}
          </Accordion>
        </div>
      </div>
    </section>
  );
};

export default Value;
