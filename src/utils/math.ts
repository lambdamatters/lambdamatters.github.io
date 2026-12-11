import katex from 'katex';

/**
 * Parses inline LaTeX math formulas enclosed in $...$ into pre-rendered KaTeX HTML.
 * Robust against escaped dollar signs and trims interior whitespace.
 */
export function renderInlineMath(text: string): string {
  if (!text || !text.includes('$')) return text;
  return text.replace(/(?<!\\)\$([^$]+?)\$/g, (_, math) => {
    return katex.renderToString(math.trim(), {
      throwOnError: false,
      displayMode: false,
    });
  });
}

/**
 * Strips LaTeX math delimiters and returns clean plain text suitable for meta descriptions.
 */
const LATEX_SYMBOLS: Record<string, string> = {
  times: '×', cdot: '·', le: '≤', leq: '≤', ge: '≥', geq: '≥', ne: '≠', neq: '≠',
  approx: '≈', propto: '∝', sim: '~', infty: '∞', bmod: 'mod', mid: '|', preceq: '⪯',
  in: '∈', sum: 'Σ', prod: '∏', beta: 'β', alpha: 'α', lambda: 'λ', pm: '±',
};
const SUPERSCRIPTS: Record<string, string> = {
  '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻',
};
const SUBSCRIPTS: Record<string, string> = {
  '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉',
  i: 'ᵢ', j: 'ⱼ', k: 'ₖ', n: 'ₙ', m: 'ₘ',
};

/** Converts a short inline LaTeX expression to readable plain Unicode text. */
function latexToPlain(math: string): string {
  const script = (map: Record<string, string>, body: string) =>
    [...body].every((c) => c in map) ? [...body].map((c) => map[c]).join('') : null;
  return math
    .replace(/\\(?:operatorname|mathrm|text|mathbf|mathbb)\{([^}]*)\}/g, '$1')
    .replace(/\\([a-zA-Z]+)/g, (_m, name) => LATEX_SYMBOLS[name] ?? name)
    .replace(/\^\{([^}]*)\}|\^(-?\w)/g, (_m, a, b) => script(SUPERSCRIPTS, a ?? b) ?? `^${a ?? b}`)
    .replace(/_\{([^}]*)\}|_(\w)/g, (_m, a, b) => script(SUBSCRIPTS, a ?? b) ?? `_${a ?? b}`)
    .replace(/\\[,;:! ]/g, ' ')
    .replace(/[{}]/g, '');
}

export function stripMath(text: string): string {
  if (!text) return '';
  return text
    .replace(/(?<!\\)\$([^$]+?)\$/g, (_, math) => latexToPlain(math))
    .replace(/\\([\$%&])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}
