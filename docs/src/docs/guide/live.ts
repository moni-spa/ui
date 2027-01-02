/** What can be touched in “Themes”: a color that gives its palette, and photos that give their color. */
import { extractSeedFromImage } from '../../../../packages/theme/src/index.ts';
import { icon, ICONS } from '../../icons.ts';
import { COLORS } from '../home/data.ts';
import { MEDIA, type PhotoMediaKey } from '../media.ts';
import { escapeHtml, syncAllCodeBlocks } from '../templates.ts';
import { paletteOf } from './scenes.ts';

type Tr = (es: string, en: string) => string;

/** The color that the snippets of these pages start from. */
export const START = '#006874';
const SEEDS: ReadonlyArray<{ seed: string; name: readonly [es: string, en: string] }> = [{ seed: START, name: ['Petróleo', 'Teal'] }, ...COLORS.filter((color) => color.seed !== '#0091a8')];
const PHOTOS: readonly PhotoMediaKey[] = ['coastalSunset', 'forestTrail', 'desertDunes', 'oceanWaves', 'concertStage'];
/** What `applyTheme({ seed })` does when nothing else is said. */
const colorsOf = (seed: string): string => paletteOf(seed, 'expressive');

const ROLES = ['primary', 'secondary', 'tertiary', 'primary-container', 'secondary-container', 'tertiary-container', 'surface-container-high', 'inverse-surface'] as const;
const inkOf = (role: string): string => ({ 'surface-container-high': 'on-surface', 'inverse-surface': 'inverse-on-surface' })[role] ?? `on-${role}`;
const side = (scheme: 'light' | 'dark', label: string): string => `
  <div class="guide-palette-side" style="color-scheme: ${scheme}">
    <strong>${escapeHtml(label)}</strong>
    <ul>${ROLES.map((role) => `<li style="background: var(--mn-color-${role}); color: var(--mn-color-${inkOf(role)})"><code>${role}</code></li>`).join('')}</ul>
  </div>`;

/** A color, and the palette that comes out of it in light and in dark. */
export const colorBoard = (tr: Tr): string => `
  <div class="guide-board" data-guide-color data-doc-visual style="${colorsOf(START)}">
    <div class="guide-board-head">
      <b class="guide-big" data-guide-hex role="status">${START}</b>
      <div class="guide-swatches" role="group" aria-label="${tr('Color de partida', 'Starting color')}">
        ${SEEDS.map(
          ({ seed, name }, i) =>
            `<button type="button" class="guide-swatch" data-guide-seed="${seed}" aria-pressed="${!i}" aria-label="${tr(...name)}" title="${tr(...name)}" style="--guide-swatch: ${seed}"><span class="mn-shape" data-mn-shape="${i ? 'circle' : 'cookie-9'}"></span></button>`,
        ).join('')}
        <label class="guide-swatch" title="${tr('Otro color', 'Another color')}" style="--guide-swatch: var(--mn-color-surface-container-highest)"><input type="color" value="#7a5af8" aria-label="${tr('Otro color', 'Another color')}" data-guide-own><span class="mn-shape" data-mn-shape="circle">${icon(ICONS.palette, 22)}</span></label>
      </div>
    </div>
    <div class="guide-palette">${side('light', tr('Claro', 'Light'))}${side('dark', tr('Oscuro', 'Dark'))}</div>
  </div>`;

/** Photos to choose from, and the color that `extractSeedFromImage()` finds in each one. */
export const photoBoard = (tr: Tr): string => `
  <div class="guide-board guide-board--photo" data-guide-photo data-doc-visual style="${colorsOf(COLORS[0]!.seed)}">
    <div class="guide-photos" role="group" aria-label="${tr('Elige una foto', 'Choose a photo')}">
      ${PHOTOS.map((key, i) => {
        const [es, en] = COLORS.find((color) => color.photo === key)!.place;
        return `<button type="button" aria-pressed="${!i}" aria-label="${tr(es, en)}"><img src="${MEDIA[key]}" alt="" loading="lazy" decoding="async"></button>`;
      }).join('')}
    </div>
    <div class="guide-photo-out">
      <b class="guide-big" data-guide-hex role="status"></b>
      <span class="guide-photo-strip" aria-hidden="true">${['primary', 'secondary', 'tertiary', 'surface', 'inverse-surface'].map((role) => `<i style="background: var(--mn-color-${role})"></i>`).join('')}</span>
    </div>
  </div>`;

/** Paints a board with the colors of `seed`. */
function paint(board: HTMLElement, seed: string): void {
  for (const rule of colorsOf(seed).split(';')) {
    const cut = rule.indexOf(':');
    board.style.setProperty(rule.slice(0, cut), rule.slice(cut + 1));
  }
  board.querySelector('[data-guide-hex]')!.textContent = seed;
}

/** What was found in each photo. The library starts its count at random, and the same photo would change of color. */
const found = new Map<string, Promise<string>>();
function seedOf(photo: HTMLImageElement): Promise<string> {
  const seed = found.get(photo.src) ?? extractSeedFromImage(photo);
  found.set(photo.src, seed);
  return seed;
}

/** Starts both boards. `codeOf` is the section whose snippets say the chosen color. */
export function mountBoards(root: HTMLElement, codeOf: string, prefix: () => string): () => void {
  const off = new AbortController();
  const { signal } = off;

  const board = root.querySelector<HTMLElement>('[data-guide-color]');
  const section = root.querySelector<HTMLElement>(codeOf);
  if (board && section) {
    const swatches = [...board.querySelectorAll<HTMLButtonElement>('[data-guide-seed]')];
    const own = board.querySelector<HTMLInputElement>('[data-guide-own]')!;
    let said = START;
    const pick = (seed: string) => {
      paint(board, seed);
      for (const button of swatches) {
        const on = button.dataset.guideSeed === seed;
        button.setAttribute('aria-pressed', String(on));
        button.firstElementChild!.setAttribute('data-mn-shape', on ? 'cookie-9' : 'circle');
      }
      for (const name of ['docCode', 'docCopy'] as const) {
        for (const el of section.querySelectorAll<HTMLElement>(name === 'docCode' ? '[data-doc-code]' : '[data-doc-copy]')) {
          el.dataset[name] = el.dataset[name]!.replaceAll(encodeURIComponent(said), encodeURIComponent(seed));
        }
      }
      said = seed;
      syncAllCodeBlocks(section, prefix());
    };
    for (const button of swatches) button.addEventListener('click', () => pick(button.dataset.guideSeed!), { signal });
    own.addEventListener(
      'input',
      () => {
        own.parentElement!.style.setProperty('--guide-swatch', own.value);
        pick(own.value);
      },
      { signal },
    );
  }

  const photos = root.querySelector<HTMLElement>('[data-guide-photo]');
  if (photos) {
    const buttons = [...photos.querySelectorAll('button')];
    const pick = async (button: HTMLButtonElement) => {
      for (const other of buttons) other.setAttribute('aria-pressed', String(other === button));
      const seed = await seedOf(button.querySelector('img')!).catch(() => '');
      // By then another one may be the chosen one
      if (seed && button.getAttribute('aria-pressed') === 'true' && !signal.aborted) paint(photos, seed);
    };
    for (const button of buttons) button.addEventListener('click', () => void pick(button), { signal });
    // The first one is read when the board comes close: its photo loads then
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        seen.disconnect();
        void pick(buttons[0]!);
      },
      { rootMargin: '600px' },
    );
    seen.observe(photos);
    signal.addEventListener('abort', () => seen.disconnect());
  }
  return () => off.abort();
}
