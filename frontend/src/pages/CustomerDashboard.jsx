
import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  LayoutDashboard,
  Search,
  UserRound,
  Users,
  BookOpen,
  HelpCircle,
  Bell,
  CalendarDays,
  Heart,
  Settings,
  LogOut,
  MapPin,
  Bookmark,
  Menu,
  X,
  CheckCircle2
} from "lucide-react";

function CustomerDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [destination, setDestination] = useState("");

  useEffect(() => {
    const savedUser = JSON.parse(localStorage.getItem("user") || "null");

    if (!savedUser || savedUser.role !== "customer") {
      navigate("/login");
    } else {
      setUser(savedUser);
    }
  }, [navigate]);

  const logout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/login");
  };

  if (!user) return null;

  const firstName = user.full_name?.split(" ")[0] || "Traveller";

  return (
    <div className="travel-dashboard">

      {/* LEFT SIDEBAR */}
      <aside className={`travel-sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <Link to="/" className="travel-logo">
          <span>◆</span> VISTARA
        </Link>

        <button className="sidebar-close" onClick={() => setMenuOpen(false)}>
          <X />
        </button>

        <p className="sidebar-heading">MENU</p>

        <nav className="sidebar-navigation">
          <button className="sidebar-link active">
            <LayoutDashboard size={18} /> Dashboard
          </button>

          <button className="sidebar-link" onClick={() => navigate("/explore-hotels")}>
            <Search size={18} /> Find Hotels
          </button>

          <button className="sidebar-link" onClick={() => navigate("/profile")}>
            <UserRound size={18} /> Account Settings
          </button>

          <button className="sidebar-link">
            <Users size={18} /> Community
          </button>

          <button className="sidebar-link">
            <BookOpen size={18} /> Blogs
          </button>

          <button className="sidebar-link">
            <HelpCircle size={18} /> FAQs
          </button>
        </nav>

        <div className="sidebar-divider" />

        <button className="sidebar-link notification-link">
          <Bell size={18} /> Notifications
          <span className="notification-count">0</span>
        </button>

        <div className="sidebar-bottom">
          <p>EXPLORE BEYOND STAYS</p>
          <span>Discover. Experience. Remember.</span>
        </div>
      </aside>

      {/* MAIN DASHBOARD */}
      <main className="travel-main">

        <header className="travel-topbar">
          <button className="mobile-menu" onClick={() => setMenuOpen(true)}>
            <Menu />
          </button>

          <div className="top-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search hotels..."
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  navigate("/explore-hotels", {
                    state: { destination }
                  });
                }
              }}
            />
          </div>

          <div className="topbar-actions">
            <button aria-label="Notifications">
              <Bell size={19} />
            </button>
            <button onClick={() => navigate("/my-bookings")}>
              <CalendarDays size={19} />
              <span>Bookings</span>
            </button>
          </div>
        </header>

        <section className="travel-content">

          {/* WELCOME BANNER */}
          <section className="travel-welcome">
            <div>
              <span>YOUR JOURNEY STARTS HERE</span>
              <h1>Hey {firstName}!</h1>
              <p>Your travel dashboard is your one-stop shop for all things travel.</p>
            </div>

            <div className="welcome-decoration">
              <UserRound size={43} />
            </div>
          </section>

          {/* PROFILE COMPLETION */}
          <section className="profile-progress">
            <div>
              <h3>Complete your profile</h3>
              <p>Get the best out of VISTARA by adding your remaining details!</p>

              <div className="progress-steps">
                <span><CheckCircle2 size={15} /> Registered Email</span>
                <span><CheckCircle2 size={15} /> Account Created</span>
                <span><UserRound size={15} /> Basic Information</span>
              </div>
            </div>

            <div className="progress-circle">
              <span>80%</span>
            </div>
          </section>

          {/* UPCOMING BOOKINGS */}
          <section className="upcoming-section">
            <div className="section-heading">
              <h2>Upcoming Bookings</h2>
              <button onClick={() => navigate("/my-bookings")}>
                View All Bookings →
              </button>
            </div>

            <div className="booking-placeholder">
              <div className="booking-placeholder-icon">
                <CalendarDays size={30} />
              </div>

              <div>
                <h3>Your next journey awaits!</h3>
                <p>Your upcoming hotel reservations will appear here.</p>
                <button onClick={() => navigate("/explore-hotels")}>
                  Explore Hotels →
                </button>
              </div>
            </div>
          </section>

          {/* QUICK ACCESS */}
          <section className="quick-access">
            <h2>Quick Access</h2>

            <div className="quick-access-grid">
              <button onClick={() => navigate("/explore-hotels")}>
                <Search size={21} />
                Find Hotels
              </button>

              <button onClick={() => navigate("/my-bookings")}>
                <CalendarDays size={21} />
                My Bookings
              </button>

              <button onClick={() => navigate("/wishlist")}>
                <Heart size={21} />
                My Wishlist
              </button>
            </div>
          </section>

        </section>
      </main>

      {/* RIGHT PROFILE PANEL */}
      <aside className="travel-profile-panel">
        <div className="profile-card">
          <div className="profile-avatar">
            <UserRound size={42} />
          </div>

          <h3>{user.full_name}</h3>
          <p>VISTARA Traveller</p>

          <button onClick={() => navigate("/profile")}>
            Manage Profile
          </button>
        </div>

        <div className="saved-searches">
          <div className="saved-heading">
            <h3>Saved Searches</h3>
            <button onClick={() => navigate("/explore-hotels")}>View All</button>
          </div>

          <div className="saved-search-item">
            <MapPin size={21} />
            <div>
              <h4>Explore Destinations</h4>
              <p>Find your next favourite stay</p>
            </div>
            <Bookmark size={16} />
          </div>

          <div className="saved-search-item">
            <Heart size={21} />
            <div>
              <h4>My Wishlist</h4>
              <p>Your favourite hotels</p>
            </div>
            <Bookmark size={16} />
          </div>
        </div>

        <button className="profile-logout" onClick={logout}>
          <LogOut size={17} /> Logout
        </button>
      </aside>

    </div>
  );
}

export default CustomerDashboard;
