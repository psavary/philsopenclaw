import * as vscode from 'vscode';
import { exec } from 'child_process';

export function activate(context: vscode.ExtensionContext) {
  // Listen for OpenClaw commands
  vscode.commands.registerCommand('openclaw.receiveMessage', async (message: string) => {
    // Process task (e.g., handle Slack/ticket)
    const llm = createLLMClient();
    const response = await llm.generate(`Process task: ${message}`);
    vscode.window.showInformationMessage(`VSCode Agent: ${response}`);
    // Optionally, execute actions like creating tickets
  });

  // Trigger from OpenClaw CLI
  context.subscriptions.push(vscode.commands.registerCommand('openclaw.trigger', () => {
    exec('openclaw message send vscode "handle task"', (err, stdout) => {
      vscode.window.showInformationMessage(stdout);
    });
  }));
}

function createLLMClient() {
  // Placeholder for LLM integration
  return {
    generate: async (prompt: string) => `Processed: ${prompt}`
  };
}