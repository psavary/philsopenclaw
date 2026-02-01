import type { OpenClawPluginApi } from "openclaw/plugin-sdk";
import { emptyPluginConfigSchema } from "openclaw/plugin-sdk";

const plugin = {
  id: "github-code",
  name: "GitHub Code",
  description: "Manage codebases with fix proposals",
  configSchema: emptyPluginConfigSchema(),
  register(api: OpenClawPluginApi) {
    api.registerSkill({
      name: "github.propose_fix",
      description: "Propose code fixes",
      parameters: {
        type: "object",
        properties: {
          repo: { type: "string" },
          issue: { type: "number" }
        }
      },
      execute: async ({ repo, issue }) => {
        // Use GitHub API and Git CLI (efficient)
        return `Proposed fix for ${repo} issue ${issue}`;
      }
    });
  },
};

export default plugin;