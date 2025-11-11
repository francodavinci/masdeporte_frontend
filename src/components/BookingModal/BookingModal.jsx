import React, { useContext, useState } from "react";
import { useMutation } from "react-query";
import UserDetailContext from "../../context/UserDetailContext.jsx";
import { bookVisit } from "../../utils/api.js";
import { toast } from "react-toastify";
import dayjs from "dayjs";
import "./BookingModal.css";

const BookingModal = ({ opened, setOpened, email, propertyId }) => {
  const [value, setValue] = useState("");
  const {
    userDetails: { token },
    setUserDetails,
  } = useContext(UserDetailContext);

  const handleBookingSuccess = () => {
    toast.success("Has reservado tu visita exitosamente", {
      position: "bottom-right",
    });
    setUserDetails((prev) => ({
      ...prev,
      bookings: [
        ...prev.bookings,
        {
          id: propertyId,
          date: dayjs(value).format("DD/MM/YYYY"),
        },
      ],
    }));
  };

  const { mutate, isLoading } = useMutation({
    mutationFn: () => bookVisit(value, propertyId, email, token),
    onSuccess: () => handleBookingSuccess(),
    onError: ({ response }) => toast.error(response.data.message),
    onSettled: () => setOpened(false),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (value) {
      mutate();
    }
  };

  const closeModal = () => {
    setOpened(false);
    setValue("");
  };

  // Obtener la fecha mínima (hoy)
  const today = new Date().toISOString().split('T')[0];

  if (!opened) return null;

  return (
    <div className="modal-overlay" onClick={closeModal}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Selecciona la fecha de tu visita</h3>
          <button className="modal-close" onClick={closeModal}>✕</button>
        </div>
        
        <form onSubmit={handleSubmit} className="booking-form">
          <div className="form-content">
            <div className="form-group">
              <label htmlFor="visit-date" className="form-label">
                Fecha de visita
              </label>
              <input
                type="date"
                id="visit-date"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                min={today}
                className="date-input"
                required
              />
            </div>
          </div>
          
          <div className="modal-footer">
            <button 
              type="button" 
              onClick={closeModal}
              className="btn btn-outline"
              disabled={isLoading}
            >
              Cancelar
            </button>
            <button 
              type="submit"
              className="btn btn-primary"
              disabled={!value || isLoading}
            >
              {isLoading ? "Reservando..." : "Reservar visita"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BookingModal;
