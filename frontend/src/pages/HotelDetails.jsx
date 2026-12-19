
import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import API from "../services/api";

import {
  MapPin, Star, Wifi, Waves, Utensils,
  Car, Coffee, Compass, ArrowLeft, Send
} from "lucide-react";

const hotels = [
  {
    id: 1,
    name: "The Grand Palace Resort",
    location: "Munnar, Kerala",
    rating: 4.8,
    price: 8500,
    category: "Luxury",
    image: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=1200",
    description: "A peaceful luxury escape surrounded by beautiful landscapes. Enjoy elegant rooms, beautiful mountain views and exceptional hospitality.",
  },
  {
    id: 2,
    name: "Ocean Pearl Resort",
    location: "Goa, India",
    rating: 4.6,
    price: 6500,
    category: "Beach",
    image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200",
    description: "Experience beautiful ocean views and relaxing beach stays.",
  },
  {
    id: 3,
    name: "Mountain View Retreat",
    location: "Wayanad, Kerala",
    rating: 4.5,
    price: 4200,
    category: "Nature",
    image: "https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=1200",
    description: "Enjoy a refreshing stay surrounded by green mountains.",
  },
  {
    id: 4,
    name: "Royal Heritage Hotel",
    location: "Jaipur, Rajasthan",
    rating: 4.9,
    price: 10500,
    category: "Luxury",
    image: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=1200",
    description: "Discover traditional architecture and royal hospitality.",
  },
  {
    id: 5,
    name: "Lakeview Boutique Stay",
    location: "Alleppey, Kerala",
    rating: 4.4,
    price: 3800,
    category: "Nature",
    image: "https://images.unsplash.com/photo-1510798831971-661eb04b3739?w=1200",
    description: "A relaxing escape beside beautiful Kerala backwaters.",
  },
  {
    id: 6,
    name: "Skyline Grand Hotel",
    location: "Bangalore, Karnataka",
    rating: 4.3,
    price: 5500,
    category: "City",
    image: "https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=1200",
    description: "A comfortable modern stay in the heart of the city.",
  },
];

function HotelDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewMessage, setReviewMessage] = useState("");
  const [reviewError, setReviewError] = useState("");

  useEffect(() => {
  fetchReviews();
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



  const hotel = hotels.find((item) => item.id === Number(id));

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
              {hotel.category.toUpperCase()} STAY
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
          <img src={hotel.image} alt={hotel.name} />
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
              ₹{hotel.price.toLocaleString("en-IN")}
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
