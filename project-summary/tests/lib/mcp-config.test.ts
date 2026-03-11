import { describe, it, expect } from 'vitest';
import { buildMcpConfig } from '../../src/lib/mcp-config.js';

describe('buildMcpConfig', () => {
  it('should add Slack MCP when Slack is output', () => {
    const config = buildMcpConfig({
      outputs: ['slack'],
      hasSlackChannels: false,
      slackBotToken: 'xoxb-token',
      slackTeamId: 'T123',
    });

    expect(config.mcpServers.slack).toBeDefined();
    expect(config.mcpServers.slack.command).toBe('npx');
    expect(config.mcpServers.slack.args).toContain('@modelcontextprotocol/server-slack');
    expect(config.mcpServers.slack.env.SLACK_BOT_TOKEN).toBe('xoxb-token');
    expect(config.mcpServers.slack.env.SLACK_TEAM_ID).toBe('T123');
  });

  it('should add Slack MCP when Slack channels are data source', () => {
    const config = buildMcpConfig({
      outputs: ['notion'],
      hasSlackChannels: true,
      slackBotToken: 'xoxb-token',
      slackTeamId: 'T123',
      notionToken: 'secret_token',
    });

    expect(config.mcpServers.slack).toBeDefined();
  });

  it('should add Notion MCP when Notion is output', () => {
    const config = buildMcpConfig({
      outputs: ['notion'],
      hasSlackChannels: false,
      notionToken: 'secret_token',
    });

    expect(config.mcpServers.notion).toBeDefined();
    expect(config.mcpServers.notion.command).toBe('npx');
    expect(config.mcpServers.notion.args).toContain('@notionhq/notion-mcp-server');
    expect(config.mcpServers.notion.env.NOTION_TOKEN).toBe('secret_token');
  });

  it('should add both when slack and notion are outputs', () => {
    const config = buildMcpConfig({
      outputs: ['slack', 'notion'],
      hasSlackChannels: false,
      slackBotToken: 'xoxb-token',
      slackTeamId: 'T123',
      notionToken: 'secret_token',
    });

    expect(config.mcpServers.slack).toBeDefined();
    expect(config.mcpServers.notion).toBeDefined();
  });

  it('should return empty servers when no conditions met', () => {
    const config = buildMcpConfig({
      outputs: [],
      hasSlackChannels: false,
    });

    expect(Object.keys(config.mcpServers)).toHaveLength(0);
  });
});
