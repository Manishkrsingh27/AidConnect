import SOS from "../models/SOS.js";

const connectedUsers = new Map();

export function registerSocketHandlers(io) {
  io.on("connection", (socket) => {
    socket.on("register-dashboard", ({ userId, role } = {}) => {
      if (userId) {
        connectedUsers.set(String(userId), socket.id);
        socket.data.userId = String(userId);
      }

      socket.data.role = role;

      if (role === "rescuer" || role === "volunteer") {
        socket.join("rescuers");
      }

      if (role === "admin") {
        socket.join("admins");
      }

      if (role === "victim") {
        socket.join("victims");
      }
    });

    socket.on("register-user", (userId) => {
      if (!userId) return;
      connectedUsers.set(String(userId), socket.id);
      socket.data.userId = String(userId);
    });

    // Volunteer accepts SOS
    socket.on("volunteer-accept-sos", async (data) => {
      try {
        const { sosId, volunteerId } = data;
        const sos = await SOS.findByIdAndUpdate(
          sosId,
          {
            status: "VOLUNTEER_ACCEPTED",
            volunteerId
          },
          { new: true }
        ).populate("victimID volunteerId");

        // Notify victim
        const victimSocketId = connectedUsers.get(String(sos.victimID._id));
        if (victimSocketId) {
          io.to(victimSocketId).emit("sos-accepted", sos);
        }

        // Broadcast to rescuers
        io.to("rescuers").emit("sos-accepted", sos);
      } catch (error) {
        console.error("Error accepting SOS:", error);
      }
    });

    // Volunteer starts moving
    socket.on("volunteer-started", async (data) => {
      try {
        const { sosId, volunteerId } = data;
        const sos = await SOS.findByIdAndUpdate(
          sosId,
          { status: "VOLUNTEER_STARTED" },
          { new: true }
        ).populate("victimID volunteerId");

        const victimSocketId = connectedUsers.get(String(sos.victimID._id));
        if (victimSocketId) {
          io.to(victimSocketId).emit("volunteer-started", sos);
        }

        io.to("rescuers").emit("volunteer-started", sos);
      } catch (error) {
        console.error("Error starting volunteer journey:", error);
      }
    });

    // Update volunteer location
    socket.on("update-volunteer-location", async (data) => {
      try {
        const { sosId, volunteerId, lat, lng, distance } = data;
        
        let status = "VOLUNTEER_STARTED";
        if (distance <= 0.5) status = "500M_AWAY";
        else if (distance <= 2) status = "2KM_AWAY";

        const sos = await SOS.findByIdAndUpdate(
          sosId,
          {
            volunteerLocation: {
              type: "Point",
              coordinates: [lng, lat]
            },
            distance,
            status
          },
          { new: true }
        ).populate("victimID volunteerId");

        const victimSocketId = connectedUsers.get(String(sos.victimID._id));
        if (victimSocketId) {
          io.to(victimSocketId).emit("volunteer-location-updated", sos);
        }

        io.to("rescuers").emit("volunteer-location-updated", sos);
      } catch (error) {
        console.error("Error updating volunteer location:", error);
      }
    });

    // Volunteer arrived on spot
    socket.on("volunteer-arrived", async (data) => {
      try {
        const { sosId } = data;
        const sos = await SOS.findByIdAndUpdate(
          sosId,
          { status: "ARRIVED_ON_SPOT" },
          { new: true }
        ).populate("victimID volunteerId");

        const victimSocketId = connectedUsers.get(String(sos.victimID._id));
        if (victimSocketId) {
          io.to(victimSocketId).emit("volunteer-arrived", sos);
        }

        io.to("rescuers").emit("volunteer-arrived", sos);
      } catch (error) {
        console.error("Error marking volunteer as arrived:", error);
      }
    });

    // Mark SOS as resolved
    socket.on("sos-resolved", async (data) => {
      try {
        const { sosId } = data;
        const sos = await SOS.findByIdAndUpdate(
          sosId,
          { status: "RESOLVED" },
          { new: true }
        ).populate("victimID volunteerId");

        const victimSocketId = connectedUsers.get(String(sos.victimID._id));
        if (victimSocketId) {
          io.to(victimSocketId).emit("sos-resolved", sos);
        }

        io.to("rescuers").emit("sos-resolved", sos);
      } catch (error) {
        console.error("Error resolving SOS:", error);
      }
    });

    // Cancel SOS
    socket.on("sos-cancelled", async (data) => {
      try {
        const { sosId } = data;
        const sos = await SOS.findByIdAndUpdate(
          sosId,
          { status: "CANCELLED" },
          { new: true }
        ).populate("victimID volunteerId");

        const victimSocketId = connectedUsers.get(String(sos.victimID._id));
        if (victimSocketId) {
          io.to(victimSocketId).emit("sos-cancelled", sos);
        }

        io.to("rescuers").emit("sos-cancelled", sos);
      } catch (error) {
        console.error("Error cancelling SOS:", error);
      }
    });

    socket.on("disconnect", () => {
      if (socket.data.userId) {
        connectedUsers.delete(socket.data.userId);
      }
    });
  });
}

export function emitToNearbyVolunteers(io, volunteers, eventName, payloadBuilder) {
  let emittedCount = 0;

  volunteers.forEach((volunteer) => {
    const socketId = connectedUsers.get(String(volunteer._id));
    if (!socketId) return;

    io.to(socketId).emit(eventName, payloadBuilder(volunteer));
    emittedCount += 1;
  });

  return emittedCount;
}
