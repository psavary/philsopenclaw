import { createWorkflow } from 'openclaw/lobster';
import { createLLMClient } from '../infra/llm.js';

export const pathfinderWorkflow = createWorkflow({
  name: 'Pathfinder Workflow (Cautious, Private)',
  description: 'Reads and summarizes from WhatsApp, Gmail, Slack; sets up browser tabs and scripts. No sending, local LLM preferred.',
  steps: [
    {
      name: 'Setup Browser Tabs',
      action: async () => {
        // Open URLs for setup
        await skill('run-terminal', { command: './scripts/morning-tabs.sh' });
        return { setup: 'Tabs opened' };
      }
    },
    {
      name: 'Read Gmail (Private)',
      action: async () => {
        const llm = await createLLMClient({ context: 'private', interactive: false });
        const emails = await skill('gmail.search', { query: 'unread' });
        const summary = await llm.generate(`Summarize private emails: ${JSON.stringify(emails)}`);
        return { emails, summary };
      }
    },
    {
      name: 'Read Slack (Private)',
      action: async () => {
        const llm = await createLLMClient({ context: 'private', interactive: false });
        const messages = await skill('slack.messages', { channel: 'general' });
        const summary = await llm.generate(`Summarize private Slack messages: ${JSON.stringify(messages)}`);
        return { slack: messages, summary };
      }
    },
    {
      name: 'Read WhatsApp (Private)',
      action: async () => {
        const llm = await createLLMClient({ context: 'private', interactive: false });
        const messages = await skill('whatsapp.messages');
        const summary = await llm.generate(`Summarize private WhatsApp messages: ${JSON.stringify(messages)}`);
        return { whatsapp: messages, summary };
      }
    },
    {
      name: 'Final Summary',
      action: async (data: any) => {
        const llm = await createLLMClient({ context: 'summary', interactive: true }); // Allow choice for summary
        const fullSummary = await llm.generate(`Combine summaries: ${JSON.stringify(data)}`);
        return { ...data, fullSummary };
      }
    }
  ]
});