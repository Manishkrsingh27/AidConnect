import express from "express";
import Emergency from "../models/Emergency.js";
import User from "../models/User.js";
import { distanceKmFromMeters, FIVE_KM_IN_METERS, toGeoPoint } from "../utils/geo.js";
import { emitToNearbyVolunteers } from "../socket/socketHub.js";

const router = express.Router();

router.get("/", async (_req, res, next) => {
  try {
    const emergencies = await Emergency.find()
      .populate("victimID", "name phone role")
      .populate("notifiedVolunteers", "name phone role")
      .sort({ createdAt: -1 })
      .limit(20);

    res.json(emergencies);
  } catch (error) {
    next(error);
  }
});

router.post("/request-help", async (req, res, next) => {
  try {
    const { victimID, longitude, latitude } = req.body;

    if (!victimID) {
      return res.status(400).json({ message: "victimID is required." });
    }

    const location = toGeoPoint(longitude, latitude);
    const victim = await User.findById(victimID);

    if (!victim) {
      return res.status(404).json({ message: "Victim user not found." });
    }

    const nearbyVolunteers = await User.aggregate([
      {
        $geoNear: {
          near: location,
          distanceField: "distanceMeters",
          maxDistance: FIVE_KM_IN_METERS,
          spherical: true,
          query: {
            role: "volunteer",
            isAvailable: true
          }
        }
      },
      {
        $project: {
          name: 1,
          phone: 1,
          location: 1,
          distanceMeters: 1
        }
      }
    ]);

    const emergency = await Emergency.create({
      victimID,
      location,
      status: "pending",
      notifiedVolunteers: nearbyVolunteers.map((volunteer) => volunteer._id)
    });

    const emittedVolunteers = emitToNearbyVolunteers(
      req.app.get("io"),
      nearbyVolunteers,
      "nearby-sos",
      (volunteer) => ({
        emergencyId: emergency._id,
        victimID,
        location,
        distanceKm: distanceKmFromMeters(volunteer.distanceMeters),
        status: emergency.status,
        message: "A nearby civilian needs urgent help."
      })
    );

    res.status(201).json({
      message: "SOS created and broadcast to nearby online volunteers.",
      emergency,
      nearbyVolunteers: nearbyVolunteers.length,
      notifiedVolunteers: emittedVolunteers
    });
  } catch (error) {
    next(error);
  }
});

router.patch("/:id/status", async (req, res, next) => {
  try {
    const allowedStatuses = ["pending", "accepted", "resolved", "cancelled"];

    if (!allowedStatuses.includes(req.body.status)) {
      return res.status(400).json({ message: "Invalid emergency status." });
    }

    const emergency = await Emergency.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true, runValidators: true }
    );

    if (!emergency) {
      return res.status(404).json({ message: "Emergency not found." });
    }

    req.app.get("io").emit("emergency-status-updated", emergency);
    res.json(emergency);
  } catch (error) {
    next(error);
  }
});

export default router;
