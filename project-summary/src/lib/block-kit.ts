import type { SlackBlock, MarkdownBlock, DividerBlock } from '../types.js';

const MAX_TEXT_LENGTH = 3000;
const MAX_BLOCKS = 50;

/**
 * Convert markdown text to Slack Block Kit blocks.
 * Uses only `markdown` and `divider` block types.
 *
 * Splits on `---` dividers; each section becomes a markdown block.
 */
export function markdownToBlocks(text: string): SlackBlock[] {
  const sections = text.split(/^---+$/m);
  const blocks: SlackBlock[] = [];

  for (let i = 0; i < sections.length; i++) {
    const trimmed = sections[i].trim();
    if (trimmed) {
      for (const block of splitMarkdownBlock(trimmed)) {
        blocks.push(block);
      }
    }

    // Add divider between sections (not after the last)
    if (i < sections.length - 1 && trimmed) {
      blocks.push(createDividerBlock());
    }
  }

  return blocks.slice(0, MAX_BLOCKS);
}

/**
 * Split text into multiple markdown blocks if it exceeds the character limit.
 */
function splitMarkdownBlock(text: string): MarkdownBlock[] {
  if (text.length <= MAX_TEXT_LENGTH) {
    return [createMarkdownBlock(text)];
  }

  const blocks: MarkdownBlock[] = [];
  let remaining = text;

  while (remaining.length > 0) {
    if (remaining.length <= MAX_TEXT_LENGTH) {
      blocks.push(createMarkdownBlock(remaining));
      break;
    }

    // Find a good split point (newline before limit)
    let splitAt = remaining.lastIndexOf('\n', MAX_TEXT_LENGTH);
    if (splitAt <= 0) {
      splitAt = MAX_TEXT_LENGTH;
    }

    blocks.push(createMarkdownBlock(remaining.slice(0, splitAt)));
    remaining = remaining.slice(splitAt).trimStart();
  }

  return blocks;
}

export function createMarkdownBlock(text: string): MarkdownBlock {
  return {
    type: 'markdown',
    text: text.slice(0, MAX_TEXT_LENGTH),
  };
}

export function createDividerBlock(): DividerBlock {
  return { type: 'divider' };
}
