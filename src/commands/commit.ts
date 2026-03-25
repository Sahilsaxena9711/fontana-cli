import * as readline from 'readline';
import { logger } from '../utils/logger.js';
import { formatSection } from '../utils/formatter.js';
import { isGitRepo, getStagedDiff, commitChanges } from '../services/git.js';
import { generateContent } from '../services/llm.js';

async function askQuestion(query: string): Promise<string> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });
  return new Promise(resolve => rl.question(query, (ans) => {
    rl.close();
    resolve(ans);
  }));
}

export async function commitCommand() {
  if (!(await isGitRepo())) {
    logger.error('Not a git repository.');
    process.exit(1);
  }

  const spinner = logger.spinner('Analyzing staged diff...');
  try {
    const diff = await getStagedDiff();
    if (!diff.trim()) {
      spinner.stop();
      logger.warn('No staged changes found. Use `git add` to stage changes before committing.');
      process.exit(0);
    }

    spinner.text = 'Generating commit message with LLM...';

    const prompt = `
Generate a concise, conventional commit message for the following git diff.
Format as JSON with a single key "message". Example: {"message": "feat: add user login"}
Do not include any other markdown or text outside the JSON.

Diff:
${diff.slice(0, 10000)}
`;

    const responseText = await generateContent(prompt, true);
    let message = '';
    try {
      const parsed = JSON.parse(responseText);
      message = parsed.message || 'Update based on changes';
    } catch {
      spinner.stop();
      logger.error('Failed to parse commit message from LLM.');
      process.exit(1);
    }

    spinner.stop();
    formatSection('Generated Commit Message', message);

    const answer = await askQuestion('\nDo you want to use this commit message? (y/n) ');
    if (answer.trim().toLowerCase() === 'y') {
      try {
        await commitChanges(message);
        logger.success('Committed successfully!');
      } catch (commitErr: any) {
        logger.error(`Commit failed: ${commitErr.message}`);
      }
    } else {
      logger.info('Commit aborted.');
    }
  } catch (error: any) {
    spinner.fail(`Failed to generate commit: ${error.message}`);
  }
}
