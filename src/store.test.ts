import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { loadNotes, saveNote } from './store.js';

describe('store', () => {
  let tmpDir: string;
  let filePath: string;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'jot-test-'));
    filePath = path.join(tmpDir, 'jot.json');
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('loadNotes returns [] when file missing', () => {
    const notes = loadNotes(filePath);
    expect(notes).toEqual([]);
  });

  it('saveNote creates file and returns note', () => {
    const note = saveNote('buy milk', filePath);

    expect(note.text).toBe('buy milk');
    expect(note.id).toBeTruthy();
    expect(note.createdAt).toBeTruthy();
    expect(fs.existsSync(filePath)).toBe(true);
  });

  it('saveNote appends to existing notes', () => {
    saveNote('first', filePath);
    saveNote('second', filePath);

    const notes = loadNotes(filePath);
    expect(notes).toHaveLength(2);
    expect(notes[0].text).toBe('first');
    expect(notes[1].text).toBe('second');
  });

  it('loadNotes reads saved notes (round-trip)', () => {
    const saved = saveNote('round trip test', filePath);
    const notes = loadNotes(filePath);

    expect(notes).toHaveLength(1);
    expect(notes[0].id).toBe(saved.id);
    expect(notes[0].text).toBe(saved.text);
    expect(notes[0].createdAt).toBe(saved.createdAt);
  });
});
