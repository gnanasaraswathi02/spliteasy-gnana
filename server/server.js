const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

// Import routes
const peopleRoutes = require("./routes/people");
const expenseRoutes = require("./routes/expenses");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// API routes
app.use("/api/people", peopleRoutes);
app.use("/api/expenses", expenseRoutes);

// Welcome API
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "SplitEasy Week 2 API is running!",
  });
});

// Health check API
app.get("/api/health", (req, res) => {
  const connected = mongoose.connection.readyState === 1;

  res.status(connected ? 200 : 503).json({
    success: connected,
    message: connected
      ? "SplitEasy server is healthy"
      : "Database disconnected",
    database: connected ? "Connected" : "Disconnected",
  });
});

// Connect MongoDB and start server
const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    console.log("MongoDB connected successfully");

    app.listen(PORT, "127.0.0.1", () => {
      console.log(`SplitEasy server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("MongoDB connection failed:", error.name);
    process.exit(1);
  }
}

startServer();