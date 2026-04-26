import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, "../.env") });

import cors from "cors";
import express from "express";
import http from "http";
import { Server } from "socket.io";
import { connectDB } from "./config/db.js";
import emergencyRoutes from "./routes/emergencyRoutes.js";
import healthRoutes from "./routes/healthRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import { registerSocketHandlers } from "./socket/socketHandler.js";

const app = express();
const server = http.createServer(app);
const allowedLocalOrigins = new Set([
  process.env.CLIENT_URL || "http://localhost:5173",
  process.env.DEPLOYED_CLIENT_URL,
  process.env.ADDITIONAL_ALLOWED_ORIGINS,
  "http://localhost:5173",
  "http://localhost:5174",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:5174",
  "https://aid-connect-tau.vercel.app",
  "https://aid-connect-qcq79b33r-manishkrsingh27s-projects.vercel.app"
].filter(Boolean));

function isAllowedOrigin(origin) {
  if (!origin) return true;
  if (allowedLocalOrigins.has(origin)) return true;
  return /^https?:\/\/(\d{1,3}\.){3}\d{1,3}(:\d+)?$/.test(origin);
}

const corsOptions = {
  origin(origin, callback) {
    if (isAllowedOrigin(origin)) {
      callback(null, true);
      return;
    }
    callback(new Error(`CORS blocked for origin: ${origin || "unknown"}`));
  },
  methods: ["GET", "POST", "PATCH", "DELETE"],
  credentials: true
};

const io = new Server(server, {
  cors: corsOptions
});

app.set("io", io);
app.use(cors(corsOptions));
app.use(express.json());

app.get("/", (_req, res) => {
  res.json({ message: "AidConnect API is running." });
});

app.use("/api/health", healthRoutes);
app.use("/api/users", userRoutes);
app.use("/api/emergencies", emergencyRoutes);
app.use("/api/reports", reportRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({
    message: err.message || "Something went wrong."
  });
});

registerSocketHandlers(io);

const port = process.env.PORT || 5000;

server.listen(port, () => {
  console.log(`AidConnect server running on port ${port}`);

  connectDB().then((isConnected) => {
    if (!isConnected) {
      console.log("Server started without MongoDB. Database routes will fail until MONGO_URI is configured.");
    }
  });
});
