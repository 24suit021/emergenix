import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function EmergencyServices() {
  const navigate = useNavigate();

  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchEmergencyServices = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          "https://emergenix-server.vercel.app/api/emergency-services"
        );

        if (!response.ok) {
          throw new Error(
            "Failed to fetch emergency services."
          );
        }

        const data = await response.json();

        console.log(
          "EMERGENCY SERVICES API RESPONSE:",
          data
        );

        const serviceData = Array.isArray(data)
          ? data
          : Array.isArray(data.services)
          ? data.services
          : Array.isArray(data.data)
          ? data.data
          : [];

        console.log(
          "EMERGENCY SERVICES DATA:",
          serviceData
        );

        console.log(
          "EMERGENCY SERVICES DATA LENGTH:",
          serviceData.length
        );

        setServices(serviceData);
      } catch (error) {
        console.error(
          "Emergency services error:",
          error
        );

        setError(
          "Unable to load emergency services."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchEmergencyServices();
  }, []);

  const getServiceIcon = (type) => {
    switch (type) {
      case "Police":
        return "POLICE";

      case "Fire & Rescue":
        return "FIRE";

      case "Ambulance":
        return "AMB";

      case "Hospital":
        return "HOSPITAL";

      case "Disaster Response":
        return "RESPONSE";

      case "Emergency Helpline":
        return "HELPLINE";

      default:
        return "HELP";
    }
  };

  if (loading) {
    return (
      <div className="emergency-services-page">
        <div className="emergency-services-container">
          <button
            className="module-back-button"
            onClick={() =>
              navigate("/dashboard")
            }
          >
            ← Back to Dashboard
          </button>

          <div className="services-loading">
            Loading emergency services...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="emergency-services-page">
      <div className="emergency-services-container">

        {/* BACK TO DASHBOARD */}

        <div className="module-back-wrapper">
          <button
            className="module-back-button"
            onClick={() =>
              navigate("/dashboard")
            }
          >
            ← Back to Dashboard
          </button>
        </div>

        {/* HEADER */}

        <div className="emergency-services-header">
          <div>
            <p className="services-label">
              EMERGENCY SUPPORT
            </p>

            <h1>
              Emergency Services
            </h1>

            <p className="services-subtitle">
              Quickly find and contact emergency
              services available in your area.
            </p>
          </div>

          <div className="services-live-badge">
            <span>●</span>
            Services Available
          </div>
        </div>

        {/* ERROR */}

        {error && (
          <div className="services-error">
            {error}
          </div>
        )}

        {/* EMPTY */}

        {!error && services.length === 0 && (
          <div className="services-empty">
            No emergency services are currently
            available.
          </div>
        )}

        {/* SERVICES */}

        <div className="emergency-services-grid">
          {services.map((service) => {
            const statusClass =
              service.status
                ?.toLowerCase()
                .replace(/\s+/g, "-") ||
              "available";

            return (
              <div
                className="emergency-service-card"
                key={service._id}
              >
                <div className="service-card-top">

                  <div className="service-icon">
                    {getServiceIcon(
                      service.type
                    )}
                  </div>

                  <span
                    className={`service-status ${statusClass}`}
                  >
                    ● {service.status}
                  </span>

                </div>

                <div className="service-card-content">

                  <p className="service-type">
                    {service.type}
                  </p>

                  <h2>
                    {service.name}
                  </h2>

                  <p className="service-description">
                    {service.description}
                  </p>

                  <div className="service-info">

                    <div className="service-info-row">
                      <strong>
                        Location
                      </strong>

                      <span>
                        {service.location}
                      </span>
                    </div>

                    <div className="service-info-row">
                      <strong>
                        Phone
                      </strong>

                      <span>
                        {service.phone}
                      </span>
                    </div>

                  </div>

                  <a
                    href={`tel:${service.phone}`}
                    className="service-call-button"
                  >
                    Call {service.phone}
                  </a>

                </div>
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
}

export default EmergencyServices;