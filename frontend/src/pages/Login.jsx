
import API from "../services/api";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight
} from "lucide-react";

function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState("customer");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    if (loading) return;

    const formData = new FormData(e.currentTarget);

    const userData = {
      email: formData.get("email"),
      password: formData.get("password"),
      role: role
    };

    setLoading(true);

    try {
      // Send login details including selected role
      const response = await API.post("/auth/login", userData);

      // Save authentication tokens
      localStorage.setItem(
        "access_token",
        response.data.access_token
      );

      localStorage.setItem(
        "refresh_token",
        response.data.refresh_token
      );

      // Save logged-in user information
      localStorage.setItem(
        "user",
        JSON.stringify({
          id: response.data.user_id,
          full_name: response.data.full_name,
          email: response.data.email,
          role: response.data.role
        })
      );

      alert("Login successful! Welcome to VISTARA.");

      // Navigate after successful login
      window.location.href = "/";

    } catch (error) {
      console.error("Login error:", error);

      let errorMessage = "Login failed. Please try again.";

      if (error.response) {
        const detail = error.response.data?.detail;

        if (typeof detail === "string") {
          errorMessage = detail;
        } else if (Array.isArray(detail)) {
          errorMessage = detail
            .map((item) => item.msg || "Invalid input")
            .join("\n");
        } else if (detail && typeof detail === "object") {
          errorMessage =
            detail.message ||
            JSON.stringify(detail);
        } else if (error.response.data?.message) {
          errorMessage = error.response.data.message;
        } else {
          errorMessage = `Login failed (Error ${error.response.status}).`;
        }

      } else if (error.request) {
        errorMessage =
          "Unable to connect to the server. Please check your internet connection or make sure the backend is running.";
      } else {
        errorMessage =
          error.message || "Something went wrong. Please try again.";
      }

      alert(errorMessage);

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">

      <div className="auth-image">
        <div className="auth-image-content">
          <span>WELCOME TO VISTARA</span>

          <h1>
            Every journey begins with a beautiful stay.
          </h1>

          <p>
            Discover extraordinary places and unforgettable experiences.
          </p>
        </div>
      </div>

      <div className="auth-form-section">

        <Link to="/" className="auth-logo">
          VISTARA<span>.</span>
        </Link>

        <div className="auth-form-container">

          <span className="eyebrow dark">
            WELCOME BACK
          </span>

          <h2>Sign in to your account</h2>

          <p className="auth-description">
            Enter your details to continue exploring.
          </p>

          <form onSubmit={handleLogin}>

            {/* ACCOUNT ROLE */}

            <label className="auth-label">
              SIGN IN AS
            </label>

            <select
              className="auth-input"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              disabled={loading}
            >
              <option value="customer">
                Customer
              </option>

              <option value="hotel_owner">
                Hotel Owner
              </option>

              <option value="admin">
                Administrator
              </option>
            </select>


            {/* EMAIL */}

            <label className="auth-label">
              EMAIL ADDRESS
            </label>

            <div className="auth-input-group">

              <Mail size={18} />

              <input
                type="email"
                name="email"
                placeholder="Enter your email"
                required
                pattern=".+@.+\.[A-Za-z]{2,}"
                title="Please enter a valid email address, e.g. name@gmail.com"
                disabled={loading}
              />

            </div>


            {/* PASSWORD */}

            <label className="auth-label">
              PASSWORD
            </label>

            <div className="auth-input-group">

              <Lock size={18} />

              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Enter your password"
                required
                disabled={loading}
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                disabled={loading}
                aria-label={
                  showPassword ? "Hide password" : "Show password"
                }
              >
                {showPassword
                  ? <EyeOff size={18} />
                  : <Eye size={18} />
                }
              </button>

            </div>


            {/* REMEMBER AND FORGOT PASSWORD */}

            <div className="auth-options">

              <label>
                <input
                  type="checkbox"
                  name="remember"
                  disabled={loading}
                />
                Remember me
              </label>

              <a href="#forgot-password">
                Forgot password?
              </a>

            </div>


            {/* LOGIN BUTTON */}

            <button
              className="auth-submit"
              type="submit"
              disabled={loading}
            >
              {loading ? "Signing In..." : "Sign In"}

              {!loading && <ArrowRight size={18} />}

            </button>

          </form>


          {/* REGISTER LINK */}

          <p className="auth-switch">
            Don't have an account?{" "}
            <Link to="/register">
              Create account
            </Link>
          </p>


          {/* BACK TO HOME */}

          <Link to="/" className="back-home">
            ← Back to home
          </Link>

        </div>
      </div>
    </div>
  );
}

export default Login;
