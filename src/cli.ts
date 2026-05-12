#!/usr/bin/env node

import { loadNotes, saveNote } from './store.js';
import { formatNotes } from './format.js';

const [command, ...rest] = process.argv.slice(2);

switch (command) {
  case 'add': {
    const text = rest.join(' ');
    if (!text) {
      console.error('Usage: jot add <text>');
      process.exit(1);
    }
    const note = saveNote(text);
    console.log(`Added: "${note.text}"`);
    break;
  }
  case 'list': {
    const notes = loadNotes();
    console.log(formatNotes(notes));
    break;
  }
  default:
    console.log('Usage:\n  jot add <text>\n  jot list');
    process.exit(1);
}
