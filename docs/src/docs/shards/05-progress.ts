/** Component docs: progress and loading indicators. */

import { type ChipSetDetail, enhancePullToRefresh, M3E_SHAPES } from '../../../../packages/core/src/index.ts';
import type { MoniLoadingIndicatorElement, MoniProgressElement, MoniSliderElement } from '../../../../packages/elements/src/index.ts';
import { icon, ICONS } from '../../icons.ts';
import { mediaImg } from '../media.ts';
import { appCard, appScreen, glyphRow, iconBtn, marked, markedRow, mediaRow, optionGroup, px, slot, svgAnchorDot, svgCallout } from '../scene.ts';
import type { ComponentDocDef } from '../types.ts';

interface Look {
  aria: string;
  value?: number;
  buffered?: number;
  thick?: boolean;
  label?: boolean;
  /** Keeps moving: it has no value. */
  endless?: boolean;
}

/** An indicator as a page writes it: the class says which one it is, and an attribute how much is done. */
const indicator =
  (name: string) =>
  ({ aria, value = 60, buffered, thick, label, endless }: Look): string =>
    `<div class="mn-${name}" ${[
      endless ? '' : `data-mn-value="${value}"`,
      buffered === undefined ? '' : `data-mn-buffered="${buffered}"`,
      thick ? 'data-mn-thick' : '',
      label ? 'data-mn-show-value' : '',
      `aria-label="${aria}"`,
    ]
      .filter(Boolean)
      .join(' ')}></div>`;

const flatLine = indicator('progress');
const wavyLine = indicator('progress-wavy');
const flatRing = indicator('progress-circular');
const wavyRing = indicator('progress-circular-wavy');

/** A line and a ring that share the same trait, with a number. */
const pair = (n: number, line: string, ring: string, note = ''): string =>
  marked(
    n,
    slot(
      264,
      `<div class="mn-stack" style="gap: 22px; align-items: center; padding-block-end: 4px"><div style="inline-size: 100%; min-block-size: 16px; display: grid; align-items: center">${line}</div><div style="block-size: 56px; display: grid; place-items: center">${ring}</div></div>`,
    ),
    note,
  );

const albumPhotos = (height: number): string => `
  <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px">
    ${(['coastalSunset', 'pineLake', 'alpineCamp'] as const)
      .map((key) => `<span class="doc-mini-media" style="block-size: ${height}px; aspect-ratio: auto; border-radius: 12px">${mediaImg(key, '')}</span>`)
      .join('')}
  </div>`;

const loader = (aria: string, size: number, contained = false): string =>
  `<div class="mn-loading-indicator"${contained ? ' data-mn-contained' : ''} aria-label="${aria}" style="--mn-loading-indicator-size: ${size}px"></div>`;

/** A button that waits. Each of its pieces says when it shows: `idle`, `busy` or `done`. */
const waitButton = (variant: string, attrs: string, pieces: readonly (readonly [when: string, piece: string])[]): string => `
  <div data-doc-state="idle" style="display: grid">
    <button type="button" class="mn-button" data-mn-variant="${variant}" ${attrs}>${pieces.map(([when, piece]) => piece.replace(/^<\w+/, (tag) => `${tag} data-doc-when="${when}"`)).join('')}</button>
  </div>`;

/** A wave from one point to another, for the drawing of the parts. */
const wave = (from: number, to: number, y: number, height: number, length: number): string =>
  Array.from({ length: Math.floor((to - from) / 4) + 1 }, (_, i) => `${i ? 'L' : 'M'}${from + i * 4} ${(y - Math.sin((i * 8 * Math.PI) / length) * height).toFixed(1)}`).join('');

const leader = (x: number, from: number, to: number): string => `<line x1="${x}" y1="${from}" x2="${x}" y2="${to}" stroke="var(--mn-color-on-surface)" stroke-width="1.2"/>`;

export const SHARD_05_COMPONENTS: readonly ComponentDocDef[] = [
  {
    slug: 'progress-indicators',
    title: 'Progreso y carga',
    category: 'Comunicación',
    icon: ICONS.progress,
    summary: 'Líneas y anillos que se llenan, y una forma que cambia mientras se espera.',
    keywords: [
      'progress',
      'progreso',
      'loading',
      'loading-indicator',
      'carga',
      'cargando',
      'espera',
      'spinner',
      'linear',
      'línea',
      'barra',
      'circular',
      'anillo',
      'wavy',
      'onda',
      'thick',
      'buffer',
      'precarga',
      'indeterminate',
      'indeterminado',
      'show-value',
      'porcentaje',
      'enhanceProgress',
      'enhanceLoadingIndicator',
    ],
    elements: ['mn-progress', 'mn-loading-indicator'],
    cssModule: 'progress.min.css',
    cardPreview: `
      <div class="mn-stack mn-gap-4 mn-items-center mn-justify-center" style="inline-size: 100%; max-inline-size: 232px; align-items: center">
        <mn-progress value="65" wavy show-value aria-hidden="true"></mn-progress>
        <div class="mn-row mn-gap-5 mn-justify-center" style="align-items: center">
          <mn-progress variant="circular" value="65" wavy show-value aria-hidden="true"></mn-progress>
          <mn-loading-indicator contained size="52px" aria-hidden="true"></mn-loading-indicator>
        </div>
      </div>
    `,
    heroPreview: '',
    overview: {
      introLead: 'Un indicador de progreso muestra cuánto falta para terminar una tarea, o que algo sigue en marcha.',
      introFigure: {
        preview: `
          <div class="doc-mini-app" data-doc-state="busy" style="max-inline-size: 308px; border-radius: 20px; text-align: start">
            <div style="block-size: 88px; overflow: hidden">${mediaImg('oceanWaves', '')}</div>
            <div class="mn-stack" style="gap: 14px; padding: 16px 20px 16px">
              <div class="mn-stack" style="gap: 2px">
                <span class="mn-title-medium mn-emphasized">Mapa sin conexión</span>
                <span class="mn-body-small mn-text-muted" data-doc-when="busy">Costa norte · 86 de 120 MB</span>
                <span class="mn-body-small mn-text-muted" data-doc-when="idle">Costa norte · en pausa</span>
              </div>
              <mn-progress value="72" show-value aria-label="Descarga del mapa"></mn-progress>
              <div class="mn-row" style="justify-content: flex-end">
                <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="s" data-doc-flip="busy idle"><span data-doc-when="busy">Pausar</span><span data-doc-when="idle">Reanudar</span></button>
              </div>
            </div>
          </div>
        `,
        caption: 'La línea dice cuánto falta, y la descarga se puede pausar en cualquier momento.',
      },
      highlights: [
        'Dos variantes: línea y anillo.',
        'Planos u ondulados, finos o gruesos.',
        'Con el avance exacto, o solo como señal de que algo sigue en marcha.',
        'Para esperas cortas, un indicador de carga que pasa por siete formas.',
      ],
      examples: [
        {
          id: 'cmp-prog-variant',
          title: 'Variantes',
          description: 'La línea recorre toda la tarjeta; el anillo cabe en una fila o en un botón.',
          preview: markedRow(
            [
              marked(
                1,
                slot(
                  300,
                  appCard(`${glyphRow(ICONS.map, 'Mapa sin conexión', '86 de 120 MB', '', { size: 44 })}<div style="block-size: 44px; display: grid; align-items: center">${flatLine({ aria: 'Descarga del mapa', value: 72 })}</div>`, { width: 300, padding: '18px' }),
                ),
              ),
              marked(
                2,
                slot(
                  300,
                  appCard(
                    `${mediaRow('vinylTurntable', 'Discos y madera', 'Episodio 12', flatRing({ aria: 'Descarga del episodio 12', value: 60 }))}${mediaRow('coffeePour', 'Café de barrio', 'Episodio 11', `<span style="inline-size: 40px; display: grid; place-items: center; color: var(--mn-color-primary)">${icon(ICONS.check, 24)}</span>`)}`,
                    { width: 300, padding: '18px' },
                  ),
                ),
              ),
            ],
            '28px 40px',
          ),
          legend: [
            { num: 1, label: 'Línea', detail: '· a lo ancho de la tarjeta' },
            { num: 2, label: 'Anillo', detail: '· cuando hay poco sitio' },
          ],
          code: `<!-- Línea -->
<div class="mn-progress" data-mn-value="72" aria-label="Descarga del mapa"></div>

<!-- Anillo -->
<div class="mn-progress-circular" data-mn-value="60" aria-label="Descarga del episodio 12"></div>`,
        },
        {
          id: 'cmp-prog-shape',
          title: 'Forma',
          description: 'Plana para no llamar la atención; ondulada para dar vida a una espera que se mira.',
          preview: markedRow(
            [
              pair(1, flatLine({ aria: 'Línea plana' }), flatRing({ aria: 'Anillo plano' })),
              pair(2, wavyLine({ aria: 'Línea ondulada' }), wavyRing({ aria: 'Anillo ondulado' })),
            ],
            '28px 72px',
          ),
          legend: [
            { num: 1, label: 'Plana', detail: '· sobria' },
            { num: 2, label: 'Ondulada', detail: '· más expresiva' },
          ],
          code: `<!-- Plana -->
<div class="mn-progress" data-mn-value="60"></div>
<div class="mn-progress-circular" data-mn-value="60"></div>

<!-- Ondulada -->
<div class="mn-progress-wavy" data-mn-value="60"></div>
<div class="mn-progress-circular-wavy" data-mn-value="60"></div>`,
        },
        {
          id: 'cmp-prog-thickness',
          title: 'Grosor',
          description: 'Dos grosores para todos, también para los planos.',
          preview: markedRow(
            [
              pair(1, wavyLine({ aria: 'Línea fina' }), wavyRing({ aria: 'Anillo fino' }), px(4)),
              pair(2, wavyLine({ aria: 'Línea gruesa', thick: true }), wavyRing({ aria: 'Anillo grueso', thick: true }), px(8)),
            ],
            '28px 72px',
          ),
          legend: [
            { num: 1, label: 'Fino', detail: '· el de partida' },
            { num: 2, label: 'Grueso', detail: '· cuando el avance es lo principal' },
          ],
          code: `<!-- Fino -->
<div class="mn-progress-wavy" data-mn-value="60"></div>
<div class="mn-progress-circular-wavy" data-mn-value="60"></div>

<!-- Grueso -->
<div class="mn-progress-wavy" data-mn-value="60" data-mn-thick></div>
<div class="mn-progress-circular-wavy" data-mn-value="60" data-mn-thick></div>`,
        },
        {
          id: 'cmp-prog-type',
          title: 'Tipos',
          description: 'Enseña el avance si lo conoces; si no, basta con que se mueva.',
          preview: markedRow(
            [
              pair(1, wavyLine({ aria: 'Línea con avance' }), wavyRing({ aria: 'Anillo con avance' })),
              pair(2, wavyLine({ aria: 'Línea sin avance conocido', endless: true }), wavyRing({ aria: 'Anillo sin avance conocido', endless: true })),
            ],
            '28px 72px',
          ),
          legend: [
            { num: 1, label: 'Determinado', detail: '· se sabe cuánto falta' },
            { num: 2, label: 'Indeterminado', detail: '· no se sabe, pero sigue en marcha' },
          ],
          code: `<!-- Determinado -->
<div class="mn-progress-wavy" data-mn-value="60"></div>
<div class="mn-progress-circular-wavy" data-mn-value="60"></div>

<!-- Indeterminado: sin valor -->
<div class="mn-progress-wavy"></div>
<div class="mn-progress-circular-wavy"></div>`,
        },
        {
          id: 'cmp-prog-percentage',
          title: 'Porcentaje',
          description: 'La cifra ayuda a decidir si esperar. En un vídeo, la franja clara es lo ya descargado.',
          backdrop: 'sheet',
          preview: markedRow(
            [
              marked(1, slot(232, wavyLine({ aria: 'Subida de fotos', value: 74, label: true }))),
              marked(2, wavyRing({ aria: 'Copia de seguridad', value: 74, thick: true, label: true })),
              marked(
                3,
                slot(
                  248,
                  `<div class="doc-mini-app" style="border-radius: 18px; background: var(--doc-demo-card)">
                    <div style="block-size: 128px; overflow: hidden">${mediaImg('coastalSunset', 'Atardecer en la costa')}</div>
                    <div class="mn-stack" style="gap: 8px; padding: 16px 16px 12px">${flatLine({ aria: 'Reproducción del vídeo', value: 38, buffered: 74 })}<div class="mn-row mn-justify-between mn-label-small mn-text-muted" style="font-variant-numeric: tabular-nums"><span>1:24</span><span>3:40</span></div></div>
                  </div>`,
                ),
              ),
            ],
            '28px 52px',
            'center',
          ),
          legend: [
            { num: 1, label: 'En la línea', detail: '· bajo su extremo final' },
            { num: 2, label: 'En el anillo', detail: '· en el centro' },
            { num: 3, label: 'Con precarga', detail: '· lo visto y lo ya descargado' },
          ],
          code: `<!-- Con la cifra -->
<div class="mn-progress-wavy" data-mn-value="74" data-mn-show-value></div>
<div class="mn-progress-circular-wavy" data-mn-value="74" data-mn-thick data-mn-show-value></div>

<!-- Con precarga: segundos vistos, descargados y totales -->
<div class="mn-progress" data-mn-value="84" data-mn-buffered="163" data-mn-max="220"></div>`,
        },
        {
          id: 'cmp-prog-interactive',
          title: 'Pruébalo',
          description: 'Mueve el avance y cambia los rasgos: la línea y el anillo van a la par.',
          preview: `
            <div style="inline-size: 100%; display: grid; justify-items: center">
              ${appCard(
                `<div class="mn-row mn-justify-between" style="align-items: center; gap: 16px; flex-wrap: nowrap">
                  <span class="mn-stack" style="gap: 2px"><span class="mn-title-medium mn-emphasized">Copia del álbum</span><span class="mn-body-medium mn-text-muted">Sábado en la bahía</span></span>
                  <div style="block-size: 64px; inline-size: 64px; display: grid; place-items: center; flex-shrink: 0">
                    <mn-progress id="cmp-prog-live-ring" variant="circular" value="62" wavy thick show-value aria-label="Avance en anillo"></mn-progress>
                  </div>
                </div>
                <div style="min-block-size: 44px"><mn-progress id="cmp-prog-live-line" value="62" wavy thick show-value aria-label="Avance en línea"></mn-progress></div>`,
                { width: 440, padding: '22px 24px 14px', gap: 18 },
              )}
            </div>
          `,
          controls: `
            <div class="mn-stack mn-gap-3" style="inline-size: 100%">
              <mn-slider id="cmp-prog-slider" value="62" label="Avance"></mn-slider>
              <div id="cmp-prog-traits" class="mn-chip-set" data-mn-multiple aria-label="Rasgos">
                <button type="button" class="mn-chip" data-mn-value="wavy" aria-pressed="true">Ondulado</button>
                <button type="button" class="mn-chip" data-mn-value="thick" aria-pressed="true">Grueso</button>
                <button type="button" class="mn-chip" data-mn-value="percent" aria-pressed="true">Porcentaje</button>
                <button type="button" class="mn-chip" data-mn-value="endless" aria-pressed="false">Sin avance conocido</button>
              </div>
            </div>
          `,
          code: `<mn-progress value="62" wavy thick show-value aria-label="Copia del álbum"></mn-progress>

<mn-progress
  variant="circular"
  value="62"
  wavy
  thick
  show-value
  aria-label="Copia del álbum"
></mn-progress>`,
        },
        {
          id: 'cmp-load-variants',
          title: 'Indicador de carga',
          description: 'Para esperas de menos de cinco segundos, cuando no hace falta saber cuánto queda.',
          preview: markedRow(
            [
              marked(
                1,
                slot(
                  268,
                  `<div class="doc-mini-app" style="block-size: 212px; border-radius: 22px; background: var(--doc-demo-card); align-items: center; justify-content: center; gap: 18px">${loader('Preparando el álbum', 76)}<span class="mn-body-medium mn-text-muted">Preparando el álbum</span></div>`,
                ),
              ),
              marked(
                2,
                slot(
                  268,
                  `<div class="doc-mini-app" style="block-size: 212px; border-radius: 22px"><div style="position: absolute; inset: 0">${mediaImg('coastalSunset', 'Atardecer en la costa')}</div><div style="position: relative; flex: 1; display: grid; place-items: center">${loader('Abriendo la foto', 72, true)}</div></div>`,
                ),
              ),
            ],
            '28px 40px',
          ),
          legend: [
            { num: 1, label: 'Sin contenedor', detail: '· sobre un fondo liso' },
            { num: 2, label: 'Con contenedor', detail: '· sobre fotos y listas' },
          ],
          controls: optionGroup('Movimiento', 'data-load-motion', [['full', 'Normal'], ['less', 'Reducido']]),
          code: `<!-- Sin contenedor -->
<div class="mn-loading-indicator" aria-label="Preparando el álbum"></div>

<!-- Con contenedor -->
<div class="mn-loading-indicator" data-mn-contained aria-label="Abriendo la foto"></div>`,
        },
        {
          id: 'cmp-load-shapes',
          title: 'Siete formas',
          description: 'El indicador de carga gira y pasa de una a otra mientras dura la espera. También se pueden usar sueltas.',
          preview: markedRow(
            (['soft-burst', 'cookie-9', 'pentagon', 'pill', 'sunny', 'cookie-4', 'oval'] as const).map((name, i) =>
              marked(i + 1, `<span class="mn-shape" data-mn-shape="${name}" style="--mn-shape-size: 64px; background-color: var(--mn-color-primary)" aria-hidden="true"></span>`),
            ),
            '24px 32px',
          ),
          legend: [
            { num: 1, label: 'Soft burst' },
            { num: 2, label: 'Cookie 9' },
            { num: 3, label: 'Pentagon' },
            { num: 4, label: 'Pill' },
            { num: 5, label: 'Sunny' },
            { num: 6, label: 'Cookie 4' },
            { num: 7, label: 'Oval' },
          ],
          code: `<!-- soft-burst, cookie-9, pentagon, pill, sunny, cookie-4 u oval -->
<span class="mn-shape" data-mn-shape="soft-burst"></span>`,
        },
        {
          id: 'cmp-load-patterns',
          title: 'En contexto',
          description: 'Actualiza los álbumes, descarga las fotos o guarda los cambios: cada espera se ve donde ocurre.',
          preview: markedRow(
            [
              marked(
                1,
                slot(
                  312,
                  `<div data-doc-state="idle">${appScreen(
                    `<div class="mn-row mn-justify-between" style="align-items: center; flex-wrap: nowrap">
                      <span class="mn-stack" style="gap: 1px"><span class="mn-title-medium mn-emphasized">Álbumes</span><span class="mn-body-small mn-text-muted" role="status"><span data-doc-when="idle">Actualizado ayer</span><span data-doc-when="busy">Buscando novedades…</span><span data-doc-when="done">Actualizado ahora</span></span></span>
                      ${iconBtn('Actualizar', ICONS.refresh, { variant: 'tonal', attrs: 'data-doc-run="2200"' })}
                    </div>
                    <div class="mn-stack" data-doc-dim style="gap: 12px">
                      <div data-doc-when="done">${mediaRow('forestTrail', 'Paseo por el bosque', 'Hoy · 8 fotos')}</div>
                      ${mediaRow('coastalSunset', 'Sábado en la bahía', 'Ayer · 3 fotos')}
                      ${mediaRow('alpineCamp', 'Acampada', 'Agosto · 24 fotos')}
                      ${mediaRow('artisanBread', 'Taller de pan', 'Julio · 11 fotos')}
                    </div>`,
                    {
                      width: 312,
                      height: 252,
                      gap: 14,
                      place: 'center',
                      floating: `<div data-doc-when="busy" style="margin-block-end: 72px; border-radius: 50%; box-shadow: var(--mn-elevation-2)">${loader('Buscando novedades', 48, true)}</div>`,
                    },
                  )}</div>`,
                ),
              ),
              marked(
                2,
                slot(
                  312,
                  appCard(
                    `${mediaRow('coastalSunset', 'Sábado en la bahía', '3 fotos · solo tú')}
                    <p class="mn-body-medium mn-text-muted mn-m-0">Elena, Mateo y las rocas de siempre. Faltan las fotos de la cena.</p>
                    <div class="mn-stack" style="gap: 8px; margin-block-start: auto">
                      ${waitButton('tonal', 'data-load-get', [
                        ['idle', icon(ICONS.download, 20)],
                        ['idle', '<span>Descargar las fotos</span>'],
                        ['busy', '<span class="mn-progress-circular" data-mn-value="0"></span>'],
                        ['busy', '<span>Descargando…</span>'],
                        ['done', icon(ICONS.check, 20)],
                        ['done', '<span>Descargadas</span>'],
                      ])}
                      ${waitButton('filled', 'data-doc-run="2200" data-doc-busy', [
                        ['idle', '<span>Guardar cambios</span>'],
                        ['busy', '<span>Guardando…</span>'],
                        ['done', icon(ICONS.check, 20)],
                        ['done', '<span>Cambios guardados</span>'],
                      ])}
                    </div>`,
                    { width: 312, height: 252, padding: '16px', gap: 14 },
                  ),
                ),
              ),
            ],
            '28px 40px',
          ),
          legend: [
            { num: 1, label: 'Lista', detail: '· flota sobre lo que se actualiza' },
            { num: 2, label: 'Botón', detail: '· ocupa el lugar del icono' },
          ],
          code: `<!-- Sobre la lista -->
<div class="mn-loading-indicator" data-mn-contained aria-label="Buscando novedades"></div>

<!-- En un botón, con avance -->
<button class="mn-button" data-mn-variant="tonal">
  <span class="mn-progress-circular" data-mn-value="40"></span>
  Descargando…
</button>

<!-- En un botón, sin avance conocido -->
<button class="mn-button" aria-busy="true">Guardando…</button>`,
        },
        {
          id: 'cmp-load-determinate',
          title: 'Indicador determinado',
          description: 'Con un valor, la forma pasa de círculo a estrella girando 180°. Mueve el control para probarlo.',
          preview: markedRow(
            [
              marked(1, `<mn-loading-indicator id="cmp-load-det-plain" value="65" max="100" size="64px" label="Preparando álbum"></mn-loading-indicator>`),
              marked(2, `<mn-loading-indicator id="cmp-load-det-contained" value="65" max="100" contained size="64px" label="Preparando álbum"></mn-loading-indicator>`),
            ],
            '24px 48px',
          ),
          controls: `<mn-slider id="cmp-load-det-slider" value="65" min="0" max="100" aria-label="Progreso del indicador"></mn-slider>`,
          legend: [
            { num: 1, label: 'Sin contenedor' },
            { num: 2, label: 'Con contenedor' },
          ],
          code: `<mn-loading-indicator value="65" label="Preparando álbum"></mn-loading-indicator>

<div class="mn-loading-indicator" data-mn-contained data-mn-value="65" aria-label="Preparando álbum"></div>`,
        },
        {
          id: 'cmp-load-ptr',
          title: 'Tirar para actualizar',
          description: 'Arrastra la lista hacia abajo para desplegar el indicador y refrescar los álbumes.',
          preview: appScreen(
            `<div class="mn-row mn-justify-between" style="align-items: baseline"><span class="mn-title-medium mn-emphasized">Álbumes</span><span class="mn-label-medium mn-text-muted" id="cmp-ptr-status" aria-live="polite">Al día</span></div>
            <div class="mn-pull-to-refresh" id="cmp-ptr-demo" data-mn-manual style="flex: 1; min-block-size: 0; overflow-y: auto; padding-block-start: 4px; cursor: grab">
              <div class="mn-stack" style="gap: 12px">
                ${mediaRow('coastalSunset', 'Costa norte', 'Julio · 18 fotos')}
                ${mediaRow('alpineCamp', 'Acampada', 'Agosto · 24 fotos')}
                ${mediaRow('artisanBread', 'Taller de pan', 'Junio · 11 fotos')}
              </div>
            </div>`,
            { width: 320, height: 272, padding: '16px', gap: 12 },
          ),
          controls: `<button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" id="cmp-ptr-btn">Actualizar</button>`,
          code: `<div class="mn-pull-to-refresh" id="albums">
  <div class="mn-list" data-mn-variant="segmented">...</div>
</div>

<script type="module">
  import { enhancePullToRefresh } from '@moni-labs/ui';

  const pull = enhancePullToRefresh(document.querySelector('#albums'), {
    onRefresh: async () => {
      await loadAlbums();
      pull.setRefreshing(false);
    },
  });
</script>`,
        },
      ],
      guidelines: [
        {
          kind: 'do',
          title: 'Uno para todos',
          caption: 'Si suben tres fotos a la vez, basta un indicador para el conjunto.',
          preview: appCard(
            `<div class="mn-row mn-justify-between" style="align-items: baseline"><span class="mn-title-medium mn-emphasized">Subiendo 3 fotos</span><span class="mn-body-small mn-text-muted">64%</span></div>${albumPhotos(60)}${wavyLine({ aria: 'Subida de las tres fotos', value: 64 })}`,
            { width: 296, padding: '18px', gap: 14 },
          ),
        },
        {
          kind: 'dont',
          title: 'Uno para cada cosa',
          caption: 'Tres líneas en marcha distraen y no dicen cuánto falta en total.',
          preview: appCard(
            (
              [
                ['coastalSunset', 'Atardecer'],
                ['pineLake', 'Lago'],
                ['alpineCamp', 'Acampada'],
              ] as const
            )
              .map(
                ([key, name]) =>
                  `<div class="mn-row" style="gap: 12px; flex-wrap: nowrap; align-items: center"><span class="doc-mini-media" style="inline-size: 44px; block-size: 44px; aspect-ratio: 1; border-radius: 12px; flex-shrink: 0">${mediaImg(key, '')}</span><span class="mn-stack" style="gap: 8px; flex: 1"><span class="mn-label-large">${name}</span>${flatLine({ aria: name, endless: true })}</span></div>`,
              )
              .join(''),
            { width: 296, padding: '18px', gap: 14 },
          ),
        },
        {
          kind: 'do',
          title: 'Según lo que dure',
          caption: 'Hasta cinco segundos, el indicador de carga. Más tiempo, uno de progreso.',
          preview: appCard(
            `<div class="mn-row mn-justify-between" style="align-items: center; min-block-size: 40px"><span class="mn-title-small">Al instante</span><span class="mn-body-small mn-text-muted">sin indicador</span></div>
            <div class="mn-row mn-justify-between" style="align-items: center; min-block-size: 40px"><span class="mn-title-small">Hasta 5 segundos</span><span style="margin-inline-end: 20px">${loader('Espera corta', 40)}</span></div>
            <div class="mn-row mn-justify-between" style="align-items: center; min-block-size: 40px; gap: 16px; flex-wrap: nowrap"><span class="mn-title-small">Más tiempo</span><div style="inline-size: 112px">${wavyLine({ aria: 'Espera larga', value: 62 })}</div></div>`,
            { width: 296, padding: '16px 20px', gap: 10 },
          ),
        },
        {
          kind: 'dont',
          title: 'Cambiar a mitad de camino',
          caption: 'No pases del indicador de carga a una línea: empieza directamente con ella.',
          preview: appCard(
            `<div class="mn-row" style="align-items: center; justify-content: center; gap: 18px; flex-wrap: nowrap; padding-block: 18px">${loader('La espera', 48, true)}<span class="mn-text-muted" aria-hidden="true">${icon(ICONS.arrowForward, 24)}</span><div style="flex: 1">${flatLine({ aria: 'La misma espera', value: 62 })}</div></div>`,
            { width: 296, padding: '16px 24px' },
          ),
        },
        {
          kind: 'do',
          title: 'Cada uno en su sitio',
          caption: 'La línea, en el borde de la tarjeta; el anillo, en el centro de lo que se carga.',
          preview: `
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; inline-size: 320px; max-inline-size: 100%">
              <div class="doc-mini-app" style="border-radius: 18px; background: var(--doc-demo-card)">
                <div style="block-size: 88px; overflow: hidden">${mediaImg('vinylTurntable', '')}</div>
                <div style="padding: 6px 10px 0">${flatLine({ aria: 'Descarga del episodio', value: 58 })}</div>
                <span class="mn-title-small" style="padding: 12px 14px 14px">Episodio 12</span>
              </div>
              <div class="doc-mini-app" style="border-radius: 18px; background: var(--doc-demo-card); align-items: center; justify-content: center; gap: 14px">
                ${wavyRing({ aria: 'Abriendo el mapa', endless: true })}
                <span class="mn-body-small mn-text-muted">Abriendo el mapa</span>
              </div>
            </div>
          `,
        },
        {
          kind: 'do',
          title: 'Que se pueda seguir',
          caption: 'Una espera larga no bloquea la página: va en un borde y se puede cancelar.',
          preview: appScreen(`<span class="mn-title-medium mn-emphasized">Álbumes</span>${mediaRow('alpineCamp', 'Acampada', 'Agosto · 24 fotos')}${mediaRow('artisanBread', 'Taller de pan', 'Julio · 11 fotos')}`, {
            width: 296,
            gap: 14,
            dock: `<div class="mn-stack" style="gap: 10px; padding: 8px 10px 18px 18px; background: var(--mn-color-surface-container)"><div class="mn-row mn-justify-between" style="align-items: center; flex-wrap: nowrap"><span class="mn-label-large">Subiendo 24 fotos</span><span class="mn-button mn-icon-button" data-mn-variant="standard" data-mn-size="xs" aria-hidden="true">${icon(ICONS.close, 20)}</span></div><div style="padding-inline-end: 8px">${wavyLine({ aria: 'Subida de 24 fotos', value: 38 })}</div></div>`,
          }),
        },
      ],
    },
    develop: {
      intro: 'La clase dice cuál es, y `data-mn-value` cuánto lleva. Sin valor, la espera no tiene final conocido.',
      usageTabs: [
        {
          label: 'Web Component',
          lang: 'HTML',
          code: `<mn-progress value="40" aria-label="Copia del álbum"></mn-progress>

<!-- En anillo, ondulado y con el porcentaje -->
<mn-progress
  variant="circular"
  value="40"
  wavy
  show-value
  aria-label="Copia del álbum"
></mn-progress>

<!-- No se sabe cuánto falta -->
<mn-progress aria-label="Buscando fotos"></mn-progress>

<!-- Para esperas cortas -->
<mn-loading-indicator label="Abriendo la foto"></mn-loading-indicator>`,
        },
        {
          label: 'HTML',
          lang: 'HTML',
          code: `<!-- mn-progress, -wavy, -circular o -circular-wavy -->
<div class="mn-progress" data-mn-value="40" aria-label="Copia del álbum"></div>

<!-- No se sabe cuánto falta -->
<div class="mn-progress" aria-label="Buscando fotos"></div>

<!-- Para esperas cortas -->
<div class="mn-loading-indicator" aria-label="Abriendo la foto"></div>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>`,
        },
        {
          label: 'JavaScript',
          lang: 'TS',
          code: `import { enhanceProgress } from '@moni-labs/ui';

// Vale para las cuatro clases
const bar = document.querySelector<HTMLElement>('.mn-progress')!;
const stop = enhanceProgress(bar);

bar.dataset.mnValue = '80'; // cuánto lleva
delete bar.dataset.mnValue; // ya no se sabe

stop(); // al quitarla de la página`,
        },
      ],
      examples: [
        {
          title: 'Seguir una subida',
          description: 'Empieza sin valor y dáselo en cuanto lo sepas. El porcentaje y lo que oye un lector de pantalla van detrás.',
          lang: 'TS',
          code: `const bar = document.querySelector('mn-progress')!;
const request = new XMLHttpRequest();

request.upload.addEventListener('progress', ({ loaded, total }) => {
  bar.max = total;
  bar.value = loaded;
});
request.open('POST', '/photos');
request.send(photo);`,
        },
        {
          title: 'Otra escala',
          description: 'El valor va de 0 a 100. Con otro máximo puedes contar archivos, segundos o megas.',
          lang: 'HTML',
          code: `<div class="mn-progress" data-mn-value="3" data-mn-max="12" aria-label="Fotos"></div>

<mn-progress value="3" max="12" aria-label="Fotos"></mn-progress>`,
        },
        {
          title: 'Solo si tarda',
          description: 'Por debajo de 200ms no hace falta: un parpadeo distrae más que ayuda.',
          lang: 'TS',
          code: `async function refresh(list: HTMLElement, loading: HTMLElement) {
  const wait = setTimeout(() => (loading.hidden = false), 200);
  list.setAttribute('aria-busy', 'true');

  await loadAlbums();

  clearTimeout(wait);
  loading.hidden = true;
  list.removeAttribute('aria-busy');
}`,
        },
        {
          title: 'En un botón',
          description: 'Ocupa el lugar del icono, con el color del texto. Si no conoces el avance, basta con `aria-busy`.',
          lang: 'HTML',
          code: `<button class="mn-button">
  <mn-progress variant="circular" value="40"></mn-progress>
  Descargando…
</button>

<button class="mn-button" aria-busy="true">Guardando…</button>`,
        },
        {
          title: 'Algo dentro del anillo',
          description: 'Lo que pongas dentro queda en el centro.',
          lang: 'HTML',
          code: `<div class="mn-progress-circular" data-mn-value="60" aria-label="Descarga del episodio">
  <svg>...</svg>
</div>`,
        },
        {
          title: 'Otro tamaño y otro color',
          description: 'El anillo y el indicador de carga miden de 24 a 240px, y todo lo que dibujan crece con ellos.',
          lang: 'CSS',
          code: `.backup {
  --mn-progress-size: 120px;
  --mn-color-primary: var(--mn-color-tertiary);
  --mn-color-secondary-container: var(--mn-color-tertiary-container);
}
.opening {
  --mn-loading-indicator-size: 96px;
}`,
        },
        {
          title: 'Sin JavaScript',
          description: 'Escritos enteros ya salen dibujados del servidor: los planos con su avance, y el de carga en marcha.',
          lang: 'HTML',
          code: `<!-- La línea -->
<div class="mn-progress" role="progressbar" aria-valuenow="72" aria-label="Descarga del mapa"
     style="--mn-progress-value: 0.72">
  <div class="mn-progress-active"></div>
  <div class="mn-progress-track"></div>
</div>

<!-- El anillo -->
<div class="mn-progress-circular" role="progressbar" aria-valuenow="72" aria-label="Descarga del mapa"
     style="--mn-progress-value: 0.72">
  <svg class="mn-progress-ring" aria-hidden="true"><circle /><circle /></svg>
</div>

<!-- El indicador de carga -->
<div class="mn-loading-indicator" role="progressbar" aria-label="Abriendo la foto">
  <span class="mn-loading-indicator-shape"></span>
</div>`,
        },
        {
          title: 'En React',
          description: 'Mientras `uploaded` no llega, la línea se mueve sin valor.',
          lang: 'TSX',
          code: `import { LoadingIndicator, Progress } from '@moni-labs/ui-react';

interface Props {
  photos?: File[];
  uploaded?: number;
}

export function Upload({ photos, uploaded }: Props) {
  if (!photos) return <LoadingIndicator label="Abriendo el álbum" />;
  return (
    <Progress
      value={uploaded}
      max={photos.length}
      wavy
      showValue
      aria-label="Fotos subidas"
    />
  );
}`,
        },
        {
          title: 'En Vue',
          description: 'Igual: sin valor, se mueve hasta que llega el primero.',
          lang: 'VUE',
          code: `<script setup lang="ts">
import { LoadingIndicator, Progress } from '@moni-labs/ui-vue';

defineProps<{ photos?: File[]; uploaded?: number }>();
</script>

<template>
  <LoadingIndicator v-if="!photos" label="Abriendo el álbum" />
  <Progress
    v-else
    :value="uploaded"
    :max="photos.length"
    wavy
    show-value
    aria-label="Fotos subidas"
  />
</template>`,
        },
        {
          title: 'Tirar para actualizar',
          description: 'Con `enhancePullToRefresh()`, el gesto despliega el indicador contenido y avisa en `onRefresh`. Llama a `setRefreshing(false)` al terminar.',
          lang: 'TS',
          code: `import { enhancePullToRefresh } from '@moni-labs/ui';

const feed = document.querySelector<HTMLElement>('#albums')!;
const pull = enhancePullToRefresh(feed, {
  threshold: 80,
  onRefresh: async () => {
    await loadAlbums();
    pull.setRefreshing(false);
  },
});`,
        },
      ],
      attributes: [
        { name: '.mn-progress / .mn-progress-wavy', type: 'clase', description: 'La línea, plana u ondulada. Su nombre va en `aria-label`.' },
        { name: '.mn-progress-circular / .mn-progress-circular-wavy', type: 'clase', description: 'El anillo, plano u ondulado. Lo que pongas dentro queda en el centro.' },
        { name: 'data-mn-value', type: 'número', description: 'Cuánto lleva. Sin él, la espera no tiene final conocido.' },
        { name: 'data-mn-max', type: 'número', defaultVal: '100', description: 'El valor con el que está lleno.' },
        { name: 'data-mn-buffered', type: 'número', description: 'En `.mn-progress`. Lo que ya está listo más allá del valor, como la parte descargada de un vídeo.' },
        { name: 'data-mn-indeterminate', type: 'booleano', description: 'Se mueve sin parar, aunque tenga un valor.' },
        { name: 'data-mn-thick', type: 'booleano', description: '8px de grosor en vez de 4.' },
        { name: 'data-mn-show-value', type: 'booleano', description: 'Escribe el porcentaje, bajo la línea o dentro del anillo.' },
        { name: '--mn-progress-size', type: 'medida', defaultVal: '40px', description: 'Lo que mide el anillo, de 24 a 240px. En un botón, lo que su icono.' },
        { name: '--mn-progress-value', type: 'número', description: 'De 0 a 1. Dibuja los planos sin JavaScript.' },
        { name: '.mn-loading-indicator', type: 'clase', description: 'El indicador de carga. Sin `aria-label`, dice «Cargando».' },
        { name: 'data-mn-contained', type: 'booleano', description: 'En `.mn-loading-indicator`. Dentro de un círculo de color.' },
        { name: '--mn-loading-indicator-size', type: 'medida', defaultVal: '48px', description: 'Lo que mide el indicador de carga, de 24 a 240px. En un botón, lo que su icono.' },
        { name: '.mn-loading-indicator-shape', type: 'clase', description: 'La forma que cambia. Escríbela tú si la página no usa JavaScript.' },
        { name: '.mn-pull-to-refresh', type: 'clase', description: 'Contenedor que tira hacia abajo un indicador de carga para actualizar su contenido.' },
        { name: 'data-mn-refreshing', type: 'booleano', description: 'En `.mn-pull-to-refresh`. Mantiene el indicador visible mientras dura la actualización.' },
        { name: 'data-mn-threshold', type: 'número', defaultVal: '80', description: 'En `.mn-pull-to-refresh`. Distancia ajustada en píxeles antes de disparar la actualización.' },
        { name: 'data-mn-disabled', type: 'booleano', description: 'En `.mn-pull-to-refresh`. Desactiva el gesto de tirar para actualizar.' },
        { name: '.mn-progress-active / .mn-progress-track / .mn-progress-ring', type: 'clase', description: 'El avance y la pista de la línea, y el dibujo del anillo. También se crean solos; escríbelos tú si la página no usa JavaScript.' },
      ],
      jsApi: [
        { name: 'enhanceProgress(el, options?)', type: '() => void', description: 'Vale para la línea y el anillo, planos u ondulados. Dibuja lo que falte dentro y sigue al valor. Devuelve cómo quitarlo.' },
        { name: 'enhanceLoadingIndicator(el, options?)', type: 'LoadingIndicatorHandle', description: 'Opciones: `value` y `max`. Pone la forma y el nombre, y mueve la transición determinada. Devuelve cómo quitarlo, con `getValue()` y `setValue(value)`.' },
        { name: 'enhancePullToRefresh(el, options?)', type: 'PullToRefreshHandle', description: 'Opciones: `threshold`, `refreshing`, `disabled`, `scrollTarget` y `onRefresh`. Devuelve cómo quitarlo, con `isRefreshing()` y `setRefreshing(on)`.' },
      ],
      notes: [
        'La línea ocupa todo el ancho que tenga. Dale al menos 40px.',
        'En los idiomas que se leen de derecha a izquierda, la línea se llena al revés, menos en hebreo, como pide Material. Los anillos no cambian.',
        'Si importas el CSS por componentes: progress.min.css. También lo necesitan los botones con `aria-busy`.',
      ],
    },
    specs: {
      anatomy: {
        title: 'Anatomía de los indicadores',
        caption: 'Un anillo tiene las mismas partes que una línea, menos el punto final.',
        markup: `<svg viewBox="0 -10 660 340" role="img" aria-label="Anatomía de los indicadores: avance, separación, precarga, pista, punto final, porcentaje, onda, y la forma y el contenedor del indicador de carga">
          <rect x="40" y="62" width="250" height="12" rx="6" fill="var(--mn-color-primary)"/>
          <rect x="302" y="62" width="318" height="12" rx="6" fill="var(--mn-color-secondary-container)"/>
          <rect x="302" y="62" width="128" height="12" rx="6" fill="var(--mn-color-primary)" opacity="0.26"/>
          <circle cx="614" cy="68" r="6" fill="var(--mn-color-primary)"/>
          <text x="620" y="104" text-anchor="end" fill="var(--mn-color-on-surface)" font-family="var(--mn-font-plain)" font-size="15" font-weight="600">45%</text>
          ${leader(165, 30, 68)}${svgAnchorDot(165, 68)}${svgCallout(165, 18, 1)}
          ${leader(296, 74, 118)}${svgCallout(296, 130, 2)}
          ${leader(366, 30, 68)}${svgAnchorDot(366, 68)}${svgCallout(366, 18, 3)}
          ${leader(520, 30, 68)}${svgAnchorDot(520, 68)}${svgCallout(520, 18, 4)}
          ${leader(614, 30, 62)}${svgCallout(614, 18, 5)}
          ${leader(603, 110, 118)}${svgCallout(603, 130, 6)}
          <path d="${wave(46, 322, 226, 9, 120)}" fill="none" stroke="var(--mn-color-primary)" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M346 226H394" stroke="var(--mn-color-secondary-container)" stroke-width="12" stroke-linecap="round"/>
          <circle cx="394" cy="226" r="6" fill="var(--mn-color-primary)"/>
          ${leader(196, 217, 290)}${svgAnchorDot(196, 217)}${svgCallout(196, 302, 7)}
          <circle cx="552" cy="226" r="46" fill="var(--mn-color-primary-container)"/>
          <path d="${M3E_SHAPES['soft-burst'].path}" transform="translate(522 196) scale(0.6)" fill="var(--mn-color-on-primary-container)"/>
          ${leader(552, 226, 290)}${svgAnchorDot(552, 226)}${svgCallout(552, 302, 8)}
          <line x1="506" y1="226" x2="478" y2="226" stroke="var(--mn-color-on-surface)" stroke-width="1.2"/>${svgAnchorDot(506, 226)}${svgCallout(466, 226, 9)}
        </svg>`,
        parts: [
          { num: 1, label: 'Avance', detail: '· lo que lleva' },
          { num: 2, label: 'Separación', detail: '· 4px' },
          { num: 3, label: 'Precarga', detail: '· lo que ya está listo' },
          { num: 4, label: 'Pista', detail: '· lo que falta' },
          { num: 5, label: 'Punto final', detail: '· solo en la línea' },
          { num: 6, label: 'Porcentaje', detail: '· si lo pides' },
          { num: 7, label: 'Onda', detail: '· una cada 40px' },
          { num: 8, label: 'Forma', detail: '· una de siete' },
          { num: 9, label: 'Contenedor', detail: '· sobre fotos y listas' },
        ],
      },
      measurements: [
        { property: 'Grosor', tokenOrAttr: 'data-mn-thick', value: '4px', note: 'Grueso, 8px' },
        { property: 'Alto con la onda', tokenOrAttr: '.mn-progress-wavy', value: '10px', note: 'Gruesa, 14px' },
        { property: 'Ancho de la línea', tokenOrAttr: 'inline-size', value: '40px', note: 'Como mínimo. Si no se dice nada, todo el que haya' },
        { property: 'Anillo', tokenOrAttr: '--mn-progress-size', value: '40px', note: 'Grueso, 44px. Ondulado, 48 y 52px. Con el porcentaje, 56 y 64px' },
        { property: 'Entre el avance y la pista', tokenOrAttr: '.mn-progress-track', value: '4px', note: 'En los anillos crece con ellos, igual que el grosor' },
        { property: 'Punto final', tokenOrAttr: '.mn-progress-track', value: '4px', note: 'Solo si se sabe cuánto falta' },
        { property: 'Indicador de carga', tokenOrAttr: '--mn-loading-indicator-size', value: '48px', note: 'La forma crece con él' },
        { property: 'Porcentaje', tokenOrAttr: 'data-mn-show-value', value: '12px', note: 'En un anillo, 11px, o la quinta parte si es grande' },
      ],
      tokens: [
        { property: 'Avance y punto final', tokenOrAttr: '--mn-color-primary', value: 'color', note: 'En un botón, el de su texto' },
        { property: 'Pista', tokenOrAttr: '--mn-color-secondary-container', value: 'color', note: 'Dentro de un botón, el anillo no la lleva' },
        { property: 'Precarga', tokenOrAttr: '--mn-color-primary', value: '26%', note: 'Sobre la pista' },
        { property: 'Porcentaje', tokenOrAttr: '--mn-color-on-surface', value: 'color' },
        { property: 'Indicador de carga', tokenOrAttr: '--mn-color-primary', value: 'color' },
        { property: 'Con contenedor', tokenOrAttr: '--mn-color-primary-container / --mn-color-on-primary-container', value: 'fondo / forma' },
      ],
      states: [
        { property: 'Llega otro valor', tokenOrAttr: '--mn-motion-spatial-default', value: '373 ms', note: 'El avance crece poco a poco' },
        { property: 'Con onda', tokenOrAttr: '.mn-progress-wavy', value: '1 s', note: 'Lo que tarda en pasar cada onda. Al empezar y al terminar, la línea se alisa' },
        { property: 'Línea sin final conocido', tokenOrAttr: 'data-mn-indeterminate', value: '1,75 s', note: 'Lo que dura cada pasada' },
        { property: 'Anillo sin final conocido', tokenOrAttr: 'data-mn-indeterminate', value: '6 s', note: 'Mientras gira, crece del 10% al 87% y vuelve' },
        { property: 'Indicador de carga', tokenOrAttr: '.mn-loading-indicator', value: '650 ms', note: 'Lo que dura cada forma. Al cambiar, da un cuarto de vuelta' },
        { property: 'Alto contraste', tokenOrAttr: 'forced-colors', value: 'color', note: 'El avance usa el color de resaltado del sistema, y la pista lleva borde' },
      ],
    },
    accessibility: {
      keyboard: [{ keys: 'Ninguna', action: 'Solo informan: no hay nada que pulsar.' }],
      focus: ['No reciben el foco: el tabulador pasa de largo.'],
      aria: [
        { part: 'Línea o anillo', role: 'progressbar', attributes: 'aria-label, aria-valuenow, aria-valuemax', state: 'Cuánto lleva. Sin final conocido, no dice ningún valor' },
        { part: 'Indicador de carga', role: 'progressbar', attributes: 'aria-label', state: 'Nunca dice un valor' },
        { part: 'Porcentaje', role: 'ninguno', attributes: 'aria-hidden', state: 'No se lee dos veces: ya lo dice el valor' },
        { part: 'Dentro de un botón', role: 'ninguno', attributes: 'aria-hidden', state: 'Lo que pasa lo dice el texto del botón' },
      ],
      touchAndContrast: [
        'El avance contrasta con el fondo al menos 3:1.',
        'El punto final señala dónde acaba la línea cuando la pista apenas se distingue del fondo.',
      ],
      reducedMotion: 'Con prefers-reduced-motion, nada se mueve: las ondas se quedan quietas, y el indicador de carga, en su primera forma. Las esperas sin final se atenúan y vuelven cada 2 s, para que no parezcan paradas.',
      verified: [
        'El movimiento, los tamaños y el paso de un valor a otro, en Chrome, Firefox y Safari (scripts/browser-checks/loading.ts).',
        'Los nombres y el contraste, también con colores forzados (scripts/qa-a11y.ts).',
        'El valor, el máximo, el porcentaje y las esperas sin final (tests/progress-thickness.test.ts).',
      ],
      considerations: [
        'Di qué se está cargando: «Abriendo el álbum» ayuda más que «Cargando».',
        'Marca con `aria-busy="true"` la zona que se actualiza, y quítalo al terminar.',
        'Anuncia el resultado en un texto con `role="status"`: quien no ve la pantalla no nota que el indicador ha desaparecido.',
      ],
    },
    knownIssues: [],
    captureSpecimen: 'progress-wavy',
    workbenchStory: 'progress',
    mount: (container) => {
      const cleanups: Array<() => void> = [];
      const find = <T extends HTMLElement = HTMLElement>(selector: string) => container.querySelector<T>(selector);
      const on = (el: EventTarget | null | undefined, type: string, fn: (e: Event) => void) => {
        el?.addEventListener(type, fn);
        cleanups.push(() => el?.removeEventListener(type, fn));
      };

      // Try it: one value and four traits for the line and the ring
      const both = ['#cmp-prog-live-line', '#cmp-prog-live-ring'].flatMap((id) => find<MoniProgressElement>(id) ?? []);
      const slider = find<MoniSliderElement>('#cmp-prog-slider');
      on(slider, 'input', () => {
        for (const el of both) el.value = slider!.valueAsNumber;
      });
      on(find('#cmp-prog-traits'), 'change', (e) => {
        const { values } = (e as CustomEvent<ChipSetDetail>).detail;
        for (const el of both) {
          el.wavy = values.includes('wavy');
          el.thick = values.includes('thick');
          el.showValue = values.includes('percent');
          el.indeterminate = values.includes('endless');
        }
        if (slider) slider.disabled = values.includes('endless');
      });

      // The loading indicators as they look with less motion
      on(find('[data-load-motion]')?.closest('.mn-button-group'), 'change', (e) => {
        const less = (e as CustomEvent<{ button?: HTMLElement }>).detail.button?.dataset.loadMotion === 'less';
        container.querySelectorAll<HTMLElement>('#cmp-load-variants .mn-loading-indicator-shape').forEach((shape) => {
          shape.style.animation = less ? 'mn-loading-fade 2s ease-in-out infinite' : '';
        });
      });

      // The ring of the button fills up as the photos arrive
      const get = find('[data-load-get]');
      const host = get?.closest<HTMLElement>('[data-doc-state]');
      const ring = get?.querySelector<HTMLElement>('.mn-progress-circular');
      let timer: ReturnType<typeof setInterval> | undefined;
      on(get, 'click', () => {
        if (!host || !ring || host.dataset.docState === 'busy') return;
        host.dataset.docState = 'busy';
        let done = 0;
        timer = setInterval(() => {
          done += 1;
          if (done <= 8) ring.dataset.mnValue = String(done * 12.5);
          else {
            clearInterval(timer);
            host.dataset.docState = 'done';
            ring.dataset.mnValue = '0';
          }
        }, 320);
      });
      cleanups.push(() => clearInterval(timer));

      // Determinate loading indicator slider
      const detSlider = find<MoniSliderElement>('#cmp-load-det-slider');
      const detLoaders = ['#cmp-load-det-plain', '#cmp-load-det-contained'].flatMap((id) => find<MoniLoadingIndicatorElement>(id) ?? []);
      on(detSlider, 'input', () => {
        for (const el of detLoaders) el.value = detSlider!.valueAsNumber;
      });

      // Pull-to-refresh demo
      const ptrEl = find('#cmp-ptr-demo');
      const ptrStatus = find('#cmp-ptr-status');
      const ptrBtn = find('#cmp-ptr-btn');
      let ptrTimer: ReturnType<typeof setTimeout> | undefined;
      if (ptrEl) {
        let count = 0;
        const isEn = () => (document.documentElement.lang || '').toLowerCase().startsWith('en');
        const finish = () => {
          clearTimeout(ptrTimer);
          if (ptrStatus) ptrStatus.textContent = isEn() ? 'Refreshing…' : 'Actualizando…';
          ptrTimer = setTimeout(() => {
            count += 1;
            pull.setRefreshing(false);
            if (ptrStatus) ptrStatus.textContent = isEn() ? `Updated (${count})` : `Actualizado (${count})`;
          }, 1100);
        };
        const pull = enhancePullToRefresh(ptrEl, { threshold: 72, onRefresh: finish });
        cleanups.push(() => {
          clearTimeout(ptrTimer);
          pull();
        });
        on(ptrBtn, 'click', () => {
          if (pull.isRefreshing()) return;
          pull.setRefreshing(true);
          finish();
        });
      }

      return () => cleanups.forEach((cleanup) => cleanup());
    },
  },
];
