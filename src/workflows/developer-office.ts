import { createWorkflow } from 'openclaw/lobster';
import { createLLMClient } from '../infra/llm.js';

export const developerOfficeWorkflow = createWorkflow({
  name: 'Developer Office Manager Workflow',
  steps: [
    {
      name: 'Aggregate Communications',
      action: async () => {
        const emails = await skill('gmail.search', { query: 'unread' });
        const slack = await skill('slack.messages', { channel: 'general' });
        const whatsapp = await skill('whatsapp.messages');
        const teams = await skill('msteams.messages');
        const calendar = await skill('google-calendar.events', { days: 1 });
        return { emails, slack, whatsapp, teams, calendar };
      }
    },
    {
      name: 'Follow Links to Project Management',
      action: async (data) => {
        const links = extractLinks(data.emails);
        const projectData = [];
        for (const link of links) {
          const content = await skill('web-browse.browse', { url: link });
          projectData.push(content);
        }
        return { ...data, projectData };
      }
    },
    {
      name: 'Create Action Plan',
      action: async (data: any) => {
        const llm = await createLLMClient({ context: 'planning', interactive: true });
        const plan = await llm.generate(`Create action plan from: ${JSON.stringify(data)}`);
        return { ...data, plan };
      }
    },
    {
      name: 'Process Messages (Interactive)',
      action: async (data) => {
        for (const msg of data.emails) {
          const draft = await llm.generate(`Draft reply to: ${msg.content}`);
          const approved = await approve(`Review reply: ${draft}`, { voice: true }); // Interactive with optional voice
          if (approved) {
            await skill('gmail.reply', { id: msg.id, reply: draft });
          }
        }
        // Similar for other channels
      }
    },
    {
      name: 'Code on Tickets (Interactive)',
      action: async (data) => {
        const tickets = extractTickets(data.projectData);
        for (const ticket of tickets) {
          const fix = await skill('github-code.propose_fix', { repo: ticket.repo, issue: ticket.id });
          const approved = await approve(`Review commit: ${fix}`); // Interactive approval
          if (approved) {
            await skill('github-code.commit', { repo: ticket.repo, fix });
          }
        }
      }
    }
  ],
  approval: true // Require approval at each step
});