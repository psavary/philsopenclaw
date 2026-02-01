import { createWorkflow } from 'openclaw/lobster';
import { prompt } from '@clack/prompts';

export const pathfinderSetupWorkflow = createWorkflow({
  name: 'Pathfinder Setup Workflow',
  description: 'Interactive setup for Pathfinder: enables extensions, configures accounts, opens tabs.',
  steps: [
    {
      name: 'Enable Required Extensions',
      action: async () => {
        const enableLobster = await prompt.confirm({ message: 'Enable Lobster workflows?' });
        if (enableLobster) {
          await skill('config.set', { key: 'extensions.lobster.enabled', value: true });
        }
        const enableGmail = await prompt.confirm({ message: 'Enable Gmail extension?' });
        if (enableGmail) {
          await skill('config.set', { key: 'extensions.gmail.enabled', value: true });
        }
        const enableSlack = await prompt.confirm({ message: 'Enable Slack extension?' });
        if (enableSlack) {
          await skill('config.set', { key: 'extensions.slack.enabled', value: true });
        }
        const enableWhatsApp = await prompt.confirm({ message: 'Enable WhatsApp extension?' });
        if (enableWhatsApp) {
          await skill('config.set', { key: 'extensions.whatsapp.enabled', value: true });
        }
        return { extensionsEnabled: true };
      }
    },
    {
      name: 'Configure Gmail Account',
      action: async () => {
        const email = await prompt.text({ message: 'Enter Gmail email:' });
        const password = await prompt.password({ message: 'Enter Gmail password (for browser mode):' });
        await skill('config.set', { key: 'channels.gmail.accounts.default.email', value: email });
        await skill('config.set', { key: 'channels.gmail.accounts.default.password', value: password });
        await skill('config.set', { key: 'channels.gmail.accounts.default.browserMode', value: true });
        return { gmailConfigured: true };
      }
    },
    {
      name: 'Configure Slack Account',
      action: async () => {
        const email = await prompt.text({ message: 'Enter Slack email:' });
        const password = await prompt.password({ message: 'Enter Slack password:' });
        const workspace = await prompt.text({ message: 'Enter Slack workspace:' });
        await skill('config.set', { key: 'channels.slack.accounts.default.email', value: email });
        await skill('config.set', { key: 'channels.slack.accounts.default.password', value: password });
        await skill('config.set', { key: 'channels.slack.accounts.default.workspace', value: workspace });
        await skill('config.set', { key: 'channels.slack.accounts.default.browserMode', value: true });
        return { slackConfigured: true };
      }
    },
    {
      name: 'Configure WhatsApp Account',
      action: async () => {
        await skill('config.set', { key: 'channels.whatsapp.accounts.default.browserMode', value: true });
        console.log('WhatsApp configured for browser mode. Scan QR in opened tab.');
        return { whatsappConfigured: true };
      }
    },
    {
      name: 'Open Setup Tabs',
      action: async () => {
        await skill('run-terminal', { command: './scripts/morning-tabs.sh' });
        return { tabsOpened: true };
      }
    },
    {
      name: 'Test Connections',
      action: async () => {
        const testGmail = await prompt.confirm({ message: 'Test Gmail connection?' });
        if (testGmail) {
          await skill('gmail.search', { query: 'test' });
        }
        const testSlack = await prompt.confirm({ message: 'Test Slack connection?' });
        if (testSlack) {
          await skill('slack.messages', { channel: 'general' });
        }
        const testWhatsApp = await prompt.confirm({ message: 'Test WhatsApp connection?' });
        if (testWhatsApp) {
          await skill('whatsapp.messages');
        }
        return { testsRun: true };
      }
    },
    {
      name: 'Final Instructions',
      action: async () => {
        console.log('Setup complete. Run `openclaw lobster run pathfinder` to start.');
        return { setupComplete: true };
      }
    }
  ]
});