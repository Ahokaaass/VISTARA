
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Navbar from "./components/Navbar";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import CustomerDashboard from "./pages/CustomerDashboard";
import HotelOwnerDashboard from "./pages/HotelOwnerDashboard";
import ExploreHotels from "./pages/ExploreHotels";
import HotelDetails from "./pages/HotelDetails";
import RoomSelection from "./pages/RoomSelection";
import Booking from "./pages/Booking";
import MyBookings from "./pages/MyBookings";
import AdminDashboard from "./pages/AdminDashboard";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Home Page */}
        <Route
          path="/"
          element={
            <>
              <Navbar />
              <Home />
            </>
          }
        />

        {/* Authentication */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Password Recovery */}
<Route
  path="/forgot-password"
  element={<ForgotPassword />}
/>

<Route
  path="/reset-password"
  element={<ResetPassword />}
/>

        {/* Customer Dashboard */}
        <Route
          path="/customer-dashboard"
          element={
            <>
              <Navbar />
              <CustomerDashboard />
            </>
          }
        />

        {/* Hotel Owner Dashboard */}
        <Route
          path="/hotel-owner-dashboard"
          element={
            JSON.parse(localStorage.getItem("user") || "null")?.role === "hotel_owner" ? (
              <>
                <Navbar />
                <HotelOwnerDashboard />
              </>
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />


        {/* Administrator Dashboard */}
        <Route
          path="/admin-dashboard"
          element={
            JSON.parse(localStorage.getItem("user") || "null")?.role === "admin" ? (
              <>
                <AdminDashboard />
              </>
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* Explore Hotels */}
        <Route
          path="/explore-hotels"
          element={
            <>
              <Navbar />
              <ExploreHotels />
            </>
          }
        />

        {/* Hotel Details */}
        <Route
          path="/hotel/:id"
          element={
            <>
              <Navbar />
              <HotelDetails />
            </>
          }
        />

        {/* Room Selection */}
        <Route
          path="/hotel/:id/rooms"
          element={
            <>
              <Navbar />
              <RoomSelection />
            </>
          }
        />

        {/* Booking Page */}
        <Route
          path="/booking"
          element={
            <>
              <Navbar />
              <Booking />
            </>
          }
        />

        {/* My Bookings */}
        <Route
          path="/my-bookings"
          element={
            <>
              <Navbar />
              <MyBookings />
            </>
          }
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
