import { WebClient } from '@slack/web-api';
import { getEnv, startGroup, endGroup, setFailed } from '../lib/actions-io.js';
import { markdownToBlocks } from '../lib/block-kit.js';

startGroup('Posting to Slack with Block Kit');

const slackBotToken = getEnv('SLACK_BOT_TOKEN');
const channel = getEnv('SLACK_CHANNEL');
const claudeOutput = getEnv('CLAUDE_OUTPUT');

if (!slackBotToken || !channel) {
  setFailed('SLACK_BOT_TOKEN and SLACK_CHANNEL are required');
}

if (!claudeOutput) {
  setFailed('CLAUDE_OUTPUT is empty - no content to post');
}

try {
  const blocks = markdownToBlocks(claudeOutput);
  const client = new WebClient(slackBotToken);

  await client.chat.postMessage({
    channel,
    blocks,
    text: claudeOutput.slice(0, 200), // Fallback text
  });

  console.log(`Posted to Slack channel ${channel} with ${blocks.length} blocks`);
} catch (e) {
  setFailed(`Failed to post to Slack: ${(e as Error).message}`);
}

endGroup();
