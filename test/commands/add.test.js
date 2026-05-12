import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { add } from '../../src/commands/add.js';

let tmpDir;
let logged;
const origLog = console.log;

beforeEach(async () => {
  tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'jot-test-'));
  process.env.JOT_HOME = tmpDir;
  logged = [];
  console.log = (...args) => logged.push(args.join(' '));
});

describe('add command', () => {
  it('creates note from argv', async () => {
    await add(['hello world']);
    const files = (await fs.readdir(tmpDir)).filter(f => f.endsWith('.md'));
    assert.equal(files.length, 1);
    const content = await fs.readFile(path.join(tmpDir, files[0]), 'utf8');
    assert.ok(content.includes('# hello world'));
    assert.equal(logged.length, 1); // prints the ID
    console.log = origLog;
  });

  it('attaches symlink with --file', async () => {
    const original = path.join(tmpDir, 'data.txt');
    await fs.writeFile(original, 'content');
    await add(['with file', '--file', original]);
    const files = (await fs.readdir(tmpDir)).filter(f => f.endsWith('.md'));
    const id = files[0].replace(/\.md$/, '');
    const linkPath = path.join(tmpDir, id, 'data.txt');
    const stat = await fs.lstat(linkPath);
    assert.ok(stat.isSymbolicLink());
    console.log = origLog;
  });

  it('throws with no text', async () => {
    await assert.rejects(() => add([]), { message: /Usage/ });
    console.log = origLog;
  });
});
