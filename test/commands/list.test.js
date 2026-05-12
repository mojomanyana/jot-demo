import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { list } from '../../src/commands/list.js';
import { saveNote, ensureJotDir } from '../../src/store.js';
import { formatNoteMarkdown } from '../../src/format.js';

let tmpDir;
let logged;
const origLog = console.log;

beforeEach(async () => {
  tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'jot-test-'));
  process.env.JOT_HOME = tmpDir;
  logged = [];
  console.log = (...args) => logged.push(args.join(' '));
});

describe('list command', () => {
  it('shows recent notes', async () => {
    await ensureJotDir();
    await saveNote('2026-01-01T10-00-00-aaaa', formatNoteMarkdown('first note', []), []);
    await saveNote('2026-01-02T10-00-00-bbbb', formatNoteMarkdown('second note', []), []);
    await list([]);
    assert.equal(logged.length, 2);
    assert.ok(logged[0].includes('second note'));
    assert.ok(logged[1].includes('first note'));
    console.log = origLog;
  });

  it('shows message when empty', async () => {
    await ensureJotDir();
    await list([]);
    assert.ok(logged[0].includes('No notes'));
    console.log = origLog;
  });
});
