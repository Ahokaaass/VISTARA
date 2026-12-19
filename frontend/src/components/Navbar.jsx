
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Menu,
  UserRound,
  X,
  LogOut,
  LayoutDashboard
} from "lucide-react";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  // Get logged-in user from localStorage
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const closeMenu = () => setMenuOpen(false);

  // Select dashboard based on user role
  const dashboardPath =
  user?.role === "hotel_owner"
    ? "/hotel-owner-dashboard"
    : user?.role === "admin"
    ? "/admin-dashboard"
    : "/customer-dashboard";

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");

    setUser(null);
    closeMenu();

    window.location.href = "/";
  };

  return (
    <nav className="navbar">
      <Link to="/" className="logo" onClick={closeMenu}>
        VISTARA<span>.</span>
        <small>EXPLORE BEYOND STAYS</small>
      </Link>

      <div className={`nav-links ${menuOpen ? "active" : ""}`}>
        <Link to="/" onClick={closeMenu}>Home</Link>
        <a href="/#hotels" onClick={closeMenu}>Explore Hotels</a>
        <a href="/#destinations" onClick={closeMenu}>Destinations</a>
        <a href="/#about" onClick={closeMenu}>About Us</a>
      </div>

      <div className="nav-actions">
        {user ? (
          <>
            <Link
              to={dashboardPath}
              className="login-btn"
              onClick={closeMenu}
            >
              <LayoutDashboard size={17} />
              {user.full_name.split(" ")[0]}
            </Link>

            <button
              className="login-btn"
              onClick={handleLogout}
            >
              <LogOut size={17} />
              Logout
            </button>
          </>
        ) : (
          <Link
            to="/login"
            className="login-btn"
            onClick={closeMenu}
          >
            <UserRound size={17} />
            Sign In
          </Link>
        )}

        <button
          className="menu-btn"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X size={23} /> : <Menu size={23} />}
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
