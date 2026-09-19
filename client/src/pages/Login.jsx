import { useState } from "react";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!email || !password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        "https://emergenix-server.vercel.app/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Login failed.");
        return;
      }

      /* =====================================================
         SAVE LOGGED-IN USER
         Dashboard reads the user using the "user" key.
      ===================================================== */

      localStorage.setItem(
        "user",
        JSON.stringify(data.user)
      );

      /* Keep this too for compatibility */
      localStorage.setItem(
        "emergenixUser",
        JSON.stringify(data.user)
      );

      setMessage("Login successful!");

      /* =====================================================
         OPEN DASHBOARD
      ===================================================== */

      window.location.href = "/dashboard";

    } catch (err) {
      console.error("Login error:", err);

      setError(
        "Unable to connect to the Emergenix server. Make sure the backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">

      <div className="auth-card">

        {/* =================================================
            LOGO
        ================================================= */}

        <div className="auth-logo">

          <div className="auth-logo-icon">
            E
          </div>

          <div>
            <h2>Emergenix</h2>

            <span>
              Disaster Management System
            </span>
          </div>

        </div>


        {/* =================================================
            HEADING
        ================================================= */}

        <div className="auth-heading">

          <h1>
            Welcome Back
          </h1>

          <p>
            Sign in to access your Emergenix
            emergency management dashboard.
          </p>

        </div>


        {/* =================================================
            SUCCESS MESSAGE
        ================================================= */}

        {message && (
          <div
            style={{
              marginTop: "20px",
              padding: "12px 14px",
              borderRadius: "9px",
              background: "#edf9f2",
              color: "#18854a",
              fontSize: "11px",
              fontWeight: "700",
            }}
          >
            {message}
          </div>
        )}


        {/* =================================================
            ERROR MESSAGE
        ================================================= */}

        {error && (
          <div
            style={{
              marginTop: "20px",
              padding: "12px 14px",
              borderRadius: "9px",
              background: "#fff0f1",
              color: "#d52f3d",
              fontSize: "11px",
              fontWeight: "700",
            }}
          >
            {error}
          </div>
        )}


        {/* =================================================
            LOGIN FORM
        ================================================= */}

        <form
          className="auth-form"
          onSubmit={handleSubmit}
        >

          {/* EMAIL */}

          <div className="form-group">

            <label>
              Email Address
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError("");
              }}
              placeholder="Enter your email"
              required
            />

          </div>


          {/* PASSWORD */}

          <div className="form-group">

            <div className="password-label">

              <label>
                Password
              </label>

              <a href="#forgot">
                Forgot password?
              </a>

            </div>

            <input
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError("");
              }}
              placeholder="Enter your password"
              required
            />

          </div>


          {/* REMEMBER ME */}

          <div className="remember-row">

            <label>

              <input
                type="checkbox"
              />

              <span>
                Remember me
              </span>

            </label>

          </div>


          {/* LOGIN BUTTON */}

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
            style={{
              opacity: loading ? 0.7 : 1,
              cursor: loading
                ? "not-allowed"
                : "pointer",
            }}
          >

            {loading
              ? "Signing In..."
              : "Sign In"}

            {!loading && (
              <span>
                →
              </span>
            )}

          </button>

        </form>


        {/* =================================================
            DIVIDER
        ================================================= */}

        <div className="auth-divider">
          <span>
            OR
          </span>
        </div>


        {/* =================================================
            EMERGENCY ACCESS
        ================================================= */}

        <button
          type="button"
          className="emergency-access"
        >
          🚨 Emergency Quick Access
        </button>


        {/* =================================================
            REGISTER
        ================================================= */}

        <p className="auth-switch">

          Don't have an account?

          <a href="/register">
            {" "}Create an account
          </a>

        </p>


        {/* =================================================
            BACK HOME
        ================================================= */}

        <a
          href="/"
          className="back-home"
        >
          ← Back to Emergenix
        </a>

      </div>

    </div>
  );
}

export default Login;