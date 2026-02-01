import type { OpenClawPluginApi } from "openclaw/plugin-sdk";
import { emptyPluginConfigSchema } from "openclaw/plugin-sdk";

const plugin = {
  id: "finance",
  name: "Finance",
  description: "Stock, crypto, and strategy analysis",
  configSchema: emptyPluginConfigSchema(),
  register(api: OpenClawPluginApi) {
    api.registerSkill({
      name: "finance.analyze",
      description: "Analyze stock or crypto data",
      parameters: {
        type: "object",
        properties: {
          symbol: { type: "string" },
          type: { type: "string", enum: ["stock", "crypto"] }
        }
      },
      execute: async ({ symbol, type }) => {
        // Fetch data from APIs (efficient, free tiers)
        // Use LLM for strategy (low tokens via caching)
        return `Analysis for ${symbol}: Trends suggest...`;
      }
    });
    api.registerSkill({
      name: "finance.strategy",
      description: "Generate investment strategy",
      parameters: {
        type: "object",
        properties: {
          data: { type: "string" }
        }
      },
      execute: async ({ data }) => {
        // LLM generates strategy, stores in RAG for efficiency
        return `Strategy: Based on data, recommend...`;
      }
    });
  },
};

export default plugin;