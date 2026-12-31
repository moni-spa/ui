import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export interface CssRule {
  file: string;
  /** At-rules and parent selectors that wrap the rule, from the outside in. */
  parents: string[];
  selector: string;
  /** Declarations of the rule itself (nested rules are separate entries). */
  decls: Map<string, string>;
}

const stylesDir = resolve(import.meta.dir, '../../packages/core/src/styles');
const squash = (s: string) => s.replace(/\s+/g, ' ').trim();

/** Flat list of the style rules in a stylesheet; enough for the plain CSS of this library. */
export function parseCssRules(css: string, file = ''): CssRule[] {
  const src = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const rules: CssRule[] = [];
  const stack: Array<{ prelude: string; rule: CssRule }> = [];
  let buf = '';
  let depth = 0; // ( and [
  let quote = '';

  const declare = () => {
    const text = squash(buf);
    buf = '';
    const colon = text.indexOf(':');
    const top = stack.at(-1);
    if (top && colon > 0) top.rule.decls.set(text.slice(0, colon).trim(), text.slice(colon + 1).trim());
  };

  for (const ch of src) {
    if (quote) {
      if (ch === quote) quote = '';
      buf += ch;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      buf += ch;
    } else if (ch === '(' || ch === '[') {
      depth += 1;
      buf += ch;
    } else if (ch === ')' || ch === ']') {
      depth -= 1;
      buf += ch;
    } else if (ch === '{' && depth === 0) {
      const prelude = squash(buf);
      buf = '';
      const rule: CssRule = { file, parents: stack.map((s) => s.prelude), selector: prelude, decls: new Map() };
      stack.push({ prelude, rule });
      rules.push(rule);
    } else if (ch === '}' && depth === 0) {
      declare();
      stack.pop();
    } else if (ch === ';' && depth === 0) {
      declare();
    } else {
      buf += ch;
    }
  }
  return rules;
}

/** Rules of every stylesheet of the library, by file name (`containment.css`). */
export function readLibraryRules(): CssRule[] {
  return ['components', 'foundations'].flatMap((dir) =>
    readdirSync(resolve(stylesDir, dir))
      .filter((f) => f.endsWith('.css'))
      .flatMap((f) => parseCssRules(readFileSync(resolve(stylesDir, dir, f), 'utf8'), f)),
  );
}
