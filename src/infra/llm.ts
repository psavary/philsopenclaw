import { prompt } from '@clack/prompts';

export interface LLMClient {
  generate(prompt: string): Promise<string>;
}

class OllamaClient implements LLMClient {
  constructor(private options: { model: string }) {}
  async generate(prompt: string): Promise<string> {
    // Placeholder: Implement Ollama call
    return `Local response to: ${prompt}`;
  }
}

class OpenAIClient implements LLMClient {
  constructor(private options: { model: string }) {}
  async generate(prompt: string): Promise<string> {
    // Placeholder: Implement OpenAI call
    return `Cloud response to: ${prompt}`;
  }
}

export async function createLLMClient(options: { context?: string; interactive?: boolean }): Promise<LLMClient> {
  const { context, interactive } = options;
  let model = 'llama-3.1'; // Default local
  if (interactive || (context && context.includes('complex'))) {
    const choice = await prompt.select({
      message: 'Choose LLM for this task:',
      options: [
        { value: 'llama-3.1', label: 'Local (secure, private)' },
        { value: 'gpt-4o', label: 'Cloud (advanced, less private)' }
      ]
    });
    model = choice as string;
  }
  // Security: Force local for sensitive contexts
  if (context && context.includes('migros')) model = 'llama-3.1';
  return model === 'llama-3.1' ? new OllamaClient({ model }) : new OpenAIClient({ model });
}