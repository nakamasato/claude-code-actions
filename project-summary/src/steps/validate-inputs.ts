import { getInput, startGroup, endGroup, setFailed } from '../lib/actions-io.js';
import { validateInputs } from '../lib/validation.js';

startGroup('Validating inputs');

const result = validateInputs({
  githubRepositories: getInput('github_repositories'),
  slackChannels: getInput('slack_channels'),
  outputs: getInput('outputs'),
  period: getInput('period'),
  startDate: getInput('start_date'),
  endDate: getInput('end_date'),
  template: getInput('template'),
  tone: getInput('tone'),
  notificationSlackChannel: getInput('notification_slack_channel'),
  slackBotToken: getInput('slack_bot_token'),
  slackTeamId: getInput('slack_team_id'),
  notionDatabaseId: getInput('notion_database_id'),
  notionToken: getInput('notion_token'),
  anthropicApiKey: getInput('anthropic_api_key'),
  claudeCodeOauthToken: getInput('claude_code_oauth_token'),
});

for (const w of result.warnings) {
  console.log(`WARNING: ${w}`);
}

if (!result.valid) {
  for (const e of result.errors) {
    console.error(`ERROR: ${e}`);
  }
  endGroup();
  setFailed(`Input validation failed with ${result.errors.length} error(s)`);
}

console.log('Input validation passed!');
endGroup();
