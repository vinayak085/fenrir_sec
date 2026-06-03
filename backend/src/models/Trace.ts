import mongoose from "mongoose";

const traceSchema = new mongoose.Schema(
  {
    sessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Session",
    },

    agent: String,

    step: Number,

    input: Object,

    output: Object,

    toolCalls: [Object],

    promptTokens: Number,

    completionTokens: Number,

    cost: Number,

    duration: Number,

    status: String,

    error: String,
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Trace", traceSchema);