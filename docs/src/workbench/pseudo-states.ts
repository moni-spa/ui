/**
 * Workbench Pseudo-Class Transformer (0 bytes in @moni-labs/ui production bundles!).
 *
 * Clones active stylesheets and rewrites interactive pseudo-classes (`:hover`, `:focus-visible`,
 * `:active`, `:disabled`, `:invalid`, `:user-invalid`, `:autofill`) into explicit
 * `[data-mn-force-state="<state>"]` rules so the Workbench can render a simultaneous
 * 7-State Matrix (Rest · Hover · Focus-Visible · Active · Disabled · Error · Autofill).
 */

export type ForcedPseudoState =
  | 'rest'
  | 'hover'
  | 'focus-visible'
  | 'active'
  | 'disabled'
  | 'error'
  | 'autofill';

export const SEVEN_STATES: readonly { readonly id: ForcedPseudoState; readonly label: string }[] = [
  { id: 'rest', label: 'Rest' },
  { id: 'hover', label: 'Hover' },
  { id: 'focus-visible', label: 'Focus-Visible' },
  { id: 'active', label: 'Active' },
  { id: 'disabled', label: 'Disabled' },
  { id: 'error', label: 'Error' },
  { id: 'autofill', label: 'Autofill' },
] as const;

const PSEUDO_MAP: ReadonlyArray<readonly [RegExp, string]> = [
  [/:hover\b/g, '[data-mn-force-state="hover"]'],
  [/:focus-visible\b/g, '[data-mn-force-state="focus-visible"]'],
  [/:focus\b/g, '[data-mn-force-state="focus-visible"]'],
  [/:active\b/g, '[data-mn-force-state="active"]'],
  [/:disabled\b/g, '[data-mn-force-state="disabled"]'],
  [/:user-invalid\b/g, '[data-mn-force-state="error"]'],
  [/:invalid\b/g, '[data-mn-force-state="error"]'],
  [/:(?:webkit-)?autofill\b/g, '[data-mn-force-state="autofill"]'],
];

/**
 * Transforms a CSS selector string by replacing target pseudo-classes with
 * `[data-mn-force-state="..."]` attribute selectors. Returns `null` if unchanged.
 */
export function transformPseudoClasses(selector: string): string | null {
  let out = selector;
  let changed = false;
  for (const [pattern, replacement] of PSEUDO_MAP) {
    pattern.lastIndex = 0;
    if (pattern.test(out)) {
      pattern.lastIndex = 0;
      out = out.replace(pattern, replacement);
      changed = true;
    }
  }
  return changed ? out : null;
}

const STYLE_ID = 'moni-ui-wb-forced-states-css';

/**
 * Inspects loaded stylesheets in `doc` and injects a synthetic `<style>` sheet mirroring
 * every pseudo-class rule under `[data-mn-force-state="..."]`.
 */
export function installForcedPseudoStyles(doc: Document): void {
  if (doc.getElementById(STYLE_ID)) return;
  const generated: string[] = [];

  const collectRules = (rules: CSSRuleList) => {
    for (const rule of Array.from(rules)) {
      if ('cssRules' in rule && (rule as CSSGroupingRule).cssRules) {
        const typeName = rule.constructor?.name ?? '';
        if (typeName === 'CSSMediaRule' || typeName === 'CSSSupportsRule' || typeName === 'CSSLayerBlockRule') {
          collectRules((rule as CSSGroupingRule).cssRules);
          continue;
        }
      }
      if ('selectorText' in rule && 'style' in rule) {
        const styleRule = rule as CSSStyleRule;
        const transformed = transformPseudoClasses(styleRule.selectorText);
        if (transformed && styleRule.style.cssText) {
          generated.push(`${transformed} { ${styleRule.style.cssText} }`);
        }
      }
    }
  };

  for (const sheet of Array.from(doc.styleSheets)) {
    try {
      if (sheet.cssRules) collectRules(sheet.cssRules);
    } catch {
      // ignore cross-origin sheets
    }
  }

  // Fallback synthetic hints for autofill & error visual verification
  generated.push(
    `[data-mn-force-state="error"] { border-color: var(--mn-color-error); }`,
    `[data-mn-force-state="autofill"] { background-color: var(--mn-color-surface-container-highest); }`,
  );

  const style = doc.createElement('style');
  style.id = STYLE_ID;
  style.textContent = generated.join('\n');
  doc.head.appendChild(style);
}

/**
 * Applies a forced state marker to interactive descendants inside `container`.
 */
export function applyForcedState(container: HTMLElement, state: ForcedPseudoState): void {
  const targets = container.querySelectorAll<HTMLElement>(
    'button, a[href], input, select, textarea, .mn-button, .mn-fab, .mn-chip, .mn-tab, .mn-field, .mn-field-box, .mn-switch, .mn-checkbox, .mn-radio, .mn-slider, .mn-menu-item',
  );
  for (const el of targets) {
    if (state === 'rest') {
      el.removeAttribute('data-mn-force-state');
      continue;
    }
    el.setAttribute('data-mn-force-state', state);
    if (state === 'disabled') {
      el.setAttribute('aria-disabled', 'true');
      if ('disabled' in el) (el as HTMLButtonElement).disabled = true;
    } else if (state === 'error') {
      el.setAttribute('aria-invalid', 'true');
      el.setAttribute('data-mn-error', '');
    }
  }
}
