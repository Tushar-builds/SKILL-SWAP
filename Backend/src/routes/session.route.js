const express = require("express");
const router = express.Router();

const {
  requestSession,
  acceptSession,
  rejectSession,
  getRequests,
  getActiveSessions,
  getCompletedSessions,
  completeSession,
  joinSession
} = require("../controllers/session.controller");

const { authMiddleware } = require("../middlewares/auth.middleware");

router.post("/request", authMiddleware, requestSession);

router.put("/accept/:id", authMiddleware, acceptSession);
router.put("/reject/:id", authMiddleware, rejectSession);


router.get("/requests", authMiddleware, getRequests);

router.get("/active", authMiddleware, getActiveSessions);
router.get("/completed", authMiddleware, getCompletedSessions);
router.put("/join/:id", authMiddleware, joinSession);
router.put("/complete/:id", authMiddleware, completeSession);

module.exports = router;