# OpenClaw Quick Setup Guide

## For LLM Consumption

1. **Install**: `git clone repo && pnpm install`
2. **Config**: Set OAuth for Google services
3. **Extensions**: Enable twitter, finance, memory-lancedb
4. **Test**: `pnpm test` for unit tests, `openclaw gateway run --dev` for integration
5. **Run**: `openclaw gateway run`
6. **Use**: `openclaw agent --message "Summarize day"`

## User Actions
- Obtain API keys for Twitter (browser), Finance (free)
- Set up customer profiles: migros.ch, etc.
- Approve all automations
- Enable services gradually via config