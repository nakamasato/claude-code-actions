#!/usr/bin/env node

/**
 * CLI entry point for project-summary.
 *
 * Usage:
 *   npx project-summary \
 *     --repos owner/repo1,owner/repo2 \
 *     --slack-channels C123,C456 \
 *     --period last-month \
 *     --template monthly-report \
 *     --provider anthropic \
 *     --output slack,notion \
 *     --slack-channel C789 \
 *     --slack-token xoxb-... \
 *     --notion-db-id xxx \
 *     --notion-token secret_... \
 *     --dry-run
 */

import { writeFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { parsePeriod, parseDateRange } from './lib/period.js';
import { collectGitHubData } from './lib/github.js';
import { loadTemplate, applyOverrides } from './lib/template.js';
import { createLLMClient } from './lib/llm/factory.js';
import type { TemplateName, OutputDestination } from './types.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

interface CLIArgs {
  repos?: string;
  slackChannels?: string;
  period: string;
  startDate?: string;
  endDate?: string;
  template: TemplateName;
  systemPrompt?: string;
  provider: 'anthropic' | 'openai';
  apiKey?: string;
  model?: string;
  output: string;
  slackChannel?: string;
  slackToken?: string;
  notionDbId?: string;
  notionToken?: string;
  dryRun: boolean;
}

function parseArgs(argv: string[]): CLIArgs {
  const args: CLIArgs = {
    period: 'last-month',
    template: 'monthly-report',
    provider: 'anthropic',
    output: 'slack',
    dryRun: false,
  };

  for (let i = 2; i < argv.length; i++) {
    const arg = argv[i];
    const next = argv[i + 1];

    switch (arg) {
      case '--repos': args.repos = next; i++; break;
      case '--slack-channels': args.slackChannels = next; i++; break;
      case '--period': args.period = next; i++; break;
      case '--start-date': args.startDate = next; i++; break;
      case '--end-date': args.endDate = next; i++; break;
      case '--template': args.template = next as TemplateName; i++; break;
      case '--system-prompt': args.systemPrompt = next; i++; break;
      case '--provider': args.provider = next as 'anthropic' | 'openai'; i++; break;
      case '--api-key': args.apiKey = next; i++; break;
      case '--model': args.model = next; i++; break;
      case '--output': args.output = next; i++; break;
      case '--slack-channel': args.slackChannel = next; i++; break;
      case '--slack-token': args.slackToken = next; i++; break;
      case '--notion-db-id': args.notionDbId = next; i++; break;
      case '--notion-token': args.notionToken = next; i++; break;
      case '--dry-run': args.dryRun = true; break;
    }
  }

  return args;
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv);

  // 1. Parse period
  const dateRange = args.startDate && args.endDate
    ? parseDateRange(args.startDate, args.endDate)
    : parsePeriod(args.period);

  console.log(`Period: ${dateRange.periodDescription}`);

  // 2. Collect data
  let githubDataJson: string | undefined;
  if (args.repos) {
    const repos = args.repos.split(',').map(r => r.trim()).filter(Boolean);
    console.log(`Collecting GitHub data from ${repos.length} repos...`);
    const data = await collectGitHubData(repos, dateRange.startDate, dateRange.endDate);
    githubDataJson = JSON.stringify(data, null, 2);
    writeFileSync('github_data.json', githubDataJson);
    const totalPRs = data.repositories.reduce((sum, r) => sum + r.pull_requests.length, 0);
    const totalIssues = data.repositories.reduce((sum, r) => sum + r.issues.length, 0);
    console.log(`  ${totalPRs} PRs, ${totalIssues} Issues collected`);
  }

  // TODO: Slack data collection (needs @slack/web-api client)

  // 3. Load template and build prompt
  const templateDir = resolve(__dirname, '..', 'templates');
  const template = loadTemplate(args.template, templateDir);
  const resolved = applyOverrides(template, {
    systemPrompt: args.systemPrompt,
  });

  // 4. Build data summary for LLM
  const dataSections: string[] = [];
  if (githubDataJson) {
    dataSections.push(`## GitHub Data\n\n\`\`\`json\n${githubDataJson}\n\`\`\``);
  }

  const outputs = args.output.split(',').map(o => o.trim()) as OutputDestination[];
  const outputInstructions: string[] = [];
  if (outputs.includes('slack') && resolved.slack_output_format) {
    outputInstructions.push(`Format the output for Slack using this template:\n\n${resolved.slack_output_format}`);
  }
  if (outputs.includes('notion') && resolved.notion_output_format) {
    outputInstructions.push(`Format the output for Notion using this template:\n\n${resolved.notion_output_format}`);
  }

  const prompt = `# Project Summary

Period: ${dateRange.periodDescription} (${dateRange.startDate} to ${dateRange.endDate})

${dataSections.join('\n\n')}

## Output Instructions

${outputInstructions.join('\n\n---\n\n')}`;

  if (args.dryRun) {
    console.log('\n--- DRY RUN: System Prompt ---');
    console.log(resolved.system_prompt);
    console.log('\n--- DRY RUN: Prompt ---');
    console.log(prompt);
    return;
  }

  // 5. Call LLM
  const apiKey = args.apiKey
    ?? process.env.ANTHROPIC_API_KEY
    ?? process.env.OPENAI_API_KEY;

  if (!apiKey) {
    console.error('Error: API key required. Use --api-key or set ANTHROPIC_API_KEY/OPENAI_API_KEY env var');
    process.exit(1);
  }

  const llmClient = createLLMClient({
    provider: args.provider,
    apiKey,
    model: args.model,
  });

  console.log(`Generating summary with ${args.provider}...`);
  const summary = await llmClient.generateSummary(prompt, resolved.system_prompt);

  console.log('\n--- Generated Summary ---');
  console.log(summary);

  // 6. Post to outputs
  if (outputs.includes('slack') && args.slackToken && args.slackChannel) {
    const { WebClient } = await import('@slack/web-api');
    const { markdownToBlocks } = await import('./lib/block-kit.js');
    const client = new WebClient(args.slackToken);
    const blocks = markdownToBlocks(summary);
    await client.chat.postMessage({
      channel: args.slackChannel,
      blocks,
      text: summary.slice(0, 200),
    });
    console.log(`Posted to Slack channel ${args.slackChannel}`);
  }

  // TODO: Notion output
}

main().catch(e => {
  console.error('Fatal error:', e);
  process.exit(1);
});
