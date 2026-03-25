import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export async function isGitRepo(): Promise<boolean> {
  try {
    await execAsync('git rev-parse --is-inside-work-tree');
    return true;
  } catch {
    return false;
  }
}

export async function getDiff(): Promise<string> {
  try {
    const { stdout } = await execAsync('git diff HEAD');
    return stdout;
  } catch (error) {
    throw new Error('Failed to get git diff');
  }
}

export async function getStagedDiff(): Promise<string> {
  try {
    const { stdout } = await execAsync('git diff --cached');
    return stdout;
  } catch (error) {
    throw new Error('Failed to get staged diff');
  }
}

export async function getBranchDiff(): Promise<string> {
  try {
    let mainBranch = 'main';
    try {
      await execAsync('git rev-parse --verify main');
    } catch {
      mainBranch = 'master';
    }
    const { stdout } = await execAsync(`git diff ${mainBranch}...HEAD`);
    return stdout;
  } catch (error) {
    throw new Error('Failed to get branch diff');
  }
}

export async function commitChanges(message: string): Promise<void> {
  try {
    const sanitizedMsg = message.replace(/"/g, '\\"');
    await execAsync(`git commit -m "${sanitizedMsg}"`);
  } catch (error) {
    throw new Error('Failed to commit changes');
  }
}
