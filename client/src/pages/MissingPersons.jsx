import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const API_URL = "https://emergenix-server.vercel.app";

function MissingPersons() {
  const navigate = useNavigate();

  const [people, setPeople] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [formData, setFormData] = useState({
    name: "",
    age: "",
    gender: "",
    lastSeen: "",
    date: "",
    description: "",
    photo: null,
  });

  const [selectedPerson, setSelectedPerson] = useState(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  /* =========================
     GET CURRENT USER
  ========================= */

  const getCurrentUser = () => {
    try {
      const storedUser = localStorage.getItem("user");

      if (!storedUser) {
        return null;
      }

      return JSON.parse(storedUser);
    } catch (err) {
      console.error("Unable to read logged-in user:", err);
      return null;
    }
  };

  const currentUser = getCurrentUser();

  const currentUserId =
    currentUser?.id ||
    currentUser?._id ||
    null;

  /* =========================
     FETCH MISSING PERSONS
  ========================= */

  const fetchMissingPersons = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/api/missing-persons`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Unable to fetch missing persons."
        );
      }

      /*
        Backend currently returns the records
        directly as an array.

        This also supports older responses such as:
        { people: [...] }
        { data: [...] }
        { missingPersons: [...] }
      */

      let records = [];

      if (Array.isArray(data)) {
        records = data;
      } else if (Array.isArray(data.people)) {
        records = data.people;
      } else if (Array.isArray(data.data)) {
        records = data.data;
      } else if (Array.isArray(data.missingPersons)) {
        records = data.missingPersons;
      }

      setPeople(records);
    } catch (err) {
      console.error("Fetch missing persons error:", err);

      setPeople([]);

      setError(
        err.message ||
          "Unable to load missing persons."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMissingPersons();
  }, []);

  /* =========================
     FORM CHANGE
  ========================= */

  const handleChange = (event) => {
    const {
      name,
      value,
      files,
    } = event.target;

    if (name === "photo") {
      setFormData((previous) => ({
        ...previous,
        photo:
          files && files.length > 0
            ? files[0]
            : null,
      }));

      return;
    }

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  /* =========================
     SUBMIT REPORT
  ========================= */

  const handleSubmit = async (event) => {
    event.preventDefault();

    setMessage("");
    setError("");

    if (!currentUserId) {
      setError(
        "Please login before reporting a missing person."
      );

      return;
    }

    if (!formData.photo) {
      setError(
        "Please upload a photo of the missing person."
      );

      return;
    }

    try {
      setSubmitting(true);

      const uploadData = new FormData();

      uploadData.append(
        "name",
        formData.name
      );

      uploadData.append(
        "age",
        formData.age
      );

      uploadData.append(
        "gender",
        formData.gender
      );

      uploadData.append(
        "lastSeen",
        formData.lastSeen
      );

      uploadData.append(
        "date",
        formData.date
      );

      uploadData.append(
        "description",
        formData.description
      );

      uploadData.append(
        "status",
        "Searching"
      );

      uploadData.append(
        "reportedBy",
        currentUserId
      );

      uploadData.append(
        "photo",
        formData.photo
      );

      const response = await fetch(
        `${API_URL}/api/missing-persons`,
        {
          method: "POST",
          body: uploadData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Unable to submit report."
        );
      }

      setMessage(
        "Missing person report submitted successfully."
      );

      setFormData({
        name: "",
        age: "",
        gender: "",
        lastSeen: "",
        date: "",
        description: "",
        photo: null,
      });

      const photoInput =
        document.getElementById(
          "missing-person-photo"
        );

      if (photoInput) {
        photoInput.value = "";
      }

      await fetchMissingPersons();
    } catch (err) {
      console.error(
        "Submit missing person error:",
        err
      );

      setError(
        err.message ||
          "Unable to submit missing person report."
      );
    } finally {
      setSubmitting(false);
    }
  };

  /* =========================
     CHECK OWNERSHIP
  ========================= */

  const isOwner = (person) => {
    if (!currentUserId) {
      return false;
    }

    if (!person?.reportedBy) {
      return false;
    }

    const reporterId =
      typeof person.reportedBy === "object"
        ? person.reportedBy._id ||
          person.reportedBy.id
        : person.reportedBy;

    return (
      String(reporterId) ===
      String(currentUserId)
    );
  };

  /* =========================
     MARK AS FOUND
  ========================= */

  const handleMarkFound = async (person) => {
    if (!isOwner(person)) {
      setError(
        "Only the person who created this report can mark it as found."
      );

      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to mark ${person.name} as found?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");
      setMessage("");

      const response = await fetch(
        `${API_URL}/api/missing-persons/${person._id}/found`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            userId: currentUserId,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Unable to mark person as found."
        );
      }

      setMessage(
        `${person.name} has been marked as found.`
      );

      setSelectedPerson(
        data.person || null
      );

      await fetchMissingPersons();
    } catch (err) {
      console.error(err);

      setError(
        err.message ||
          "Unable to mark person as found."
      );
    }
  };

  /* =========================
     REMOVE REPORT
  ========================= */

  const handleRemoveReport = async (person) => {
    if (!isOwner(person)) {
      setError(
        "Only the person who created this report can remove it."
      );

      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to permanently remove the report for ${person.name}?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");
      setMessage("");

      const response = await fetch(
        `${API_URL}/api/missing-persons/${person._id}`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            userId: currentUserId,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Unable to remove report."
        );
      }

      setPeople((previous) =>
        previous.filter(
          (item) =>
            item._id !== person._id
        )
      );

      if (
        selectedPerson?._id ===
        person._id
      ) {
        setSelectedPerson(null);
      }

      setMessage(
        "Missing person report removed successfully."
      );
    } catch (err) {
      console.error(err);

      setError(
        err.message ||
          "Unable to remove report."
      );
    }
  };

  /* =========================
     FILTER PEOPLE
  ========================= */

  const filteredPeople = people.filter(
    (person) => {
      const searchText =
        search.toLowerCase();

      const matchesSearch =
        person.name
          ?.toLowerCase()
          .includes(searchText) ||
        person.lastSeen
          ?.toLowerCase()
          .includes(searchText) ||
        person.gender
          ?.toLowerCase()
          .includes(searchText);

      const matchesFilter =
        filter === "All" ||
        person.status === filter;

      return (
        matchesSearch &&
        matchesFilter
      );
    }
  );

  /* =========================
     IMAGE URL
  ========================= */

  const getImageUrl = (photo) => {
    if (!photo) {
      return "";
    }

    if (
      photo.startsWith("http://") ||
      photo.startsWith("https://")
    ) {
      return photo;
    }

    return `${API_URL}${photo}`;
  };

  /* =========================
     GO BACK
  ========================= */

  const handleBack = () => {
    navigate("/dashboard");
  };

  return (
    <div className="missing-persons-page">

      {/* =========================
          HEADER
      ========================= */}

      <div className="missing-persons-header">
        <div>
          <button
            type="button"
            onClick={handleBack}
            className="back-button"
          >
            Back to Dashboard
          </button>

          <h1>
            Missing Persons
          </h1>

          <p>
            Report and track missing
            persons during emergency
            situations.
          </p>
        </div>
      </div>

      {/* =========================
          MESSAGES
      ========================= */}

      {message && (
        <div className="success-message">
          {message}
        </div>
      )}

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {/* =========================
          REPORT FORM
      ========================= */}

      <section className="missing-person-form-section">

        <div className="section-heading">
          <h2>
            Report Missing Person
          </h2>

          <p>
            Provide accurate information
            and upload a recent photo.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="missing-person-form"
        >

          <div className="form-group">
            <label htmlFor="name">
              Full Name
            </label>

            <input
              id="name"
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter full name"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="age">
              Age
            </label>

            <input
              id="age"
              type="number"
              name="age"
              min="0"
              max="120"
              value={formData.age}
              onChange={handleChange}
              placeholder="Enter age"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="gender">
              Gender
            </label>

            <select
              id="gender"
              name="gender"
              value={formData.gender}
              onChange={handleChange}
              required
            >
              <option value="">
                Select gender
              </option>

              <option value="Male">
                Male
              </option>

              <option value="Female">
                Female
              </option>

              <option value="Other">
                Other
              </option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="lastSeen">
              Last Seen Location
            </label>

            <input
              id="lastSeen"
              type="text"
              name="lastSeen"
              value={formData.lastSeen}
              onChange={handleChange}
              placeholder="Where were they last seen?"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="date">
              Date Last Seen
            </label>

            <input
              id="date"
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="missing-person-photo">
              Photo
            </label>

            <input
              id="missing-person-photo"
              type="file"
              name="photo"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              onChange={handleChange}
              required
            />

            <small>
              JPG, JPEG, PNG or WEBP. Maximum 5 MB.
            </small>
          </div>

          <div className="form-group form-group-full">
            <label htmlFor="description">
              Description
            </label>

            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe clothing, appearance, identifying marks or other useful information..."
              rows="5"
              required
            />
          </div>

          <div className="form-submit-area">
            <button
              type="submit"
              disabled={submitting}
              className="submit-missing-person"
            >
              {submitting
                ? "Submitting..."
                : "Submit Missing Person Report"}
            </button>
          </div>

        </form>
      </section>

      {/* =========================
          SEARCH & FILTER
      ========================= */}

      <section className="missing-persons-list-section">

        <div className="missing-persons-list-header">

          <div>
            <h2>
              Missing Person Reports
            </h2>

            <p>
              {people.length} total reports
            </p>
          </div>

          <div className="missing-person-controls">

            <input
              type="text"
              value={search}
              onChange={(event) =>
                setSearch(
                  event.target.value
                )
              }
              placeholder="Search by name, location or gender..."
              className="missing-search"
            />

            <select
              value={filter}
              onChange={(event) =>
                setFilter(
                  event.target.value
                )
              }
              className="missing-filter"
            >
              <option value="All">
                All
              </option>

              <option value="Searching">
                Searching
              </option>

              <option value="Found">
                Found
              </option>
            </select>

          </div>

        </div>

        {/* =========================
            LOADING
        ========================= */}

        {loading && (
          <div className="loading-message">
            Loading missing person
            reports...
          </div>
        )}

        {/* =========================
            EMPTY
        ========================= */}

        {!loading &&
          filteredPeople.length === 0 && (
            <div className="empty-message">
              No missing person reports
              found.
            </div>
          )}

        {/* =========================
            CARDS
        ========================= */}

        {!loading &&
          filteredPeople.length > 0 && (
            <div className="missing-persons-grid">

              {filteredPeople.map(
                (person) => (
                  <article
                    key={person._id}
                    className="missing-person-card"
                  >

                    {/* PHOTO */}

                    <div className="missing-person-photo">

                      {person.photo ? (
                        <img
                          src={getImageUrl(
                            person.photo
                          )}
                          alt={person.name}
                          onError={(event) => {
                            event.currentTarget.style.display =
                              "none";
                          }}
                        />
                      ) : (
                        <div className="missing-person-photo-placeholder">
                          {person.name
                            ?.charAt(0)
                            ?.toUpperCase()}
                        </div>
                      )}

                    </div>

                    {/* CONTENT */}

                    <div className="missing-person-card-content">

                      <div className="missing-person-card-top">

                        <h3>
                          {person.name}
                        </h3>

                        <span
                          className={`missing-status ${
                            person.status === "Found"
                              ? "found"
                              : "searching"
                          }`}
                        >
                          {person.status}
                        </span>

                      </div>

                      <p>
                        <strong>
                          Age:
                        </strong>{" "}
                        {person.age}
                      </p>

                      <p>
                        <strong>
                          Gender:
                        </strong>{" "}
                        {person.gender}
                      </p>

                      <p>
                        <strong>
                          Last Seen:
                        </strong>{" "}
                        {person.lastSeen}
                      </p>

                      <p>
                        <strong>
                          Date:
                        </strong>{" "}
                        {person.date}
                      </p>

                      <p className="missing-description">
                        {person.description}
                      </p>

                      <div className="missing-person-card-actions">

                        <button
                          type="button"
                          onClick={() =>
                            setSelectedPerson(
                              person
                            )
                          }
                          className="view-details-button"
                        >
                          View Details
                        </button>

                        {isOwner(person) &&
                          person.status ===
                            "Searching" && (
                            <button
                              type="button"
                              onClick={() =>
                                handleMarkFound(
                                  person
                                )
                              }
                              className="mark-found-button"
                            >
                              Mark as Found
                            </button>
                          )}

                        {isOwner(person) && (
                          <button
                            type="button"
                            onClick={() =>
                              handleRemoveReport(
                                person
                              )
                            }
                            className="remove-report-button"
                          >
                            Remove Report
                          </button>
                        )}

                      </div>

                    </div>

                  </article>
                )
              )}

            </div>
          )}

      </section>

      {/* =========================
          DETAILS MODAL
      ========================= */}

      {selectedPerson && (
        <div
          className="missing-person-modal-overlay"
          onClick={() =>
            setSelectedPerson(null)
          }
        >

          <div
            className="missing-person-modal"
            onClick={(event) =>
              event.stopPropagation()
            }
          >

            <button
              type="button"
              className="modal-close-button"
              onClick={() =>
                setSelectedPerson(null)
              }
            >
              ×
            </button>

            <div className="modal-person-photo">

              {selectedPerson.photo ? (
                <img
                  src={getImageUrl(
                    selectedPerson.photo
                  )}
                  alt={selectedPerson.name}
                  onError={(event) => {
                    event.currentTarget.style.display =
                      "none";
                  }}
                />
              ) : (
                <div className="modal-photo-placeholder">
                  {selectedPerson.name
                    ?.charAt(0)
                    ?.toUpperCase()}
                </div>
              )}

            </div>

            <div className="modal-person-info">

              <div className="modal-title-row">

                <h2>
                  {selectedPerson.name}
                </h2>

                <span
                  className={`missing-status ${
                    selectedPerson.status ===
                    "Found"
                      ? "found"
                      : "searching"
                  }`}
                >
                  {selectedPerson.status}
                </span>

              </div>

              <div className="modal-details-grid">

                <div>
                  <strong>
                    Age
                  </strong>

                  <span>
                    {selectedPerson.age}
                  </span>
                </div>

                <div>
                  <strong>
                    Gender
                  </strong>

                  <span>
                    {selectedPerson.gender}
                  </span>
                </div>

                <div>
                  <strong>
                    Last Seen
                  </strong>

                  <span>
                    {selectedPerson.lastSeen}
                  </span>
                </div>

                <div>
                  <strong>
                    Date
                  </strong>

                  <span>
                    {selectedPerson.date}
                  </span>
                </div>

              </div>

              <div className="modal-description">

                <strong>
                  Description
                </strong>

                <p>
                  {selectedPerson.description}
                </p>

              </div>

              {selectedPerson.reportedBy && (
                <div className="reported-by-info">

                  <strong>
                    Reported By
                  </strong>

                  <p>
                    {typeof selectedPerson.reportedBy ===
                    "object"
                      ? selectedPerson.reportedBy.fullName
                      : "Registered User"}
                  </p>

                </div>
              )}

              <div className="modal-actions">

                {isOwner(selectedPerson) &&
                  selectedPerson.status ===
                    "Searching" && (
                    <button
                      type="button"
                      onClick={() =>
                        handleMarkFound(
                          selectedPerson
                        )
                      }
                      className="mark-found-button"
                    >
                      Mark as Found
                    </button>
                  )}

                {isOwner(selectedPerson) && (
                  <button
                    type="button"
                    onClick={() =>
                      handleRemoveReport(
                        selectedPerson
                      )
                    }
                    className="remove-report-button"
                  >
                    Remove Report
                  </button>
                )}

                <button
                  type="button"
                  onClick={() =>
                    setSelectedPerson(null)
                  }
                  className="close-modal-button"
                >
                  Close
                </button>

              </div>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}

export default MissingPersons;
