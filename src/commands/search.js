import { parseArgs } from 'node:util';
import { ensureJotDir, searchNotes } from '../store.js';

export async function search(argv) {
  const { positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
  });

  const term = positionals[0];
  if (!term) {
    throw new Error('Usage: jot search <term>');
  }

  await ensureJotDir();
  const results = await searchNotes(term);

  if (results.length === 0) {
    console.log('No matches.');
    return;
  }

  for (const note of results) {
    const shortId = note.id.slice(-4);
    const date = note.timestamp.toISOString().slice(0, 10);
    const time = note.timestamp.toTimeString().slice(0, 5);
    console.log(`  ${shortId}  ${date} ${time}  ${note.firstLine}`);
  }
}
