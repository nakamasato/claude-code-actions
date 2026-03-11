import { appendFileSync } from 'fs';

/**
 * Get an input value from environment variables (INPUT_* convention).
 */
export function getInput(name: string): string {
  const envKey = `INPUT_${name.toUpperCase().replace(/-/g, '_')}`;
  return process.env[envKey] ?? '';
}

/**
 * Get an environment variable.
 */
export function getEnv(name: string): string {
  return process.env[name] ?? '';
}

/**
 * Set a GitHub Actions output value.
 */
export function setOutput(name: string, value: string): void {
  const outputFile = process.env.GITHUB_OUTPUT;
  if (outputFile) {
    if (value.includes('\n')) {
      const delimiter = `EOF_${name.toUpperCase()}_${Date.now()}`;
      appendFileSync(outputFile, `${name}<<${delimiter}\n${value}\n${delimiter}\n`);
    } else {
      appendFileSync(outputFile, `${name}=${value}\n`);
    }
  }
}

/**
 * Log an error and set the action as failed.
 */
export function setFailed(message: string): never {
  console.error(`::error::${message}`);
  process.exit(1);
}

/**
 * Log a warning.
 */
export function warning(message: string): void {
  console.log(`::warning::${message}`);
}

/**
 * Start a log group.
 */
export function startGroup(name: string): void {
  console.log(`::group::${name}`);
}

/**
 * End a log group.
 */
export function endGroup(): void {
  console.log('::endgroup::');
}
