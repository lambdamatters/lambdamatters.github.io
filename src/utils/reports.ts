const AUTHOR_URLS: Record<string, string> = {
  'Vijay Anant': '/vijay/',
  'Raghu Ugare': '/raghu/',
};

const VISUAL_TITLES: Record<string, string> = {
  'newton-reborn': 'Empirical Extrapolation Breakdown',
  autocombo: 'Two Representations, One Algebra',
  'compiled-intent': 'Dual-Engine Verification Architecture',
};

export function resolveVisualTitle(id: string): string | undefined {
  return VISUAL_TITLES[id];
}

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export function resolveAuthorUrl(name: string, override?: string): string | undefined {
  return override ?? AUTHOR_URLS[name];
}

export function formatReportDate(date: string, override?: string): string {
  if (override) return override;
  const match = /^(\d{4})-(\d{2})$/.exec(date);
  if (!match) return date;
  const monthIdx = Number(match[2]) - 1;
  const month = MONTHS[monthIdx];
  return month ? `${month} ${match[1]}` : date;
}

function toBibtexAuthor(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length < 2) return name;
  const last = parts[parts.length - 1];
  const first = parts.slice(0, -1).join(' ');
  return `${last}, ${first}`;
}

export function resolveBibtexId(id: string, override?: string): string {
  return override ?? `bibtex-${id}`;
}

export function resolveBibtex(
  id: string,
  data: {
    bibtex?: string;
    title: string;
    author: string;
    coAuthors?: Array<{ name: string }>;
    institution?: string;
    reportNumber: string;
    date: string;
    repoUrl?: string;
  }
): string {
  if (data.bibtex) return data.bibtex;

  const yearMatch = /^(\d{4})(?:-(\d{2}))?$/.exec(data.date);
  const year = yearMatch?.[1] ?? data.date;
  const monthIdx = yearMatch?.[2] ? Number(yearMatch[2]) - 1 : -1;
  const month = monthIdx >= 0 ? MONTHS[monthIdx] : undefined;

  const allAuthors = [data.author, ...(data.coAuthors?.map((c) => c.name) ?? [])];
  const firstLast = allAuthors[0].trim().split(/\s+/).pop()?.toLowerCase() ?? 'author';
  const citeKey = `${firstLast}${year}${id.replace(/[^a-zA-Z0-9]/g, '')}`;
  const authorLine = allAuthors.map(toBibtexAuthor).join(' and ');
  const institution = data.institution || 'LambdaMatters';

  const lines = [
    `@techreport{${citeKey},`,
    `  title       = {${data.title}},`,
    `  author      = {${authorLine}},`,
    `  institution = {${institution}},`,
    `  number      = {${data.reportNumber}},`,
    `  year        = {${year}},`,
  ];
  if (month) {
    lines.push(`  month       = {${month}},`);
  }
  lines.push(`  url         = {https://lambdamatters.com/reports/${id}/}${data.repoUrl ? ',' : ''}`);
  if (data.repoUrl) {
    lines.push(`  note        = {Code: ${data.repoUrl}}`);
  }
  lines.push('}');
  return lines.join('\n');
}
