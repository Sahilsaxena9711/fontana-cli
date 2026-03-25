#!/usr/bin/env node

import { Command } from 'commander';
import { explainCommand } from '../src/commands/explain.js';
import { commitCommand } from '../src/commands/commit.js';
import { prCommand } from '../src/commands/pr.js';
import { initCommand } from '../src/commands/init.js';
import { readFile } from 'fs/promises';
import { fileURLToPath } from 'url';
import path from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function bootstrap() {
  const packageJsonPath = path.resolve(__dirname, '../../package.json');
  let version = 'unknown';
  try {
    const pkg = JSON.parse(await readFile(packageJsonPath, 'utf-8'));
    version = pkg.version;
  } catch (e) {
    // Ignore if package.json can't be found/read
  }

  const program = new Command();

  program
    .name('fontana')
    .description('AI-powered Git intelligence CLI')
    .version(version);

  program
    .command('explain')
    .description('Explain current git diffs')
    .action(explainCommand);

  program
    .command('commit')
    .description('Generate a commit message for staged changes')
    .action(commitCommand);

  program
    .command('pr')
    .description('Generate PR title and description vs main branch')
    .action(prCommand);

  program
    .command('init')
    .description('Initialize and verify Fontana setup')
    .action(initCommand);

  await program.parseAsync(process.argv);
}

bootstrap().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
