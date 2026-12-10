require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { clerkMiddleware } = require("@clerk/express");
const connectDB = require("./config/db");
const errorHandler = require("./middleware/errorHandler");

const app = express();
const isProduction = process.env.NODE_ENV === "production";
const configuredClientOrigins = (process.env.CLIENT_URL || (isProduction ? "" : "http://localhost:5173"))
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);
const clientOrigins = [...new Set([
  ...configuredClientOrigins,
  ...(!isProduction ? ["http://localhost:5173"] : [])
])];

app.use(cors({
  origin: clientOrigins,
  credentials: true
}));
app.use(clerkMiddleware({
  publishableKey: process.env.CLERK_PUBLISHABLE_KEY,
  secretKey: process.env.CLERK_SECRET_KEY,
  authorizedParties: clientOrigins
}));
app.use(express.json());

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/habits", require("./routes/habitRoutes"));
app.use("/api/dashboard", require("./routes/dashboardRoutes"));
app.use("/api/partners", require("./routes/partnerRoutes"));
app.use("/api/leaderboard", require("./routes/leaderboardRoutes"));
app.use("/api/notifications", require("./routes/notificationRoutes"));
app.use("/api/analytics", require("./routes/analyticsRoutes"));
app.use("/api/users", require("./routes/userRoutes"));

app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.use(errorHandler);

const start = async () => {
  if (isProduction && configuredClientOrigins.length === 0) {
    throw new Error("Set CLIENT_URL to the production frontend origin in the Render environment");
  }
  if (!process.env.CLERK_PUBLISHABLE_KEY || !process.env.CLERK_SECRET_KEY) {
    throw new Error("Set CLERK_PUBLISHABLE_KEY and CLERK_SECRET_KEY in Backend/.env");
  }
  await connectDB();
  app.listen(process.env.PORT || 5000, () => console.log(`HabiTrackr API running on port ${process.env.PORT || 5000}`));
};

start().catch((error) => {
  console.error("Failed to start server:", error.message);
  process.exit(1);
});
