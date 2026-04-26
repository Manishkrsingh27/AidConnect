import mongoose from "mongoose";

export async function connectDB() {
  const mongoUri = process.env.MONGO_URI?.trim();

  if (!mongoUri) {
    console.error("[MongoDB] MONGO_URI is missing.");
    console.error("[MongoDB] Add this to server/.env: MONGO_URI=mongodb://127.0.0.1:27017/aidconnect");
    return false;
  }

  try {
    console.log(`[MongoDB] Connecting to ${mongoUri.replace(/\/\/.*@/, "//<credentials>@")}`);
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000
    });
    console.log("[MongoDB] Connected successfully.");
    return true;
  } catch (error) {
    if (error.message.includes("ECONNREFUSED")) {
      console.error("[MongoDB] Connection refused at 127.0.0.1:27017.");
      console.error("[MongoDB] Local MongoDB service is not running, or MongoDB is not installed.");
      console.error("[MongoDB] Open MongoDB Compass and try connecting to mongodb://127.0.0.1:27017");
    } else {
      console.error("[MongoDB] Connection failed:", error.message);
    }

    return false;
  }
}
