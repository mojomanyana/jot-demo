import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { show } from '../../src/commands/show.js';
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

describe('show command', () => {
  it('displays note by partial ID', async () => {
    await ensureJotDir();
    await saveNote('2026-01-01T10-00-00-abcd', formatNoteMarkdown('my note', []), []);
    await show(['abcd']);
    assert.ok(logged.some(l => l.includes('# my note')));
    console.log = origLog;
  });

  it('reports broken attachment', async () => {
    await ensureJotDir();
    const original = path.join(tmpDir, 'temp.txt');
    await fs.writeFile(original, 'data');
    await saveNote('2026-01-01T10-00-00-ef01', formatNoteMarkdown('attached', [original]), [original]);
    await fs.unlink(original);

    await show(['ef01']);
    assert.ok(logged.some(l => l.includes('✗')));
    console.log = origLog;
  });

  it('throws on unknown ID', async () => {
    await ensureJotDir();
    await assert.rejects(() => show(['zzzz']), { message: /not found/ });
    console.log = origLog;
  });
});
