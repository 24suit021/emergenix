import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import ReportDisaster from "./pages/ReportDisaster";
import Shelters from "./pages/Shelters";
import MissingPersons from "./pages/MissingPersons";
import EmergencyAlert from "./pages/EmergencyAlert";
import EmergencyServices from "./pages/EmergencyServices";

import "./App.css";

function LandingPage() {
  return (
    <div>
      {/* HERO SECTION */}
      <section
        style={{
          minHeight: "100vh",
          background:
            "linear-gradient(135deg, #0056d2 0%, #003b95 50%, #001f52 100%)",
          color: "white",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "40px 20px",
        }}
      >
        <div
          style={{
            maxWidth: "1100px",
            width: "100%",
            textAlign: "center",
          }}
        >
          <h1
            style={{
              fontSize: "58px",
              marginBottom: "20px",
              fontWeight: "800",
            }}
          >
            Emergenix
          </h1>

          <p
            style={{
              fontSize: "24px",
              marginBottom: "20px",
              fontWeight: "500",
            }}
          >
            Smart Disaster Management System
          </p>

          <p
            style={{
              maxWidth: "700px",
              margin: "0 auto 35px",
              fontSize: "17px",
              lineHeight: "1.7",
              opacity: "0.9",
            }}
          >
            A smart disaster management platform that helps people receive
            emergency alerts, find nearby shelters, report disasters and
            search for missing persons.
          </p>

          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: "15px",
              flexWrap: "wrap",
            }}
          >
            <a
              href="/login"
              style={{
                background: "#ffffff",
                color: "#0056d2",
                padding: "14px 30px",
                borderRadius: "8px",
                textDecoration: "none",
                fontWeight: "700",
              }}
            >
              Login
            </a>

            <a
              href="/register"
              style={{
                background: "transparent",
                color: "#ffffff",
                padding: "14px 30px",
                borderRadius: "8px",
                textDecoration: "none",
                fontWeight: "700",
                border: "2px solid #ffffff",
              }}
            >
              Register
            </a>
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section
        style={{
          padding: "70px 20px",
          background: "#f4f7fb",
        }}
      >
        <div
          style={{
            maxWidth: "1100px",
            margin: "0 auto",
          }}
        >
          <h2
            style={{
              textAlign: "center",
              fontSize: "36px",
              color: "#172033",
              marginBottom: "45px",
            }}
          >
            Emergenix Features
          </h2>

          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit, minmax(220px, 1fr))",
              gap: "25px",
            }}
          >
            <div
              style={{
                background: "#ffffff",
                padding: "30px",
                borderRadius: "15px",
                boxShadow: "0 5px 20px rgba(0,0,0,0.08)",
              }}
            >
              <h3 style={{ color: "#0056d2" }}>Emergency Alerts</h3>

              <p style={{ color: "#667085", lineHeight: "1.6" }}>
                Receive important disaster alerts and emergency information
                quickly.
              </p>
            </div>

            <div
              style={{
                background: "#ffffff",
                padding: "30px",
                borderRadius: "15px",
                boxShadow: "0 5px 20px rgba(0,0,0,0.08)",
              }}
            >
              <h3 style={{ color: "#0056d2" }}>Disaster Reporting</h3>

              <p style={{ color: "#667085", lineHeight: "1.6" }}>
                Report disasters and emergency situations to help response
                teams act faster.
              </p>
            </div>

            <div
              style={{
                background: "#ffffff",
                padding: "30px",
                borderRadius: "15px",
                boxShadow: "0 5px 20px rgba(0,0,0,0.08)",
              }}
            >
              <h3 style={{ color: "#0056d2" }}>Safe Shelters</h3>

              <p style={{ color: "#667085", lineHeight: "1.6" }}>
                Find available shelters and important safety locations.
              </p>
            </div>

            <div
              style={{
                background: "#ffffff",
                padding: "30px",
                borderRadius: "15px",
                boxShadow: "0 5px 20px rgba(0,0,0,0.08)",
              }}
            >
              <h3 style={{ color: "#0056d2" }}>Missing Persons</h3>

              <p style={{ color: "#667085", lineHeight: "1.6" }}>
                Search and report missing persons during emergency
                situations.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer
        style={{
          background: "#172033",
          color: "#ffffff",
          textAlign: "center",
          padding: "25px 20px",
        }}
      >
        <p style={{ margin: 0 }}>
          Emergenix - Smart Disaster Management System
        </p>
      </footer>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />

        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />

        <Route path="/dashboard" element={<Dashboard />} />

        <Route
          path="/report-disaster"
          element={<ReportDisaster />}
        />

        <Route
          path="/shelters"
          element={<Shelters />}
        />

        <Route
          path="/missing-persons"
          element={<MissingPersons />}
        />

        <Route
          path="/emergency-alerts"
          element={<EmergencyAlert />}
        />

        <Route
          path="/emergency-services"
          element={<EmergencyServices />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;