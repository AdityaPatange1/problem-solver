# Problem Solver

> An advanced AGI to solve mathematical problems using advanced reasoning, thinking, communication and medium-based transmission.

## Quick Start

```bash
# Configure (first-time setup — prompts for Ollama Cloud API key)
npx problem-solver --configure

# Interactive chat mode
npx problem-solver --interactive

# Solve problems from a file
npx problem-solver --file p119.problem.json --output p119.solution.json
```

## Features

- **Ollama Cloud Engine** — Powered by Vercel AI SDK with OpenAI-compatible Ollama Cloud backend
- **Interactive Chat** — Terminal-based REPL for solving math problems conversationally
- **Formula Store** — 40+ built-in mathematical formulae across all major branches
- **Pattern Recognition** — Runtime engine that learns and recognizes problem patterns
- **Intelligent Cache** — Stores solutions, patterns, and context in `~/.ps/` for progressive learning
- **Secure Configuration** — API keys encrypted with AES-256-GCM, stored locally
- **Bulk Processing** — Define problems in JSON, solve them all at once
- **Stack-based Ordering** — Solve problems vertically (dependency-ordered) or horizontally (priority-ordered)
- **Aesthetic Theming** — Gradient colors, badges, spinners, and formatted output

## CLI Commands

| Command | Description |
|---------|-------------|
| `--interactive` | Start interactive chat session |
| `--file <path> --output <path>` | Solve problems from file |
| `--configure` | Run configuration wizard |
| `formulae [--category <cat>]` | List mathematical formulae |
| `stats` | Show cache and learning statistics |
| `--help` | Show all available options |

## Problem File Format

Problems are defined in JSON with the following schema:

```json
{
  "version": "1.0",
  "metadata": {
    "author": "your-name",
    "created_at": "2026-04-16T00:00:00Z",
    "tags": ["algebra", "calculus"]
  },
  "problems": [
    {
      "id": "unique-id",
      "title": "Problem Title",
      "description": "Full problem statement...",
      "category": "algebra",
      "difficulty": "intermediate",
      "constraints": ["Express as exact values"],
      "variables": { "a": "3", "b": "-7" },
      "expected_format": "Two roots as fractions",
      "hints": ["Try the quadratic formula"]
    }
  ]
}
```

### Supported Categories

`algebra` · `calculus` · `geometry` · `trigonometry` · `statistics` · `probability` · `number_theory` · `combinatorics` · `linear_algebra` · `differential_equations` · `discrete_math` · `general`

### Difficulty Levels

`elementary` · `intermediate` · `advanced` · `competition` · `research`

## Solution File Format

Solutions are output as:

```json
{
  "version": "1.0",
  "metadata": {
    "solver": "problem-solver",
    "model": "llama3.1:70b",
    "computed_at": "2026-04-16T12:00:00Z",
    "total_duration_ms": 15000
  },
  "solutions": [
    {
      "problem_id": "unique-id",
      "title": "Problem Title",
      "status": "solved",
      "approach": "Applied quadratic formula",
      "reasoning": ["Step-by-step reasoning..."],
      "steps": [
        { "step": 1, "action": "Identify coefficients", "expression": "a=3, b=-7, c=2" }
      ],
      "final_answer": "x = 1/3, x = 2",
      "confidence": 0.95,
      "formulae_used": ["Quadratic Formula"],
      "patterns_detected": ["quadratic_equation"],
      "computed_at": "2026-04-16T12:00:00Z",
      "duration_ms": 3000
    }
  ]
}
```

## Interactive Commands

Inside interactive mode (`--interactive`):

| Command | Description |
|---------|-------------|
| `/help` | Show available commands |
| `/formulae [category]` | List formulae |
| `/patterns` | Show learned patterns |
| `/stats` | Show cache statistics |
| `/clear` | Clear conversation context |
| `/exit` | Exit the chat |

## Architecture

```
src/
├── cli.ts              # CLI entry point
├── index.ts            # Public API exports
├── engine/ollama.ts    # Ollama Cloud engine (Vercel AI SDK)
├── io/interactive.ts   # Interactive chat system
├── store/formulae.ts   # Mathematical formula store
├── patterns/mapper.ts  # Runtime pattern recognition
├── cache/data-cache.ts # Persistent learning cache (~/.ps/)
├── config/manager.ts   # Secure configuration manager
├── config/wizard.ts    # Configuration wizard
├── bulk/processor.ts   # Bulk problem processor
├── stack/solver-stack.ts # Stack-based problem ordering
├── theme/index.ts      # Color theming and aesthetics
└── types/problem.ts    # TypeScript type definitions
```

## Development

```bash
npm install
npm run build
npm run dev -- --interactive
```

## License

MIT
