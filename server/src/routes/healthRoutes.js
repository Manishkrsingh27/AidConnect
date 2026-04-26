import express from "express";
import mongoose from "mongoose";

const router = express.Router();

router.get("/", (_req, res) => {
  const states = ["disconnected", "connected", "connecting", "disconnecting"];

  res.json({
    api: "online",
    database: states[mongoose.connection.readyState] || "unknown",
    timestamp: new Date().toISOString()
  });
});

export default router;
