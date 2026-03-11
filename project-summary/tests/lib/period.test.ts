import { describe, it, expect } from 'vitest';
import { parsePeriod, parseDateRange } from '../../src/lib/period.js';

describe('parsePeriod', () => {
  // Use a fixed date: 2024-03-15
  const now = new Date(Date.UTC(2024, 2, 15));

  it('should parse last-7-days', () => {
    const result = parsePeriod('last-7-days', now);
    expect(result.startDate).toBe('2024-03-08');
    expect(result.endDate).toBe('2024-03-15');
    expect(result.startTimestamp).toBe('2024-03-08T00:00:00Z');
    expect(result.endTimestamp).toBe('2024-03-15T23:59:59Z');
  });

  it('should parse last-14-days', () => {
    const result = parsePeriod('last-14-days', now);
    expect(result.startDate).toBe('2024-03-01');
    expect(result.endDate).toBe('2024-03-15');
  });

  it('should parse last-30-days', () => {
    const result = parsePeriod('last-30-days', now);
    expect(result.startDate).toBe('2024-02-14');
    expect(result.endDate).toBe('2024-03-15');
  });

  it('should parse last-month', () => {
    const result = parsePeriod('last-month', now);
    expect(result.startDate).toBe('2024-02-01');
    expect(result.endDate).toBe('2024-02-29'); // 2024 is a leap year
    expect(result.periodDescription).toBe('February 2024');
  });

  it('should parse last-month in January (goes to previous year)', () => {
    const jan = new Date(Date.UTC(2024, 0, 15)); // January 15, 2024
    const result = parsePeriod('last-month', jan);
    expect(result.startDate).toBe('2023-12-01');
    expect(result.endDate).toBe('2023-12-31');
    expect(result.periodDescription).toBe('December 2023');
  });

  it('should parse last-quarter from Q2 (returns Q1)', () => {
    const may = new Date(Date.UTC(2024, 4, 15)); // May = Q2
    const result = parsePeriod('last-quarter', may);
    expect(result.startDate).toBe('2024-01-01');
    expect(result.endDate).toBe('2024-03-31');
  });

  it('should parse last-quarter from Q1 (returns Q4 prev year)', () => {
    const feb = new Date(Date.UTC(2024, 1, 15)); // Feb = Q1
    const result = parsePeriod('last-quarter', feb);
    expect(result.startDate).toBe('2023-10-01');
    expect(result.endDate).toBe('2023-12-31');
  });

  it('should parse last-quarter from Q3 (returns Q2)', () => {
    const aug = new Date(Date.UTC(2024, 7, 15)); // Aug = Q3
    const result = parsePeriod('last-quarter', aug);
    expect(result.startDate).toBe('2024-04-01');
    expect(result.endDate).toBe('2024-06-30');
  });

  it('should parse last-quarter from Q4 (returns Q3)', () => {
    const nov = new Date(Date.UTC(2024, 10, 15)); // Nov = Q4
    const result = parsePeriod('last-quarter', nov);
    expect(result.startDate).toBe('2024-07-01');
    expect(result.endDate).toBe('2024-09-30');
  });

  it('should parse last-year', () => {
    const result = parsePeriod('last-year', now);
    expect(result.startDate).toBe('2023-01-01');
    expect(result.endDate).toBe('2023-12-31');
  });

  it('should parse YYYY-MM format', () => {
    const result = parsePeriod('2024-01');
    expect(result.startDate).toBe('2024-01-01');
    expect(result.endDate).toBe('2024-01-31');
  });

  it('should parse YYYY-MM for February (non-leap year)', () => {
    const result = parsePeriod('2023-02');
    expect(result.startDate).toBe('2023-02-01');
    expect(result.endDate).toBe('2023-02-28');
  });

  it('should parse YYYY-MM for February (leap year)', () => {
    const result = parsePeriod('2024-02');
    expect(result.startDate).toBe('2024-02-01');
    expect(result.endDate).toBe('2024-02-29');
  });

  it('should parse YYYY-MM for December', () => {
    const result = parsePeriod('2024-12');
    expect(result.startDate).toBe('2024-12-01');
    expect(result.endDate).toBe('2024-12-31');
  });

  it('should parse YYYY-MM-DD..YYYY-MM-DD format', () => {
    const result = parsePeriod('2024-01-15..2024-02-15');
    expect(result.startDate).toBe('2024-01-15');
    expect(result.endDate).toBe('2024-02-15');
  });

  it('should throw on invalid period', () => {
    expect(() => parsePeriod('invalid')).toThrow('Invalid period format');
  });

  it('should include period description', () => {
    const result = parsePeriod('last-7-days', now);
    expect(result.periodDescription).toBe('2024-03-08 to 2024-03-15');
  });
});

describe('parseDateRange', () => {
  it('should parse valid date range', () => {
    const result = parseDateRange('2024-01-01', '2024-01-31');
    expect(result.startDate).toBe('2024-01-01');
    expect(result.endDate).toBe('2024-01-31');
    expect(result.startTimestamp).toBe('2024-01-01T00:00:00Z');
    expect(result.endTimestamp).toBe('2024-01-31T23:59:59Z');
    expect(result.periodDescription).toBe('2024-01-01 to 2024-01-31');
  });

  it('should throw on invalid start date format', () => {
    expect(() => parseDateRange('2024/01/01', '2024-01-31')).toThrow('Invalid start_date format');
  });

  it('should throw on invalid end date format', () => {
    expect(() => parseDateRange('2024-01-01', 'Jan 31, 2024')).toThrow('Invalid end_date format');
  });
});
