import { logger } from '../utils/logger.js';
import { formatSection } from '../utils/formatter.js';
import { isGitRepo, getBranchDiff } from '../services/git.js';
import { generateContent } from '../services/llm.js';

export async function prCommand() {
  if (!(await isGitRepo())) {
    logger.error('Not a git repository.');
    return;
  }

  const spinner = logger.spinner('Analyzing branch differences...');
  try {
    const diff = await getBranchDiff();
    if (!diff.trim()) {
      spinner.stop();
      logger.warn('No differences found compared to main branch.');
      return;
    }

    spinner.text = 'Generating PR summary with LLM...';

    const prompt = `
You are an expert developer. Read the following branch diff and generate a Pull Request summary.
Respond in JSON format with exactly two keys:
1. "title": A concise PR title.
2. "description": A markdown-formatted PR description detailing what was done and why.

Diff:
${diff.slice(0, 15000)}
`;

    const responseText = await generateContent(prompt, true);
    let parsed: any;
    try {
      parsed = JSON.parse(responseText);
    } catch {
      spinner.stop();
      logger.error('Failed to parse structured LLM output.');
      return;
    }

    spinner.stop();

    if (parsed.title) formatSection('PR Title', parsed.title);
    if (parsed.description) formatSection('PR Description', parsed.description);

  } catch (error: any) {
    spinner.fail(`Failed to generate PR summary: ${error.message}`);
  }
}
