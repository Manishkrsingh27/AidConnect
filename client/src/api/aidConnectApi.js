import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000"
});

export async function getHealth() {
  const { data } = await api.get("/api/health");
  return data;
}

export async function getUsers() {
  const { data } = await api.get("/api/users");
  return data;
}

export async function loginUser({ phone }) {
  const { data } = await api.post("/api/users/login", { phone });
  return data;
}

export async function createUser({ name, phone, role, longitude, latitude }) {
  const { data } = await api.post("/api/users", {
    name,
    phone,
    role,
    longitude,
    latitude
  });

  return data;
}

export async function updateUserLocation({ userId, longitude, latitude }) {
  const { data } = await api.patch(`/api/users/${userId}/location`, {
    longitude,
    latitude
  });

  return data;
}

export async function requestEmergency({ victimID, longitude, latitude }) {
  const { data } = await api.post("/api/emergencies/request-help", {
    victimID,
    longitude,
    latitude
  });

  return data;
}

export async function getEmergencies() {
  const { data } = await api.get("/api/emergencies");
  return data;
}

export async function createAccidentReport({ reporterID, lat, lng }) {
  const { data } = await api.post("/api/reports", {
    reporterID,
    lat,
    lng
  });

  return data;
}

export async function getAccidentReports() {
  const { data } = await api.get("/api/reports");
  return data;
}
