import { getInput, setOutput, startGroup, endGroup, setFailed } from '../lib/actions-io.js';
import { parsePeriod, parseDateRange } from '../lib/period.js';

startGroup('Parsing time period');

try {
  const startDateInput = getInput('start_date');
  const endDateInput = getInput('end_date');
  const periodInput = getInput('period') || 'last-month';

  let range;
  if (startDateInput && endDateInput) {
    console.log(`Using explicit date range: ${startDateInput} to ${endDateInput}`);
    range = parseDateRange(startDateInput, endDateInput);
  } else {
    console.log(`Parsing period: ${periodInput}`);
    range = parsePeriod(periodInput);
  }

  setOutput('START_DATE', range.startDate);
  setOutput('END_DATE', range.endDate);
  setOutput('START_TIMESTAMP', range.startTimestamp);
  setOutput('END_TIMESTAMP', range.endTimestamp);
  setOutput('PERIOD_DESCRIPTION', range.periodDescription);

  console.log(`Period parsed successfully`);
  console.log(`  Start: ${range.startTimestamp}`);
  console.log(`  End: ${range.endTimestamp}`);
  console.log(`  Description: ${range.periodDescription}`);
} catch (e) {
  setFailed((e as Error).message);
}

endGroup();
