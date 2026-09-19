import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function Shelters() {
  const navigate = useNavigate();

  const [shelters, setShelters] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selectedShelter, setSelectedShelter] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchShelters = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          "https://emergenix-server.vercel.app/api/shelters"
        );

        const data = await response.json();

        console.log("SHELTER API RESPONSE:", data);

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to fetch shelters."
          );
        }

        const shelterData = Array.isArray(data)
          ? data
          : Array.isArray(data.shelters)
          ? data.shelters
          : Array.isArray(data.data)
          ? data.data
          : [];

        console.log("SHELTER DATA:", shelterData);
        console.log(
          "SHELTER DATA LENGTH:",
          shelterData.length
        );

        setShelters(shelterData);
      } catch (err) {
        console.error("Shelter fetch error:", err);
        setError("Unable to connect to the Emergenix server.");
      } finally {
        setLoading(false);
      }
    };

    fetchShelters();
  }, []);

  const filteredShelters = shelters.filter((shelter) => {
    const searchText = search.toLowerCase().trim();

    const name = String(
      shelter.name || ""
    ).toLowerCase();

    const location = String(
      shelter.location || shelter.address || ""
    ).toLowerCase();

    const type = String(
      shelter.type || ""
    ).toLowerCase();

    const matchesSearch =
      name.includes(searchText) ||
      location.includes(searchText) ||
      type.includes(searchText);

    const matchesFilter =
      filter === "All" ||
      shelter.status === filter;

    return matchesSearch && matchesFilter;
  });

  const totalSpaces = filteredShelters.reduce(
    (total, shelter) =>
      total + Number(shelter.available || 0),
    0
  );

  const openShelters = shelters.filter(
    (shelter) => shelter.status === "Open"
  ).length;

  return (
    <div className="shelter-page">
      <header className="shelter-header">
        <div className="shelter-brand">
          <div className="shelter-brand-icon">
            E
          </div>

          <div>
            <h2>Emergenix</h2>
            <span>DISASTER MANAGEMENT</span>
          </div>
        </div>

        <button
          className="shelter-dashboard-btn"
          onClick={() => navigate("/dashboard")}
        >
          ← Dashboard
        </button>
      </header>

      <main className="shelter-main">
        <div className="shelter-heading">
          <div>
            <span className="shelter-label">
              SAFE LOCATIONS
            </span>

            <h1>Find Emergency Shelters</h1>

            <p>
              Find nearby emergency shelters, check
              available capacity and view essential
              facilities.
            </p>
          </div>

          <div className="shelter-status">
            <span></span>
            Network Active
          </div>
        </div>

        <section className="shelter-search-card">
          <div className="shelter-search">
            <span className="search-icon">
              ⌕
            </span>

            <input
              type="text"
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
              placeholder="Search shelter, location or shelter type..."
            />
          </div>

          <div className="shelter-filters">
            <button
              className={
                filter === "All"
                  ? "selected"
                  : ""
              }
              onClick={() => setFilter("All")}
            >
              All
            </button>

            <button
              className={
                filter === "Open"
                  ? "selected"
                  : ""
              }
              onClick={() => setFilter("Open")}
            >
              Open
            </button>

            <button
              className={
                filter === "Limited"
                  ? "selected"
                  : ""
              }
              onClick={() =>
                setFilter("Limited")
              }
            >
              Limited
            </button>
          </div>
        </section>

        <div className="shelter-summary">
          <div>
            <strong>
              {filteredShelters.length}
            </strong>
            <span>
              Matching Shelters
            </span>
          </div>

          <div>
            <strong>
              {totalSpaces}
            </strong>
            <span>
              Available Spaces
            </span>
          </div>

          <div>
            <strong>
              {openShelters}
            </strong>
            <span>
              Shelters Currently Open
            </span>
          </div>
        </div>

        <section className="shelter-list">
          <div className="shelter-section-title">
            <div>
              <span>
                NEARBY LOCATIONS
              </span>

              <h2>
                Emergency Shelters
              </h2>
            </div>

            <small>
              {filteredShelters.length} results
            </small>
          </div>

          {loading && (
            <div className="no-shelters">
              <strong>
                Loading shelters...
              </strong>

              <p>
                Getting shelter information
                from the server.
              </p>
            </div>
          )}

          {!loading && error && (
            <div className="no-shelters">
              <strong>
                Unable to load shelters
              </strong>

              <p>{error}</p>
            </div>
          )}

          {!loading &&
            !error &&
            filteredShelters.length === 0 && (
              <div className="no-shelters">
                <strong>
                  No shelters found
                </strong>

                <p>
                  Try another search or
                  filter.
                </p>
              </div>
            )}

          {!loading &&
            !error &&
            filteredShelters.length > 0 && (
              <div className="shelter-grid">
                {filteredShelters.map(
                  (shelter) => {
                    const capacity =
                      Number(
                        shelter.capacity
                      ) || 0;

                    const available =
                      Number(
                        shelter.available
                      ) || 0;

                    const percentage =
                      capacity > 0
                        ? Math.round(
                            (available /
                              capacity) *
                              100
                          )
                        : 0;

                    const location =
                      shelter.location ||
                      shelter.address ||
                      "Location not available";

                    return (
                      <div
                        className="shelter-card"
                        key={shelter._id}
                      >
                        <div className="shelter-card-top">
                          <div className="shelter-icon">
                            ⌂
                          </div>

                          <span
                            className={
                              shelter.status ===
                              "Open"
                                ? "shelter-open"
                                : "shelter-limited"
                            }
                          >
                            ●{" "}
                            {shelter.status}
                          </span>
                        </div>

                        <h3>
                          {shelter.name}
                        </h3>

                        <p className="shelter-type">
                          {shelter.type ||
                            "Emergency Shelter"}
                        </p>

                        <p className="shelter-location">
                          Location:{" "}
                          {location}
                        </p>

                        {shelter.distance && (
                          <p className="shelter-distance">
                            {
                              shelter.distance
                            }{" "}
                            from your location
                          </p>
                        )}

                        <div className="capacity-section">
                          <div className="capacity-heading">
                            <span>
                              Available Capacity
                            </span>

                            <strong>
                              {available} /{" "}
                              {capacity}
                            </strong>
                          </div>

                          <div className="capacity-bar">
                            <div
                              style={{
                                width: `${Math.min(
                                  percentage,
                                  100
                                )}%`,
                              }}
                            ></div>
                          </div>

                          <small className="capacity-percentage">
                            {percentage}% space
                            available
                          </small>
                        </div>

                        <div className="facility-list">
                          {(
                            shelter.facilities ||
                            []
                          ).map(
                            (facility) => (
                              <span
                                key={
                                  facility
                                }
                              >
                                ✓ {facility}
                              </span>
                            )
                          )}
                        </div>

                        <button
                          className="shelter-view-btn"
                          onClick={() =>
                            setSelectedShelter(
                              shelter
                            )
                          }
                        >
                          View Shelter
                          Details →
                        </button>
                      </div>
                    );
                  }
                )}
              </div>
            )}
        </section>

        <section className="shelter-safety">
          <div className="safety-icon">
            !
          </div>

          <div>
            <strong>
              Emergency Safety Notice
            </strong>

            <p>
              Follow instructions from
              emergency authorities and
              move to the nearest safe
              location when advised.
            </p>
          </div>
        </section>
      </main>

      {selectedShelter && (
        <div
          className="shelter-modal-overlay"
          onClick={() =>
            setSelectedShelter(null)
          }
        >
          <div
            className="shelter-modal"
            onClick={(e) =>
              e.stopPropagation()
            }
          >
            <button
              className="shelter-modal-close"
              onClick={() =>
                setSelectedShelter(null)
              }
            >
              ×
            </button>

            <div className="modal-icon">
              ⌂
            </div>

            <span className="modal-label">
              SHELTER DETAILS
            </span>

            <h2>
              {selectedShelter.name}
            </h2>

            <p className="modal-type">
              {selectedShelter.type ||
                "Emergency Shelter"}
            </p>

            <div className="modal-details">
              <div>
                <span>
                  LOCATION
                </span>

                <strong>
                  {selectedShelter.location ||
                    selectedShelter.address ||
                    "Not available"}
                </strong>
              </div>

              <div>
                <span>
                  DISTANCE
                </span>

                <strong>
                  {selectedShelter.distance ||
                    "Not available"}
                </strong>
              </div>

              <div>
                <span>
                  STATUS
                </span>

                <strong>
                  {
                    selectedShelter.status
                  }
                </strong>
              </div>

              <div>
                <span>
                  AVAILABLE
                </span>

                <strong>
                  {selectedShelter.available ||
                    0}{" "}
                  spaces
                </strong>
              </div>
            </div>

            <div className="modal-facilities">
              <span>
                AVAILABLE FACILITIES
              </span>

              <div>
                {(
                  selectedShelter.facilities ||
                  []
                ).map(
                  (facility) => (
                    <label
                      key={facility}
                    >
                      ✓ {facility}
                    </label>
                  )
                )}
              </div>
            </div>

            <button
              className="modal-close-btn"
              onClick={() =>
                setSelectedShelter(null)
              }
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Shelters;