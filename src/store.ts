import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import type { Note } from './types.js';

function defaultPath(): string {
  return process.env['JOT_FILE'] ?? path.join(os.homedir(), '.jot.json');
}

export function loadNotes(filePath?: string): Note[] {
  const fp = filePath ?? defaultPath();

  if (!fs.existsSync(fp)) {
    return [];
  }

  const data = fs.readFileSync(fp, 'utf-8');
  return JSON.parse(data) as Note[];
}

export function saveNote(text: string, filePath?: string): Note {
  const fp = filePath ?? defaultPath();
  const notes = loadNotes(fp);

  const note: Note = {
    id: crypto.randomUUID(),
    text,
    createdAt: new Date().toISOString(),
  };

  notes.push(note);

  const tmp = fp + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(notes, null, 2));
  fs.renameSync(tmp, fp);

  return note;
}
