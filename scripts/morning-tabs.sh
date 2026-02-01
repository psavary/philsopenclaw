#!/bin/bash
# Morning Tabs Script
# Opens all necessary browser tabs for OpenClaw automation

BROWSER="Google Chrome"  # Change to your browser: "Firefox", "Safari", etc.

# Gmail
open -a "$BROWSER" "https://mail.google.com"

# Slack
open -a "$BROWSER" "https://app.slack.com"

# Teams
open -a "$BROWSER" "https://teams.microsoft.com"

# Jira
open -a "$BROWSER" "https://yourcompany.atlassian.net"  # Replace with your Jira URL

# WhatsApp Web
open -a "$BROWSER" "https://web.whatsapp.com"

# YouTrack (if used)
# open -a "$BROWSER" "https://yourcompany.youtrack.cloud"

echo "All tabs opened. Ensure you are logged in to each service."