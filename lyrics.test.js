import test from 'node:test';
import assert from 'node:assert/strict';
import { activeAt, parseLrc, timestamp } from './lyrics.js';

test('parses line and word timings', () => {
  const lines = parseLrc('[00:01.00]<00:01.00>Hold <00:01.50>on\n[00:03.00]Next line');
  assert.equal(lines.length, 2);
  assert.deepEqual(lines[0].words.map(word => word.text), ['Hold', 'on']);
  assert.deepEqual(activeAt(lines, 1.6), { lineIndex: 0, wordIndex: 1 });
  assert.deepEqual(activeAt(lines, 3.2), { lineIndex: 1, wordIndex: -1 });
});

test('supports repeated timestamps and empty metadata', () => {
  const lines = parseLrc('[ar:Example]\n[00:01.00][00:05.00]Echo');
  assert.deepEqual(lines.map(line => line.time), [1, 5]);
  assert.equal(timestamp('invalid'), null);
});
