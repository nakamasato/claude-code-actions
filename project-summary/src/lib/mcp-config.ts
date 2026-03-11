import type { McpConfig, OutputDestination } from '../types.js';

interface McpConfigOptions {
  outputs: OutputDestination[];
  hasSlackChannels: boolean;
  slackBotToken?: string;
  slackTeamId?: string;
  notionToken?: string;
}

/**
 * Build MCP configuration based on selected sources and outputs.
 */
export function buildMcpConfig(options: McpConfigOptions): McpConfig {
  const servers: McpConfig['mcpServers'] = {};

  // Add Slack MCP if Slack is a data source or output
  if (options.hasSlackChannels || options.outputs.includes('slack')) {
    servers.slack = {
      command: 'npx',
      args: ['-y', '@modelcontextprotocol/server-slack'],
      env: {
        SLACK_BOT_TOKEN: options.slackBotToken ?? '',
        SLACK_TEAM_ID: options.slackTeamId ?? '',
      },
    };
  }

  // Add Notion MCP if Notion is an output
  if (options.outputs.includes('notion')) {
    servers.notion = {
      command: 'npx',
      args: ['-y', '@notionhq/notion-mcp-server'],
      env: {
        NOTION_TOKEN: options.notionToken ?? '',
      },
    };
  }

  return { mcpServers: servers };
}
