import { writeFileSync } from 'fs';
import { getInput, getEnv, setOutput, startGroup, endGroup, setFailed } from '../lib/actions-io.js';
import { loadTemplate, applyOverrides } from '../lib/template.js';
import { buildMcpConfig } from '../lib/mcp-config.js';
import { buildPrompt } from '../lib/prompt-builder.js';
import { parseOutputs } from '../lib/validation.js';
import type { TemplateName } from '../types.js';

startGroup('Preparing prompt and MCP config');

try {
  const templateName = (getInput('template') || 'monthly-report') as TemplateName;
  const actionPath = getEnv('GITHUB_ACTION_PATH');
  const templateDir = `${actionPath}/templates`;

  // Load and apply overrides to template
  const template = loadTemplate(templateName, templateDir);
  const resolved = applyOverrides(template, {
    systemPrompt: getInput('system_prompt'),
    slackOutputFormat: getInput('slack_output_format'),
    notionTitleFormat: getInput('notion_title_format'),
    notionOutputFormat: getInput('notion_output_format'),
    language: getInput('language'),
    tone: getInput('tone'),
  });

  console.log(`Template: ${resolved.name}`);
  console.log(`Language: ${resolved.language}, Tone: ${resolved.tone}`);

  // Set template outputs
  setOutput('TEMPLATE_NAME', resolved.name);
  setOutput('LANGUAGE', resolved.language);
  setOutput('TONE', resolved.tone);
  setOutput('SYSTEM_PROMPT', resolved.system_prompt);
  setOutput('SLACK_OUTPUT_FORMAT', resolved.slack_output_format);
  setOutput('NOTION_TITLE_FORMAT', resolved.notion_title_format);
  setOutput('NOTION_OUTPUT_FORMAT', resolved.notion_output_format);

  // Build MCP config
  const outputs = parseOutputs(getInput('outputs'));
  const mcpConfig = buildMcpConfig({
    outputs,
    hasSlackChannels: !!getInput('slack_channels'),
    slackBotToken: getInput('slack_bot_token'),
    slackTeamId: getInput('slack_team_id'),
    notionToken: getInput('notion_token'),
  });

  const mcpConfigJson = JSON.stringify(mcpConfig);
  writeFileSync('mcp_config.json', JSON.stringify(mcpConfig, null, 2));
  setOutput('mcp-config', mcpConfigJson);
  console.log('MCP configuration built');

  // Build prompt
  const prompt = buildPrompt({
    templateName: resolved.name,
    language: resolved.language,
    tone: resolved.tone,
    systemPrompt: resolved.system_prompt,
    slackOutputFormat: resolved.slack_output_format,
    notionTitleFormat: resolved.notion_title_format,
    notionOutputFormat: resolved.notion_output_format,
    githubDataFile: getEnv('GITHUB_DATA_FILE'),
    slackDataFile: getEnv('SLACK_DATA_FILE'),
    periodDescription: getEnv('PERIOD_DESCRIPTION'),
    startDate: getEnv('START_DATE'),
    endDate: getEnv('END_DATE'),
    outputs,
    notificationSlackChannel: getInput('notification_slack_channel'),
    notionDatabaseId: getInput('notion_database_id'),
  });

  writeFileSync('claude_prompt.md', prompt);
  setOutput('prompt', prompt);
  setOutput('prompt-file', 'claude_prompt.md');

  console.log(`Prompt built successfully (${prompt.split('\n').length} lines)`);
} catch (e) {
  setFailed(`Prompt preparation failed: ${(e as Error).message}`);
}

endGroup();
