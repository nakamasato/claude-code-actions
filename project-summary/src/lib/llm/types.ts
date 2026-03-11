export interface LLMClient {
  generateSummary(prompt: string, systemPrompt: string): Promise<string>;
}

export interface LLMConfig {
  provider: 'anthropic' | 'openai';
  apiKey: string;
  model?: string;
}
