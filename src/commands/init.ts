import chalk from 'chalk';
import ora from 'ora';
import { exec, spawn } from 'child_process';
import { promisify } from 'util';
import { config } from '../config/index.js';
import * as readline from 'readline';
import process from 'process';

const execAsync = promisify(exec);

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

async function runCommandInherit(cmd: string, args: string[]): Promise<boolean> {
  return new Promise((resolve) => {
    const proc = spawn(cmd, args, { stdio: 'inherit' });
    proc.on('close', (code) => {
      resolve(code === 0);
    });
    proc.on('error', () => {
      resolve(false);
    });
  });
}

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

export async function initCommand() {
  console.clear();
  console.log(chalk.cyan(asciiArt));
  console.log(chalk.bold.magenta('\n✨ Welcome to Fontana CLI Configuration ✨\n'));

  // 1. Check Git
  const gitSpinner = ora('Checking Git installation...').start();
  try {
    const { stdout } = await execAsync('git --version');
    gitSpinner.succeed(chalk.green(`Git found: ${stdout.trim()}`));
  } catch {
    gitSpinner.stop();
    const answer = await askQuestion(chalk.yellow(`⚠ Git is not installed! Would you like to install it now? (Y/n) `));
    if (answer.trim().toLowerCase() !== 'n') {
      console.log(chalk.cyan(`\nInstalling Git...\n`));
      let success = false;
      if (process.platform === 'darwin') {
        success = await runCommandInherit('brew', ['install', 'git']);
      } else if (process.platform === 'linux') {
        success = await runCommandInherit('sudo', ['apt-get', 'install', '-y', 'git']);
      } else if (process.platform === 'win32') {
        success = await runCommandInherit('winget', ['install', '--id', 'Git.Git', '-e', '--source', 'winget']);
      } else {
        console.log(chalk.red('Auto-install not supported for this OS. Please install Git manually.'));
      }

      if (success) {
        console.log(chalk.green(`\n✔ Successfully installed Git!\n`));
      } else {
        console.log(chalk.red(`\n✖ Failed to install Git. Please install it manually.`));
        process.exit(1);
      }
    } else {
      console.log(chalk.red('\nGit is required to use Fontana. Exiting...'));
      process.exit(1);
    }
  }

  // 1.5. Check Ollama binary
  const ollamaBinSpinner = ora('Checking Ollama installation...').start();
  try {
    const { stdout } = await execAsync('ollama --version');
    ollamaBinSpinner.succeed(chalk.green(`Ollama binary found: ${stdout.trim()}`));
  } catch {
    ollamaBinSpinner.stop();
    const answer = await askQuestion(chalk.yellow(`⚠ Ollama is not installed! Would you like to install it now? (Y/n) `));
    if (answer.trim().toLowerCase() !== 'n') {
      console.log(chalk.cyan(`\nInstalling Ollama...\n`));
      let success = false;

      if (process.platform === 'darwin') {
        // Use Homebrew Cask to install Ollama which gives the nice Mac app!
        success = await runCommandInherit('brew', ['install', '--cask', 'ollama']);
      } else if (process.platform === 'linux') {
        // Standard linux install script for ollama
        success = await runCommandInherit('sh', ['-c', 'curl -fsSL https://ollama.com/install.sh | sh']);
      } else if (process.platform === 'win32') {
        // Windows Package Manager
        success = await runCommandInherit('winget', ['install', '--id', 'Ollama.Ollama', '-e', '--source', 'winget']);
      } else {
        console.log(chalk.red('Auto-install not supported for this OS. Please visit https://ollama.com/download'));
      }

      if (success) {
        console.log(chalk.green(`\n✔ Successfully installed Ollama!`));
        console.log(chalk.cyan(`Starting Ollama background service...`));
        if (process.platform === 'darwin') {
           // We can launch the cask app using open to initialize it.
           await execAsync('open -a Ollama').catch(() => {});
        }
        // Give the service a few seconds to spin up its API natively
        await new Promise(r => setTimeout(r, 4000));
        console.log();
      } else {
        console.log(chalk.red(`\n✖ Failed to install Ollama. Please install it manually.`));
      }
    } else {
      console.log(chalk.yellow(`\nSkipping Ollama installation. Local AI features won't work until installed.\n`));
    }
  }

  // 2. Check LLM connection
  const llmSpinner = ora('Checking LLM connection...').start();
  try {
    const { endpoint, model } = config.llm;
    if (endpoint.includes('localhost') || endpoint.includes('127.0.0.1')) {
      llmSpinner.text = 'Checking local Ollama instance...';
      const res = await fetch('http://localhost:11434/api/tags');
      if (res.ok) {
        llmSpinner.succeed(chalk.green('Ollama is running locally and ready!'));
        
        // 3. Check if the model is installed
        const modelSpinner = ora(`Checking if model '${model}' is installed...`).start();
        const data = await res.json();
        const models = data.models || [];
        const isInstalled = models.some((m: any) => m.name === model || m.name.startsWith(model + ':'));
        
        if (isInstalled) {
          modelSpinner.succeed(chalk.green(`Model '${model}' is installed.`));
        } else {
          modelSpinner.stop();
          const answer = await askQuestion(chalk.yellow(`⚠ Model '${model}' is NOT installed! Would you like to install it now? (Y/n) `));
          if (answer.trim().toLowerCase() !== 'n') {
            console.log(chalk.cyan(`\nPulling ${model} from Ollama... (This might take a while depending on your internet connection)\n`));
            const success = await runCommandInherit('ollama', ['pull', model]);
            if (success) {
              console.log(chalk.green(`\n✔ Successfully installed ${model}!`));
            } else {
              console.log(chalk.red(`\n✖ Failed to install ${model}. Please install it manually.`));
            }
          } else {
            console.log(chalk.gray(`\nPlease run the following command to install it manually later:`));
            console.log(chalk.cyan(`  ollama pull ${model}\n`));
          }
        }
      } else {
        throw new Error('Ollama not ready');
      }
    } else {
      llmSpinner.succeed(chalk.green(`Using external endpoint: ${endpoint}`));
    }
  } catch (error) {
    llmSpinner.warn(chalk.yellow('Ollama is not running locally. Please ensure Ollama is running or configure FONTANA_OLLAMA_ENDPOINT.'));
  }

  console.log(chalk.bold.cyan('\n🚀 Setup Verification Complete! Fontana is ready to supercharge your git workflow.'));
  console.log(chalk.gray('\nTry running:'));
  console.log(chalk.white('  $ fontana explain'));
  console.log(chalk.white('  $ fontana commit'));
  console.log(chalk.white('  $ fontana pr\n'));
}
