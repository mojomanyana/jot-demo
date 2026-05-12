import { randomBytes } from 'node:crypto';
import path from 'node:path';

export function generateId() {
  const now = new Date();
  const ts = now.toISOString()
    .replace(/\.\d{3}Z$/, '')
    .replaceAll(':', '-');
  const suffix = randomBytes(2).toString('hex');
  return `${ts}-${suffix}`;
}

export function parseTimestamp(id) {
  // ID format: YYYY-MM-DDTHH-MM-SS-xxxx
  const match = id.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2})-(\d{2})-(\d{2})/);
  if (!match) throw new Error(`Invalid note ID: ${id}`);
  const [, year, month, day, hour, min, sec] = match;
  return new Date(+year, +month - 1, +day, +hour, +min, +sec);
}

export function formatNoteMarkdown(text, attachments) {
  const lines = text.split('\n');
  const title = lines[0];
  const body = lines.slice(1).join('\n').trim();

  let md = `# ${title}\n`;
  if (body) {
    md += `\n${body}\n`;
  }

  if (attachments.length > 0) {
    md += '\n## Attachments\n\n';
    for (const att of attachments) {
      const name = path.basename(att);
      md += `- [${name}](${att})\n`;
    }
  }

  return md;
}
