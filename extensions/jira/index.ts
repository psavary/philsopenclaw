import type { OpenClawPluginApi } from "openclaw/plugin-sdk";

const plugin = {
  id: "jira",
  name: "Jira",
  description: "Browser-based Jira ticket reading",
  configSchema: {},
  register(api: OpenClawPluginApi) {
    api.registerSkill({
      name: "jira.read-ticket",
      description: "Read Jira ticket details via browser",
      parameters: {
        type: "object",
        properties: {
          url: { type: "string" },
          email: { type: "string" },
          password: { type: "string" }
        }
      },
      execute: async ({ url, email, password }) => {
        // Implement browser-based ticket reading
        return `Read ticket from ${url}`;
      }
    });
  },
};

export default plugin;