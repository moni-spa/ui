/** Buttons and icon buttons. */

import { icon, ICONS } from '../../icons.ts';
import { MEDIA, mediaImg } from '../media.ts';
import { amountRow, appCard, iconBtn, marked, markedRow, mediaRow, outlineGlyph as outlineIcon, toggleGlyph } from '../scene.ts';
import type { ComponentDocDef } from '../types.ts';

/** Ticket order shared by the do / don't pair: same bill, different actions. */
const ticketOrder = (actions: string): string =>
  appCard(
    `
      <div class="mn-stack" style="gap: 8px">
        ${amountRow('2 × Entrada general', '48,00 €')}
        ${amountRow('Gastos de gestión', '3,20 €')}
        ${amountRow('Total', '51,20 €', true)}
      </div>
      <div class="mn-row mn-gap-2" style="justify-content: flex-end; flex-wrap: wrap">${actions}</div>`,
    { gap: 14 },
  );

/** Save toggle whose two labels take almost the same width. */
const saveToggle = (on: boolean): string =>
  `<button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="s" data-doc-toggle aria-pressed="${on}"><span data-mn-when="off">Guardar</span><span data-mn-when="on">Guardado</span></button>`;

export const SHARD_01_COMPONENTS: readonly ComponentDocDef[] = [
  {
    slug: 'buttons',
    title: 'Botones',
    category: 'Acciones',
    icon: ICONS.button,
    summary: 'Los botones inician la mayoría de acciones en una interfaz.',
    keywords: ['button', 'boton', 'botón', 'filled', 'tonal', 'elevated', 'outlined', 'text', 'error', 'toggle', 'loading', 'square', 'morph', 'densidad'],
    cssModule: 'button.min.css',
    cardPreview: `
      <div class="mn-row mn-gap-2 mn-justify-center" style="align-items: center; flex-wrap: nowrap">
        <span class="mn-button" data-mn-variant="tonal" data-mn-size="xs">${icon(ICONS.arrowBack, 16)}<span>Atrás</span></span>
        <span class="mn-button" data-mn-variant="filled" data-mn-size="s">${icon(ICONS.edit, 20)}<span>Editar</span></span>
        <span class="mn-button" data-mn-variant="tonal" data-mn-size="xs"><span>Siguiente</span>${icon(ICONS.arrowForward, 16)}</span>
      </div>
    `,
    heroPreview: '',
        overview: {
      introLead:
        'Un botón inicia una acción con un toque. Su estilo, su tamaño y su forma dicen cuánto importa.',
      introFigure: {
        preview: appCard(
          `
            <div class="mn-stack" style="gap: 6px">
              <strong class="mn-title-medium mn-emphasized">Dos entradas reservadas</strong>
              <p class="mn-body-medium mn-text-muted mn-m-0">Las guardamos 10 minutos. Después volverán a estar a la venta.</p>
            </div>
            <div class="mn-row mn-gap-2" style="justify-content: flex-end; flex-wrap: nowrap">
              <button type="button" class="mn-button" data-mn-variant="text">Cancelar</button>
              <button type="button" class="mn-button" data-mn-variant="filled">Pagar 48 €</button>
            </div>`,
          { width: 336, padding: '20px', gap: 18 },
        ),
        caption: 'La acción que cierra el paso va rellena; la alternativa, en texto.',
      },
      highlights: [
        'Cinco estilos, del más llamativo al más discreto: filled, tonal, elevated, outlined y text.',
        'Cinco tamaños, de XS a XL, con forma redonda o cuadrada.',
        'Una acción directa o un toggle que recuerda si está activo.',
        'Icono opcional y estados de carga, deshabilitado y error.',
      ],
      examples: [
        {
          id: 'cmp-btn-variants',
          title: 'Variantes',
          description: 'Cinco estilos de mayor a menor énfasis. Cada acción lleva el que merece.',
          preview: markedRow(
            [
              marked(1, `<button type="button" class="mn-button" data-mn-variant="filled" data-mn-size="m">Comprar</button>`),
              marked(2, `<button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="m">Reservar</button>`),
              marked(3, `<button type="button" class="mn-button" data-mn-variant="elevated" data-mn-size="m">Ver mapa</button>`),
              marked(4, `<button type="button" class="mn-button" data-mn-variant="outlined" data-mn-size="m">Compartir</button>`),
              marked(5, `<button type="button" class="mn-button" data-mn-variant="text" data-mn-size="m">Ahora no</button>`),
            ],
            '24px 20px',
          ),
          legend: [
            { num: 1, label: 'Filled', detail: '· la acción principal' },
            { num: 2, label: 'Tonal', detail: '· una alternativa destacada' },
            { num: 3, label: 'Elevated', detail: '· para separarse de un fondo con imagen' },
            { num: 4, label: 'Outlined', detail: '· una acción secundaria' },
            { num: 5, label: 'Text', detail: '· la opción más discreta' },
          ],
          code: `<button class="mn-button">Comprar</button>
<button class="mn-button" data-mn-variant="tonal">Reservar</button>
<button class="mn-button" data-mn-variant="elevated">Ver mapa</button>
<button class="mn-button" data-mn-variant="outlined">Compartir</button>
<button class="mn-button" data-mn-variant="text">Ahora no</button>`,
        },
        {
          id: 'cmp-btn-sizes',
          title: 'Tamaños',
          description: 'De XS a XL: sube el tamaño cuando la acción lo merezca. La densidad compacta los tres primeros.',
          preview: markedRow(
            (
              [
                ['xs', 20, '32px'],
                ['s', 20, '40px'],
                ['m', 24, '56px'],
                ['l', 32, '96px'],
                ['xl', 40, '136px'],
              ] as const
            ).map(([size, glyph, px], i) =>
              marked(
                i + 1,
                `<button type="button" class="mn-button" data-mn-variant="filled" data-mn-size="${size}">${icon(ICONS.play, glyph)}<span>Ver</span></button>`,
                `<span class="mn-label-small mn-text-muted" style="font-variant-numeric: tabular-nums" data-btn-size-px="${size}">${px}</span>`,
              ),
            ),
            '20px 10px',
            'center',
            { attrs: 'id="cmp-btn-sizes-stage"', style: '--mn-density: 0; --doc-cell-x: 12px' },
          ),
          legend: [
            { num: 1, label: 'XS', detail: '· barras y espacios compactos' },
            { num: 2, label: 'S', detail: '· el tamaño habitual' },
            { num: 3, label: 'M', detail: '· tarjetas, diálogos y formularios' },
            { num: 4, label: 'L', detail: '· un momento destacado' },
            { num: 5, label: 'XL', detail: '· una única acción protagonista' },
          ],
          controls: `
            <div class="mn-row mn-gap-3 mn-justify-between" style="flex-wrap: wrap">
              <div class="mn-row mn-gap-2" style="align-items: center; flex-wrap: wrap">
                <span class="mn-label-medium">Densidad</span>
                <div id="cmp-btn-density-group" class="mn-button-group" data-mn-variant="connected" data-mn-selection-required data-mn-size="xs" role="group" aria-label="Densidad de botones">
                  <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" data-btn-density="0" aria-pressed="true">0</button>
                  <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" data-btn-density="-1" aria-pressed="false">-1</button>
                  <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" data-btn-density="-2" aria-pressed="false">-2</button>
                  <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" data-btn-density="-3" aria-pressed="false">-3</button>
                </div>
              </div>
              <span class="mn-label-small mn-text-muted">L y XL conservan su altura</span>
            </div>
          `,
          code: `<!-- xs, s, m, l o xl -->
<button class="mn-button" data-mn-size="xs">
  <svg>...</svg>
  <span>Ver</span>
</button>

<!-- Más compacto: -1, -2 o -3 -->
<div style="--mn-density: -2">
  <button class="mn-button">Ver</button>
</div>`,
        },
        {
          id: 'cmp-btn-shape',
          title: 'Forma',
          description: 'Redondo o cuadrado en reposo. Mantén pulsado uno y verás cómo se cierran sus esquinas.',
          preview: markedRow(
            [
              marked(1, `<button type="button" class="mn-button" data-mn-variant="filled" data-mn-size="l">Reservar</button>`),
              marked(2, `<button type="button" class="mn-button" data-mn-variant="filled" data-mn-size="l" data-mn-shape="square">Reservar</button>`),
            ],
            '24px 28px',
          ),
          legend: [
            { num: 1, label: 'Redondo', detail: '· la forma de partida' },
            { num: 2, label: 'Cuadrado', detail: '· mismo tamaño, esquinas más firmes' },
          ],
          code: `<button class="mn-button" data-mn-size="l">Reservar</button>
<button class="mn-button" data-mn-size="l" data-mn-shape="square">Reservar</button>`,
        },
        {
          id: 'cmp-btn-icons',
          title: 'Icono',
          description: 'Delante, el icono refuerza el verbo; detrás, indica que hay un paso más.',
          preview: markedRow(
            [
              marked(1, `<button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="m">Reservar</button>`),
              marked(2, `<button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="m">${icon(ICONS.place, 24)}<span>Cómo llegar</span></button>`),
              marked(3, `<button type="button" class="mn-button" data-mn-variant="filled" data-mn-size="m"><span>Elegir asiento</span>${icon(ICONS.arrowForward, 24)}</button>`),
            ],
            '24px 28px',
          ),
          legend: [
            { num: 1, label: 'Solo etiqueta', detail: '· basta si el verbo es claro' },
            { num: 2, label: 'Icono delante', detail: '· lo más habitual' },
            { num: 3, label: 'Icono detrás', detail: '· para avanzar al siguiente paso' },
          ],
          code: `<button class="mn-button" data-mn-variant="tonal" data-mn-size="m">Reservar</button>

<button class="mn-button" data-mn-variant="tonal" data-mn-size="m">
  <svg>...</svg>
  <span>Cómo llegar</span>
</button>

<button class="mn-button" data-mn-size="m">
  <span>Elegir asiento</span>
  <svg>...</svg>
</button>`,
        },
        {
          id: 'cmp-btn-toggle',
          title: 'Selección',
          description: 'Un toggle recuerda tu elección con el color, la forma y el icono. Púlsalo para probarlo.',
          preview: markedRow(
            [false, true].map((on, i) =>
              marked(
                i + 1,
                `<button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="m" data-btn-toggle-sample data-doc-toggle aria-pressed="${on}">${toggleGlyph(ICONS.favorite, 24)}<span>Me interesa</span></button>`,
              ),
            ),
            '24px 28px',
            'center',
            { attrs: 'id="cmp-btn-toggle-stage"' },
          ),
          legend: [
            { num: 1, label: 'Sin seleccionar', detail: '· redondo, icono de contorno' },
            { num: 2, label: 'Seleccionado', detail: '· cuadrado, color más intenso' },
          ],
          controls: `
            <div class="mn-row mn-gap-2" style="align-items: center; flex-wrap: wrap">
              <span class="mn-label-medium">Estilo</span>
              <div id="cmp-btn-toggle-variant-group" class="mn-button-group" data-mn-variant="connected" data-mn-selection-required data-mn-size="xs" role="group" aria-label="Estilo del botón de selección">
                <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" data-btn-tvar="tonal" aria-pressed="true">Tonal</button>
                <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" data-btn-tvar="filled" aria-pressed="false">Filled</button>
                <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" data-btn-tvar="elevated" aria-pressed="false">Elevated</button>
                <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" data-btn-tvar="outlined" aria-pressed="false">Outlined</button>
              </div>
            </div>
          `,
          code: `<button class="mn-button" data-mn-variant="tonal" data-mn-size="m" aria-pressed="false">
  <!-- El icono de cada estado -->
  <svg data-mn-when="off">...</svg>
  <svg data-mn-when="on">...</svg>
  <span>Me interesa</span>
</button>

<script>
  const button = document.querySelector('.mn-button');

  button.addEventListener('click', () => {
    button.ariaPressed = String(button.ariaPressed !== 'true');
  });
</script>`,
        },
        {
          id: 'cmp-btn-states',
          title: 'Estados',
          description: 'El botón cuenta qué ocurre: disponible, en curso, agotado o sin vuelta atrás.',
          preview: markedRow(
            [
              marked(1, `<button type="button" class="mn-button" data-mn-variant="filled" data-mn-size="m">Comprar</button>`),
              marked(2, `<button type="button" class="mn-button" data-mn-variant="filled" data-mn-size="m" aria-busy="true">Comprando</button>`),
              marked(3, `<button type="button" class="mn-button" data-mn-variant="filled" data-mn-size="m" disabled>Agotado</button>`),
              marked(4, `<button type="button" class="mn-button" data-mn-variant="error" data-mn-size="m">Anular compra</button>`),
            ],
            '24px 24px',
          ),
          legend: [
            { num: 1, label: 'Habilitado', detail: '· listo para pulsar' },
            { num: 2, label: 'Cargando', detail: '· avisa y evita el doble toque' },
            { num: 3, label: 'Deshabilitado', detail: '· visible, pero sin respuesta' },
            { num: 4, label: 'Error', detail: '· borra o anula algo' },
          ],
          code: `<button class="mn-button" data-mn-size="m">Comprar</button>
<button class="mn-button" data-mn-size="m" aria-busy="true">Comprando</button>
<button class="mn-button" data-mn-size="m" disabled>Agotado</button>
<button class="mn-button" data-mn-size="m" data-mn-variant="error">Anular compra</button>`,
        },
        {
          id: 'cmp-btn-motion',
          title: 'Curva de las esquinas',
          description: 'Mantén pulsado cada botón para comparar la curva con ligero rebote frente a `effects`, sin rebote.',
          preview: markedRow(
            [
              marked(1, `<button type="button" class="mn-button" data-mn-variant="filled" data-mn-size="m">Con rebote</button>`),
              marked(2, `<button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="m" data-mn-shape-motion="effects">Sin rebote</button>`),
            ],
            '24px 36px',
          ),
          legend: [
            { num: 1, label: 'Spatial', detail: '· por defecto, con rebote elástico' },
            { num: 2, label: 'Effects', detail: '· amortiguada, sin rebote' },
          ],
          code: `<button type="button" class="mn-button" data-mn-size="m">Con rebote</button>
<button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="m" data-mn-shape-motion="effects">Sin rebote</button>`,
        },
      ],
      guidelines: [
        {
          kind: 'do',
          title: 'Una sola acción principal',
          caption: 'Reserva filled para la acción que cierra el paso y deja la alternativa en text u outlined.',
          preview: ticketOrder(`
            <button type="button" class="mn-button" data-mn-variant="text">Editar</button>
            <button type="button" class="mn-button" data-mn-variant="filled">Pagar</button>`),
        },
        {
          kind: 'dont',
          title: 'Varias acciones con el mismo peso',
          caption: 'Si todo destaca, nada guía la mirada y elegir cuesta más.',
          preview: ticketOrder(`
            <button type="button" class="mn-button" data-mn-variant="filled">Editar</button>
            <button type="button" class="mn-button" data-mn-variant="filled">Guardar</button>
            <button type="button" class="mn-button" data-mn-variant="filled">Pagar</button>`),
        },
        {
          kind: 'do',
          title: 'Etiquetas de largo parecido',
          caption: 'Si el texto cambia con el estado, mantén una longitud similar para que nada salte de sitio.',
          preview: appCard(
            mediaRow('concertStage', 'Noches en directo', '12 dic · 20:00', saveToggle(false)) +
              mediaRow('botanicalStudio', 'Jazz en el jardín', '19 dic · 19:30', saveToggle(true)),
            { width: 344, gap: 16 },
          ),
        },
        {
          kind: 'caution',
          title: 'Outlined junto a chips',
          caption: 'Su borde se confunde con el de un filtro. Usa tonal o filled para que la acción se distinga.',
          preview: appCard(
            `
              <span class="mn-title-small mn-emphasized">Conciertos cerca de ti</span>
              <div class="mn-row mn-gap-2" style="flex-wrap: wrap; align-items: center">
                <button type="button" class="mn-chip" aria-pressed="true">Este mes</button>
                <button type="button" class="mn-chip" aria-pressed="false">Gratis</button>
                <button type="button" class="mn-button" data-mn-variant="outlined" data-mn-size="xs">Aplicar</button>
              </div>`,
          ),
        },
      ],
    },
    develop: {
      intro: 'Es HTML con una clase. El JavaScript es opcional: hace que el color salga del punto que se pulsa y que un botón ocupado no responda.',
      usageTabs: [
        {
          label: 'HTML',
          lang: 'HTML',
          code: `<button class="mn-button">Guardar</button>

<a class="mn-button" data-mn-variant="text" href="/help">Ayuda</a>`,
        },
        {
          label: 'JavaScript',
          lang: 'TypeScript',
          code: `import { enhanceAll } from '@moni-labs/ui';

enhanceAll();`,
        },
      ],
      examples: [
        {
          title: 'Guardar y esperar',
          description: 'Mientras está ocupado no se puede pulsar otra vez.',
          lang: 'TS',
          code: `const button = document.querySelector<HTMLButtonElement>('#save')!;

button.addEventListener('click', async () => {
  button.setAttribute('aria-busy', 'true');
  await saveProfile();
  button.removeAttribute('aria-busy');
});`,
        },
        {
          title: 'En React',
          description: 'Lo mismo, con `loading`.',
          lang: 'TSX',
          code: `import { Button, Icon } from '@moni-labs/ui-react';
import { useState } from 'react';

export function SaveButton({ onSave }: { onSave: () => Promise<void> }) {
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    await onSave();
    setSaving(false);
  }

  return (
    <Button loading={saving} onClick={save}>
      <Icon name="check" />
      Guardar
    </Button>
  );
}`,
        },
        {
          title: 'En Vue',
          description: 'Un botón que recuerda si está elegido.',
          lang: 'VUE',
          code: `<script setup lang="ts">
import { Button, Icon } from '@moni-labs/ui-vue';
import { ref } from 'vue';

const interested = ref(false);
</script>

<template>
  <Button variant="tonal" :pressed="interested" @click="interested = !interested">
    <Icon name="favorite" />
    Me interesa
  </Button>
</template>`,
        },
      ],
      attributes: [
        { name: '.mn-button', type: 'clase', description: 'En un `<button>` o en un `<a>`.' },
        { name: 'data-mn-variant', type: '"filled" | "tonal" | "elevated" | "outlined" | "text" | "error"', defaultVal: '"filled"', description: 'Cuánto destaca. `error` es para borrar o anular algo.' },
        { name: 'data-mn-size', type: '"xs" | "s" | "m" | "l" | "xl"', defaultVal: '"s"', description: 'Mide 32, 40, 56, 96 o 136px de alto.' },
        { name: 'data-mn-shape', type: '"round" | "square"', defaultVal: '"round"', description: 'Sus esquinas en reposo.' },
        { name: 'data-mn-shape-motion', type: '"spatial" | "effects"', defaultVal: '"spatial"', description: 'Curva de sus esquinas al cambiar: `effects` cambia sin rebote.' },
        { name: 'aria-pressed', type: '"true" | "false"', description: 'Lo convierte en un botón que se queda elegido. Al estarlo cambia de color y de forma. Lo cambia tu página.' },
        { name: 'data-mn-when', type: '"on" | "off"', description: 'En un icono del botón. Con `on` solo se ve cuando está elegido; con `off`, el resto del tiempo.' },
        { name: 'aria-busy', type: '"true"', description: 'Está ocupado: el indicador de carga ocupa el lugar de su icono.' },
        { name: 'disabled', type: 'booleano', description: 'No se puede usar, y el teclado se lo salta.' },
        { name: 'aria-disabled', type: '"true"', description: 'No se puede usar, pero el teclado llega a él. Sirve para explicar por qué.' },
        { name: '--mn-density', type: 'número', defaultVal: '0', description: 'En cualquier elemento que lo contenga. `-1`, `-2` y `-3` hacen más bajos los tamaños XS, S y M.' },
      ],
      jsApi: [
        { name: 'installPress(options?)', type: '() => void', description: 'Lo que hace `enhanceAll()` con todos los botones de la página: el color sale del punto que se pulsa, y uno ocupado o con `aria-disabled` no responde. Devuelve cómo quitarlo.' },
      ],
      notes: [
        'Dentro de un formulario, un `<button>` lo envía. Si es para otra cosa, escribe `type="button"`. En React y Vue ya va puesto.',
        'Si importas el CSS por componentes: button.min.css, y progress.min.css para los botones ocupados.',
      ],
    },

        specs: {
      anatomy: {
        title: 'Anatomía de un botón S',
        caption: 'Mide 40px de alto y responde en 48px, que es la línea de puntos.',
        markup: `<svg viewBox="-7 3 640 214" role="img" aria-label="Un botón de 40px de alto con icono y texto, dentro de la zona de 48px que responde">
          <defs>
            <clipPath id="btn-anat-pill">
              <rect x="200" y="74" width="240" height="72" rx="36" />
            </clipPath>
          </defs>
          <rect x="190" y="66" width="260" height="88" rx="12" fill="none" stroke="var(--mn-color-primary)" stroke-dasharray="5 4" stroke-width="1.5" opacity="0.78" />
          <g clip-path="url(#btn-anat-pill)">
            <rect x="200" y="74" width="240" height="72" fill="var(--mn-color-primary)" />
            <rect x="200" y="74" width="29" height="72" fill="var(--mn-color-tertiary)" opacity="0.38" />
            <rect x="411" y="74" width="29" height="72" fill="var(--mn-color-tertiary)" opacity="0.38" />
            <rect x="265" y="74" width="14" height="72" fill="var(--mn-color-tertiary)" opacity="0.46" />
          </g>
          <g transform="translate(232 95) scale(1.25)" fill="var(--mn-color-on-primary)">
            <path d="${ICONS.edit}" />
          </g>
          <text x="344" y="117" text-anchor="middle" fill="var(--mn-color-on-primary)" font-family="var(--mn-font-plain)" font-size="22" font-weight="600">Guardar</text>
          <line x1="158" y1="74" x2="158" y2="146" stroke="var(--mn-color-on-surface)" stroke-width="1.5" />
          <line x1="152" y1="74" x2="164" y2="74" stroke="var(--mn-color-on-surface)" stroke-width="1.5" />
          <line x1="152" y1="146" x2="164" y2="146" stroke="var(--mn-color-on-surface)" stroke-width="1.5" />
          <text x="142" y="114" text-anchor="end" fill="var(--mn-color-on-surface)" font-family="var(--mn-font-mono)" font-size="12" font-weight="600">40px</text>
          <line x1="472" y1="66" x2="472" y2="154" stroke="var(--mn-color-primary)" stroke-width="1.5" />
          <line x1="466" y1="66" x2="478" y2="66" stroke="var(--mn-color-primary)" stroke-width="1.5" />
          <line x1="466" y1="154" x2="478" y2="154" stroke="var(--mn-color-primary)" stroke-width="1.5" />
          <text x="484" y="114" fill="var(--mn-color-primary)" font-family="var(--mn-font-mono)" font-size="12" font-weight="600">48px</text>
          <line x1="214" y1="42" x2="214" y2="74" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.2" />
          <circle cx="214" cy="30" r="11" fill="var(--mn-color-on-surface)" />
          <text x="214" y="34" text-anchor="middle" fill="var(--mn-color-surface)" font-family="var(--mn-font-plain)" font-size="11" font-weight="700">1</text>
          <line x1="247" y1="146" x2="247" y2="178" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.2" />
          <circle cx="247" cy="190" r="11" fill="var(--mn-color-on-surface)" />
          <text x="247" y="194" text-anchor="middle" fill="var(--mn-color-surface)" font-family="var(--mn-font-plain)" font-size="11" font-weight="700">2</text>
          <line x1="272" y1="42" x2="272" y2="74" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.2" />
          <circle cx="272" cy="30" r="11" fill="var(--mn-color-on-surface)" />
          <text x="272" y="34" text-anchor="middle" fill="var(--mn-color-surface)" font-family="var(--mn-font-plain)" font-size="11" font-weight="700">3</text>
          <line x1="344" y1="146" x2="344" y2="178" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.2" />
          <circle cx="344" cy="190" r="11" fill="var(--mn-color-on-surface)" />
          <text x="344" y="194" text-anchor="middle" fill="var(--mn-color-surface)" font-family="var(--mn-font-plain)" font-size="11" font-weight="700">4</text>
          <line x1="425" y1="42" x2="425" y2="74" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.2" />
          <circle cx="425" cy="30" r="11" fill="var(--mn-color-on-surface)" />
          <text x="425" y="34" text-anchor="middle" fill="var(--mn-color-surface)" font-family="var(--mn-font-plain)" font-size="11" font-weight="700">5</text>
        </svg>`,
        parts: [
          { num: 1, label: 'Relleno', detail: '· 16px a cada lado' },
          { num: 2, label: 'Icono', detail: '· opcional, de 20px' },
          { num: 3, label: 'Separación', detail: '· 8px' },
          { num: 4, label: 'Texto', detail: '· de 14px' },
          { num: 5, label: 'Fondo', detail: '· una píldora de 40px de alto' },
        ],
      },
      measurements: [
        { property: 'XS', tokenOrAttr: 'data-mn-size="xs"', value: '32px', note: 'Relleno de 12px. Icono de 20px, a 4px del texto' },
        { property: 'S', tokenOrAttr: 'data-mn-size="s"', value: '40px', note: 'Relleno de 16px. Icono de 20px, a 8px del texto' },
        { property: 'M', tokenOrAttr: 'data-mn-size="m"', value: '56px', note: 'Relleno de 24px. Icono de 24px, a 8px del texto' },
        { property: 'L', tokenOrAttr: 'data-mn-size="l"', value: '96px', note: 'Relleno de 48px. Icono de 32px, a 12px del texto' },
        { property: 'XL', tokenOrAttr: 'data-mn-size="xl"', value: '136px', note: 'Relleno de 64px. Icono de 40px, a 16px del texto' },
        { property: 'Relleno del estilo text', tokenOrAttr: 'data-mn-variant="text"', value: '12px', note: 'En XS y S' },
        { property: 'Borde del estilo outlined', tokenOrAttr: 'data-mn-variant="outlined"', value: '1px', note: 'En L, 2px. En XL, 3px' },
        { property: 'Zona que responde', tokenOrAttr: '--mn-touch-target', value: '48px', note: 'Como mínimo, de alto y de ancho' },
        { property: 'Más compacto', tokenOrAttr: '--mn-density', value: '-1, -2, -3', note: 'S y M pierden 4px en cada paso, hasta 32 y 48px. XS pierde 2px, hasta 28px' },
      ],
      tokens: [
        { property: 'Filled', tokenOrAttr: '--mn-color-primary / --mn-color-on-primary', value: 'fondo / texto' },
        { property: 'Tonal', tokenOrAttr: '--mn-color-secondary-container / --mn-color-on-secondary-container', value: 'fondo / texto' },
        { property: 'Elevated', tokenOrAttr: '--mn-color-surface-container-low / --mn-color-primary', value: 'fondo / texto' },
        { property: 'Outlined', tokenOrAttr: '--mn-color-outline-variant / --mn-color-on-surface-variant', value: 'borde / texto' },
        { property: 'Text', tokenOrAttr: '--mn-color-primary', value: 'texto' },
        { property: 'Error', tokenOrAttr: '--mn-color-error / --mn-color-on-error', value: 'fondo / texto' },
        { property: 'Sombra del elevated', tokenOrAttr: '--mn-elevation-1', value: 'sombra', note: 'Al pasar el cursor crece un nivel' },
        { property: 'Esquinas, cuadrado', tokenOrAttr: '--mn-shape-md', value: '12px', note: 'En M, 16px. En L y XL, 28px' },
        { property: 'Esquinas, al pulsar', tokenOrAttr: '--mn-shape-sm', value: '8px', note: 'En M, 12px. En L y XL, 16px' },
        { property: 'Letra', tokenOrAttr: '--mn-type-label-large-size', value: '14px', note: 'En M, 16px. En L, 24px. En XL, 32px' },
        { property: 'Movimiento', tokenOrAttr: '--mn-motion-spatial-fast', value: '326 ms', note: 'El cambio de forma y de color' },
      ],
      states: [
        { property: 'Al pasar el cursor y al pulsar', tokenOrAttr: ':hover / :active', value: '8% / 10%', note: 'Del color del texto' },
        { property: 'Con el foco', tokenOrAttr: ':focus-visible', value: '3px', note: 'Un anillo, a 2px del botón' },
        { property: 'Sin elegir', tokenOrAttr: '--mn-color-surface-container', value: 'fondo', note: 'El de filled. Los demás no cambian' },
        { property: 'Elegido, filled y elevated', tokenOrAttr: '--mn-color-primary', value: 'fondo', note: 'El redondo pasa a cuadrado, y el cuadrado a redondo' },
        { property: 'Elegido, tonal', tokenOrAttr: '--mn-color-secondary', value: 'fondo' },
        { property: 'Elegido, outlined', tokenOrAttr: '--mn-color-inverse-surface', value: 'fondo' },
        { property: 'Ocupado', tokenOrAttr: 'aria-busy="true"', value: '650 ms', note: 'Lo que dura cada forma del indicador de carga' },
        { property: 'Deshabilitado', tokenOrAttr: ':disabled', value: '10% / 38%', note: 'El fondo y el texto, de --mn-color-on-surface' },
        { property: 'Alto contraste', tokenOrAttr: 'forced-colors', value: 'borde', note: 'El elegido va relleno, y el deshabilitado, en gris' },
      ],
    },

        accessibility: {
      keyboard: [
        { keys: 'Tabulador', action: 'Va al botón. Se salta el que tiene `disabled`, pero no el que tiene `aria-disabled`.' },
        { keys: 'Enter / Espacio', action: 'Lo pulsa.' },
      ],
      focus: ['Un anillo de 3px rodea el botón. En el de error, es del color de error.'],
      aria: [
        { part: 'Botón que se queda elegido', role: 'button', attributes: 'aria-pressed', state: 'true / false' },
        { part: 'Botón ocupado', role: 'button', attributes: 'aria-busy', state: 'true. Conserva su texto' },
        { part: 'Botón que ahora no se puede usar', role: 'button', attributes: 'aria-disabled', state: 'true' },
      ],
      touchAndContrast: [
        'Responde en 48 × 48px como mínimo, aunque sea más pequeño.',
        'El texto tiene un contraste de 4,5:1 o más con los colores del tema.',
      ],
      reducedMotion: 'Con prefers-reduced-motion, la forma cambia sin movimiento. El indicador de carga se queda quieto y se atenúa despacio.',
      verified: [
        'Ocupado o con `aria-disabled` no responde al ratón ni al teclado, ni envía su formulario, en Chromium, Firefox y WebKit (scripts/browser-checks/controls.ts).',
        'Contraste, nombres y tamaños en claro, en oscuro y en alto contraste (scripts/qa-a11y.ts).',
      ],
      considerations: [
        'Empieza por un verbo: “Guardar”, “Pagar 48 €”.',
        'No cambies el texto de un botón que se queda elegido: `aria-pressed` ya dice si lo está.',
        'Al terminar de esperar, di el resultado con un snackbar o con `announce()`.',
      ],
    },
    knownIssues: [],

        mount: (container) => {
      // Sizes + density live stage
      const stage = container.querySelector<HTMLElement>('#cmp-btn-sizes-stage');
      const group = container.querySelector<HTMLElement>('#cmp-btn-density-group');
      const densityHeights: Record<string, Record<string, string>> = {
        '0': { xs: '32px', s: '40px', m: '56px' },
        '-1': { xs: '30px', s: '36px', m: '52px' },
        '-2': { xs: '28px', s: '32px', m: '48px' },
        '-3': { xs: '28px', s: '32px', m: '48px' },
      };
      const onDensityChange = (e: Event) => {
        const btn = (e as CustomEvent<{ button: HTMLElement }>).detail?.button;
        const val = btn?.getAttribute('data-btn-density') ?? '0';
        stage?.style.setProperty('--mn-density', val);
        stage?.querySelectorAll<HTMLElement>('[data-btn-size-px]').forEach((lbl) => {
          const height = densityHeights[val]?.[lbl.dataset.btnSizePx ?? ''];
          if (height) lbl.textContent = height;
        });
      };
      group?.addEventListener('change', onDensityChange);

      // Toggle variant switcher
      const toggleVarGroup = container.querySelector<HTMLElement>('#cmp-btn-toggle-variant-group');
      const toggleStage = container.querySelector<HTMLElement>('#cmp-btn-toggle-stage');
      const onToggleVariant = (e: Event) => {
        const btn = (e as CustomEvent<{ button: HTMLElement }>).detail?.button;
        const variant = btn?.getAttribute('data-btn-tvar') ?? 'tonal';
        toggleStage?.querySelectorAll<HTMLElement>('[data-btn-toggle-sample]').forEach((el) => {
          el.setAttribute('data-mn-variant', variant);
        });
      };
      toggleVarGroup?.addEventListener('change', onToggleVariant);

      return () => {
        group?.removeEventListener('change', onDensityChange);
        toggleVarGroup?.removeEventListener('change', onToggleVariant);
      };
    },
  },

  {
    slug: 'icon-buttons',
    title: 'Botones de icono',
    category: 'Acciones',
    icon: ICONS.favorite,
    summary: 'Botones compactos, solo con icono, para acciones secundarias.',
    keywords: ['icon-button', 'icon', 'icono', 'botones de icono', 'narrow', 'wide', 'standard', 'filled', 'tonal', 'outlined', 'toggle', 'square', 'morph', 'densidad'],
    cssModule: 'button.min.css',
    cardPreview: `
      <div class="mn-row mn-gap-2 mn-justify-center" style="align-items: center; flex-wrap: nowrap">
        <span class="mn-button mn-icon-button" data-mn-variant="outlined" data-mn-size="s">${icon(ICONS.settings, 24)}</span>
        <span class="mn-button mn-icon-button" data-mn-variant="tonal" data-mn-size="s">${icon(ICONS.edit, 24)}</span>
        <span class="mn-button mn-icon-button" data-mn-variant="filled" data-mn-size="s" data-mn-width="wide">${icon(ICONS.arrowForward, 24)}</span>
      </div>
    `,
    heroPreview: '',
        overview: {
      introLead:
        'Un botón de icono resume una acción conocida en un solo símbolo, ideal cuando falta espacio.',
      introFigure: {
        preview: `
          <div class="doc-mini-app" style="max-inline-size: 356px; border-radius: 16px; background: light-dark(#ffffff, var(--mn-color-surface-container-low)); border: 1px solid color-mix(in srgb, var(--mn-color-outline-variant) 42%, transparent)">
            <div class="mn-row mn-gap-3" style="padding: 14px; align-items: center; flex-wrap: nowrap">
              <div id="cmp-ibtn-player-cover" style="inline-size: 84px; block-size: 84px; border-radius: 12px; overflow: hidden; flex-shrink: 0; position: relative; background: #1e1732">
                ${mediaImg('vinylTurntable', '')}
              </div>
              <div class="mn-stack" style="gap: 8px; flex: 1 1 auto; min-inline-size: 0">
                <div class="mn-row mn-justify-between" style="align-items: flex-start; gap: 6px; flex-wrap: nowrap">
                  <div class="mn-stack" style="gap: 1px; min-inline-size: 0">
                    <strong id="cmp-ibtn-player-title" class="mn-title-small mn-emphasized mn-truncate">Luz de medianoche</strong>
                    <span id="cmp-ibtn-player-artist" class="mn-label-small mn-text-muted mn-truncate">Orquesta del Sur</span>
                  </div>
                  <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" data-mn-size="xs" data-doc-toggle aria-pressed="true" aria-label="Favorito">${toggleGlyph(ICONS.favorite, 20)}</button>
                </div>
                <div class="mn-stack" style="gap: 3px">
                  <div id="cmp-ibtn-player-bar" class="mn-progress" style="--mn-progress-value: 0.34" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="34" aria-label="Progreso de reproducción">
                    <div class="mn-progress-active"></div>
                    <div class="mn-progress-track"></div>
                  </div>
                  <div class="mn-row mn-justify-between mn-label-small mn-text-muted" style="font-size: 0.68rem; font-variant-numeric: tabular-nums">
                    <span id="cmp-ibtn-player-time">1:24</span>
                    <span>4:08</span>
                  </div>
                </div>
                <div class="mn-row mn-gap-1" style="align-items: center; justify-content: center; flex-wrap: nowrap">
                  <button id="cmp-ibtn-player-prev" type="button" class="mn-button mn-icon-button" data-mn-variant="standard" data-mn-size="xs" aria-label="Pista anterior">${icon(ICONS.skipPrevious, 20)}</button>
                  <button id="cmp-ibtn-player-play" type="button" class="mn-button mn-icon-button" data-mn-variant="filled" data-mn-size="s" data-mn-width="wide" data-playing="false" aria-label="Reproducir">${icon(ICONS.play, 24)}</button>
                  <button id="cmp-ibtn-player-next" type="button" class="mn-button mn-icon-button" data-mn-variant="standard" data-mn-size="xs" aria-label="Pista siguiente">${icon(ICONS.skipNext, 20)}</button>
                </div>
              </div>
            </div>
          </div>
        `,
        caption: 'Reproducir destaca; anterior, siguiente y favorito acompañan.',
      },
      highlights: [
        'Cuatro estilos por énfasis: filled, tonal, outlined y standard.',
        'Cinco tamaños y tres anchos, con forma redonda o cuadrada.',
        'Como toggle, el icono pasa de contorno a relleno.',
        'Siempre lleva un nombre accesible, porque no hay texto a la vista.',
      ],
      examples: [
        {
          id: 'cmp-ibtn-variants',
          title: 'Variantes',
          description: 'Cuatro estilos de mayor a menor énfasis, según lo que pese cada acción.',
          preview: markedRow(
            [
              marked(1, iconBtn('Editar', ICONS.edit, { variant: 'filled', size: 'm' })),
              marked(2, iconBtn('Compartir', ICONS.share, { variant: 'tonal', size: 'm' })),
              marked(3, iconBtn('Descargar', ICONS.download, { variant: 'outlined', size: 'm' })),
              marked(4, iconBtn('Más opciones', ICONS.moreVert, { size: 'm' })),
            ],
            '24px 32px',
          ),
          legend: [
            { num: 1, label: 'Filled', detail: '· la acción principal' },
            { num: 2, label: 'Tonal', detail: '· una alternativa destacada' },
            { num: 3, label: 'Outlined', detail: '· una acción secundaria' },
            { num: 4, label: 'Standard', detail: '· barras, listas y menús' },
          ],
          code: `<button class="mn-button mn-icon-button" data-mn-variant="filled" aria-label="Editar">
  <svg>...</svg>
</button>

<button class="mn-button mn-icon-button" data-mn-variant="tonal" aria-label="Compartir">
  <svg>...</svg>
</button>

<button class="mn-button mn-icon-button" data-mn-variant="outlined" aria-label="Descargar">
  <svg>...</svg>
</button>

<button class="mn-button mn-icon-button" aria-label="Más opciones">
  <svg>...</svg>
</button>`,
        },
        {
          id: 'cmp-ibtn-sizes',
          title: 'Tamaños',
          description: 'De XS a XL, el icono crece con el botón: de 20 a 40 px.',
          preview: markedRow(
            (
              [
                ['xs', '32px'],
                ['s', '40px'],
                ['m', '56px'],
                ['l', '96px'],
                ['xl', '136px'],
              ] as const
            ).map(([size, px], i) =>
              marked(
                i + 1,
                iconBtn('Hacer foto', ICONS.camera, { variant: 'filled', size }),
                `<span class="mn-label-small mn-text-muted" style="font-variant-numeric: tabular-nums">${px}</span>`,
              ),
            ),
            '22px 28px',
            'center',
          ),
          legend: [
            { num: 1, label: 'XS', detail: '· listas y barras compactas' },
            { num: 2, label: 'S', detail: '· el tamaño habitual' },
            { num: 3, label: 'M', detail: '· tarjetas y controles frecuentes' },
            { num: 4, label: 'L', detail: '· un control destacado' },
            { num: 5, label: 'XL', detail: '· el disparador de la cámara' },
          ],
          code: `<!-- xs, s, m, l o xl -->
<button
  class="mn-button mn-icon-button"
  data-mn-variant="filled"
  data-mn-size="xl"
  aria-label="Hacer foto"
>
  <svg>...</svg>
</button>`,
        },
        {
          id: 'cmp-ibtn-widths',
          title: 'Ancho',
          description: 'El mismo alto con tres anchos. Cambia el tamaño para compararlos.',
          preview: markedRow(
            (
              [
                ['narrow', 'Estrecho', '64px'],
                ['default', 'Normal', '96px'],
                ['wide', 'Ancho', '128px'],
              ] as const
            ).map(([width, name, px], i) =>
              marked(
                i + 1,
                iconBtn(name, ICONS.share, {
                  variant: 'tonal',
                  size: 'l',
                  ...(width === 'default' ? {} : { width }),
                  attrs: `id="cmp-ibtn-w-${width}"`,
                }),
                `<span id="cmp-ibtn-w-${width}-lbl" class="mn-label-small mn-text-muted" style="font-variant-numeric: tabular-nums">${px}</span>`,
              ),
            ),
            '24px 28px',
            'center',
          ),
          legend: [
            { num: 1, label: 'Estrecho', detail: '· cabe en barras densas' },
            { num: 2, label: 'Normal', detail: '· tan ancho como alto' },
            { num: 3, label: 'Ancho', detail: '· más presencia, mismo alto' },
          ],
          controls: `
            <div class="mn-row mn-gap-2" style="align-items: center; flex-wrap: wrap">
              <span class="mn-label-medium">Tamaño</span>
              <div id="cmp-ibtn-width-size-group" class="mn-button-group" data-mn-variant="connected" data-mn-selection-required data-mn-size="xs" role="group" aria-label="Tamaño para comparar anchos">
                ${(['xs', 's', 'm', 'l', 'xl'] as const)
                  .map((size) => `<button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" data-ibtn-size="${size}" aria-pressed="${size === 'l'}">${size.toUpperCase()}</button>`)
                  .join('')}
              </div>
            </div>
          `,
          code: `<!-- narrow o wide -->
<button
  class="mn-button mn-icon-button"
  data-mn-variant="tonal"
  data-mn-size="l"
  data-mn-width="wide"
  aria-label="Compartir"
>
  <svg>...</svg>
</button>`,
        },
        {
          id: 'cmp-ibtn-shape',
          title: 'Forma',
          description: 'Redondo o cuadrado en reposo. Mantén pulsado uno y sus esquinas se cierran.',
          preview: markedRow(
            [
              marked(1, iconBtn('Guardar', ICONS.bookmark, { variant: 'filled', size: 'l' })),
              marked(2, iconBtn('Guardar', ICONS.bookmark, { variant: 'filled', size: 'l', square: true })),
            ],
            '24px 32px',
          ),
          legend: [
            { num: 1, label: 'Redondo', detail: '· la forma de partida' },
            { num: 2, label: 'Cuadrado', detail: '· combina con fotos y tarjetas' },
          ],
          code: `<button
  class="mn-button mn-icon-button"
  data-mn-variant="filled"
  data-mn-size="l"
  data-mn-shape="square"
  aria-label="Guardar"
>
  <svg>...</svg>
</button>`,
        },
        {
          id: 'cmp-ibtn-toggle',
          title: 'Selección',
          description: 'El símbolo cambia con el estado: de contorno a relleno, o de reproducir a pausar. Púlsalos.',
          preview: markedRow(
            [
              marked(1, iconBtn('Favorito', ICONS.favorite, { variant: 'tonal', size: 'm', attrs: 'data-doc-toggle aria-pressed="false"', glyph: toggleGlyph(ICONS.favorite, 24) })),
              marked(2, iconBtn('Favorito', ICONS.favorite, { variant: 'tonal', size: 'm', attrs: 'data-doc-toggle aria-pressed="true"', glyph: toggleGlyph(ICONS.favorite, 24) })),
              marked(3, iconBtn('Reproducir', ICONS.play, { variant: 'tonal', size: 'm', width: 'wide', attrs: 'data-doc-toggle aria-pressed="false"', glyph: toggleGlyph(ICONS.play, 24, ICONS.pause) })),
            ],
            '24px 32px',
          ),
          legend: [
            { num: 1, label: 'Sin seleccionar', detail: '· contorno, forma redonda' },
            { num: 2, label: 'Seleccionado', detail: '· relleno, forma cuadrada' },
            { num: 3, label: 'Dos símbolos', detail: '· reproducir y pausar' },
          ],
          code: `<button class="mn-button mn-icon-button" aria-pressed="false" aria-label="Favorito">
  <!-- El icono de cada estado -->
  <svg data-mn-when="off">...</svg>
  <svg data-mn-when="on">...</svg>
</button>

<script>
  const button = document.querySelector('.mn-icon-button');

  button.addEventListener('click', () => {
    button.ariaPressed = String(button.ariaPressed !== 'true');
  });
</script>`,
        },
        {
          id: 'cmp-ibtn-states',
          title: 'Estados',
          description: 'Una foto se descarga, espera o se borra: el botón muestra cada situación.',
          preview: markedRow(
            [
              marked(1, iconBtn('Descargar', ICONS.download, { variant: 'filled', size: 'm' })),
              marked(2, iconBtn('Descargando', ICONS.download, { variant: 'filled', size: 'm', attrs: 'aria-busy="true"' })),
              marked(3, iconBtn('Descarga no disponible', ICONS.download, { variant: 'filled', size: 'm', attrs: 'disabled' })),
              marked(4, iconBtn('Eliminar', ICONS.delete, { variant: 'error', size: 'm' })),
            ],
            '24px 32px',
          ),
          legend: [
            { num: 1, label: 'Habilitado', detail: '· listo para pulsar' },
            { num: 2, label: 'Cargando', detail: '· la descarga está en curso' },
            { num: 3, label: 'Deshabilitado', detail: '· no hay nada que descargar' },
            { num: 4, label: 'Error', detail: '· borra la foto' },
          ],
          code: `<!-- Cargando -->
<button class="mn-button mn-icon-button" aria-busy="true" aria-label="Descargar">
  <svg>...</svg>
</button>

<!-- Deshabilitado -->
<button class="mn-button mn-icon-button" disabled aria-label="Descargar">
  <svg>...</svg>
</button>

<!-- Error -->
<button class="mn-button mn-icon-button" data-mn-variant="error" aria-label="Eliminar">
  <svg>...</svg>
</button>`,
        },
      ],
      guidelines: [
        {
          kind: 'do',
          title: 'Símbolos que se entienden solos',
          caption: 'Elige iconos conocidos, ponles un nombre accesible y muéstralo en un tooltip.',
          preview: appCard(
            `${mediaRow(
              'coastalSunset',
              'Cala al atardecer',
              'Foto · 4,2 MB',
              `<span class="mn-row mn-gap-1" style="flex-wrap: nowrap; flex-shrink: 0">${iconBtn('Compartir', ICONS.share, { size: 'xs' })}${iconBtn('Editar', ICONS.edit, { size: 'xs' })}${iconBtn('Descargar', ICONS.download, { variant: 'tonal', size: 'xs' })}</span>`,
            )}
            <div class="mn-row" style="justify-content: flex-end; margin-block-start: -6px"><span class="doc-mini-popover doc-mini-popover--plain" role="tooltip">Descargar</span></div>`,
            { width: 344 },
          ),
        },
        {
          kind: 'dont',
          title: 'Filas de iconos ambiguos',
          caption: 'Si hay que adivinar qué hace cada uno, usa etiquetas o llévalos a un menú.',
          preview: appCard(
            `${mediaRow('coastalSunset', 'Cala al atardecer', 'Foto · 4,2 MB')}
            <div class="mn-row mn-gap-1" style="flex-wrap: nowrap; justify-content: space-between">
              ${[ICONS.sparkles, ICONS.tune, ICONS.layers, ICONS.grid, ICONS.shapes, ICONS.shield, ICONS.speed].map((path, i) => iconBtn(`Acción ${i + 1}`, path, { variant: 'filled', size: 'xs' })).join('')}
            </div>`,
            { width: 344 },
          ),
        },
        {
          kind: 'do',
          title: 'El icono cuenta el estado',
          caption: 'Cambia el símbolo al alternar, para que el estado no dependa solo del color.',
          preview: appCard(
            `${mediaRow(
              'oceanWaves',
              'Brisa nocturna',
              '<span id="cmp-ibtn-guide-status">01:42 · En pausa</span>',
              iconBtn('Favorito', ICONS.favorite, { size: 'xs', attrs: 'data-doc-toggle aria-pressed="false"', glyph: toggleGlyph(ICONS.favorite, 20) }),
            )}
            <div class="mn-row mn-gap-2" style="align-items: center; justify-content: center; flex-wrap: nowrap">
              ${iconBtn('Anterior', ICONS.skipPrevious)}
              ${iconBtn('Reproducir', ICONS.play, { variant: 'filled', width: 'wide', attrs: 'id="cmp-ibtn-guide-play" data-playing="false"' })}
              ${iconBtn('Siguiente', ICONS.skipNext)}
            </div>`,
          ),
        },
        {
          kind: 'caution',
          title: 'Iconos sobre una foto',
          caption: 'Sin contenedor, el icono se pierde en la imagen. Usa tonal o filled para asegurar el contraste.',
          preview: `
            <div class="doc-mini-app" style="max-inline-size: 312px; border-radius: 18px; overflow: hidden; background: var(--doc-demo-card)">
              <div class="doc-mini-media" style="border-radius: 0; aspect-ratio: 16 / 7">
                ${mediaImg('coastalSunset', '')}
                <div class="mn-row mn-justify-between" style="inline-size: 100%; padding: 12px 16px; box-sizing: border-box; align-items: center">
                  <span class="mn-button mn-icon-button" data-mn-variant="standard" data-mn-size="s" aria-hidden="true">${icon(ICONS.favorite, 24)}</span>
                  <span class="mn-button mn-icon-button" data-mn-variant="tonal" data-mn-size="s" aria-hidden="true">${icon(ICONS.favorite, 24)}</span>
                </div>
              </div>
              <div class="mn-row mn-justify-between mn-label-medium" style="padding: 10px 16px">
                <span class="mn-text-muted">Sin contenedor</span>
                <span>Con contenedor</span>
              </div>
            </div>
          `,
        },
      ],
    },
    develop: {
      intro: 'Es un `.mn-button` con otra clase, `.mn-icon-button`. Como no tiene texto, su nombre va en `aria-label`.',
      usageTabs: [
        {
          label: 'HTML',
          lang: 'HTML',
          code: `<button class="mn-button mn-icon-button" aria-label="Buscar">
  <svg>...</svg>
</button>`,
        },
      ],
      examples: [
        {
          title: 'Con su nombre a la vista',
          description: 'Un tooltip lo enseña al pasar el cursor, con el foco o al mantener pulsado.',
          lang: 'HTML',
          code: `<button class="mn-button mn-icon-button" aria-label="Descargar">
  <svg>...</svg>
</button>
<mn-tooltip>Descargar</mn-tooltip>`,
        },
        {
          title: 'En React',
          description: 'Lo mismo, con `Tooltip`.',
          lang: 'TSX',
          code: `import { Icon, IconButton, Tooltip } from '@moni-labs/ui-react';

export function DownloadButton({ onDownload }: { onDownload: () => void }) {
  return (
    <Tooltip
      trigger={
        <IconButton label="Descargar" onClick={onDownload}>
          <Icon name="download" />
        </IconButton>
      }
    >
      Descargar
    </Tooltip>
  );
}`,
        },
        {
          title: 'En Vue',
          description: 'Un botón que recuerda si está elegido.',
          lang: 'VUE',
          code: `<script setup lang="ts">
import { Icon, IconButton } from '@moni-labs/ui-vue';
import { ref } from 'vue';

const favorite = ref(false);
</script>

<template>
  <IconButton label="Favorito" :pressed="favorite" @click="favorite = !favorite">
    <Icon name="favorite" />
  </IconButton>
</template>`,
        },
      ],
      attributes: [
        { name: '.mn-icon-button', type: 'clase', description: 'Junto a `.mn-button`, en un `<button>` o en un `<a>`.' },
        { name: 'aria-label', type: 'texto', description: 'Lo que hace. Hace falta siempre.' },
        { name: 'data-mn-variant', type: '"standard" | "filled" | "tonal" | "outlined" | "error"', defaultVal: '"standard"', description: 'Cuánto destaca. `standard` no tiene fondo.' },
        { name: 'data-mn-size', type: '"xs" | "s" | "m" | "l" | "xl"', defaultVal: '"s"', description: 'Mide 32, 40, 56, 96 o 136px de alto.' },
        { name: 'data-mn-width', type: '"narrow" | "wide"', description: 'Más estrecho o más ancho. Sin él, es tan ancho como alto.' },
        { name: 'data-mn-shape', type: '"round" | "square"', defaultVal: '"round"', description: 'Sus esquinas en reposo.' },
        { name: 'data-mn-shape-motion', type: '"spatial" | "effects"', defaultVal: '"spatial"', description: 'Curva de sus esquinas al cambiar: `effects` cambia sin rebote.' },
        { name: 'aria-pressed', type: '"true" | "false"', description: 'Lo convierte en un botón que se queda elegido. Al estarlo cambia de color y de forma. Lo cambia tu página.' },
        { name: 'data-mn-when', type: '"on" | "off"', description: 'En un icono del botón. Con `on` solo se ve cuando está elegido; con `off`, el resto del tiempo.' },
        { name: 'aria-busy', type: '"true"', description: 'Está ocupado: el indicador de carga ocupa el lugar de su icono.' },
        { name: 'disabled', type: 'booleano', description: 'No se puede usar, y el teclado se lo salta.' },
        { name: 'aria-disabled', type: '"true"', description: 'No se puede usar, pero el teclado llega a él. Sirve para explicar por qué.' },
      ],
      notes: [
        'El icono puede ser de cualquier colección: toma el tamaño y el color del botón.',
        'El JavaScript es opcional, el mismo de los botones.',
        'Si importas el CSS por componentes: button.min.css, y progress.min.css para los botones ocupados.',
      ],
    },
    specs: {
      anatomy: {
        title: 'Anatomía de un botón de icono S',
        caption: 'Sus tres anchos. Responde en 48 × 48px, que es la línea de puntos.',
        markup: `<svg viewBox="-28 3 640 210" role="img" aria-label="Tres botones de icono de 40px de alto y de 32, 40 y 52px de ancho">
          <rect x="224" y="64" width="96" height="96" rx="16" fill="none" stroke="var(--mn-color-primary)" stroke-dasharray="5 4" stroke-width="1.5" opacity="0.78" />
          <rect x="132" y="72" width="64" height="80" rx="32" fill="var(--mn-color-secondary-container)" />
          <rect x="232" y="72" width="80" height="80" rx="40" fill="var(--mn-color-primary)" />
          <rect x="348" y="72" width="104" height="80" rx="40" fill="var(--mn-color-secondary-container)" />
          <g transform="translate(148 96) scale(1.33)" fill="var(--mn-color-on-secondary-container)"><path d="${ICONS.edit}" /></g>
          <g transform="translate(256 96) scale(1.33)" fill="var(--mn-color-on-primary)"><path d="${ICONS.edit}" /></g>
          <g transform="translate(384 96) scale(1.33)" fill="var(--mn-color-on-secondary-container)"><path d="${ICONS.edit}" /></g>
          <g stroke="var(--mn-color-on-surface-variant)" stroke-width="1.3">
            <path d="M132 164v10M196 164v10M132 170h64" />
            <path d="M232 164v10M312 164v10M232 170h80" />
            <path d="M348 164v10M452 164v10M348 170h104" />
          </g>
          <g fill="var(--mn-color-on-surface)" font-family="var(--mn-font-mono)" font-size="12" font-weight="600" text-anchor="middle">
            <text x="164" y="194">32px</text>
            <text x="272" y="194">40px</text>
            <text x="400" y="194">52px</text>
          </g>
          <line x1="104" y1="72" x2="104" y2="152" stroke="var(--mn-color-on-surface)" stroke-width="1.5" />
          <line x1="98" y1="72" x2="110" y2="72" stroke="var(--mn-color-on-surface)" stroke-width="1.5" />
          <line x1="98" y1="152" x2="110" y2="152" stroke="var(--mn-color-on-surface)" stroke-width="1.5" />
          <text x="90" y="116" text-anchor="end" fill="var(--mn-color-on-surface)" font-family="var(--mn-font-mono)" font-size="12" font-weight="600">40px</text>
          <line x1="482" y1="64" x2="482" y2="160" stroke="var(--mn-color-primary)" stroke-width="1.5" />
          <line x1="476" y1="64" x2="488" y2="64" stroke="var(--mn-color-primary)" stroke-width="1.5" />
          <line x1="476" y1="160" x2="488" y2="160" stroke="var(--mn-color-primary)" stroke-width="1.5" />
          <text x="494" y="116" fill="var(--mn-color-primary)" font-family="var(--mn-font-mono)" font-size="12" font-weight="600">48px</text>
          <line x1="272" y1="42" x2="272" y2="96" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.2" />
          <circle cx="272" cy="30" r="11" fill="var(--mn-color-on-surface)" />
          <text x="272" y="34" text-anchor="middle" fill="var(--mn-color-surface)" font-family="var(--mn-font-plain)" font-size="11" font-weight="700">1</text>
          <line x1="400" y1="42" x2="400" y2="72" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.2" />
          <circle cx="400" cy="30" r="11" fill="var(--mn-color-on-surface)" />
          <text x="400" y="34" text-anchor="middle" fill="var(--mn-color-surface)" font-family="var(--mn-font-plain)" font-size="11" font-weight="700">2</text>
          <line x1="482" y1="42" x2="482" y2="64" stroke="var(--mn-color-primary)" stroke-width="1.2" />
          <circle cx="482" cy="30" r="11" fill="var(--mn-color-on-surface)" />
          <text x="482" y="34" text-anchor="middle" fill="var(--mn-color-surface)" font-family="var(--mn-font-plain)" font-size="11" font-weight="700">3</text>
        </svg>`,
        parts: [
          { num: 1, label: 'Icono', detail: '· de 24px' },
          { num: 2, label: 'Fondo', detail: '· de 32, 40 o 52px de ancho' },
          { num: 3, label: 'Zona que responde', detail: '· de 48 × 48px' },
        ],
      },
      measurements: [
        { property: 'XS', tokenOrAttr: 'data-mn-size="xs"', value: '32px', note: 'De ancho, 28, 32 o 40px. Icono de 20px' },
        { property: 'S', tokenOrAttr: 'data-mn-size="s"', value: '40px', note: 'De ancho, 32, 40 o 52px. Icono de 24px' },
        { property: 'M', tokenOrAttr: 'data-mn-size="m"', value: '56px', note: 'De ancho, 48, 56 o 72px. Icono de 24px' },
        { property: 'L', tokenOrAttr: 'data-mn-size="l"', value: '96px', note: 'De ancho, 64, 96 o 128px. Icono de 32px' },
        { property: 'XL', tokenOrAttr: 'data-mn-size="xl"', value: '136px', note: 'De ancho, 104, 136 o 184px. Icono de 40px' },
        { property: 'Borde del estilo outlined', tokenOrAttr: 'data-mn-variant="outlined"', value: '1px', note: 'En L, 2px. En XL, 3px' },
        { property: 'Zona que responde', tokenOrAttr: '--mn-touch-target', value: '48px', note: 'Como mínimo, de alto y de ancho' },
      ],
      tokens: [
        { property: 'Standard', tokenOrAttr: '--mn-color-on-surface-variant', value: 'icono' },
        { property: 'Filled', tokenOrAttr: '--mn-color-primary / --mn-color-on-primary', value: 'fondo / icono' },
        { property: 'Tonal', tokenOrAttr: '--mn-color-secondary-container / --mn-color-on-secondary-container', value: 'fondo / icono' },
        { property: 'Outlined', tokenOrAttr: '--mn-color-outline-variant / --mn-color-on-surface-variant', value: 'borde / icono' },
        { property: 'Error', tokenOrAttr: '--mn-color-error / --mn-color-on-error', value: 'fondo / icono' },
        { property: 'Esquinas, cuadrado', tokenOrAttr: '--mn-shape-md', value: '12px', note: 'En M, 16px. En L y XL, 28px' },
        { property: 'Esquinas, al pulsar', tokenOrAttr: '--mn-shape-sm', value: '8px', note: 'En M, 12px. En L y XL, 16px' },
        { property: 'Movimiento', tokenOrAttr: '--mn-motion-spatial-fast', value: '326 ms', note: 'El cambio de forma y de color' },
      ],
      states: [
        { property: 'Al pasar el cursor y al pulsar', tokenOrAttr: ':hover / :active', value: '8% / 10%', note: 'Del color del icono' },
        { property: 'Con el foco', tokenOrAttr: ':focus-visible', value: '3px', note: 'Un anillo, a 2px del botón' },
        { property: 'Sin elegir', tokenOrAttr: '--mn-color-surface-container', value: 'fondo', note: 'El de filled. Los demás no cambian' },
        { property: 'Elegido, standard y filled', tokenOrAttr: '--mn-color-primary', value: 'icono / fondo' },
        { property: 'Elegido, tonal', tokenOrAttr: '--mn-color-secondary', value: 'fondo' },
        { property: 'Elegido, outlined', tokenOrAttr: '--mn-color-inverse-surface', value: 'fondo' },
        { property: 'Deshabilitado', tokenOrAttr: ':disabled', value: '10% / 38%', note: 'El fondo y el icono, de --mn-color-on-surface' },
        { property: 'Alto contraste', tokenOrAttr: 'forced-colors', value: 'borde', note: 'El elegido va relleno, y el deshabilitado, en gris' },
      ],
    },
    accessibility: {
      keyboard: [
        { keys: 'Tabulador', action: 'Va al botón. Se salta el que tiene `disabled`, pero no el que tiene `aria-disabled`.' },
        { keys: 'Enter / Espacio', action: 'Lo pulsa.' },
      ],
      focus: ['Un anillo de 3px rodea el botón. En el de error, es del color de error.'],
      aria: [
        { part: 'Botón de icono', role: 'button', attributes: 'aria-label', state: '“Compartir”' },
        { part: 'Botón que se queda elegido', role: 'button', attributes: 'aria-pressed', state: 'true / false' },
        { part: 'Botón ocupado', role: 'button', attributes: 'aria-busy', state: 'true' },
      ],
      touchAndContrast: [
        'Responde en 48 × 48px como mínimo, aunque sea más pequeño.',
        'Los pequeños necesitan sitio entre ellos para no pulsar el de al lado: júntalos en un `.mn-button-group`.',
        'El icono tiene un contraste de 3:1 o más con los colores del tema.',
      ],
      reducedMotion: 'Con prefers-reduced-motion, la forma cambia sin movimiento. El indicador de carga se queda quieto y se atenúa despacio.',
      verified: ['Contraste, nombres y tamaños en claro, en oscuro y en alto contraste (scripts/qa-a11y.ts).'],
      considerations: [
        'No basta con `title`: en una pantalla táctil no se ve.',
        'No cambies el nombre de un botón que se queda elegido: `aria-pressed` ya dice si lo está.',
        'Si no se queda elegido pero cambia de símbolo, como reproducir y pausar, cambia también su nombre.',
      ],
    },
    knownIssues: [],

        mount: (container) => {
      const isEn = () => (document.documentElement.lang || '').toLowerCase().startsWith('en');

      const bindPlayAction = (btn: HTMLButtonElement | null, size = 24, onToggle?: (playing: boolean) => void) => {
        if (!btn) return () => {};
        const onClick = () => {
          const next = btn.getAttribute('data-playing') !== 'true';
          const en = isEn();
          btn.setAttribute('data-playing', String(next));
          if (next) btn.setAttribute('data-mn-shape', 'square');
          else btn.removeAttribute('data-mn-shape');
          btn.innerHTML = icon(next ? ICONS.pause : ICONS.play, size);
          btn.setAttribute('aria-label', en ? (next ? 'Pause' : 'Play') : next ? 'Pausar' : 'Reproducir');
          onToggle?.(next);
        };
        btn.addEventListener('click', onClick);
        return () => btn.removeEventListener('click', onClick);
      };

      // Intro interactive music player
      const tracks = [
        { esTitle: 'Luz de medianoche', enTitle: 'Midnight pulse', esArtist: 'Orquesta del Sur', enArtist: 'Velvet North', pct: 34, time: '1:24', cover: MEDIA.vinylTurntable },
        { esTitle: 'Brisa costera', enTitle: 'Coastal drift', esArtist: 'Trío Atlántico', enArtist: 'Atlantic Trio', pct: 58, time: '2:22', cover: MEDIA.oceanWaves },
        { esTitle: 'Eco solar', enTitle: 'Solar echo', esArtist: 'Norte Sintético', enArtist: 'Synth North', pct: 18, time: '0:44', cover: MEDIA.forestTrail },
      ] as const;
      let trackIdx = 0;
      const pCoverImg = container.querySelector<HTMLImageElement>('#cmp-ibtn-player-cover img');
      const pTitle = container.querySelector<HTMLElement>('#cmp-ibtn-player-title');
      const pArtist = container.querySelector<HTMLElement>('#cmp-ibtn-player-artist');
      const pBar = container.querySelector<HTMLElement>('#cmp-ibtn-player-bar');
      const pTime = container.querySelector<HTMLElement>('#cmp-ibtn-player-time');
      const pPrev = container.querySelector<HTMLButtonElement>('#cmp-ibtn-player-prev');
      const pNext = container.querySelector<HTMLButtonElement>('#cmp-ibtn-player-next');
      const syncTrack = () => {
        const tr = tracks[trackIdx]!;
        const en = isEn();
        if (pCoverImg) pCoverImg.src = tr.cover;
        if (pTitle) pTitle.textContent = en ? tr.enTitle : tr.esTitle;
        if (pArtist) pArtist.textContent = en ? tr.enArtist : tr.esArtist;
        if (pBar) {
          pBar.style.setProperty('--mn-progress-value', String(tr.pct / 100));
          pBar.setAttribute('aria-valuenow', String(tr.pct));
        }
        if (pTime) pTime.textContent = tr.time;
      };
      const onPrev = () => {
        trackIdx = (trackIdx + tracks.length - 1) % tracks.length;
        syncTrack();
      };
      const onNext = () => {
        trackIdx = (trackIdx + 1) % tracks.length;
        syncTrack();
      };
      pPrev?.addEventListener('click', onPrev);
      pNext?.addEventListener('click', onNext);
      const disposeIntroPlay = bindPlayAction(container.querySelector<HTMLButtonElement>('#cmp-ibtn-player-play'), 24);

      // Widths size switcher (defaults to L)
      const widthGroup = container.querySelector<HTMLElement>('#cmp-ibtn-width-size-group');
      const bNarrow = container.querySelector<HTMLElement>('#cmp-ibtn-w-narrow');
      const bDefault = container.querySelector<HTMLElement>('#cmp-ibtn-w-default');
      const bWide = container.querySelector<HTMLElement>('#cmp-ibtn-w-wide');
      const lNarrow = container.querySelector<HTMLElement>('#cmp-ibtn-w-narrow-lbl');
      const lDefault = container.querySelector<HTMLElement>('#cmp-ibtn-w-default-lbl');
      const lWide = container.querySelector<HTMLElement>('#cmp-ibtn-w-wide-lbl');
      const widthSpecs: Record<string, readonly [narrow: number, normal: number, wide: number]> = {
        xs: [28, 32, 40],
        s: [32, 40, 52],
        m: [48, 56, 72],
        l: [64, 96, 128],
        xl: [104, 136, 184],
      };
      const onWidthChange = (e: Event) => {
        const btn = (e as CustomEvent<{ button: HTMLElement }>).detail?.button;
        const size = btn?.getAttribute('data-ibtn-size') ?? 'l';
        const [narrow, normal, wide] = widthSpecs[size] ?? widthSpecs.l!;
        for (const el of [bNarrow, bDefault, bWide]) el?.setAttribute('data-mn-size', size);
        if (lNarrow) lNarrow.textContent = `${narrow}px`;
        if (lDefault) lDefault.textContent = `${normal}px`;
        if (lWide) lWide.textContent = `${wide}px`;
      };
      widthGroup?.addEventListener('change', onWidthChange);

      // Guideline player
      const guideStatus = container.querySelector<HTMLElement>('#cmp-ibtn-guide-status');
      const disposeGuidePlay = bindPlayAction(container.querySelector<HTMLButtonElement>('#cmp-ibtn-guide-play'), 24, (playing) => {
        if (!guideStatus) return;
        guideStatus.textContent = isEn()
          ? (playing ? '01:42 · Playing' : '01:42 · Paused')
          : (playing ? '01:42 · Reproduciendo' : '01:42 · En pausa');
      });

      return () => {
        widthGroup?.removeEventListener('change', onWidthChange);
        pPrev?.removeEventListener('click', onPrev);
        pNext?.removeEventListener('click', onNext);
        disposeIntroPlay();
        disposeGuidePlay();
      };
    },
  },
];
