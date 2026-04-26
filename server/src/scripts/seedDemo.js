import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { connectDB } from "../config/db.js";
import Emergency from "../models/Emergency.js";
import User from "../models/User.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const delhi = {
  longitude: 77.209,
  latitude: 28.6139
};

async function seedDemo() {
  const connected = await connectDB();

  if (!connected) {
    process.exitCode = 1;
    return;
  }

  await Emergency.deleteMany({});
  await User.deleteMany({ phone: { $in: ["9000000001", "9000000002", "9000000003"] } });

  const users = await User.create([
    {
      name: "Demo Civilian",
      phone: "9000000001",
      role: "civilian",
      location: {
        type: "Point",
        coordinates: [delhi.longitude, delhi.latitude]
      }
    },
    {
      name: "Demo Volunteer",
      phone: "9000000002",
      role: "volunteer",
      isAvailable: true,
      location: {
        type: "Point",
        coordinates: [delhi.longitude + 0.01, delhi.latitude + 0.01]
      }
    },
    {
      name: "Far Volunteer",
      phone: "9000000003",
      role: "volunteer",
      isAvailable: true,
      location: {
        type: "Point",
        coordinates: [delhi.longitude + 0.2, delhi.latitude + 0.2]
      }
    }
  ]);

  console.log("Seed completed:");
  users.forEach((user) => {
    console.log(`${user.role}: ${user.name} (${user.phone})`);
  });

  await User.syncIndexes();
  await Emergency.syncIndexes();
  process.exit(0);
}

seedDemo().catch((error) => {
  console.error("Seed failed:", error.message);
  process.exit(1);
});
