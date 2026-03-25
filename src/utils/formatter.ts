import chalk from 'chalk';

export function formatSection(title: string, content: string) {
  console.log(chalk.bold.cyan(`\n${title}:`));
  console.log(content.trim());
}
