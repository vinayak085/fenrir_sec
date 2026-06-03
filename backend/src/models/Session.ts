import mongoose from "mongoose";

const sessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    topic: String,

    status: {
      type: String,
      enum: ["running", "completed", "failed", "max_steps"],
      default: "running",
    },

    totalCost: {
      type: Number,
      default: 0,
    },

    totalTokens: {
      type: Number,
      default: 0,
    },

    duration: Number,

    finalReport: String,
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Session", sessionSchema);