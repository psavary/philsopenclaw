# Comprehensive OpenClaw Setup Guide

This guide covers all steps to set up and test the OpenClaw integrations for personal and work automation, including Gmail, Slack, WhatsApp, Twitter, Google Calendar, web browsing, finance, job automation, Google Docs, GitHub code, voice, multi-agent system, and VSCode interaction.

## Prerequisites
- Mac M4 Max 128GB or compatible hardware
- Node.js 22+
- Git access
- Test accounts for services (e.g., dummy Gmail, Slack workspace)
- Hetzner account for cloud deployment (optional)

## API Key Acquisition

### Gmail
- Go to [Google Cloud Console](https://console.cloud.google.com/).
- Create a project, enable Gmail API.
- Create OAuth 2.0 credentials (Client ID/Secret).
- Store in `~/.openclaw/credentials/gmail.json`: `{"client_id": "your_id", "client_secret": "your_secret"}`.
- For multiple accounts, create separate projects/credentials.

### Gmail Multiple Accounts and Personality
- OpenClaw supports multiple Gmail accounts with personalized agents.
- Configure each account in `openclaw.json`:
  ```json
  "channels": {
    "gmail": {
      "accounts": {
        "personal": {
          "clientId": "personal_client_id",
          "clientSecret": "personal_client_secret",
          "refreshToken": "personal_refresh_token",
          "personalityPrompt": "You are a friendly personal assistant.",
          "learnFromReplies": true,
          "enabled": true
        },
        "work": {
          "clientId": "work_client_id",
          "clientSecret": "work_client_secret",
          "refreshToken": "work_refresh_token",
          "personalityPrompt": "You are a professional business communicator.",
          "learnFromReplies": true,
          "enabled": true
        }
      }
    }
  }
  ```
- **Personality Learning**: Set `learnFromReplies: true` to have the agent read your past sent emails and learn your tone.
- **Style Analysis**: For composing replies, the agent analyzes incoming emails for formal/casual style and prompts you to choose the response style.

### Slack
- Visit [Slack API](https://api.slack.com/apps).
- Create an app, add bot token scopes (chat:write, etc.).
- Install to workspace, get Bot User OAuth Token.
- Store in `~/.openclaw/credentials/slack.json`: `{"bot_token": "xoxb-your-token"}`.

### WhatsApp
- Browser-based integration for impersonation.
- Configure in `openclaw.json`:
  ```json
  "channels": {
    "whatsapp": {
      "accounts": {
        "default": {
          "browserMode": true,
          "enabled": true
        }
      }
    }
  }
  ```
- Uses Puppeteer for WhatsApp Web; keep browser open for session persistence.

### Teams
- Browser-based integration for Microsoft Teams.
- Configure in `openclaw.json`:
  ```json
  "channels": {
    "teams": {
      "accounts": {
        "work": {
          "email": "user@company.com",
          "password": "your_password",
          "tenant": "company.onmicrosoft.com",
          "enabled": true
        }
      }
    }
  }
  ```
- Uses Puppeteer for login and messaging.

### Jira/YouTrack
- Browser-based ticket reading.
- Use skills: `jira.read-ticket` or `youtrack.read-ticket`.
- Configure credentials in skill parameters.

### Google Calendar/Docs
- Use same Gmail OAuth credentials.

### Finance (Alpha Vantage/CoinGecko)
- [Alpha Vantage](https://www.alphavantage.co/): Free API key.
- [CoinGecko](https://www.coingecko.com/en/api): Free tier.
- Store in `~/.openclaw/credentials/finance.json`: `{"alpha_key": "your_key", "coingecko_key": "your_key"}`.

### GitHub
- Use personal access token from [GitHub Settings](https://github.com/settings/tokens).
- Store in `~/.openclaw/credentials/github.json`: `{"token": "ghp_your_token"}`.

### Voice (Twilio)
- Same as WhatsApp.

## Installation
1. Fork and clone the repo: `git clone https://github.com/yourusername/openclaw.git`
2. Install dependencies: `pnpm install`
3. Build: `pnpm build`

## Configuration
1. Create config file: `~/.openclaw/openclaw.json`
   ```json
   {
     "channels": {
       "gmail": { "enabled": false },
       "slack": { "enabled": false },
       "whatsapp": { "enabled": false },
       "twitter": { "enabled": false }
     },
     "extensions": {
       "google-calendar": { "enabled": false },
       "web-browse": { "enabled": false },
       "memory-lancedb": { "enabled": false },
       "finance": { "enabled": false },
       "job-automation": { "enabled": false },
       "google-docs": { "enabled": false },
       "github-code": { "enabled": false },
       "voice-call": { "enabled": false },
       "vscode": { "enabled": false }
     },
     "agents": {
       "defaults": { "model": "gpt-4o" },
       "specialized": {
         "finance": { "model": "gpt-4o", "prompt": "You are a finance expert." },
         "code": { "model": "gpt-5.2", "prompt": "You are a coding assistant." }
       }
     }
   }
   ```

## Agent Setup and Connection

### Connecting Agents
1. **Enable Extensions**: Use `openclaw config set extensions.<name>.enabled true`.
2. **Authenticate**: Run `openclaw login <service>` for OAuth-based services.
3. **Test Connection**: `openclaw channels status --probe` to verify.

### Assigning Tasks to Agents
- **Via CLI**: `openclaw agent --message "Summarize emails" --agent finance` (assigns to finance agent).
- **Workflows**: Use Lobster: `openclaw lobster run developer-office` (full automation), `openclaw lobster run pathfinder` (cautious reading/summarizing), or `openclaw lobster run pathfinder-setup` (interactive setup).
- **Specialized Agents**: Configure in config, call with `--agent <name>`.

## Local Knowledge Base Setup
For private storage on your Mac:
1. Run `./scripts/setup-lancedb-local.sh`
2. Configures LanceDB at `~/.openclaw/lancedb`
3. Enable in `openclaw.json`: `"extensions": { "memory-lancedb": { "enabled": true, "path": "~/.openclaw/lancedb" } }`

## Morning Browser Tabs Setup
To prepare browser sessions for automation:
1. Run `./scripts/morning-tabs.sh` to open all necessary tabs (Gmail, Slack, Teams, Jira, WhatsApp Web).
2. Log in to each service.
3. Bots use persistent browser profiles to maintain sessions without special IDs.

## Hetzner Setup
1. Create Hetzner Cloud account at [Hetzner](https://www.hetzner.com/).
2. Launch a CX11 server (Ubuntu, 2GB RAM, ~$4/month).
3. SSH into server: `ssh root@your-server-ip`.
4. Run cloud deployment: `./scripts/deploy-lancedb-cloud.sh <server_ip> <ssh_key>`

### Cost Projection for Hetzner
- **CX11 (Shared vCPU, 2GB RAM, 20TB traffic)**: €3.85/month (~$4.20 USD)
- **CX21 (2 vCPUs, 4GB RAM)**: €5.83/month if more performance needed
- **Storage**: 40GB included; extra €0.50/GB/month
- **Total for knowledge base**: ~$4-6/month for basic setup
- **Syncing**: Free via rsync over SSH

### Syncing Mechanism
- Use `./scripts/sync-lancedb.sh <direction> <server_ip> <ssh_key>` to sync between local and cloud.
- Directions: `local-to-cloud` or `cloud-to-local`.
- Runs rsync for efficient incremental sync.
4. Install Node.js: `curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash - && sudo apt-get install -y nodejs`.
5. Clone repo: `git clone https://github.com/yourusername/openclaw.git`.
6. Install: `pnpm install && pnpm build`.
7. Configure: Copy `~/.openclaw/` from local or set up credentials.
8. Run: `openclaw gateway run --bind 0.0.0.0 --port 18789`.
9. Firewall: Allow port 18789 in Hetzner console.

## Connecting from Local Machine
1. **SSH Tunnel**: `ssh -L 18789:localhost:18789 root@your-server-ip` (forwards local port to Hetzner).
2. **Access**: Open `http://localhost:18789` in browser for web UI.
3. **CLI**: Use `openclaw` locally, but point to remote via config: `"gateway": {"remote": "http://your-server-ip:18789"}`.

## Wiring Agents Together
- **Routing**: Agents communicate via `src/routing/`, routing messages to specialized agents based on content (e.g., finance keywords to finance agent).
- **Multi-Agent**: Use overviewer agent (`src/commands/agent-overviewer.ts`) to coordinate: `openclaw agent --message "Coordinate tasks" --agent overviewer`.
- **Hooks**: Set up `src/hooks/` for auto-triggers (e.g., email arrival triggers workflow).
- **Shared Memory**: Use `memory-lancedb` for agents to share context.

## User Actions for Each Integration

### Gmail
1. Create test Gmail account.
2. Run `openclaw login gmail` for OAuth.
3. Enable: `openclaw config set channels.gmail.enabled true`

### Slack
1. Create Slack app at api.slack.com, get bot token.
2. Run `openclaw login slack`.
3. Enable: `openclaw config set channels.slack.enabled true`

### WhatsApp
1. Use WhatsApp Web.
2. Run `openclaw login whatsapp`.
3. Enable: `openclaw config set channels.whatsapp.enabled true`

### Twitter
1. Use browser account.
2. Run `openclaw login twitter`.
3. Enable: `openclaw config set channels.twitter.enabled true`

### Google Calendar
1. OAuth via `openclaw login gmail`.
2. Enable: `openclaw config set extensions.google-calendar.enabled true`

### Web Browsing
1. No auth needed.
2. Enable: `openclaw config set extensions.web-browse.enabled true`

### Memory (RAG)
1. Set customer profiles in config.
2. Enable: `openclaw config set extensions.memory-lancedb.enabled true`

### Finance
1. Get free API keys from Alpha Vantage/CoinGecko.
2. Store in `~/.openclaw/credentials/finance.json`.
3. Enable: `openclaw config set extensions.finance.enabled true`

### Job Automation
1. No auth needed (browser-based).
2. Enable: `openclaw config set extensions.job-automation.enabled true`

### Google Docs
1. OAuth via `openclaw login gmail`.
2. Enable: `openclaw config set extensions.google-docs.enabled true`

### GitHub Code
1. OAuth via GitHub.
2. Enable: `openclaw config set extensions.github-code.enabled true`

### Voice
1. Get Twilio credentials.
2. Store in `~/.openclaw/credentials/twilio.json`.
3. Enable: `openclaw config set extensions.voice-call.enabled true`

### VSCode
1. Install extension from `extensions/vscode/`.
2. Enable: `openclaw config set extensions.vscode.enabled true`

## Testing Each Integration

### Gmail
- Command: `openclaw agent --message "Check Gmail for unread emails"`
- Expected: Summarizes emails.

### Slack
- Command: `openclaw message send slack "#test" "Hello"`
- Expected: Message sent.

### WhatsApp
- Command: `openclaw message send whatsapp "1234567890" "Test"`
- Expected: Message sent.

### Twitter
- Command: `openclaw message send twitter "Post test"`
- Expected: Tweet posted.

### Google Calendar
- Command: `openclaw agent --message "Summarize today's calendar"`
- Expected: Event summary.

### Web Browsing
- Command: `openclaw agent --message "Browse https://news.com and summarize"`
- Expected: News summary.

### Memory (RAG)
- Command: `openclaw agent --message "Search migros.ch contracts"`
- Expected: Relevant docs.

### Finance
- Command: `openclaw agent --message "Analyze BTC price"`
- Expected: Strategy advice.

### Job Automation
- Command: `openclaw agent --message "Apply to job at linkedin.com/job/123"`
- Expected: Application submitted (with approval).

### Google Docs
- Command: `openclaw agent --message "Edit doc 123 with 'New text'"`
- Expected: Doc updated (with approval).

### GitHub Code
- Command: `openclaw agent --message "Review PR in user/repo#123"`
- Expected: Code review.

### Voice
- Command: Call Twilio number and speak.
- Expected: Voice response.

### VSCode
- Command: `openclaw message send vscode "Handle ticket: urgent bug"`
- Expected: VSCode agent processes task.

## Workflows

### Developer Office Manager Workflow
1. Enable Lobster: `openclaw config set extensions.lobster.enabled true`
2. Run workflow: `openclaw lobster run developer-office`
3. Test: `openclaw agent --message "Start developer workflow"`

This workflow aggregates communications, follows links, creates action plans, processes messages, and codes on tickets.

### Pathfinder Workflow (Cautious, Private)
1. Enable Lobster: `openclaw config set extensions.lobster.enabled true`
2. Run workflow: `openclaw lobster run pathfinder`
3. Test: `openclaw agent --message "Run pathfinder"`

This workflow sets up browser tabs, reads and summarizes from WhatsApp/Gmail/Slack using local LLMs, no sending actions.

### Pathfinder Setup Workflow
1. Run workflow: `openclaw lobster run pathfinder-setup`
2. Follow prompts to enable extensions and configure accounts.

This interactive workflow guides you through setting up everything needed for Pathfinder.