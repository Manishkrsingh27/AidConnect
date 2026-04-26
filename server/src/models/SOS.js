import mongoose from "mongoose";

const sosSchema = new mongoose.Schema(
  {
    victimID: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    volunteerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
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
    volunteerLocation: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point"
      },
      coordinates: {
        type: [Number]
      }
    },
    status: {
      type: String,
      enum: [
        "SOS_SENT",
        "VOLUNTEER_ACCEPTED",
        "VOLUNTEER_STARTED",
        "2KM_AWAY",
        "500M_AWAY",
        "ARRIVED_ON_SPOT",
        "RESOLVED",
        "CANCELLED"
      ],
      default: "SOS_SENT"
    },
    notifiedVolunteers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
      }
    ],
    distance: Number,
    eta: Date
  },
  { timestamps: true }
);

sosSchema.index({ location: "2dsphere" });
sosSchema.index({ volunteerLocation: "2dsphere" });

export default mongoose.model("SOS", sosSchema);
