const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
require("dotenv").config();

const User = require("./models/User");
const DisasterReport = require("./models/DisasterReport");
const Shelter = require("./models/Shelter");
const MissingPerson = require("./models/MissingPerson");
const EmergencyAlert = require("./models/EmergencyAlert");
const EmergencyService = require("./models/EmergencyService");

const app = express();

/* =========================================================
   BASIC MIDDLEWARE
========================================================= */

app.use(cors());
app.use(express.json());

/* =========================================================
   UPLOAD DIRECTORIES
========================================================= */

const missingPersonUploadDirectory = path.join(
  __dirname,
  "uploads",
  "missing-persons"
);

const disasterReportUploadDirectory = path.join(
  __dirname,
  "uploads",
  "disaster-reports"
);

if (!fs.existsSync(missingPersonUploadDirectory)) {
  fs.mkdirSync(missingPersonUploadDirectory, {
    recursive: true,
  });
}

if (!fs.existsSync(disasterReportUploadDirectory)) {
  fs.mkdirSync(disasterReportUploadDirectory, {
    recursive: true,
  });
}

/* =========================================================
   ALLOWED IMAGE TYPES
========================================================= */

const allowedImageTypes = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
];

/* =========================================================
   MISSING PERSON MULTER CONFIGURATION
========================================================= */

const missingPersonStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, missingPersonUploadDirectory);
  },

  filename: function (req, file, cb) {
    const extension = path.extname(file.originalname);

    const uniqueName =
      "missing-" +
      Date.now() +
      "-" +
      Math.round(Math.random() * 1e9) +
      extension;

    cb(null, uniqueName);
  },
});

const missingPersonFileFilter = function (req, file, cb) {
  if (allowedImageTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new Error(
        "Only JPG, JPEG, PNG and WEBP image files are allowed."
      ),
      false
    );
  }
};

const missingPersonUpload = multer({
  storage: missingPersonStorage,
  fileFilter: missingPersonFileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});

/* =========================================================
   DISASTER REPORT MULTER CONFIGURATION
========================================================= */

const disasterReportStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, disasterReportUploadDirectory);
  },

  filename: function (req, file, cb) {
    const extension = path.extname(file.originalname);

    const uniqueName =
      "disaster-" +
      Date.now() +
      "-" +
      Math.round(Math.random() * 1e9) +
      extension;

    cb(null, uniqueName);
  },
});

const disasterReportFileFilter = function (req, file, cb) {
  if (allowedImageTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new Error(
        "Only JPG, JPEG, PNG and WEBP image files are allowed."
      ),
      false
    );
  }
};

const disasterReportUpload = multer({
  storage: disasterReportStorage,
  fileFilter: disasterReportFileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});

/* =========================================================
   SERVE UPLOADED IMAGES
========================================================= */

app.use(
  "/uploads",
  express.static(path.join(__dirname, "uploads"))
);

/* =========================================================
   HOME
========================================================= */

app.get("/", (req, res) => {
  res.json({
    message: "Emergenix Server is running successfully",
  });
});

/* =========================================================
   AUTH REGISTER
========================================================= */

app.post("/api/auth/register", async (req, res) => {
  try {
    const {
      fullName,
      email,
      phone,
      password,
    } = req.body;

    console.log("Register request received:", {
      fullName,
      email,
      phone,
    });

    if (!fullName || !email || !phone || !password) {
      return res.status(400).json({
        message: "Please fill in all required fields.",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        message:
          "An account with this email already exists.",
      });
    }

    const hashedPassword = await bcrypt.hash(
      password,
      10
    );

    const user = await User.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      password: hashedPassword,
    });

    console.log("User created:", user.email);

    return res.status(201).json({
      message: "Account created successfully.",
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
      },
    });
  } catch (error) {
    console.error("Registration error:", error);

    return res.status(500).json({
      message:
        "Server error during registration.",
    });
  }
});

/* =========================================================
   AUTH LOGIN
========================================================= */

app.post("/api/auth/login", async (req, res) => {
  try {
    const {
      email,
      password,
    } = req.body;

    console.log(
      "Login request received:",
      email
    );

    if (!email || !password) {
      return res.status(400).json({
        message:
          "Please enter email and password.",
      });
    }

    const normalizedEmail =
      email.toLowerCase().trim();

    const user = await User.findOne({
      email: normalizedEmail,
    });

    if (!user) {
      return res.status(401).json({
        message:
          "Invalid email or password.",
      });
    }

    const passwordMatch =
      await bcrypt.compare(
        password,
        user.password
      );

    if (!passwordMatch) {
      return res.status(401).json({
        message:
          "Invalid email or password.",
      });
    }

    console.log(
      "User logged in:",
      user.email
    );

    return res.status(200).json({
      message: "Login successful.",
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
      },
    });
  } catch (error) {
    console.error(
      "Login error:",
      error
    );

    return res.status(500).json({
      message:
        "Server error during login.",
    });
  }
});

/* =========================================================
   DISASTER REPORT CREATE
   PHOTO + MAP LOCATION
========================================================= */

app.post(
  "/api/reports",
  disasterReportUpload.single("photo"),
  async (req, res) => {
    try {
      const {
        disasterType,
        location,
        severity,
        description,
        reportedBy,
        latitude,
        longitude,
      } = req.body;

      console.log(
        "===================================="
      );

      console.log(
        "Disaster report received:"
      );

      console.log({
        disasterType,
        location,
        severity,
        description,
        reportedBy,
        latitude,
        longitude,
        photo: req.file
          ? req.file.filename
          : "No photo",
      });

      console.log(
        "===================================="
      );

      /* -----------------------------------------
         REQUIRED FIELDS
      ----------------------------------------- */

      if (
        !disasterType ||
        !location ||
        !severity ||
        !description
      ) {
        if (req.file) {
          fs.unlink(
            req.file.path,
            () => {}
          );
        }

        return res.status(400).json({
          message:
            "Please fill in all required disaster report fields.",
        });
      }

      /* -----------------------------------------
         VALIDATE SEVERITY
      ----------------------------------------- */

      const allowedSeverities = [
        "Low",
        "Medium",
        "High",
        "Critical",
      ];

      if (
        !allowedSeverities.includes(
          severity
        )
      ) {
        if (req.file) {
          fs.unlink(
            req.file.path,
            () => {}
          );
        }

        return res.status(400).json({
          message:
            "Invalid severity value.",
        });
      }

      /* -----------------------------------------
         VALIDATE LATITUDE
      ----------------------------------------- */

      let validLatitude = null;

      if (
        latitude !== undefined &&
        latitude !== null &&
        latitude !== ""
      ) {
        const parsedLatitude =
          Number(latitude);

        if (
          Number.isNaN(parsedLatitude) ||
          parsedLatitude < -90 ||
          parsedLatitude > 90
        ) {
          if (req.file) {
            fs.unlink(
              req.file.path,
              () => {}
            );
          }

          return res.status(400).json({
            message:
              "Invalid latitude value.",
          });
        }

        validLatitude =
          parsedLatitude;
      }

      /* -----------------------------------------
         VALIDATE LONGITUDE
      ----------------------------------------- */

      let validLongitude = null;

      if (
        longitude !== undefined &&
        longitude !== null &&
        longitude !== ""
      ) {
        const parsedLongitude =
          Number(longitude);

        if (
          Number.isNaN(parsedLongitude) ||
          parsedLongitude < -180 ||
          parsedLongitude > 180
        ) {
          if (req.file) {
            fs.unlink(
              req.file.path,
              () => {}
            );
          }

          return res.status(400).json({
            message:
              "Invalid longitude value.",
          });
        }

        validLongitude =
          parsedLongitude;
      }

      /* -----------------------------------------
         VALIDATE REPORTING USER
      ----------------------------------------- */

      let validReportedBy = null;

      if (
        reportedBy &&
        reportedBy !== "null" &&
        reportedBy !== "undefined"
      ) {
        const reportedByValue =
          String(reportedBy).trim();

        /*
          Do NOT call User.findById()
          until we know the value is
          a valid MongoDB ObjectId.
        */

        if (
          mongoose.Types.ObjectId.isValid(
            reportedByValue
          )
        ) {
          const userExists =
            await User.findById(
              reportedByValue
            );

          if (!userExists) {
            if (req.file) {
              fs.unlink(
                req.file.path,
                () => {}
              );
            }

            return res.status(400).json({
              message:
                "Reporting user was not found.",
            });
          }

          validReportedBy =
            userExists._id;
        } else {
          /*
            If the frontend sends an email
            instead of an ObjectId, try
            finding the user by email.
          */

          const userByEmail =
            await User.findOne({
              email:
                reportedByValue.toLowerCase(),
            });

          if (userByEmail) {
            validReportedBy =
              userByEmail._id;
          } else {
            /*
              If no matching user exists,
              save the report without reporter.
            */

            console.log(
              "No matching reporting user found."
            );

            console.log(
              "Saving report without reporter."
            );

            validReportedBy = null;
          }
        }
      }

      /* -----------------------------------------
         SAVE PHOTO PATH
      ----------------------------------------- */

      let photoPath = "";

      if (req.file) {
        photoPath =
          `/uploads/disaster-reports/${req.file.filename}`;

        console.log(
          "Disaster photo saved:",
          photoPath
        );
      }

      /* -----------------------------------------
         CREATE DISASTER REPORT
      ----------------------------------------- */

      const report =
        await DisasterReport.create({
          disasterType:
            disasterType.trim(),

          location:
            location.trim(),

          latitude:
            validLatitude,

          longitude:
            validLongitude,

          severity,

          description:
            description.trim(),

          photoName:
            photoPath,

          reportedBy:
            validReportedBy,
        });

      console.log(
        "Disaster report created successfully:",
        report._id
      );

      /* -----------------------------------------
         POPULATE REPORTER
      ----------------------------------------- */

      const populatedReport =
        await DisasterReport.findById(
          report._id
        ).populate(
          "reportedBy",
          "fullName email phone"
        );

      /* -----------------------------------------
         SUCCESS
      ----------------------------------------- */

      return res.status(201).json({
        message:
          "Disaster report submitted successfully.",

        report:
          populatedReport,
      });
    } catch (error) {
      console.error(
        "===================================="
      );

      console.error(
        "DISASTER REPORT ERROR:"
      );

      console.error(error);

      console.error(
        "===================================="
      );

      /* -----------------------------------------
         DELETE PHOTO IF DATABASE SAVE FAILS
      ----------------------------------------- */

      if (req.file) {
        fs.unlink(
          req.file.path,
          () => {}
        );
      }

      /* -----------------------------------------
         MONGOOSE VALIDATION ERROR
      ----------------------------------------- */

      if (
        error.name ===
        "ValidationError"
      ) {
        return res.status(400).json({
          message:
            "Invalid disaster report data.",

          error:
            error.message,
        });
      }

      /* -----------------------------------------
         MONGOOSE CAST ERROR
      ----------------------------------------- */

      if (
        error.name ===
        "CastError"
      ) {
        return res.status(400).json({
          message:
            "Invalid user or report data was provided.",

          error:
            error.message,
        });
      }

      /* -----------------------------------------
         GENERAL ERROR
      ----------------------------------------- */

      return res.status(500).json({
        message:
          "Server error while submitting report.",

        error:
          error.message,
      });
    }
  }
);

/* =========================================================
   DISASTER REPORT GET
========================================================= */

app.get(
  "/api/reports",
  async (req, res) => {
    try {
      const reports =
        await DisasterReport.find()
          .sort({
            createdAt: -1,
          })
          .populate(
            "reportedBy",
            "fullName email phone"
          );

      console.log(
        "Disaster reports fetched:",
        reports.length
      );

      return res.status(200).json({
        reports,
      });
    } catch (error) {
      console.error(
        "Get reports error:",
        error
      );

      return res.status(500).json({
        message:
          "Unable to fetch disaster reports.",

        error:
          error.message,
      });
    }
  }
);

/* =========================================================
   DISASTER REPORT DELETE
   ONLY REPORT OWNER CAN DELETE
========================================================= */

app.delete(
  "/api/reports/:id",
  async (req, res) => {
    try {
      const { userId } = req.body;

      const report =
        await DisasterReport.findById(
          req.params.id
        );

      if (!report) {
        return res.status(404).json({
          message:
            "Disaster report not found.",
        });
      }

      if (!userId) {
        return res.status(401).json({
          message:
            "User identification is required.",
        });
      }

      /*
        Only the person who created
        this report can delete it.
      */

      if (
        !report.reportedBy ||
        report.reportedBy.toString() !==
          userId.toString()
      ) {
        return res.status(403).json({
          message:
            "Only the person who created this report can remove it.",
        });
      }

      /* -----------------------------------------
         DELETE DISASTER PHOTO
      ----------------------------------------- */

      if (report.photoName) {
        const relativePhotoPath =
          report.photoName.replace(
            /^[/\\]?uploads[/\\]?/,
            ""
          );

        const photoPath =
          path.join(
            __dirname,
            "uploads",
            relativePhotoPath
          );

        if (fs.existsSync(photoPath)) {
          fs.unlink(
            photoPath,
            (error) => {
              if (error) {
                console.error(
                  "Unable to delete disaster image:",
                  error.message
                );
              }
            }
          );
        }
      }

      /* -----------------------------------------
         DELETE REPORT FROM DATABASE
      ----------------------------------------- */

      await DisasterReport.findByIdAndDelete(
        req.params.id
      );

      console.log(
        "Disaster report removed:",
        req.params.id
      );

      return res.status(200).json({
        message:
          "Disaster report removed successfully.",
      });
    } catch (error) {
      console.error(
        "Delete disaster report error:",
        error
      );

      return res.status(500).json({
        message:
          "Unable to remove disaster report.",
      });
    }
  }
);

/* =========================================================
   SHELTERS GET
========================================================= */

app.get(
  "/api/shelters",
  async (req, res) => {
    try {
      const shelters =
        await Shelter.find()
          .sort({
            createdAt: -1,
          });

      console.log(
        "Shelters fetched:",
        shelters.length
      );

      return res.status(200).json({
        shelters,
      });
    } catch (error) {
      console.error(
        "Get shelters error:",
        error
      );

      return res.status(500).json({
        message:
          "Unable to fetch shelters.",
      });
    }
  }
);

/* =========================================================
   SHELTERS CREATE
========================================================= */

app.post(
  "/api/shelters",
  async (req, res) => {
    try {
      const {
        name,
        location,
        distance,
        capacity,
        available,
        facilities,
        status,
        type,
      } = req.body;

      console.log(
        "Create shelter request:",
        {
          name,
          location,
          capacity,
          available,
        }
      );

      if (
        !name ||
        !location ||
        capacity === undefined ||
        available === undefined
      ) {
        return res.status(400).json({
          message:
            "Please provide name, location, capacity and available spaces.",
        });
      }

      if (
        Number(available) >
        Number(capacity)
      ) {
        return res.status(400).json({
          message:
            "Available spaces cannot be greater than total capacity.",
        });
      }

      const shelter =
        await Shelter.create({
          name:
            name.trim(),

          location:
            location.trim(),

          distance:
            distance || "",

          capacity:
            Number(capacity),

          available:
            Number(available),

          facilities:
            Array.isArray(facilities)
              ? facilities
              : [],

          status:
            status || "Open",

          type:
            type ||
            "Emergency Shelter",
        });

      console.log(
        "Shelter created:",
        shelter.name
      );

      return res.status(201).json({
        message:
          "Shelter created successfully.",

        shelter,
      });
    } catch (error) {
      console.error(
        "Create shelter error:",
        error
      );

      return res.status(500).json({
        message:
          "Unable to create shelter.",
      });
    }
  }
);

/* =========================================================
   MISSING PERSON CREATE WITH PHOTO
========================================================= */

app.post(
  "/api/missing-persons",
  missingPersonUpload.single("photo"),
  async (req, res) => {
    try {
      const {
        name,
        age,
        gender,
        lastSeen,
        date,
        status,
        description,
        reportedBy,
      } = req.body;

      console.log(
        "Missing person report received:",
        {
          name,
          age,
          gender,
          lastSeen,
          reportedBy,
        }
      );

      if (
        !name ||
        age === undefined ||
        !gender ||
        !lastSeen ||
        !date ||
        !description
      ) {
        if (req.file) {
          fs.unlink(
            req.file.path,
            () => {}
          );
        }

        return res.status(400).json({
          message:
            "Please fill in all required missing person details.",
        });
      }

      if (
        Number(age) < 0 ||
        Number(age) > 120
      ) {
        if (req.file) {
          fs.unlink(
            req.file.path,
            () => {}
          );
        }

        return res.status(400).json({
          message:
            "Age must be between 0 and 120.",
        });
      }

      if (!req.file) {
        return res.status(400).json({
          message:
            "Please upload a photo of the missing person.",
        });
      }

      let validReportedBy = null;

      if (
        reportedBy &&
        reportedBy !== "null" &&
        reportedBy !== "undefined"
      ) {
        const reportedByValue =
          String(reportedBy).trim();

        if (
          mongoose.Types.ObjectId.isValid(
            reportedByValue
          )
        ) {
          const userExists =
            await User.findById(
              reportedByValue
            );

          if (!userExists) {
            fs.unlink(
              req.file.path,
              () => {}
            );

            return res.status(400).json({
              message:
                "Invalid reporting user.",
            });
          }

          validReportedBy =
            userExists._id;
        } else {
          const userByEmail =
            await User.findOne({
              email:
                reportedByValue.toLowerCase(),
            });

          if (userByEmail) {
            validReportedBy =
              userByEmail._id;
          }
        }
      }

      const photoPath =
        `/uploads/missing-persons/${req.file.filename}`;

      const missingPerson =
        await MissingPerson.create({
          name:
            name.trim(),

          age:
            Number(age),

          gender,

          lastSeen:
            lastSeen.trim(),

          date,

          status:
            status || "Searching",

          description:
            description.trim(),

          photo:
            photoPath,

          reportedBy:
            validReportedBy,
        });

      console.log(
        "Missing person created:",
        missingPerson._id
      );

      const populatedPerson =
        await MissingPerson.findById(
          missingPerson._id
        ).populate(
          "reportedBy",
          "fullName email phone"
        );

      return res.status(201).json({
        message:
          "Missing person report submitted successfully.",

        person:
          populatedPerson,
      });
    } catch (error) {
      console.error(
        "Create missing person error:",
        error
      );

      if (req.file) {
        fs.unlink(
          req.file.path,
          () => {}
        );
      }

      return res.status(500).json({
        message:
          "Unable to submit missing person report.",

        error:
          error.message,
      });
    }
  }
);

/* =========================================================
   MISSING PERSON GET
========================================================= */

app.get(
  "/api/missing-persons",
  async (req, res) => {
    try {
      const people =
        await MissingPerson.find()
          .sort({
            createdAt: -1,
          })
          .populate(
            "reportedBy",
            "fullName email phone"
          );

      console.log(
        "Missing persons fetched:",
        people.length
      );

      return res.status(200).json({
        people,
      });
    } catch (error) {
      console.error(
        "Get missing persons error:",
        error
      );

      return res.status(500).json({
        message:
          "Unable to fetch missing person records.",
      });
    }
  }
);

/* =========================================================
   MARK MISSING PERSON AS FOUND
========================================================= */

app.put(
  "/api/missing-persons/:id/found",
  async (req, res) => {
    try {
      const {
        userId,
      } = req.body;

      const person =
        await MissingPerson.findById(
          req.params.id
        );

      if (!person) {
        return res.status(404).json({
          message:
            "Missing person report not found.",
        });
      }

      if (!userId) {
        return res.status(401).json({
          message:
            "User identification is required.",
        });
      }

      if (
        !person.reportedBy ||
        person.reportedBy.toString() !==
          userId.toString()
      ) {
        return res.status(403).json({
          message:
            "Only the person who created this report can mark it as found.",
        });
      }

      if (
        person.status === "Found"
      ) {
        return res.status(400).json({
          message:
            "This person is already marked as found.",
        });
      }

      person.status = "Found";

      await person.save();

      const updatedPerson =
        await MissingPerson.findById(
          person._id
        ).populate(
          "reportedBy",
          "fullName email phone"
        );

      console.log(
        "Missing person marked as found:",
        person._id
      );

      return res.status(200).json({
        message:
          "Missing person marked as found successfully.",

        person:
          updatedPerson,
      });
    } catch (error) {
      console.error(
        "Mark found error:",
        error
      );

      return res.status(500).json({
        message:
          "Unable to mark person as found.",
      });
    }
  }
);

/* =========================================================
   DELETE MISSING PERSON REPORT
========================================================= */

app.delete(
  "/api/missing-persons/:id",
  async (req, res) => {
    try {
      const {
        userId,
      } = req.body;

      const person =
        await MissingPerson.findById(
          req.params.id
        );

      if (!person) {
        return res.status(404).json({
          message:
            "Missing person report not found.",
        });
      }

      if (!userId) {
        return res.status(401).json({
          message:
            "User identification is required.",
        });
      }

      if (
        !person.reportedBy ||
        person.reportedBy.toString() !==
          userId.toString()
      ) {
        return res.status(403).json({
          message:
            "Only the person who created this report can remove it.",
        });
      }

      /* Delete uploaded photo */

      if (person.photo) {
        const relativePhotoPath =
          person.photo.replace(
            /^[/\\]?uploads[/\\]?/,
            ""
          );

        const photoPath =
          path.join(
            __dirname,
            "uploads",
            relativePhotoPath
          );

        if (
          fs.existsSync(photoPath)
        ) {
          fs.unlink(
            photoPath,
            (error) => {
              if (error) {
                console.error(
                  "Unable to delete image:",
                  error.message
                );
              }
            }
          );
        }
      }

      await MissingPerson.findByIdAndDelete(
        req.params.id
      );

      console.log(
        "Missing person report removed:",
        req.params.id
      );

      return res.status(200).json({
        message:
          "Missing person report removed successfully.",
      });
    } catch (error) {
      console.error(
        "Delete missing person error:",
        error
      );

      return res.status(500).json({
        message:
          "Unable to remove missing person report.",
      });
    }
  }
);

/* =========================================================
   EMERGENCY ALERTS CREATE
========================================================= */

app.post(
  "/api/alerts",
  async (req, res) => {
    try {
      const {
        title,
        message,
        type,
        severity,
        location,
        status,
        expiresAt,
      } = req.body;

      console.log(
        "Emergency alert received:",
        {
          title,
          type,
          severity,
          location,
        }
      );

      if (
        !title ||
        !message ||
        !location
      ) {
        return res.status(400).json({
          message:
            "Please provide title, message and location.",
        });
      }

      const alert =
        await EmergencyAlert.create({
          title:
            title.trim(),

          message:
            message.trim(),

          type:
            type || "Other",

          severity:
            severity || "Medium",

          location:
            location.trim(),

          status:
            status || "Active",

          expiresAt:
            expiresAt || null,
        });

      console.log(
        "Emergency alert created:",
        alert._id
      );

      return res.status(201).json({
        message:
          "Emergency alert created successfully.",

        alert,
      });
    } catch (error) {
      console.error(
        "Create emergency alert error:",
        error
      );

      return res.status(500).json({
        message:
          "Unable to create emergency alert.",
      });
    }
  }
);

/* =========================================================
   EMERGENCY ALERTS GET ALL
========================================================= */

app.get(
  "/api/alerts",
  async (req, res) => {
    try {
      const alerts =
        await EmergencyAlert.find()
          .sort({
            createdAt: -1,
          });

      console.log(
        "Emergency alerts fetched:",
        alerts.length
      );

      return res.status(200).json({
        alerts,
      });
    } catch (error) {
      console.error(
        "Get emergency alerts error:",
        error
      );

      return res.status(500).json({
        message:
          "Unable to fetch emergency alerts.",
      });
    }
  }
);

/* =========================================================
   EMERGENCY ALERTS ACTIVE
========================================================= */

app.get(
  "/api/alerts/active",
  async (req, res) => {
    try {
      const alerts =
        await EmergencyAlert.find({
          status: "Active",
        }).sort({
          createdAt: -1,
        });

      return res.status(200).json({
        alerts,
      });
    } catch (error) {
      console.error(
        "Get active alerts error:",
        error
      );

      return res.status(500).json({
        message:
          "Unable to fetch active emergency alerts.",
      });
    }
  }
);

/* =========================================================
   EMERGENCY ALERT UPDATE
========================================================= */

app.put(
  "/api/alerts/:id/status",
  async (req, res) => {
    try {
      const {
        status,
      } = req.body;

      if (
        !["Active", "Resolved"].includes(
          status
        )
      ) {
        return res.status(400).json({
          message:
            "Status must be Active or Resolved.",
        });
      }

      const alert =
        await EmergencyAlert.findByIdAndUpdate(
          req.params.id,
          {
            status,
          },
          {
            new: true,
            runValidators: true,
          }
        );

      if (!alert) {
        return res.status(404).json({
          message:
            "Alert not found.",
        });
      }

      return res.status(200).json({
        message:
          "Alert status updated successfully.",

        alert,
      });
    } catch (error) {
      console.error(
        "Update alert status error:",
        error
      );

      return res.status(500).json({
        message:
          "Unable to update alert status.",
      });
    }
  }
);

/* =========================================================
   EMERGENCY SERVICES GET
========================================================= */

app.get(
  "/api/emergency-services",
  async (req, res) => {
    try {
      const services =
        await EmergencyService.find()
          .sort({
            createdAt: -1,
          });

      console.log(
        "Emergency services fetched:",
        services.length
      );

      return res.status(200).json({
        services,
      });
    } catch (error) {
      console.error(
        "Get emergency services error:",
        error
      );

      return res.status(500).json({
        message:
          "Unable to fetch emergency services.",
      });
    }
  }
);

/* =========================================================
   EMERGENCY SERVICES CREATE
========================================================= */

app.post(
  "/api/emergency-services",
  async (req, res) => {
    try {
      const {
        name,
        type,
        phone,
        location,
        status,
        description,
      } = req.body;

      console.log(
        "Emergency service received:",
        {
          name,
          type,
          phone,
          location,
        }
      );

      if (
        !name ||
        !type ||
        !phone ||
        !location
      ) {
        return res.status(400).json({
          message:
            "Please provide name, type, phone and location.",
        });
      }

      const service =
        await EmergencyService.create({
          name:
            name.trim(),

          type:
            type.trim(),

          phone:
            phone.trim(),

          location:
            location.trim(),

          status:
            status || "Available",

          description:
            description || "",
        });

      console.log(
        "Emergency service created:",
        service._id
      );

      return res.status(201).json({
        message:
          "Emergency service created successfully.",

        service,
      });
    } catch (error) {
      console.error(
        "Create emergency service error:",
        error
      );

      return res.status(500).json({
        message:
          "Unable to create emergency service.",
      });
    }
  }
);

/* =========================================================
   DASHBOARD STATS
========================================================= */

app.get(
  "/api/dashboard/stats",
  async (req, res) => {
    try {
      const today =
        new Date();

      today.setHours(
        0,
        0,
        0,
        0
      );

      const tomorrow =
        new Date(today);

      tomorrow.setDate(
        tomorrow.getDate() + 1
      );

      const [
        totalShelters,
        availableShelters,
        reportsToday,
        searchingMissingPersons,
        foundPersons,
        activeAlerts,
      ] = await Promise.all([
        Shelter.countDocuments(),

        Shelter.countDocuments({
          available: {
            $gt: 0,
          },

          status: {
            $ne: "Closed",
          },
        }),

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

        EmergencyAlert.countDocuments({
          status: "Active",
        }),
      ]);

      console.log(
        "Dashboard statistics:",
        {
          totalShelters,
          availableShelters,
          reportsToday,
          searchingMissingPersons,
          foundPersons,
          activeAlerts,
        }
      );

      return res.status(200).json({
        stats: {
          activeAlerts,

          safeShelters:
            availableShelters,

          totalShelters,

          responders: 28,

          reportsToday,

          missingPersons:
            searchingMissingPersons,

          foundPersons,
        },
      });
    } catch (error) {
      console.error(
        "Dashboard stats error:",
        error
      );

      return res.status(500).json({
        message:
          "Unable to fetch dashboard statistics.",
      });
    }
  }
);

/* =========================================================
   MULTER ERROR HANDLER
========================================================= */

app.use(
  (
    error,
    req,
    res,
    next
  ) => {
    if (
      error instanceof
      multer.MulterError
    ) {
      if (
        error.code ===
        "LIMIT_FILE_SIZE"
      ) {
        return res.status(400).json({
          message:
            "Image size must be less than 5 MB.",
        });
      }

      return res.status(400).json({
        message:
          "Image upload failed.",
      });
    }

    if (
      error &&
      error.message &&
      error.message.includes(
        "Only JPG"
      )
    ) {
      return res.status(400).json({
        message:
          error.message,
      });
    }

    next(error);
  }
);

/* =========================================================
   GENERAL ERROR HANDLER
========================================================= */

app.use(
  (
    error,
    req,
    res,
    next
  ) => {
    console.error(
      "Unhandled server error:",
      error
    );

    return res.status(500).json({
      message:
        "Internal server error.",

      error:
        error.message,
    });
  }
);

/* =========================================================
   MONGODB CONNECTION
========================================================= */

mongoose
  .connect(
    process.env.MONGO_URI
  )
  .then(() => {
    console.log(
      "MongoDB connected successfully"
    );

    const PORT =
      process.env.PORT || 5000;

    app.listen(
      PORT,
      () => {
        console.log(
          `Emergenix server running on http://localhost:${PORT}`
        );
      }
    );
  })
  .catch((error) => {
    console.error(
      "MongoDB connection failed:"
    );

    console.error(
      error.message
    );
  });