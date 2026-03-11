import { describe, it, expect } from 'vitest';
import { isBotMessage, transformMessage, dateToTimestamp } from '../../src/lib/slack-collector.js';

describe('isBotMessage', () => {
  it('should detect bot_id', () => {
    expect(isBotMessage({ bot_id: 'B123' })).toBe(true);
  });

  it('should detect bot_profile', () => {
    expect(isBotMessage({ bot_profile: {} })).toBe(true);
  });

  it('should detect bot_message subtype', () => {
    expect(isBotMessage({ subtype: 'bot_message' })).toBe(true);
  });

  it('should not flag regular user message', () => {
    expect(isBotMessage({ user: 'U123', text: 'hello' })).toBe(false);
  });

  it('should not flag message with other subtype', () => {
    expect(isBotMessage({ subtype: 'thread_broadcast' })).toBe(false);
  });
});

describe('transformMessage', () => {
  it('should transform a basic message', () => {
    const result = transformMessage({
      ts: '1234567890.123456',
      user: 'U123',
      text: 'Hello world',
    });

    expect(result).toEqual({
      ts: '1234567890.123456',
      user: 'U123',
      text: 'Hello world',
      thread_ts: null,
      reply_count: 0,
      replies: [],
      reactions: [],
    });
  });

  it('should transform message with thread and reactions', () => {
    const result = transformMessage({
      ts: '1234567890.123456',
      user: 'U123',
      text: 'Interesting topic',
      thread_ts: '1234567890.123456',
      reply_count: 2,
      replies: [
        { ts: '1234567891.000000', user: 'U456', text: 'Reply 1' },
        { ts: '1234567892.000000', user: 'U789', text: 'Reply 2' },
      ],
      reactions: [
        { name: 'thumbsup', count: 3, users: ['U1', 'U2', 'U3'] },
      ],
    });

    expect(result.thread_ts).toBe('1234567890.123456');
    expect(result.reply_count).toBe(2);
    expect(result.replies).toHaveLength(2);
    expect(result.replies[0].text).toBe('Reply 1');
    expect(result.reactions).toHaveLength(1);
    expect(result.reactions[0].name).toBe('thumbsup');
  });

  it('should handle missing optional fields', () => {
    const result = transformMessage({});
    expect(result.ts).toBe('');
    expect(result.user).toBe('');
    expect(result.text).toBe('');
    expect(result.thread_ts).toBeNull();
    expect(result.reply_count).toBe(0);
    expect(result.replies).toEqual([]);
    expect(result.reactions).toEqual([]);
  });
});

describe('dateToTimestamp', () => {
  it('should convert date string to Unix timestamp', () => {
    const ts = dateToTimestamp('2024-01-01');
    expect(ts).toBe(Math.floor(new Date('2024-01-01T00:00:00Z').getTime() / 1000));
  });

  it('should handle different dates correctly', () => {
    const ts = dateToTimestamp('2024-06-15');
    expect(ts).toBe(Math.floor(new Date('2024-06-15T00:00:00Z').getTime() / 1000));
  });
});
