import React from "react";
import ErrorPage from "../../pages/ErrorPage/ErrorPage";

const NotFound = () => {
  return (
    <ErrorPage 
      title="Página no encontrada"
      message="La página que buscas no existe. Puede que la URL esté mal escrita o que la página haya sido movida."
      showRetry={false}
    />
  );
};

export default NotFound;