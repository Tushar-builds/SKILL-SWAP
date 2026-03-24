const Review = require("../models/review.model");
const Session = require("../models/session.model");
const User = require("../models/user.model");

exports.addReview = async (req, res) => {
  try {
    const { sessionId, rating, feedback } = req.body;

    const session = await Session.findById(sessionId);

    if (!session) {
      return res.status(404).json({ message: "Session not found" });
    }

    // ✅ only allow after completion
    if (session.status !== "completed") {
      return res.status(400).json({ message: "Session not completed yet" });
    }

    // ❌ prevent duplicate review
    const existing = await Review.findOne({
      session: sessionId,
      reviewer: req.user._id
    });

    if (existing) {
      return res.status(400).json({ message: "Already reviewed" });
    }

    // 🎯 who is being reviewed?
    let reviewee;

    if (session.teacher.toString() === req.user._id.toString()) {
      reviewee = session.learner;
    } else {
      reviewee = session.teacher;
    }

    const review = await Review.create({
      reviewer: req.user._id,
      reviewee,
      session: sessionId,
      rating,
      feedback
    });

    // ⭐ update rating
    const user = await User.findById(reviewee);

    const total = user.totalReviews + 1;

    user.rating =
      ((user.rating * user.totalReviews) + rating) / total;

    user.totalReviews = total;

    await user.save();

    res.status(201).json({
      message: "Review added",
      review
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getUserReviews = async (req, res) => {
  try {
    const reviews = await Review.find({
      reviewee: req.params.userId
    })
    .populate("reviewer", "username")
    .sort({ createdAt: -1 });

    const formatted = reviews.map(r => ({
      name: r.reviewer.username,
      rating: r.rating,
      feedback: r.feedback,
      time: r.createdAt
    }));

    res.json(formatted);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};