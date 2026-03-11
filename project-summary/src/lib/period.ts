import type { DateRange } from '../types.js';

/**
 * Parse a period string into a date range.
 * @param period - Period specification (last-7-days, last-month, YYYY-MM, etc.)
 * @param now - Current date (injectable for testing)
 */
export function parsePeriod(period: string, now: Date = new Date()): DateRange {
  // Normalize to UTC
  const currentDate = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));

  let startDate: string;
  let endDate: string;

  if (/^last-(\d+)-days$/.test(period)) {
    const days = parseInt(period.match(/^last-(\d+)-days$/)![1], 10);
    const start = new Date(currentDate);
    start.setUTCDate(start.getUTCDate() - days);
    startDate = formatDate(start);
    endDate = formatDate(currentDate);
  } else if (period === 'last-month') {
    const firstOfCurrent = new Date(Date.UTC(currentDate.getUTCFullYear(), currentDate.getUTCMonth(), 1));
    const lastOfPrev = new Date(firstOfCurrent);
    lastOfPrev.setUTCDate(lastOfPrev.getUTCDate() - 1);
    const firstOfPrev = new Date(Date.UTC(lastOfPrev.getUTCFullYear(), lastOfPrev.getUTCMonth(), 1));
    startDate = formatDate(firstOfPrev);
    endDate = formatDate(lastOfPrev);
  } else if (period === 'last-quarter') {
    const month = currentDate.getUTCMonth(); // 0-indexed
    const year = currentDate.getUTCFullYear();
    if (month < 3) {
      // Q1 -> prev Q4
      startDate = `${year - 1}-10-01`;
      endDate = `${year - 1}-12-31`;
    } else if (month < 6) {
      // Q2 -> Q1
      startDate = `${year}-01-01`;
      endDate = `${year}-03-31`;
    } else if (month < 9) {
      // Q3 -> Q2
      startDate = `${year}-04-01`;
      endDate = `${year}-06-30`;
    } else {
      // Q4 -> Q3
      startDate = `${year}-07-01`;
      endDate = `${year}-09-30`;
    }
  } else if (period === 'last-year') {
    const year = currentDate.getUTCFullYear() - 1;
    startDate = `${year}-01-01`;
    endDate = `${year}-12-31`;
  } else if (/^\d{4}-\d{2}$/.test(period)) {
    // YYYY-MM format
    const [yearStr, monthStr] = period.split('-');
    const year = parseInt(yearStr, 10);
    const month = parseInt(monthStr, 10); // 1-indexed
    startDate = `${year}-${pad(month)}-01`;
    // Last day of month: go to first of next month, subtract 1 day
    const nextMonth = month === 12 ? new Date(Date.UTC(year + 1, 0, 1)) : new Date(Date.UTC(year, month, 1));
    nextMonth.setUTCDate(nextMonth.getUTCDate() - 1);
    endDate = formatDate(nextMonth);
  } else if (/^\d{4}-\d{2}-\d{2}\.\.\d{4}-\d{2}-\d{2}$/.test(period)) {
    // YYYY-MM-DD..YYYY-MM-DD format
    const parts = period.split('..');
    startDate = parts[0];
    endDate = parts[1];
  } else {
    throw new Error(
      `Invalid period format: ${period}. Valid formats: last-7-days, last-14-days, last-30-days, last-month, last-quarter, last-year, YYYY-MM, YYYY-MM-DD..YYYY-MM-DD`
    );
  }

  const periodDescription = buildPeriodDescription(period, startDate, endDate);

  return {
    startDate,
    endDate,
    startTimestamp: `${startDate}T00:00:00Z`,
    endTimestamp: `${endDate}T23:59:59Z`,
    periodDescription,
  };
}

/**
 * Parse explicit start/end dates into a date range.
 */
export function parseDateRange(startDate: string, endDate: string): DateRange {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate)) {
    throw new Error(`Invalid start_date format. Expected YYYY-MM-DD, got: ${startDate}`);
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(endDate)) {
    throw new Error(`Invalid end_date format. Expected YYYY-MM-DD, got: ${endDate}`);
  }

  return {
    startDate,
    endDate,
    startTimestamp: `${startDate}T00:00:00Z`,
    endTimestamp: `${endDate}T23:59:59Z`,
    periodDescription: `${startDate} to ${endDate}`,
  };
}

function formatDate(d: Date): string {
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

function pad(n: number): string {
  return n.toString().padStart(2, '0');
}

function buildPeriodDescription(period: string, startDate: string, endDate: string): string {
  if (period === 'last-month') {
    const d = new Date(startDate + 'T00:00:00Z');
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'];
    return `${monthNames[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
  }
  return `${startDate} to ${endDate}`;
}
