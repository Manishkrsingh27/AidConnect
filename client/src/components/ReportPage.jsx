import { GoogleMap, LoadScript, MarkerF } from "@react-google-maps/api";
import { AlertTriangle, ExternalLink, MapPinned, RadioTower } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { createAccidentReport, getAccidentReports } from "../api/aidConnectApi";
import { socket } from "../socket";

const fallbackLocation = {
  lat: 28.6139,
  lng: 77.209
};

const mapContainerStyle = {
  width: "100%",
  height: "310px"
};

function mapsUrl(lat, lng) {
  return `https://www.google.com/maps?q=${lat},${lng}`;
}

function openStreetMapEmbedUrl(lat, lng) {
  const delta = 0.03;
  const left = Number(lng) - delta;
  const right = Number(lng) + delta;
  const top = Number(lat) + delta;
  const bottom = Number(lat) - delta;
  return `https://www.openstreetmap.org/export/embed.html?bbox=${left},${bottom},${right},${top}&layer=mapnik&marker=${lat},${lng}`;
}

export default function ReportPage({ currentUser }) {
  const [status, setStatus] = useState("Rescuer dashboard is listening for accident alerts.");
  const [activeReport, setActiveReport] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [isReporting, setIsReporting] = useState(false);
  const googleMapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

  const mapCenter = useMemo(() => {
    if (!activeReport) return fallbackLocation;
    return {
      lat: Number(activeReport.lat),
      lng: Number(activeReport.lng)
    };
  }, [activeReport]);

  useEffect(() => {
    socket.connect();
    socket.emit("register-dashboard", {
      userId: currentUser?._id,
      role: currentUser?.role || "rescuer"
    });

    const handleAccidentAlert = (payload) => {
      setActiveReport(payload);
      setAlerts((current) => [payload, ...current].slice(0, 5));
      setStatus(`Accident detected at ${payload.lat}, ${payload.lng}`);
    };

    socket.on("accident-alert", handleAccidentAlert);

    getAccidentReports()
      .then((reports) => {
        const latest = reports[0];
        if (!latest) return;
        setActiveReport({
          reportId: latest._id,
          lat: latest.location.lat,
          lng: latest.location.lng,
          timestamp: latest.timestamp,
          status: latest.status
        });
      })
      .catch(() => {
        setStatus("Report dashboard is ready. No previous reports loaded.");
      });

    return () => {
      socket.off("accident-alert", handleAccidentAlert);
    };
  }, [currentUser]);

  function getLocation() {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        resolve(fallbackLocation);
        return;
      }

      navigator.geolocation.getCurrentPosition(
        ({ coords }) => resolve({ lat: coords.latitude, lng: coords.longitude }),
        () => resolve(fallbackLocation),
        { enableHighAccuracy: true, timeout: 8000 }
      );
    });
  }

  async function handleReportAccident() {
    setIsReporting(true);
    setStatus("Getting current GPS location...");

    try {
      const location = await getLocation();
      const response = await createAccidentReport({
        reporterID: currentUser?._id,
        lat: location.lat,
        lng: location.lng
      });

      const payload = {
        reportId: response.report._id,
        lat: response.report.location.lat,
        lng: response.report.location.lng,
        timestamp: response.report.timestamp,
        status: response.report.status,
        nearbyHelpCenters: response.nearbyHelpCenters || []
      };

      setActiveReport(payload);
      setAlerts((current) => [payload, ...current].slice(0, 5));
      setStatus(`Accident report sent. Nearby help centers found: ${payload.nearbyHelpCenters.length}.`);
    } catch (error) {
      setStatus(error.response?.data?.message || "Could not report accident. Check backend and MongoDB.");
    } finally {
      setIsReporting(false);
    }
  }

  return (
    <section id="live-tracking" className="section-animate mx-auto max-w-7xl scroll-mt-24 px-5 py-16 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
        <div>
          <p className="text-sm font-black uppercase tracking-wide text-rose-600 dark:text-rose-400">Live Accident Tracking</p>
          <h2 className="mt-3 text-4xl font-black text-slate-950 dark:text-white">Report accidents and notify rescuers instantly.</h2>
          <p className="mt-5 text-lg leading-8 text-slate-600 dark:text-slate-400">
            The Emergency button captures GPS coordinates, stores the accident report in MongoDB, and broadcasts a live
            popup alert to connected rescuer/admin dashboards using Socket.io.
          </p>

          <button
            onClick={handleReportAccident}
            disabled={isReporting}
            className="mt-8 inline-flex h-14 items-center justify-center gap-2 rounded-md bg-rose-600 px-8 font-black text-white shadow-[0_18px_34px_rgba(225,29,72,0.22)] transition hover:-translate-y-1 hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isReporting ? "Reporting Accident..." : "Emergency: Report Accident"}
            <AlertTriangle size={20} />
          </button>

          <div className="mt-5 rounded-md border border-rose-100 dark:border-rose-900/50 bg-rose-50 dark:bg-rose-900/20 p-4 text-sm font-bold text-rose-700 dark:text-rose-400">
            {status}
          </div>

          <div className="card-animate mt-6 rounded-md border border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-800 p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <RadioTower className="text-blue-600 dark:text-blue-400" />
              <h3 className="text-xl font-black dark:text-white">Rescuer/Admin Alerts</h3>
            </div>
            <div className="mt-4 space-y-3">
              {alerts.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400">No accident alert received yet.</p>
              ) : (
                alerts.map((alert) => (
                  <div key={alert.reportId} className="card-animate rounded-md border border-rose-100 dark:border-rose-900/50 bg-white dark:bg-slate-700 p-4 shadow-sm">
                    <p className="font-black text-rose-700 dark:text-rose-400">Accident detected at {alert.lat}, {alert.lng}</p>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                      {new Date(alert.timestamp).toLocaleString()} • {alert.status}
                    </p>
                    <a
                      href={mapsUrl(alert.lat, alert.lng)}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-3 inline-flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700"
                    >
                      Track on Map
                      <ExternalLink size={16} />
                    </a>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="map-animate-wrapper overflow-hidden rounded-md border border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 p-5">
            <div className="flex items-center gap-3">
              <MapPinned className="text-blue-600 dark:text-blue-400" />
              <h3 className="text-xl font-black dark:text-white">Accident Location Map</h3>
            </div>
            {activeReport && (
              <a href={mapsUrl(activeReport.lat, activeReport.lng)} target="_blank" rel="noreferrer" className="text-sm font-bold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300">
                Open Maps
              </a>
            )}
          </div>

          {googleMapsApiKey ? (
            <LoadScript googleMapsApiKey={googleMapsApiKey}>
              <GoogleMap mapContainerStyle={mapContainerStyle} center={mapCenter} zoom={14} options={{ disableDefaultUI: true, zoomControl: true }}>
                <MarkerF position={mapCenter} />
              </GoogleMap>
            </LoadScript>
          ) : (
            <div className="bg-slate-50 dark:bg-slate-700 p-4">
              <iframe
                title="OpenStreetMap accident location"
                src={openStreetMapEmbedUrl(mapCenter.lat, mapCenter.lng)}
                className="h-[260px] w-full rounded-md border border-slate-200 dark:border-slate-600"
                loading="lazy"
              />
              <div className="mt-3 rounded-md bg-white dark:bg-slate-800 p-3 text-center">
                <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
                  OpenStreetMap fallback active (Google key not configured).
                </p>
                <p className="mt-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Current coordinates: {mapCenter.lat}, {mapCenter.lng}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
