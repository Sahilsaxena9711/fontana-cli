import 'node:process';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure it loads the .env file from the root directory of the CLI
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config(); // also attempt to load from the user's cwd for local overrides

export const config = {
  llm: {
    endpoint: process.env.FONTANA_OLLAMA_ENDPOINT || 'http://localhost:11434/api/generate',
    model: process.env.FONTANA_OLLAMA_MODEL || 'qwen2.5-coder:7b',
    apiKey: process.env.FONTANA_API_KEY || ''
  }
};
