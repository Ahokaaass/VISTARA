
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  MapPin,
  Star,
  SlidersHorizontal,
  Heart,
  ArrowRight,
  Compass
} from "lucide-react";

const hotels = [
  {
    id: 1,
    name: "The Grand Palace Resort",
    location: "Munnar, Kerala",
    rating: 4.8,
    price: 8500,
    category: "Luxury",
    image: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=900",
    description: "A peaceful luxury escape surrounded by beautiful landscapes."
  },
  {
    id: 2,
    name: "Ocean Pearl Resort",
    location: "Goa, India",
    rating: 4.6,
    price: 6500,
    category: "Beach",
    image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=900",
    description: "Experience beautiful ocean views and relaxing beach stays."
  },
  {
    id: 3,
    name: "Mountain View Retreat",
    location: "Wayanad, Kerala",
    rating: 4.5,
    price: 4200,
    category: "Nature",
    image: "https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=900",
    description: "Enjoy a refreshing stay surrounded by green mountains."
  },
  {
    id: 4,
    name: "Royal Heritage Hotel",
    location: "Jaipur, Rajasthan",
    rating: 4.9,
    price: 10500,
    category: "Luxury",
    image: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=900",
    description: "Discover traditional architecture and royal hospitality."
  },
  {
    id: 5,
    name: "Lakeview Boutique Stay",
    location: "Alleppey, Kerala",
    rating: 4.4,
    price: 3800,
    category: "Nature",
    image: "https://images.unsplash.com/photo-1510798831971-661eb04b3739?w=900",
    description: "A relaxing escape beside beautiful Kerala backwaters."
  },
  {
    id: 6,
    name: "Skyline Grand Hotel",
    location: "Bangalore, Karnataka",
    rating: 4.3,
    price: 5500,
    category: "City",
    image: "https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=900",
    description: "A comfortable modern stay in the heart of the city."
  }
];

function ExploreHotels() {
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [maxPrice, setMaxPrice] = useState(15000);
  const [minRating, setMinRating] = useState("0");
  const [category, setCategory] = useState("All");

  const filteredHotels = hotels.filter((hotel) => {
    const matchesSearch =
      hotel.name.toLowerCase().includes(search.toLowerCase()) ||
      hotel.location.toLowerCase().includes(search.toLowerCase());

    const matchesPrice = hotel.price <= maxPrice;
    const matchesRating = hotel.rating >= Number(minRating);
    const matchesCategory =
      category === "All" || hotel.category === category;

    return matchesSearch && matchesPrice && matchesRating && matchesCategory;
  });

  return (
    <div className="explore-page">

      {/* PAGE HEADER */}
      <section className="explore-header">
        <span className="explore-eyebrow">DISCOVER YOUR NEXT ESCAPE</span>
        <h1>Find your perfect stay.</h1>
        <p>
          Explore extraordinary hotels and experience your stay
          before you even arrive.
        </p>

        <div className="explore-search">
          <MapPin size={21} />
          <input
            type="text"
            placeholder="Search by hotel name or destination..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button>
            <Search size={18} />
            Search
          </button>
        </div>
      </section>

      {/* RESULTS AND FILTERS */}
      <section className="explore-content">

        <div className="explore-results-heading">
          <div>
            <span className="explore-eyebrow">CURATED FOR YOU</span>
            <h2>Explore Hotels</h2>
            <p>{filteredHotels.length} stays available</p>
          </div>

          <div className="explore-sort-label">
            <SlidersHorizontal size={18} />
            Refine your search
          </div>
        </div>

        <div className="explore-layout">

          {/* FILTER SIDEBAR */}
          <aside className="hotel-filters">
            <h3>Filters</h3>

            <div className="filter-group">
              <label>Maximum Price</label>
              <h4>₹{maxPrice.toLocaleString("en-IN")}</h4>
              <input
                type="range"
                min="2000"
                max="15000"
                step="500"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
              />
              <div className="filter-range-labels">
                <span>₹2,000</span>
                <span>₹15,000+</span>
              </div>
            </div>

            <div className="filter-group">
              <label>Minimum Rating</label>
              <select
                value={minRating}
                onChange={(e) => setMinRating(e.target.value)}
              >
                <option value="0">All Ratings</option>
                <option value="4">4+ Stars</option>
                <option value="4.5">4.5+ Stars</option>
                <option value="4.8">4.8+ Stars</option>
              </select>
            </div>

            <div className="filter-group">
              <label>Hotel Type</label>
              {["All", "Luxury", "Beach", "Nature", "City"].map((type) => (
                <button
                  key={type}
                  className={`filter-category ${category === type ? "selected" : ""}`}
                  onClick={() => setCategory(type)}
                >
                  {type}
                </button>
              ))}
            </div>

            <button
              className="clear-filters"
              onClick={() => {
                setSearch("");
                setMaxPrice(15000);
                setMinRating("0");
                setCategory("All");
              }}
            >
              Clear all filters
            </button>
          </aside>

          {/* HOTEL CARDS */}
          <div className="hotel-results-grid">
            {filteredHotels.length > 0 ? (
              filteredHotels.map((hotel) => (
                <article className="explore-hotel-card" key={hotel.id}>

                  <div className="hotel-card-image">
                    <img src={hotel.image} alt={hotel.name} />

                    <span className="hotel-category">
                      {hotel.category}
                    </span>

                    <button
                      className="hotel-favourite"
                      aria-label="Add to wishlist"
                    >
                      <Heart size={19} />
                    </button>
                  </div>

                  <div className="hotel-card-details">
                    <div className="hotel-location">
                      <MapPin size={14} />
                      {hotel.location}
                    </div>

                    <h3>{hotel.name}</h3>
                    <p>{hotel.description}</p>

                    <div className="hotel-rating">
                      <Star size={15} fill="currentColor" />
                      <strong>{hotel.rating}</strong>
                      <span>Guest rating</span>
                    </div>

                    <div className="hotel-card-footer">
                      <div>
                        <strong>
                          ₹{hotel.price.toLocaleString("en-IN")}
                        </strong>
                        <span>/ night</span>
                      </div>

                      <button
                        onClick={() =>
                          navigate(`/hotel/${hotel.id}`)
                        }
                      >
                        View Details <ArrowRight size={15} />
                      </button>
                    </div>

                    <button className="virtual-tour-button">
                      <Compass size={16} />
                      360° Virtual Tour
                    </button>
                  </div>

                </article>
              ))
            ) : (
              <div className="no-hotels">
                <Search size={35} />
                <h3>No hotels found</h3>
                <p>Try changing your destination or filters.</p>
              </div>
            )}
          </div>

        </div>
      </section>
    </div>
  );
}

export default ExploreHotels;
