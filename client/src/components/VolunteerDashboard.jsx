import React, { useState, useEffect } from "react";
import socket from "../socket";

const VolunteerDashboard = ({ volunteerId }) => {
  const [activeSOS, setActiveSOS] = useState(null);
  const [distance, setDistance] = useState(null);
  const [isMoving, setIsMoving] = useState(false);
  const [userLocation, setUserLocation] = useState(null);

  useEffect(() => {
    socket.emit("register-dashboard", { userId: volunteerId, role: "volunteer" });

    // Listen for SOS notifications
    socket.on("sos-notification", (sos) => {
      setActiveSOS(sos);
    });

    return () => {
      socket.off("sos-notification");
    };
  }, [volunteerId]);

  // Get user's current location
  useEffect(() => {
    if (navigator.geolocation) {
      const watchId = navigator.geolocation.watchPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setUserLocation({ lat: latitude, lng: longitude });

          // Update location if moving
          if (activeSOS && isMoving) {
            const dist = calculateDistance(
              latitude,
              longitude,
              activeSOS.location.coordinates[1],
              activeSOS.location.coordinates[0]
            );
            setDistance(dist);

            socket.emit("update-volunteer-location", {
              sosId: activeSOS._id,
              volunteerId,
              lat: latitude,
              lng: longitude,
              distance: dist
            });
          }
        },
        (error) => console.error("Geolocation error:", error),
        { enableHighAccuracy: true, maximumAge: 5000 }
      );

      return () => navigator.geolocation.clearWatch(watchId);
    }
  }, [activeSOS, isMoving, volunteerId]);

  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Earth's radius in km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const handleAcceptSOS = () => {
    socket.emit("volunteer-accept-sos", {
      sosId: activeSOS._id,
      volunteerId
    });
  };

  const handleStartJourney = () => {
    setIsMoving(true);
    socket.emit("volunteer-started", {
      sosId: activeSOS._id,
      volunteerId
    });
  };

  const handleArrived = () => {
    setIsMoving(false);
    socket.emit("volunteer-arrived", {
      sosId: activeSOS._id
    });
  };

  const handleResolved = () => {
    socket.emit("sos-resolved", {
      sosId: activeSOS._id
    });
    setActiveSOS(null);
  };

  const getStatusDisplay = () => {
    if (!activeSOS) return "No active SOS";

    const statusMap = {
      SOS_SENT: "🚨 SOS Sent",
      VOLUNTEER_ACCEPTED: "✅ You Accepted",
      VOLUNTEER_STARTED: "🚗 On the Way",
      "2KM_AWAY": "📍 2 KM Away",
      "500M_AWAY": "📍 500 M Away",
      ARRIVED_ON_SPOT: "🎯 Arrived",
      RESOLVED: "✔️ Resolved",
      CANCELLED: "❌ Cancelled"
    };

    return statusMap[activeSOS.status] || activeSOS.status;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-md mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-6 space-y-4">
          <h1 className="text-2xl font-bold text-gray-800">Volunteer Dashboard</h1>

          {activeSOS ? (
            <div className="space-y-4">
              <div className="bg-blue-50 p-4 rounded-lg border-l-4 border-blue-500">
                <h2 className="text-lg font-semibold text-blue-900 mb-2">
                  {getStatusDisplay()}
                </h2>
                <p className="text-gray-700">
                  Victim Location: {activeSOS.location.coordinates[1].toFixed(4)},
                  {activeSOS.location.coordinates[0].toFixed(4)}
                </p>
                {distance && (
                  <p className="text-gray-700 mt-2">
                    📏 Distance: {distance.toFixed(2)} km
                  </p>
                )}
              </div>

              <div className="space-y-2">
                {activeSOS.status === "SOS_SENT" && (
                  <button
                    onClick={handleAcceptSOS}
                    className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-3 rounded-lg transition transform hover:scale-105"
                  >
                    ✅ Accept SOS
                  </button>
                )}

                {activeSOS.status === "VOLUNTEER_ACCEPTED" && (
                  <button
                    onClick={handleStartJourney}
                    className="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 rounded-lg transition transform hover:scale-105"
                  >
                    🚗 Start Journey
                  </button>
                )}

                {["VOLUNTEER_STARTED", "2KM_AWAY", "500M_AWAY"].includes(
                  activeSOS.status
                ) && (
                  <button
                    onClick={handleArrived}
                    className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 rounded-lg transition transform hover:scale-105"
                  >
                    🎯 Mark as Arrived
                  </button>
                )}

                {activeSOS.status === "ARRIVED_ON_SPOT" && (
                  <button
                    onClick={handleResolved}
                    className="w-full bg-purple-500 hover:bg-purple-600 text-white font-bold py-3 rounded-lg transition transform hover:scale-105"
                  >
                    ✔️ Mark as Resolved
                  </button>
                )}
              </div>

              <div className="bg-gray-100 p-3 rounded text-sm text-gray-600">
                <p>📱 Your Location: {userLocation ? `${userLocation.lat.toFixed(4)}, ${userLocation.lng.toFixed(4)}` : "Fetching..."}</p>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500 text-lg">Waiting for SOS alerts...</p>
              <div className="mt-4 animate-pulse">
                <div className="w-12 h-12 mx-auto bg-blue-200 rounded-full"></div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VolunteerDashboard;
