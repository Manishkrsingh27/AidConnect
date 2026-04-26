import mongoose from "mongoose";

const emergencySchema = new mongoose.Schema(
  {
    victimID: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    location: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
        required: true
      },
      coordinates: {
        type: [Number],
        required: true,
        validate: {
          validator: (value) => value.length === 2,
          message: "Coordinates must be [longitude, latitude]."
        }
      }
    },
    status: {
      type: String,
      enum: ["pending", "accepted", "resolved", "cancelled"],
      default: "pending"
    },
    notifiedVolunteers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
      }
    ]
  },
  { timestamps: true }
);

emergencySchema.index({ location: "2dsphere" });

export default mongoose.model("Emergency", emergencySchema);
