import { describe, it, expect } from 'vitest';
import { validateInputs, parseOutputs } from '../../src/lib/validation.js';

const baseInputs = {
  githubRepositories: 'owner/repo',
  slackChannels: '',
  outputs: 'slack',
  notificationSlackChannel: 'C123',
  slackBotToken: 'xoxb-token',
  slackTeamId: 'T123',
  anthropicApiKey: 'sk-ant-key',
};

describe('validateInputs', () => {
  it('should pass with valid Slack-only config', () => {
    const result = validateInputs(baseInputs);
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('should fail when no data source specified', () => {
    const result = validateInputs({ ...baseInputs, githubRepositories: '', slackChannels: '' });
    expect(result.valid).toBe(false);
    expect(result.errors).toContain("At least one data source must be specified: 'github_repositories' or 'slack_channels'");
  });

  it('should fail when no outputs specified', () => {
    const result = validateInputs({ ...baseInputs, outputs: '' });
    expect(result.valid).toBe(false);
    expect(result.errors).toContain("The 'outputs' parameter is required (e.g., 'slack', 'notion', or 'slack,notion')");
  });

  it('should fail when Slack output missing channel', () => {
    const result = validateInputs({ ...baseInputs, notificationSlackChannel: '' });
    expect(result.valid).toBe(false);
    expect(result.errors).toContain("Slack output requires 'notification_slack_channel' parameter");
  });

  it('should fail when Slack output missing token', () => {
    const result = validateInputs({ ...baseInputs, slackBotToken: '' });
    expect(result.valid).toBe(false);
    expect(result.errors).toContain("Slack output requires 'slack_bot_token' parameter");
  });

  it('should fail when Slack output missing team_id', () => {
    const result = validateInputs({ ...baseInputs, slackTeamId: '' });
    expect(result.valid).toBe(false);
    expect(result.errors).toContain("Slack output requires 'slack_team_id' parameter");
  });

  it('should validate Notion output requirements', () => {
    const result = validateInputs({
      ...baseInputs,
      outputs: 'notion',
    });
    expect(result.valid).toBe(false);
    expect(result.errors).toContain("Notion output requires 'notion_database_id' parameter");
    expect(result.errors).toContain("Notion output requires 'notion_token' parameter");
  });

  it('should pass with valid Notion config', () => {
    const result = validateInputs({
      ...baseInputs,
      outputs: 'notion',
      notionDatabaseId: 'db-123',
      notionToken: 'secret_token',
    });
    expect(result.valid).toBe(true);
  });

  it('should validate Slack data source requirements', () => {
    const result = validateInputs({
      ...baseInputs,
      slackChannels: 'C123',
      slackBotToken: '',
      slackTeamId: '',
    });
    expect(result.valid).toBe(false);
    expect(result.errors).toContain("Slack data source requires 'slack_bot_token' parameter");
    expect(result.errors).toContain("Slack data source requires 'slack_team_id' parameter");
  });

  it('should fail when no auth configured', () => {
    const result = validateInputs({ ...baseInputs, anthropicApiKey: '' });
    expect(result.valid).toBe(false);
    expect(result.errors).toContain("Either 'anthropic_api_key' or 'claude_code_oauth_token' must be provided");
  });

  it('should pass with OAuth token instead of API key', () => {
    const result = validateInputs({ ...baseInputs, anthropicApiKey: '', claudeCodeOauthToken: 'oauth-token' });
    expect(result.valid).toBe(true);
  });

  it('should warn when both period and dates specified', () => {
    const result = validateInputs({ ...baseInputs, period: 'last-month', startDate: '2024-01-01', endDate: '2024-01-31' });
    expect(result.warnings).toContain("Both 'period' and 'start_date/end_date' specified. 'start_date/end_date' will take precedence.");
  });

  it('should fail when only start_date provided', () => {
    const result = validateInputs({ ...baseInputs, startDate: '2024-01-01' });
    expect(result.valid).toBe(false);
    expect(result.errors).toContain("'end_date' must be specified when 'start_date' is provided");
  });

  it('should fail when only end_date provided', () => {
    const result = validateInputs({ ...baseInputs, endDate: '2024-01-31' });
    expect(result.valid).toBe(false);
    expect(result.errors).toContain("'start_date' must be specified when 'end_date' is provided");
  });

  it('should fail with invalid template', () => {
    const result = validateInputs({ ...baseInputs, template: 'invalid-template' });
    expect(result.valid).toBe(false);
    expect(result.errors[0]).toContain('Invalid template');
  });

  it('should fail with invalid tone', () => {
    const result = validateInputs({ ...baseInputs, tone: 'angry' });
    expect(result.valid).toBe(false);
    expect(result.errors[0]).toContain('Invalid tone');
  });
});

describe('parseOutputs', () => {
  it('should parse single output', () => {
    expect(parseOutputs('slack')).toEqual(['slack']);
  });

  it('should parse multiple outputs', () => {
    expect(parseOutputs('slack,notion')).toEqual(['slack', 'notion']);
  });

  it('should trim whitespace', () => {
    expect(parseOutputs(' slack , notion ')).toEqual(['slack', 'notion']);
  });

  it('should filter invalid outputs', () => {
    expect(parseOutputs('slack,invalid,notion')).toEqual(['slack', 'notion']);
  });
});
