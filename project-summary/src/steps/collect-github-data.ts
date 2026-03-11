import { writeFileSync } from 'fs';
import { getInput, getEnv, setOutput, startGroup, endGroup, setFailed } from '../lib/actions-io.js';
import { collectGitHubData } from '../lib/github.js';

startGroup('Collecting GitHub data');

const repos = getInput('github_repositories');
if (!repos) {
  console.log('No repositories specified, skipping GitHub data collection');
  endGroup();
  process.exit(0);
}

const startDate = getEnv('START_DATE');
const endDate = getEnv('END_DATE');

if (!startDate || !endDate) {
  setFailed('START_DATE and END_DATE must be set by parse-period step');
}

try {
  const repoList = repos.split(',').map(r => r.trim()).filter(Boolean);
  console.log(`Collecting data for period: ${startDate} to ${endDate}`);
  console.log(`Repositories to process: ${repoList.length}`);

  const data = await collectGitHubData(repoList, startDate, endDate);

  const outputFile = 'github_data.json';
  writeFileSync(outputFile, JSON.stringify(data, null, 2));

  const totalPRs = data.repositories.reduce((sum, r) => sum + r.pull_requests.length, 0);
  const totalIssues = data.repositories.reduce((sum, r) => sum + r.issues.length, 0);

  setOutput('github-data-file', outputFile);
  setOutput('total-prs', String(totalPRs));
  setOutput('total-issues', String(totalIssues));

  console.log(`GitHub data collection complete`);
  console.log(`  Total PRs: ${totalPRs}`);
  console.log(`  Total Issues: ${totalIssues}`);
  console.log(`  Output file: ${outputFile}`);
} catch (e) {
  setFailed(`GitHub data collection failed: ${(e as Error).message}`);
}

endGroup();
