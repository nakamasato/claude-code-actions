import { describe, it, expect } from 'vitest';
import { buildPrompt } from '../../src/lib/prompt-builder.js';

describe('buildPrompt', () => {
  const baseOptions = {
    templateName: 'monthly-report',
    language: 'ja',
    tone: 'casual',
    systemPrompt: 'You are a helpful assistant.',
    slackOutputFormat: 'Slack format here',
    notionTitleFormat: '{period} Report',
    notionOutputFormat: 'Notion format here',
    periodDescription: 'January 2024',
    startDate: '2024-01-01',
    endDate: '2024-01-31',
    outputs: ['slack' as const],
    notificationSlackChannel: 'C123',
  };

  it('should include template information', () => {
    const prompt = buildPrompt(baseOptions);
    expect(prompt).toContain('monthly-report');
    expect(prompt).toContain('ja');
    expect(prompt).toContain('casual');
  });

  it('should include system prompt', () => {
    const prompt = buildPrompt(baseOptions);
    expect(prompt).toContain('You are a helpful assistant.');
  });

  it('should include GitHub data section when file provided', () => {
    const prompt = buildPrompt({ ...baseOptions, githubDataFile: 'github_data.json' });
    expect(prompt).toContain('github_data.json');
    expect(prompt).toContain('GitHub Data');
  });

  it('should include Slack data section when file provided', () => {
    const prompt = buildPrompt({ ...baseOptions, slackDataFile: 'slack_data.json' });
    expect(prompt).toContain('slack_data.json');
    expect(prompt).toContain('Slack Data');
  });

  it('should not include data sections when no files', () => {
    const prompt = buildPrompt(baseOptions);
    expect(prompt).not.toContain('github_data.json');
    expect(prompt).not.toContain('slack_data.json');
  });

  it('should include Slack output instructions with Block Kit divider guidance', () => {
    const prompt = buildPrompt(baseOptions);
    expect(prompt).toContain('Slack Output');
    expect(prompt).toContain('C123');
    expect(prompt).toContain('mcp__slack__slack_post_message');
    expect(prompt).toContain('Slack format here');
    expect(prompt).toContain('---');
    expect(prompt).toContain('divider');
  });

  it('should include Notion output instructions with variable format', () => {
    const prompt = buildPrompt({
      ...baseOptions,
      outputs: ['notion'],
      notionDatabaseId: 'db-123',
    });
    expect(prompt).toContain('Notion Output');
    expect(prompt).toContain('db-123');
    expect(prompt).toContain('Page Title Format');
    expect(prompt).toContain('Notion format here');
  });

  it('should include Notion output with direct title', () => {
    const prompt = buildPrompt({
      ...baseOptions,
      outputs: ['notion'],
      notionTitleFormat: 'My Report',
      notionDatabaseId: 'db-123',
    });
    expect(prompt).toContain('Page Title');
    expect(prompt).toContain('My Report');
    expect(prompt).not.toContain('Page Title Format'); // No variable pattern
  });

  it('should include period information', () => {
    const prompt = buildPrompt(baseOptions);
    expect(prompt).toContain('January 2024');
    expect(prompt).toContain('2024-01-01');
    expect(prompt).toContain('2024-01-31');
  });

  it('should include processing steps', () => {
    const prompt = buildPrompt(baseOptions);
    expect(prompt).toContain('Load Data');
    expect(prompt).toContain('Analyze Content');
    expect(prompt).toContain('Generate Summary');
  });
});
