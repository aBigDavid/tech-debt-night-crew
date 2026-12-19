import { appendFileSync, mkdirSync } from 'fs';
import { join } from 'path';

export function createLogger(runDir) {
  const logFile = join(runDir, 'events.jsonl');
  
  // Ensure the directory exists
  mkdirSync(runDir, { recursive: true });
  
  return {
    log(event, data) {
      const logEntry = {
        ts: new Date().toISOString(),
        event,
        ...data
      };
      
      // Retry append up to 20 times with 100ms wait between tries
      let retries = 0;
      const maxRetries = 20;
      let success = false;
      
      while (!success && retries < maxRetries) {
        try {
          appendFileSync(logFile, JSON.stringify(logEntry) + '\n');
          success = true;
        } catch (error) {
          if (error.code === 'EBUSY' && retries < maxRetries - 1) {
            // Wait 100ms before retrying
            Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 100);
            retries++;
          } else {
            throw error;
          }
        }
      }
      
      console.log(`[${new Date().toISOString()}] ${event}: ${JSON.stringify(data)}`);
    }
  };
}