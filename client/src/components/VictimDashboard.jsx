import React, { useState, useEffect } from "react";
import socket from "../socket";

const VictimDashboard = ({ victimId }) => {
  const [activeSOS, setActiveSOS] = useState(null);
  const [sosHistory, setSosHistory] = useState([]);
  const [userLocation, setUserLocation] = useState(null);

  useEffect(() => {
    socket.emit("register-dashboard", { userId: victimId, role: "victim" });

    // Listen for SOS acceptance
    socket.on("sos-accepted", (sos) => {
      setActiveSOS(sos);
    });

    // Listen for volunteer started
    socket.on("volunteer-started", (sos) => {
      setActiveSOS(sos);
    });

    // Listen for location updates
    socket.on("volunteer-location-updated", (sos) => {
      setActiveSOS(sos);
    });

    // Listen for arrival
    socket.on("volunteer-arrived", (sos) => {
      setActiveSOS(sos);
    });

    // Listen for resolution
    socket.on("sos-resolved", (sos) => {
      setSosHistory([...sosHistory, sos]);
      setActiveSOS(null);
    });

    // Listen for cancellation
    socket.on("sos-cancelled", (sos) => {
      setActiveSOS(null);
    });

    return () => {
      socket.off("sos-accepted");
      socket.off("volunteer-started");
      socket.off("volunteer-location-updated");
      socket.off("volunteer-arrived");
      socket.off("sos-resolved");
      socket.off("sos-cancelled");
    };
  }, [victimId, sosHistory]);

  // Get user's current location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setUserLocation({ lat: latitude, lng: longitude });
        },
        (error) => console.error("Geolocation error:", error)
      );
    }
  }, []);

  const getStatusEmoji = (status) => {
    const emojiMap = {
      SOS_SENT: "🚨",
      VOLUNTEER_ACCEPTED: "✅",
      VOLUNTEER_STARTED: "🚗",
      "2KM_AWAY": "📍",
      "500M_AWAY": "📍",
      ARRIVED_ON_SPOT: "🎯",
      RESOLVED: "✔️",
      CANCELLED: "❌"
    };
    return emojiMap[status] || "⏳";
  };

  const getStatusText = (status) => {
    const textMap = {
      SOS_SENT: "SOS Sent",
      VOLUNTEER_ACCEPTED: "Volunteer Accepted",
      VOLUNTEER_STARTED: "Volunteer Started",
      "2KM_AWAY": "2 KM Away",
      "500M_AWAY": "500 M Away",
      ARRIVED_ON_SPOT: "Arrived on Spot",
      RESOLVED: "Resolved",
      CANCELLED: "Cancelled"
    };
    return textMap[status] || status;
  };

  const getStatusColor = (status) => {
    const colorMap = {
      SOS_SENT: "bg-red-100 border-red-500 text-red-900",
      VOLUNTEER_ACCEPTED: "bg-green-100 border-green-500 text-green-900",
      VOLUNTEER_STARTED: "bg-blue-100 border-blue-500 text-blue-900",
      "2KM_AWAY": "bg-yellow-100 border-yellow-500 text-yellow-900",
      "500M_AWAY": "bg-orange-100 border-orange-500 text-orange-900",
      ARRIVED_ON_SPOT: "bg-purple-100 border-purple-500 text-purple-900",
      RESOLVED: "bg-green-100 border-green-500 text-green-900",
      CANCELLED: "bg-gray-100 border-gray-500 text-gray-900"
    };
    return colorMap[status] || "bg-gray-100 border-gray-500 text-gray-900";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-pink-100 p-6">
      <div className="max-w-md mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-6 space-y-4">
          <h1 className="text-2xl font-bold text-gray-800">Victim Dashboard</h1>

          {activeSOS ? (
            <div className="space-y-4">
              {/* Status Timeline */}
              <div className="space-y-3">
                <h3 className="font-semibold text-gray-700">Live Status</h3>
                <div className={`p-4 rounded-lg border-l-4 ${getStatusColor(activeSOS.status)}`}>
                  <p className="text-2xl mb-2">{getStatusEmoji(activeSOS.status)}</p>
                  <p className="font-bold text-lg">{getStatusText(activeSOS.status)}</p>
                </div>
              </div>

              {/* Volunteer Info */}
              {activeSOS.volunteerId && (
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h3 className="font-semibold text-blue-900 mb-2">Volunteer Details</h3>
                  <p className="text-gray-700">
                    Name: {activeSOS.volunteerId.name || "Volunteer"}
                  </p>
                  <p className="text-gray-700">
                    Phone: {activeSOS.volunteerId.phone || "N/A"}
                  </p>
                </div>
              )}

              {/* Distance Info */}
              {activeSOS.distance && (
                <div className="bg-orange-50 p-4 rounded-lg border-l-4 border-orange-500">
                  <p className="text-sm font-semibold text-orange-900">Distance</p>
                  <p className="text-2xl font-bold text-orange-600">
                    {activeSOS.distance.toFixed(2)} km
                  </p>
                </div>
              )}

              {/* Your Location */}
              <div className="bg-gray-100 p-3 rounded text-sm text-gray-600">
                <p className="font-semibold mb-1">Your Location</p>
                <p>{userLocation ? `${userLocation.lat.toFixed(4)}, ${userLocation.lng.toFixed(4)}` : "Fetching..."}</p>
              </div>

              {/* Status Progress */}
              <div className="mt-4">
                <h3 className="font-semibold text-gray-700 mb-3">Progress</h3>
                <div className="space-y-2">
                  {[
                    { status: "SOS_SENT", emoji: "🚨", label: "SOS Sent" },
                    { status: "VOLUNTEER_ACCEPTED", emoji: "✅", label: "Accepted" },
                    { status: "VOLUNTEER_STARTED", emoji: "🚗", label: "Started" },
                    { status: "2KM_AWAY", emoji: "📍", label: "2 KM Away" },
                    { status: "500M_AWAY", emoji: "📍", label: "500 M Away" },
                    { status: "ARRIVED_ON_SPOT", emoji: "🎯", label: "Arrived" }
                  ].map((step, index) => (
                    <div key={index} className="flex items-center">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                          [
                            "SOS_SENT",
                            "VOLUNTEER_ACCEPTED",
                            "VOLUNTEER_STARTED",
                            "2KM_AWAY",
                            "500M_AWAY",
                            "ARRIVED_ON_SPOT"
                          ].indexOf(step.status) <=
                          [
                            "SOS_SENT",
                            "VOLUNTEER_ACCEPTED",
                            "VOLUNTEER_STARTED",
                            "2KM_AWAY",
                            "500M_AWAY",
                            "ARRIVED_ON_SPOT"
                          ].indexOf(activeSOS.status)
                            ? "bg-green-500 text-white"
                            : "bg-gray-300 text-gray-600"
                        }`}
                      >
                        {step.emoji}
                      </div>
                      <span className="ml-3 text-sm text-gray-700">{step.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="animate-pulse mb-4">
                <p className="text-4xl">🆘</p>
              </div>
              <p className="text-gray-600 font-semibold">No Active SOS</p>
              <p className="text-gray-500 text-sm mt-2">
                When you send an SOS, the status will appear here
              </p>
            </div>
          )}

          {/* History */}
          {sosHistory.length > 0 && (
            <div className="mt-6 pt-6 border-t">
              <h3 className="font-semibold text-gray-700 mb-3">History</h3>
              <div className="space-y-2">
                {sosHistory.slice(-3).map((sos, index) => (
                  <div key={index} className="text-xs text-gray-600 p-2 bg-gray-50 rounded">
                    <p>{new Date(sos.createdAt).toLocaleTimeString()}</p>
                    <p className="text-gray-700">{getStatusText(sos.status)}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VictimDashboard;
