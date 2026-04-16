import chalk from "chalk";
import gradient from "gradient-string";
import boxen from "boxen";
import figures from "figures";

const BRAND_GRADIENT = gradient(["#6C63FF", "#3CAEA3", "#20BF55"]);
const WARM_GRADIENT = gradient(["#FF6B6B", "#FFA06B", "#FFD93D"]);
const COOL_GRADIENT = gradient(["#667eea", "#764ba2"]);

export const theme = {
  brand: (text: string) => BRAND_GRADIENT(text),
  warm: (text: string) => WARM_GRADIENT(text),
  cool: (text: string) => COOL_GRADIENT(text),

  heading: (text: string) => chalk.bold.hex("#6C63FF")(text),
  subheading: (text: string) => chalk.hex("#3CAEA3")(text),
  label: (text: string) => chalk.hex("#A0AEC0")(text),
  value: (text: string) => chalk.hex("#F6E05E")(text),
  dim: (text: string) => chalk.dim(text),
  bold: (text: string) => chalk.bold(text),

  success: (text: string) => chalk.hex("#20BF55")(`${figures.tick} ${text}`),
  error: (text: string) => chalk.hex("#FF6B6B")(`${figures.cross} ${text}`),
  warning: (text: string) => chalk.hex("#FFA06B")(`${figures.warning} ${text}`),
  info: (text: string) => chalk.hex("#667eea")(`${figures.info} ${text}`),

  step: (n: number, text: string) =>
    chalk.hex("#3CAEA3")(`  ${chalk.bold(`[${n}]`)} ${text}`),

  formula: (text: string) => chalk.hex("#C4B5FD").italic(text),
  math: (text: string) => chalk.hex("#F6E05E").bold(text),
  variable: (text: string) => chalk.hex("#63B3ED")(text),
  result: (text: string) => chalk.hex("#20BF55").bold(text),

  promptLabel: (text: string) => chalk.hex("#6C63FF").bold(text),

  categoryBadge: (category: string) => {
    const colors: Record<string, string> = {
      algebra: "#6C63FF",
      calculus: "#3CAEA3",
      geometry: "#FF6B6B",
      trigonometry: "#FFA06B",
      statistics: "#667eea",
      probability: "#764ba2",
      number_theory: "#F6E05E",
      combinatorics: "#20BF55",
      linear_algebra: "#63B3ED",
      differential_equations: "#C4B5FD",
      discrete_math: "#FC8181",
      general: "#A0AEC0",
    };
    const color = colors[category] || "#A0AEC0";
    return chalk.bgHex(color).black(` ${category.toUpperCase()} `);
  },

  difficultyBadge: (difficulty: string) => {
    const colors: Record<string, string> = {
      elementary: "#20BF55",
      intermediate: "#3CAEA3",
      advanced: "#FFA06B",
      competition: "#FF6B6B",
      research: "#764ba2",
    };
    const color = colors[difficulty] || "#A0AEC0";
    return chalk.bgHex(color).black.bold(` ${difficulty.toUpperCase()} `);
  },

  banner: (text: string) =>
    boxen(BRAND_GRADIENT(text), {
      padding: { top: 0, bottom: 0, left: 2, right: 2 },
      borderStyle: "round",
      borderColor: "#6C63FF",
    }),

  solutionBox: (text: string) =>
    boxen(text, {
      padding: 1,
      borderStyle: "round",
      borderColor: "#20BF55",
      title: "Solution",
      titleAlignment: "center",
    }),

  errorBox: (text: string) =>
    boxen(chalk.hex("#FF6B6B")(text), {
      padding: 1,
      borderStyle: "round",
      borderColor: "#FF6B6B",
      title: "Error",
      titleAlignment: "center",
    }),

  separator: () => chalk.hex("#4A5568")("─".repeat(60)),

  logo: () =>
    BRAND_GRADIENT.multiline(
      [
        "  ╔═══════════════════════════════════════╗",
        "  ║        P R O B L E M  S O L V E R     ║",
        "  ║     Advanced Mathematical Reasoning    ║",
        "  ╚═══════════════════════════════════════╝",
      ].join("\n")
    ),

  spinner: {
    solving: { text: chalk.hex("#6C63FF")("Reasoning through the problem..."), spinner: "dots" as const },
    thinking: { text: chalk.hex("#3CAEA3")("Thinking deeply..."), spinner: "dots2" as const },
    loading: { text: chalk.hex("#667eea")("Loading..."), spinner: "dots3" as const },
  },
};
