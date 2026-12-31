/**
 * Backdrop of the showcases: a tray under any of them tries colors, gradients and textures on all at
 * once. Every color has its light and its dark side, so a stage stays readable when it is flipped.
 */

import { icon, ICONS } from '../icons.ts';
import { getLang } from './i18n.ts';
import { optionGroup } from './scene.ts';

const STORAGE_KEY = 'moni-ui-docs-backdrop-v1';

type Sheets = 'paper' | 'glass' | 'none';
type Group = 'color' | 'gradient' | 'texture';

interface Backdrop {
  readonly id: string;
  readonly group: Group;
  readonly name: readonly [es: string, en: string];
  /** Flat color that stands for the whole backdrop: the foot and the seams take it. */
  readonly tone: string;
  /** What is painted, when it is more than the flat color. */
  readonly fill?: string;
  /** Color of the names written straight on a strong backdrop. */
  readonly ink?: string;
}

export interface BackdropState {
  readonly id: string;
  /** Both ends of the custom gradient. */
  readonly from: string;
  readonly to: string;
  /** Sheets under loose specimens; unset, each backdrop brings the ones that suit it. */
  readonly sheets?: Sheets;
}

const LAVENDER = 'var(--doc-lavender)';
const LINE = 'light-dark(rgb(91 79 150 / 0.24), rgb(214 208 240 / 0.15))';
/** A role of the theme, quiet enough for the names written on it: in dark some containers are light. */
const role = (name: string, dark: number): string =>
  `light-dark(color-mix(in oklab, var(--mn-color-${name}) 72%, var(--mn-color-surface)), color-mix(in oklab, var(--mn-color-${name}) ${dark}%, var(--mn-color-surface)))`;
const PRIMARY = role('primary-container', 72);
const TERTIARY = role('tertiary-container', 34);

const tone = (id: string, es: string, en: string, light: string, dark: string): Backdrop => ({ id, group: 'color', name: [es, en], tone: `light-dark(${light}, ${dark})` });

/** Colors that run into each other in one direction; the middle one stands for all. */
const run = (id: string, es: string, en: string, angle: number, stops: readonly (readonly [light: string, dark: string])[]): Backdrop => ({
  id,
  group: 'gradient',
  name: [es, en],
  tone: `light-dark(${stops[stops.length >> 1]!.join(', ')})`,
  fill: `linear-gradient(${angle}deg, ${stops.map(([light, dark]) => `light-dark(${light}, ${dark})`).join(', ')})`,
});

/** Soft lights over a base color, one near each corner. */
const mesh = (id: string, es: string, en: string, base: readonly [string, string], lights: readonly (readonly [at: string, light: string, dark: string])[]): Backdrop => ({
  id,
  group: 'gradient',
  name: [es, en],
  tone: `light-dark(${base.join(', ')})`,
  fill: `${lights.map(([at, light, dark]) => `radial-gradient(75% 95% at ${at}, light-dark(${light}, ${dark}), transparent)`).join(', ')}, light-dark(${base.join(', ')})`,
});

const texture = (id: string, es: string, en: string, pattern: string): Backdrop => ({ id, group: 'texture', name: [es, en], tone: LAVENDER, fill: `${pattern}, ${LAVENDER}` });

export const BACKDROPS: readonly Backdrop[] = [
  { id: 'lavender', group: 'color', name: ['Lavanda', 'Lavender'], tone: LAVENDER },
  tone('gray', 'Gris', 'Gray', '#ebebef', '#303036'),
  tone('sand', 'Arena', 'Sand', '#f2e8d5', '#453d2e'),
  tone('peach', 'Melocotón', 'Peach', '#fde0cd', '#533a2c'),
  tone('rose', 'Rosa', 'Rose', '#fadde5', '#52343f'),
  tone('mint', 'Menta', 'Mint', '#d3efdf', '#2a463a'),
  tone('sky', 'Cielo', 'Sky', '#d3e8fb', '#2a435a'),
  { id: 'primary', group: 'color', name: ['Principal', 'Primary'], tone: PRIMARY },
  { id: 'tertiary', group: 'color', name: ['Terciario', 'Tertiary'], tone: TERTIARY },
  mesh('aurora', 'Aurora', 'Aurora', ['#e4dcfd', '#3a3558'], [
    ['8% 0%', '#c3d2ff', '#33508a'],
    ['100% 6%', '#ffcbe6', '#7a3a63'],
    ['88% 100%', '#b9f0e2', '#1f5f56'],
    ['0% 100%', '#e2c8ff', '#56378a'],
  ]),
  run('sunset', 'Atardecer', 'Sunset', 135, [['#ffe0ae', '#6a4a20'], ['#ffc0c3', '#713846'], ['#d9bff8', '#4a3672']]),
  run('ocean', 'Océano', 'Ocean', 150, [['#c5f0f2', '#1c5358'], ['#b9d9fc', '#274a78'], ['#cbc6fb', '#403c7c']]),
  run('forest', 'Bosque', 'Forest', 145, [['#e6f2bf', '#4b5a22'], ['#bce8ca', '#27573d'], ['#aee0e2', '#1f5257']]),
  mesh('candy', 'Algodón', 'Candy', ['#fbe3f1', '#4d3447'], [
    ['0% 20%', '#ffc2dc', '#8a3f66'],
    ['100% 0%', '#cfe0ff', '#38538a'],
    ['70% 110%', '#ffe6bd', '#6f5526'],
  ]),
  { id: 'theme', group: 'gradient', name: ['Del tema', 'From theme'], tone: PRIMARY, fill: `linear-gradient(135deg, ${PRIMARY}, ${TERTIARY})` },
  {
    id: 'vivid',
    group: 'gradient',
    name: ['Intenso', 'Vivid'],
    tone: 'var(--mn-color-primary)',
    fill: 'linear-gradient(135deg, var(--mn-color-primary), var(--mn-color-tertiary))',
    ink: 'var(--mn-color-on-primary)',
  },
  texture('dots', 'Puntos', 'Dots', `radial-gradient(circle, ${LINE} 1.5px, transparent 2px) 0 0 / 16px 16px`),
  texture('grid', 'Cuadrícula', 'Grid', `linear-gradient(${LINE} 1px, transparent 1px) 0 0 / 24px 24px, linear-gradient(90deg, ${LINE} 1px, transparent 1px) 0 0 / 24px 24px`),
  texture('stripes', 'Rayas', 'Stripes', `repeating-linear-gradient(135deg, ${LINE} 0 1px, transparent 1px 11px)`),
];

const DEFAULTS: BackdropState = { id: 'lavender', from: '#ffd6a5', to: '#a5b4ff' };
const HEX = /^#[0-9a-f]{6}$/i;
const DARK_INK = '#1d1b20';

/** Dark or white letters, whichever reads better between both ends. */
export function inkOver(from: string, to: string): string {
  const light = [0, 1, 2]
    .map((i) => [from, to].reduce((sum, hex) => sum + parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16), 0) / 510)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i]!, 0);
  return light > 0.18 ? DARK_INK : '#ffffff';
}

const custom = ({ from, to }: BackdropState): Backdrop => ({
  id: 'custom',
  group: 'color',
  name: ['El tuyo', 'Yours'],
  tone: `color-mix(in oklab, ${from}, ${to})`,
  fill: `linear-gradient(135deg, ${from}, ${to})`,
  ink: inkOver(from, to),
});

export const findBackdrop = (state: BackdropState): Backdrop => (state.id === 'custom' ? custom(state) : (BACKDROPS.find(({ id }) => id === state.id) ?? BACKDROPS[0]!));

/** Glass lets a soft backdrop through; over a dark one it only looks dirty. */
export const sheetsOf = (state: BackdropState): Sheets => {
  const { ink } = findBackdrop(state);
  return state.sheets ?? (state.id === DEFAULTS.id || (ink && ink !== DARK_INK) ? 'paper' : 'glass');
};

/** How solid the glass is: more over lines and strong colors, so the names stay clear. */
const glassOf = ({ group, ink }: Backdrop): string => (group === 'texture' ? '82%' : ink ? '76%' : '58%');

/** Whatever was saved, only what is known gets through. */
export function parseBackdrop(saved: string | null): BackdropState {
  try {
    const raw = JSON.parse(saved ?? '{}') as Partial<Record<keyof BackdropState, unknown>>;
    const color = (value: unknown, fallback: string) => (typeof value === 'string' && HEX.test(value) ? value : fallback);
    const sheets = (['paper', 'glass', 'none'] as const).find((name) => name === raw.sheets);
    return {
      id: raw.id === 'custom' || BACKDROPS.some(({ id }) => id === raw.id) ? (raw.id as string) : DEFAULTS.id,
      from: color(raw.from, DEFAULTS.from),
      to: color(raw.to, DEFAULTS.to),
      ...(sheets && { sheets }),
    };
  } catch {
    return DEFAULTS;
  }
}

let state: BackdropState = DEFAULTS;
const isDefault = (): boolean => state.id === DEFAULTS.id && sheetsOf(state) === 'paper';

function apply(): void {
  const root = document.documentElement;
  const pick = findBackdrop(state);
  root.toggleAttribute('data-doc-backdrop', !isDefault());
  root.toggleAttribute('data-doc-backdrop-strong', Boolean(pick.ink));
  root.setAttribute('data-doc-sheets', sheetsOf(state));
  for (const [name, value] of [['tone', pick.tone], ['fill', pick.fill ?? pick.tone], ['ink', pick.ink], ['glass', glassOf(pick)]] as const) {
    if (value && !isDefault()) root.style.setProperty(`--doc-pick-${name}`, value);
    else root.style.removeProperty(`--doc-pick-${name}`);
  }
}

function choose(next: Partial<BackdropState>): void {
  state = { ...state, ...next };
  apply();
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Private windows keep it only while the page is open
  }
}

/** Paints the backdrop of the last visit. */
export function restoreBackdrop(): void {
  try {
    state = parseBackdrop(localStorage.getItem(STORAGE_KEY));
  } catch {
    state = DEFAULTS;
  }
  apply();
}

const TRAY_ID = 'doc-backdrop-tray';

function trayHtml(): string {
  const en = getLang() === 'en';
  const tile = (item: Backdrop): string => `
    <button type="button" class="doc-backdrop-tile" data-backdrop-pick="${item.id}">
      <span class="doc-backdrop-swatch" style="background: ${item.fill ?? item.tone}; color: ${item.ink ?? 'var(--mn-color-on-surface)'}">${icon(ICONS.check, 18)}</span>
      <span>${item.name[en ? 1 : 0]}</span>
    </button>`;
  const row = (label: string, body: string): string => `
    <div class="doc-backdrop-row" role="group" aria-label="${label}">
      <span class="mn-label-medium" aria-hidden="true">${label}</span>
      <div class="doc-backdrop-tiles">${body}</div>
    </div>`;
  const tiles = (group: Group): string => BACKDROPS.filter((item) => item.group === group).map(tile).join('');
  const well = (end: 'from' | 'to', label: string): string => `
    <label class="doc-backdrop-tile">
      <input type="color" class="doc-backdrop-swatch" data-backdrop-end="${end}" value="${state[end]}" />
      <span>${label}</span>
    </label>`;
  return `
    ${row('Color', tiles('color'))}
    ${row(en ? 'Gradient' : 'Degradado', tiles('gradient'))}
    ${row(en ? 'Texture' : 'Textura', tiles('texture'))}
    ${row(en ? 'Your own' : 'A tu gusto', tile(custom(state)) + well('from', en ? 'Start' : 'Inicio') + well('to', en ? 'End' : 'Final'))}
    <div class="doc-backdrop-end">
      ${optionGroup(en ? 'Sheets' : 'Fichas', 'data-backdrop-sheets', [['paper', en ? 'Paper' : 'Papel'], ['glass', en ? 'Glass' : 'Cristal'], ['none', en ? 'None' : 'Sin fichas']])}
      <button type="button" class="mn-button" data-mn-variant="text" data-mn-size="xs" data-backdrop-reset>${en ? 'Reset' : 'Restablecer'}</button>
    </div>`;
}

function syncTray(tray: HTMLElement): void {
  tray.querySelectorAll<HTMLElement>('[data-backdrop-pick]').forEach((el) => el.setAttribute('aria-pressed', String(el.dataset.backdropPick === state.id)));
  tray.querySelectorAll<HTMLElement>('[data-backdrop-sheets]').forEach((el) => el.setAttribute('aria-pressed', String(el.dataset.backdropSheets === sheetsOf(state))));
  tray.querySelectorAll<HTMLInputElement>('[data-backdrop-end]').forEach((el) => (el.value = state[el.dataset.backdropEnd as 'from' | 'to']));
  tray.querySelector<HTMLElement>('[data-backdrop-pick="custom"] > .doc-backdrop-swatch')!.style.background = custom(state).fill!;
  tray.querySelector<HTMLButtonElement>('[data-backdrop-reset]')!.disabled = isDefault();
}

/** Opens the tray under the showcase whose button is pressed; there is only one on the page. */
export function bindBackdrops(container: HTMLElement): () => void {
  const onClick = (event: Event) => {
    const target = event.target as Element | null;
    const toggle = target?.closest?.<HTMLElement>('[data-doc-backdrop-toggle]');
    if (toggle) {
      const wasOpen = toggle.getAttribute('aria-expanded') === 'true';
      container.querySelector(`#${TRAY_ID}`)?.remove();
      container.querySelectorAll('[data-doc-backdrop-toggle]').forEach((el) => el.setAttribute('aria-expanded', String(el === toggle && !wasOpen)));
      if (wasOpen) return;
      const tray = document.createElement('div');
      tray.id = TRAY_ID;
      tray.className = 'doc-backdrop-tray';
      tray.innerHTML = trayHtml();
      syncTray(tray);
      toggle.closest('.doc-stage-foot')?.after(tray);
      return;
    }
    const tray = target?.closest?.<HTMLElement>(`#${TRAY_ID}`);
    const button = target?.closest?.<HTMLElement>('[data-backdrop-pick], [data-backdrop-sheets], [data-backdrop-reset]');
    if (!tray || !button) return;
    if (button.dataset.backdropPick) choose({ id: button.dataset.backdropPick });
    else if (button.dataset.backdropSheets) choose({ sheets: button.dataset.backdropSheets as Sheets });
    else choose({ id: DEFAULTS.id, sheets: undefined });
    syncTray(tray);
  };
  const onInput = (event: Event) => {
    const input = event.target as HTMLInputElement | null;
    const end = input?.dataset?.backdropEnd;
    const tray = input?.closest<HTMLElement>(`#${TRAY_ID}`);
    if (!tray || !end) return;
    choose({ id: 'custom', [end]: input!.value });
    syncTray(tray);
  };
  container.addEventListener('click', onClick);
  container.addEventListener('input', onInput);
  return () => {
    container.removeEventListener('click', onClick);
    container.removeEventListener('input', onInput);
  };
}
