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

const meta = getChatChannelMeta("teams");

type TeamsAccount = ResolvedAccount & {
  config: {
    email: string;
    password: string;
    tenant?: string;
  };
};

async function sendTeamsMessage(account: TeamsAccount, to: string, message: string) {
  const userDataDir = `/tmp/teams-${account.accountId}`; // Persistent session per account
  const browser = await puppeteer.launch({ headless: true, userDataDir }); // Persist session
  const page = await browser.newPage();
  await page.goto('https://teams.microsoft.com/');
  // Login
  await page.type('#i0116', account.config.email);
  await page.click('#idSIButton9');
  await page.waitForSelector('#i0118');
  await page.type('#i0118', account.config.password);
  await page.click('#idSIButton9');
  await page.waitForNavigation();
  // Navigate to chat/channel
  // Placeholder: Implement navigation to recipient
  await page.type('[data-testid="message-input"]', message);
  await page.keyboard.press('Enter');
  await browser.close();
}

export const teamsPlugin: ChannelPlugin<TeamsAccount> = {
  id: "teams",
  meta: {
    ...meta,
  },
  capabilities: {
    chatTypes: ["direct", "channel"],
    reactions: true,
    threads: false,
    media: false,
    nativeCommands: false,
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
              email: { type: "string" },
              password: { type: "string" },
              tenant: { type: "string" },
              enabled: { type: "boolean" }
            }
          }
        }
      }
    }
  }),
  config: {
    listAccountIds: (cfg: Config) => listAccountIds(cfg, "teams"),
    resolveAccount: (cfg: Config, accountId: string) => resolveAccount({ cfg, accountId, section: "teams" }) as TeamsAccount,
    defaultAccountId: (cfg: Config) => resolveDefaultAccountId(cfg, "teams"),
    setAccountEnabled: ({ cfg, accountId, enabled }: { cfg: Config; accountId: string; enabled: boolean }) =>
      setAccountEnabledInConfigSection({
        cfg,
        sectionKey: "teams",
        accountId,
        enabled,
      }),
    deleteAccount: ({ cfg, accountId }: { cfg: Config; accountId: string }) =>
      deleteAccountFromConfigSection({
        cfg,
        sectionKey: "teams",
        accountId,
      }),
    isConfigured: (account: TeamsAccount) => Boolean(account.config.email && account.config.password),
    describeAccount: (account: TeamsAccount) => ({
      accountId: account.accountId,
      name: account.name,
      enabled: account.enabled,
      configured: Boolean(account.config.email && account.config.password),
    }),
  },
  actions: {
    listActions: () => ["send"],
    handleAction: async ({ action, params, cfg, accountId }: { action: string; params: any; cfg: Config; accountId?: string }) => {
      if (action === "send") {
        const to = readStringParam(params, "to", { required: true });
        const content = readStringParam(params, "message", { required: true });
        const account = resolveAccount({ cfg, accountId: accountId || DEFAULT_ACCOUNT_ID, section: "teams" }) as TeamsAccount;
        await sendTeamsMessage(account, to, content);
        return { success: true };
      }
      return { success: false };
    },
  },
};