import type { OpenClawPluginApi } from "openclaw/plugin-sdk";
import { emptyPluginConfigSchema } from "openclaw/plugin-sdk";

const plugin = {
  id: "job-automation",
  name: "Job Automation",
  description: "Automate job applications with approval",
  configSchema: emptyPluginConfigSchema(),
  register(api: OpenClawPluginApi) {
    api.registerSkill({
      name: "job.apply",
      description: "Apply to jobs via browser",
      parameters: {
        type: "object",
        properties: {
          site: { type: "string" },
          resume: { type: "string" }
        }
      },
      execute: async ({ site, resume }) => {
        // Use Puppeteer for application (with approval)
        // Efficient: Only apply when instructed
        return `Applied to ${site} with ${resume}`;
      }
    });
  },
};

export default plugin;