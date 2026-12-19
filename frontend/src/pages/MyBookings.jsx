
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CalendarDays,
  BedDouble,
  Users,
  MapPin,
  Clock,
  ArrowLeft,
  RefreshCw,
  Hotel,
  ArrowRight
} from "lucide-react";
import API from "../services/api";

function MyBookings() {
  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError("");

      const token =
        localStorage.getItem("access_token") ||
        sessionStorage.getItem("access_token");

      if (!token) {
        navigate("/login");
        return;
      }

      const response = await API.get("/bookings/", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      setBookings(response.data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to load your bookings."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  };

  return (
    <div className="my-bookings-page">
      <div className="my-bookings-container">

        <button
          className="my-bookings-back"
          onClick={() => navigate("/customer-dashboard")}
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </button>

        <div className="my-bookings-heading">
          <span className="explore-eyebrow">
            YOUR TRAVEL JOURNEY
          </span>

          <h1>My Bookings</h1>

          <p>
            All your journeys, reservations and stays in one place.
          </p>
        </div>

        <div className="my-bookings-top">
          <div>
            <h2>Your reservations</h2>
            <p>
              {bookings.length} booking(s) found
            </p>
          </div>

          <button
            className="my-bookings-refresh"
            onClick={fetchBookings}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="my-bookings-message">
            Loading your bookings...
          </div>
        ) : error ? (
          <div className="my-bookings-message error">
            {error}
          </div>
        ) : bookings.length === 0 ? (
          <div className="my-bookings-empty">
            <CalendarDays size={45} />
            <h2>No bookings yet</h2>
            <p>
              Your reservations will appear here after
              booking a room.
            </p>

            <button onClick={() => navigate("/explore-hotels")}>
              Explore Hotels
              <ArrowRight size={16} />
            </button>
          </div>
        ) : (
          <div className="my-bookings-list">
            {bookings.map((booking) => (
              <article
                className="my-booking-card"
                key={booking.id}
              >

                <div className="my-booking-card-header">
                  <div className="my-booking-title">
                    <div className="my-booking-icon">
                      <Hotel size={22} />
                    </div>

                    <div>
                      <span>BOOKING ID</span>
                      <h3>#{booking.id}</h3>
                    </div>
                  </div>

                  <span
                    className={`my-booking-status ${
                      booking.booking_status?.toLowerCase()
                    }`}
                  >
                    {booking.booking_status}
                  </span>
                </div>

                <div className="my-booking-details">

                  <div className="my-booking-detail">
                    <CalendarDays size={19} />
                    <span>
                      <small>Check-in</small>
                      <strong>
                        {formatDate(booking.check_in)}
                      </strong>
                    </span>
                  </div>

                  <div className="my-booking-detail">
                    <CalendarDays size={19} />
                    <span>
                      <small>Check-out</small>
                      <strong>
                        {formatDate(booking.check_out)}
                      </strong>
                    </span>
                  </div>

                  <div className="my-booking-detail">
                   <BedDouble size={19} />
                   <span>
                     <small>Room Type</small>
                     <strong>{booking.room_type || `Room ${booking.room_id}`}</strong>
                   </span>
                  </div>

                  <div className="my-booking-detail">
                    <Users size={19} />
                    <span>
                      <small>Guests</small>
                      <strong>{booking.guests}</strong>
                    </span>
                  </div>

                  <div className="my-booking-detail">
                   <MapPin size={19} />
                   <span>
                    <small>Hotel</small>
                    <strong>{booking.hotel_name || "Not available"}</strong>
                   </span>
                 </div>

                </div>

                <div className="my-booking-card-footer">
                  <div>
                    <small>Total amount</small>
                    <h2>
                      ₹{Number(
                        booking.total_amount
                      ).toLocaleString("en-IN")}
                    </h2>
                  </div>

                  <span className="my-booking-date">
                    <Clock size={14} />
                    Booked {formatDate(booking.created_at)}
                  </span>
                </div>

              </article>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}

export default MyBookings;
