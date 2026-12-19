
import {
  Search,
  MapPin,
  CalendarDays,
  Users,
  ArrowRight,
  Star,
  Compass,
  ShieldCheck,
  Sparkles
} from "lucide-react";

const hotels = [
  {
    name: "The Leela Palace",
    location: "Udaipur, Rajasthan",
    price: "₹18,500",
    rating: "4.9",
    image:
      "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800"
  },
  {
    name: "Taj Lake Palace",
    location: "Udaipur, Rajasthan",
    price: "₹22,000",
    rating: "4.9",
    image:
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800"
  },
  {
    name: "Luxury Mountain Retreat",
    location: "Munnar, Kerala",
    price: "₹9,500",
    rating: "4.8",
    image:
      "https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=800"
  }
];

function Home() {
  const handleSearch = (e) => {
    e.preventDefault();
    alert("Hotel search feature will be connected soon!");
  };

  return (
    <div className="home">

      {/* Hero Section */}
      <section className="hero">
        <div className="hero-overlay"></div>

        <div className="hero-content">
          <span className="eyebrow">
            <Sparkles size={16} /> YOUR JOURNEY, REIMAGINED
          </span>

          <h1>
            Discover stays.
            <br />
            <span>Experience more.</span>
          </h1>

          <p>
            Explore extraordinary hotels, experience them
            virtually and find your perfect stay with VISTARA.
          </p>

          <form className="search-box" onSubmit={handleSearch}>
            <div className="search-field">
              <MapPin />
              <div>
                <label>DESTINATION</label>
                <input
                  type="text"
                  placeholder="Where are you going?"
                  required
                />
              </div>
            </div>

            <div className="search-field">
              <CalendarDays />
              <div>
                <label>CHECK IN</label>
                <input type="date" required />
              </div>
            </div>

            <div className="search-field">
              <Users />
              <div>
                <label>GUESTS</label>
                <select defaultValue="2">
                  <option value="1">1 Guest</option>
                  <option value="2">2 Guests</option>
                  <option value="3">3 Guests</option>
                  <option value="4">4 Guests</option>
                  <option value="5">5+ Guests</option>
                </select>
              </div>
            </div>

            <button type="submit" className="search-btn">
              <Search size={19} />
              Search
            </button>
          </form>

          <div className="hero-note">
            <ShieldCheck size={17} />
            Explore before you book. Stay with confidence.
          </div>
        </div>
      </section>

      {/* Featured Hotels */}
      <section className="hotels-section" id="hotels">
        <div className="section-heading">
          <div>
            <span className="eyebrow dark">HANDPICKED FOR YOU</span>
            <h2>Exceptional places to stay</h2>
            <p>Discover stays that make every journey memorable.</p>
          </div>

          <a href="#destinations" className="view-all">
            Explore all <ArrowRight size={17} />
          </a>
        </div>

        <div className="hotel-grid">
          {hotels.map((hotel, index) => (
            <article className="hotel-card" key={hotel.name}>
              <div className="hotel-image">
                <img src={hotel.image} alt={hotel.name} />

                {index === 0 && (
                  <span className="hotel-tag">POPULAR CHOICE</span>
                )}

                <span className="rating">
                  <Star size={14} fill="currentColor" />
                  {hotel.rating}
                </span>
              </div>

              <div className="hotel-info">
                <span className="hotel-location">
                  <MapPin size={14} />
                  {hotel.location}
                </span>

                <h3>{hotel.name}</h3>

                <div className="hotel-bottom">
                  <p>
                    <strong>{hotel.price}</strong>
                    <span> / night</span>
                  </p>

                  <button
                    className="arrow-btn"
                    aria-label={`Explore ${hotel.name}`}
                  >
                    <ArrowRight size={19} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Destinations */}
      <section className="destination-section" id="destinations">
        <span className="eyebrow dark">FIND YOUR NEXT ESCAPE</span>
        <h2>Places worth discovering</h2>

        <div className="destination-grid">
          <div className="destination-card destination-one">
            <div>
              <span>KERALA</span>
              <h3>Munnar</h3>
            </div>
          </div>

          <div className="destination-card destination-two">
            <div>
              <span>RAJASTHAN</span>
              <h3>Udaipur</h3>
            </div>
          </div>

          <div className="destination-card destination-three">
            <div>
              <span>GOA</span>
              <h3>Goa</h3>
            </div>
          </div>
        </div>
      </section>

      {/* Why Vistara */}
      <section className="about-section" id="about">
        <div>
          <span className="eyebrow dark">THE VISTARA DIFFERENCE</span>
          <h2>See it. Feel it. Then book it.</h2>
          <p>
            Choosing the right hotel should never be a guessing game.
            VISTARA helps you explore properties through immersive
            virtual tours before making your booking decision.
          </p>
        </div>

        <div className="feature-list">
          <div>
            <Compass />
            <span>
              <strong>Immersive 360° Tours</strong>
              Explore hotel spaces virtually.
            </span>
          </div>

          <div>
            <Sparkles />
            <span>
              <strong>Smart Recommendations</strong>
              Discover stays suited to your preferences.
            </span>
          </div>

          <div>
            <ShieldCheck />
            <span>
              <strong>Confident Booking</strong>
              Make informed accommodation choices.
            </span>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <h2>VISTARA<span>.</span></h2>
        <p>Explore beyond stays. Experience every destination.</p>
        <p className="copyright">
          © 2026 VISTARA. All rights reserved.
        </p>
      </footer>

    </div>
  );
}

export default Home;
