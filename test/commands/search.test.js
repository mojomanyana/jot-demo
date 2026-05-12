import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { search } from '../../src/commands/search.js';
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

describe('search command', () => {
  it('finds matching notes', async () => {
    await ensureJotDir();
    await saveNote('2026-01-01T10-00-00-aaaa', formatNoteMarkdown('check the config', []), []);
    await saveNote('2026-01-02T10-00-00-bbbb', formatNoteMarkdown('unrelated note', []), []);
    await search(['config']);
    assert.equal(logged.length, 1);
    assert.ok(logged[0].includes('aaaa'));
    console.log = origLog;
  });

  it('shows message on no match', async () => {
    await ensureJotDir();
    await saveNote('2026-01-01T10-00-00-cccc', formatNoteMarkdown('hello', []), []);
    await search(['zzzznotfound']);
    assert.ok(logged[0].includes('No matches'));
    console.log = origLog;
  });
});
