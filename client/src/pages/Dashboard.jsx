import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Dashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showProfile, setShowProfile] = useState(false);

  const [stats, setStats] = useState({
    activeAlerts: 0,
    safeShelters: 0,
    totalShelters: 0,
    responders: 28,
    reportsToday: 0,
    missingPersons: 0,
    foundPersons: 0,
  });

  /* =====================================================
     GET LOGGED-IN USER
  ===================================================== */

  useEffect(() => {
    const loadUser = () => {
      try {
        const savedUser = localStorage.getItem("user");

        if (savedUser) {
          const parsedUser = JSON.parse(savedUser);
          setUser(parsedUser);
        }
      } catch (error) {
        console.error("Error reading logged-in user:", error);
      }
    };

    loadUser();
  }, []);

  /* =====================================================
     FETCH DASHBOARD STATISTICS
  ===================================================== */

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);

      const response = await fetch(
        "https://emergenix-server.vercel.app/api/dashboard/stats"
      );

      const data = await response.json();

      console.log("DASHBOARD API RESPONSE:", data);

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to load dashboard statistics"
        );
      }

      /*
        Backend currently returns the statistics directly:

        {
          activeAlerts: 1,
          safeShelters: 1,
          totalShelters: 1,
          responders: 1,
          reportsToday: 1,
          missingPersons: 1,
          foundPersons: 0,
          emergencyServices: 6
        }

        This also supports a response like:

        {
          stats: {
            ...
          }
        }
      */

      const dashboardStats = data.stats || data;

      console.log("DASHBOARD STATS:", dashboardStats);

      setStats((previousStats) => ({
        ...previousStats,
        ...dashboardStats,
      }));
    } catch (error) {
      console.error("Dashboard statistics error:", error);
    } finally {
      setLoading(false);
    }
  };

  /* =====================================================
     LOGOUT
  ===================================================== */

  const handleLogout = () => {
    localStorage.removeItem("user");

    // Also remove common authentication values
    localStorage.removeItem("token");
    localStorage.removeItem("authToken");
    localStorage.removeItem("loggedInUser");

    setUser(null);
    setShowProfile(false);

    navigate("/login");
  };

  /* =====================================================
     USER INFORMATION
  ===================================================== */

  const userName =
    user?.fullName ||
    user?.name ||
    user?.username ||
    "User";

  const userEmail =
    user?.email ||
    "user@example.com";

  const userPhone =
    user?.phone ||
    user?.phoneNumber ||
    "Not provided";

  const avatarLetter =
    userName.trim().charAt(0).toUpperCase() || "U";

  /* =====================================================
     CLOSE PROFILE
  ===================================================== */

  const closeProfile = () => {
    setShowProfile(false);
  };

  /* =====================================================
     NAVIGATION HELPERS
  ===================================================== */

  const goTo = (path) => {
    navigate(path);
  };

  /* =====================================================
     DASHBOARD
  ===================================================== */

  return (
    <div className="dashboard-page">

      {/* =================================================
          SIDEBAR
      ================================================= */}

      <aside className="dashboard-sidebar">

        {/* LOGO */}

        <div className="dashboard-logo">
          <div className="dashboard-logo-icon">
            E
          </div>

          <div>
            <h2>Emergenix</h2>

            <span>
              DISASTER MANAGEMENT
            </span>
          </div>
        </div>

        {/* NAVIGATION */}

        <nav className="dashboard-nav">

          <button
            type="button"
            className="active"
            onClick={() => goTo("/dashboard")}
          >
            <span>⌂</span>
            Dashboard
          </button>

          <Link to="/report-disaster">
            <span>🚨</span>
            Report Disaster
          </Link>

          <Link to="/shelters">
            <span>⌖</span>
            Find Shelters
          </Link>

          <Link to="/missing-persons">
            <span>🔎</span>
            Missing Persons
          </Link>

          <button
            type="button"
            onClick={() => goTo("/emergency-alerts")}
          >
            <span>📢</span>
            Emergency Alerts
          </button>

          <button
            type="button"
            onClick={() => goTo("/emergency-services")}
          >
            <span>✚</span>
            Emergency Services
          </button>

        </nav>

        {/* SIDEBAR BOTTOM */}

        <div className="sidebar-bottom">

          <button
            type="button"
            onClick={() => setShowProfile(true)}
          >
            <span>👤</span>
            Profile
          </button>

          <button
            type="button"
            onClick={handleLogout}
          >
            <span>↪</span>
            Logout
          </button>

        </div>

      </aside>

      {/* =================================================
          MAIN CONTENT
      ================================================= */}

      <main className="dashboard-main">

        {/* =================================================
            HEADER
        ================================================= */}

        <header className="dashboard-header">

          <div>
            <p>
              EMERGENCY MANAGEMENT
            </p>

            <h1>
              Welcome back, {userName}
            </h1>
          </div>

          {/* CLICKABLE USER PROFILE */}

          <button
            type="button"
            className="dashboard-user"
            onClick={() => setShowProfile(true)}
            aria-label="Open profile"
          >
            <div className="user-avatar">
              {avatarLetter}
            </div>

            <div>
              <strong>
                {userName}
              </strong>

              <span>
                {userEmail}
              </span>
            </div>
          </button>

        </header>

        {/* =================================================
            EMERGENCY STATUS
        ================================================= */}

        <div className="emergency-banner">

          <div className="banner-icon">
            !
          </div>

          <div>
            <strong>
              Emergency Status
            </strong>

            <p>
              Stay alert and monitor official
              emergency notifications in your area.
            </p>
          </div>

          <span className="status-active">
            ● System Active
          </span>

        </div>

        {/* =================================================
            QUICK ACTIONS
        ================================================= */}

        <section className="dashboard-section">

          <div className="dashboard-section-heading">

            <div>
              <span>
                QUICK ACTIONS
              </span>

              <h2>
                Emergency Response
              </h2>
            </div>

          </div>

          <div className="dashboard-action-grid">

            {/* REPORT DISASTER */}

            <div className="dashboard-action-card">

              <div className="action-icon">
                🚨
              </div>

              <h3>
                Report Disaster
              </h3>

              <p>
                Report floods, fires, earthquakes
                and other emergencies.
              </p>

              <button
                type="button"
                onClick={() => goTo("/report-disaster")}
              >
                Report Now →
              </button>

            </div>

            {/* FIND SHELTER */}

            <div className="dashboard-action-card">

              <div className="action-icon blue">
                ⌖
              </div>

              <h3>
                Find Shelter
              </h3>

              <p>
                Locate nearby emergency shelters
                and safe zones.
              </p>

              <button
                type="button"
                onClick={() => goTo("/shelters")}
              >
                Find Shelter →
              </button>

            </div>

            {/* MISSING PERSONS */}

            <div className="dashboard-action-card">

              <div className="action-icon green">
                🔎
              </div>

              <h3>
                Missing Persons
              </h3>

              <p>
                Search reports and help reconnect
                missing people with their families.
              </p>

              <button
                type="button"
                onClick={() => goTo("/missing-persons")}
              >
                Search Now →
              </button>

            </div>

            {/* EMERGENCY ALERTS */}

            <div className="dashboard-action-card">

              <div className="action-icon purple">
                📢
              </div>

              <h3>
                Emergency Alerts
              </h3>

              <p>
                View important alerts and safety
                notifications.
              </p>

              <button
                type="button"
                onClick={() => goTo("/emergency-alerts")}
              >
                View Alerts →
              </button>

            </div>

            {/* EMERGENCY SERVICES */}

            <div className="dashboard-action-card">

              <div className="action-icon blue">
                ✚
              </div>

              <h3>
                Emergency Services
              </h3>

              <p>
                Quickly access police, ambulance,
                fire rescue and emergency contacts.
              </p>

              <button
                type="button"
                onClick={() => goTo("/emergency-services")}
              >
                View Services →
              </button>

            </div>

          </div>

        </section>

        {/* =================================================
            OVERVIEW
        ================================================= */}

        <section className="dashboard-section">

          <div className="dashboard-section-heading">

            <div>
              <span>
                OVERVIEW
              </span>

              <h2>
                Emergency Network
              </h2>
            </div>

            <span className="updated-text">
              {loading
                ? "Updating..."
                : "Updated just now"}
            </span>

          </div>

          <div className="overview-grid">

            {/* ACTIVE ALERTS */}

            <div className="overview-card">

              <div className="overview-top">
                <span>
                  ACTIVE ALERTS
                </span>

                <div className="overview-icon red">
                  !
                </div>
              </div>

              <strong>
                {loading ? "..." : stats.activeAlerts}
              </strong>

              <p>
                Current emergency notifications
              </p>

            </div>

            {/* SAFE SHELTERS */}

            <div className="overview-card">

              <div className="overview-top">
                <span>
                  SAFE SHELTERS
                </span>

                <div className="overview-icon green">
                  +
                </div>
              </div>

              <strong>
                {loading ? "..." : stats.safeShelters}
              </strong>

              <p>
                Shelters currently available
              </p>

            </div>

            {/* RESPONDERS */}

            <div className="overview-card">

              <div className="overview-top">
                <span>
                  RESPONDERS
                </span>

                <div className="overview-icon blue">
                  ●
                </div>
              </div>

              <strong>
                {stats.responders}
              </strong>

              <p>
                Response teams active
              </p>

            </div>

            {/* REPORTS TODAY */}

            <div className="overview-card">

              <div className="overview-top">
                <span>
                  REPORTS TODAY
                </span>

                <div className="overview-icon orange">
                  +
                </div>
              </div>

              <strong>
                {loading ? "..." : stats.reportsToday}
              </strong>

              <p>
                Emergency reports received today
              </p>

            </div>

          </div>

        </section>

        {/* =================================================
            MISSING PERSON NETWORK
        ================================================= */}

        <section className="dashboard-section">

          <div className="dashboard-section-heading">

            <div>
              <span>
                MISSING PERSON NETWORK
              </span>

              <h2>
                Search & Recovery
              </h2>
            </div>

            <button
              type="button"
              className="map-live"
              onClick={() => goTo("/missing-persons")}
            >
              View Records →
            </button>

          </div>

          <div className="overview-grid">

            {/* SEARCHING */}

            <div className="overview-card">

              <div className="overview-top">
                <span>
                  SEARCHING
                </span>

                <div className="overview-icon red">
                  ?
                </div>
              </div>

              <strong>
                {loading ? "..." : stats.missingPersons}
              </strong>

              <p>
                People currently being searched for
              </p>

            </div>

            {/* FOUND */}

            <div className="overview-card">

              <div className="overview-top">
                <span>
                  FOUND
                </span>

                <div className="overview-icon green">
                  ✓
                </div>
              </div>

              <strong>
                {loading ? "..." : stats.foundPersons}
              </strong>

              <p>
                Missing persons marked as found
              </p>

            </div>

            {/* TOTAL SHELTERS */}

            <div className="overview-card">

              <div className="overview-top">
                <span>
                  TOTAL SHELTERS
                </span>

                <div className="overview-icon blue">
                  +
                </div>
              </div>

              <strong>
                {loading ? "..." : stats.totalShelters}
              </strong>

              <p>
                Shelters registered in Emergenix
              </p>

            </div>

            {/* DATABASE */}

            <div className="overview-card">

              <div className="overview-top">
                <span>
                  DATABASE
                </span>

                <div className="overview-icon green">
                  ●
                </div>
              </div>

              <strong>
                LIVE
              </strong>

              <p>
                Connected to MongoDB
              </p>

            </div>

          </div>

        </section>

        {/* =================================================
            LIVE MONITORING
        ================================================= */}

        <section className="dashboard-section">

          <div className="dashboard-section-heading">

            <div>
              <span>
                LIVE MONITORING
              </span>

              <h2>
                Emergency Map
              </h2>
            </div>

            <span className="map-live">
              ● LIVE
            </span>

          </div>

          <div className="dashboard-map">

            <div className="dashboard-map-grid"></div>

            <div className="dashboard-road road-a"></div>

            <div className="dashboard-road road-b"></div>

            <div className="dashboard-road road-c"></div>

            <div className="dash-pin dash-pin-red one">
              !
            </div>

            <div className="dash-pin dash-pin-blue two">
              +
            </div>

            <div className="dash-pin dash-pin-green three">
              +
            </div>

            <div className="dash-map-center">
              ⌖
            </div>

            <div className="map-center-label">

              <strong>
                Your Location
              </strong>

              <span>
                Monitoring active
              </span>

            </div>

          </div>

        </section>

        {/* =================================================
            FOOTER
        ================================================= */}

        <footer className="dashboard-footer">

          <span>
            © 2026 Emergenix
          </span>

          <span>
            Disaster Management System
          </span>

        </footer>

      </main>

      {/* =====================================================
          PROFILE MODAL
      ===================================================== */}

      {showProfile && (

        <div
          className="profile-overlay"
          onClick={closeProfile}
          role="presentation"
        >

          <div
            className="profile-modal"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="profile-title"
          >

            {/* PROFILE HEADER */}

            <div className="profile-modal-header">

              <div className="profile-large-avatar">
                {avatarLetter}
              </div>

              <div>

                <span>
                  EMERGENIX ACCOUNT
                </span>

                <h2 id="profile-title">
                  My Profile
                </h2>

              </div>

              <button
                type="button"
                className="profile-close"
                onClick={closeProfile}
                aria-label="Close profile"
              >
                ×
              </button>

            </div>

            {/* PROFILE INFORMATION */}

            <div className="profile-information">

              <div className="profile-info-item">

                <span>
                  FULL NAME
                </span>

                <strong>
                  {userName}
                </strong>

              </div>

              <div className="profile-info-item">

                <span>
                  EMAIL ADDRESS
                </span>

                <strong>
                  {userEmail}
                </strong>

              </div>

              <div className="profile-info-item">

                <span>
                  PHONE NUMBER
                </span>

                <strong>
                  {userPhone}
                </strong>

              </div>

              <div className="profile-info-item">

                <span>
                  ACCOUNT STATUS
                </span>

                <strong className="profile-active-status">
                  ● Active
                </strong>

              </div>

            </div>

            {/* PROFILE FOOTER */}

            <div className="profile-modal-footer">

              <button
                type="button"
                className="profile-dashboard-button"
                onClick={closeProfile}
              >
                Back to Dashboard
              </button>

              <button
                type="button"
                className="profile-logout-button"
                onClick={handleLogout}
              >
                Logout
              </button>

            </div>

          </div>

        </div>

      )}

    </div>
  );
}

export default Dashboard;