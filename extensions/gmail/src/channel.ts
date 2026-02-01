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

import { google } from 'googleapis';

const meta = getChatChannelMeta("gmail");

type GmailAccount = ResolvedAccount & {
  config: {
    clientId: string;
    clientSecret: string;
    refreshToken: string;
    personalityPrompt?: string;
    learnFromReplies?: boolean;
  };
};

type Packages = Record<string, { from: string; subject: string; body: string }[]>;

async function identifyCustomer(from: string, subject: string, body: string): Promise<string> {
  // Placeholder: Use LLM or memory to identify customer
  return from.split('@')[1] || 'unknown';
}

async function getCustomerChannels(): Promise<Record<string, string[]>> {
  // Placeholder: Query memory for customer channels
  return { 'customer.com': ['email', 'slack'] };
}

async function sendEmail(account: GmailAccount, to: string, subject: string, body: string) {
  const oauth2Client = new google.auth.OAuth2(
    account.config.clientId,
    account.config.clientSecret
  );
  oauth2Client.setCredentials({ refresh_token: account.config.refreshToken });

  const gmail = google.gmail({ version: 'v1', auth: oauth2Client });

  const message = [
    `To: ${to}`,
    `Subject: ${subject}`,
    '',
    body
  ].join('\n');

  const encodedMessage = Buffer.from(message).toString('base64').replace(/\+/g, '-').replace(/\//g, '_');

  await gmail.users.messages.send({
    userId: 'me',
    requestBody: {
      raw: encodedMessage
    }
  });
}

async function learnPersonality(account: GmailAccount) {
  // Read past sent emails to learn tone
  const oauth2Client = new google.auth.OAuth2(
    account.config.clientId,
    account.config.clientSecret
  );
  oauth2Client.setCredentials({ refresh_token: account.config.refreshToken });

  const gmail = google.gmail({ version: 'v1', auth: oauth2Client });

  const res = await gmail.users.messages.list({
    userId: 'me',
    q: 'from:me',
    maxResults: 10
  });

  const messages = res.data.messages || [];
  const bodies = [];
  for (const msg of messages) {
    const msgRes = await gmail.users.messages.get({
      userId: 'me',
      id: msg.id,
      format: 'full'
    });
    const body = msgRes.data.payload?.body?.data;
    if (body) {
      bodies.push(Buffer.from(body, 'base64').toString());
    }
  }

  // Use LLM to analyze tone
  return `Learned personality from ${bodies.length} emails`;
}

export const gmailPlugin: ChannelPlugin<GmailAccount> = {
  id: "gmail",
  meta: {
    ...meta,
  },
  capabilities: {
    chatTypes: ["direct"],
    reactions: false,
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
              clientId: { type: "string" },
              clientSecret: { type: "string" },
              refreshToken: { type: "string" },
              personalityPrompt: { type: "string" },
              learnFromReplies: { type: "boolean" },
              enabled: { type: "boolean" }
            }
          }
        }
      }
    }
  }),
  config: {
    listAccountIds: (cfg: Config) => listAccountIds(cfg, "gmail"),
    resolveAccount: (cfg: Config, accountId: string) => resolveAccount({ cfg, accountId, section: "gmail" }) as GmailAccount,
    defaultAccountId: (cfg: Config) => resolveDefaultAccountId(cfg, "gmail"),
    setAccountEnabled: ({ cfg, accountId, enabled }: { cfg: Config; accountId: string; enabled: boolean }) =>
      setAccountEnabledInConfigSection({
        cfg,
        sectionKey: "gmail",
        accountId,
        enabled,
      }),
    deleteAccount: ({ cfg, accountId }: { cfg: Config; accountId: string }) =>
      deleteAccountFromConfigSection({
        cfg,
        sectionKey: "gmail",
        accountId,
      }),
    isConfigured: (account: GmailAccount) => Boolean(account.config.clientId && account.config.refreshToken),
    describeAccount: (account: GmailAccount) => ({
      accountId: account.accountId,
      name: account.name,
      enabled: account.enabled,
      configured: Boolean(account.config.clientId && account.config.refreshToken),
    }),
  },
  actions: {
    listActions: () => ["send"],
    handleAction: async ({ action, params, cfg, accountId }: { action: string; params: any; cfg: Config; accountId?: string }) => {
      if (action === "send") {
        const to = readStringParam(params, "to", { required: true });
        const subject = readStringParam(params, "subject", { required: true });
        const body = readStringParam(params, "body", { required: true });
        const account = resolveAccount({ cfg, accountId: accountId || DEFAULT_ACCOUNT_ID, section: "gmail" }) as GmailAccount;
        await sendEmail(account, to, subject, body);
        return { success: true };
      }
      return { success: false };
    },
  },
  skills: {
    "gmail.learn-personality": {
      description: "Learn personality from past emails",
      parameters: {
        type: "object",
        properties: {
          accountId: { type: "string" }
        }
      },
      execute: async ({ accountId }: { accountId?: string }) => {
        const cfg = {}; // get config
        const account = resolveAccount({ cfg, accountId: accountId || DEFAULT_ACCOUNT_ID, section: "gmail" }) as GmailAccount;
        return await learnPersonality(account);
      }
    },
    "gmail.process-work-emails": {
      description: "Process work emails, split by customer, aware of channels",
      parameters: {
        type: "object",
        properties: {
          accountId: { type: "string" }
        }
      },
      execute: async ({ accountId }: { accountId?: string }) => {
        // Fetch unread emails
        const cfg = {};
        const account = resolveAccount({ cfg, accountId: accountId || DEFAULT_ACCOUNT_ID, section: "gmail" }) as GmailAccount;
        const oauth2Client = new google.auth.OAuth2(account.config.clientId, account.config.clientSecret);
        oauth2Client.setCredentials({ refresh_token: account.config.refreshToken });
        const gmail = google.gmail({ version: 'v1', auth: oauth2Client });

        const res = await gmail.users.messages.list({ userId: 'me', q: 'is:unread' });
        const messages = res.data.messages || [];

        const packages: Packages = {};
        for (const msg of messages.slice(0, 10)) { // Limit for demo
          const msgData = await gmail.users.messages.get({ userId: 'me', id: msg.id });
          const headers = msgData.data.payload?.headers || [];
          const from = headers.find((h: any) => h.name === 'From')?.value || '';
          const subject = headers.find((h: any) => h.name === 'Subject')?.value || '';
          const body = msgData.data.snippet || '';

          // Identify customer
          const customer = await identifyCustomer(from, subject, body);
          if (!packages[customer]) packages[customer] = [];
          packages[customer].push({ from, subject, body });

          // Mark as read
          await gmail.users.messages.modify({ userId: 'me', id: msg.id, requestBody: { removeLabelIds: ['UNREAD'] } });
        }

        return { packages, channels: await getCustomerChannels() };
      }
    }
  }
};