import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function EmergencyAlert() {
  const navigate = useNavigate();

  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          "https://emergenix-server.vercel.app/api/alerts"
        );

        if (!response.ok) {
          throw new Error(
            "Failed to fetch emergency alerts"
          );
        }

        const data = await response.json();

        console.log(
          "EMERGENCY ALERTS API RESPONSE:",
          data
        );

        const alertData = Array.isArray(data)
          ? data
          : Array.isArray(data.alerts)
          ? data.alerts
          : Array.isArray(data.data)
          ? data.data
          : [];

        console.log(
          "EMERGENCY ALERTS DATA:",
          alertData
        );

        console.log(
          "EMERGENCY ALERTS DATA LENGTH:",
          alertData.length
        );

        setAlerts(alertData);
      } catch (err) {
        console.error(
          "Alert fetch error:",
          err
        );

        setError(
          "Unable to load emergency alerts."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAlerts();
  }, []);

  const getSeverityColor = (severity) => {
    if (severity === "Critical") {
      return "#b71c1c";
    }

    if (severity === "High") {
      return "#e53935";
    }

    if (severity === "Medium") {
      return "#fb8c00";
    }

    return "#43a047";
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f4f7fb",
        padding: "30px 20px",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div
        style={{
          maxWidth: "1100px",
          margin: "0 auto",
        }}
      >

        {/* BACK TO DASHBOARD */}

        <button
          onClick={() =>
            navigate("/dashboard")
          }
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            border: "1px solid #d9e2ec",
            background: "#ffffff",
            color: "#334155",
            padding: "10px 16px",
            borderRadius: "10px",
            fontSize: "14px",
            fontWeight: "600",
            cursor: "pointer",
            marginBottom: "18px",
            boxShadow:
              "0 2px 8px rgba(15, 23, 42, 0.06)",
          }}
        >
          ← Back to Dashboard
        </button>

        {/* HEADER */}

        <div
          style={{
            background: "#ffffff",
            borderRadius: "16px",
            padding: "30px",
            marginBottom: "25px",
            boxShadow:
              "0 4px 20px rgba(0, 0, 0, 0.08)",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "20px",
              flexWrap: "wrap",
            }}
          >

            <div>

              <p
                style={{
                  margin: "0 0 8px",
                  color: "#2563eb",
                  fontSize: "12px",
                  fontWeight: "700",
                  letterSpacing: "1px",
                }}
              >
                EMERGENCY RESPONSE
              </p>

              <h1
                style={{
                  margin: "0 0 10px",
                  color: "#172033",
                  fontSize: "32px",
                }}
              >
                Emergency Alerts
              </h1>

              <p
                style={{
                  margin: 0,
                  color: "#667085",
                  fontSize: "16px",
                  lineHeight: "1.6",
                }}
              >
                Stay informed about active disasters
                and important emergency information.
              </p>

            </div>

            <div
              style={{
                background: "#eef5ff",
                color: "#2563eb",
                padding: "12px 18px",
                borderRadius: "10px",
                fontWeight: "700",
                border: "1px solid #dbeafe",
              }}
            >
              ● Live Alerts
            </div>

          </div>
        </div>

        {/* LOADING */}

        {loading && (
          <div
            style={{
              background: "#ffffff",
              borderRadius: "16px",
              padding: "50px",
              textAlign: "center",
              boxShadow:
                "0 4px 20px rgba(0, 0, 0, 0.08)",
            }}
          >
            <h3
              style={{
                margin: "0 0 10px",
                color: "#172033",
              }}
            >
              Loading Emergency Alerts...
            </h3>

            <p
              style={{
                margin: 0,
                color: "#667085",
              }}
            >
              Connecting to the Emergenix
              emergency alert system.
            </p>
          </div>
        )}

        {/* ERROR */}

        {!loading && error && (
          <div
            style={{
              background: "#ffffff",
              borderRadius: "16px",
              padding: "40px",
              textAlign: "center",
              border: "1px solid #ffcdd2",
              boxShadow:
                "0 4px 20px rgba(0, 0, 0, 0.08)",
            }}
          >
            <h3
              style={{
                margin: "0 0 10px",
                color: "#d32f2f",
              }}
            >
              Unable to Load Alerts
            </h3>

            <p
              style={{
                margin: 0,
                color: "#667085",
              }}
            >
              {error}
            </p>
          </div>
        )}

        {/* NO ALERTS */}

        {!loading &&
          !error &&
          alerts.length === 0 && (
            <div
              style={{
                background: "#ffffff",
                borderRadius: "16px",
                padding: "60px 30px",
                textAlign: "center",
                boxShadow:
                  "0 4px 20px rgba(0, 0, 0, 0.08)",
              }}
            >
              <div
                style={{
                  width: "64px",
                  height: "64px",
                  margin: "0 auto 18px",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "#e8f5e9",
                  color: "#2e7d32",
                  fontSize: "30px",
                  fontWeight: "700",
                }}
              >
                ✓
              </div>

              <h2
                style={{
                  margin: "0 0 10px",
                  color: "#172033",
                }}
              >
                No Active Emergency Alerts
              </h2>

              <p
                style={{
                  margin: 0,
                  color: "#667085",
                }}
              >
                There are currently no emergency
                alerts available.
              </p>
            </div>
          )}

        {/* ALERT LIST */}

        {!loading &&
          !error &&
          alerts.length > 0 && (
            <div
              style={{
                display: "grid",
                gap: "20px",
              }}
            >
              {alerts.map((alert) => {
                const severityColor =
                  getSeverityColor(
                    alert.severity
                  );

                return (
                  <div
                    key={alert._id}
                    style={{
                      background: "#ffffff",
                      borderRadius: "16px",
                      padding: "25px",
                      boxShadow:
                        "0 4px 20px rgba(0, 0, 0, 0.08)",
                      borderLeft:
                        `5px solid ${severityColor}`,
                    }}
                  >

                    <div
                      style={{
                        display: "flex",
                        justifyContent:
                          "space-between",
                        alignItems: "flex-start",
                        gap: "20px",
                        flexWrap: "wrap",
                      }}
                    >

                      <div
                        style={{
                          width: "100%",
                        }}
                      >

                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "10px",
                            flexWrap: "wrap",
                            marginBottom: "12px",
                          }}
                        >

                          <span
                            style={{
                              background: "#eef5ff",
                              color: "#2563eb",
                              padding:
                                "6px 12px",
                              borderRadius: "20px",
                              fontSize: "13px",
                              fontWeight: "700",
                            }}
                          >
                            {alert.type ||
                              "Other"}
                          </span>

                          <span
                            style={{
                              background:
                                severityColor,
                              color: "#ffffff",
                              padding:
                                "6px 12px",
                              borderRadius: "20px",
                              fontSize: "13px",
                              fontWeight: "700",
                            }}
                          >
                            {alert.severity ||
                              "Medium"}
                          </span>

                          <span
                            style={{
                              background:
                                alert.status ===
                                "Active"
                                  ? "#e8f5e9"
                                  : "#eeeeee",
                              color:
                                alert.status ===
                                "Active"
                                  ? "#2e7d32"
                                  : "#616161",
                              padding:
                                "6px 12px",
                              borderRadius: "20px",
                              fontSize: "13px",
                              fontWeight: "700",
                            }}
                          >
                            {alert.status ||
                              "Active"}
                          </span>

                        </div>

                        <h2
                          style={{
                            margin: 0,
                            color: "#172033",
                            fontSize: "25px",
                          }}
                        >
                          {alert.title}
                        </h2>

                      </div>
                    </div>

                    <p
                      style={{
                        color: "#475467",
                        fontSize: "16px",
                        lineHeight: "1.7",
                        margin: "20px 0",
                      }}
                    >
                      {alert.message}
                    </p>

                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns:
                          "repeat(auto-fit, minmax(200px, 1fr))",
                        gap: "20px",
                        paddingTop: "20px",
                        borderTop:
                          "1px solid #eaecf0",
                      }}
                    >

                      <div>
                        <small
                          style={{
                            display: "block",
                            color: "#98a2b3",
                            marginBottom: "6px",
                            fontWeight: "600",
                            fontSize: "11px",
                            letterSpacing: "0.5px",
                          }}
                        >
                          LOCATION
                        </small>

                        <strong
                          style={{
                            color: "#344054",
                            fontSize: "15px",
                          }}
                        >
                          {alert.location ||
                            "Not specified"}
                        </strong>
                      </div>

                      <div>
                        <small
                          style={{
                            display: "block",
                            color: "#98a2b3",
                            marginBottom: "6px",
                            fontWeight: "600",
                            fontSize: "11px",
                            letterSpacing: "0.5px",
                          }}
                        >
                          ALERT TYPE
                        </small>

                        <strong
                          style={{
                            color: "#344054",
                            fontSize: "15px",
                          }}
                        >
                          {alert.type ||
                            "Other"}
                        </strong>
                      </div>

                      <div>
                        <small
                          style={{
                            display: "block",
                            color: "#98a2b3",
                            marginBottom: "6px",
                            fontWeight: "600",
                            fontSize: "11px",
                            letterSpacing: "0.5px",
                          }}
                        >
                          SEVERITY
                        </small>

                        <strong
                          style={{
                            color: severityColor,
                            fontSize: "15px",
                          }}
                        >
                          {alert.severity ||
                            "Medium"}
                        </strong>
                      </div>

                      <div>
                        <small
                          style={{
                            display: "block",
                            color: "#98a2b3",
                            marginBottom: "6px",
                            fontWeight: "600",
                            fontSize: "11px",
                            letterSpacing: "0.5px",
                          }}
                        >
                          DATE
                        </small>

                        <strong
                          style={{
                            color: "#344054",
                            fontSize: "15px",
                          }}
                        >
                          {alert.createdAt
                            ? new Date(
                                alert.createdAt
                              ).toLocaleString()
                            : "Not available"}
                        </strong>
                      </div>

                    </div>

                  </div>
                );
              })}
            </div>
          )}

      </div>
    </div>
  );
}

export default EmergencyAlert;