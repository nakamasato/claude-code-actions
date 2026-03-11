import type { WebClient } from '@slack/web-api';
import type { ChannelData, SlackData, SlackMessage, SlackReply, SlackReaction } from '../types.js';

const MAX_MESSAGES_PER_CHANNEL = 1000;

interface RawSlackMessage {
  ts?: string;
  user?: string;
  text?: string;
  thread_ts?: string;
  reply_count?: number;
  bot_id?: string;
  bot_profile?: unknown;
  subtype?: string;
  reactions?: { name: string; count: number; users: string[] }[];
  replies?: RawSlackMessage[];
}

export function isBotMessage(msg: RawSlackMessage): boolean {
  return !!(msg.bot_id || msg.bot_profile || msg.subtype === 'bot_message');
}

export function transformMessage(msg: RawSlackMessage): SlackMessage {
  return {
    ts: msg.ts ?? '',
    user: msg.user ?? '',
    text: msg.text ?? '',
    thread_ts: msg.thread_ts ?? null,
    reply_count: msg.reply_count ?? 0,
    replies: (msg.replies ?? []).map((r): SlackReply => ({
      ts: r.ts ?? '',
      user: r.user ?? '',
      text: r.text ?? '',
    })),
    reactions: (msg.reactions ?? []).map((r): SlackReaction => ({
      name: r.name,
      count: r.count,
      users: r.users ?? [],
    })),
  };
}

async function collectChannelMessages(
  client: WebClient,
  channelId: string,
  startTs: number,
  endTs: number,
): Promise<ChannelData> {
  console.log(`\nCollecting messages from channel: ${channelId}`);

  try {
    // Get channel name
    let channelName = channelId;
    try {
      const channelInfo = await client.conversations.info({ channel: channelId });
      channelName = (channelInfo.channel as { name?: string })?.name ?? channelId;
      console.log(`  Channel name: ${channelName}`);
    } catch (e) {
      console.warn(`  Warning: Could not get channel info: ${(e as Error).message}`);
    }

    const messages: SlackMessage[] = [];
    let cursor: string | undefined;
    let totalFetched = 0;

    do {
      const result = await client.conversations.history({
        channel: channelId,
        oldest: startTs.toString(),
        latest: endTs.toString(),
        limit: 100,
        cursor,
      });

      if (result.messages && result.messages.length > 0) {
        const userMessages = result.messages.filter(msg => !isBotMessage(msg as RawSlackMessage));

        for (const message of userMessages) {
          const raw = message as RawSlackMessage;

          // Fetch thread replies
          if (raw.reply_count && raw.reply_count > 0) {
            try {
              const repliesResult = await client.conversations.replies({
                channel: channelId,
                ts: raw.ts!,
              });
              const userReplies = (repliesResult.messages ?? [])
                .filter(msg => !isBotMessage(msg as RawSlackMessage))
                .slice(1); // Skip parent
              raw.replies = userReplies as RawSlackMessage[];
            } catch (e) {
              console.warn(`  Warning: Could not fetch replies for message ${raw.ts}: ${(e as Error).message}`);
              raw.replies = [];
            }
          }

          messages.push(transformMessage(raw));
          totalFetched++;

          if (totalFetched >= MAX_MESSAGES_PER_CHANNEL) {
            console.log(`  Warning: Reached limit of ${MAX_MESSAGES_PER_CHANNEL} messages`);
            break;
          }
        }
      }

      cursor = (result.response_metadata as { next_cursor?: string })?.next_cursor || undefined;
      if (totalFetched >= MAX_MESSAGES_PER_CHANNEL) break;
    } while (cursor);

    console.log(`  Collected ${messages.length} messages (bots filtered out)`);
    return { id: channelId, name: channelName, messages };
  } catch (e) {
    console.error(`  Error collecting from channel ${channelId}: ${(e as Error).message}`);
    return { id: channelId, name: channelId, messages: [], error: (e as Error).message };
  }
}

export function dateToTimestamp(dateString: string): number {
  return Math.floor(new Date(dateString + 'T00:00:00Z').getTime() / 1000);
}

export async function collectSlackData(
  client: WebClient,
  channels: string[],
  startDate: string,
  endDate: string,
): Promise<SlackData> {
  const startTs = dateToTimestamp(startDate);
  const endTs = dateToTimestamp(endDate) + 86400; // Include end date

  const channelData: ChannelData[] = [];
  for (const channelId of channels) {
    const trimmed = channelId.trim();
    if (!trimmed) continue;
    const data = await collectChannelMessages(client, trimmed, startTs, endTs);
    channelData.push(data);
  }

  return {
    channels: channelData,
    period: {
      start: `${startDate}T00:00:00Z`,
      end: `${endDate}T23:59:59Z`,
    },
  };
}
