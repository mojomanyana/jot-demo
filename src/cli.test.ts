import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const CLI_PATH = path.resolve('src/cli.ts');

function run(args: string[], env: Record<string, string> = {}): { stdout: string; exitCode: number } {
  try {
    const stdout = execFileSync('npx', ['tsx', CLI_PATH, ...args], {
      encoding: 'utf-8',
      env: { ...process.env, ...env },
      timeout: 5000,
    });
    return { stdout, exitCode: 0 };
  } catch (err: unknown) {
    const e = err as { stdout?: string; stderr?: string; status?: number };
    return { stdout: (e.stdout ?? '') + (e.stderr ?? ''), exitCode: e.status ?? 1 };
  }
}

describe('cli integration', () => {
  let tmpDir: string;
  let jotFile: string;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'jot-cli-test-'));
    jotFile = path.join(tmpDir, '.jot.json');
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('no args prints usage and exits 1', () => {
    const { stdout, exitCode } = run([], { JOT_FILE: jotFile });
    expect(stdout).toContain('Usage');
    expect(exitCode).toBe(1);
  });

  it('add with no text prints error and exits 1', () => {
    const { stdout, exitCode } = run(['add'], { JOT_FILE: jotFile });
    expect(stdout).toContain('Usage');
    expect(exitCode).toBe(1);
  });

  it('add prints confirmation', () => {
    const { stdout, exitCode } = run(['add', 'buy', 'milk'], { JOT_FILE: jotFile });
    expect(stdout).toContain('Added:');
    expect(stdout).toContain('buy milk');
    expect(exitCode).toBe(0);
  });

  it('list shows added notes', () => {
    run(['add', 'test note'], { JOT_FILE: jotFile });
    const { stdout, exitCode } = run(['list'], { JOT_FILE: jotFile });
    expect(stdout).toContain('test note');
    expect(exitCode).toBe(0);
  });
});
