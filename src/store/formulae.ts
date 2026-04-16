import type { MathCategory } from "../types/problem.js";

export interface Formula {
  name: string;
  expression: string;
  description: string;
  category: MathCategory;
  tags: string[];
}

const BUILTIN_FORMULAE: Formula[] = [
  // Algebra
  { name: "Quadratic Formula", expression: "x = (-b ± √(b²-4ac)) / 2a", description: "Roots of ax² + bx + c = 0", category: "algebra", tags: ["polynomial", "roots"] },
  { name: "Binomial Theorem", expression: "(a+b)ⁿ = Σ C(n,k) · aⁿ⁻ᵏ · bᵏ", description: "Expansion of binomial raised to power n", category: "algebra", tags: ["expansion", "combinatorics"] },
  { name: "Difference of Squares", expression: "a² - b² = (a+b)(a-b)", description: "Factoring difference of squares", category: "algebra", tags: ["factoring"] },
  { name: "Sum of Cubes", expression: "a³ + b³ = (a+b)(a²-ab+b²)", description: "Factoring sum of cubes", category: "algebra", tags: ["factoring"] },
  { name: "Arithmetic Series", expression: "S = n/2 · (a₁ + aₙ)", description: "Sum of arithmetic sequence", category: "algebra", tags: ["series", "sequence"] },
  { name: "Geometric Series", expression: "S = a₁(1-rⁿ)/(1-r)", description: "Sum of finite geometric sequence", category: "algebra", tags: ["series", "sequence"] },
  { name: "Infinite Geometric Series", expression: "S = a₁/(1-r), |r|<1", description: "Sum of infinite geometric sequence", category: "algebra", tags: ["series", "infinite"] },

  // Calculus
  { name: "Power Rule", expression: "d/dx [xⁿ] = n·xⁿ⁻¹", description: "Derivative of power function", category: "calculus", tags: ["derivative", "differentiation"] },
  { name: "Chain Rule", expression: "d/dx [f(g(x))] = f'(g(x))·g'(x)", description: "Derivative of composite function", category: "calculus", tags: ["derivative", "composite"] },
  { name: "Product Rule", expression: "d/dx [f·g] = f'g + fg'", description: "Derivative of product", category: "calculus", tags: ["derivative"] },
  { name: "Quotient Rule", expression: "d/dx [f/g] = (f'g - fg')/g²", description: "Derivative of quotient", category: "calculus", tags: ["derivative"] },
  { name: "Integration by Parts", expression: "∫u·dv = uv - ∫v·du", description: "Integration technique", category: "calculus", tags: ["integration"] },
  { name: "Fundamental Theorem", expression: "∫ₐᵇ f(x)dx = F(b) - F(a)", description: "Fundamental theorem of calculus", category: "calculus", tags: ["integration", "fundamental"] },
  { name: "Taylor Series", expression: "f(x) = Σ f⁽ⁿ⁾(a)/n! · (x-a)ⁿ", description: "Taylor series expansion", category: "calculus", tags: ["series", "approximation"] },
  { name: "L'Hôpital's Rule", expression: "lim f/g = lim f'/g' (0/0 or ∞/∞)", description: "Evaluating indeterminate limits", category: "calculus", tags: ["limits"] },

  // Geometry
  { name: "Pythagorean Theorem", expression: "a² + b² = c²", description: "Relation of sides in right triangle", category: "geometry", tags: ["triangle", "distance"] },
  { name: "Circle Area", expression: "A = πr²", description: "Area of a circle", category: "geometry", tags: ["circle", "area"] },
  { name: "Sphere Volume", expression: "V = 4/3·πr³", description: "Volume of a sphere", category: "geometry", tags: ["sphere", "volume"] },
  { name: "Distance Formula", expression: "d = √((x₂-x₁)² + (y₂-y₁)²)", description: "Distance between two points", category: "geometry", tags: ["distance", "coordinate"] },
  { name: "Heron's Formula", expression: "A = √(s(s-a)(s-b)(s-c))", description: "Triangle area from side lengths", category: "geometry", tags: ["triangle", "area"] },
  { name: "Euler's Polyhedron", expression: "V - E + F = 2", description: "Vertices, edges, faces relation", category: "geometry", tags: ["polyhedron", "topology"] },

  // Trigonometry
  { name: "Pythagorean Identity", expression: "sin²θ + cos²θ = 1", description: "Fundamental trig identity", category: "trigonometry", tags: ["identity"] },
  { name: "Law of Sines", expression: "a/sinA = b/sinB = c/sinC", description: "Relation of sides and angles", category: "trigonometry", tags: ["triangle", "law"] },
  { name: "Law of Cosines", expression: "c² = a² + b² - 2ab·cosC", description: "Generalized Pythagorean theorem", category: "trigonometry", tags: ["triangle", "law"] },
  { name: "Double Angle (sin)", expression: "sin(2θ) = 2sinθ·cosθ", description: "Sine double angle formula", category: "trigonometry", tags: ["identity", "double-angle"] },
  { name: "Double Angle (cos)", expression: "cos(2θ) = cos²θ - sin²θ", description: "Cosine double angle formula", category: "trigonometry", tags: ["identity", "double-angle"] },
  { name: "Euler's Formula", expression: "e^(iθ) = cosθ + i·sinθ", description: "Complex exponential and trig", category: "trigonometry", tags: ["complex", "euler"] },

  // Statistics & Probability
  { name: "Mean", expression: "μ = Σxᵢ / n", description: "Arithmetic mean", category: "statistics", tags: ["central-tendency"] },
  { name: "Variance", expression: "σ² = Σ(xᵢ-μ)² / n", description: "Population variance", category: "statistics", tags: ["dispersion"] },
  { name: "Standard Deviation", expression: "σ = √(Σ(xᵢ-μ)²/n)", description: "Population standard deviation", category: "statistics", tags: ["dispersion"] },
  { name: "Bayes' Theorem", expression: "P(A|B) = P(B|A)·P(A) / P(B)", description: "Conditional probability", category: "probability", tags: ["conditional"] },
  { name: "Combinations", expression: "C(n,k) = n! / (k!(n-k)!)", description: "Number of k-element subsets", category: "combinatorics", tags: ["counting"] },
  { name: "Permutations", expression: "P(n,k) = n! / (n-k)!", description: "Number of k-element arrangements", category: "combinatorics", tags: ["counting"] },

  // Number Theory
  { name: "Euclidean Algorithm", expression: "gcd(a,b) = gcd(b, a mod b)", description: "Greatest common divisor", category: "number_theory", tags: ["gcd", "divisibility"] },
  { name: "Fermat's Little Theorem", expression: "aᵖ⁻¹ ≡ 1 (mod p), p prime", description: "Modular exponentiation", category: "number_theory", tags: ["modular", "prime"] },
  { name: "Chinese Remainder Theorem", expression: "x ≡ aᵢ (mod nᵢ) system", description: "Simultaneous congruences solution", category: "number_theory", tags: ["modular", "congruence"] },

  // Linear Algebra
  { name: "Determinant 2x2", expression: "det = ad - bc", description: "Determinant of 2x2 matrix", category: "linear_algebra", tags: ["matrix", "determinant"] },
  { name: "Cramer's Rule", expression: "xᵢ = det(Aᵢ)/det(A)", description: "Solving linear systems via determinants", category: "linear_algebra", tags: ["system", "determinant"] },
  { name: "Eigenvalue Equation", expression: "Av = λv", description: "Definition of eigenvalues and eigenvectors", category: "linear_algebra", tags: ["eigenvalue", "eigenvector"] },
  { name: "Dot Product", expression: "a·b = |a||b|cosθ = Σaᵢbᵢ", description: "Inner product of vectors", category: "linear_algebra", tags: ["vector", "product"] },

  // Differential Equations
  { name: "Separable ODE", expression: "dy/dx = f(x)g(y) → ∫dy/g(y) = ∫f(x)dx", description: "Solving by separation of variables", category: "differential_equations", tags: ["ode", "separable"] },
  { name: "Linear ODE Solution", expression: "y = e^(-∫P dx)[∫Q·e^(∫P dx)dx + C]", description: "First-order linear ODE", category: "differential_equations", tags: ["ode", "linear"] },
];

export class FormulaStore {
  private formulae: Formula[];
  private static instance: FormulaStore | null = null;

  private constructor() {
    this.formulae = [...BUILTIN_FORMULAE];
  }

  static getInstance(): FormulaStore {
    if (!FormulaStore.instance) {
      FormulaStore.instance = new FormulaStore();
    }
    return FormulaStore.instance;
  }

  getAll(): Formula[] {
    return this.formulae;
  }

  getByCategory(category: MathCategory): Formula[] {
    return this.formulae.filter((f) => f.category === category);
  }

  search(query: string): Formula[] {
    const q = query.toLowerCase();
    return this.formulae.filter(
      (f) =>
        f.name.toLowerCase().includes(q) ||
        f.description.toLowerCase().includes(q) ||
        f.tags.some((t) => t.includes(q))
    );
  }

  add(formula: Formula): void {
    const exists = this.formulae.find((f) => f.name === formula.name);
    if (!exists) {
      this.formulae.push(formula);
    }
  }

  getCategories(): MathCategory[] {
    return [...new Set(this.formulae.map((f) => f.category))];
  }
}
