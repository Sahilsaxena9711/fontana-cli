# Fontana CLI ⛲

An elegant, AI-powered Git intelligence CLI that revolutionizes your daily developer workflow. It seamlessly interact with your local LLMs (via Ollama) to autonomously explain differences, generate standard git commit messages, and write Pull Request summaries. 

---

## 📦 Installation

Install the package globally using npm:

```bash
npm install -g fontana-cli
```

After installation, initialize and verify your setup. Fontana will automatically check if Git and Ollama are installed, and can autonomously install them for you if they are missing!

```bash
fontana init
```

---

## 🚀 Usage

### 🔍 Explain Diffs
To get an instant explanation of the changes in your working directory compared to HEAD:

```bash
fontana explain
```

### 📝 Generate Commit Messages
Stage your changes and let Fontana propose a conventional commit message. It will interactively ask if you want to apply the commit!

```bash
git add .
fontana commit
```

### 🚢 Generate PR Summaries
To generate a comprehensive PR title and markdown description based on the differences between your current branch and the `main` branch:

```bash
fontana pr
```

---

## ⚙️ Configuration

By default, Fontana intelligently defaults to utilizing your local **Ollama** instance (`http://localhost:11434/api/generate`) and the powerful `qwen2.5-coder:7b` model to ensure complete privacy and zero API costs.

---

## License
MIT