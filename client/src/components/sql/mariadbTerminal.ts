export type MariaDbInputEvaluation =
  | { kind: 'empty' }
  | { kind: 'clear' }
  | { kind: 'help'; command: string }
  | { kind: 'cancel'; lines: string[] }
  | { kind: 'continue'; bufferedLines: string[]; continuationPrompt: string }
  | { kind: 'execute'; sql: string; lines: string[] };

const CLEAR_RE = /^(?:clear|cls|system\s+clear|\\!\s*clear)\s*;?$/i;
const HELP_RE = /^(?:help|\\h|\?)\s*;?$/i;
const USE_RE = /^(?:USE|\\u)\s+`?[a-zA-Z0-9_]+`?\s*;?$/i;

export function evaluateMariaDbInput(
  existingLines: string[],
  incomingInput: string
): MariaDbInputEvaluation {
  const incomingLines = incomingInput.replace(/\r\n/g, '\n').split('\n');
  const lines = [...existingLines, ...incomingLines];
  const fullText = lines.join('\n');
  const trimmed = fullText.trim();

  if (existingLines.length === 0) {
    if (!trimmed) return { kind: 'empty' };
    if (CLEAR_RE.test(trimmed)) return { kind: 'clear' };
    if (HELP_RE.test(trimmed)) return { kind: 'help', command: trimmed };
    if (USE_RE.test(trimmed)) return { kind: 'execute', sql: trimmed, lines };
  }

  let inSingle = false;
  let inDouble = false;
  let inBacktick = false;
  let inLineComment = false;
  let inBlockComment = false;
  let lastToken: 'terminator' | 'other' | null = null;
  let cancelled = false;

  for (let i = 0; i < fullText.length; i++) {
    const ch = fullText[i];
    const next = fullText[i + 1];

    if (inLineComment) {
      if (ch === '\n') inLineComment = false;
      continue;
    }

    if (inBlockComment) {
      if (ch === '*' && next === '/') {
        inBlockComment = false;
        i++;
      }
      continue;
    }

    if (inSingle) {
      if ((ch === '\\' && next !== undefined) || (ch === "'" && next === "'")) {
        i++;
        continue;
      }
      if (ch === "'") {
        inSingle = false;
        lastToken = 'other';
      }
      continue;
    }

    if (inDouble) {
      if ((ch === '\\' && next !== undefined) || (ch === '"' && next === '"')) {
        i++;
        continue;
      }
      if (ch === '"') {
        inDouble = false;
        lastToken = 'other';
      }
      continue;
    }

    if (inBacktick) {
      if (ch === '`') {
        inBacktick = false;
        lastToken = 'other';
      }
      continue;
    }

    if (ch === '-' && next === '-') {
      inLineComment = true;
      i++;
    } else if (ch === '#') {
      inLineComment = true;
    } else if (ch === '/' && next === '*') {
      inBlockComment = true;
      i++;
    } else if (ch === "'") {
      inSingle = true;
      lastToken = 'other';
    } else if (ch === '"') {
      inDouble = true;
      lastToken = 'other';
    } else if (ch === '`') {
      inBacktick = true;
      lastToken = 'other';
    } else if (ch === '\\' && (next === 'c' || next === 'C')) {
      cancelled = true;
      i++;
    } else if (ch === '\\' && (next === 'g' || next === 'G')) {
      lastToken = 'terminator';
      i++;
    } else if (ch === ';') {
      lastToken = 'terminator';
    } else if (!/\s/.test(ch)) {
      lastToken = 'other';
    }
  }

  if (cancelled) {
    return { kind: 'cancel', lines };
  }

  if (!inSingle && !inDouble && !inBacktick && !inBlockComment && lastToken === 'terminator') {
    return { kind: 'execute', sql: fullText.trim(), lines };
  }

  let continuationPrompt = '    -> ';
  if (inSingle) continuationPrompt = "    '> ";
  else if (inDouble) continuationPrompt = '    "> ';
  else if (inBacktick) continuationPrompt = '    `> ';
  else if (inBlockComment) continuationPrompt = '   /*> ';

  return {
    kind: 'continue',
    bufferedLines: lines,
    continuationPrompt
  };
}

function stringifyCell(value: unknown): string {
  if (value === null || value === undefined) return 'NULL';
  return String(value).replace(/\r?\n/g, ' ');
}

export function formatAsciiTable(
  columns: string[],
  rows: Record<string, unknown>[]
): string | null {
  if (!columns.length || rows.length === 0) return null;

  const widths = columns.map(col => col.length);
  const allNumeric = columns.map(() => true);
  const hasNonNull = columns.map(() => false);

  const matrix = rows.map(row =>
    columns.map((col, colIdx) => {
      const val = row[col];
      if (val !== null && val !== undefined) {
        hasNonNull[colIdx] = true;
        if (typeof val !== 'number') {
          allNumeric[colIdx] = false;
        }
      }
      const str = stringifyCell(val);
      if (str.length > widths[colIdx]) widths[colIdx] = str.length;
      return str;
    })
  );

  const rightAlign = columns.map((_, idx) => hasNonNull[idx] && allNumeric[idx]);
  const border = `+${widths.map(w => '-'.repeat(w + 2)).join('+')}+`;
  const header = `|${columns.map((col, idx) => ` ${col.padEnd(widths[idx], ' ')} `).join('|')}|`;
  const body = matrix.map(
    row =>
      `|${row
        .map((cell, idx) => ` ${rightAlign[idx] ? cell.padStart(widths[idx], ' ') : cell.padEnd(widths[idx], ' ')} `)
        .join('|')}|`
  );

  return [border, header, border, ...body, border].join('\n');
}

export function formatSeconds(elapsedMs?: number): string {
  return (Math.max(0, elapsedMs ?? 0) / 1000).toFixed(3);
}
