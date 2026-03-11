import type { LLMClient, LLMConfig } from './types.js';
import { AnthropicClient } from './anthropic.js';
import { OpenAIClient } from './openai.js';

export function createLLMClient(config: LLMConfig): LLMClient {
  switch (config.provider) {
    case 'anthropic':
      return new AnthropicClient(config.apiKey, config.model);
    case 'openai':
      return new OpenAIClient(config.apiKey, config.model);
    default:
      throw new Error(`Unknown LLM provider: ${config.provider}`);
  }
}

export type { LLMClient, LLMConfig };
