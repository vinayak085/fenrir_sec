import { researchAgent } from "./research";
import { analysisAgent } from "./analysis";
import { writerAgent } from "./writer";
import { saveTrace } from "../services/observability";

export async function runResearch(topic: string, sessionId: string) {

  // 1. RESEARCH
  const researchResult = await researchAgent.generate([
    {
      role: "user",
      content: topic,
    },
  ]);

  await saveTrace({
    sessionId,
    agent: "research",
    input: topic,
    output: researchResult.text,
  });

  // 2. ANALYSIS
  const analysisResult = await analysisAgent.generate([
    {
      role: "user",
      content: researchResult.text,
    },
  ]);

  await saveTrace({
    sessionId,
    agent: "analysis",
    input: researchResult.text,
    output: analysisResult.text,
  });

  // 3. WRITER
  const report = await writerAgent.generate([
    {
      role: "user",
      content: analysisResult.text,
    },
  ]);

  await saveTrace({
    sessionId,
    agent: "writer",
    input: analysisResult.text,
    output: report.text,
  });

  return {
    research: researchResult.text,
    analysis: analysisResult.text,
    report: report.text,
  };
}