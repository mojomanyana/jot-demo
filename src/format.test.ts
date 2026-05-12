import { describe, it, expect } from 'vitest';
import { formatNotes } from './format.js';
import type { Note } from './types.js';

describe('formatNotes', () => {
  it('returns empty message when no notes', () => {
    expect(formatNotes([])).toBe('No notes yet.');
  });

  it('returns numbered list with text and date', () => {
    const notes: Note[] = [
      { id: 'a', text: 'buy milk', createdAt: '2026-05-13T10:00:00.000Z' },
      { id: 'b', text: 'fix bug', createdAt: '2026-05-13T11:30:00.000Z' },
    ];

    const output = formatNotes(notes);
    expect(output).toContain('1.');
    expect(output).toContain('buy milk');
    expect(output).toContain('2026-05-13');
    expect(output).toContain('2.');
    expect(output).toContain('fix bug');
  });
});
