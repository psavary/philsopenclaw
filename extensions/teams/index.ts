import type { OpenClawPluginApi } from "openclaw/plugin-sdk";
import { teamsPlugin } from "./src/channel.js";

const plugin = {
  id: "teams",
  name: "Microsoft Teams",
  description: "Browser-based Teams messaging",
  configSchema: {}, // Add schema if needed
  register(api: OpenClawPluginApi) {
    api.registerChannel(teamsPlugin);
  },
};

export default plugin;