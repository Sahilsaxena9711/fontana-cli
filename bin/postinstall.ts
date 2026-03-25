import chalk from 'chalk';

const asciiArt = `
  █████  ▒█████   ███▄    █ ▄▄▄█████▓ ▄▄▄       ███▄    █  ▄▄▄      
▓██   ▒ ██▒  ██▒ ██ ▀█   █ ▓  ██▒ ▓▒▒████▄     ██ ▀█   █ ▒████▄    
▒████ ░ ██░  ██▒▓██  ▀█ ██▒▒ ▓██░ ▒░▒██  ▀█▄  ▓██  ▀█ ██▒▒██  ▀█▄  
░▓█▒  ░ ██   ██░▓██▒  ▐▌██▒░ ▓██▓ ░ ░██▄▄▄▄██ ▓██▒  ▐▌██▒░██▄▄▄▄██ 
░▒█░  ░  ████▓▒░▒██░   ▓██░  ▒██▒ ░  ▓█   ▓██▒▒██░   ▓██░ ▓█   ▓██▒
 ▒ ░  ░  ▒░▒░▒░ ░ ▒░   ▒ ▒   ▒ ░     ▒▒   ▓▒█░░ ▒░   ▒ ▒  ▒▒   ▓▒█░
 ░       ░ ▒ ▒░ ░ ░░   ░ ▒░  ░        ▒   ▒▒ ░░ ░░   ░ ▒░  ▒   ▒▒ ░
 ░ ░   ░ ░ ░ ▒     ░   ░ ░   ░        ░   ▒      ░   ░ ░   ░   ▒   
           ░ ░           ░                ░  ░         ░       ░  ░
`;

function run() {
  console.log('\n');
  console.log(chalk.cyan(asciiArt));
  console.log(chalk.bold.magenta('\n✨ Welcome to Fontana! Your AI-powered Git CLI ✨\n'));
  
  console.log(chalk.white('Fontana has been successfully installed.'));
  console.log(chalk.gray('To get started and verify your setup, run:\n'));
  
  console.log(chalk.green('  $ fontana init\n'));
  
  console.log(chalk.gray('Or try one of the commands:'));
  console.log(chalk.white('  fontana explain') + chalk.gray(' - Explain the current git diffs'));
  console.log(chalk.white('  fontana commit ') + chalk.gray(' - Generate a commit message for staged changes'));
  console.log(chalk.white('  fontana pr     ') + chalk.gray(' - Generate a PR title and description\n'));
}

run();
