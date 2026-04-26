export const FIVE_KM_IN_METERS = 5000;

export function toGeoPoint(longitude, latitude) {
  const lng = Number(longitude);
  const lat = Number(latitude);

  if (!Number.isFinite(lng) || !Number.isFinite(lat)) {
    throw new Error("Valid longitude and latitude are required.");
  }

  if (lng < -180 || lng > 180 || lat < -90 || lat > 90) {
    throw new Error("Coordinates are outside valid longitude/latitude range.");
  }

  return {
    type: "Point",
    coordinates: [lng, lat]
  };
}

export function distanceKmFromMeters(meters) {
  return Number((meters / 1000).toFixed(2));
}
