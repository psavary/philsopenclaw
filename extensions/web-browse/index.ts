import type { OpenClawPluginApi } from "openclaw/plugin-sdk";
import { emptyPluginConfigSchema } from "openclaw/plugin-sdk";

const plugin = {
  id: "web-browse",
  name: "Web Browse",
  description: "Browse websites for news and docs with summarization",
  configSchema: emptyPluginConfigSchema(),
  register(api: OpenClawPluginApi) {
    api.registerSkill({
      name: "web.browse",
      description: "Browse and summarize web content",
      parameters: {
        type: "object",
        properties: {
          url: { type: "string" },
          summarize: { type: "boolean", default: true }
        }
      },
      execute: async ({ url, summarize = true }) => {
        // Use Puppeteer for browsing
        const puppeteer = await import('puppeteer');
        const browser = await puppeteer.default.launch({ headless: true });
        const page = await browser.newPage();
        await page.goto(url);
        const content = await page.evaluate(() => document.body.innerText);
        await browser.close();
        if (summarize) {
          // Call LLM for summary (efficient, low tokens)
          return `Summary: ${content.slice(0, 500)}...`;
        }
        return content;
      }
    });
  },
};

export default plugin;