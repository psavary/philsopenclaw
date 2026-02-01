import type { OpenClawPluginApi } from "openclaw/plugin-sdk";
import { emptyPluginConfigSchema } from "openclaw/plugin-sdk";

import { twitterPlugin } from "./src/channel.js";
import { setTwitterRuntime } from "./src/runtime.js";

const plugin = {
  id: "twitter",
  name: "Twitter",
  description: "Twitter channel plugin",
  configSchema: emptyPluginConfigSchema(),
  register(api: OpenClawPluginApi) {
    setTwitterRuntime(api.runtime);
    api.registerChannel({ plugin: twitterPlugin });
  },
};

export default plugin;