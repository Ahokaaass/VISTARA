
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Lock, Eye, EyeOff, ArrowRight, ArrowLeft } from "lucide-react";
import API from "../services/api";

function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!token) {
      setError("Invalid password reset link. Please request a new one.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await API.post("/auth/reset-password", {
        token: token,
        new_password: password
      });

      setSuccess(
        response.data.message ||
        "Your password has been reset successfully."
      );

      setPassword("");
      setConfirmPassword("");

      // Redirect to login after a short delay.
      setTimeout(() => {
        navigate("/login", { replace: true });
      }, 2000);

    } catch (err) {
      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : "Unable to reset your password. Please request a new link."
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-image">
        <div className="auth-image-content">
          <span>VISTARA ACCOUNT SECURITY</span>
          <h1>Your next journey starts with a secure account.</h1>
          <p>
            Create a new password to access your VISTARA account.
          </p>
        </div>
      </div>

      <div className="auth-form-section">
        <Link to="/" className="auth-logo">
          VISTARA<span>.</span>
        </Link>

        <div className="auth-form-container">
          <span className="eyebrow dark">NEW PASSWORD</span>

          <h2>Reset your password</h2>

          <p className="auth-description">
            Choose a strong new password for your account.
          </p>

          {!token ? (
            <>
              <div className="auth-error-message" role="alert">
                Invalid or missing reset token. Please request a new
                password reset link.
              </div>

              <Link to="/forgot-password" className="auth-submit">
                Request New Link <ArrowRight size={18} />
              </Link>
            </>
          ) : (
            <form onSubmit={handleSubmit}>
              <label className="auth-label">
                NEW PASSWORD
              </label>

              <div className="auth-input-group">
                <Lock size={18} />

                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter new password"
                  minLength={8}
                  maxLength={128}
                  required
                  disabled={loading}
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={loading}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              <label className="auth-label">
                CONFIRM NEW PASSWORD
              </label>

              <div className="auth-input-group">
                <Lock size={18} />

                <input
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                  minLength={8}
                  maxLength={128}
                  required
                  disabled={loading}
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  disabled={loading}
                  aria-label={
                    showConfirmPassword ? "Hide password" : "Show password"
                  }
                >
                  {showConfirmPassword
                    ? <EyeOff size={18} />
                    : <Eye size={18} />}
                </button>
              </div>

              {error && (
                <div className="auth-error-message" role="alert">
                  {error}
                </div>
              )}

              {success && (
                <div className="auth-success-message" role="status">
                  {success}
                  <p>Redirecting you to login...</p>
                </div>
              )}

              <button
                className="auth-submit"
                type="submit"
                disabled={loading || !!success}
              >
                {loading ? "Updating..." : "Reset Password"}
                {!loading && <ArrowRight size={18} />}
              </button>
            </form>
          )}

          <Link to="/login" className="back-home">
            <ArrowLeft size={16} />
            Back to login
          </Link>
        </div>
      </div>
    </div>
  );
}

export default ResetPassword;
