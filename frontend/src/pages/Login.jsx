import API from "../services/api";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff, ArrowRight } from "lucide-react";


function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState("customer");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

const handleLogin = async (e) => {
  e.preventDefault();

  const formData = new FormData(e.currentTarget);

  const userData = {
    email: formData.get("email"),
    password: formData.get("password"),
  };

  try {
    const response = await API.post("/auth/login", userData);

    // Save login information
    localStorage.setItem("access_token", response.data.access_token);
    localStorage.setItem("refresh_token", response.data.refresh_token);

    localStorage.setItem(
      "user",
      JSON.stringify({
        id: response.data.user_id,
        full_name: response.data.full_name,
        email: response.data.email,
        role: response.data.role,
      })
    );

    alert("Login successful! Welcome to VISTARA.");

    // Reload homepage with the saved login session
    window.location.href = "/";

  } catch (error) {
    alert(
      error.response?.data?.detail ||
      "Login failed. Please check your credentials."
    );
  }
};

  return (
    <div className="auth-page">
      <div className="auth-image">
        <div className="auth-image-content">
          <span>WELCOME TO VISTARA</span>
          <h1>Every journey begins with a beautiful stay.</h1>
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
          <span className="eyebrow dark">WELCOME BACK</span>

          <h2>Sign in to your account</h2>

          <p className="auth-description">
            Enter your details to continue exploring.
          </p>

          <form onSubmit={handleLogin}>
            <label className="auth-label">SIGN IN AS</label>

            <select
              className="auth-input"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="customer">Customer</option>
              <option value="owner">Hotel Owner</option>
              <option value="admin">Administrator</option>
            </select>

            <label className="auth-label">EMAIL ADDRESS</label>

            <div className="auth-input-group">
              <Mail size={18} />

              <input
                type="email"
                name="email"
                placeholder="Enter your email"
                required
                pattern=".+@.+\.[A-Za-z]{2,}"
                title="Please enter a valid email address, e.g. name@gmail.com"
              />
            </div>

            <label className="auth-label">PASSWORD</label>

            <div className="auth-input-group">
              <Lock size={18} />

              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Enter your password"
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword
                  ? <EyeOff size={18} />
                  : <Eye size={18} />}
              </button>
            </div>

            <div className="auth-options">
              <label>
                <input type="checkbox" name="remember" />
                Remember me
              </label>

              <a href="#forgot-password">Forgot password?</a>
            </div>

            <button
              className="auth-submit"
              type="submit"
              disabled={loading}
            >
              {loading ? "Signing In..." : "Sign In"}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <p className="auth-switch">
            Don't have an account?{" "}
            <Link to="/register">Create account</Link>
          </p>

          <Link to="/" className="back-home">
            ← Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Login;
