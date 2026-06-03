import { Agent } from "@mastra/core/agent";
import { model } from "../services/mastra";

export const researchAgent = new Agent({
  id: "research-agent",
  name: "research-agent",

  model,

  instructions: `
You are a research specialist.
Return ONLY:

{
  "findings": ["fact1", "fact2", "fact3"]
}
`,
});