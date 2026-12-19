
import API from "../services/api";
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  UserRound,
  Mail,
  Lock,
  Phone,
  ArrowRight,
  Building2,
  MapPin
} from "lucide-react";

function Register() {
  const [role, setRole] = useState("customer");

  const handleRegister = async (e) => {
    e.preventDefault();

    const formData = new FormData(e.currentTarget);

    const userData = {
      full_name: formData.get("full_name"),
      email: formData.get("email"),
      phone: formData.get("phone"),
      password: formData.get("password"),
      role: role,
    };

    // Add company details only for hotel owners
    if (role === "hotel_owner") {
      userData.company_name = formData.get("company_name");
      userData.business_email = formData.get("business_email");
      userData.business_phone = formData.get("business_phone");
      userData.business_address = formData.get("business_address");
    }

    try {
      await API.post("/auth/register", userData);

      alert("Registration successful! You can now log in.");

      e.target.reset();
      setRole("customer");

    } catch (error) {
      alert(
        error.response?.data?.detail ||
        "Registration failed. Please try again."
      );
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-image">
        <div className="auth-image-content">
          <span>START YOUR JOURNEY</span>
          <h1>Find your place in the world.</h1>
          <p>
            Join VISTARA and discover a better way to explore stays.
          </p>
        </div>
      </div>

      <div className="auth-form-section">
        <Link to="/" className="auth-logo">
          VISTARA<span>.</span>
        </Link>

        <div className="auth-form-container">
          <span className="eyebrow dark">JOIN VISTARA</span>
          <h2>Create your account</h2>
          <p className="auth-description">
            Enter your details to get started.
          </p>

          <form onSubmit={handleRegister}>
            <label className="auth-label">REGISTER AS</label>

            <select
              className="auth-input"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="customer">Customer</option>
              <option value="hotel_owner">Hotel Owner</option>
            </select>

            <label className="auth-label">FULL NAME</label>
            <div className="auth-input-group">
              <UserRound size={18} />
              <input
                type="text"
                name="full_name"
                placeholder="Your full name"
                required
              />
            </div>

            <label className="auth-label">EMAIL ADDRESS</label>
            <div className="auth-input-group">
              <Mail size={18} />
              <input
                type="email"
                name="email"
                placeholder="Your email address"
                required
              />
            </div>

            <label className="auth-label">PHONE NUMBER</label>
            <div className="auth-input-group">
              <Phone size={18} />
              <input
                type="tel"
                name="phone"
                placeholder="Your phone number"
                required
              />
            </div>

            <label className="auth-label">PASSWORD</label>
            <div className="auth-input-group">
              <Lock size={18} />
              <input
                type="password"
                name="password"
                placeholder="Create a password"
                minLength={8}
                required
              />
            </div>

            {/* Hotel Owner Business Details */}
            {role === "hotel_owner" && (
              <>
                <div className="owner-register-heading">
                  <Building2 size={19} />
                  <h3>Business Information</h3>
                </div>

                <label className="auth-label">COMPANY NAME</label>
                <div className="auth-input-group">
                  <Building2 size={18} />
                  <input
                    type="text"
                    name="company_name"
                    placeholder="Your hotel company name"
                    required
                  />
                </div>

                <label className="auth-label">BUSINESS EMAIL</label>
                <div className="auth-input-group">
                  <Mail size={18} />
                  <input
                    type="email"
                    name="business_email"
                    placeholder="Business email address"
                    required
                  />
                </div>

                <label className="auth-label">BUSINESS PHONE</label>
                <div className="auth-input-group">
                  <Phone size={18} />
                  <input
                    type="tel"
                    name="business_phone"
                    placeholder="Business contact number"
                    required
                  />
                </div>

                <label className="auth-label">BUSINESS ADDRESS</label>
                <div className="auth-input-group">
                  <MapPin size={18} />
                  <input
                    type="text"
                    name="business_address"
                    placeholder="Company address"
                    required
                  />
                </div>
              </>
            )}

            <button className="auth-submit" type="submit">
              Create Account <ArrowRight size={18} />
            </button>
          </form>

          <p className="auth-switch">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>

          <Link to="/" className="back-home">
            ← Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Register;
