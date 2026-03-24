const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");

const app = express();

const authRoutes = require("./routes/auth.route");
const userRoutes = require("./routes/user.route");
const sessionRoutes = require("./routes/session.route");
const reviewRoutes = require("./routes/review.route");




app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5174'],
  credentials: true
}));
app.use(express.json());
app.use(cookieParser());





app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/session", sessionRoutes);
app.use("/api/review", reviewRoutes);

module.exports = app;