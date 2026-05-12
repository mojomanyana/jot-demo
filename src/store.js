import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { parseTimestamp } from './format.js';

export function getJotDir() {
  return process.env.JOT_HOME || path.join(os.homedir(), '.jot');
}

export async function ensureJotDir() {
  await fs.mkdir(getJotDir(), { recursive: true });
}

export async function saveNote(id, markdownContent, attachments) {
  const jotDir = getJotDir();
  const notePath = path.join(jotDir, `${id}.md`);
  await fs.writeFile(notePath, markdownContent, 'utf8');

  if (attachments.length > 0) {
    const attDir = path.join(jotDir, id);
    await fs.mkdir(attDir, { recursive: true });

    for (const att of attachments) {
      const absTarget = path.resolve(att);
      try {
        await fs.access(absTarget);
      } catch {
        throw new Error(`Attachment does not exist: ${att}`);
      }
      const linkName = path.basename(absTarget);
      await fs.symlink(absTarget, path.join(attDir, linkName));
    }
  }
}

export async function listNotes(limit = 10) {
  const jotDir = getJotDir();
  let entries;
  try {
    entries = await fs.readdir(jotDir);
  } catch {
    return [];
  }

  const mdFiles = entries.filter(e => e.endsWith('.md')).sort().reverse();
  const limited = mdFiles.slice(0, limit);

  const notes = [];
  for (const file of limited) {
    const id = file.replace(/\.md$/, '');
    const content = await fs.readFile(path.join(jotDir, file), 'utf8');
    const firstLine = content.split('\n').find(l => l.startsWith('# '));
    notes.push({
      id,
      timestamp: parseTimestamp(id),
      firstLine: firstLine ? firstLine.replace(/^#\s+/, '') : '(empty)',
    });
  }

  return notes;
}

export async function readNote(id) {
  const jotDir = getJotDir();
  const notePath = path.join(jotDir, `${id}.md`);

  try {
    await fs.access(notePath);
  } catch {
    throw new Error(`Note not found: ${id}`);
  }

  const text = await fs.readFile(notePath, 'utf8');
  const attachments = [];

  const attDir = path.join(jotDir, id);
  try {
    const attEntries = await fs.readdir(attDir);
    for (const name of attEntries) {
      const linkPath = path.join(attDir, name);
      let target;
      let exists = true;
      try {
        target = await fs.readlink(linkPath);
        await fs.access(target);
      } catch {
        exists = false;
      }
      attachments.push({ name, target, exists });
    }
  } catch {
    // No attachments directory — that's fine.
  }

  return { id, timestamp: parseTimestamp(id), text, attachments };
}

export async function searchNotes(term) {
  const jotDir = getJotDir();
  let entries;
  try {
    entries = await fs.readdir(jotDir);
  } catch {
    return [];
  }

  const mdFiles = entries.filter(e => e.endsWith('.md')).sort().reverse();
  const lowerTerm = term.toLowerCase();
  const results = [];

  for (const file of mdFiles) {
    const content = await fs.readFile(path.join(jotDir, file), 'utf8');
    const lowerContent = content.toLowerCase();
    if (lowerContent.includes(lowerTerm)) {
      const id = file.replace(/\.md$/, '');
      const lines = content.split('\n');
      const firstLine = lines.find(l => l.startsWith('# '));
      const matchedLine = lines.find(l => l.toLowerCase().includes(lowerTerm));
      results.push({
        id,
        timestamp: parseTimestamp(id),
        firstLine: firstLine ? firstLine.replace(/^#\s+/, '') : '(empty)',
        matchedLine: matchedLine?.trim() || '',
      });
    }
  }

  return results;
}
