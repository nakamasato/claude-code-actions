import { execFile } from 'child_process';
import { promisify } from 'util';
import type { GitHubData, RepositoryData, PullRequest, Issue } from '../types.js';

const execFileAsync = promisify(execFile);

interface GHSearchPR {
  number: number;
  title: string;
  body: string;
  createdAt: string;
  closedAt: string;
  author: { login: string };
  labels: { name: string }[];
}

interface GHSearchIssue {
  number: number;
  title: string;
  body: string;
  createdAt: string;
  closedAt: string;
  author: { login: string };
  labels: { name: string }[];
}

export function transformPRs(raw: GHSearchPR[]): PullRequest[] {
  return raw.map(pr => ({
    number: pr.number,
    title: pr.title,
    body: pr.body,
    created_at: pr.createdAt,
    merged_at: pr.closedAt,
    author: pr.author.login,
    labels: pr.labels.map(l => l.name),
  }));
}

export function transformIssues(raw: GHSearchIssue[]): Issue[] {
  return raw.map(issue => ({
    number: issue.number,
    title: issue.title,
    body: issue.body,
    created_at: issue.createdAt,
    closed_at: issue.closedAt,
    author: issue.author.login,
    labels: issue.labels.map(l => l.name),
  }));
}

async function fetchPRs(repo: string, startDate: string, endDate: string): Promise<PullRequest[]> {
  try {
    const { stdout } = await execFileAsync('gh', [
      'search', 'prs',
      `repo:${repo}`, 'is:pr', 'is:merged', `merged:${startDate}..${endDate}`,
      '--json', 'number,title,body,createdAt,closedAt,author,labels',
      '--limit', '500',
    ]);
    const raw: GHSearchPR[] = JSON.parse(stdout);
    if (raw.length >= 500) {
      console.log(`::warning::Repository ${repo} has 500+ PRs. Only the most recent 500 will be included.`);
    }
    return transformPRs(raw);
  } catch {
    console.log(`::warning::Failed to fetch PRs for ${repo} (may not exist or no access)`);
    return [];
  }
}

async function fetchIssues(repo: string, startDate: string, endDate: string): Promise<Issue[]> {
  try {
    const { stdout } = await execFileAsync('gh', [
      'search', 'issues',
      `repo:${repo}`, 'is:issue', 'is:closed', `closed:${startDate}..${endDate}`,
      '--json', 'number,title,body,createdAt,closedAt,author,labels',
      '--limit', '500',
    ]);
    const raw: GHSearchIssue[] = JSON.parse(stdout);
    if (raw.length >= 500) {
      console.log(`::warning::Repository ${repo} has 500+ Issues. Only the most recent 500 will be included.`);
    }
    return transformIssues(raw);
  } catch {
    console.log(`::warning::Failed to fetch Issues for ${repo} (may not exist or no access)`);
    return [];
  }
}

export async function collectGitHubData(
  repos: string[],
  startDate: string,
  endDate: string,
): Promise<GitHubData> {
  const repositories: RepositoryData[] = [];

  for (const rawRepo of repos) {
    const repo = rawRepo.trim();
    if (!repo) continue;

    console.log(`Processing repository: ${repo}`);
    const [pullRequests, issues] = await Promise.all([
      fetchPRs(repo, startDate, endDate),
      fetchIssues(repo, startDate, endDate),
    ]);

    console.log(`  ${repo}: ${pullRequests.length} PRs, ${issues.length} Issues`);
    repositories.push({ name: repo, pull_requests: pullRequests, issues });
  }

  return {
    period: `${startDate} to ${endDate}`,
    start_date: startDate,
    end_date: endDate,
    repositories,
  };
}
