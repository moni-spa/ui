/**
 * Colors for the code of the documentation, without dependencies, and its samples with another prefix.
 *
 * All highlighting scans the raw unescaped source string in a single pass and escapes
 * every literal/token segment via `escapeHtml()` before wrapping tokens in
 * `<span class="hl-...">` elements — preventing XSS and double-matching.
 */

import { transformCssPrefix, transformHtmlPrefix } from '../../../packages/core/src/index.ts';

type HighlightMode = 'markup' | 'vue' | 'svelte' | 'css' | 'js' | 'tsx' | 'shell' | 'json' | 'text';

const VOID_HTML_TAGS = new Set([
  'area',
  'base',
  'br',
  'col',
  'embed',
  'hr',
  'img',
  'input',
  'link',
  'meta',
  'param',
  'source',
  'track',
  'wbr',
]);

const JS_KEYWORDS = new Set([
  'import',
  'export',
  'from',
  'const',
  'let',
  'var',
  'function',
  'return',
  'async',
  'await',
  'type',
  'interface',
  'if',
  'else',
  'new',
  'true',
  'false',
  'null',
  'undefined',
  'void',
  'class',
  'extends',
  'implements',
  'default',
  'as',
  'in',
  'of',
  'for',
  'while',
  'do',
  'switch',
  'case',
  'break',
  'continue',
  'try',
  'catch',
  'finally',
  'throw',
  'typeof',
  'instanceof',
  'readonly',
  'declare',
  'enum',
  'namespace',
  'static',
  'public',
  'private',
  'protected',
  'override',
  'satisfies',
  'keyof',
  'infer',
  'never',
  'unknown',
  'any',
  'boolean',
  'string',
  'number',
  'object',
  'symbol',
  'bigint',
  'this',
  'super',
  'delete',
  'yield',
]);

const JSX_PRECEDING_KEYWORDS = new Set([
  'return',
  'yield',
  'await',
  'case',
  'else',
  'do',
  'of',
  'in',
  'throw',
  'typeof',
  'void',
]);

const SHELL_COMMANDS = new Set([
  'bun',
  'bunx',
  'npm',
  'pnpm',
  'yarn',
  'npx',
  'node',
  'deno',
  'git',
  'curl',
  'cd',
  'mkdir',
  'cp',
  'mv',
  'rm',
  'ls',
  'cat',
  'echo',
  'export',
  'source',
  'chmod',
  'sudo',
]);

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function span(kind: 'comment' | 'tag' | 'attr' | 'string' | 'keyword' | 'number' | 'fn', text: string): string {
  return `<span class="hl-${kind}">${escapeHtml(text)}</span>`;
}

function isIdentStart(ch: string): boolean {
  return (ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z') || ch === '_' || ch === '$';
}

function isIdentChar(ch: string): boolean {
  return isIdentStart(ch) || (ch >= '0' && ch <= '9');
}

function isTagNameChar(ch: string): boolean {
  return (
    (ch >= 'a' && ch <= 'z') ||
    (ch >= 'A' && ch <= 'Z') ||
    (ch >= '0' && ch <= '9') ||
    ch === '-' ||
    ch === '_' ||
    ch === ':' ||
    ch === '.'
  );
}

function normalizeLang(lang?: string): HighlightMode | null {
  const key = (lang ?? '').trim().toLowerCase();
  if (!key || key === 'código' || key === 'codigo' || key === 'code' || key === 'auto') {
    return null;
  }
  switch (key) {
    case 'html':
    case 'xml':
    case 'svg':
      return 'markup';
    case 'vue':
      return 'vue';
    case 'svelte':
      return 'svelte';
    case 'css':
      return 'css';
    case 'ts':
    case 'js':
    case 'typescript':
    case 'javascript':
      return 'js';
    case 'tsx':
    case 'jsx':
    case 'solid':
      return 'tsx';
    case 'shell':
    case 'bash':
    case 'sh':
    case 'zsh':
      return 'shell';
    case 'json':
      return 'json';
    case 'markdown':
    case 'http':
      return 'text';
    default:
      return null;
  }
}

function detectLang(code: string): HighlightMode {
  const trimmed = code.trim();
  if (!trimmed) return 'markup';

  if (/<script\b/i.test(trimmed) && /<template\b/i.test(trimmed)) return 'vue';
  if (/<script\b/i.test(trimmed) && (/\buse:[a-z]/i.test(trimmed) || /\{[#:/@][a-z]/i.test(trimmed))) {
    return 'svelte';
  }
  if (/^\s*[\[{][\s\S]*[\]}]\s*$/.test(trimmed) && /"[^"\\]+"\s*:/.test(trimmed)) {
    return 'json';
  }
  if (
    /^\s*(?:@layer|@import|@scope|@media|@supports|@starting-style|@keyframes|@property|@container|:root\b)/m.test(
      trimmed,
    ) &&
    !/^\s*<(?:!doctype|[a-z])/i.test(trimmed)
  ) {
    return 'css';
  }
  if (
    /^\s*(?:import|export|const|let|var|function|async|class|interface|type)\b/m.test(trimmed) &&
    !/^\s*<!--|^\s*<!doctype/i.test(trimmed)
  ) {
    return /<[A-Za-z][^>\n]*>/.test(trimmed) && !/^\s*import\s+[^;]*<[^=]/m.test(trimmed) ? 'tsx' : 'js';
  }
  if (
    /^\s*(?:bun|bunx|npm|pnpm|yarn|npx|git|curl|cd|mkdir|node|deno|sudo)\s/m.test(trimmed) &&
    !/[;{}]/.test(trimmed)
  ) {
    return 'shell';
  }
  if (/<!--|<!doctype|<\/?[a-zA-Z][\w:.-]*/i.test(trimmed)) {
    return 'markup';
  }
  if (/\{[\s\S]*--?[a-zA-Z-]+\s*:[^}]+}/.test(trimmed)) {
    return 'css';
  }
  return 'js';
}

function findMatchingBrace(src: string, openIndex: number): number {
  let depth = 0;
  let i = openIndex;
  while (i < src.length) {
    const ch = src[i]!;
    if (ch === '{') {
      depth += 1;
      i += 1;
      continue;
    }
    if (ch === '}') {
      depth -= 1;
      if (depth === 0) return i;
      i += 1;
      continue;
    }
    if (ch === '"' || ch === "'") {
      i = skipQuotedString(src, i, ch);
      continue;
    }
    if (ch === '`') {
      i = skipTemplateLiteral(src, i);
      continue;
    }
    if (ch === '/' && src[i + 1] === '/') {
      const nl = src.indexOf('\n', i + 2);
      i = nl === -1 ? src.length : nl + 1;
      continue;
    }
    if (ch === '/' && src[i + 1] === '*') {
      const end = src.indexOf('*/', i + 2);
      i = end === -1 ? src.length : end + 2;
      continue;
    }
    i += 1;
  }
  return src.length;
}

function skipQuotedString(src: string, start: number, quote: string): number {
  let i = start + 1;
  while (i < src.length) {
    const ch = src[i]!;
    if (ch === '\\') {
      i += 2;
      continue;
    }
    if (ch === quote) return i + 1;
    i += 1;
  }
  return src.length;
}

function skipTemplateLiteral(src: string, start: number): number {
  let i = start + 1;
  while (i < src.length) {
    const ch = src[i]!;
    if (ch === '\\') {
      i += 2;
      continue;
    }
    if (ch === '`') return i + 1;
    i += 1;
  }
  return src.length;
}

function isCssDeclarationAhead(src: string, colonIndex: number): boolean {
  const after = src[colonIndex + 1];
  // Reject pseudo-elements (`::before`) and URL schemes (`https://`).
  if (after === ':' || (after === '/' && src[colonIndex + 2] === '/')) {
    return false;
  }
  // Scan forward until `;`, `}`, `{`, or EOF (respecting quotes, comments, and parens).
  let i = colonIndex + 1;
  let parenDepth = 0;
  while (i < src.length) {
    const ch = src[i]!;
    if (ch === '"' || ch === "'") {
      i = skipQuotedString(src, i, ch);
      continue;
    }
    if (ch === '/' && src[i + 1] === '*') {
      const end = src.indexOf('*/', i + 2);
      i = end === -1 ? src.length : end + 2;
      continue;
    }
    if (ch === '(') {
      parenDepth += 1;
    } else if (ch === ')' && parenDepth > 0) {
      parenDepth -= 1;
    } else if (parenDepth === 0) {
      if (ch === ';' || ch === '}') return true;
      if (ch === '{') return false;
    }
    i += 1;
  }
  return true;
}

function isValidHexLength(len: number): boolean {
  return len === 3 || len === 4 || len === 6 || len === 8;
}

function highlightCss(code: string): string {
  const tokenRe =
    /\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|@[a-zA-Z-]+|--[a-zA-Z0-9_-]+|#[0-9a-fA-F]+|-?(?:\d+\.?\d*|\.\d+)(?:%|(?:px|dp|rem|em|ex|ch|vw|vh|dvh|dvw|svh|lvh|vmin|vmax|cqi|cqb|cqw|cqh|ms|s|deg|rad|grad|turn|fr|pt|pc|cm|mm|in)\b)?|[a-zA-Z_][a-zA-Z0-9_-]*/g;

  let out = '';
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRe.exec(code)) !== null) {
    const tok = match[0];
    const start = match.index;
    const end = start + tok.length;

    if (start > lastIndex) {
      out += escapeHtml(code.slice(lastIndex, start));
    }

    const prev = start > 0 ? code[start - 1]! : '';

    if (tok.startsWith('/*')) {
      out += span('comment', tok);
    } else if (tok.startsWith('"') || tok.startsWith("'")) {
      out += span('string', tok);
    } else if (tok.startsWith('@')) {
      out += span('keyword', tok);
    } else if (tok.startsWith('--')) {
      out += span('attr', tok);
    } else if (tok.startsWith('#')) {
      const next = code[end] ?? '';
      const validBoundary = (!prev || /[:\s,(]/.test(prev)) && !/[a-zA-Z0-9_-]/.test(next);
      out += validBoundary && isValidHexLength(tok.length - 1) ? span('number', tok) : escapeHtml(tok);
    } else if (tok[0] === '-' || (tok[0]! >= '0' && tok[0]! <= '9') || tok[0] === '.') {
      const isNegative = tok[0] === '-';
      const prevOk = isNegative
        ? !prev || /[:\s,(]/.test(prev)
        : !prev || !/[a-zA-Z0-9_-]/.test(prev);
      out += prevOk ? span('number', tok) : escapeHtml(tok);
    } else {
      // Identifier: CSS function call or CSS property declaration.
      let probe = end;
      while (probe < code.length && (code[probe] === ' ' || code[probe] === '\t')) probe += 1;
      const afterWs = code[probe];

      if (afterWs === '(') {
        out += span('fn', tok);
      } else if (
        afterWs === ':' &&
        prev !== '.' &&
        prev !== '#' &&
        prev !== ':' &&
        isCssDeclarationAhead(code, probe)
      ) {
        out += span('attr', tok);
      } else {
        out += escapeHtml(tok);
      }
    }

    lastIndex = end;
  }

  if (lastIndex < code.length) {
    out += escapeHtml(code.slice(lastIndex));
  }
  return out;
}

function highlightJson(code: string): string {
  const tokenRe = /"(?:\\.|[^"\\])*"|\b(?:true|false|null)\b|-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?\b/g;

  let out = '';
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRe.exec(code)) !== null) {
    const tok = match[0];
    const start = match.index;
    const end = start + tok.length;

    if (start > lastIndex) {
      out += escapeHtml(code.slice(lastIndex, start));
    }

    if (tok.startsWith('"')) {
      let probe = end;
      while (probe < code.length && (code[probe] === ' ' || code[probe] === '\t' || code[probe] === '\r' || code[probe] === '\n')) {
        probe += 1;
      }
      out += code[probe] === ':' ? span('attr', tok) : span('string', tok);
    } else if (tok === 'true' || tok === 'false' || tok === 'null') {
      out += span('keyword', tok);
    } else {
      out += span('number', tok);
    }

    lastIndex = end;
  }

  if (lastIndex < code.length) {
    out += escapeHtml(code.slice(lastIndex));
  }
  return out;
}

function highlightShell(code: string): string {
  const lines = code.split('\n');
  const highlightedLines = lines.map((line) => {
    let out = '';
    let i = 0;
    let expectCmd = true;

    while (i < line.length) {
      const ch = line[i]!;

      if (ch === ' ' || ch === '\t' || ch === '\r') {
        out += ch;
        i += 1;
        continue;
      }

      if (ch === '#' && (i === 0 || /\s/.test(line[i - 1]!))) {
        out += span('comment', line.slice(i));
        break;
      }

      if (ch === '"' || ch === "'") {
        const end = skipQuotedString(line, i, ch);
        out += span('string', line.slice(i, end));
        i = end;
        expectCmd = false;
        continue;
      }

      if (ch === '|' || ch === ';' || ch === '&') {
        const dbl = line[i + 1] === ch && (ch === '|' || ch === '&');
        out += escapeHtml(dbl ? ch + ch : ch);
        i += dbl ? 2 : 1;
        expectCmd = true;
        continue;
      }

      if (ch === '-' && (i === 0 || /\s/.test(line[i - 1]!))) {
        let j = i + 1;
        while (j < line.length && /[a-zA-Z0-9_-]/.test(line[j]!)) j += 1;
        if (j > i + 1) {
          out += span('attr', line.slice(i, j));
          i = j;
          expectCmd = false;
          continue;
        }
      }

      let j = i;
      while (j < line.length && !/[\s|;&"'=]/.test(line[j]!)) j += 1;
      if (j === i) {
        out += escapeHtml(ch);
        i += 1;
        continue;
      }

      const word = line.slice(i, j);
      if (expectCmd && SHELL_COMMANDS.has(word)) {
        out += span('keyword', word);
        expectCmd = false;
      } else if (/^\d+(?:\.\d+)?$/.test(word)) {
        out += span('number', word);
        expectCmd = false;
      } else {
        out += escapeHtml(word);
        expectCmd = false;
      }
      i = j;
    }

    return out;
  });

  return highlightedLines.join('\n');
}

function highlightJsPlain(code: string): string {
  const tokenRe =
    /\/\/[^\n]*|\/\*[\s\S]*?\*\/|`(?:\\[\s\S]|[^`\\])*`|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|(?:0[xX][0-9a-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|\d[\d_]*(?:\.[\d_]+)?(?:[eE][+-]?\d+)?n?)|[a-zA-Z_$][\w$]*/g;

  let out = '';
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRe.exec(code)) !== null) {
    const tok = match[0];
    const start = match.index;
    const end = start + tok.length;

    if (start > lastIndex) {
      out += escapeHtml(code.slice(lastIndex, start));
    }

    const prev = start > 0 ? code[start - 1]! : '';

    if (tok.startsWith('//') || tok.startsWith('/*')) {
      out += span('comment', tok);
    } else if (tok.startsWith('`') || tok.startsWith('"') || tok.startsWith("'")) {
      out += span('string', tok);
    } else if (tok[0]! >= '0' && tok[0]! <= '9') {
      out += !prev || !isIdentChar(prev) ? span('number', tok) : escapeHtml(tok);
    } else if (JS_KEYWORDS.has(tok) && prev !== '.') {
      out += span('keyword', tok);
    } else {
      let probe = end;
      while (probe < code.length && (code[probe] === ' ' || code[probe] === '\t')) probe += 1;
      out += code[probe] === '(' ? span('fn', tok) : escapeHtml(tok);
    }

    lastIndex = end;
  }

  if (lastIndex < code.length) {
    out += escapeHtml(code.slice(lastIndex));
  }
  return out;
}

function readTagNameEnd(src: string, start: number): number {
  let i = start;
  while (i < src.length && isTagNameChar(src[i]!)) i += 1;
  return i;
}

function findTagClose(src: string, start: number): { end: number; selfClosing: boolean } {
  let i = start;
  while (i < src.length) {
    const ch = src[i]!;
    if (ch === '"' || ch === "'") {
      i = skipQuotedString(src, i, ch);
      continue;
    }
    if (ch === '{') {
      const braceEnd = findMatchingBrace(src, i);
      i = braceEnd < src.length ? braceEnd + 1 : src.length;
      continue;
    }
    if (ch === '/' && src[i + 1] === '>') {
      return { end: i + 2, selfClosing: true };
    }
    if (ch === '>') {
      return { end: i + 1, selfClosing: false };
    }
    i += 1;
  }
  return { end: src.length, selfClosing: false };
}

function highlightTagAttributes(attrs: string, allowJsExpressions: boolean): string {
  let out = '';
  let i = 0;

  while (i < attrs.length) {
    const ch = attrs[i]!;
    if (ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r' || ch === '=') {
      out += escapeHtml(ch);
      i += 1;
      continue;
    }
    if (ch === '"' || ch === "'") {
      const end = skipQuotedString(attrs, i, ch);
      out += span('string', attrs.slice(i, end));
      i = end;
      continue;
    }
    if (allowJsExpressions && ch === '{') {
      const braceEnd = findMatchingBrace(attrs, i);
      if (braceEnd < attrs.length) {
        out += escapeHtml('{');
        out += highlightTsxRange(attrs.slice(i + 1, braceEnd));
        out += escapeHtml('}');
        i = braceEnd + 1;
        continue;
      }
    }
    // Attribute name (including Vue `@click` / `:class`, Svelte `use:moni` / `bind:value`, `data-*`, `aria-*`).
    if (isIdentStart(ch) || ch === '@' || ch === ':' || ch === '#') {
      let j = i + 1;
      while (j < attrs.length && isTagNameChar(attrs[j]!)) j += 1;
      out += span('attr', attrs.slice(i, j));
      i = j;
      continue;
    }
    out += escapeHtml(ch);
    i += 1;
  }

  return out;
}

function looksLikeJsxStart(src: string, ltIndex: number, prevWord: string, prevNonWs: string): boolean {
  const next = src[ltIndex + 1] ?? '';
  if (next === '>') return true; // Fragment `<>`
  if (next === '/') return src[ltIndex + 2] === '>' || isIdentStart(src[ltIndex + 2] ?? '');

  if (!((next >= 'a' && next <= 'z') || (next >= 'A' && next <= 'Z'))) {
    return false;
  }

  // Distinguish JSX tags from TypeScript generics (`useRef<HTMLDivElement>(null)`).
  if (prevNonWs && /[a-zA-Z0-9_$)\]]/.test(prevNonWs) && !JSX_PRECEDING_KEYWORDS.has(prevWord)) {
    return false;
  }

  const nameEnd = readTagNameEnd(src, ltIndex + 1);
  const afterName = src[nameEnd] ?? '';
  if (afterName === '>' || afterName === '/') return true;
  if (afterName === ' ' || afterName === '\n' || afterName === '\r' || afterName === '\t') {
    let probe = nameEnd;
    while (probe < src.length && /\s/.test(src[probe]!)) probe += 1;
    const ch = src[probe] ?? '';
    return ch === '>' || ch === '/' || ch === '{' || isIdentStart(ch);
  }
  return false;
}

function highlightJsxElement(src: string, start: number): { html: string; nextIndex: number } {
  const stack: string[] = [];
  let out = '';
  let i = start;

  while (i < src.length) {
    const ch = src[i]!;

    if (ch === '{') {
      const braceEnd = findMatchingBrace(src, i);
      if (braceEnd < src.length) {
        out += escapeHtml('{');
        out += highlightTsxRange(src.slice(i + 1, braceEnd));
        out += escapeHtml('}');
        i = braceEnd + 1;
        continue;
      }
    }

    if (ch === '<') {
      if (src.startsWith('<!--', i)) {
        const end = src.indexOf('-->', i + 4);
        const stop = end === -1 ? src.length : end + 3;
        out += span('comment', src.slice(i, stop));
        i = stop;
        continue;
      }

      const isClosing = src[i + 1] === '/';
      if (isClosing) {
        const nameStart = i + 2;
        if (src[nameStart] === '>') {
          out += escapeHtml('</>');
          i = nameStart + 1;
          stack.pop();
          if (stack.length === 0) return { html: out, nextIndex: i };
          continue;
        }
        const nameEnd = readTagNameEnd(src, nameStart);
        const tag = src.slice(nameStart, nameEnd);
        const gt = src.indexOf('>', nameEnd);
        const stop = gt === -1 ? src.length : gt + 1;
        out += escapeHtml('</');
        out += span('tag', tag);
        out += escapeHtml(src.slice(nameEnd, stop));
        i = stop;
        // Pop matching tag if present.
        const idx = stack.lastIndexOf(tag);
        if (idx !== -1) stack.splice(idx);
        else stack.pop();
        if (stack.length === 0) return { html: out, nextIndex: i };
        continue;
      }

      if (src[i + 1] === '>') {
        out += escapeHtml('<>');
        i += 2;
        stack.push('');
        continue;
      }

      const nameStart = i + 1;
      const next = src[nameStart] ?? '';
      if ((next >= 'a' && next <= 'z') || (next >= 'A' && next <= 'Z')) {
        const nameEnd = readTagNameEnd(src, nameStart);
        const tag = src.slice(nameStart, nameEnd);
        const { end: closeEnd, selfClosing } = findTagClose(src, nameEnd);
        const closeLen = selfClosing ? 2 : 1;
        const attrs = src.slice(nameEnd, Math.max(nameEnd, closeEnd - closeLen));

        out += escapeHtml('<');
        out += span('tag', tag);
        out += highlightTagAttributes(attrs, true);
        out += escapeHtml(src.slice(Math.max(nameEnd, closeEnd - closeLen), closeEnd));
        i = closeEnd;

        if (!selfClosing && !VOID_HTML_TAGS.has(tag.toLowerCase())) {
          stack.push(tag);
        } else if (stack.length === 0) {
          return { html: out, nextIndex: i };
        }
        continue;
      }
    }

    // Plain JSX text node (do not highlight English words like "return" or "new" as keywords).
    let j = i + 1;
    while (j < src.length && src[j] !== '<' && src[j] !== '{') j += 1;
    out += escapeHtml(src.slice(i, j));
    i = j;
  }

  return { html: out, nextIndex: i };
}

function highlightTsxRange(code: string): string {
  let out = '';
  let i = 0;
  let prevNonWs = '';
  let prevWord = '';

  while (i < code.length) {
    const ch = code[i]!;

    if (ch === '/' && code[i + 1] === '/') {
      const nl = code.indexOf('\n', i + 2);
      const end = nl === -1 ? code.length : nl;
      out += span('comment', code.slice(i, end));
      i = end;
      continue;
    }

    if (ch === '/' && code[i + 1] === '*') {
      const endIdx = code.indexOf('*/', i + 2);
      const end = endIdx === -1 ? code.length : endIdx + 2;
      out += span('comment', code.slice(i, end));
      i = end;
      continue;
    }

    if (ch === '"' || ch === "'") {
      const end = skipQuotedString(code, i, ch);
      out += span('string', code.slice(i, end));
      i = end;
      prevNonWs = ch;
      prevWord = '';
      continue;
    }

    if (ch === '`') {
      const end = skipTemplateLiteral(code, i);
      out += span('string', code.slice(i, end));
      i = end;
      prevNonWs = '`';
      prevWord = '';
      continue;
    }

    if (ch === '<' && looksLikeJsxStart(code, i, prevWord, prevNonWs)) {
      const jsx = highlightJsxElement(code, i);
      out += jsx.html;
      i = jsx.nextIndex;
      prevNonWs = '>';
      prevWord = '';
      continue;
    }

    if (ch >= '0' && ch <= '9' && (!prevNonWs || !isIdentChar(code[i - 1] ?? ''))) {
      let j = i + 1;
      if (ch === '0' && (code[j] === 'x' || code[j] === 'X')) {
        j += 1;
        while (j < code.length && /[0-9a-fA-F_]/.test(code[j]!)) j += 1;
      } else {
        while (j < code.length && /[0-9_]/.test(code[j]!)) j += 1;
        if (code[j] === '.' && code[j + 1] !== undefined && code[j + 1]! >= '0' && code[j + 1]! <= '9') {
          j += 1;
          while (j < code.length && /[0-9_]/.test(code[j]!)) j += 1;
        }
        if (code[j] === 'n') j += 1;
      }
      out += span('number', code.slice(i, j));
      prevNonWs = code[j - 1]!;
      prevWord = '';
      i = j;
      continue;
    }

    if (isIdentStart(ch)) {
      let j = i + 1;
      while (j < code.length && isIdentChar(code[j]!)) j += 1;
      const word = code.slice(i, j);
      const isMember = prevNonWs === '.';
      if (JS_KEYWORDS.has(word) && !isMember) {
        out += span('keyword', word);
      } else {
        let probe = j;
        while (probe < code.length && (code[probe] === ' ' || code[probe] === '\t')) probe += 1;
        out += code[probe] === '(' ? span('fn', word) : escapeHtml(word);
      }
      prevNonWs = word[word.length - 1]!;
      prevWord = word;
      i = j;
      continue;
    }

    out += escapeHtml(ch);
    if (!/\s/.test(ch)) {
      prevNonWs = ch;
      prevWord = '';
    }
    i += 1;
  }

  return out;
}

function findRawCloseTag(src: string, start: number, tagLower: string): number {
  const re = new RegExp(`</${tagLower}\\s*>`, 'gi');
  re.lastIndex = start;
  const match = re.exec(src);
  return match ? match.index : -1;
}

function highlightMarkupLike(code: string, mode: 'markup' | 'vue' | 'svelte'): string {
  const allowExpr = mode !== 'markup';
  let out = '';
  let i = 0;

  while (i < code.length) {
    if (mode === 'vue' && code[i] === '{' && code[i + 1] === '{') {
      const close = code.indexOf('}}', i + 2);
      if (close !== -1) {
        out += escapeHtml('{{');
        out += highlightJsPlain(code.slice(i + 2, close));
        out += escapeHtml('}}');
        i = close + 2;
        continue;
      }
    }

    if (mode === 'svelte' && code[i] === '{') {
      const braceEnd = findMatchingBrace(code, i);
      if (braceEnd < code.length) {
        const inner = code.slice(i + 1, braceEnd);
        out += escapeHtml('{');
        const directive = inner.match(/^([#:/@][a-zA-Z]+)([\s\S]*)$/);
        if (directive) {
          out += span('keyword', directive[1]!);
          out += highlightJsPlain(directive[2]!);
        } else {
          out += highlightJsPlain(inner);
        }
        out += escapeHtml('}');
        i = braceEnd + 1;
        continue;
      }
    }

    if (code[i] !== '<') {
      let j = i + 1;
      while (j < code.length && code[j] !== '<' && !(allowExpr && code[j] === '{')) j += 1;
      out += escapeHtml(code.slice(i, j));
      i = j;
      continue;
    }

    if (code.startsWith('<!--', i)) {
      const end = code.indexOf('-->', i + 4);
      const stop = end === -1 ? code.length : end + 3;
      out += span('comment', code.slice(i, stop));
      i = stop;
      continue;
    }

    if (/^<!doctype\b/i.test(code.slice(i, i + 12))) {
      const gt = code.indexOf('>', i);
      const stop = gt === -1 ? code.length : gt + 1;
      out += span('keyword', code.slice(i, stop));
      i = stop;
      continue;
    }

    const isClosing = code[i + 1] === '/';
    const nameStart = isClosing ? i + 2 : i + 1;
    const first = code[nameStart] ?? '';
    if (!((first >= 'a' && first <= 'z') || (first >= 'A' && first <= 'Z'))) {
      out += escapeHtml('<');
      i += 1;
      continue;
    }

    const nameEnd = readTagNameEnd(code, nameStart);
    const tag = code.slice(nameStart, nameEnd);
    const tagLower = tag.toLowerCase();

    if (isClosing) {
      const gt = code.indexOf('>', nameEnd);
      const stop = gt === -1 ? code.length : gt + 1;
      out += escapeHtml('</');
      out += span('tag', tag);
      out += escapeHtml(code.slice(nameEnd, stop));
      i = stop;
      continue;
    }

    const { end: closeEnd, selfClosing } = findTagClose(code, nameEnd);
    const closeLen = selfClosing ? 2 : 1;
    const attrs = code.slice(nameEnd, Math.max(nameEnd, closeEnd - closeLen));

    out += escapeHtml('<');
    out += span('tag', tag);
    out += highlightTagAttributes(attrs, allowExpr);
    out += escapeHtml(code.slice(Math.max(nameEnd, closeEnd - closeLen), closeEnd));
    i = closeEnd;

    if (!selfClosing && (tagLower === 'script' || tagLower === 'style')) {
      const bodyEnd = findRawCloseTag(code, i, tagLower);
      if (bodyEnd !== -1) {
        const body = code.slice(i, bodyEnd);
        if (tagLower === 'style') {
          out += highlightCss(body);
        } else {
          const isTsx = /\blang\s*=\s*["'](?:tsx|jsx)["']/i.test(attrs);
          out += isTsx ? highlightTsxRange(body) : highlightJsPlain(body);
        }
        const closeTagEnd = code.indexOf('>', bodyEnd);
        const closeStop = closeTagEnd === -1 ? code.length : closeTagEnd + 1;
        const closeNameEnd = readTagNameEnd(code, bodyEnd + 2);
        out += escapeHtml('</');
        out += span('tag', code.slice(bodyEnd + 2, closeNameEnd));
        out += escapeHtml(code.slice(closeNameEnd, closeStop));
        i = closeStop;
      }
    }
  }

  return out;
}

/**
 * Safely escapes and syntax-highlights an unescaped code snippet in a single pass.
 * Supports `HTML`, `XML`, `SVG`, `CSS`, `TS`, `JS`, `TSX`, `JSX`, `VUE`, `SVELTE`,
 * `SOLID`, `SHELL`, `BASH`, `SH`, `JSON`, and auto-detection for `'Código'`.
 */
export function highlightCode(code: string, lang?: string): string {
  const mode = normalizeLang(lang) ?? detectLang(code);
  switch (mode) {
    case 'markup':
    case 'vue':
    case 'svelte':
      return highlightMarkupLike(code, mode);
    case 'css':
      return highlightCss(code);
    case 'js':
      return highlightJsPlain(code);
    case 'tsx':
      return highlightTsxRange(code);
    case 'shell':
      return highlightShell(code);
    case 'json':
      return highlightJson(code);
    case 'text':
      return escapeHtml(code);
  }
}

/**
 * Rewrites `mn` prefixes in HTML, CSS, or mixed HTML+CSS snippets cleanly.
 * Returns `code.trim()` untouched when `prefix === 'mn'`.
 */
export function formatSnippetForPrefix(code: string, prefix: string, lang?: string): string {
  const trimmed = code.trim();
  const targetPrefix = prefix.trim();
  if (!targetPrefix || targetPrefix === 'mn') {
    return trimmed;
  }

  const normalizedLang = (lang ?? '').trim().toLowerCase();
  if (normalizedLang === 'css') {
    return transformCssPrefix(trimmed, targetPrefix);
  }

  const hasMarkup = /<\/?[a-zA-Z][\w:.-]*[\s>/]/.test(trimmed);
  const hasCssSignal = trimmed.includes('@layer mn.') || trimmed.includes(':root');

  if (!hasMarkup && hasCssSignal) {
    return transformCssPrefix(trimmed, targetPrefix);
  }

  // Handle mixed snippets containing embedded `<style>...</style>` blocks without
  // double-rewriting prefixes that themselves contain Moni UI (e.g. `mn-ui`).
  if (/<style\b/i.test(trimmed)) {
    const parts: string[] = [];
    const styleRe = /(<style\b[^>]*>)([\s\S]*?)(<\/style>)/gi;
    let lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = styleRe.exec(trimmed)) !== null) {
      if (match.index > lastIndex) {
        parts.push(rewriteMixedNonStyleChunk(trimmed.slice(lastIndex, match.index), targetPrefix));
      }
      parts.push(
        `${transformHtmlPrefix(match[1]!, targetPrefix)}${transformCssPrefix(match[2]!, targetPrefix)}${match[3]!}`,
      );
      lastIndex = match.index + match[0].length;
    }
    if (lastIndex < trimmed.length) {
      parts.push(rewriteMixedNonStyleChunk(trimmed.slice(lastIndex), targetPrefix));
    }
    return parts.join('');
  }

  return rewriteMixedNonStyleChunk(trimmed, targetPrefix);
}

function rewriteMixedNonStyleChunk(chunk: string, targetPrefix: string): string {
  const withLayers = chunk.includes('@layer mn.')
    ? chunk.replace(/@layer\s+[^{;]+/g, (m) => transformCssPrefix(m, targetPrefix))
    : chunk;
  return transformHtmlPrefix(withLayers, targetPrefix);
}
