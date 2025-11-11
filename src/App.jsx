import { Suspense, useState } from "react";
import "./App.css";
import Layout from "./components/Layout/Layout";
import Website from "./pages/Website";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Properties from "./pages/Properties/Properties";
import { QueryClient, QueryClientProvider } from "react-query";
import { ReactQueryDevtools } from "react-query/devtools";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Property from "./pages/Property/Property";
import UserDetailContext from "./context/UserDetailContext";
import Bookings from "./pages/Bookings/Bookings";
import Favourites from "./pages/Favourites/Favourites";
import Login from "./pages/Auth/Login";
import Register from "./pages/Auth/Register";
import CreateServicePage from "./pages/CreateServicePage/CreateServicePage";
import CongratsPage from "./pages/CongratsPage/CongratsPage";
import BookingSuccessPage from "./pages/BookingSuccessPage/BookingSuccessPage";
import BookingPendingPage from "./pages/BookingPendingPage/BookingPendingPage";
import Dashboard from "./pages/Dashboard/Dashboard";
import FAQPage from "./pages/FAQPage/FAQPage";

import { CompanyProvider } from "./context/CompanyContext";
import CompanyDetail from "./pages/CompanyDetail/CompanyDetail";
import NotFound from "./components/NotFound/NotFound";
import MercadoPagoCallback from "./pages/MercadoPagoCallback/MercadoPagoCallback";
import PaymentCallback from "./pages/PaymentCallback/PaymentCallback";
import MobileRedirect from "./pages/MobileRedirect/MobileRedirect";
import BookingError from "./components/BookingError/BookingError";
import SearchResults from "./pages/SearchResults/SearchResults";
import Profile from "./pages/Profile/Profile";
import MyAppointments from "./pages/MyAppointments/MyAppointments";
import AdminPage from "./pages/AdminPage/AdminPage";
import { login, register } from "./utils/api";

// Mueve la creación del QueryClient FUERA del componente App
const queryClient = new QueryClient();

function App() {
  const [userDetails, setUserDetails] = useState({
    favourites: [],
    bookings: [],
    token: null,
  });

  return (
    <UserDetailContext.Provider value={{ userDetails, setUserDetails }}>
      <CompanyProvider>
        <QueryClientProvider client={queryClient}>
          <BrowserRouter>
            <Suspense fallback={<div>Loading...</div>}>
              <Routes>
                {/* Rutas que usan el layout principal */}
                <Route element={<Layout />}>
                  <Route path="/" element={<Website />} />
                  <Route path="/properties">
                    <Route index element={<Properties />} />
                    <Route path=":propertyId" element={<Property />} />
                  </Route>
                  <Route path="/prestador/crear" element={<CreateServicePage />} />
                  <Route path="/faq" element={<FAQPage />} />
                  <Route path="/bookings" element={<Bookings />} />
                  <Route path="/favourites" element={<Favourites />} />
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/perfil" element={<Profile />} />
                  <Route path="/mis-turnos" element={<MyAppointments />} />
                  <Route path="/admin" element={<AdminPage />} />
                  {/* Ruta de detalle de empresa con parámetro urlSlug */}
                  <Route path="/reservar/:urlSlug" element={<CompanyDetail />} />
                  {/* Ruta de resultados de búsqueda */}
                  <Route path="/search-results" element={<SearchResults />} />
                </Route>
                {/* Rutas fuera del layout principal */}
                <Route path="/login" element={<Login login={login} />} />
                <Route path="/register" element={<Register register={register} />} />
                <Route path="/congrats" element={<CongratsPage />} />
                <Route path="/booking-success" element={<BookingSuccessPage />} />
                <Route path="/booking-pending" element={<BookingPendingPage />} />
                <Route path="/booking-error" element={<BookingError />} />
                <Route path="/dashboard/pagos/callback" element={<MercadoPagoCallback />} />
                <Route path="/payment-callback" element={<PaymentCallback />} />
                <Route path="/mobile-redirect" element={<MobileRedirect />} />
                {/* Página 404 */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
          <ToastContainer />
          <ReactQueryDevtools initialIsOpen={false} />
        </QueryClientProvider>
      </CompanyProvider>
    </UserDetailContext.Provider>
  );
}

export default App;
