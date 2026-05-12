import { parseArgs } from 'node:util';
import { ensureJotDir, listNotes } from '../store.js';

export async function list(argv) {
  const { values } = parseArgs({
    args: argv,
    options: {
      limit: { type: 'string', short: 'n' },
    },
    allowPositionals: true,
  });

  const limit = values.limit ? parseInt(values.limit, 10) : 10;

  await ensureJotDir();
  const notes = await listNotes(limit);

  if (notes.length === 0) {
    console.log('No notes yet.');
    return;
  }

  for (const note of notes) {
    const shortId = note.id.slice(-4);
    const date = note.timestamp.toISOString().slice(0, 10);
    const time = note.timestamp.toTimeString().slice(0, 5);
    console.log(`  ${shortId}  ${date} ${time}  ${note.firstLine}`);
  }
}
