import type { PromptBuildOptions } from '../types.js';

/**
 * Build the full prompt for Claude Code.
 */
export function buildPrompt(options: PromptBuildOptions): string {
  const sections: string[] = [];

  // Header
  sections.push(`# Project Summary Generation Task

You are tasked with generating a comprehensive project summary based on the provided data and template.

## Template Information

- **Template**: ${options.templateName}
- **Language**: ${options.language}
- **Tone**: ${options.tone}

## System Prompt

${options.systemPrompt}`);

  // Data sources
  sections.push('## Data Sources\n');

  if (options.githubDataFile) {
    sections.push(`### GitHub Data

**File**: \`${options.githubDataFile}\`

This file contains PRs and Issues from the specified repositories for the period ${options.startDate} to ${options.endDate}.

Please read this file and analyze:
- PR titles and descriptions
- Issue titles and descriptions
- Labels and metadata
- Authors and timestamps

Use the Read tool to load this data.`);
  }

  if (options.slackDataFile) {
    sections.push(`### Slack Data

**File**: \`${options.slackDataFile}\`

This file contains messages, threads, and reactions from Slack channels for the period ${options.startDate} to ${options.endDate}.

Please read this file and analyze:
- Message content and context
- Thread discussions
- Reactions and engagement
- Key topics and decisions

Use the Read tool to load this data.`);
  }

  // Processing steps
  sections.push(`## Processing Steps

1. **Load Data**: Use the Read tool to load all available data files (GitHub and/or Slack)

2. **Analyze Content**:
   - Categorize PRs and Issues according to template categories
   - Identify key themes and topics from Slack discussions
   - Extract important metrics (counts, participation, etc.)
   - Cross-reference GitHub activity with Slack discussions if both are available

3. **Generate Summary**:
   - Follow the output format specified above
   - Apply the specified language and tone
   - Include relevant links and references
   - Keep the content clear, concise, and actionable

4. **Format for Outputs**: Prepare formatted versions for each output destination`);

  // Output destinations
  sections.push('## Output Destinations\n');

  for (const output of options.outputs) {
    if (output === 'slack') {
      sections.push(`### Slack Output

**Channel**: ${options.notificationSlackChannel}

**Action Required**: Post the summary to Slack using the MCP tool \`mcp__slack__slack_post_message\`

**Output Format**:

${options.slackOutputFormat}

**Important**: Write in markdown format. Use \`---\` to separate logical sections — each \`---\` will be converted to a Slack Block Kit divider. Content between dividers becomes a single markdown block. You decide how many sections and where to place dividers based on the content.`);
    }

    if (output === 'notion') {
      if (options.notionTitleFormat.includes('{')) {
        sections.push(`### Notion Output

**Database ID**: ${options.notionDatabaseId}

**Page Title Format**: ${options.notionTitleFormat}

**Available Data for Title Generation**:
- period: ${options.periodDescription}
- start_date: ${options.startDate}
- end_date: ${options.endDate}
- template: ${options.templateName}

**Instructions**: Generate the page title based on the format pattern above and the available data. Interpret the format pattern and replace any variables (like {period}, {start_date}, {year_month}, etc.) or follow natural language instructions to create an appropriate title.

**Action Required**:
1. Create a new page in the Notion database using the MCP tool \`mcp__notion__API-post-page\`
2. Add content blocks to the page using the MCP tool \`mcp__notion__API-patch-block-children\`

**Output Format**:

${options.notionOutputFormat}

**Important**: Follow the format structure and requirements specified above. Use appropriate Notion blocks (heading_2, heading_3, bulleted_list_item, callout, paragraph) with proper markdown formatting.`);
      } else {
        sections.push(`### Notion Output

**Database ID**: ${options.notionDatabaseId}
**Page Title**: ${options.notionTitleFormat}

**Action Required**:
1. Create a new page in the Notion database using the MCP tool \`mcp__notion__API-post-page\`
2. Add content blocks to the page using the MCP tool \`mcp__notion__API-patch-block-children\`

**Output Format**:

${options.notionOutputFormat}

**Important**: Follow the format structure and requirements specified above. Use appropriate Notion blocks (heading_2, heading_3, bulleted_list_item, callout, paragraph) with proper markdown formatting.`);
      }
    }
  }

  // Final instructions
  sections.push(`## Important Notes

- **Period**: ${options.periodDescription} (${options.startDate} to ${options.endDate})
- **Be thorough**: Read all data files completely before generating summary
- **Handle empty data**: If a data source has no items, acknowledge this gracefully
- **Cross-reference**: If both GitHub and Slack data are available, look for connections
- **Error handling**: If posting to an output fails, report the error but continue with other outputs
- **Verification**: After posting, verify the output was successful

## Success Criteria

- All data files have been read and analyzed
- Summary generated according to template specifications
- Successfully posted to all specified output destinations
- Content is clear, accurate, and actionable`);

  return sections.join('\n\n');
}
