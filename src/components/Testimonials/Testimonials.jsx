import React from "react";
import "./Testimonials.css";
import { Swiper, SwiperSlide, useSwiper } from "swiper/react";
import SwiperCore, { Autoplay } from 'swiper';
import "swiper/css";

SwiperCore.use([Autoplay]);

const Testimonials = () => {
  const testimonials = [
    {
      name: "María García",
      rating: 5,
      comment: "Excelente servicio, muy profesionales y atentos.",
      date: "Marzo 2024"
    },
    {
      name: "Juan Pérez",
      rating: 4,
      comment: "Muy buena experiencia, lo recomiendo ampliamente.",
      date: "Febrero 2024"
    },
    {
      name: "Ana Martínez",
      rating: 5,
      comment: "El mejor servicio que he recibido, superó mis expectativas.",
      date: "Enero 2024"
    }
  ];

  return (
    <div className="t-wrapper">
      <div className="paddings innerWidth t-container">
        <div className="flexColStart t-head">
          <span className="primaryText">Lo que dicen nuestros clientes</span>
          <span className="orangeText">Testimonios</span>
        </div>

        <Swiper slidesPerView={1} spaceBetween={30}
          loop={true}
          autoplay={{
            delay: 3000,
            disableOnInteraction: false,
            pauseOnMouseEnter: true,
          }}>
          {testimonials.map((testimonial, i) => (
            <SwiperSlide key={i}>
              <div className="flexColStart t-card">
                <div className="t-rating">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <span key={i}>⭐</span>
                  ))}
                </div>
                <span className="secondaryText">"{testimonial.comment}"</span>
                <span className="primaryText">{testimonial.name}</span>
                <span className="secondaryText">{testimonial.date}</span>
              </div>
            </SwiperSlide>
          ))}
          <SlideNextButton />
        </Swiper>
      </div>
    </div>
  );
};

export default Testimonials;

const SlideNextButton = () => {
  const swiper = useSwiper();
  return (
    <div className="flexCenter t-buttons">
      <button onClick={() => swiper.slidePrev()} className="t-prevButton">
        &lt;
      </button>
      <button onClick={() => swiper.slideNext()} className="t-nextButton">
        &gt;
      </button>
    </div>
  );
};