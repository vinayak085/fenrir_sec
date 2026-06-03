import express from "express";
import Session from "../models/Session";
import Trace from "../models/Trace";

const router = express.Router();

router.get("/:sessionId", async (req, res) => {
  const session = await Session.findById(
    req.params.sessionId
  );

  const traces = await Trace.find({
    sessionId: req.params.sessionId,
  });

  res.json({
    session,
    traces,
  });
});

export default router;