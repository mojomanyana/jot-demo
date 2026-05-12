import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { saveNote, listNotes, readNote, searchNotes, ensureJotDir, getJotDir } from '../src/store.js';
import { generateId, formatNoteMarkdown } from '../src/format.js';

let tmpDir;

beforeEach(async () => {
  tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'jot-test-'));
  process.env.JOT_HOME = tmpDir;
});

describe('ensureJotDir', () => {
  it('creates the jot directory if it does not exist', async () => {
    const dir = path.join(tmpDir, 'sub', 'notes');
    process.env.JOT_HOME = dir;
    await ensureJotDir();
    const stat = await fs.stat(dir);
    assert.ok(stat.isDirectory());
  });
});

describe('saveNote', () => {
  it('creates a markdown file', async () => {
    await ensureJotDir();
    const id = generateId();
    const md = formatNoteMarkdown('test note', []);
    await saveNote(id, md, []);
    const filePath = path.join(tmpDir, `${id}.md`);
    const content = await fs.readFile(filePath, 'utf8');
    assert.ok(content.includes('# test note'));
  });

  it('symlinks attachments', async () => {
    await ensureJotDir();
    const id = generateId();
    const original = path.join(tmpDir, 'original.txt');
    await fs.writeFile(original, 'hello');
    const md = formatNoteMarkdown('with attachment', [original]);
    await saveNote(id, md, [original]);

    const linkPath = path.join(tmpDir, id, 'original.txt');
    const stat = await fs.lstat(linkPath);
    assert.ok(stat.isSymbolicLink());
    const content = await fs.readFile(linkPath, 'utf8');
    assert.equal(content, 'hello');
  });

  it('throws on missing attachment', async () => {
    await ensureJotDir();
    const id = generateId();
    const md = formatNoteMarkdown('bad attachment', ['/nonexistent/file.txt']);
    await assert.rejects(
      () => saveNote(id, md, ['/nonexistent/file.txt']),
      { message: /does not exist/ }
    );
  });
});

describe('listNotes', () => {
  it('returns newest first', async () => {
    await ensureJotDir();
    const ids = [
      '2026-01-01T10-00-00-aaaa',
      '2026-01-02T10-00-00-bbbb',
      '2026-01-03T10-00-00-cccc',
    ];
    for (let i = 0; i < 3; i++) {
      await saveNote(ids[i], formatNoteMarkdown(`note ${i}`, []), []);
    }
    const notes = await listNotes();
    assert.equal(notes[0].id, ids[2]);
    assert.equal(notes[2].id, ids[0]);
  });

  it('respects limit', async () => {
    await ensureJotDir();
    for (let i = 0; i < 5; i++) {
      await saveNote(generateId(), formatNoteMarkdown(`note ${i}`, []), []);
    }
    const notes = await listNotes(2);
    assert.equal(notes.length, 2);
  });
});

describe('readNote', () => {
  it('returns full content and attachment info', async () => {
    await ensureJotDir();
    const id = generateId();
    const original = path.join(tmpDir, 'data.txt');
    await fs.writeFile(original, 'data');
    await saveNote(id, formatNoteMarkdown('full note', [original]), [original]);

    const note = await readNote(id);
    assert.equal(note.id, id);
    assert.ok(note.text.includes('# full note'));
    assert.equal(note.attachments.length, 1);
    assert.equal(note.attachments[0].name, 'data.txt');
    assert.equal(note.attachments[0].exists, true);
  });

  it('detects broken symlink', async () => {
    await ensureJotDir();
    const id = generateId();
    const original = path.join(tmpDir, 'temp.txt');
    await fs.writeFile(original, 'temp');
    await saveNote(id, formatNoteMarkdown('broken', [original]), [original]);
    await fs.unlink(original);

    const note = await readNote(id);
    assert.equal(note.attachments[0].exists, false);
  });

  it('throws on unknown ID', async () => {
    await ensureJotDir();
    await assert.rejects(
      () => readNote('nonexistent-id'),
      { message: /not found/ }
    );
  });
});

describe('searchNotes', () => {
  it('finds case-insensitive match', async () => {
    await ensureJotDir();
    const id = generateId();
    await saveNote(id, formatNoteMarkdown('check the CONFIG file', []), []);

    const results = await searchNotes('config');
    assert.equal(results.length, 1);
    assert.equal(results[0].id, id);
  });

  it('returns empty for no match', async () => {
    await ensureJotDir();
    await saveNote(generateId(), formatNoteMarkdown('hello world', []), []);
    const results = await searchNotes('zzzznotfound');
    assert.equal(results.length, 0);
  });
});
