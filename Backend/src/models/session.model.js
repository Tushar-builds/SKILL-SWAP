const mongoose = require("mongoose");

const sessionSchema = new mongoose.Schema({
  teacher: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  learner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  skill: {
    type: String,
    required: true,
    trim: true
  },

  // 🟣 message (for request UI)
  message: {
    type: String,
    default: ""
  },

  // 🔄 session status
  status: {
    type: String,
    enum: ["pending", "accepted", "rejected", "completed"],
    default: "pending"
  },

  // 📅 schedule time
  scheduledAt: {
    type: Date,
    default: null
  },

  // 🔗 meeting link
  meetingLink: {
    type: String,
    default: ""
  },

  // 💰 credits system
  creditsUsed: {
    type: Number,
    default: 1
  },

  acceptedAt: {
    type: Date,
    default: null
  },

  joinedAt: {
    type: Date,
    default: null
  }

}, {
  timestamps: true
});

module.exports = mongoose.model("Session", sessionSchema);