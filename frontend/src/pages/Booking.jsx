
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  Users,
  BedDouble,
  CheckCircle
} from "lucide-react";
import API from "../services/api";

function Booking() {
  const navigate = useNavigate();
  const location = useLocation();

  const room = location.state?.room;
  const hotelId = location.state?.hotelId;

  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState(2);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(null);

  if (!room || !hotelId) {
    return (
      <div className="booking-page">
        <div className="booking-empty">
          <h2>No room selected</h2>
          <p>Please select a room before continuing.</p>
          <button onClick={() => navigate("/explore-hotels")}>
            Explore Hotels
          </button>
        </div>
      </div>
    );
  }

  const nights =
    checkIn && checkOut
      ? Math.max(
          0,
          Math.ceil(
            (new Date(checkOut) - new Date(checkIn)) /
            (1000 * 60 * 60 * 24)
          )
        )
      : 0;

  const total = nights * room.price;
  const today = new Date().toISOString().split("T")[0];

  const handleBooking = async () => {
    setError("");

    if (!checkIn || !checkOut || nights <= 0) {
      setError("Please select valid check-in and check-out dates.");
      return;
    }

    const token =
      localStorage.getItem("access_token") ||
      sessionStorage.getItem("access_token");

    if (!token) {
      setError("Please log in before making a booking.");
      navigate("/login");
      return;
    }

    try {
      setLoading(true);

      const response = await API.post(
        "/bookings/",
        {
          hotel_id: Number(hotelId),
          room_id: Number(room.id),
          check_in: `${checkIn}T12:00:00`,
          check_out: `${checkOut}T11:00:00`,
          guests: Number(guests),
          total_amount: total
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setSuccess(response.data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to complete your booking. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="booking-page">
        <div className="booking-empty">
          <CheckCircle size={55} color="#2f6f5e" />
          <h1>Booking submitted successfully!</h1>
          <p>Your booking ID is #{success.id}.</p>
          <p>Status: {success.booking_status}</p>
          <h2>
            ₹{success.total_amount.toLocaleString("en-IN")}
          </h2>
          <button onClick={() => navigate("/customer-dashboard")}>
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="booking-page">
      <div className="booking-container">

        <button
          className="booking-back-button"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft size={18} />
          Back
        </button>

        <div className="booking-heading">
          <span className="explore-eyebrow">
            COMPLETE YOUR JOURNEY
          </span>
          <h1>Review your booking.</h1>
          <p>Just a few more details before your stay.</p>
        </div>

        <div className="booking-layout">

          <section className="booking-form-card">
            <h2>Your Stay Details</h2>

            <div className="booking-room-info">
              <img src={room.image} alt={room.name} />

              <div>
                <span className="explore-eyebrow">
                  SELECTED ROOM
                </span>
                <h3>{room.name}</h3>
                <p>
                  <BedDouble size={15} />
                  {room.size}
                </p>
                <p>
                  <Users size={15} />
                  Up to {room.capacity} guests
                </p>
              </div>
            </div>

            <div className="booking-input-grid">
              <div className="booking-field">
                <label>Check-in Date</label>
                <div className="booking-input">
                  <CalendarDays size={18} />
                  <input
                    type="date"
                    min={today}
                    value={checkIn}
                    onChange={(e) => {
                      setCheckIn(e.target.value);
                      if (checkOut && e.target.value >= checkOut) {
                        setCheckOut("");
                      }
                    }}
                  />
                </div>
              </div>

              <div className="booking-field">
                <label>Check-out Date</label>
                <div className="booking-input">
                  <CalendarDays size={18} />
                  <input
                    type="date"
                    min={checkIn || today}
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                    disabled={!checkIn}
                  />
                </div>
              </div>

              <div className="booking-field">
                <label>Number of Guests</label>
                <div className="booking-input">
                  <Users size={18} />
                  <select
                    value={guests}
                    onChange={(e) => setGuests(Number(e.target.value))}
                  >
                    {Array.from(
                      { length: room.capacity },
                      (_, i) => i + 1
                    ).map((number) => (
                      <option key={number} value={number}>
                        {number} {number === 1 ? "Guest" : "Guests"}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </section>

          <aside className="booking-summary-card">
            <span className="explore-eyebrow">
              YOUR RESERVATION
            </span>

            <h2>Booking Summary</h2>

            <div className="booking-summary-row">
              <span>Room</span>
              <strong>{room.name}</strong>
            </div>

            <div className="booking-summary-row">
              <span>Price per night</span>
              <strong>₹{room.price.toLocaleString("en-IN")}</strong>
            </div>

            <div className="booking-summary-row">
              <span>Guests</span>
              <strong>{guests}</strong>
            </div>

            <div className="booking-summary-row">
              <span>Number of nights</span>
              <strong>{nights}</strong>
            </div>

            <div className="booking-total">
              <span>Estimated Total</span>
              <h2>₹{total.toLocaleString("en-IN")}</h2>
            </div>

            {error && (
              <p style={{ color: "red", marginBottom: "15px" }}>
                {error}
              </p>
            )}

            <button
              className="booking-confirm-button"
              disabled={loading || nights <= 0}
              onClick={handleBooking}
            >
              <CheckCircle size={18} />
              {loading ? "Submitting..." : "Confirm Booking"}
            </button>

            <p className="booking-note">
              Your booking will be submitted for confirmation.
            </p>
          </aside>

        </div>
      </div>
    </div>
  );
}

export default Booking;
