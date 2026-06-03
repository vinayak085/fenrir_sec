import { Agent } from "@mastra/core/agent";
import { model } from "../services/mastra";

export const writerAgent = new Agent({
   id: "writer-agent",
  name: "writer-agent",

   model,

  instructions: `
Generate a professional report.

Format:

# Executive Summary

...

# Key Findings

...

# Sources

...

# Conclusion

...
`,
});