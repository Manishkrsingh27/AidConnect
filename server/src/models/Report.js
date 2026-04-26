import mongoose from "mongoose";

const reportSchema = new mongoose.Schema(
  {
    reporterID: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },
    location: {
      lat: {
        type: Number,
        required: true,
        min: -90,
        max: 90
      },
      lng: {
        type: Number,
        required: true,
        min: -180,
        max: 180
      }
    },
    geoLocation: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
        required: true
      },
      coordinates: {
        type: [Number],
        required: true
      }
    },
    status: {
      type: String,
      enum: ["reported", "assigned", "resolved", "false-alarm"],
      default: "reported"
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    nearbyHelpCenters: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
      }
    ]
  },
  { timestamps: true }
);

reportSchema.index({ geoLocation: "2dsphere" });

export default mongoose.model("Report", reportSchema);
