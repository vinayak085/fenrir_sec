import { Agent } from "@mastra/core/agent";
import { model } from "../services/mastra";

export const analysisAgent = new Agent({
  id: "analysis-agent",
  name: "analysis-agent",

  model,  

  instructions: `
You analyze research results.

Responsibilities:

- Remove duplicate facts
- Resolve contradictions
- Rank facts by importance

Return JSON:

{
  "keyFindings": []
}
`,
});