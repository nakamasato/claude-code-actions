import { describe, it, expect } from 'vitest';
import { markdownToBlocks, createMarkdownBlock, createDividerBlock } from '../../src/lib/block-kit.js';
import type { MarkdownBlock } from '../../src/types.js';

describe('markdownToBlocks', () => {
  it('should convert text to a single markdown block', () => {
    const blocks = markdownToBlocks('## My Heading\n- item 1\n- item 2');
    expect(blocks).toHaveLength(1);
    expect(blocks[0].type).toBe('markdown');
    expect((blocks[0] as MarkdownBlock).text).toContain('## My Heading');
    expect((blocks[0] as MarkdownBlock).text).toContain('- item 1');
  });

  it('should split on --- into markdown + divider + markdown', () => {
    const md = `## Section 1\nContent 1\n\n---\n\n## Section 2\nContent 2`;
    const blocks = markdownToBlocks(md);
    expect(blocks).toHaveLength(3);
    expect(blocks[0].type).toBe('markdown');
    expect(blocks[1].type).toBe('divider');
    expect(blocks[2].type).toBe('markdown');
    expect((blocks[0] as MarkdownBlock).text).toContain('Section 1');
    expect((blocks[2] as MarkdownBlock).text).toContain('Section 2');
  });

  it('should handle multiple dividers', () => {
    const md = `Part 1\n\n---\n\nPart 2\n\n---\n\nPart 3`;
    const blocks = markdownToBlocks(md);
    expect(blocks).toHaveLength(5); // md, div, md, div, md
    expect(blocks.map(b => b.type)).toEqual(['markdown', 'divider', 'markdown', 'divider', 'markdown']);
  });

  it('should keep headings, lists, and inline formatting within markdown block', () => {
    const md = `## 一週間サマリー - 3/2〜3/8\n- 月次の目標 :white_check_mark:\n  - サブタスク\n- アイデア\n  - AIを使いこなす`;
    const blocks = markdownToBlocks(md);
    expect(blocks).toHaveLength(1);
    expect(blocks[0].type).toBe('markdown');
    expect((blocks[0] as MarkdownBlock).text).toContain('## 一週間サマリー');
    expect((blocks[0] as MarkdownBlock).text).toContain(':white_check_mark:');
  });

  it('should produce markdown + divider blocks for a weekly summary', () => {
    const md = [
      '## Weekly Summary',
      '- Monthly goals progress (40%)',
      '  - Press release draft :white_check_mark:',
      '  - Website launch :white_check_mark:',
      '',
      '- Weekly goals progress (50%)',
      '  - Bot design :white_check_mark:',
      '  - Documentation update :x:',
      '',
      '---',
      '',
      '## Ideas',
      '- Set goals that are impossible without AI',
      '- Core values: eliminate waste, stay organized',
      '',
      '---',
      '',
      '## Action Items',
      '- [ ] Finalize open issues',
      '- [ ] Continue bot implementation',
      '- [ ] Review and publish press release',
    ].join('\n');

    const blocks = markdownToBlocks(md);

    // 3 markdown blocks separated by 2 dividers
    expect(blocks).toHaveLength(5);
    expect(blocks.map(b => b.type)).toEqual([
      'markdown', 'divider', 'markdown', 'divider', 'markdown',
    ]);

    // First section: summary with headings, lists, and emoji shortcodes
    const first = blocks[0] as MarkdownBlock;
    expect(first.text).toContain('## Weekly Summary');
    expect(first.text).toContain(':white_check_mark:');
    expect(first.text).toContain(':x:');

    // Second section: ideas
    const second = blocks[2] as MarkdownBlock;
    expect(second.text).toContain('## Ideas');

    // Third section: action items with checkboxes
    const third = blocks[4] as MarkdownBlock;
    expect(third.text).toContain('## Action Items');
    expect(third.text).toContain('- [ ] Finalize open issues');
  });

  it('should limit to 50 blocks', () => {
    const sections = Array.from({ length: 40 }, (_, i) => `Section ${i}`).join('\n---\n');
    const blocks = markdownToBlocks(sections);
    expect(blocks.length).toBeLessThanOrEqual(50);
  });

  it('should handle empty input', () => {
    const blocks = markdownToBlocks('');
    expect(blocks).toHaveLength(0);
  });

  it('should handle only whitespace', () => {
    const blocks = markdownToBlocks('   \n\n   ');
    expect(blocks).toHaveLength(0);
  });

  it('should not add trailing divider for single section ending with ---', () => {
    const md = `Content here\n\n---`;
    const blocks = markdownToBlocks(md);
    // "Content here" as markdown, then divider (trailing empty section is skipped)
    expect(blocks).toHaveLength(2);
    expect(blocks[0].type).toBe('markdown');
    expect(blocks[1].type).toBe('divider');
  });

  it('should skip empty sections between dividers', () => {
    const md = `Part 1\n\n---\n\n\n\n---\n\nPart 2`;
    const blocks = markdownToBlocks(md);
    // Part 1 (md) + divider + Part 2 (md) — empty middle section skipped
    expect(blocks.map(b => b.type)).toEqual(['markdown', 'divider', 'markdown']);
  });
});

describe('createMarkdownBlock', () => {
  it('should create markdown block', () => {
    const block = createMarkdownBlock('*bold* and _italic_');
    expect(block.type).toBe('markdown');
    expect(block.text).toBe('*bold* and _italic_');
  });

  it('should truncate to 3000 characters', () => {
    const longText = 'a'.repeat(4000);
    const block = createMarkdownBlock(longText);
    expect(block.text.length).toBe(3000);
  });
});

describe('createDividerBlock', () => {
  it('should create divider block', () => {
    const block = createDividerBlock();
    expect(block.type).toBe('divider');
  });
});
