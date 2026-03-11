import { readFileSync } from 'fs';
import { parse } from 'yaml';
import type { TemplateConfig, TemplateName } from '../types.js';

/**
 * Load a template from the templates directory.
 */
export function loadTemplate(templateName: TemplateName, templateDir: string): TemplateConfig {
  const filePath = `${templateDir}/${templateName}.yml`;

  let content: string;
  try {
    content = readFileSync(filePath, 'utf-8');
  } catch {
    throw new Error(
      `Template not found: ${filePath}. Available templates: monthly-report, sprint-summary, release-notes, weekly-check`
    );
  }

  const raw = parse(content);

  return {
    name: raw.name ?? templateName,
    description: raw.description ?? '',
    language: raw.language ?? 'en',
    tone: raw.tone ?? 'professional',
    system_prompt: raw.system_prompt ?? '',
    slack_output_format: raw.slack_output_format ?? '',
    notion_title_format: raw.notion_title_format ?? 'Project Summary - {period}',
    notion_output_format: raw.notion_output_format ?? '',
    categories: raw.categories ?? [],
    analysis_guidelines: raw.analysis_guidelines,
  };
}

/**
 * Apply user overrides to a template config.
 */
export function applyOverrides(
  template: TemplateConfig,
  overrides: {
    systemPrompt?: string;
    slackOutputFormat?: string;
    notionTitleFormat?: string;
    notionOutputFormat?: string;
    language?: string;
    tone?: string;
  },
): TemplateConfig {
  return {
    ...template,
    system_prompt: overrides.systemPrompt || template.system_prompt,
    slack_output_format: overrides.slackOutputFormat || template.slack_output_format,
    notion_title_format: overrides.notionTitleFormat || template.notion_title_format,
    notion_output_format: overrides.notionOutputFormat || template.notion_output_format,
    language: overrides.language || template.language,
    tone: overrides.tone || template.tone,
  };
}
