import type { OutputDestination, TemplateName, Tone, ValidationResult } from '../types.js';

const VALID_TEMPLATES: TemplateName[] = ['monthly-report', 'sprint-summary', 'release-notes', 'weekly-check'];
const VALID_TONES: Tone[] = ['formal', 'casual', 'technical'];

export interface ValidationInputs {
  githubRepositories: string;
  slackChannels: string;
  outputs: string;
  period?: string;
  startDate?: string;
  endDate?: string;
  template?: string;
  tone?: string;
  notificationSlackChannel?: string;
  slackBotToken?: string;
  slackTeamId?: string;
  notionDatabaseId?: string;
  notionToken?: string;
  anthropicApiKey?: string;
  claudeCodeOauthToken?: string;
}

export function validateInputs(inputs: ValidationInputs): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  // At least one data source
  if (!inputs.githubRepositories && !inputs.slackChannels) {
    errors.push("At least one data source must be specified: 'github_repositories' or 'slack_channels'");
  }

  // At least one output
  if (!inputs.outputs) {
    errors.push("The 'outputs' parameter is required (e.g., 'slack', 'notion', or 'slack,notion')");
  }

  const outputsList = parseOutputs(inputs.outputs);

  // Slack output requirements
  if (outputsList.includes('slack')) {
    if (!inputs.notificationSlackChannel) {
      errors.push("Slack output requires 'notification_slack_channel' parameter");
    }
    if (!inputs.slackBotToken) {
      errors.push("Slack output requires 'slack_bot_token' parameter");
    }
    if (!inputs.slackTeamId) {
      errors.push("Slack output requires 'slack_team_id' parameter");
    }
  }

  // Notion output requirements
  if (outputsList.includes('notion')) {
    if (!inputs.notionDatabaseId) {
      errors.push("Notion output requires 'notion_database_id' parameter");
    }
    if (!inputs.notionToken) {
      errors.push("Notion output requires 'notion_token' parameter");
    }
  }

  // Slack source requirements
  if (inputs.slackChannels) {
    if (!inputs.slackBotToken) {
      errors.push("Slack data source requires 'slack_bot_token' parameter");
    }
    if (!inputs.slackTeamId) {
      errors.push("Slack data source requires 'slack_team_id' parameter");
    }
  }

  // Claude Code auth
  if (!inputs.anthropicApiKey && !inputs.claudeCodeOauthToken) {
    errors.push("Either 'anthropic_api_key' or 'claude_code_oauth_token' must be provided");
  }

  // Period vs start_date/end_date
  if (inputs.period && (inputs.startDate || inputs.endDate)) {
    warnings.push("Both 'period' and 'start_date/end_date' specified. 'start_date/end_date' will take precedence.");
  }

  if (inputs.startDate && !inputs.endDate) {
    errors.push("'end_date' must be specified when 'start_date' is provided");
  }
  if (!inputs.startDate && inputs.endDate) {
    errors.push("'start_date' must be specified when 'end_date' is provided");
  }

  // Template
  if (inputs.template && !VALID_TEMPLATES.includes(inputs.template as TemplateName)) {
    errors.push(`Invalid template: '${inputs.template}'. Valid options: ${VALID_TEMPLATES.join(', ')}`);
  }

  // Tone
  if (inputs.tone && !VALID_TONES.includes(inputs.tone as Tone)) {
    errors.push(`Invalid tone: '${inputs.tone}'. Valid options: ${VALID_TONES.join(', ')}`);
  }

  return { valid: errors.length === 0, errors, warnings };
}

export function parseOutputs(outputs: string): OutputDestination[] {
  return outputs
    .split(',')
    .map(o => o.trim())
    .filter((o): o is OutputDestination => o === 'slack' || o === 'notion');
}
