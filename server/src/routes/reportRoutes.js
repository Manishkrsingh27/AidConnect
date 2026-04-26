import express from "express";
import Report from "../models/Report.js";
import User from "../models/User.js";
import { distanceKmFromMeters, FIVE_KM_IN_METERS, toGeoPoint } from "../utils/geo.js";

const router = express.Router();

function toReportPayload(report, nearbyHelpCenters = []) {
  return {
    reportId: report._id,
    location: report.location,
    lat: report.location.lat,
    lng: report.location.lng,
    timestamp: report.timestamp,
    status: report.status,
    nearbyHelpCenters: nearbyHelpCenters.map((center) => ({
      id: center._id,
      name: center.name,
      phone: center.phone,
      role: center.role,
      distanceKm: center.distanceMeters ? distanceKmFromMeters(center.distanceMeters) : null
    })),
    message: `Accident detected at ${report.location.lat}, ${report.location.lng}`
  };
}

router.get("/", async (_req, res, next) => {
  try {
    const reports = await Report.find()
      .populate("reporterID", "name phone role")
      .populate("nearbyHelpCenters", "name phone role")
      .sort({ timestamp: -1 })
      .limit(30);

    res.json(reports);
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const { reporterID, lat, lng } = req.body;
    const latitude = Number(lat);
    const longitude = Number(lng);

    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      return res.status(400).json({ message: "Valid lat and lng are required." });
    }

    const geoLocation = toGeoPoint(longitude, latitude);

    const nearbyHelpCenters = await User.aggregate([
      {
        $geoNear: {
          near: geoLocation,
          distanceField: "distanceMeters",
          maxDistance: FIVE_KM_IN_METERS,
          spherical: true,
          query: {
            role: { $in: ["volunteer", "rescuer", "admin"] },
            isAvailable: true
          }
        }
      },
      {
        $project: {
          name: 1,
          phone: 1,
          role: 1,
          distanceMeters: 1
        }
      }
    ]);

    const report = await Report.create({
      reporterID: reporterID || null,
      location: {
        lat: latitude,
        lng: longitude
      },
      geoLocation,
      timestamp: new Date(),
      nearbyHelpCenters: nearbyHelpCenters.map((center) => center._id)
    });

    const payload = toReportPayload(report, nearbyHelpCenters);
    const io = req.app.get("io");

    io.to("rescuers").emit("accident-alert", payload);
    io.to("admins").emit("accident-alert", payload);
    io.emit("accident-feed-updated", payload);

    res.status(201).json({
      message: "Accident report saved and broadcast to rescuer/admin dashboards.",
      report,
      nearbyHelpCenters: payload.nearbyHelpCenters,
      notifiedRooms: ["rescuers", "admins"]
    });
  } catch (error) {
    next(error);
  }
});

export default router;
