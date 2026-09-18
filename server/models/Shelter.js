const mongoose = require("mongoose");

const shelterSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    location: {
      type: String,
      required: true,
      trim: true,
    },

    distance: {
      type: String,
      default: "",
    },

    capacity: {
      type: Number,
      required: true,
      min: 0,
    },

    available: {
      type: Number,
      required: true,
      min: 0,
    },

    facilities: {
      type: [String],
      default: [],
    },

    status: {
      type: String,
      enum: ["Open", "Limited", "Closed"],
      default: "Open",
    },

    type: {
      type: String,
      default: "Emergency Shelter",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Shelter", shelterSchema);