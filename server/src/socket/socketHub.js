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
    });

    socket.on("register-user", (userId) => {
      if (!userId) return;
      connectedUsers.set(String(userId), socket.id);
      socket.data.userId = String(userId);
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
