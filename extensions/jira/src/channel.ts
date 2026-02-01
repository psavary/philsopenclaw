import {
  buildChannelConfigSchema,
  createActionGate,
  DEFAULT_ACCOUNT_ID,
  deleteAccountFromConfigSection,
  formatPairingApproveHint,
  getChatChannelMeta,
  listEnabledAccounts,
  listAccountIds,
  normalizeAccountId,
  readNumberParam,
  readStringParam,
  resolveDefaultAccountId,
  resolveAccount,
  setAccountEnabledInConfigSection,
  type ChannelMessageActionName,
  type ChannelPlugin,
  type Config,
  type ResolvedAccount,
} from "openclaw/plugin-sdk";

import puppeteer from 'puppeteer';

const meta = getChatChannelMeta("jira");

type JiraAccount = ResolvedAccount & {
  config: {
    email: string;
    password: string;
    baseUrl: string;
  };
};

async function readJiraTicket(account: JiraAccount, ticketId: string) {
  const userDataDir = `/tmp/jira-${account.accountId}`; // Persistent session per account
  const browser = await puppeteer.launch({ headless: true, userDataDir }); // Persist session
  const page = await browser.newPage();
  await page.goto(`${account.config.baseUrl}/login`);
  // Login
  await page.type('#username', account.config.email);
  await page.click('#login-submit');
  await page.waitForSelector('#password');
  await page.type('#password', account.config.password);
  await page.click('#login-submit');
  await page.waitForNavigation();
  // Navigate to ticket
  await page.goto(`${account.config.baseUrl}/browse/${ticketId}`);
  await page.waitForSelector('.issue-header-content', { timeout: 10000 });
  const title = await page.$eval('.issue-header-content h1', (el: Element) => el.textContent);
  const description = await page.$eval('.user-content-block', (el: Element) => el.textContent);
  await browser.close();
  return { title, description };
}

export const jiraPlugin: ChannelPlugin<JiraAccount> = {
  id: "jira",
  meta: {
    ...meta,
  },
  capabilities: {
    chatTypes: [],
  },
  configSchema: buildChannelConfigSchema({
    type: "object",
    properties: {
      accounts: {
        type: "object",
        patternProperties: {
          ".*": {
            type: "object",
            properties: {
              enabled: { type: "boolean" },
              email: { type: "string" },
              password: { type: "string" },
              baseUrl: { type: "string" },
            },
            required: ["email", "password", "baseUrl"],
          },
        },
      },
    },
  }),
  config: {
    listAccountIds: (cfg: Config) => listAccountIds(cfg, "jira"),
    resolveAccount: (cfg: Config, accountId: string) => resolveAccount(cfg, accountId, "jira"),
    defaultAccountId: (cfg: Config) => resolveDefaultAccountId(cfg, "jira"),
    setAccountEnabled: ({ cfg, accountId, enabled }: { cfg: Config; accountId: string; enabled: boolean }) =>
      setAccountEnabledInConfigSection(cfg, accountId, enabled, "jira"),
  },
  actions: {
    "read-ticket": {
      description: "Read a Jira ticket details",
      parameters: {
        type: "object",
        properties: {
          ticketId: { type: "string", description: "Jira ticket ID (e.g., PROJ-123)" },
        },
        required: ["ticketId"],
      },
      handler: async ({ params, cfg, accountId }: { params: any; cfg: Config; accountId?: string }) => {
        const account = resolveAccount(cfg, accountId || DEFAULT_ACCOUNT_ID, "jira") as JiraAccount;
        const ticketId = readStringParam(params, "ticketId", { required: true });
        const details = await readJiraTicket(account, ticketId);
        return { success: true, data: details };
      },
    },
  },
};