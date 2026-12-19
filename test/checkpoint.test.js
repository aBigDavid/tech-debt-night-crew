import { test } from 'node:test';
import { equal, deepStrictEqual } from 'node:assert';
import { loadCheckpoint, saveCheckpoint } from '../src/checkpoint.js';
import { tmpdir } from 'os';
import { join } from 'path';
import { promises as fs } from 'fs';

test('save then load roundtrip in os.tmpdir', async () => {
  const testFile = join(tmpdir(), 'checkpoint-test.json');
  const state = {
    done: { task1: true },
    queue: ['task2', 'task3'],
    startedAt: new Date().toISOString()
  };
  
  await saveCheckpoint(testFile, state);
  const loaded = await loadCheckpoint(testFile);
  
  equal(loaded.done.task1, true);
  equal(loaded.queue.length, 2);
  equal(loaded.queue[0], 'task2');
  equal(loaded.queue[1], 'task3');
  equal(typeof loaded.startedAt, 'string');
});

test('load missing returns default', async () => {
  const testFile = join(tmpdir(), 'nonexistent-checkpoint.json');
  
  const loaded = await loadCheckpoint(testFile);
  
  deepStrictEqual(loaded.done, {});
  deepStrictEqual(loaded.queue.length, 0);
  deepStrictEqual(loaded.startedAt, null);
});