import { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  useMapEvents,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useNavigate } from "react-router-dom";

// Fix Leaflet marker icons
delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",

  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",

  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

const API_URL = "https://emergenix-server.vercel.app";

const DEFAULT_CENTER = [9.9252, 78.1198]; // Madurai

/* =========================================================
   LOCATION MARKER
========================================================= */

function LocationMarker({
  position,
  setPosition,
  setLocation,
}) {
  useMapEvents({
    click: async (e) => {
      const lat = e.latlng.lat;
      const lng = e.latlng.lng;

      setPosition([lat, lng]);

      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`,
          {
            headers: {
              Accept: "application/json",
            },
          }
        );

        const data = await response.json();

        if (data.display_name) {
          setLocation(data.display_name);
        } else {
          setLocation(
            `${lat.toFixed(6)}, ${lng.toFixed(6)}`
          );
        }
      } catch (error) {
        console.error(
          "Reverse geocoding error:",
          error
        );

        setLocation(
          `${lat.toFixed(6)}, ${lng.toFixed(6)}`
        );
      }
    },
  });

  return position ? (
    <Marker position={position} />
  ) : null;
}

/* =========================================================
   MAP CONTROLLER
========================================================= */

function MapController({ position }) {
  const map = useMap();

  useEffect(() => {
    if (position) {
      map.flyTo(position, 15, {
        duration: 1.2,
      });
    }
  }, [position, map]);

  return null;
}

/* =========================================================
   REPORT DISASTER
========================================================= */

function ReportDisaster() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    disasterType: "Flood",
    severity: "Medium",
    location: "",
    description: "",
  });

  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] =
    useState("");

  const [position, setPosition] =
    useState(null);

  const [searchLocation, setSearchLocation] =
    useState("");

  const [searching, setSearching] =
    useState(false);

  const [gettingLocation, setGettingLocation] =
    useState(false);

  const [submitting, setSubmitting] =
    useState(false);

  const [reports, setReports] =
    useState([]);

  const [deletingReportId, setDeletingReportId] =
    useState(null);

  const [message, setMessage] =
    useState("");

  const [error, setError] =
    useState("");

  /* =========================================================
     INITIAL FETCH
  ========================================================= */

  useEffect(() => {
    fetchReports();
  }, []);

  /* =========================================================
     CLEAN PHOTO PREVIEW
  ========================================================= */

  useEffect(() => {
    return () => {
      if (photoPreview) {
        URL.revokeObjectURL(photoPreview);
      }
    };
  }, [photoPreview]);

  /* =========================================================
     FETCH REPORTS
  ========================================================= */

  const fetchReports = async () => {
    try {
      setError("");

      const response = await fetch(
        `${API_URL}/api/reports`
      );

      if (!response.ok) {
        throw new Error(
          "Failed to fetch disaster reports."
        );
      }

      const data =
        await response.json();

      console.log(
        "Reports API response:",
        data
      );

      let reportList = [];

      if (Array.isArray(data)) {
        reportList = data;
      } else if (
        Array.isArray(data.reports)
      ) {
        reportList = data.reports;
      } else if (
        Array.isArray(data.data)
      ) {
        reportList = data.data;
      }

      console.log(
        "Reports loaded:",
        reportList.length
      );

      setReports(reportList);
    } catch (err) {
      console.error(
        "Fetch reports error:",
        err
      );

      setReports([]);

      setError(
        "Unable to load disaster reports."
      );
    }
  };

  /* =========================================================
     FORM CHANGE
  ========================================================= */

  const handleChange = (e) => {
    const {
      name,
      value,
    } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  /* =========================================================
     PHOTO CHANGE
  ========================================================= */

  const handlePhotoChange = (e) => {
    const file =
      e.target.files[0];

    if (!file) {
      setPhoto(null);
      setPhotoPreview("");
      return;
    }

    if (
      !file.type.startsWith(
        "image/"
      )
    ) {
      setError(
        "Please select a valid image file."
      );

      setPhoto(null);
      setPhotoPreview("");

      return;
    }

    if (
      file.size >
      5 * 1024 * 1024
    ) {
      setError(
        "Photo size must be less than 5 MB."
      );

      setPhoto(null);
      setPhotoPreview("");

      return;
    }

    setError("");

    setPhoto(file);

    const previewUrl =
      URL.createObjectURL(file);

    setPhotoPreview(
      previewUrl
    );
  };

  /* =========================================================
     SEARCH LOCATION
  ========================================================= */

  const searchForLocation = async () => {
    if (!searchLocation.trim()) {
      setError(
        "Please enter a location to search."
      );

      return;
    }

    setSearching(true);
    setError("");

    try {
      const response =
        await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
            searchLocation
          )}&limit=1`,
          {
            headers: {
              Accept:
                "application/json",
            },
          }
        );

      if (!response.ok) {
        throw new Error(
          "Location search failed."
        );
      }

      const data =
        await response.json();

      if (
        !data ||
        data.length === 0
      ) {
        setError(
          "Location not found. Please try another location."
        );

        return;
      }

      const result =
        data[0];

      const lat =
        Number(result.lat);

      const lng =
        Number(result.lon);

      setPosition([
        lat,
        lng,
      ]);

      setFormData((prev) => ({
        ...prev,
        location:
          result.display_name,
      }));
    } catch (err) {
      console.error(
        "Location search error:",
        err
      );

      setError(
        "Unable to search for the location."
      );
    } finally {
      setSearching(false);
    }
  };

  /* =========================================================
     CURRENT LOCATION
  ========================================================= */

  const useCurrentLocation =
    () => {
      if (
        !navigator.geolocation
      ) {
        setError(
          "Geolocation is not supported by your browser."
        );

        return;
      }

      setGettingLocation(true);
      setError("");

      navigator.geolocation.getCurrentPosition(
        async (location) => {
          const lat =
            location.coords.latitude;

          const lng =
            location.coords.longitude;

          setPosition([
            lat,
            lng,
          ]);

          try {
            const response =
              await fetch(
                `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`,
                {
                  headers: {
                    Accept:
                      "application/json",
                  },
                }
              );

            const data =
              await response.json();

            setFormData(
              (prev) => ({
                ...prev,

                location:
                  data.display_name ||
                  `${lat.toFixed(
                    6
                  )}, ${lng.toFixed(
                    6
                  )}`,
              })
            );
          } catch (err) {
            console.error(
              "Reverse location error:",
              err
            );

            setFormData(
              (prev) => ({
                ...prev,

                location:
                  `${lat.toFixed(
                    6
                  )}, ${lng.toFixed(
                    6
                  )}`,
              })
            );
          } finally {
            setGettingLocation(
              false
            );
          }
        },

        (err) => {
          console.error(
            "Geolocation error:",
            err
          );

          setGettingLocation(
            false
          );

          setError(
            "Unable to get your current location. Please allow location access."
          );
        },

        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        }
      );
    };

  /* =========================================================
     SUBMIT REPORT
  ========================================================= */

  const handleSubmit = async (
    e
  ) => {
    e.preventDefault();

    if (submitting) {
      return;
    }

    setMessage("");
    setError("");

    /* Validate location */

    if (
      !formData.location.trim()
    ) {
      setError(
        "Please select or enter a disaster location."
      );

      return;
    }

    /* Validate map position */

    if (!position) {
      setError(
        "Please select the disaster location on the map before submitting."
      );

      return;
    }

    /* Validate description */

    if (
      !formData.description.trim()
    ) {
      setError(
        "Please provide a description of the disaster."
      );

      return;
    }

    /* Get logged-in user */

    const storedUser =
      localStorage.getItem(
        "user"
      );

    let reportedBy = "";

    if (storedUser) {
      try {
        const user =
          JSON.parse(
            storedUser
          );

        reportedBy =
          user._id ||
          user.id ||
          user.email ||
          "";
      } catch (err) {
        console.error(
          "User data error:",
          err
        );
      }
    }

    /* Create FormData */

    const data =
      new FormData();

    data.append(
      "disasterType",
      formData.disasterType
    );

    data.append(
      "severity",
      formData.severity
    );

    data.append(
      "location",
      formData.location
    );

    data.append(
      "description",
      formData.description
    );

    if (reportedBy) {
      data.append(
        "reportedBy",
        reportedBy
      );
    }

    data.append(
      "latitude",
      String(position[0])
    );

    data.append(
      "longitude",
      String(position[1])
    );

    if (photo) {
      data.append(
        "photo",
        photo
      );
    }

    setSubmitting(true);

    try {
      console.log(
        "Submitting disaster report..."
      );

      const response =
        await fetch(
          `${API_URL}/api/reports`,
          {
            method: "POST",
            body: data,
          }
        );

      console.log(
        "Submit response status:",
        response.status
      );

      let result = {};

      try {
        result =
          await response.json();
      } catch (jsonError) {
        console.warn(
          "Response was not JSON:",
          jsonError
        );
      }

      console.log(
        "Submit response:",
        result
      );

      if (!response.ok) {
        throw new Error(
          result.message ||
            "Failed to submit disaster report."
        );
      }

      /* Success */

      setMessage(
        "Disaster report submitted successfully."
      );

      /* Reset form */

      setFormData({
        disasterType:
          "Flood",

        severity:
          "Medium",

        location:
          "",

        description:
          "",
      });

      setPhoto(null);
      setPosition(null);
      setSearchLocation("");

      /* Clear file input */

      const fileInput =
        document.getElementById(
          "disaster-photo"
        );

      if (fileInput) {
        fileInput.value = "";
      }

      setPhotoPreview("");

      /* Refresh reports */

      await fetchReports();

      console.log(
        "Reports refreshed after submission."
      );
    } catch (err) {
      console.error(
        "Submit report error:",
        err
      );

      setError(
        err.message ||
          "Unable to submit disaster report."
      );
    } finally {
      setSubmitting(false);
    }
  };

  /* =========================================================
     GET LOGGED-IN USER
  ========================================================= */

  const getLoggedInUser =
    () => {
      const storedUser =
        localStorage.getItem(
          "user"
        );

      if (!storedUser) {
        return null;
      }

      try {
        return JSON.parse(
          storedUser
        );
      } catch (err) {
        console.error(
          "User data error:",
          err
        );

        return null;
      }
    };

  /* =========================================================
     GET LOGGED-IN USER ID
  ========================================================= */

  const getLoggedInUserId =
    () => {
      const user =
        getLoggedInUser();

      if (!user) {
        return "";
      }

      return String(
        user._id ||
          user.id ||
          ""
      ).trim();
    };

  /* =========================================================
     CHECK REPORT OWNER
  ========================================================= */

  const isReportOwner =
    (report) => {
      const loggedInUserId =
        getLoggedInUserId();

      if (
        !loggedInUserId ||
        !report ||
        !report.reportedBy
      ) {
        return false;
      }

      let reporterId = "";

      if (
        typeof report.reportedBy ===
        "string"
      ) {
        reporterId =
          report.reportedBy;
      } else {
        reporterId =
          report.reportedBy._id ||
          report.reportedBy.id ||
          "";
      }

      return (
        String(
          reporterId
        ).trim() ===
        String(
          loggedInUserId
        ).trim()
      );
    };

  /* =========================================================
     DELETE DISASTER REPORT
  ========================================================= */

  const handleDeleteReport =
    async (report) => {
      if (
        !report ||
        !report._id
      ) {
        setError(
          "Unable to identify this disaster report."
        );

        return;
      }

      /* Double-check ownership */

      if (
        !isReportOwner(report)
      ) {
        setError(
          "Only the person who created this report can remove it."
        );

        return;
      }

      /* Confirmation */

      const confirmed =
        window.confirm(
          "Are you sure you want to remove this disaster report?\n\nThis will permanently delete the report and its uploaded photo."
        );

      if (!confirmed) {
        return;
      }

      const userId =
        getLoggedInUserId();

      if (!userId) {
        setError(
          "Unable to identify the logged-in user. Please log in again."
        );

        return;
      }

      setMessage("");
      setError("");

      setDeletingReportId(
        report._id
      );

      try {
        const response =
          await fetch(
            `${API_URL}/api/reports/${report._id}`,
            {
              method: "DELETE",

              headers: {
                "Content-Type":
                  "application/json",
              },

              body: JSON.stringify({
                userId,
              }),
            }
          );

        let result = {};

        try {
          result =
            await response.json();
        } catch (jsonError) {
          console.warn(
            "Delete response was not JSON:",
            jsonError
          );
        }

        if (!response.ok) {
          throw new Error(
            result.message ||
              "Unable to remove disaster report."
          );
        }

        setMessage(
          "Disaster report removed successfully."
        );

        /* Refresh report list */

        await fetchReports();
      } catch (err) {
        console.error(
          "Delete disaster report error:",
          err
        );

        setError(
          err.message ||
            "Unable to remove disaster report."
        );
      } finally {
        setDeletingReportId(
          null
        );
      }
    };

  /* =========================================================
     PHOTO URL
  ========================================================= */

  const getPhotoUrl =
    (report) => {
      if (!report) {
        return "";
      }

      /* New backend format */

      if (report.photoName) {
        if (
          typeof report.photoName !==
          "string"
        ) {
          return "";
        }

        if (
          report.photoName.startsWith(
            "http"
          )
        ) {
          return report.photoName;
        }

        return `${API_URL}${
          report.photoName.startsWith(
            "/"
          )
            ? ""
            : "/"
        }${report.photoName}`;
      }

      /* Older records */

      if (report.photo) {
        if (
          typeof report.photo !==
          "string"
        ) {
          return "";
        }

        if (
          report.photo.startsWith(
            "http"
          )
        ) {
          return report.photo;
        }

        if (
          report.photo.startsWith(
            "/uploads/"
          )
        ) {
          return `${API_URL}${report.photo}`;
        }

        return `${API_URL}/uploads/${report.photo}`;
      }

      return "";
    };

  /* =========================================================
     REPORTER NAME
  ========================================================= */

  const getReporterName =
    (report) => {
      if (
        !report ||
        !report.reportedBy
      ) {
        return "Anonymous";
      }

      if (
        typeof report.reportedBy ===
        "string"
      ) {
        return report.reportedBy;
      }

      return (
        report.reportedBy.fullName ||
        report.reportedBy.name ||
        report.reportedBy.username ||
        report.reportedBy.email ||
        "Anonymous"
      );
    };

  /* =========================================================
     REPORTER EMAIL
  ========================================================= */

  const getReporterEmail =
    (report) => {
      if (
        !report ||
        !report.reportedBy ||
        typeof report.reportedBy ===
          "string"
      ) {
        return "";
      }

      return (
        report.reportedBy.email ||
        ""
      );
    };

  /* =========================================================
     SEVERITY CLASS
  ========================================================= */

  const getSeverityClass =
    (severity) => {
      return (
        severity || "unknown"
      )
        .toLowerCase()
        .replace(
          /\s+/g,
          "-"
        );
    };

  /* =========================================================
     UI
  ========================================================= */

  return (
    <div className="report-disaster-page">
      <div className="report-disaster-container">

        {/* Back to Dashboard */}

        <button
          type="button"
          className="back-dashboard-btn"
          onClick={() =>
            navigate(
              "/dashboard"
            )
          }
        >
          ← Back to Dashboard
        </button>

        {/* Header */}

        <div className="report-header">
          <h1>
            Report a Disaster
          </h1>

          <p>
            Report a disaster in
            your area and help
            emergency responders
            take action quickly.
          </p>
        </div>

        {/* Success Message */}

        {message && (
          <div className="success-message">
            {message}
          </div>
        )}

        {/* Error Message */}

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <div className="report-content">

          {/* =================================================
              FORM
          ================================================== */}

          <div className="report-form-card">
            <h2>
              Disaster Information
            </h2>

            <form
              onSubmit={
                handleSubmit
              }
            >

              {/* Disaster Type */}

              <div className="form-group">
                <label htmlFor="disasterType">
                  Disaster Type
                </label>

                <select
                  id="disasterType"
                  name="disasterType"
                  value={
                    formData.disasterType
                  }
                  onChange={
                    handleChange
                  }
                >
                  <option value="Flood">
                    Flood
                  </option>

                  <option value="Fire">
                    Fire
                  </option>

                  <option value="Earthquake">
                    Earthquake
                  </option>

                  <option value="Cyclone">
                    Cyclone
                  </option>

                  <option value="Landslide">
                    Landslide
                  </option>

                  <option value="Tsunami">
                    Tsunami
                  </option>

                  <option value="Drought">
                    Drought
                  </option>

                  <option value="Storm">
                    Storm
                  </option>

                  <option value="Other">
                    Other
                  </option>
                </select>
              </div>

              {/* Severity */}

              <div className="form-group">
                <label htmlFor="severity">
                  Severity
                </label>

                <select
                  id="severity"
                  name="severity"
                  value={
                    formData.severity
                  }
                  onChange={
                    handleChange
                  }
                >
                  <option value="Low">
                    Low
                  </option>

                  <option value="Medium">
                    Medium
                  </option>

                  <option value="High">
                    High
                  </option>

                  <option value="Critical">
                    Critical
                  </option>
                </select>
              </div>

              {/* Location */}

              <div className="form-group">
                <label htmlFor="location">
                  Disaster Location
                </label>

                <input
                  type="text"
                  id="location"
                  name="location"
                  value={
                    formData.location
                  }
                  onChange={
                    handleChange
                  }
                  placeholder="Select a location on the map"
                  required
                />
              </div>

              {/* Current Location */}

              <div className="location-buttons">
                <button
                  type="button"
                  className="current-location-btn"
                  onClick={
                    useCurrentLocation
                  }
                  disabled={
                    gettingLocation
                  }
                >
                  {gettingLocation
                    ? "Getting Location..."
                    : "Use My Current Location"}
                </button>
              </div>

              {/* Description */}

              <div className="form-group">
                <label htmlFor="description">
                  Description
                </label>

                <textarea
                  id="description"
                  name="description"
                  value={
                    formData.description
                  }
                  onChange={
                    handleChange
                  }
                  placeholder="Describe the disaster, affected area, damage, people affected, or any immediate danger..."
                  rows="5"
                  required
                />
              </div>

              {/* Photo */}

              <div className="form-group">
                <label htmlFor="disaster-photo">
                  Upload Disaster Photo
                </label>

                <input
                  type="file"
                  id="disaster-photo"
                  accept="image/*"
                  onChange={
                    handlePhotoChange
                  }
                />

                <small>
                  Optional. JPG, PNG,
                  WEBP or other image.
                  Maximum size: 5 MB.
                </small>

                {photo && (
                  <p className="selected-file">
                    Selected:{" "}
                    {photo.name}
                  </p>
                )}

                {photoPreview && (
                  <div className="photo-preview">
                    <img
                      src={
                        photoPreview
                      }
                      alt="Selected disaster"
                    />
                  </div>
                )}
              </div>

              {/* Submit */}

              <button
                type="submit"
                className="submit-report-btn"
                disabled={
                  submitting
                }
              >
                {submitting
                  ? "Submitting Report..."
                  : "Submit Disaster Report"}
              </button>
            </form>
          </div>

          {/* =================================================
              MAP
          ================================================== */}

          <div className="report-map-card">

            <div className="map-card-header">
              <div>
                <h2>
                  Select Disaster Location
                </h2>

                <p>
                  Search for a place
                  or click directly
                  on the map.
                </p>
              </div>
            </div>

            {/* Search */}

            <div className="map-search">

              <input
                type="text"
                value={
                  searchLocation
                }
                onChange={(e) =>
                  setSearchLocation(
                    e.target.value
                  )
                }
                onKeyDown={(e) => {
                  if (
                    e.key ===
                    "Enter"
                  ) {
                    e.preventDefault();

                    searchForLocation();
                  }
                }}
                placeholder="Search location..."
              />

              <button
                type="button"
                onClick={
                  searchForLocation
                }
                disabled={
                  searching
                }
              >
                {searching
                  ? "Searching..."
                  : "Search"}
              </button>
            </div>

            {/* Map */}

            <div className="map-wrapper">

              <MapContainer
                center={
                  DEFAULT_CENTER
                }
                zoom={12}
                scrollWheelZoom={
                  true
                }
                style={{
                  width:
                    "100%",
                  height:
                    "500px",
                }}
              >

                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                <LocationMarker
                  position={
                    position
                  }
                  setPosition={
                    setPosition
                  }
                  setLocation={(
                    location
                  ) =>
                    setFormData(
                      (prev) => ({
                        ...prev,
                        location,
                      })
                    )
                  }
                />

                <MapController
                  position={
                    position
                  }
                />

              </MapContainer>
            </div>

            {/* Coordinates */}

            {position && (
              <div className="coordinates-box">

                <strong>
                  Selected Coordinates
                </strong>

                <span>
                  Latitude:{" "}
                  {position[0].toFixed(
                    6
                  )}
                </span>

                <span>
                  Longitude:{" "}
                  {position[1].toFixed(
                    6
                  )}
                </span>

              </div>
            )}
          </div>
        </div>

        {/* =================================================
            RECENT REPORTS
        ================================================== */}

        <div className="previous-reports">

          <div className="previous-reports-header">

            <div>
              <h2>
                Recent Disaster Reports
              </h2>

              <p>
                Live reports
                retrieved from the
                Emergenix database.
              </p>
            </div>

            <button
              type="button"
              onClick={
                fetchReports
              }
              className="refresh-reports-btn"
            >
              Refresh
            </button>
          </div>

          {/* Reports */}

          {reports.length ===
          0 ? (
            <div className="no-reports">

              <h3>
                No Disaster Reports
                Yet
              </h3>

              <p>
                Submitted disaster
                reports will appear
                here automatically.
              </p>

            </div>
          ) : (
            <div className="reports-grid">

              {reports.map(
                (
                  report,
                  index
                ) => {
                  const imageUrl =
                    getPhotoUrl(
                      report
                    );

                  const reporterName =
                    getReporterName(
                      report
                    );

                  const reporterEmail =
                    getReporterEmail(
                      report
                    );

                  const canDelete =
                    isReportOwner(
                      report
                    );

                  const isDeleting =
                    deletingReportId ===
                    report._id;

                  return (
                    <div
                      className="report-card"
                      key={
                        report._id ||
                        report.id ||
                        `report-${index}`
                      }
                    >

                      {/* PHOTO */}

                      {imageUrl && (
                        <div className="report-image">

                          <img
                            src={
                              imageUrl
                            }
                            alt={
                              report.disasterType ||
                              "Disaster Report"
                            }
                            onError={(
                              e
                            ) => {
                              console.error(
                                "Unable to load report image:",
                                imageUrl
                              );

                              e.currentTarget.style.display =
                                "none";
                            }}
                          />

                        </div>
                      )}

                      <div className="report-card-content">

                        {/* TITLE + SEVERITY */}

                        <div className="report-card-top">

                          <h3>
                            {report.disasterType ||
                              "Disaster Report"}
                          </h3>

                          <span
                            className={`severity-badge ${getSeverityClass(
                              report.severity
                            )}`}
                          >
                            {report.severity ||
                              "Unknown"}
                          </span>

                        </div>

                        {/* LOCATION */}

                        <div className="report-detail">

                          <strong>
                            Location
                          </strong>

                          <p className="report-location">
                            {report.location ||
                              "Location unavailable"}
                          </p>

                        </div>

                        {/* DESCRIPTION */}

                        {report.description && (
                          <div className="report-detail">

                            <strong>
                              Description
                            </strong>

                            <p className="report-description">
                              {
                                report.description
                              }
                            </p>

                          </div>
                        )}

                        {/* COORDINATES */}

                        {report.latitude !=
                          null &&
                          report.longitude !=
                            null && (
                            <div className="report-detail">

                              <strong>
                                Coordinates
                              </strong>

                              <p className="report-coordinates">
                                {Number(
                                  report.latitude
                                ).toFixed(
                                  6
                                )}
                                ,{" "}
                                {Number(
                                  report.longitude
                                ).toFixed(
                                  6
                                )}
                              </p>

                            </div>
                          )}

                        {/* REPORTER */}

                        <div className="report-detail">

                          <strong>
                            Reported By
                          </strong>

                          <p>
                            {
                              reporterName
                            }
                          </p>

                          {reporterEmail && (
                            <small>
                              {
                                reporterEmail
                              }
                            </small>
                          )}

                        </div>

                        {/* DATE */}

                        {report.createdAt && (
                          <div className="report-detail">

                            <strong>
                              Reported On
                            </strong>

                            <p>
                              {new Date(
                                report.createdAt
                              ).toLocaleString(
                                "en-IN",
                                {
                                  dateStyle:
                                    "medium",

                                  timeStyle:
                                    "short",
                                }
                              )}
                            </p>

                          </div>
                        )}

                        {/* REPORT ID */}

                        {report._id && (
                          <div className="report-id">
                            Report ID:{" "}
                            {
                              report._id
                            }
                          </div>
                        )}

                        {/* REMOVE REPORT */}

                        {canDelete && (
                          <button
                            type="button"
                            className="remove-report-btn"
                            onClick={() =>
                              handleDeleteReport(
                                report
                              )
                            }
                            disabled={
                              isDeleting
                            }
                          >
                            {isDeleting
                              ? "Removing Report..."
                              : "Remove Report"}
                          </button>
                        )}

                      </div>
                    </div>
                  );
                }
              )}

            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ReportDisaster;