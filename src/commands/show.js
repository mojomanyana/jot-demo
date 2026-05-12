import { parseArgs } from 'node:util';
import fs from 'node:fs/promises';
import path from 'node:path';
import { ensureJotDir, readNote, getJotDir } from '../store.js';

export async function show(argv) {
  const { positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
  });

  const query = positionals[0];
  if (!query) {
    throw new Error('Usage: jot show <id>');
  }

  await ensureJotDir();
  const id = await resolveId(query);
  const note = await readNote(id);

  console.log(note.text);

  if (note.attachments.length > 0) {
    console.log('\nAttachments:');
    for (const att of note.attachments) {
      const status = att.exists ? '✓' : '✗ (broken)';
      console.log(`  ${status} ${att.name} → ${att.target || '?'}`);
    }
  }
}

async function resolveId(query) {
  const jotDir = getJotDir();
  let entries;
  try {
    entries = await fs.readdir(jotDir);
  } catch {
    throw new Error(`Note not found: ${query}`);
  }

  const matches = entries
    .filter(e => e.endsWith('.md'))
    .map(e => e.replace(/\.md$/, ''))
    .filter(id => id === query || id.endsWith(query));

  if (matches.length === 0) {
    throw new Error(`Note not found: ${query}`);
  }
  if (matches.length > 1) {
    throw new Error(`Ambiguous ID "${query}" — matches: ${matches.join(', ')}`);
  }

  return matches[0];
}
