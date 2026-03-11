// Template names
export type TemplateName = 'monthly-report' | 'sprint-summary' | 'release-notes' | 'weekly-check';

// Output tones
export type Tone = 'formal' | 'casual' | 'technical';

// Output destinations
export type OutputDestination = 'slack' | 'notion';

// LLM providers
export type LLMProvider = 'anthropic' | 'openai';

// Date range result from period parsing
export interface DateRange {
  startDate: string;  // YYYY-MM-DD
  endDate: string;    // YYYY-MM-DD
  startTimestamp: string; // ISO 8601
  endTimestamp: string;   // ISO 8601
  periodDescription: string;
}

// GitHub data structures
export interface PullRequest {
  number: number;
  title: string;
  body: string;
  created_at: string;
  merged_at: string;
  author: string;
  labels: string[];
}

export interface Issue {
  number: number;
  title: string;
  body: string;
  created_at: string;
  closed_at: string;
  author: string;
  labels: string[];
}

export interface RepositoryData {
  name: string;
  pull_requests: PullRequest[];
  issues: Issue[];
}

export interface GitHubData {
  period: string;
  start_date: string;
  end_date: string;
  repositories: RepositoryData[];
}

// Slack data structures
export interface SlackReaction {
  name: string;
  count: number;
  users: string[];
}

export interface SlackReply {
  ts: string;
  user: string;
  text: string;
}

export interface SlackMessage {
  ts: string;
  user: string;
  text: string;
  thread_ts: string | null;
  reply_count: number;
  replies: SlackReply[];
  reactions: SlackReaction[];
}

export interface ChannelData {
  id: string;
  name: string;
  messages: SlackMessage[];
  error?: string;
}

export interface SlackData {
  channels: ChannelData[];
  period: {
    start: string;
    end: string;
  };
}

// Template structures
export interface CategoryConfig {
  name: string;
  keywords: string[];
  description: string;
  emoji?: string;
  important?: boolean;
  priority?: string;
}

export interface TemplateConfig {
  name: string;
  description: string;
  language: string;
  tone: string;
  system_prompt: string;
  slack_output_format: string;
  notion_title_format: string;
  notion_output_format: string;
  categories: CategoryConfig[];
  analysis_guidelines?: Record<string, unknown>;
}

// Validation
export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

// MCP config
export interface McpServerConfig {
  command: string;
  args: string[];
  env: Record<string, string>;
}

export interface McpConfig {
  mcpServers: Record<string, McpServerConfig>;
}

// Prompt builder options
export interface PromptBuildOptions {
  templateName: string;
  language: string;
  tone: string;
  systemPrompt: string;
  slackOutputFormat: string;
  notionTitleFormat: string;
  notionOutputFormat: string;
  githubDataFile?: string;
  slackDataFile?: string;
  periodDescription: string;
  startDate: string;
  endDate: string;
  outputs: OutputDestination[];
  notificationSlackChannel?: string;
  notionDatabaseId?: string;
}

// Collected data for LLM
export interface CollectedData {
  github?: GitHubData;
  slack?: SlackData;
}

// LLM client interface
export interface LLMClient {
  generateSummary(prompt: string, systemPrompt: string): Promise<string>;
}

// LLM config
export interface LLMConfig {
  provider: LLMProvider;
  apiKey: string;
  model?: string;
}

// Block Kit types (subset)
export interface MarkdownBlock {
  type: 'markdown';
  text: string;
}

export interface DividerBlock {
  type: 'divider';
}

export type SlackBlock = MarkdownBlock | DividerBlock;
