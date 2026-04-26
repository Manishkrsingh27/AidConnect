# AidConnect

Local Community Assistance Platform built with React, Tailwind CSS, Node.js, Express, MongoDB, and Socket.io.

## Install

```bash
npm install
cd client
npm install
cd ../server
npm install
```

## Environment

Create `server/.env`:

```env
PORT=5000
CLIENT_URL=http://localhost:5173
MONGO_URI=mongodb://127.0.0.1:27017/aidconnect
```

Create `client/.env`:

```env
VITE_API_URL=http://localhost:5000
VITE_GOOGLE_MAPS_API_KEY=your_google_maps_api_key_here
```

`VITE_GOOGLE_MAPS_API_KEY` is optional for local demo. Without it, AidConnect shows coordinates and an `Open Maps`
link instead of the embedded Google Map.

## Run For Submission

```bash
npm run dev
```

Frontend: `http://localhost:5173`

Backend: `http://localhost:5000`

## MongoDB Portable Start

If MongoDB is not running after restarting the laptop:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/start-mongo.ps1
```

## Seed Demo Data

With MongoDB running:

```bash
npm run seed --prefix server
```

The app can also create demo users from the `I Want to Help` button.

## Demo Flow

1. Open `http://localhost:5173`.
2. Click `I Want to Help` to create a nearby volunteer and connect Socket.io.
3. Click `Request Help`.
4. Allow location or let the app use the demo fallback location.
5. The backend creates an emergency, runs a 5km geospatial query, and emits `nearby-sos` to the online nearby volunteer.

## Live Accident Tracking Demo

1. Open `http://localhost:5173`.
2. Go to `Live Tracking`.
3. Click `Emergency: Report Accident`.
4. The browser captures GPS coordinates using `navigator.geolocation`.
5. Backend saves a `Report` with `{ lat, lng }` and `timestamp`.
6. Socket.io emits `accident-alert` to connected rescuer/admin dashboards.
7. Click `Track on Map` to open Google Maps for the reported location.

## Viva Notes

- MongoDB geospatial queries require a `2dsphere` index on `location`.
- GeoJSON coordinates are always `[longitude, latitude]`, not `[latitude, longitude]`.
- Socket.io pushes SOS events in real time, so volunteers receive alerts without polling HTTP.
