import { parseArgs } from 'node:util';
import path from 'node:path';
import { generateId, formatNoteMarkdown } from '../format.js';
import { ensureJotDir, saveNote } from '../store.js';

export async function add(argv) {
  const { values, positionals } = parseArgs({
    args: argv,
    options: {
      file: { type: 'string', multiple: true, short: 'f' },
    },
    allowPositionals: true,
  });

  const text = positionals[0];
  if (!text) {
    throw new Error('Usage: jot add "note text" [--file <path>...]');
  }

  const attachments = (values.file || []).map(f => path.resolve(f));
  const id = generateId();
  const md = formatNoteMarkdown(text, attachments);

  await ensureJotDir();
  await saveNote(id, md, attachments);

  console.log(id);
}
