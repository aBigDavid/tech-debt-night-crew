import { readFileSync, writeFileSync, renameSync, mkdirSync } from 'fs';
import { dirname } from 'path';

export function loadCheckpoint(file) {
  try {
    const data = readFileSync(file, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    // Return default checkpoint state if file doesn't exist or is corrupt
    return {
      done: {},
      queue: [],
      startedAt: null
    };
  }
}

export function saveCheckpoint(file, state) {
  // Create directory if it doesn't exist
  mkdirSync(dirname(file), { recursive: true });
  
  // Write to temporary file in same directory (file + ".tmp-" + process.pid)
  const tmpFile = file + ".tmp-" + process.pid;
  writeFileSync(tmpFile, JSON.stringify(state, null, 2));
  
  // Rename temporary file to final file with retry logic
  let retries = 0;
  while (retries < 20) {
    try {
      renameSync(tmpFile, file);
      return; // Success
    } catch (error) {
      if (error.code === 'EBUSY' || error.code === 'EPERM') {
        retries++;
        // Wait 100ms before retrying
        Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 100);
      } else {
        throw error; // Re-throw if it's not a retryable error
      }
    }
  }
  
  // If we reach here, we've exhausted retries
  throw new Error(`Failed to save checkpoint after ${retries} retries`);
}