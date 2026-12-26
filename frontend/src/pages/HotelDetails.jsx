
import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import API from "../services/api";

import {
  MapPin, Star, Wifi, Waves, Utensils,
  Car, Coffee, Compass, ArrowLeft, Send
} from "lucide-react";


function HotelDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [hotel, setHotel] = useState(null);
  const [hotelLoading, setHotelLoading] = useState(true);
  const [hotelError, setHotelError] = useState("");
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewMessage, setReviewMessage] = useState("");
  const [reviewError, setReviewError] = useState("");

 useEffect(() => {
  const fetchHotelDetails = async () => {
    try {
      setHotelLoading(true);
      setHotelError("");

      const response = await API.get(
        `/hotels/${id}/details`
      );

      setHotel(response.data);

    } catch (error) {
      setHotelError(
        error.response?.data?.detail ||
        "Unable to load hotel details."
      );
    } finally {
      setHotelLoading(false);
    }
  };

  fetchHotelDetails();
}, [id]);

const fetchReviews = async () => {
  try {
    const response = await API.get(`/reviews/hotel/${id}`);
    setReviews(response.data);
  } catch (error) {
    console.error("Error fetching reviews:", error);
  }
};

const handleSubmitReview = async () => {
  setReviewMessage("");
  setReviewError("");

  if (rating === 0) {
    setReviewError("Please select a star rating.");
    return;
  }

  if (!comment.trim()) {
    setReviewError("Please write your review.");
    return;
  }

  const token = localStorage.getItem("access_token");

  if (!token) {
    setReviewError("Please login to submit a review.");
    return;
  }

  try {
    setReviewLoading(true);

    await API.post(
      "/reviews/",
      {
        hotel_id: Number(id),
        rating: rating,
        comment: comment.trim(),
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    setReviewMessage("Your review was submitted successfully!");
    setRating(0);
    setComment("");

    await fetchReviews();
  } catch (error) {
    setReviewError(
      error.response?.data?.detail || "Unable to submit your review."
    );
  } finally {
    setReviewLoading(false);
  }
};



 if (hotelLoading) {
  return <div className="hotel-not-found">
    Loading hotel details...
  </div>;
}

if (hotelError || !hotel) {
  return (
    <div className="hotel-not-found">
      <h2>{hotelError || "Hotel not found"}</h2>
      <button onClick={() => navigate("/explore-hotels")}>
        Back to Hotels
      </button>
    </div>
  );
}

  if (!hotel) {
    return (
      <div className="hotel-not-found">
        <h2>Hotel not found</h2>
        <button onClick={() => navigate("/explore-hotels")}>
          Back to Hotels
        </button>
      </div>
    );
  }

  const amenities = [
    { icon: <Wifi />, name: "Free Wi-Fi" },
    { icon: <Waves />, name: "Swimming Pool" },
    { icon: <Utensils />, name: "Restaurant" },
    { icon: <Car />, name: "Free Parking" },
    { icon: <Coffee />, name: "Room Service" },
  ];

  return (
    <div className="hotel-details-page">

      <div className="hotel-details-container">

        <button
          className="hotel-back-button"
          onClick={() => navigate("/explore-hotels")}
        >
          <ArrowLeft size={18} /> Back to Hotels
        </button>

        <div className="hotel-details-heading">
          <div>
            <span className="explore-eyebrow">
              HOTEL STAY
            </span>

            <h1>{hotel.name}</h1>

            <p>
              <MapPin size={17} />
              {hotel.location}
            </p>
          </div>

          <div className="hotel-details-rating">
            <Star size={18} fill="currentColor" />
            {hotel.rating} / 5
          </div>
        </div>

        <div className="hotel-details-gallery">
  {hotel.images && hotel.images.length > 0 ? (
    hotel.images.map((image) => (
      <img
        key={image.id}
        src={image.image_url}
        alt={hotel.name}
        loading="lazy"
      />
    ))
  ) : (
    <div className="hotel-image-placeholder">
      Hotel images coming soon.
    </div>
  )}
</div>

        <div className="hotel-details-layout">

          <main className="hotel-details-main">

            <section className="hotel-description-section">
              <span className="explore-eyebrow">WELCOME TO VISTARA</span>
              <h2>About this stay</h2>
              <p>{hotel.description}</p>
            </section>

            <section className="hotel-amenities-section">
              <h2>What this place offers</h2>

              <div className="hotel-amenities-grid">
                {amenities.map((amenity) => (
                  <div key={amenity.name}>
                    {amenity.icon}
                    <span>{amenity.name}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="hotel-tour-section">
              <span className="explore-eyebrow">EXPERIENCE BEFORE YOU BOOK</span>
              <h2>Explore with a 360° Virtual Tour</h2>
              <p>
                Discover the hotel virtually and experience its spaces
                before making your reservation.
              </p>

              <div className="hotel-tour-placeholder">
                <Compass size={42} />
                <h3>360° Virtual Experience</h3>
                <p>Virtual tour content will be available here.</p>
              </div>
            </section>
                <section className="hotel-reviews-section">
                  <span className="explore-eyebrow">CUSTOMER EXPERIENCES</span>
                  <h2>Guest Reviews</h2>

                  {reviews.length === 0 ? (
                  <p>No reviews yet. Be the first to share your experience!</p>
                  ) : (
                  <div className="hotel-reviews-list">
                 {reviews.map((review) => (
                 <div className="hotel-review-card" key={review.id}>
                 <div className="hotel-review-stars">
                 {[1, 2, 3, 4, 5].map((star) => (
                 <Star
                 key={star}
                 size={17}
                 fill={star <= review.rating ? "currentColor" : "none"}
                />
                ))}
                </div>

                <p>{review.comment || "No comment provided."}</p>

               <small>
               {new Date(review.created_at).toLocaleDateString("en-IN")}
              </small>
              </div>
              ))}
              </div>
              )}
           </section>

           <section className="hotel-write-review">
              <span className="explore-eyebrow">SHARE YOUR EXPERIENCE</span>
              <h2>Write a Review</h2>

              <div className="review-rating-input">
                <p>Your Rating</p>

                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    size={28}
                    onClick={() => setRating(star)}
                    fill={star <= rating ? "#D4A84F" : "none"}
                    color="#D4A84F"
                    style={{ cursor: "pointer" }}
                  />
                ))}
              </div>

              <textarea
                placeholder="Share your experience about this hotel..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={4}
              />

              <button
                className="hotel-book-button"
                onClick={handleSubmitReview}
                disabled={reviewLoading}
              >
                <Send size={16} />
                {reviewLoading ? "Submitting..." : "Submit Review"}
              </button>

              {reviewMessage && (
                <p className="review-success">{reviewMessage}</p>
              )}

              {reviewError && (
                <p className="review-error">{reviewError}</p>
              )}
            </section>

          </main>

          <aside className="hotel-booking-card">
            <span>STARTING FROM</span>

            <h2>
              ₹{Number(hotel.price || 0).toLocaleString("en-IN")}
              <small> / night</small>
            </h2>

            <div className="booking-divider" />

            <label>Check-in</label>
            <input type="date" />

            <label>Check-out</label>
            <input type="date" />

            <label>Guests</label>
            <select defaultValue="2">
              <option value="1">1 Guest</option>
              <option value="2">2 Guests</option>
              <option value="3">3 Guests</option>
              <option value="4">4 Guests</option>
            </select>

            <button
              className="hotel-book-button"
              onClick={() => navigate(`/hotel/${id}/rooms`)}
            >
              Book Now
            </button>

            <p className="booking-note">
              You can explore the hotel before confirming your stay.
            </p>
          </aside>

        </div>
      </div>
    </div>
  );
}

export default HotelDetails;
