/**
 * Central English editorial content resolver for every `ComponentDocDef` definitions
 * and localized metadata helpers for `DocPage` pages.
 */

import { getLang } from './i18n.ts';
import { CODE_EN } from './i18n-code.ts';
import { ACTIONS_COMM_EN } from './i18n-components-actions.ts';
import { CONTAINMENT_NAV_EN } from './i18n-components-containment.ts';
import { SELECTION_INPUTS_EN } from './i18n-components-selection.ts';
import type { ComponentDocDef, ComponentDocEnOverlay, DocLang, DocPage } from './types.ts';

export const COMPONENT_EN_OVERLAYS: Readonly<Record<string, ComponentDocEnOverlay>> = {
  ...ACTIONS_COMM_EN,
  ...CONTAINMENT_NAV_EN,
  ...SELECTION_INPUTS_EN,
};

function applyHtmlReplacements(
  html: string,
  replacements?: readonly (readonly [string, string])[],
): string {
  if (!replacements?.length || !html) return html;
  let out = html;
  for (const [from, to] of replacements) {
    if (from && out.includes(from)) {
      out = out.split(from).join(to);
    }
  }
  return out;
}

/** The names, types and default values of the tables are written once, in Spanish. */
const TYPE_EN: ReadonlyArray<readonly [es: RegExp, en: string]> = [
  [/lista separada por espacios/g, 'space-separated list'],
  [/\blista\b/g, 'list'],
  [/una de las alturas/g, 'one of the heights'],
  [/código de moneda/g, 'currency code'],
  [/unidad de Intl/g, 'unit of Intl'],
  [/el del idioma/g, 'the one of the language'],
  [/\bidioma\b/g, 'language'],
  [/el de la página/g, 'the one of the page'],
  [/los? del? <(\w+)>/g, 'the <$1>’s'],
  [/lo pone el campo/g, 'set by the field'],
  [/step, o 1/g, 'step, or 1'],
  [/la más baja/g, 'the lowest'],
  [/en un botón/g, 'on a button'],
  [/los pone la función/g, 'set by the function'],
  [/número/g, 'number'],
  [/\bsu texto\b/g, 'its text'],
  [/\btexto\b/g, 'text'],
  [/clase de utilidad/g, 'utility class'],
  [/\bclases\b/g, 'classes'],
  [/\bclase\b/g, 'class'],
  [/\bbooleano\b/g, 'boolean'],
  [/\bmedida\b/g, 'length'],
  [/\batributos\b/g, 'attributes'],
  [/\batributo\b/g, 'attribute'],
  [/\(HTML nativo\)/g, '(native HTML)'],
  [/nativo, cancelable/g, 'native, cancelable'],
  [/\bnativo\b/g, 'native'],
  [/\(en la tabla\)/g, '(on the table)'],
  [/\(en /g, '(on '],
  [/(<\w+>) y (<\w+>)/g, '$1 and $2'],
];
const typeEn = (type: string) => TYPE_EN.reduce((text, [es, en]) => text.replace(es, en), type);
const typesEn = <T extends { name: string; type?: string; defaultVal?: string }>(row: T): T => ({
  ...row,
  name: typeEn(row.name),
  ...(row.type && { type: typeEn(row.type) }),
  ...(row.defaultVal && { defaultVal: typeEn(row.defaultVal) }),
});

const localizedCache = new WeakMap<ComponentDocDef, ComponentDocDef>();

/**
 * Returns a fully localized `ComponentDocDef` for the requested language (`'es'` or `'en'`).
 * Preserves all interactive IDs, CSS classes, `data-mn-*` attributes, Web Component tags, and `mount` hooks.
 */
export function localizeComponentDef(def: ComponentDocDef, lang: DocLang = getLang()): ComponentDocDef {
  if (lang !== 'en') return def;

  const cached = localizedCache.get(def);
  if (cached) return cached;

  const ov = COMPONENT_EN_OVERLAYS[def.slug];
  if (!ov) return def;

  const rep = (html: string) => applyHtmlReplacements(html, ov.htmlReplacements);
  const repCode = (code: string) => applyHtmlReplacements(rep(code), CODE_EN);

  const localized: ComponentDocDef = {
    ...def,
    title: ov.title,
    summary: ov.summary,
    keywords: ov.keywords ? [...def.keywords, ...ov.keywords] : def.keywords,
    cardPreview: rep(def.cardPreview),
    heroPreview: rep(def.heroPreview),
    overview: {
      introLead: ov.overview.introLead ?? def.overview.introLead,
      introFigure: def.overview.introFigure
        ? {
            preview: rep(def.overview.introFigure.preview),
            caption: ov.overview.introCaption ?? def.overview.introFigure.caption,
          }
        : undefined,
      highlights: ov.overview.highlights.length === def.overview.highlights.length
        ? ov.overview.highlights
        : def.overview.highlights,
      examples: def.overview.examples.map((ex, i) => {
        const exOv = ov.overview.examples[i];
        return {
          ...ex,
          title: exOv?.title ?? ex.title,
          description: exOv?.description ?? ex.description,
          preview: rep(ex.preview),
          code: ex.code && repCode(ex.code),
          controls: exOv?.controls !== undefined ? exOv.controls : ex.controls ? rep(ex.controls) : undefined,
          legend: ex.legend?.map((item, li) => {
            const lOv = exOv?.legend?.[li];
            return {
              ...item,
              label: lOv?.label ?? item.label,
              detail: lOv?.detail ?? item.detail,
            };
          }),
        };
      }),
      guidelines: def.overview.guidelines?.map((g, gi) => {
        const gOv = ov.overview.guidelines?.[gi];
        return {
          ...g,
          title: gOv?.title ?? g.title,
          caption: gOv?.caption ?? g.caption,
          preview: rep(g.preview),
        };
      }),
    },
    develop: {
      ...def.develop,
      intro: ov.develop.intro ?? def.develop.intro,
      usageTabs: def.develop.usageTabs.map((tab, i) => ({
        ...tab,
        label: ov.develop.usageTabLabels?.[i] ?? tab.label,
        code: repCode(tab.code),
      })),
      examples: def.develop.examples?.map((ex, i) => {
        const exOv = ov.develop.examples?.[i];
        return {
          ...ex,
          title: exOv?.title ?? ex.title,
          description: exOv?.description ?? ex.description,
          code: repCode(ex.code),
        };
      }),
      attributes: def.develop.attributes.map((row, i) => ({
        ...typesEn(row),
        description: ov.develop.attributes[i] ?? row.description,
      })),
      jsApi: def.develop.jsApi?.map((row, i) => ({
        ...typesEn(row),
        description: ov.develop.jsApi?.[i] ?? row.description,
      })),
      events: def.develop.events?.map((row, i) => ({
        ...typesEn(row),
        description: ov.develop.events?.[i] ?? row.description,
      })),
      notes: ov.develop.notes ?? def.develop.notes,
    },
    specs: {
      anatomy: def.specs.anatomy
        ? {
            ...def.specs.anatomy,
            title: ov.specs.anatomy?.title ?? def.specs.anatomy.title,
            caption: ov.specs.anatomy?.caption ?? def.specs.anatomy.caption,
            markup: rep(def.specs.anatomy.markup),
            parts: def.specs.anatomy.parts.map((part, pi) => {
              const pOv = ov.specs.anatomy?.parts?.[pi];
              return {
                ...part,
                label: pOv?.label ?? part.label,
                detail: pOv?.detail ?? part.detail,
              };
            }),
          }
        : undefined,
      measurements: def.specs.measurements.map((row, i) => {
        const rOv = ov.specs.measurements[i];
        return {
          ...row,
          property: rOv?.property ?? row.property,
          value: rOv?.value ?? row.value,
          note: rOv?.note ?? row.note,
        };
      }),
      tokens: def.specs.tokens.map((row, i) => {
        const rOv = ov.specs.tokens[i];
        return {
          ...row,
          property: rOv?.property ?? row.property,
          value: rOv?.value ?? row.value,
          note: rOv?.note ?? row.note,
        };
      }),
      states: def.specs.states?.map((row, i) => {
        const rOv = ov.specs.states?.[i];
        return {
          ...row,
          property: rOv?.property ?? row.property,
          value: rOv?.value ?? row.value,
          note: rOv?.note ?? row.note,
        };
      }),
    },
    accessibility: {
      keyboard: def.accessibility.keyboard.map((row, i) => {
        const kOv = ov.accessibility.keyboard[i];
        return {
          keys: kOv?.keys ?? row.keys,
          action: kOv?.action ?? row.action,
        };
      }),
      focus: ov.accessibility.focus.length === def.accessibility.focus.length
        ? ov.accessibility.focus
        : def.accessibility.focus,
      aria: def.accessibility.aria.map((row, i) => {
        const aOv = ov.accessibility.aria[i];
        return {
          ...row,
          part: aOv?.part ?? row.part,
          role: aOv?.role ?? row.role,
          attributes: aOv?.attributes ?? row.attributes,
          state: aOv?.state ?? row.state,
        };
      }),
      touchAndContrast:
        ov.accessibility.touchAndContrast.length === def.accessibility.touchAndContrast.length
          ? ov.accessibility.touchAndContrast
          : def.accessibility.touchAndContrast,
      reducedMotion: ov.accessibility.reducedMotion || def.accessibility.reducedMotion,
      verified:
        ov.accessibility.verified.length === def.accessibility.verified.length
          ? ov.accessibility.verified
          : def.accessibility.verified,
      considerations: ov.accessibility.considerations ?? def.accessibility.considerations,
    },
    knownIssues: ov.knownIssues ?? def.knownIssues,
  };

  localizedCache.set(def, localized);
  return localized;
}

export function getLocalizedPageTitle(page: DocPage, lang: DocLang = getLang()): string {
  return lang === 'en' && page.titleEn ? page.titleEn : page.title;
}

export function getLocalizedPageShortTitle(page: DocPage, lang: DocLang = getLang()): string {
  if (lang === 'en') return page.shortTitleEn ?? page.titleEn ?? page.shortTitle ?? page.title;
  return page.shortTitle ?? page.title;
}

export function getLocalizedPageGroup(page: DocPage, lang: DocLang = getLang()): string | undefined {
  return lang === 'en' && page.groupEn ? page.groupEn : page.group;
}

export function getLocalizedPageSummary(page: DocPage, lang: DocLang = getLang()): string {
  return lang === 'en' && page.summaryEn ? page.summaryEn : page.summary;
}

export function getLocalizedComponentTitle(comp: ComponentDocDef, lang: DocLang = getLang()): string {
  return lang === 'en' ? (COMPONENT_EN_OVERLAYS[comp.slug]?.title ?? comp.title) : comp.title;
}

export function getLocalizedComponentSummary(comp: ComponentDocDef, lang: DocLang = getLang()): string {
  return lang === 'en' ? (COMPONENT_EN_OVERLAYS[comp.slug]?.summary ?? comp.summary) : comp.summary;
}
