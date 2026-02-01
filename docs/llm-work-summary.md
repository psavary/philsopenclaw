# OpenClaw Development Summary (LLM-Optimized)

## Overview
This document summarizes the OpenClaw project development, including implemented features, intents, workflows, and changes. It serves as a redundant check for agents, ensuring consistency and completeness. Updated with each major change.

**Last Updated**: 1 February 2026  
**Current State**: WhatsApp updated to browser mode, morning tabs script created, background browser support added, persistent browser profiles implemented for browser-based extensions.

## Project Intent
OpenClaw is a TypeScript-based AI assistant framework for personal automation. It integrates communication channels (Gmail, Slack, WhatsApp, etc.), services (Calendar, Docs, GitHub), and tools (RAG memory, workflows) to automate tasks with user approval. Focus: privacy, cost-efficiency, modularity.

Key Goals:
- Centralize communications for daily summaries/plans.
- Enable multi-agent systems with personalities.
- Support low-key integrations (e.g., browser-based to avoid visibility).
- Leverage external knowledge (e.g., ChatGPT projects) via vector databases.
- Provide local/cloud deployment options.

## Implemented Features

### 1. Communication Channels
- **Gmail**: Recreated extension with multiple accounts, personality learning, style analysis, work email processing (split by customer, channel awareness).
  - Skills: `gmail.process-work-emails` for categorizing emails and retrieving customer channels.
  - Intent: Organize work emails by customer with awareness of preferred communication channels.
- **Slack**: Enhanced with browser mode for low-key usage.
  - Browser-based sending to impersonate user without API visibility.
  - Config: `browserMode: true` + email/password/workspace.
  - Intent: Discreet integration avoiding admin alerts.
- **WhatsApp**: Updated to browser mode for impersonation.
  - Uses Puppeteer for WhatsApp Web, maintains session.
  - Config: `browserMode: true` in account.
  - Intent: Low-visibility messaging without API costs.
- **Teams**: New browser-based extension for Microsoft Teams messaging.
  - Uses Puppeteer for login and sending messages.
  - Intent: Browser-based Teams integration for low-visibility communication.
- **Jira**: New extension for browser-based ticket reading.
  - Skill: `jira.read-ticket` for accessing ticket details.
  - Intent: Read Jira tickets without API setup, using browser automation.
- **Other Channels**: Twitter (browser-based), WhatsApp (Twilio), etc., as per AGENTS.md.

### 2. Knowledge Management (RAG)
- **LanceDB Integration**: Vector database for storing/retrieving knowledge.
  - Separated by metadata (project tags), unified on case-by-case basis.
  - Storage: 10-50MB for 10k chunks; scales efficiently.
  - Intent: Leverage ChatGPT project knowledge across life situations.
- **Deployment**:
  - Local: Mac-based, private.
  - Cloud: Hetzner CX11 (~$4/month), Docker container.
  - Sync: Rsync over SSH for bidirectional backup.

### 3. Workflows and Automation
- **Lobster Workflows**: Multi-step automation with approval gates.
  - **Developer Workflow**: Aggregates data, creates plans, processes interactively.
  - **Pathfinder Workflow**: Cautious, private; reads/summarizes WhatsApp/Gmail/Slack, sets up tabs/scripts. No sending, local LLM preferred.
  - **Pathfinder Setup Workflow**: Interactive setup for Pathfinder, enables extensions, configures accounts, opens tabs.
  - Intent: Mimic daily routines with human oversight, now with interactive LLM selection.
- **Rate Limiting**: Sliding window limiter for channels to prevent abuse.
- **Skills**: Modular tools (e.g., calendar fetch, finance analysis).

### 4. Multi-Agent System
- **Specialized Agents**: Configurable in `openclaw.json` with models/prompts.
  - Example: Finance agent (GPT-4o), code agent (Claude).
  - **Interactive LLM Selection**: Agents prompt for LLM choice per task or workflow run.
  - Intent: Assign tasks to appropriate agents for efficiency, with user control over privacy.
- **Personality Learning**: Agents analyze past communications for tone.
  - Gmail: Reads sent emails; Slack: N/A yet.
  - Style Analysis: Detect formal/casual, prompt user for response style.

### 5. Integrations and Extensions
- **Browser-Based**: For privacy (Twitter posting, Slack messaging).
- **API-Based**: For efficiency (Gmail, Calendar).
- **VSCode Integration**: Delegate tasks to coding environment.
- **Voice**: Local TTS on Mac/Pixel for cost-free audio.

### 6. Daily Workflow Tools
- **Morning Tabs Script**: `scripts/morning-tabs.sh` opens all necessary browser tabs (Gmail, Slack, Teams, Jira, WhatsApp Web) for daily automation.
  - Intent: Streamline morning setup for browser-based tools, enabling persistent sessions without special IDs.
  - Usage: Run `./scripts/morning-tabs.sh` to open tabs in default browser.
- **Persistent Browser Sessions**: Browser-based extensions (WhatsApp, Slack, Teams, Jira) now use `userDataDir` for session persistence.
  - Intent: Maintain login state across runs, avoiding repeated logins and enabling background browser support.
  - Implementation: Per-account temp directories (`/tmp/{channel}-{accountId}`) for isolated sessions.

## Workflows and Processes

### Development Workflow
1. Analyze requirements (e.g., multiple Gmail accounts).
2. Create/modify extensions (e.g., Gmail channel plugin).
3. Update docs (comprehensive-setup.md, explainer.md).
4. Add scripts/tools (deployment, sync).
5. Test integrations (build, lint).
6. Update this summary doc.

### User Setup Workflow
1. Install OpenClaw, enable extensions.
2. Authenticate services (OAuth, API keys).
3. Configure accounts/agents in openclaw.json.
4. Run workflows (e.g., developer-office).
5. Monitor with CLI (`openclaw channels status`).

### Knowledge Base Workflow
1. Export data (e.g., ChatGPT JSON).
2. Import to LanceDB with metadata tags.
3. Query via memory skills in agents/workflows.
4. Sync local/cloud as needed.

## Cost Efficiency
- **Local First**: Use hardware (Mac TTS, local LLMs) ~$0 extra.
- **Free Tiers**: Gmail API, finance APIs.
- **Cloud**: Hetzner CX11 $4/month for knowledge base.
- **Paid**: GPT-4o tier for AI tasks.

## Files Modified/Created
- **Infra**: src/infra/llm.ts (new interactive LLM client).
- **Workflows**: src/workflows/developer-office.ts (updated with interactive LLM), src/workflows/pathfinder.ts (new cautious workflow), src/workflows/pathfinder-setup.ts (new interactive setup workflow).

## Intent Changes and Rationale
- **Initial**: Full integrations for daily automation.
- **Refined**: Browser-based for privacy (Slack low-key), multiple accounts for personalization.
- **Added**: Knowledge base leveraging (ChatGPT projects), separation/unification, customer work splitting, Teams browser integration, Jira ticket reading, WhatsApp browser mode, morning tabs script, persistent browser sessions for background support, interactive LLM selection per task/workflow, pathfinder workflow for cautious private reading/summarizing, pathfinder-setup workflow for guided configuration.
- **Current**: Focus on work email organization by customer with channel awareness, browser-based tools for low-visibility access, daily workflow setup.

## Redundancy Check
This doc ensures agents can verify implementations against intents. If discrepancies found, update accordingly. Next updates: Test persistent browser sessions, implement YouTrack extension, validate customer splitting workflow.