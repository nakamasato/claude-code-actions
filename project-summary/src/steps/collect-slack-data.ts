import { writeFileSync } from 'fs';
import { WebClient } from '@slack/web-api';
import { getInput, getEnv, setOutput, startGroup, endGroup, setFailed } from '../lib/actions-io.js';
import { collectSlackData } from '../lib/slack-collector.js';

startGroup('Collecting Slack data');

const slackBotToken = getInput('slack_bot_token') || getEnv('SLACK_BOT_TOKEN');
const slackChannels = getInput('slack_channels');
const startDate = getEnv('START_DATE');
const endDate = getEnv('END_DATE');

if (!slackBotToken) {
  setFailed('SLACK_BOT_TOKEN is required');
}

if (!slackChannels) {
  console.log('No Slack channels specified, skipping Slack data collection');
  endGroup();
  process.exit(0);
}

if (!startDate || !endDate) {
  setFailed('START_DATE and END_DATE must be set');
}

try {
  const client = new WebClient(slackBotToken);
  const channels = slackChannels.split(',').map(ch => ch.trim()).filter(Boolean);

  console.log(`Period: ${startDate} to ${endDate}`);
  console.log(`Channels to process: ${channels.length}`);

  const data = await collectSlackData(client, channels, startDate, endDate);

  const outputFile = 'slack_data.json';
  writeFileSync(outputFile, JSON.stringify(data, null, 2));

  const totalMessages = data.channels.reduce((sum, ch) => sum + ch.messages.length, 0);
  const totalReplies = data.channels.reduce((sum, ch) =>
    sum + ch.messages.reduce((s, msg) => s + msg.replies.length, 0), 0);

  setOutput('slack-data-file', outputFile);
  setOutput('total-messages', String(totalMessages));
  setOutput('total-replies', String(totalReplies));

  console.log(`Slack data collection complete`);
  console.log(`  Total messages: ${totalMessages}`);
  console.log(`  Total replies: ${totalReplies}`);
  console.log(`  Output file: ${outputFile}`);
} catch (e) {
  setFailed(`Slack data collection failed: ${(e as Error).message}`);
}

endGroup();
