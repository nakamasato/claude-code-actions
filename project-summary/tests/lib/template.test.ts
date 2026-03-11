import { describe, it, expect } from 'vitest';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { loadTemplate, applyOverrides } from '../../src/lib/template.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const templateDir = resolve(__dirname, '../../templates');

describe('loadTemplate', () => {
  it('should load monthly-report template', () => {
    const template = loadTemplate('monthly-report', templateDir);
    expect(template.name).toBe('monthly-report');
    expect(template.language).toBe('ja');
    expect(template.tone).toBe('casual');
    expect(template.system_prompt).toContain('月次プロジェクトサマリーレポート');
    expect(template.slack_output_format).toBeTruthy();
    expect(template.notion_output_format).toBeTruthy();
    expect(template.notion_title_format).toContain('月次レポート');
    expect(template.categories.length).toBeGreaterThan(0);
  });

  it('should load sprint-summary template', () => {
    const template = loadTemplate('sprint-summary', templateDir);
    expect(template.name).toBe('sprint-summary');
    expect(template.language).toBe('en');
    expect(template.tone).toBe('professional');
  });

  it('should load release-notes template', () => {
    const template = loadTemplate('release-notes', templateDir);
    expect(template.name).toBe('release-notes');
    expect(template.language).toBe('en');
    expect(template.tone).toBe('formal');
    // release-notes has emoji and important fields on categories
    const breakingChanges = template.categories.find(c => c.name === 'Breaking Changes');
    expect(breakingChanges?.emoji).toBe('⚠️');
    expect(breakingChanges?.important).toBe(true);
  });

  it('should load weekly-check template', () => {
    const template = loadTemplate('weekly-check', templateDir);
    expect(template.name).toBe('weekly-check');
    expect(template.language).toBe('ja');
    expect(template.analysis_guidelines).toBeDefined();
  });

  it('should throw for non-existent template', () => {
    expect(() => loadTemplate('nonexistent' as any, templateDir)).toThrow('Template not found');
  });
});

describe('applyOverrides', () => {
  it('should override system_prompt', () => {
    const template = loadTemplate('monthly-report', templateDir);
    const overridden = applyOverrides(template, { systemPrompt: 'Custom prompt' });
    expect(overridden.system_prompt).toBe('Custom prompt');
    expect(overridden.language).toBe('ja'); // unchanged
  });

  it('should override language and tone', () => {
    const template = loadTemplate('monthly-report', templateDir);
    const overridden = applyOverrides(template, { language: 'en', tone: 'formal' });
    expect(overridden.language).toBe('en');
    expect(overridden.tone).toBe('formal');
  });

  it('should keep original values when override is empty', () => {
    const template = loadTemplate('monthly-report', templateDir);
    const overridden = applyOverrides(template, {});
    expect(overridden.system_prompt).toBe(template.system_prompt);
    expect(overridden.language).toBe(template.language);
  });

  it('should override notion_title_format', () => {
    const template = loadTemplate('monthly-report', templateDir);
    const overridden = applyOverrides(template, { notionTitleFormat: 'Custom Title' });
    expect(overridden.notion_title_format).toBe('Custom Title');
  });
});
