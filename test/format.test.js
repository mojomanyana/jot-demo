import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { generateId, parseTimestamp, formatNoteMarkdown } from '../src/format.js';

describe('generateId', () => {
  it('returns timestamp-based ID with 4 hex suffix', () => {
    const id = generateId();
    assert.match(id, /^\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}-[0-9a-f]{4}$/);
  });

  it('produces unique IDs on rapid calls', () => {
    const ids = new Set(Array.from({ length: 100 }, () => generateId()));
    assert.equal(ids.size, 100);
  });
});

describe('parseTimestamp', () => {
  it('extracts correct date from ID', () => {
    const id = '2026-05-12T14-32-01-a3f1';
    const date = parseTimestamp(id);
    assert.equal(date.getFullYear(), 2026);
    assert.equal(date.getMonth(), 4); // 0-indexed
    assert.equal(date.getDate(), 12);
    assert.equal(date.getHours(), 14);
    assert.equal(date.getMinutes(), 32);
    assert.equal(date.getSeconds(), 1);
  });
});

describe('formatNoteMarkdown', () => {
  it('formats note with no attachments', () => {
    const md = formatNoteMarkdown('remember the thing', []);
    assert.ok(md.includes('# remember the thing'));
    assert.ok(!md.includes('## Attachments'));
  });

  it('formats note with attachments', () => {
    const md = formatNoteMarkdown('check this', ['/home/user/config.yaml']);
    assert.ok(md.includes('# check this'));
    assert.ok(md.includes('## Attachments'));
    assert.ok(md.includes('config.yaml'));
  });

  it('handles multiline text', () => {
    const md = formatNoteMarkdown('first line\nsecond line', []);
    assert.ok(md.includes('# first line'));
    assert.ok(md.includes('second line'));
  });
});
