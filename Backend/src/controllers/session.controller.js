const Session = require("../models/session.model");
const User = require("../models/user.model");

exports.requestSession = async (req, res) => {
  try {
    const { teacherId, skill, scheduledAt } = req.body;

    const learner = req.user;

    if (!teacherId || !skill) {
      return res.status(400).json({ message: "Missing fields" });
    }

    // ❌ prevent self-request
    if (teacherId === learner._id.toString()) {
      return res.status(400).json({ message: "Cannot request yourself" });
    }

    const existing = await Session.findOne({
      teacher: teacherId,
      learner: learner._id,
      status: { $in: ["pending", "accepted"] }
    });

    if (existing) {
      return res.status(400).json({ message: "You already have an ongoing request with this teacher" });
    }

    const session = await Session.create({
      teacher: teacherId,
      learner: learner._id,
      skill,
      scheduledAt
    });

    res.status(201).json({
      message: "Session requested",
      session
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
exports.acceptSession = async (req, res) => {
  try {
    const session = await Session.findById(req.params.id);

    if (!session) {
      return res.status(404).json({ message: "Session not found" });
    }

    if (session.teacher.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    // 🔥 set meeting link using Jitsi Meet (no auth required)
    session.meetingLink = `https://meet.jit.si/skillswap-${session._id}`;
    session.status = "accepted";
    session.acceptedAt = new Date();

    await session.save();

    res.json({
      message: "Session accepted",
      session
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
exports.rejectSession = async (req, res) => {
  try {
    const session = await Session.findById(req.params.id);

    if (!session) {
      return res.status(404).json({ message: "Session not found" });
    }

    if (session.teacher.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    session.status = "rejected";

    await session.save();

    res.json({ message: "Session rejected", session });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.joinSession = async (req, res) => {
  try {
    const session = await Session.findById(req.params.id);

    if (!session) {
      return res.status(404).json({ message: "Session not found" });
    }

    if (
      session.teacher.toString() !== req.user._id.toString() &&
      session.learner.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: "Not authorized" });
    }

    if (session.status !== "accepted") {
      return res.status(400).json({ message: "Session is not active" });
    }

    session.joinedAt = session.joinedAt || new Date();
    await session.save();

    res.json({ message: "Session joined", session });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
// helper: time ago
function getTimeAgo(date) {
  const diff = Math.floor((Date.now() - new Date(date)) / (1000 * 60));

  if (diff < 60) return `${diff} mins ago`;
  if (diff < 1440) return `${Math.floor(diff / 60)} hours ago`;

  return `${Math.floor(diff / 1440)} days ago`;
}

async function completeAcceptedSession(session) {
  if (!session) return;
  if (session.status !== "accepted") return;

  const teacher = await User.findById(session.teacher);
  const learner = await User.findById(session.learner);

  if (!teacher || !learner) return;

  if (learner.credits < session.creditsUsed) {
    // if not enough credits, skip auto completion
    return;
  }

  learner.credits -= session.creditsUsed;
  teacher.credits += session.creditsUsed;
  teacher.sessionsCompleted += 1;
  learner.sessionsCompleted += 1;

  session.status = "completed";

  await Promise.all([learner.save(), teacher.save(), session.save()]);
}

async function autoCompleteOldSessions(userId) {
  const cutoff = new Date(Date.now() - 60 * 60 * 1000);
  const sessions = await Session.find({
    status: "accepted",
    joinedAt: { $lte: cutoff },
    $or: [{ teacher: userId }, { learner: userId }]
  });

  for (const session of sessions) {
    await completeAcceptedSession(session);
  }
}

exports.getRequests = async (req, res) => {
  try {
    // 🔵 Incoming (you are teacher)
    const incomingSessions = await Session.find({
      teacher: req.user._id,
      status: "pending"
    }).populate("learner", "username");

    // 🟣 Sent (you are learner)
    const sentSessions = await Session.find({
      learner: req.user._id,
      status: "pending"
    }).populate("teacher", "username");

    // 🎯 Format Incoming
    const incoming = incomingSessions.map(session => ({
      _id: session._id,
      name: session.learner.username,
      skill: session.skill,
      message: `Wants to learn ${session.skill}`,
      time: getTimeAgo(session.createdAt),
      credits: `+${session.creditsUsed || 1}`,
      avatar: "👩‍💻"
    }));

    // 🎯 Format Sent
    const sent = sentSessions.map(session => ({
      _id: session._id,
      name: session.teacher.username,
      skill: session.skill,
      message: `Request sent for ${session.skill}`,
      time: getTimeAgo(session.createdAt),
      status: "Waiting for response..."
    }));

    res.json({
      incoming,
      sent
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
exports.getActiveSessions = async (req, res) => {
  try {
    await autoCompleteOldSessions(req.user._id);

    const sessions = await Session.find({
      $or: [
        { teacher: req.user._id },
        { learner: req.user._id }
      ],
      status: "accepted"
    })
    .populate("teacher", "username")
    .populate("learner", "username");

    const formatted = sessions.map(s => ({
      id: s._id,

      name: s.teacher._id.toString() === req.user._id.toString()
        ? s.learner.username
        : s.teacher.username,

      role: s.teacher._id.toString() === req.user._id.toString()
        ? "Teaching"
        : "Learning",

      skill: s.skill,
      time: s.scheduledAt || "Not scheduled",
      duration: "60 min",

      meetingLink: s.meetingLink
    }));

    res.json(formatted);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
exports.getCompletedSessions = async (req, res) => {
  try {
    await autoCompleteOldSessions(req.user._id);

    const sessions = await Session.find({
      $or: [
        { teacher: req.user._id },
        { learner: req.user._id }
      ],
      status: "completed"
    })
    .populate("teacher", "username")
    .populate("learner", "username");

    const formatted = sessions.map(s => ({
      id: s._id,

      name: s.teacher._id.toString() === req.user._id.toString()
        ? s.learner.username
        : s.teacher.username,

      role: s.teacher._id.toString() === req.user._id.toString()
        ? "Teaching"
        : "Learning",

      skill: s.skill,
      time: s.scheduledAt || "Not scheduled",
      duration: "60 min",

      meetingLink: s.meetingLink
    }));

    res.json(formatted);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.completeSession = async (req, res) => {
  try {
    const session = await Session.findById(req.params.id);

    if (!session) {
      return res.status(404).json({ message: "Session not found" });
    }

    // ❌ only involved users can complete
    if (
      session.teacher.toString() !== req.user._id.toString() &&
      session.learner.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: "Not authorized" });
    }

    // ❌ already completed
    if (session.status === "completed") {
      return res.status(400).json({ message: "Session already completed" });
    }

    // ❌ must be accepted first
    if (session.status !== "accepted") {
      return res.status(400).json({ message: "Session not active" });
    }

    const teacher = await User.findById(session.teacher);
    const learner = await User.findById(session.learner);

    // ❌ check credits
    if (learner.credits < session.creditsUsed) {
      return res.status(400).json({
        message: "Learner does not have enough credits"
      });
    }

    // 💰 transfer credits
    learner.credits -= session.creditsUsed;
    teacher.credits += session.creditsUsed;

    // 📊 update stats
    teacher.sessionsCompleted += 1;
    learner.sessionsCompleted += 1;

    // ✅ mark completed
    session.status = "completed";

    await learner.save();
    await teacher.save();
    await session.save();

    res.json({
      message: "Session completed successfully",
      session
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};