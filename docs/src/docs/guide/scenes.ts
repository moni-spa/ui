/**
 * The picture of each page of “Get started” and “Develop”: a poster of 600 × 440 made with the real components, each
 * one with its own palette. The cover of the page shows it large, and the cards that lead to it, small.
 */
import { generateThemeTokens, type ThemeVariant } from '../../../../packages/theme/src/index.ts';
import { decimal, SIZES, VERSION } from '../facts.ts';
import { STACKS } from '../home/stacks.ts';
import { mediaImg, type PhotoMediaKey } from '../media.ts';
import { bar, btn, col, fab, field, G, ib, icon, loader, menu, mute, pic, row, seg, slider, snack, sw, tabs, tr, tx, type Html } from '../official/kit.ts';

type Tone = 'primary' | 'secondary' | 'tertiary' | 'primary-container' | 'secondary-container' | 'tertiary-container' | 'surface' | 'inverse-surface' | 'inverse-primary';

/* ---------- palette ---------- */

const ROLES = [
  ...['primary', 'secondary', 'tertiary', 'error'].flatMap((role) => [role, `on-${role}`, `${role}-container`, `on-${role}-container`]),
  ...['surface', 'on-surface', 'on-surface-variant', 'surface-bright', 'surface-container-lowest', 'surface-container-low', 'surface-container', 'surface-container-high', 'surface-container-highest'],
  ...['outline', 'outline-variant', 'inverse-surface', 'inverse-on-surface', 'inverse-primary'],
];

/** The colors that come out of `seed`, in light and in dark, whatever the ones of the page are. */
export function paletteOf(seed: string, variant: ThemeVariant = 'tonal-spot'): string {
  const { light, dark } = generateThemeTokens({ seed, variant }) as unknown as Record<'light' | 'dark', Record<string, string>>;
  return ROLES.map((role) => `--mn-color-${role}:light-dark(${light[role]},${dark[role]})`).join(';');
}

const ON: Record<Tone, string> = {
  primary: 'on-primary',
  secondary: 'on-secondary',
  tertiary: 'on-tertiary',
  'primary-container': 'on-primary-container',
  'secondary-container': 'on-secondary-container',
  'tertiary-container': 'on-tertiary-container',
  surface: 'on-surface',
  'inverse-surface': 'inverse-on-surface',
  'inverse-primary': 'on-primary-container',
};
/** A background with the color that is read on it. */
const on = (tone: Tone): string => `background: var(--mn-color-${tone}); color: var(--mn-color-${ON[tone]})`;

/* ---------- pieces ---------- */

interface Place {
  /** Turn, in degrees, and how much larger it is. */
  r?: number;
  s?: number;
  w?: number;
  style?: string;
}
/** Something with its center at `x`, `y`. */
const at = (x: number, y: number, body: Html, { r, s, w, style }: Place = {}): Html =>
  `<div class="guide-at" style="left: ${x}px; top: ${y}px${w ? `; inline-size: ${w}px` : ''}${r ? `; rotate: ${r}deg` : ''}${s ? `; scale: ${s}` : ''}${style ? `; ${style}` : ''}">${body}</div>`;

/** One of the 35 shapes, with something inside or not. */
export const shape = (name: string, size: number, tone: Tone, body: Html = '', style = ''): Html =>
  `<span class="mn-shape" data-mn-shape="${name}" style="--mn-shape-size: ${size}px; ${on(tone)}${style ? `; ${style}` : ''}">${body}</span>`;
const spinning = (name: string, size: number, tone: Tone): Html => shape(name, size, tone).replace('class="mn-shape"', 'class="mn-shape mn-shape-spin"');
const photo = (name: string, key: PhotoMediaKey, size: number): Html =>
  `<span class="mn-shape" data-mn-shape="${name}" style="--mn-shape-size: ${size}px">${mediaImg(key, '', { eager: true })}</span>`;

/** Words and figures in the typeface of Material. `ROND` is the roundness, and `wdth` goes from 25 to 151. */
export const big = (text: string, size: number, { wght = 700, wdth = 100, style = '' }: { wght?: number; wdth?: number; style?: string } = {}): Html =>
  `<b class="guide-big" style="font-size: ${size}px; font-weight: ${wght}; font-stretch: ${wdth}%; font-variation-settings: 'ROND' 100, 'wdth' ${wdth}, 'wght' ${wght}${style ? `; ${style}` : ''}">${text}</b>`;

const paper = (body: Html, style = '', tone: Tone = 'surface'): Html => `<div class="guide-paper" style="${on(tone)}${style ? `; ${style}` : ''}">${body}</div>`;
const mono = (text: string, size = 17, style = ''): Html => `<code class="guide-mono" style="font-size: ${size}px${style ? `; ${style}` : ''}">${text}</code>`;
const tag = (text: string, tone: Tone, size = 17): Html => `<code class="guide-tag" style="font-size: ${size}px; ${on(tone)}">${text}</code>`;
const key = (label: Html, tone: Tone = 'surface', w = 92): Html => `<span class="guide-key" style="min-inline-size: ${w}px; ${on(tone)}">${label}</span>`;
const logo = (path: string, size: number): Html => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="currentColor" aria-hidden="true"><path d="${path}"/></svg>`;
const words = (...widths: readonly number[]): Html => `<span class="guide-words">${widths.map((w) => `<i style="inline-size: ${w}%"></i>`).join('')}</span>`;

/* ---------- pictures ---------- */

interface Scene {
  /** Without it, the colors of the page. */
  seed?: string;
  variant?: ThemeVariant;
  tone: Tone;
  /** A strong color or a dark one: in dark it stays the same, where its light version would be too bright. */
  bold?: true;
  art: () => Html;
}

const SCENES: Readonly<Record<string, Scene>> = {
  empezar: {
    seed: '#4a56e2',
    variant: 'vibrant',
    tone: 'primary',
    bold: true,
    art: () =>
      at(150, 214, `<div class="guide-plain"><b>${tr('Hola', 'Hello')}</b><p>${tr('Una página HTML.', 'An HTML page.')}</p><span>${tr('Empezar', 'Start')}</span></div>`, { r: -7 }) +
      at(
        408,
        258,
        paper(
          col(
            [
              pic('mountainDawn', { h: 166, r: 24 }),
              big(tr('Cumbre al alba', 'Summit at dawn'), 27, { wght: 600, style: 'margin-block-start: 6px' }),
              seg(tr('¿Vas?', 'Going?'), [[tr('Voy', 'Going'), G.check], tr('Quizás', 'Maybe')], 0, { w: '100%' }),
              slider(tr('Nivel', 'Level'), 62, { s: 's' }),
              row([btn(tr('Apuntarme', 'Join'), { s: 'm', style: 'flex: 1' }), ib(tr('Guardar', 'Save'), G.favorite, { v: 'tonal', s: 'm' })], 8),
            ],
            14,
          ),
          'inline-size: 284px; padding: 16px 16px 30px; border-radius: 36px',
        ),
        { r: 4 },
      ) +
      at(252, 92, shape('cookie-9', 104, 'tertiary-container', icon(G.arrowForward, 48)), { r: -10 }),
  },

  'empezar/instalacion': {
    seed: '#00875a',
    tone: 'primary-container',
    art: () =>
      at(504, 96, spinning('sunny', 190, 'tertiary')) +
      at(
        296,
        226,
        paper(
          `${mono('<span>$</span> npm install @moni-labs/ui', 20)}
          <div style="margin-block: 26px 22px">${bar(0.72, tr('Instalación', 'Installation'), { wavy: true, thick: true })}</div>
          ${row([icon(G.check, 24), mono(tr('Estilos y teclas, listos', 'Styles and keys, ready'), 18)], 10)}`,
          'inline-size: 452px; padding: 34px 36px; border-radius: 36px',
          'inverse-surface',
        ),
        { r: -3 },
      ) +
      at(478, 346, shape('cookie-12', 152, 'primary', icon(G.download, 68)), { r: 8 }) +
      at(150, 380, row(['html', 'react', 'vue'].map((id) => shape('circle', 62, 'surface', logo(STACKS.find((stack) => stack.id === id)!.logo, 28))), 8)),
  },

  'empezar/primeros-pasos': {
    seed: '#f4661b',
    variant: 'fidelity',
    tone: 'primary-container',
    art: () =>
      at(88, 344, shape('circle', 124, 'surface', big('1', 62))) +
      at(222, 276, shape('cookie-4', 166, 'tertiary-container', big('2', 82)), { r: 10 }) +
      at(372, 190, shape('clover-4', 196, 'primary', big('3', 96)), { r: -8 }) +
      at(520, 96, shape('sunny', 232, 'inverse-surface', big('4', 112)), { r: 6 }),
  },

  'empezar/arquitectura': {
    seed: '#2a6df4',
    tone: 'secondary-container',
    art: () =>
      [
        { y: 316, tone: 'inverse-surface', name: tr('Estilos', 'Styles') },
        { y: 218, tone: 'primary', name: tr('Comportamiento', 'Behavior') },
        { y: 120, tone: 'tertiary-container', name: tr('Componentes', 'Components') },
      ]
        .map(
          ({ y, tone, name }) =>
            at(212, y, `<span class="guide-layer" style="${on(tone as Tone)}"></span>`) +
            `<div class="guide-at-start" style="left: 404px; top: ${y}px">${tag(name, 'surface', 18).replaceAll('code', 'span')}</div>`,
        )
        .join('') + at(212, 112, row([sw('', true, { bare: true }), btn(tr('Guardar', 'Save'), { s: 's' })], 14), { s: 1.16 }),
  },

  'empezar/temas': {
    tone: 'primary-container',
    art: () =>
      (
        [
          [268, 300, 'primary'],
          [342, 220, 'secondary'],
          [416, 346, 'tertiary'],
          [490, 180, 'surface'],
          [564, 264, 'inverse-surface'],
        ] as const
      )
        .map(([x, h, tone]) => `<span class="guide-at" style="left: ${x}px; top: 220px; inline-size: 66px; block-size: ${h}px; border-radius: 33px; ${on(tone)}"></span>`)
        .join('') + at(122, 220, shape('cookie-9', 216, 'primary', icon(G.palette, 84)).replace('class="mn-shape"', 'class="mn-shape mn-shape-spin"')),
  },

  'empezar/por-que-moni-ui': {
    seed: '#e0246a',
    variant: 'fidelity',
    tone: 'secondary-container',
    art: () =>
      at(146, 128, shape('heart', 196, 'primary'), { r: -12 }) +
      at(
        330,
        246,
        seg(tr('Estado', 'State'), [[tr('Andar', 'Walk'), G.walk, true], [tr('Cerca', 'Near'), G.favorite, true], [tr('Música', 'Music'), G.music, true]], 1, { s: 'l', v: 'filled' }),
        { s: 1.5, r: -4 },
      ) +
      at(478, 96, loader(tr('Cargando', 'Loading'), { contained: true, size: 132 })) +
      at(318, 388, paper(bar(0.68, tr('Avance', 'Progress'), { wavy: true, thick: true }), 'inline-size: 430px; padding: 24px 32px; border-radius: 99px')),
  },

  'empezar/soporte-faq': {
    seed: '#d99a00',
    variant: 'fidelity',
    tone: 'secondary-container',
    art: () =>
      (
        [
          [112, 300, 'Chrome', '125', 'primary'],
          [300, 372, 'Firefox', '128', 'inverse-surface'],
          [488, 330, 'Safari', '17.5', 'tertiary'],
        ] as const
      )
        .map(([x, h, name, from, tone]) =>
          at(x, 440 - h / 2 + 26, `<span class="guide-column" style="block-size: ${h}px; ${on(tone)}">${big(from, 84, { wght: 800, wdth: from.length > 3 ? 62 : 84 })}<span>${name}</span></span>`),
        )
        .join(''),
  },

  'empezar/migracion': {
    seed: '#008da3',
    tone: 'primary-container',
    art: () =>
      at(158, 220, `<div class="guide-old"><span>${tr('Aceptar', 'Accept')}</span><label><i></i> ${tr('Avisos', 'Alerts')}</label><em>nora@…</em></div>`, { r: -4 }) +
      at(
        430,
        220,
        paper(
          col([btn(tr('Aceptar', 'Accept'), { s: 'm', w: '100%' }), row([tx('title-medium', tr('Avisos', 'Alerts')), '<span style="flex: 1"></span>', sw('', true, { bare: true, icons: 'selected' })], 8), field(tr('Correo', 'Email'), { value: 'nora@mail.com' })], 24),
          'inline-size: 268px; padding: 30px 26px; border-radius: 40px',
        ),
        { r: 3 },
      ) +
      at(286, 348, shape('cookie-9', 96, 'tertiary', icon(G.arrowForward, 44))),
  },

  'empezar/changelog-roadmap': {
    seed: '#7c3aed',
    variant: 'vibrant',
    tone: 'primary',
    bold: true,
    art: () =>
      at(300, 220, spinning('soft-burst', 470, 'primary-container')) +
      at(300, 226, big(VERSION.split('.').slice(0, 2).join('.'), 250, { wght: 800, wdth: 110, style: 'color: var(--mn-color-primary); letter-spacing: -0.05em' })) +
      at(470, 378, tag(tr('Estable', 'Stable'), 'inverse-surface', 20).replaceAll('code', 'span'), { r: -6 }),
  },

  'empezar/creditos-privacidad': {
    seed: '#4c8a2b',
    tone: 'inverse-surface',
    bold: true,
    art: () =>
      at(286, 226, big('MIT', 236, { wght: 800, wdth: 96, style: 'color: var(--mn-color-inverse-primary); letter-spacing: -0.03em' })) +
      at(514, 102, shape('clover-8', 148, 'tertiary-container', icon(G.lock, 62)), { r: 10 }) +
      at(146, 388, tag(tr('Cero cookies', 'Zero cookies'), 'primary', 19).replaceAll('code', 'span'), { r: -5 }),
  },

  componentes: {
    seed: '#6750a4',
    tone: 'primary-container',
    art: () =>
      at(140, 128, paper(slider(tr('Luz', 'Light'), 64, { s: 'm' }), 'inline-size: 220px; padding: 30px 26px; border-radius: 36px')) +
      at(376, 128, paper(sw('', true, { bare: true, icons: 'selected' }), 'padding: 36px 40px; border-radius: 36px', 'tertiary-container'), { s: 1.18 }) +
      at(526, 128, fab(tr('Nuevo', 'New'), G.add, { s: 'l', v: 'primary' })) +
      at(110, 316, ib(tr('Favorito', 'Favorite'), G.favorite, { v: 'filled', s: 'l' }), { s: 1.2 }) +
      at(384, 318, paper(col([tabs([tr('Fotos', 'Photos'), tr('Álbumes', 'Albums')], 0, { v: 'secondary' }), row([pic('pineLake', { w: 92, h: 92, r: 20 }), pic('desertDunes', { w: 92, h: 92, r: 20 }), pic('oceanWaves', { w: 92, h: 92, r: 20 })], 8)], 14), 'inline-size: 324px; padding: 10px 16px 18px; border-radius: 32px')),
  },

  estilos: {
    seed: '#c2387f',
    tone: 'secondary-container',
    art: () =>
      at(160, 220, paper(big('Aa', 172, { wght: 640, wdth: 108 }), 'inline-size: 290px; block-size: 340px; display: grid; place-items: center; border-radius: 48px', 'primary')) +
      at(392, 130, shape('flower', 150, 'tertiary')) +
      at(530, 130, shape('pill', 118, 'inverse-surface'), { r: 90 }) +
      at(392, 312, shape('cookie-4', 142, 'surface')) +
      at(530, 312, shape('arch', 118, 'primary')),
  },

  desarrollar: {
    seed: '#3558e8',
    tone: 'primary-container',
    art: () =>
      at(
        244,
        186,
        paper(
          `${mono('<span>&lt;</span>mn-switch <em>checked</em><span>&gt;</span>', 21)}${mono('<span>&lt;</span>mn-slider', 21)}${mono('&nbsp; <em>value</em>=<b>"70"</b>', 21)}${mono('&nbsp; <em>size</em>=<b>"m"</b><span>&gt;</span>', 21)}`,
          'display: grid; gap: 12px; inline-size: 396px; padding: 38px 40px 92px; border-radius: 40px',
          'inverse-surface',
        ),
        { r: -3 },
      ) +
      at(
        410,
        318,
        paper(col([row([tx('title-large', tr('Salón', 'Living room')), '<span style="flex: 1"></span>', sw('', true, { bare: true, icons: 'selected' })], 8), slider(tr('Brillo', 'Brightness'), 70, { s: 'm' })], 22), 'inline-size: 290px; padding: 26px; border-radius: 36px'),
        { r: 4 },
      ) +
      at(520, 110, shape('clover-4', 128, 'tertiary', icon(G.code, 58)), { r: 8 }),
  },

  'desarrollar/frameworks': {
    seed: '#0a84c6',
    tone: 'primary-container',
    art: () =>
      (
        [
          ['react', 300, 220, 226, 'cookie-12', 'inverse-surface', 116],
          ['html', 112, 116, 142, 'cookie-4', 'tertiary', 66],
          ['vue', 494, 112, 150, 'sunny', 'primary', 62],
          ['svelte', 106, 334, 150, 'clover-4', 'surface', 64],
          ['tags', 496, 334, 142, 'pentagon', 'secondary-container', 62],
        ] as const
      )
        .map(([id, x, y, size, name, tone, glyph]) => at(x, y, shape(name, size, tone, logo(STACKS.find((stack) => stack.id === id)!.logo, glyph))))
        .join(''),
  },

  'desarrollar/web-components': {
    seed: '#e8552d',
    variant: 'fidelity',
    tone: 'secondary-container',
    art: () =>
      at(92, 200, big('&lt;', 300, { wght: 500 })) + at(508, 200, big('&gt;', 300, { wght: 500 })) + at(300, 220, sw('', true, { bare: true }), { s: 4 }) + at(300, 372, tag('mn-switch', 'inverse-surface', 21)),
  },

  'desarrollar/enhancers': {
    seed: '#e3b505',
    tone: 'primary-container',
    art: () =>
      at(
        300,
        154,
        paper(
          col([tabs([tr('Fotos', 'Photos'), tr('Álbumes', 'Albums'), tr('Sitios', 'Places')], 1), row([pic('coastalSunset', { w: 126, h: 104, r: 20 }), pic('alpineCamp', { w: 126, h: 104, r: 20 }), pic('forestTrail', { w: 126, h: 104, r: 20 })], 10)], 18),
          'inline-size: 430px; padding: 8px 16px 18px; border-radius: 36px',
        ),
      ) +
      at(300, 352, row([key(icon(G.arrowBack, 40)), key(icon(G.arrowForward, 40), 'inverse-surface'), key('Esc', 'surface', 116)], 14)),
  },

  'desarrollar/estilos-css': {
    seed: '#b832d6',
    tone: 'primary-container',
    art: () =>
      (
        [
          ['css-base', 'base.css', 110, 'inverse-surface', 560],
          ['css-button', 'button.css', 198, 'primary', 0],
          ['css-field', 'field.css', 286, 'primary', 0],
          ['css-overlays', 'overlays.css', 374, 'tertiary', 0],
        ] as const
      )
        .map(([id, name, y, tone], i) => {
          const weight = SIZES.css.find((sheet) => sheet.id === id)!.brotli;
          const width = 250 + weight * 30;
          return `<span class="guide-strip" style="left: ${i * 20}px; top: ${y - 76}px; inline-size: ${Math.round(width)}px; ${on(tone)}"><code>${name}</code><b>${decimal(weight, tr('es', 'en') === 'en')} KB</b></span>`;
        })
        .join(''),
  },

  'desarrollar/tailwind': {
    seed: '#06a9c9',
    tone: 'primary-container',
    art: () =>
      at(
        300,
        222,
        paper(
          col([pic('artisanBread', { h: 138, r: 24 }), big(tr('Pan de hoy', 'Fresh bread'), 28, { wght: 600 }), row([tx('title-medium', '4,50 €'), '<span style="flex: 1"></span>', btn(tr('Pedir', 'Order'), { s: 's' })], 8)], 14),
          'inline-size: 280px; padding: 16px 16px 20px; border-radius: 40px',
        ),
      ) +
      at(118, 84, tag('rounded-mn-xl', 'inverse-surface', 18), { r: -6 }) +
      at(486, 140, tag('text-title-large', 'tertiary', 18), { r: 5 }) +
      at(112, 292, tag('bg-surface', 'primary', 18), { r: 4 }) +
      at(492, 352, tag('p-4 gap-3', 'inverse-surface', 18), { r: -4 }),
  },

  'desarrollar/formularios': {
    seed: '#5b9a3c',
    tone: 'primary-container',
    art: () =>
      at(
        256,
        228,
        paper(
          col(
            [
              field(tr('Nombre', 'Name'), { value: 'Nora Silva' }),
              field(tr('Correo', 'Email'), { value: 'nora@', error: tr('Falta lo que va detrás de la @', 'What goes after the @ is missing') }),
              btn(tr('Crear cuenta', 'Create account'), { s: 'm', w: '100%' }),
            ],
            20,
          ),
          'inline-size: 360px; padding: 32px 30px; border-radius: 40px',
        ),
        { r: -3 },
      ) +
      at(504, 124, shape('cookie-7', 158, 'tertiary', icon(G.check, 76)), { r: 8 }) +
      at(500, 318, shape('pill', 112, 'primary'), { r: 20 }),
  },

  'desarrollar/eventos-overlays': {
    seed: '#8456ec',
    tone: 'secondary-container',
    art: () =>
      at(226, 190, paper(col([pic('concertStage', { h: 190, r: 28 }), words(70, 44)], 20), 'inline-size: 340px; padding: 18px 18px 40px; border-radius: 44px'), { r: -5 }) +
      at(
        336,
        234,
        paper(col([tx('headline-small', tr('¿Compartir?', 'Share it?')), mute('body-large', tr('Elige quién puede verlo.', 'Choose who can see it.')), row([btn(tr('Invitados', 'Guests'), { v: 'tonal', end: G.chevronDown })], 8)], 14), 'inline-size: 320px; padding: 28px 28px 74px; border-radius: 40px', 'tertiary-container'),
      ) +
      at(462, 318, menu([{ t: tr('Solo invitados', 'Only guests'), i: G.group }, { t: tr('Con el enlace', 'With the link'), i: G.link }, { t: tr('Solo yo', 'Just me'), i: G.lock }], { w: 214 })) +
      at(186, 396, snack(tr('Enlace copiado', 'Link copied'), { action: tr('Deshacer', 'Undo') }), { w: 306 }),
  },

  'desarrollar/layout-observadores': {
    seed: '#ef6a00',
    variant: 'expressive',
    tone: 'secondary-container',
    art: () =>
      at(144, 348, shape('square', 148, 'primary')) +
      at(300, 348, shape('arch', 148, 'inverse-surface')) +
      at(456, 348, shape('square', 148, 'tertiary')) +
      at(222, 208, `<span style="display: block; inline-size: 304px; block-size: 92px; border-radius: 30px; ${on('tertiary-container')}"></span>`) +
      at(456, 218, shape('circle', 104, 'primary-container')) +
      at(154, 98, shape('triangle', 122, 'tertiary')) +
      at(290, 104, shape('semicircle', 132, 'primary')) +
      at(222, 208, row([1, 2, 3, 4, 5].map((n) => icon(n < 5 ? G.star : G.star, 42).replace('<svg', `<svg style="opacity: ${n < 5 ? 1 : 0.28}"`)), 4)),
  },

  'desarrollar/accesibilidad': {
    seed: '#00796b',
    tone: 'primary-container',
    art: () =>
      at(330, 158, `<span class="guide-focus">${btn(tr('Guardar', 'Save'), { s: 'xl', i: G.check })}</span>`) +
      at(130, 326, key('Tab', 'inverse-surface', 148), { r: -6 }) +
      at(
        404,
        336,
        `<span class="guide-say" style="${on('tertiary-container')}">${icon(G.volumeUp, 30)}<span>${tr('«Guardar, botón»', '“Save, button”')}</span></span>`,
        { r: 3 },
      ),
  },

  'desarrollar/ssr-seguridad': {
    seed: '#36529e',
    tone: 'primary',
    bold: true,
    art: () =>
      at(
        268,
        226,
        paper(
          col([row([shape('circle', 14, 'primary'), shape('circle', 14, 'secondary-container'), shape('circle', 14, 'tertiary')], 8), pic('modernPavilion', { h: 168, r: 24 }), row([col([words(100, 66)], 0, 'flex: 1'), btn(tr('Ver', 'View'), { s: 's' })], 18)], 18),
          'inline-size: 400px; padding: 24px 24px 28px; border-radius: 40px',
        ),
        { r: -3 },
      ) +
      at(474, 306, shape('pentagon', 212, 'tertiary-container', icon(G.shield, 104)), { r: 6 }),
  },

  'desarrollar/rendimiento': {
    seed: '#d61f4f',
    tone: 'inverse-surface',
    bold: true,
    art: () => {
      const weight = decimal(SIZES.css.find((sheet) => sheet.id === 'css')!.brotli, true);
      const arc = (part: number, color: string) =>
        `<circle cx="210" cy="210" r="178" fill="none" stroke="var(--mn-color-${color})" stroke-width="38" stroke-linecap="round" pathLength="100" stroke-dasharray="${part} 100" transform="rotate(144 210 210)"/>`;
      return (
        at(300, 250, `<svg viewBox="0 0 420 420" width="420" height="420" aria-hidden="true">${arc(70, 'secondary')}${arc(28, 'inverse-primary')}</svg>`) +
        at(300, 240, big(weight, 190, { wght: 800, wdth: 92, style: 'letter-spacing: -0.04em' })) +
        at(300, 366, `<span style="font: 500 30px/1 var(--mn-font-brand)">KB</span>`)
      );
    },
  },

  'desarrollar/prefijo': {
    seed: '#c2266b',
    tone: 'primary-container',
    art: () =>
      (
        [
          ['mn', 72, 0.34],
          ['acme', 220, 1],
          ['nova', 368, 0.34],
        ] as const
      )
        .map(([name, y, o]) =>
          at(
            300,
            y,
            o === 1
              ? `<span class="guide-prefix" data-on style="${on('primary')}">${big(`${name}<span>-button</span>`, 68, { wght: 650 })}</span>`
              : `<span class="guide-prefix" style="opacity: ${o}">${big(`${name}<span>-button</span>`, 68, { wght: 650 })}</span>`,
          ),
        )
        .join(''),
  },

  'desarrollar/api': {
    seed: '#4f7f1f',
    tone: 'secondary-container',
    art: () =>
      at(300, 86, `<span class="guide-search" style="${on('surface')}">${icon(G.search, 34)}<span>enhance</span><i></i></span>`) +
      at(
        300,
        284,
        paper(
          ['enhanceTabs()', 'enhanceSlider()', 'enhanceMenu()', 'enhanceCarousel()']
            .map((name, i) => `<span class="guide-name"${i === 1 ? ` style="${on('primary')}"` : ''}><b>ƒ</b><code><mark>enhance</mark>${name.slice(7)}</code></span>`)
            .join(''),
          'inline-size: 470px; display: grid; gap: 4px; padding: 14px; border-radius: 40px',
        ),
      ),
  },

  'desarrollar/mcp': {
    seed: '#6a3df0',
    tone: 'primary-container',
    art: () =>
      at(
        268,
        134,
        paper(mono('<span>&lt;</span>button <em>class</em>=<b>"mn-<i></i></b>', 24), 'inline-size: 452px; padding: 40px 38px 60px; border-radius: 40px', 'inverse-surface'),
        { r: -2 },
      ) +
      at(
        316,
        294,
        paper(
          [
            ['mn-button', tr('Botón', 'Button')],
            ['mn-card', tr('Tarjeta', 'Card')],
            ['mn-chip', 'Chip'],
          ]
            .map(([name, what], i) => `<span class="guide-name"${i === 0 ? ` style="${on('secondary-container')}"` : ''}><code>${name}</code><small>${what}</small></span>`)
            .join(''),
          'inline-size: 344px; display: grid; gap: 4px; padding: 12px; border-radius: 32px',
        ),
      ) +
      at(512, 108, shape('very-sunny', 176, 'tertiary', icon(G.sparkles, 72)), { r: 10 }),
  },

  'desarrollar/demos': {
    seed: '#e5484d',
    tone: 'primary-container',
    art: () =>
      at(
        112,
        254,
        paper(
          col(
            [
              big(tr('Correo', 'Mail'), 26, { wght: 600 }),
              ...(['portraitStudio1', 'pineLake', 'portraitStudio2', 'ceramicMug'] as const).map((key, i) => row([pic(key, { w: 42, h: 42, r: '50%' }), col([words(i % 2 ? 90 : 70, 50)], 0, 'flex: 1')], 12)),
            ],
            18,
          ),
          'inline-size: 218px; padding: 26px 20px; border-radius: 36px',
        ),
        { r: -7 },
      ) +
      at(
        488,
        254,
        paper(
          col(
            [
              big(tr('Ajustes', 'Settings'), 26, { wght: 600 }),
              ...[true, false, true].map((isOn) => row([col([words(86)], 0, 'flex: 1'), sw('', isOn, { bare: true })], 12)),
              slider(tr('Texto', 'Text'), 40, { s: 'xs' }),
            ],
            18,
          ),
          'inline-size: 218px; padding: 26px 20px; border-radius: 36px',
        ),
        { r: 7 },
      ) +
      at(
        300,
        226,
        paper(
          col(
            [
              pic('vinylTurntable', { h: 184, r: 28 }),
              big(tr('Nocturna', 'Nocturne'), 30, { wght: 600, style: 'text-align: center' }),
              bar(0.42, tr('Canción', 'Song'), { wavy: true, thick: true }),
              row([ib(tr('Anterior', 'Previous'), G.skipPrevious, { v: 'tonal', w: 'narrow', s: 'm' }), btn('', { i: G.pause, s: 'm', style: 'flex: 1' }), ib(tr('Siguiente', 'Next'), G.skipNext, { v: 'tonal', w: 'narrow', s: 'm' })], 6),
            ],
            18,
          ),
          'inline-size: 236px; padding: 16px 16px 22px; border-radius: 40px',
          'inverse-surface',
        ),
      ),
  },

  'desarrollar/galeria-estados': {
    seed: '#1f9d6b',
    tone: 'primary-container',
    art: () => {
      const save = tr('Guardar', 'Save');
      return (
        [
          [156, 92, btn(save, { s: 'l' })],
          [444, 92, `<span class="guide-focus">${btn(save, { s: 'l' })}</span>`],
          [156, 220, btn(save, { s: 'l', on: true })],
          [444, 220, btn(save, { s: 'l', v: 'tonal' })],
          [156, 348, btn(save, { s: 'l', a: 'disabled' })],
          [444, 348, btn(save, { s: 'l', a: 'aria-busy="true"' }).replace(`>${save}<`, `>${save}<`)],
        ] as const
      )
        .map(([x, y, html]) => at(x, y, `<span class="guide-cell">${html}</span>`))
        .join('');
    },
  },

  'desarrollar/herramientas': {
    seed: '#8a6d3b',
    tone: 'primary-container',
    art: () =>
      at(
        262,
        216,
        `<span class="guide-lens" style="${on('surface')}">${btn(tr('Guardar', 'Save'), { s: 'xl' })}<i data-side="top">136</i><i data-side="start">52</i></span>`,
      ) +
      at(470, 380, `<span style="display: block; inline-size: 168px; block-size: 44px; border-radius: 22px; ${on('inverse-surface')}"></span>`, { r: 42 }) +
      at(530, 88, shape('cookie-9', 112, 'primary', icon(G.zoomIn, 52))),
  },

  /* Only for the links that lead to it: the tool takes the whole window and has no cover */
  'desarrollar/workbench': {
    seed: '#5b6ee1',
    tone: 'primary-container',
    art: () =>
      at(300, 138, paper(btn(tr('Guardar', 'Save'), { s: 'xl' }), 'display: grid; place-items: center; inline-size: 440px; block-size: 200px; border-radius: 40px')) +
      at(
        300,
        330,
        paper(
          col([seg(tr('Tamaño', 'Size'), ['S', 'M', 'L', 'XL'], 3, { s: 's', w: '100%' }), slider(tr('Densidad', 'Density'), 62, { s: 's' })], 20),
          'inline-size: 440px; padding: 26px 30px; border-radius: 40px',
        ),
      ) +
      at(510, 232, shape('cookie-9', 104, 'tertiary', icon(G.tune, 44))),
  },
};

export const hasScene = (route: string): boolean => route in SCENES;

/** The letters that the words in `big()` need: only those come, and not the whole typeface. */
const LETTERS = '0123456789.,·@#%+/MITKBAa<>-abcdefghijklmnopqrstuvwxyzCFNPSÁ ';
export const GUIDE_FONT = `https://fonts.googleapis.com/css2?family=Google+Sans+Flex:wdth,wght,ROND@25..151,100..900,0..100&amp;text=${encodeURIComponent(LETTERS)}&amp;display=swap`;

/** The picture of a page. Nothing in it can be used: it only shows what the page is about. */
export function sceneOf(route: string): Html {
  const scene = SCENES[route];
  if (!scene) return '';
  const { seed, variant, tone, bold, art } = scene;
  return `<div class="guide-scene" style="${seed ? `${paletteOf(seed, variant)}; ` : ''}${bold ? 'color-scheme: light; ' : ''}${on(tone)}" aria-hidden="true" inert data-doc-visual><div class="guide-scene-art">${art()}</div></div>`;
}

