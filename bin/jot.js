#!/usr/bin/env node

import { add } from '../src/commands/add.js';
import { list } from '../src/commands/list.js';
import { show } from '../src/commands/show.js';
import { search } from '../src/commands/search.js';

const commands = { add, list, show, search };
const [cmd, ...rest] = process.argv.slice(2);

if (!cmd || !commands[cmd]) {
  console.error('Usage: jot <add|list|show|search> [options]');
  console.error('');
  console.error('Commands:');
  console.error('  add "note text" [--file <path>...]   Create a note');
  console.error('  list [--limit N]                     List recent notes');
  console.error('  show <id>                            Show a note');
  console.error('  search <term>                        Search notes');
  process.exit(1);
}

try {
  await commands[cmd](rest);
} catch (err) {
  console.error(`jot: ${err.message}`);
  process.exit(1);
}
