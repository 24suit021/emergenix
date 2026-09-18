const mongoose = require("mongoose");

const emergencyServiceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    type: {
      type: String,
      enum: [
        "Police",
        "Fire & Rescue",
        "Ambulance",
        "Hospital",
        "Disaster Response",
        "Emergency Helpline",
      ],
      required: true,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
    },

    location: {
      type: String,
      required: true,
      trim: true,
    },

    status: {
      type: String,
      enum: ["Available", "Busy", "Unavailable"],
      default: "Available",
    },

    description: {
      type: String,
      trim: true,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model(
  "EmergencyService",
  emergencyServiceSchema
);