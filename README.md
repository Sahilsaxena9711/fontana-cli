# Fontana CLI ⛲

AI-powered Git intelligence CLI that helps developers:
1. Explain git diffs
2. Generate commit messages
3. Generate PR summaries

## 📦 Installation

\`\`\`bash
npm install -g fontana
\`\`\`

## 🚀 Usage

### Explain Diffs
To get an explanation of the changes in your working directory compared to HEAD:
\`\`\`bash
fontana explain
\`\`\`

### Generate Commit Messages
Stage your changes (`git add .`) and run:
\`\`\`bash
fontana commit
\`\`\`
It will propose a commit message and optionally commit it for you.

### Generate PR Summaries
To generate a PR title and description based on the differences from your `main` branch:
\`\`\`bash
fontana pr
\`\`\`

## ⚙️ Configuration

By default, Fontana uses the local Ollama instance (\`http://localhost:11434/api/generate\`) and the \`qwen\` model.