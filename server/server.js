const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
require("dotenv").config();

// =========================
// MODELS
// =========================

const User = require("./models/User");
const DisasterReport = require("./models/DisasterReport");
const Shelter = require("./models/Shelter");
const MissingPerson = require("./models/MissingPerson");
const EmergencyAlert = require("./models/EmergencyAlert");
const EmergencyService = require("./models/EmergencyService");

// =========================
// APP
// =========================

const app = express();

app.use(cors());
app.use(express.json());

// =========================
// UPLOAD DIRECTORIES
// =========================

// Vercel filesystem is temporary.
// /tmp is writable on Vercel.
// Local development uses the normal server/uploads folder.

const uploadRootDirectory = process.env.VERCEL
  ? path.join("/tmp", "emergenix-uploads")
  : path.join(__dirname, "uploads");

const missingPersonsDirectory = path.join(
  uploadRootDirectory,
  "missing-persons"
);

const disasterReportsDirectory = path.join(
  uploadRootDirectory,
  "disaster-reports"
);

fs.mkdirSync(missingPersonsDirectory, { recursive: true });
fs.mkdirSync(disasterReportsDirectory, { recursive: true });

// =========================
// MONGODB CONNECTION
// =========================

let cachedConnection = null;
let connectingPromise = null;

async function connectToDatabase() {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI environment variable is not configured");
  }

  // Already connected
  if (
    cachedConnection &&
    mongoose.connection.readyState === 1
  ) {
    return cachedConnection;
  }

  // Another request is already connecting
  if (connectingPromise) {
    return connectingPromise;
  }

  connectingPromise = mongoose
    .connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 10000,
      maxPoolSize: 10,
    })
    .then((connection) => {
      cachedConnection = connection;
      console.log("MongoDB connected successfully");
      return connection;
    })
    .finally(() => {
      connectingPromise = null;
    });

  return connectingPromise;
}

// =========================
// IMAGE UPLOAD SETTINGS
// =========================

const allowedImageTypes = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
];

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, missingPersonsDirectory);
  },

  filename: function (req, file, cb) {
    const extension = path.extname(file.originalname);

    const filename =
      "missing-" +
      Date.now() +
      "-" +
      Math.round(Math.random() * 1e9) +
      extension;

    cb(null, filename);
  },
});

const disasterReportStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, disasterReportsDirectory);
  },

  filename: function (req, file, cb) {
    const extension = path.extname(file.originalname);

    const filename =
      "disaster-" +
      Date.now() +
      "-" +
      Math.round(Math.random() * 1e9) +
      extension;

    cb(null, filename);
  },
});

const fileFilter = function (req, file, cb) {
  if (allowedImageTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new Error(
        "Only JPG, JPEG, PNG and WEBP images are allowed."
      )
    );
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});

const disasterReportUpload = multer({
  storage: disasterReportStorage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});

// =========================
// STATIC UPLOADS
// =========================

app.use(
  "/uploads",
  express.static(uploadRootDirectory)
);

// =========================
// BASIC ROUTE
// =========================

app.get("/", (req, res) => {
  res.json({
    message: "Emergenix Server is running successfully",
  });
});

// =========================
// DATABASE MIDDLEWARE
// =========================
// IMPORTANT:
// This must be BEFORE all /api routes.

app.use("/api", async (req, res, next) => {
  try {
    await connectToDatabase();
    next();
  } catch (error) {
    console.error("MongoDB connection error:");
    console.error(error.message);

    res.status(500).json({
      message: "Database connection failed",
      error: error.message,
    });
  }
});

// =====================================================
// AUTH - REGISTER
// =====================================================

app.post("/api/auth/register", async (req, res) => {
  try {
    const {
      fullName,
      email,
      phone,
      password,
    } = req.body;

    if (!fullName || !email || !phone || !password) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(400).json({
        message: "Email already registered",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
      fullName: fullName.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      password: hashedPassword,
    });

    await user.save();

    res.status(201).json({
      message: "Registration successful",
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
      },
    });
  } catch (error) {
    console.error("Register error:", error);

    res.status(500).json({
      message: "Registration failed",
      error: error.message,
    });
  }
});

// =====================================================
// AUTH - LOGIN
// =====================================================

app.post("/api/auth/login", async (req, res) => {
  try {
    const {
      email,
      password,
    } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      email: normalizedEmail,
    });

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const passwordMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatch) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    res.json({
      message: "Login successful",
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    res.status(500).json({
      message: "Login failed",
      error: error.message,
    });
  }
});

// =====================================================
// DISASTER REPORT - CREATE
// =====================================================

app.post(
  "/api/reports",
  disasterReportUpload.single("photo"),
  async (req, res) => {
    let uploadedFilePath = null;

    try {
      const {
        disasterType,
        severity,
        location,
        description,
        reportedBy,
        latitude,
        longitude,
      } = req.body;

      if (req.file) {
        uploadedFilePath = req.file.path;
      }

      if (
        !disasterType ||
        !severity ||
        !location ||
        !description
      ) {
        if (uploadedFilePath) {
          fs.unlinkSync(uploadedFilePath);
        }

        return res.status(400).json({
          message:
            "Disaster type, severity, location and description are required",
        });
      }

      const allowedSeverities = [
        "Low",
        "Medium",
        "High",
        "Critical",
      ];

      if (!allowedSeverities.includes(severity)) {
        if (uploadedFilePath) {
          fs.unlinkSync(uploadedFilePath);
        }

        return res.status(400).json({
          message: "Invalid severity",
        });
      }

      const lat = Number(latitude);
      const lng = Number(longitude);

      if (
        !Number.isFinite(lat) ||
        lat < -90 ||
        lat > 90
      ) {
        if (uploadedFilePath) {
          fs.unlinkSync(uploadedFilePath);
        }

        return res.status(400).json({
          message: "Invalid latitude",
        });
      }

      if (
        !Number.isFinite(lng) ||
        lng < -180 ||
        lng > 180
      ) {
        if (uploadedFilePath) {
          fs.unlinkSync(uploadedFilePath);
        }

        return res.status(400).json({
          message: "Invalid longitude",
        });
      }

      let reporter = null;

      if (reportedBy) {
        if (mongoose.Types.ObjectId.isValid(reportedBy)) {
          reporter = await User.findById(reportedBy);
        } else {
          reporter = await User.findOne({
            email: reportedBy.trim().toLowerCase(),
          });
        }

        if (!reporter) {
          if (uploadedFilePath) {
            fs.unlinkSync(uploadedFilePath);
          }

          return res.status(400).json({
            message: "Reporting user not found",
          });
        }
      }

      const report = new DisasterReport({
        disasterType,
        severity,
        location,
        description,
        latitude: lat,
        longitude: lng,
        photoName: req.file
          ? `/uploads/disaster-reports/${req.file.filename}`
          : null,
        reportedBy: reporter
          ? reporter._id
          : null,
      });

      await report.save();

      await report.populate(
        "reportedBy",
        "fullName email phone"
      );

      res.status(201).json({
        message: "Disaster report submitted successfully",
        report,
      });
    } catch (error) {
      console.error("Create disaster report error:", error);

      if (
        uploadedFilePath &&
        fs.existsSync(uploadedFilePath)
      ) {
        fs.unlinkSync(uploadedFilePath);
      }

      res.status(500).json({
        message: "Failed to submit disaster report",
        error: error.message,
      });
    }
  }
);

// =====================================================
// DISASTER REPORT - GET ALL
// =====================================================

app.get("/api/reports", async (req, res) => {
  try {
    const reports = await DisasterReport.find()
      .populate(
        "reportedBy",
        "fullName email phone"
      )
      .sort({ createdAt: -1 });

    res.json(reports);
  } catch (error) {
    console.error("Get reports error:", error);

    res.status(500).json({
      message: "Failed to fetch disaster reports",
      error: error.message,
    });
  }
});

// =====================================================
// DISASTER REPORT - DELETE
// =====================================================

app.delete("/api/reports/:id", async (req, res) => {
  try {
    const reportId = req.params.id;
    const { userId } = req.body;

    if (!mongoose.Types.ObjectId.isValid(reportId)) {
      return res.status(400).json({
        message: "Invalid report ID",
      });
    }

    const report = await DisasterReport.findById(reportId);

    if (!report) {
      return res.status(404).json({
        message: "Report not found",
      });
    }

    if (
      report.reportedBy &&
      userId &&
      report.reportedBy.toString() !== userId.toString()
    ) {
      return res.status(403).json({
        message:
          "You can only delete your own disaster reports",
      });
    }

    if (report.photoName) {
      const photoPath = path.join(
        uploadRootDirectory,
        report.photoName.replace("/uploads/", "")
      );

      if (fs.existsSync(photoPath)) {
        fs.unlinkSync(photoPath);
      }
    }

    await DisasterReport.findByIdAndDelete(reportId);

    res.json({
      message: "Disaster report deleted successfully",
    });
  } catch (error) {
    console.error("Delete report error:", error);

    res.status(500).json({
      message: "Failed to delete disaster report",
      error: error.message,
    });
  }
});

// =====================================================
// SHELTERS - GET
// =====================================================

app.get("/api/shelters", async (req, res) => {
  try {
    const {
      search,
      status,
      type,
    } = req.query;

    const filter = {};

    if (status) {
      filter.status = status;
    }

    if (type) {
      filter.type = type;
    }

    if (search) {
      filter.$or = [
        {
          name: {
            $regex: search,
            $options: "i",
          },
        },
        {
          location: {
            $regex: search,
            $options: "i",
          },
        },
      ];
    }

    const shelters = await Shelter.find(filter).sort({
      createdAt: -1,
    });

    res.json(shelters);
  } catch (error) {
    console.error("Get shelters error:", error);

    res.status(500).json({
      message: "Failed to fetch shelters",
      error: error.message,
    });
  }
});

// =====================================================
// SHELTERS - CREATE
// =====================================================

app.post("/api/shelters", async (req, res) => {
  try {
    const shelter = new Shelter(req.body);

    await shelter.save();

    res.status(201).json({
      message: "Shelter created successfully",
      shelter,
    });
  } catch (error) {
    console.error("Create shelter error:", error);

    res.status(500).json({
      message: "Failed to create shelter",
      error: error.message,
    });
  }
});

// =====================================================
// MISSING PERSON - CREATE
// =====================================================

app.post(
  "/api/missing-persons",
  upload.single("photo"),
  async (req, res) => {
    let uploadedFilePath = null;

    try {
      const {
        name,
        age,
        gender,
        lastSeen,
        date,
        description,
        reportedBy,
      } = req.body;

      if (req.file) {
        uploadedFilePath = req.file.path;
      }

      if (
        !name ||
        !age ||
        !gender ||
        !lastSeen ||
        !date ||
        !description
      ) {
        if (uploadedFilePath) {
          fs.unlinkSync(uploadedFilePath);
        }

        return res.status(400).json({
          message:
            "Name, age, gender, last seen, date and description are required",
        });
      }

      if (!req.file) {
        return res.status(400).json({
          message: "Photo is required",
        });
      }

      let reporter = null;

      if (reportedBy) {
        if (mongoose.Types.ObjectId.isValid(reportedBy)) {
          reporter = await User.findById(reportedBy);
        } else {
          reporter = await User.findOne({
            email: reportedBy.trim().toLowerCase(),
          });
        }
      }

      const missingPerson = new MissingPerson({
        name: name.trim(),
        age: Number(age),
        gender,
        lastSeen: lastSeen.trim(),
        date,
        status: "Searching",
        description: description.trim(),
        photo: `/uploads/missing-persons/${req.file.filename}`,
        reportedBy: reporter
          ? reporter._id
          : null,
      });

      await missingPerson.save();

      await missingPerson.populate(
        "reportedBy",
        "fullName email phone"
      );

      res.status(201).json({
        message:
          "Missing person reported successfully",
        missingPerson,
      });
    } catch (error) {
      console.error(
        "Create missing person error:",
        error
      );

      if (
        uploadedFilePath &&
        fs.existsSync(uploadedFilePath)
      ) {
        fs.unlinkSync(uploadedFilePath);
      }

      res.status(500).json({
        message:
          "Failed to report missing person",
        error: error.message,
      });
    }
  }
);

// =====================================================
// MISSING PERSON - GET ALL
// =====================================================

app.get("/api/missing-persons", async (req, res) => {
  try {
    const missingPersons =
      await MissingPerson.find()
        .populate(
          "reportedBy",
          "fullName email phone"
        )
        .sort({ createdAt: -1 });

    res.json(missingPersons);
  } catch (error) {
    console.error(
      "Get missing persons error:",
      error
    );

    res.status(500).json({
      message:
        "Failed to fetch missing persons",
      error: error.message,
    });
  }
});

// =====================================================
// MISSING PERSON - MARK FOUND
// =====================================================

app.put(
  "/api/missing-persons/:id/found",
  async (req, res) => {
    try {
      const { id } = req.params;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({
          message: "Invalid missing person ID",
        });
      }

      const person =
        await MissingPerson.findByIdAndUpdate(
          id,
          {
            status: "Found",
          },
          {
            new: true,
          }
        );

      if (!person) {
        return res.status(404).json({
          message: "Missing person not found",
        });
      }

      res.json({
        message:
          "Missing person marked as found",
        person,
      });
    } catch (error) {
      console.error(
        "Mark found error:",
        error
      );

      res.status(500).json({
        message:
          "Failed to update missing person",
        error: error.message,
      });
    }
  }
);

// =====================================================
// MISSING PERSON - DELETE
// =====================================================

app.delete(
  "/api/missing-persons/:id",
  async (req, res) => {
    try {
      const { id } = req.params;
      const { userId } = req.body;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({
          message: "Invalid missing person ID",
        });
      }

      const person =
        await MissingPerson.findById(id);

      if (!person) {
        return res.status(404).json({
          message: "Missing person not found",
        });
      }

      if (
        person.reportedBy &&
        userId &&
        person.reportedBy.toString() !==
          userId.toString()
      ) {
        return res.status(403).json({
          message:
            "You can only delete your own reports",
        });
      }

      if (person.photo) {
        const photoPath = path.join(
          uploadRootDirectory,
          person.photo.replace("/uploads/", "")
        );

        if (fs.existsSync(photoPath)) {
          fs.unlinkSync(photoPath);
        }
      }

      await MissingPerson.findByIdAndDelete(id);

      res.json({
        message:
          "Missing person deleted successfully",
      });
    } catch (error) {
      console.error(
        "Delete missing person error:",
        error
      );

      res.status(500).json({
        message:
          "Failed to delete missing person",
        error: error.message,
      });
    }
  }
);

// =====================================================
// EMERGENCY ALERTS - CREATE
// =====================================================

app.post("/api/alerts", async (req, res) => {
  try {
    const alert = new EmergencyAlert(req.body);

    await alert.save();

    res.status(201).json({
      message: "Emergency alert created successfully",
      alert,
    });
  } catch (error) {
    console.error(
      "Create alert error:",
      error
    );

    res.status(500).json({
      message:
        "Failed to create emergency alert",
      error: error.message,
    });
  }
});

// =====================================================
// EMERGENCY ALERTS - GET ALL
// =====================================================

app.get("/api/alerts", async (req, res) => {
  try {
    const alerts = await EmergencyAlert.find()
      .sort({ createdAt: -1 });

    res.json(alerts);
  } catch (error) {
    console.error(
      "Get alerts error:",
      error
    );

    res.status(500).json({
      message:
        "Failed to fetch emergency alerts",
      error: error.message,
    });
  }
});

// =====================================================
// EMERGENCY ALERTS - ACTIVE
// =====================================================

app.get("/api/alerts/active", async (req, res) => {
  try {
    const now = new Date();

    const alerts = await EmergencyAlert.find({
      status: "Active",
      $or: [
        {
          expiresAt: null,
        },
        {
          expiresAt: {
            $gt: now,
          },
        },
      ],
    }).sort({
      createdAt: -1,
    });

    res.json(alerts);
  } catch (error) {
    console.error(
      "Get active alerts error:",
      error
    );

    res.status(500).json({
      message:
        "Failed to fetch active alerts",
      error: error.message,
    });
  }
});

// =====================================================
// EMERGENCY ALERTS - UPDATE STATUS
// =====================================================

app.put(
  "/api/alerts/:id/status",
  async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({
          message: "Invalid alert ID",
        });
      }

      if (
        !["Active", "Resolved"].includes(status)
      ) {
        return res.status(400).json({
          message: "Invalid alert status",
        });
      }

      const alert =
        await EmergencyAlert.findByIdAndUpdate(
          id,
          { status },
          { new: true }
        );

      if (!alert) {
        return res.status(404).json({
          message: "Alert not found",
        });
      }

      res.json({
        message:
          "Alert status updated successfully",
        alert,
      });
    } catch (error) {
      console.error(
        "Update alert status error:",
        error
      );

      res.status(500).json({
        message:
          "Failed to update alert status",
        error: error.message,
      });
    }
  }
);

// =====================================================
// EMERGENCY SERVICES - GET
// =====================================================

app.get(
  "/api/emergency-services",
  async (req, res) => {
    try {
      const services =
        await EmergencyService.find()
          .sort({ createdAt: -1 });

      res.json(services);
    } catch (error) {
      console.error(
        "Get emergency services error:",
        error
      );

      res.status(500).json({
        message:
          "Failed to fetch emergency services",
        error: error.message,
      });
    }
  }
);

// =====================================================
// EMERGENCY SERVICES - CREATE
// =====================================================

app.post(
  "/api/emergency-services",
  async (req, res) => {
    try {
      const service =
        new EmergencyService(req.body);

      await service.save();

      res.status(201).json({
        message:
          "Emergency service created successfully",
        service,
      });
    } catch (error) {
      console.error(
        "Create emergency service error:",
        error
      );

      res.status(500).json({
        message:
          "Failed to create emergency service",
        error: error.message,
      });
    }
  }
);

// =====================================================
// DASHBOARD STATS
// =====================================================

app.get(
  "/api/dashboard/stats",
  async (req, res) => {
    try {
      const today = new Date();

      today.setHours(0, 0, 0, 0);

      const tomorrow = new Date(today);

      tomorrow.setDate(
        tomorrow.getDate() + 1
      );

      const [
        activeAlerts,
        totalShelters,
        reportsToday,
        missingPersons,
        foundPersons,
        emergencyServices,
      ] = await Promise.all([
        EmergencyAlert.countDocuments({
          status: "Active",
        }),

        Shelter.countDocuments(),

        DisasterReport.countDocuments({
          createdAt: {
            $gte: today,
            $lt: tomorrow,
          },
        }),

        MissingPerson.countDocuments({
          status: "Searching",
        }),

        MissingPerson.countDocuments({
          status: "Found",
        }),

        EmergencyService.countDocuments(),
      ]);

      const shelters = await Shelter.find();

      const safeShelters = shelters.filter(
        (shelter) =>
          shelter.status === "Open"
      ).length;

      let responders = 0;

      try {
        responders = await User.countDocuments();
      } catch (error) {
        responders = 0;
      }

      res.json({
        activeAlerts,
        safeShelters,
        totalShelters,
        responders,
        reportsToday,
        missingPersons,
        foundPersons,
        emergencyServices,
      });
    } catch (error) {
      console.error(
        "Dashboard stats error:",
        error
      );

      res.status(500).json({
        message:
          "Failed to fetch dashboard statistics",
        error: error.message,
      });
    }
  }
);

// =====================================================
// MULTER ERROR HANDLER
// =====================================================

app.use(
  (error, req, res, next) => {
    if (error instanceof multer.MulterError) {
      if (error.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({
          message:
            "File size must be less than 5 MB",
        });
      }

      return res.status(400).json({
        message: error.message,
      });
    }

    if (
      error &&
      error.message &&
      error.message.includes(
        "Only JPG, JPEG, PNG and WEBP"
      )
    ) {
      return res.status(400).json({
        message: error.message,
      });
    }

    next(error);
  }
);

// =====================================================
// GENERAL ERROR HANDLER
// =====================================================

app.use(
  (error, req, res, next) => {
    console.error(
      "Unhandled server error:",
      error
    );

    res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
);

// =====================================================
// LOCAL SERVER
// =====================================================
// Vercel imports/export this app.
// Local machine starts it with app.listen().

if (!process.env.VERCEL) {
  connectToDatabase()
    .then(() => {
      const PORT =
        process.env.PORT || 5000;

      app.listen(PORT, () => {
        console.log(
          `Emergenix server running on http://localhost:${PORT}`
        );
      });
    })
    .catch((error) => {
      console.error(
        "MongoDB connection failed:"
      );
      console.error(error.message);
    });
}

// =====================================================
// EXPORT FOR VERCEL
// =====================================================

module.exports = app;