const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    trim: true
  },

  email: {
    type: String,
    required: true,
    unique: true
  },

  password: {
    type: String,
    required: true
  },

  avatar: {
    type: String,
    default: ""
  },

  bio: {
    type: String,
    default: ""
  },

  skillsTeach: {
  type: [String],
  default: [],
  validate: v => v.length <= 10
},

  skillsLearn: {
    type: [String],
    default: []
  },

  credits: {
    type: Number,
    default: 5
  },


  rating: {
    type: Number,
    default: 0
  },

  totalReviews: {
    type: Number,
    default: 0
  },


  sessionsCompleted: {
    type: Number,
    default: 0
  }

}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);