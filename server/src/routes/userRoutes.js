import express from "express";
import User from "../models/User.js";
import { toGeoPoint } from "../utils/geo.js";

const router = express.Router();

router.get("/", async (_req, res, next) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    next(error);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const { phone } = req.body;

    if (!phone) {
      return res.status(400).json({ message: "Phone number is required." });
    }

    const user = await User.findOne({ phone: String(phone).trim() });

    if (!user) {
      return res.status(404).json({ message: "No user found with this phone number. Please sign up first." });
    }

    res.json({
      message: "Login successful.",
      user
    });
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const { name, phone, role, longitude, latitude } = req.body;

    if (!name || !phone || !role) {
      return res.status(400).json({ message: "Name, phone, and role are required." });
    }

    const user = await User.findOneAndUpdate(
      { phone },
      {
        name,
        phone,
        role,
        location: toGeoPoint(longitude, latitude),
        isAvailable: role !== "civilian"
      },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );

    res.status(201).json(user);
  } catch (error) {
    next(error);
  }
});

router.patch("/:id/location", async (req, res, next) => {
  try {
    const { longitude, latitude } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { location: toGeoPoint(longitude, latitude) },
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    res.json(user);
  } catch (error) {
    next(error);
  }
});

export default router;
