import express from "express";
import Session from "../models/Session";
import { verifyToken } from "../middleware/auth";
import { runResearch } from "../agents/orchestrator";

const router = express.Router();

router.post("/",verifyToken, async (req, res) => {
  const { topic, userId } = req.body;

  const session = await Session.create({
    userId,
    topic,
  });

  const start = Date.now();

  try {
    const result = await runResearch(topic, session._id.toString());

    session.finalReport = result.report;

    session.status = "completed";

    session.duration = Date.now() - start;

    await session.save();

    res.json({
      sessionId: session._id,
      report: result.report,
    });
  } catch (err) {
    session.status = "failed";

    await session.save();

    res.status(500).json({
      error: "Research failed",
    });
  }
});

export default router;