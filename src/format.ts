import type { Note } from './types.js';

export function formatNotes(notes: Note[]): string {
  if (notes.length === 0) {
    return 'No notes yet.';
  }

  return notes
    .map((note, i) => `${i + 1}. ${note.text} (${note.createdAt.slice(0, 10)})`)
    .join('\n');
}
