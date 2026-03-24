// controllers/userController.js

const User = require("../models/user.model");

// 👤 Get logged-in user
exports.getMyProfile = async (req, res) => {
  try {
    const user = await User.findOne({ _id: req.user._id })

    res.json(user);
  } catch (error) {
    res.status(500).json({ msg: error.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        msg: "User not authenticated"
      });
    }

    const updates = req.body;

    // ❌ restrict sensitive fields
    const restrictedFields = [
      "credits",
      "rating",
      "totalReviews",
      "sessionsCompleted",
      "password",
      "email"
    ];

    restrictedFields.forEach(field => delete updates[field]);

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updates,
      {
        new: true,
        runValidators: true
      }
    ).select("-password"); // 🔥 hide password

    res.status(200).json(user);

  } catch (error) {
    res.status(500).json({ msg: error.message });
  }
};


// 🔍 Search users by name or skill


// 🔥 Match calculation
function calculateMatch(currentUser, otherUser) {
  const want = currentUser.skillsLearn || [];
  const teach = otherUser.skillsTeach || [];

  const common = want.filter(skill => teach.includes(skill));

  if (want.length === 0) return 0;

  return Math.round((common.length / want.length) * 100);
}

// 🚀 FINAL CONTROLLER
exports.exploreUsers = async (req, res) => {
  try {
    const { q, sort } = req.query;

    const currentUser = await User.findById(req.user._id);

    // 🔍 Build search query
    let query = {
      _id: { $ne: req.user._id } // exclude self
    };

    if (q) {
      query.$or = [
        { username: { $regex: q, $options: "i" } },
        { skillsTeach: { $regex: q, $options: "i" } }
      ];
    }

    let users = await User.find(query).select("-password");

    // 🧠 format + match
    let result = users.map(user => {
      const match = calculateMatch(currentUser, user);

      return {
        id: user._id,
        name: user.username,
        skills: user.skillsTeach,
        rating: user.rating,
        reviews: user.totalReviews,
        match,
        skillsTeach: user.skillsTeach,
        skillsLearn: user.skillsLearn
      };
    });

    // AI scoring via Groq (optional)
    const groqKey = process.env.GROQ_API_KEY || process.env.GROQ_KEY;
    if (groqKey && result.length > 0) {
      try {
        const prompt = `Score each teacher for this learner in range 0-100.
Learner skills to learn: ${currentUser.skillsLearn.join(", ") || "none"}.

Teachers: ${result
          .map((u, i) => `${i + 1}. ${u.name}: ${u.skills.join(", ") || "none"}`)
          .join("\n")}

Return a JSON array: [{"id":"...","aiMatch":NUMBER}, ...].`;      

        const aiResponse = await fetch("https://api.groq.ai/v1/complete", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${groqKey}`
          },
          body: JSON.stringify({
            model: "gpt-4o-mini",
            prompt,
            max_tokens: 120,
            temperature: 0.0
          })
        });

        const aiJson = await aiResponse.json();
        const text = (aiJson?.choices?.[0]?.text || aiJson?.output || "").trim();
        let parsed = [];
        try {
          parsed = JSON.parse(text);
        } catch (parseError) {
          // sometimes the model returns plain text; try to extract JSON substring
          const jsonMatch = text.match(/\{.*\}/s) || text.match(/\[.*\]/s);
          if (jsonMatch) parsed = JSON.parse(jsonMatch[0]);
        }

        if (Array.isArray(parsed)) {
          const mapById = new Map(parsed.map(i => [i.id, i.aiMatch]));
          result = result.map(u => ({
            ...u,
            aiMatch: mapById.has(u.id) ? Number(mapById.get(u.id)) : u.match
          }));
        } else {
          result = result.map(u => ({ ...u, aiMatch: u.match }));
        }
      } catch (aiError) {
        console.error("Groq AI matching error:", aiError);
        result = result.map(u => ({ ...u, aiMatch: u.match }));
      }
    } else {
      result = result.map(u => ({ ...u, aiMatch: u.match }));
    }

    // 🔄 Sorting
    if (sort === "match") {
      result.sort((a, b) => b.aiMatch - a.aiMatch);
    }

    if (sort === "rating") {
      result.sort((a, b) => b.rating - a.rating);
    }

    if (sort === "reviews") {
      result.sort((a, b) => b.reviews - a.reviews);
    }

    // ⚡ limit results (optional)
    result = result.slice(0, 20);

    res.json(result);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};