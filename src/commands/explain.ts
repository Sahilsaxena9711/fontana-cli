import { logger } from '../utils/logger.js';
import { formatSection } from '../utils/formatter.js';
import { isGitRepo, getDiff } from '../services/git.js';
import { generateContent } from '../services/llm.js';

export async function explainCommand() {
  if (!(await isGitRepo())) {
    logger.error('Not a git repository.');
    return;
  }

  const spinner = logger.spinner('Analyzing git diff...');
  try {
    const diff = await getDiff();
    if (!diff.trim()) {
      spinner.stop();
      logger.warn('No changes found compared to HEAD.');
      return;
    }

    spinner.text = 'Generating explanation with LLM...';

    const prompt = `
You are an expert developer. Read the following git diff and output a structured explanation in JSON format.
Include these exact 3 keys:
1. "summary": A bulleted list of what changed.
2. "why": The purpose of the changes.
3. "risk": Potential impact or risks.

Diff:
${diff.slice(0, 10000)}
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

    if (parsed.summary) formatSection('Summary', Array.isArray(parsed.summary) ? parsed.summary.join('\n') : String(parsed.summary));
    if (parsed.why) formatSection('Why', Array.isArray(parsed.why) ? parsed.why.join('\n') : String(parsed.why));
    if (parsed.risk) formatSection('Risk', Array.isArray(parsed.risk) ? parsed.risk.join('\n') : String(parsed.risk));

    const fileMatches = [...diff.matchAll(/^diff --git a\/(.+) b\/.+$/gm)];
    const files = Array.from(new Set(fileMatches.map(m => m[1])));
    if (files.length) {
      formatSection('Files', files.map(f => `• ${f}`).join('\n'));
    }

  } catch (error: any) {
    spinner.fail(`Failed to explain diff: ${error.message}`);
  }
}
