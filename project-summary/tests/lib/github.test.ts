import { describe, it, expect } from 'vitest';
import { transformPRs, transformIssues } from '../../src/lib/github.js';

describe('transformPRs', () => {
  it('should transform raw GH search PR results', () => {
    const raw = [
      {
        number: 42,
        title: 'Add feature X',
        body: 'Description of feature X',
        createdAt: '2024-01-10T00:00:00Z',
        closedAt: '2024-01-15T00:00:00Z',
        author: { login: 'user1' },
        labels: [{ name: 'feature' }, { name: 'approved' }],
      },
    ];

    const result = transformPRs(raw);
    expect(result).toHaveLength(1);
    expect(result[0]).toEqual({
      number: 42,
      title: 'Add feature X',
      body: 'Description of feature X',
      created_at: '2024-01-10T00:00:00Z',
      merged_at: '2024-01-15T00:00:00Z',
      author: 'user1',
      labels: ['feature', 'approved'],
    });
  });

  it('should handle empty array', () => {
    expect(transformPRs([])).toEqual([]);
  });
});

describe('transformIssues', () => {
  it('should transform raw GH search issue results', () => {
    const raw = [
      {
        number: 10,
        title: 'Bug in login',
        body: 'Login fails when...',
        createdAt: '2024-01-05T00:00:00Z',
        closedAt: '2024-01-12T00:00:00Z',
        author: { login: 'user2' },
        labels: [{ name: 'bug' }],
      },
    ];

    const result = transformIssues(raw);
    expect(result).toHaveLength(1);
    expect(result[0]).toEqual({
      number: 10,
      title: 'Bug in login',
      body: 'Login fails when...',
      created_at: '2024-01-05T00:00:00Z',
      closed_at: '2024-01-12T00:00:00Z',
      author: 'user2',
      labels: ['bug'],
    });
  });
});
