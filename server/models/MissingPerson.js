const mongoose = require("mongoose");

const missingPersonSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    age: {
      type: Number,
      required: true,
      min: 0,
      max: 120,
    },

    gender: {
      type: String,
      required: true,
      enum: ["Male", "Female", "Other"],
    },

    lastSeen: {
      type: String,
      required: true,
      trim: true,
    },

    date: {
      type: String,
      required: true,
    },

    status: {
      type: String,
      enum: ["Searching", "Found"],
      default: "Searching",
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    // Uploaded missing person's photo
    photo: {
      type: String,
      default: "",
    },

    // User who created the report
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model(
  "MissingPerson",
  missingPersonSchema
);