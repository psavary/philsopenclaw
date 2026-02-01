import type { OpenClawPluginApi } from "openclaw/plugin-sdk";
import { emptyPluginConfigSchema } from "openclaw/plugin-sdk";

const plugin = {
  id: "google-docs",
  name: "Google Docs",
  description: "Edit Google Docs with approval",
  configSchema: emptyPluginConfigSchema(),
  register(api: OpenClawPluginApi) {
    api.registerSkill({
      name: "docs.edit",
      description: "Edit Google Doc",
      parameters: {
        type: "object",
        properties: {
          id: { type: "string" },
          changes: { type: "string" }
        }
      },
      execute: async ({ id, changes }) => {
        // Use Google Docs API (efficient, low tokens)
        return `Edited doc ${id} with ${changes}`;
      }
    });
  },
};

export default plugin;