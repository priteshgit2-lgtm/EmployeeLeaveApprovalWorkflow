import { appendFileSync, mkdirSync } from 'fs';
import path from 'path';

type Level = 'INFO' | 'WARN' | 'ERROR';

const LOG_DIR = path.resolve(process.cwd(), 'logs');
const LOG_FILE = path.join(LOG_DIR, 'execution.log');

mkdirSync(LOG_DIR, { recursive: true });

function write(level: Level, scope: string, message: string): void {
  const line = `${new Date().toISOString()} [${level}] [${scope}] ${message}`;
  console.log(line);
  appendFileSync(LOG_FILE, `${line}\n`);
}

/** Creates a logger tagged with the class/file name so log lines are easy to trace. */
export function createLogger(scope: string) {
  return {
    info: (message: string) => write('INFO', scope, message),
    warn: (message: string) => write('WARN', scope, message),
    error: (message: string) => write('ERROR', scope, message),
  };
}
