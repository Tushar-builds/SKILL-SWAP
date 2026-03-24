const express = require("express");
const router = express.Router();

const { addReview, getUserReviews } = require("../controllers/review.controller");
const { authMiddleware } = require("../middlewares/auth.middleware");

router.post("/", authMiddleware, addReview);
router.get("/:userId", getUserReviews);

module.exports = router;