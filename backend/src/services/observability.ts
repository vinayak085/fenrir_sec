import Trace from "../models/Trace";

export async function saveTrace(data: any) {
  try {
    await Trace.create({
      sessionId: data.sessionId,
      agent: data.agent,
      step: data.step ?? 1,
      input: data.input,
      output: data.output,
      toolCalls: data.toolCalls ?? [],
      promptTokens: data.promptTokens ?? 0,
      completionTokens: data.completionTokens ?? 0,
      cost: data.cost ?? 0,
      duration: data.duration ?? 0,
      status: "success",
      error: null,
    });

    console.log("Trace saved:", data.agent);
  } catch (err) {
    console.error("Trace save failed:", err);
  }
}