
import { useState } from "react";
import { Link } from "react-router-dom";
import { Mail, ArrowRight, ArrowLeft } from "lucide-react";
import API from "../services/api";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const response = await API.post("/auth/forgot-password", {
        email: email.trim()
      });

      setMessage(response.data.message);

    } catch (err) {
      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : "Unable to process your request. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-image">
        <div className="auth-image-content">
          <span>VISTARA ACCOUNT RECOVERY</span>
          <h1>A fresh start begins with a simple step.</h1>
          <p>
            Recover your account and continue exploring
            extraordinary stays.
          </p>
        </div>
      </div>

      <div className="auth-form-section">
        <Link to="/" className="auth-logo">
          VISTARA<span>.</span>
        </Link>

        <div className="auth-form-container">
          <span className="eyebrow dark">ACCOUNT RECOVERY</span>

          <h2>Forgot your password?</h2>

          <p className="auth-description">
            Enter the email address associated with your VISTARA
            account. We'll send you a link to reset your password.
          </p>

          <form onSubmit={handleSubmit}>
            <label className="auth-label">
              EMAIL ADDRESS
            </label>

            <div className="auth-input-group">
              <Mail size={18} />

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your registered email"
                required
                disabled={loading}
              />
            </div>

            {message && (
              <div className="auth-success-message" role="status">
                {message}
              </div>
            )}

            {error && (
              <div className="auth-error-message" role="alert">
                {error}
              </div>
            )}

            <button
              className="auth-submit"
              type="submit"
              disabled={loading}
            >
              {loading ? "Sending..." : "Send Reset Link"}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <Link to="/login" className="back-home">
            <ArrowLeft size={16} />
            Back to login
          </Link>
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;
