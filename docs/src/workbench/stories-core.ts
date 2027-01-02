import {
  clearSnackbars,
  confirmDialog,
  enhanceBottomSheet,
  enhanceButtonGroup,
  enhanceContextMenu,
  enhanceList,
  enhanceMorph,
  enhanceSideSheet,
  enhanceSplitButton,
  enhanceTabs,
  enhanceToolbar,
  enhanceTooltip,
  type OpenDetail,
  showSnackbar,
} from '@moni-labs/ui';
import { computeFabMenuStagger } from '@moni-labs/ui/internal';
import { kb } from '../docs/facts.ts';
import { ICONS, icon } from '../icons.ts';
import { cell, section, type ComponentStory } from './types.ts';

function esc(value: unknown): string {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]!));
}

let fabMenuSeq = 0;
function nextFabMenuId(base: string): string {
  fabMenuSeq += 1;
  return `${base}-${fabMenuSeq}`;
}

export const CORE_STORIES: readonly ComponentStory[] = [
  /* ==========================================================================
   * 1. BUTTON
   * ========================================================================== */
  {
    id: 'button',
    title: 'Button',
    category: 'Acciones',
    description: '5 variantes × 5 tamaños XS–XL × round/square × toggle × disabled/soft-disabled × ripple origin.',
    knobs: [
      { type: 'select', key: 'variant', label: 'Variante', options: ['filled', 'tonal', 'elevated', 'outlined', 'text'], defaultValue: 'filled' },
      { type: 'select', key: 'size', label: 'Tamaño', options: ['xs', 's', 'm', 'l', 'xl'], defaultValue: 'm' },
      { type: 'select', key: 'shape', label: 'Forma', options: ['round', 'square'], defaultValue: 'round' },
      { type: 'boolean', key: 'icon', label: 'Con ícono', defaultValue: true },
      { type: 'boolean', key: 'toggle', label: 'Toggle pressed', defaultValue: false },
      { type: 'boolean', key: 'disabled', label: 'Disabled', defaultValue: false },
      { type: 'boolean', key: 'softDisabled', label: 'Soft-disabled', defaultValue: false },
    ],
    renderInteractive(host, ctx) {
      const s = section('Interactive', '', 'button-interactive');
      const row = document.createElement('div');
      row.className = 'wb-row';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mn-button';
      btn.setAttribute('data-qa', 'button-primary');
      btn.setAttribute('data-mn-variant', String(ctx.knobs.variant));
      btn.setAttribute('data-mn-size', String(ctx.knobs.size));
      if (ctx.knobs.shape === 'square') btn.setAttribute('data-mn-shape', 'square');
      if (ctx.knobs.disabled) btn.disabled = true;
      if (ctx.knobs.softDisabled) btn.setAttribute('aria-disabled', 'true');
      if (ctx.knobs.toggle) btn.setAttribute('aria-pressed', 'true');
      btn.innerHTML = `${ctx.knobs.icon ? icon(ICONS.sparkles) : ''}<span>Acción Expressive</span>`;
      btn.addEventListener('click', () => {
        if (btn.getAttribute('aria-disabled') === 'true') {
          ctx.log('button: soft-disabled bloqueó acción (pero permanece focusable)');
          return;
        }
        const cur = btn.getAttribute('aria-pressed');
        if (cur !== null) {
          const next = cur !== 'true';
          btn.setAttribute('aria-pressed', String(next));
          ctx.log(`button: toggle aria-pressed=${next}`);
        } else {
          ctx.log(`button: click (${ctx.knobs.variant}/${ctx.knobs.size})`);
        }
      });
      row.appendChild(btn);
      s.appendChild(row);
      host.appendChild(s);
    },
    renderMatrix(host, ctx) {
      const s1 = section('Variantes y estados', '', 'button-variants');
      const grid = document.createElement('div');
      grid.className = 'wb-col';
      for (const v of ['filled', 'tonal', 'elevated', 'outlined', 'text']) {
        grid.appendChild(
          cell(
            `variant="${v}"`,
            `
              <button type="button" class="mn-button" data-mn-variant="${v}" data-qa="btn-${v}">${icon(ICONS.sparkles)}Default</button>
              <button type="button" class="mn-button" data-mn-variant="${v}" data-mn-shape="square">${icon(ICONS.check)}Square</button>
              <button type="button" class="mn-button" data-mn-variant="${v}" aria-pressed="false" data-qa="btn-toggle-${v}">Toggle Off</button>
              <button type="button" class="mn-button" data-mn-variant="${v}" aria-pressed="true">Toggle On</button>
              <button type="button" class="mn-button" data-mn-variant="${v}" disabled>Disabled</button>
              <button type="button" class="mn-button" data-mn-variant="${v}" aria-disabled="true">Soft-disabled</button>
            `,
          ),
        );
      }
      grid.addEventListener('click', (e) => {
        const b = (e.target as Element).closest<HTMLButtonElement>('button[aria-pressed]');
        if (!b || b.disabled || b.getAttribute('aria-disabled') === 'true') return;
        const next = b.getAttribute('aria-pressed') !== 'true';
        b.setAttribute('aria-pressed', String(next));
        b.textContent = next ? 'Toggle On' : 'Toggle Off';
        ctx.log(`button matrix toggle: aria-pressed=${next}`);
      });
      s1.appendChild(grid);

      const s2 = section('Tamaños XS–XL', '', 'button-sizes');
      const row = document.createElement('div');
      row.className = 'wb-row';
      row.innerHTML = (['xs', 's', 'm', 'l', 'xl'] as const)
        .map(
          (sz) =>
            `<button type="button" class="mn-button" data-mn-variant="filled" data-mn-size="${sz}" data-qa="btn-size-${sz}">${icon(ICONS.sparkles)}Size ${sz.toUpperCase()}</button>`,
        )
        .join('');
      s2.appendChild(row);
      host.append(s1, s2);
    },
  },

  /* ==========================================================================
   * 2. ICON BUTTON
   * ========================================================================== */
  {
    id: 'icon-button',
    title: 'Icon Button',
    category: 'Acciones',
    description: '4 variantes × 3 anchos (narrow / default / wide) × 5 tamaños XS–XL × round/square × toggle.',
    knobs: [
      { type: 'select', key: 'variant', label: 'Variante', options: ['standard', 'filled', 'tonal', 'outlined'], defaultValue: 'tonal' },
      { type: 'select', key: 'size', label: 'Tamaño', options: ['xs', 's', 'm', 'l', 'xl'], defaultValue: 'm' },
      { type: 'select', key: 'width', label: 'Ancho', options: ['narrow', 'default', 'wide'], defaultValue: 'default' },
      { type: 'select', key: 'shape', label: 'Forma', options: ['round', 'square'], defaultValue: 'round' },
      { type: 'boolean', key: 'pressed', label: 'Pressed', defaultValue: false },
    ],
    renderInteractive(host, ctx) {
      const s = section('Interactive', '', 'icon-btn-interactive');
      const wAttr = ctx.knobs.width === 'default' ? '' : `data-mn-width="${ctx.knobs.width}"`;
      const shAttr = ctx.knobs.shape === 'square' ? 'data-mn-shape="square"' : '';
      const row = document.createElement('div');
      row.className = 'wb-row';
      row.innerHTML = `<button type="button" class="mn-button mn-icon-button" data-qa="icon-btn-main" data-mn-variant="${ctx.knobs.variant}" data-mn-size="${ctx.knobs.size}" ${wAttr} ${shAttr} aria-pressed="${ctx.knobs.pressed}" aria-label="Favorito">${icon(ICONS.sparkles)}</button>`;
      const btn = row.querySelector('button')!;
      btn.addEventListener('click', () => {
        const next = btn.getAttribute('aria-pressed') !== 'true';
        btn.setAttribute('aria-pressed', String(next));
        ctx.log(`icon-button: aria-pressed=${next}`);
      });
      s.appendChild(row);
      host.appendChild(s);
    },
    renderMatrix(host) {
      const s1 = section('Variantes y anchos', '', 'icon-btn-matrix');
      const col = document.createElement('div');
      col.className = 'wb-col';
      for (const v of ['standard', 'filled', 'tonal', 'outlined']) {
        col.appendChild(
          cell(
            `variant="${v}"`,
            `
              <button type="button" class="mn-button mn-icon-button" data-mn-variant="${v}" data-mn-width="narrow" aria-label="Narrow">${icon(ICONS.sparkles)}</button>
              <button type="button" class="mn-button mn-icon-button" data-mn-variant="${v}" aria-label="Default">${icon(ICONS.sparkles)}</button>
              <button type="button" class="mn-button mn-icon-button" data-mn-variant="${v}" data-mn-width="wide" aria-label="Wide">${icon(ICONS.sparkles)}</button>
              <button type="button" class="mn-button mn-icon-button" data-mn-variant="${v}" data-mn-shape="square" aria-label="Square">${icon(ICONS.sparkles)}</button>
              <button type="button" class="mn-button mn-icon-button" data-mn-variant="${v}" aria-pressed="true" aria-label="Selected">${icon(ICONS.check)}</button>
              <button type="button" class="mn-button mn-icon-button" data-mn-variant="${v}" disabled aria-label="Disabled">${icon(ICONS.close)}</button>
            `,
          ),
        );
      }
      s1.appendChild(col);

      const s2 = section('Tamaños XS → XL', '', 'icon-btn-sizes');
      const row = document.createElement('div');
      row.className = 'wb-row';
      row.innerHTML = (['xs', 's', 'm', 'l', 'xl'] as const)
        .map(
          (sz) =>
            `<button type="button" class="mn-button mn-icon-button" data-mn-variant="filled" data-mn-size="${sz}" aria-label="Size ${sz}">${icon(ICONS.fab)}</button>`,
        )
        .join('');
      s2.appendChild(row);
      host.append(s1, s2);
    },
  },

  /* ==========================================================================
   * 3. BUTTON GROUP
   * ========================================================================== */
  {
    id: 'button-group',
    title: 'Button Group',
    category: 'Acciones',
    description: 'Standard (expansión del botón activo + compresión de vecinos) y Connected (gap 2dp + morph de esquinas).',
    knobs: [
      { type: 'select', key: 'variant', label: 'Tipo', options: ['standard', 'connected'], defaultValue: 'connected' },
      { type: 'select', key: 'size', label: 'Tamaño', options: ['xs', 's', 'm', 'l'], defaultValue: 's' },
      { type: 'boolean', key: 'multiple', label: 'Varios a la vez', defaultValue: false },
    ],
    renderInteractive(host, ctx) {
      const s = section('Interactive', '', 'button-group-interactive');
      const variant = String(ctx.knobs.variant ?? 'connected');
      const size = String(ctx.knobs.size ?? 's');
      const multiple = Boolean(ctx.knobs.multiple);
      const attrs = [
        variant === 'connected' ? 'data-mn-variant="connected"' : 'data-mn-selectable',
        `data-mn-size="${esc(size)}"`,
        multiple ? 'data-mn-multiple' : 'data-mn-selection-required',
      ].join(' ');
      const labels = ['Día', 'Semana', 'Mes', 'Año'];
      const wrap = document.createElement('div');
      wrap.className = 'wb-col';
      wrap.innerHTML = `
        <div class="mn-button-group" ${attrs} role="group" aria-label="Periodo interactivo" data-qa="bg-interactive" style="flex-wrap:wrap">
          ${labels
            .map(
              (lbl, idx) =>
                `<button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="${esc(size)}" aria-pressed="${idx === 0 || (multiple && idx === 2)}">${lbl}</button>`,
            )
            .join('')}
        </div>
      `;
      const grp = wrap.querySelector<HTMLElement>('.mn-button-group')!;
      ctx.onCleanup(
        enhanceButtonGroup(grp, {
          onChange: ({ values }) => ctx.log(`button-group interactive (${variant}/${size}${multiple ? '/multiple' : ''}): [${values.join(', ')}]`),
        }),
      );
      s.appendChild(wrap);
      host.appendChild(s);
    },
    renderMatrix(host, ctx) {
      const s1 = section('Connected', '', 'button-group-connected');
      const col = document.createElement('div');
      col.className = 'wb-col';

      for (const sz of ['xs', 's', 'm', 'l']) {
        const c = document.createElement('div');
        c.className = 'wb-cell';
        c.innerHTML = `<span class="wb-cell-label">connected · size="${sz}" · single-select</span>
          <div class="mn-button-group" data-mn-variant="connected" data-mn-size="${sz}" data-qa="bg-connected-${sz}" role="group" aria-label="Grupo ${sz}">
            <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="${sz}" aria-pressed="true">Día</button>
            <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="${sz}" aria-pressed="false">Semana</button>
            <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="${sz}" aria-pressed="false">Mes</button>
            <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="${sz}" aria-pressed="false">Año</button>
          </div>`;
        const grp = c.querySelector<HTMLElement>('.mn-button-group')!;
        ctx.onCleanup(enhanceButtonGroup(grp));
        grp.addEventListener('click', () => ctx.log(`button-group (${sz}): selección actualizada`));
        col.appendChild(c);
      }

      const multiCell = document.createElement('div');
      multiCell.className = 'wb-cell';
      multiCell.innerHTML = `<span class="wb-cell-label">connected · data-mn-multiple</span>
        <div class="mn-button-group" data-mn-variant="connected" data-mn-multiple data-qa="bg-multi" role="group" aria-label="Formato">
          <button type="button" class="mn-button" data-mn-variant="tonal" aria-pressed="true">Negrita</button>
          <button type="button" class="mn-button" data-mn-variant="tonal" aria-pressed="false">Cursiva</button>
          <button type="button" class="mn-button" data-mn-variant="tonal" aria-pressed="true">Subrayado</button>
        </div>`;
      ctx.onCleanup(enhanceButtonGroup(multiCell.querySelector<HTMLElement>('.mn-button-group')!));
      col.appendChild(multiCell);
      s1.appendChild(col);

      const s2 = section('Standard · Flexible · Square', '', 'button-group-standard');
      const col2 = document.createElement('div');
      col2.className = 'wb-col';
      col2.innerHTML = `
        <div class="wb-cell">
          <span class="wb-cell-label">standard · size="s" (12dp gap) · selection-required</span>
          <div class="mn-button-group" data-mn-size="s" data-mn-selectable data-mn-selection-required data-qa="bg-standard">
            <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="s" aria-pressed="true">Explorar</button>
            <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="s" aria-pressed="false">Biblioteca</button>
            <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="s" aria-pressed="false">Descargas</button>
          </div>
        </div>
        <div class="wb-cell">
          <span class="wb-cell-label">resizing="flexible" (se reparten todo el ancho por igual)</span>
          <div class="mn-button-group" data-mn-resizing="flexible" data-mn-selectable data-mn-selection-required data-qa="bg-flexible">
            <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="s" aria-pressed="true">Todos</button>
            <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="s" aria-pressed="false">Activos</button>
            <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="s" aria-pressed="false">Archivados</button>
          </div>
        </div>
        <div class="wb-cell">
          <span class="wb-cell-label">connected · shape="square" · size="m"</span>
          <div class="mn-button-group" data-mn-variant="connected" data-mn-shape="square" data-mn-size="m" data-mn-selection-required data-qa="bg-square">
            <button type="button" class="mn-button" data-mn-variant="outlined" data-mn-size="m" aria-pressed="true">Izquierda</button>
            <button type="button" class="mn-button" data-mn-variant="outlined" data-mn-size="m" aria-pressed="false">Centro</button>
            <button type="button" class="mn-button" data-mn-variant="outlined" data-mn-size="m" aria-pressed="false">Derecha</button>
          </div>
        </div>
      `;
      col2.querySelectorAll<HTMLElement>('.mn-button-group').forEach((g) => ctx.onCleanup(enhanceButtonGroup(g)));
      s2.appendChild(col2);

      host.append(s1, s2);
    },
  },

  /* ==========================================================================
   * 4. SPLIT BUTTON
   * ========================================================================== */
  {
    id: 'split-button',
    title: 'Split Button',
    category: 'Acciones',
    description: 'Acción principal + disparador desplegable con gap de 2dp, morph de esquinas y rotación 180° del chevron.',
    knobs: [
      { type: 'select', key: 'variant', label: 'Variante', options: ['filled', 'tonal', 'outlined', 'elevated'], defaultValue: 'filled' },
      { type: 'select', key: 'size', label: 'Tamaño', options: ['xs', 's', 'm', 'l', 'xl'], defaultValue: 'm' },
      { type: 'boolean', key: 'disabled', label: 'Disabled', defaultValue: false },
      { type: 'text', key: 'label', label: 'Etiqueta', defaultValue: 'Guardar' },
    ],
    renderInteractive(host, ctx) {
      const s = section('Interactive', '', 'split-button-interactive');
      const v = String(ctx.knobs.variant ?? 'filled');
      const sz = String(ctx.knobs.size ?? 'm');
      const disabled = Boolean(ctx.knobs.disabled);
      const label = esc(ctx.knobs.label || 'Guardar');
      const menuId = 'wb-int-split-menu';
      const wrap = document.createElement('div');
      wrap.className = 'wb-row';
      wrap.innerHTML = `
        <div class="mn-split-button" data-mn-size="${sz}" data-mn-variant="${v}" data-qa="split-interactive">
          <button type="button" class="mn-button" ${disabled ? 'disabled' : ''}>${icon(ICONS.check)}<span>${label}</span></button>
          <button type="button" class="mn-button" ${disabled ? 'disabled' : `popovertarget="${menuId}"`} aria-label="Más opciones">${icon(ICONS.chevronDown)}</button>
        </div>
        <div id="${menuId}" class="mn-menu" data-mn-placement="bottom-end" popover>
          <button type="button" class="mn-menu-item">${label} borrador</button>
          <button type="button" class="mn-menu-item">${label} y publicar</button>
          <button type="button" class="mn-menu-item">Exportar PDF</button>
        </div>
      `;
      const split = wrap.querySelector<HTMLElement>('.mn-split-button')!;
      const primary = split.querySelector<HTMLButtonElement>('button')!;
      const menu = wrap.querySelector<HTMLElement>(`#${menuId}`)!;
      primary.addEventListener('click', () => ctx.log(`split-button interactive: primary (${v}/${sz})`));
      menu.addEventListener('toggle', (e) => ctx.log(`split-button interactive: menu ${(e as ToggleEvent).newState}`));
      menu.addEventListener('click', (e) => {
        const item = (e.target as Element).closest('.mn-menu-item');
        if (item) ctx.log(`split-button interactive: "${item.textContent?.trim()}"`);
      });
      ctx.onCleanup(enhanceSplitButton(split));
      s.appendChild(wrap);
      host.appendChild(s);
    },
    renderMatrix(host, ctx) {
      const s = section('Variantes', '', 'split-button-main');
      const row = document.createElement('div');
      row.className = 'wb-row';

      for (const v of ['filled', 'tonal', 'outlined', 'elevated']) {
        const menuId = `wb-split-menu-${v}`;
        const wrap = document.createElement('div');
        wrap.innerHTML = `
          <div class="mn-split-button" data-mn-variant="${v}" data-qa="split-${v}">
            <button type="button" class="mn-button" data-qa="split-primary-${v}">${icon(ICONS.check)}Guardar (${v})</button>
            <button type="button" class="mn-button" popovertarget="${menuId}" aria-label="Más opciones" data-qa="split-trigger-${v}">${icon(ICONS.chevronDown)}</button>
          </div>
          <div id="${menuId}" class="mn-menu" data-mn-placement="bottom-end" popover data-qa="split-menu-${v}">
            <button type="button" class="mn-menu-item">Guardar borrador</button>
            <button type="button" class="mn-menu-item">Guardar y publicar</button>
            <button type="button" class="mn-menu-item">Exportar PDF</button>
          </div>
        `;
        const split = wrap.querySelector<HTMLElement>('.mn-split-button')!;
        const menu = wrap.querySelector<HTMLElement>(`#${menuId}`)!;
        menu.addEventListener('toggle', (e) => ctx.log(`split-button (${v}): menu ${(e as ToggleEvent).newState}`));
        menu.addEventListener('click', (e) => {
          const item = (e.target as Element).closest('.mn-menu-item');
          if (item) ctx.log(`split-button (${v}): selected "${item.textContent?.trim()}"`);
        });
        ctx.onCleanup(enhanceSplitButton(split));
        row.appendChild(wrap);
      }

      s.appendChild(row);

      const sSizes = section('Tamaños XS–XL', '', 'split-button-sizes');
      const szRow = document.createElement('div');
      szRow.className = 'wb-row';
      for (const sz of ['xs', 's', 'm', 'l', 'xl'] as const) {
        const mid = `wb-split-sz-${sz}`;
        const box = document.createElement('div');
        box.innerHTML = `
          <div class="mn-split-button" data-mn-size="${sz}" data-mn-variant="tonal" data-qa="split-size-${sz}">
            <button type="button" class="mn-button">${icon(ICONS.sparkles)}${sz.toUpperCase()}</button>
            <button type="button" class="mn-button" popovertarget="${mid}" aria-label="Opciones ${sz}">${icon(ICONS.chevronDown)}</button>
          </div>
          <div id="${mid}" class="mn-menu" data-mn-placement="bottom-end" popover>
            <button type="button" class="mn-menu-item">Opción A (${sz})</button>
            <button type="button" class="mn-menu-item">Opción B (${sz})</button>
          </div>
        `;
        ctx.onCleanup(enhanceSplitButton(box.querySelector<HTMLElement>('.mn-split-button')!));
        szRow.appendChild(box);
      }
      sSizes.appendChild(szRow);
      host.append(s, sSizes);
    },
  },

  /* ==========================================================================
   * 5. FAB & EXTENDED FAB
   * ========================================================================== */
  {
    id: 'fab',
    title: 'FAB & Extended FAB',
    category: 'Acciones',
    description: 'Standard (56dp), Medium (80dp M3E), Large (96dp) × 6 colores × Lowered × Extended.',
    knobs: [
      { type: 'select', key: 'variant', label: 'Variante', options: ['primary-container', 'secondary-container', 'tertiary-container', 'primary', 'secondary', 'tertiary'], defaultValue: 'primary-container' },
      { type: 'select', key: 'size', label: 'Tamaño', options: ['s', 'm', 'l'], defaultValue: 's' },
      { type: 'boolean', key: 'extended', label: 'Extended', defaultValue: true },
      { type: 'boolean', key: 'lowered', label: 'Lowered', defaultValue: false },
      { type: 'text', key: 'label', label: 'Etiqueta', defaultValue: 'Crear proyecto' },
    ],
    renderInteractive(host, ctx) {
      const s = section('Interactive', '', 'fab-interactive');
      const v = String(ctx.knobs.variant ?? 'primary-container');
      const sz = String(ctx.knobs.size ?? 's');
      const extended = Boolean(ctx.knobs.extended);
      const lowered = Boolean(ctx.knobs.lowered);
      const label = esc(ctx.knobs.label || 'Crear');
      const row = document.createElement('div');
      row.className = 'wb-row';
      const szAttr = sz === 's' ? '' : `data-mn-size="${sz}"`;
      const lowAttr = lowered ? 'data-mn-lowered' : '';
      row.innerHTML = `<button type="button" class="mn-fab" data-mn-variant="${v}" ${szAttr} ${lowAttr} ${extended ? '' : `aria-label="${label}"`} data-qa="fab-interactive">${icon(ICONS.fab)}${extended ? `<span>${label}</span>` : ''}</button>`;
      row.querySelector('button')!.addEventListener('click', () => ctx.log(`fab interactive: ${v}/${sz}${extended ? ' extended' : ''}`));
      s.appendChild(row);
      host.appendChild(s);
    },
    renderMatrix(host, ctx) {
      const s1 = section('Tamaños', '', 'fab-sizes');
      s1.innerHTML += `<div class="wb-row">
        <button type="button" class="mn-fab" aria-label="FAB Standard" data-qa="fab-std">${icon(ICONS.fab)}</button>
        <button type="button" class="mn-fab" data-mn-size="m" aria-label="FAB Medium" data-qa="fab-m">${icon(ICONS.fab)}</button>
        <button type="button" class="mn-fab" data-mn-size="l" aria-label="FAB Large" data-qa="fab-l">${icon(ICONS.fab)}</button>
        <button type="button" class="mn-fab" data-qa="fab-ext">${icon(ICONS.fab)}<span>Crear proyecto</span></button>
        <button type="button" class="mn-fab" data-mn-size="m" data-mn-variant="primary">${icon(ICONS.sparkles)}<span>Extended M</span></button>
      </div>`;

      const s2 = section('Variantes', '', 'fab-variants');
      s2.innerHTML += `<div class="wb-row">
        <button type="button" class="mn-fab" aria-label="Primary container">${icon(ICONS.fab)}</button>
        <button type="button" class="mn-fab" data-mn-variant="secondary-container" aria-label="Secondary container">${icon(ICONS.fab)}</button>
        <button type="button" class="mn-fab" data-mn-variant="tertiary-container" aria-label="Tertiary container">${icon(ICONS.fab)}</button>
        <button type="button" class="mn-fab" data-mn-variant="primary" aria-label="Primary">${icon(ICONS.fab)}</button>
        <button type="button" class="mn-fab" data-mn-variant="secondary" aria-label="Secondary">${icon(ICONS.fab)}</button>
        <button type="button" class="mn-fab" data-mn-variant="tertiary" aria-label="Tertiary">${icon(ICONS.fab)}</button>
        <button type="button" class="mn-fab" data-mn-lowered aria-label="Lowered">${icon(ICONS.fab)}<span>Lowered</span></button>
      </div>`;

      host.append(s1, s2);
      host.addEventListener('click', (e) => {
        const f = (e.target as Element).closest('.mn-fab');
        if (f) ctx.log(`fab clicked: ${f.getAttribute('aria-label') || f.textContent?.trim()}`);
      });
    },
  },

  /* ==========================================================================
   * 6. FAB MENU (COMPOSE STAGGER)
   * ========================================================================== */
  {
    id: 'fab-menu',
    title: 'FAB Menu (Stagger)',
    category: 'Acciones',
    description: 'Menú emergente GM3 Expressive: los FAB m/l se reducen a 56px anclados a su esquina y el estándar conserva su tamaño; las pills se expanden desde su borde con stagger de Compose (k=800, ζ=1: [114, 114, 81, 60, 43, 26] ms) y el cierre coordinado dura ~140 ms.',
    knobs: [
      { type: 'select', key: 'variant', label: 'Variante FAB', options: ['primary-container', 'secondary-container', 'tertiary-container', 'primary', 'secondary', 'tertiary'], defaultValue: 'primary-container' },
      { type: 'range', key: 'itemCount', label: 'Elementos', min: 2, max: 6, defaultValue: 4 },
      { type: 'boolean', key: 'defaultOpen', label: 'Abierto inicial', defaultValue: false },
    ],
    renderInteractive(host, ctx) {
      const s = section('Interactive', '', 'fab-menu-interactive');
      const variant = String(ctx.knobs.variant ?? 'primary-container');
      const count = Math.max(2, Math.min(6, Number(ctx.knobs.itemCount ?? 4)));
      const startOpen = Boolean(ctx.knobs.defaultOpen);
      const items = ['Nuevo doc', 'Subir archivo', 'Escanear', 'Nota rápida', 'Carpeta', 'Compartir'].slice(0, count);
      const openDelays = computeFabMenuStagger(items.length, true);
      const closeDelays = computeFabMenuStagger(items.length, false);
      const variantAttr = ` data-mn-variant="${esc(variant)}"`;
      const menuId = nextFabMenuId('wb-fab-menu-int');
      const arena = document.createElement('div');
      arena.style.cssText = `position:relative;min-block-size:${180 + count * 68}px;inline-size:100%;display:flex;align-items:flex-end;justify-content:flex-end;padding:16px;border-radius:var(--mn-shape-lg);background:var(--mn-color-surface-container-low);overflow:hidden`;
      arena.innerHTML = `
        <div style="position:absolute;inset-block-start:12px;inset-inline:14px;font-family:var(--mn-font-mono);font-size:0.72rem;color:var(--mn-color-on-surface-variant);max-inline-size:calc(100% - 28px);overflow-wrap:anywhere">
          <div>Open stagger (ms): [${openDelays.join(', ')}]</div>
          <div>Close stagger (ms): [${closeDelays.join(', ')}]</div>
        </div>
        <button type="button" class="mn-fab"${variantAttr} data-mn-fab-menu="${menuId}" data-qa="fab-menu-int-toggle" aria-label="Alternar menú FAB">${icon(ICONS.fab)}</button>
        <div id="${menuId}" class="mn-fab-menu" popover="manual" role="menu" data-qa="fab-menu-int-list">
          ${items
            .map(
              (label) =>
                `<button type="button" role="menuitem" class="mn-fab-menu-item">${icon(ICONS.sparkles)}<span>${label}</span></button>`,
            )
            .join('')}
        </div>
      `;
      const menu = arena.querySelector<HTMLElement>('.mn-fab-menu')!;
      const toggle = arena.querySelector<HTMLButtonElement>('[data-qa="fab-menu-int-toggle"]')!;
      const menuBtns = Array.from(menu.querySelectorAll<HTMLButtonElement>('.mn-fab-menu-item'));
      const logToggle = () => {
        queueMicrotask(() => {
          if (!toggle.isConnected) return;
          const open = toggle.getAttribute('aria-expanded') === 'true';
          ctx.log(`fab-menu interactive (${variant}, ${count}): ${open ? 'open' : 'closed'}`);
        });
      };
      const onItem = (e: Event) => {
        const b = e.currentTarget as HTMLButtonElement;
        ctx.log(`fab-menu interactive item: ${b.textContent?.trim()}`);
      };
      toggle.addEventListener('click', logToggle);
      menuBtns.forEach((b) => b.addEventListener('click', onItem));
      if (startOpen) {
        queueMicrotask(() => {
          if (toggle.isConnected && toggle.getAttribute('aria-expanded') === 'false') toggle.click();
        });
      }
      ctx.onCleanup(() => {
        toggle.removeEventListener('click', logToggle);
        menuBtns.forEach((b) => b.removeEventListener('click', onItem));
      });
      s.appendChild(arena);
      host.appendChild(s);
    },
    renderMatrix(host, ctx) {
      const s = section('FAB Menu', '', 'fab-menu-main');
      const arena = document.createElement('div');
      arena.style.cssText = 'position:relative;min-block-size:520px;display:flex;align-items:flex-end;justify-content:flex-end;padding:24px;border-radius:var(--mn-shape-lg);background:var(--mn-color-surface-container-low)';
      const items = ['Nuevo documento', 'Subir archivo', 'Escanear código', 'Nota rápida', 'Crear carpeta', 'Compartir enlace'];
      const openDelays = computeFabMenuStagger(items.length, true);
      const closeDelays = computeFabMenuStagger(items.length, false);
      const menuId = nextFabMenuId('wb-fab-menu');

      arena.innerHTML = `
        <div style="position:absolute;inset-block-start:12px;inset-inline:16px;font-family:var(--mn-font-mono);font-size:0.72rem;color:var(--mn-color-on-surface-variant)">
          <div>Open stagger (ms): [${openDelays.join(', ')}]</div>
          <div>Close stagger (ms): [${closeDelays.join(', ')}]</div>
        </div>
        <button type="button" class="mn-fab" data-mn-fab-menu="${menuId}" data-qa="fab-menu-toggle" aria-label="Abrir menú FAB">${icon(ICONS.fab)}</button>
        <div id="${menuId}" class="mn-fab-menu" popover="manual" role="menu" data-qa="fab-menu-list">
          ${items
            .map(
              (label) =>
                `<button type="button" role="menuitem" class="mn-fab-menu-item">${icon(ICONS.sparkles)}<span>${label}</span></button>`,
            )
            .join('')}
        </div>
      `;

      const menu = arena.querySelector<HTMLElement>('.mn-fab-menu')!;
      const toggle = arena.querySelector<HTMLButtonElement>('[data-qa="fab-menu-toggle"]')!;
      const menuBtns = Array.from(menu.querySelectorAll<HTMLButtonElement>('.mn-fab-menu-item'));
      const logToggle = () => {
        queueMicrotask(() => {
          if (!toggle.isConnected) return;
          const open = toggle.getAttribute('aria-expanded') === 'true';
          ctx.log(`fab-menu: ${open ? 'open' : 'closed'}`);
        });
      };
      const onItem = (e: Event) => {
        const b = e.currentTarget as HTMLButtonElement;
        ctx.log(`fab-menu item: ${b.textContent?.trim()}`);
      };
      toggle.addEventListener('click', logToggle);
      menuBtns.forEach((b) => b.addEventListener('click', onItem));
      ctx.onCleanup(() => {
        toggle.removeEventListener('click', logToggle);
        menuBtns.forEach((b) => b.removeEventListener('click', onItem));
      });

      s.appendChild(arena);
      host.appendChild(s);
    },
  },

  /* ==========================================================================
   * 7. TOOLBAR (FLOATING, VIBRANT, VERTICAL, DOCKED & SCROLL-EXIT)
   * ========================================================================== */
  {
    id: 'toolbar',
    title: 'Toolbar & Scroll-Exit',
    category: 'Acciones',
    description: 'Floating Standard/Vibrant, Vertical, Docked y Scroll-Exit con settle al punto medio y auto-inert.',
    knobs: [
      { type: 'select', key: 'variant', label: 'Variante', options: ['standard', 'vibrant'], defaultValue: 'vibrant' },
      { type: 'select', key: 'orientation', label: 'Orientación', options: ['horizontal', 'vertical'], defaultValue: 'horizontal' },
      { type: 'boolean', key: 'docked', label: 'Docked', defaultValue: false },
    ],
    renderInteractive(host, ctx) {
      const s = section('Interactive', '', 'toolbar-interactive');
      const variant = String(ctx.knobs.variant ?? 'vibrant');
      const orientation = String(ctx.knobs.orientation ?? 'horizontal');
      const docked = Boolean(ctx.knobs.docked);
      const attrs = [
        variant === 'vibrant' ? 'data-mn-variant="vibrant"' : '',
        orientation === 'vertical' && !docked ? 'data-mn-orientation="vertical"' : '',
        docked ? 'data-mn-docked' : '',
      ].filter(Boolean).join(' ');
      const row = document.createElement('div');
      row.className = 'wb-row';
      row.innerHTML = `
        <div class="mn-toolbar" ${attrs} role="toolbar" aria-label="Barra interactiva" data-qa="toolbar-interactive">
          <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" aria-label="Inicio">${icon(ICONS.home)}</button>
          <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" aria-label="Buscar">${icon(ICONS.search)}</button>
          <button type="button" class="mn-button" data-mn-variant="filled" data-mn-size="s">${icon(ICONS.sparkles)}<span>Acción</span></button>
          <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" aria-label="Tema">${icon(ICONS.palette)}</button>
        </div>
      `;
      row.querySelector('.mn-toolbar')!.addEventListener('click', (e) => {
        const b = (e.target as Element).closest('button');
        if (b) ctx.log(`toolbar interactive: ${b.getAttribute('aria-label') || b.textContent?.trim()}`);
      });
      s.appendChild(row);
      host.appendChild(s);
    },
    renderMatrix(host, ctx) {
      const s1 = section('Variantes', '', 'toolbar-variants');
      s1.innerHTML += `
        <div class="wb-row" style="align-items:flex-start">
          <div class="mn-toolbar" role="toolbar" aria-label="Herramientas estándar" data-qa="toolbar-std">
            <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" aria-label="Inicio">${icon(ICONS.home)}</button>
            <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" aria-label="Buscar">${icon(ICONS.search)}</button>
            <button type="button" class="mn-button" data-mn-variant="filled" data-mn-size="s">${icon(ICONS.fab)}Nuevo</button>
            <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" aria-label="Tema">${icon(ICONS.palette)}</button>
          </div>
          <div class="mn-toolbar" data-mn-variant="vibrant" role="toolbar" aria-label="Herramientas vibrant" data-qa="toolbar-vibrant">
            <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" aria-label="Inicio">${icon(ICONS.home)}</button>
            <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" aria-label="Buscar">${icon(ICONS.search)}</button>
            <button type="button" class="mn-button" data-mn-variant="filled" data-mn-size="s">${icon(ICONS.sparkles)}IA</button>
          </div>
          <div class="mn-toolbar" data-mn-orientation="vertical" role="toolbar" aria-label="Vertical" data-qa="toolbar-vertical">
            <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" aria-label="A">${icon(ICONS.home)}</button>
            <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" aria-label="B">${icon(ICONS.palette)}</button>
            <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" aria-label="C">${icon(ICONS.code)}</button>
          </div>
        </div>
        <div class="mn-toolbar" data-mn-docked role="toolbar" aria-label="Docked" data-qa="toolbar-docked">
          <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" aria-label="Uno">${icon(ICONS.home)}</button>
          <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" aria-label="Dos">${icon(ICONS.search)}</button>
          <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" aria-label="Tres">${icon(ICONS.palette)}</button>
          <button type="button" class="mn-button" data-mn-variant="filled" data-mn-size="s">Publicar</button>
        </div>
      `;

      const s2 = section('Scroll-Exit', '', 'toolbar-scroll-exit');
      const wrap = document.createElement('div');
      wrap.style.cssText = 'position:relative;overflow:hidden;border-radius:var(--mn-shape-lg);border:1px solid var(--mn-color-outline-variant)';
      const scroller = document.createElement('div');
      scroller.className = 'wb-scroll-box';
      scroller.setAttribute('data-qa', 'toolbar-scroller');
      scroller.style.border = '0';
      scroller.innerHTML = `<div style="padding:16px 16px 96px;display:flex;flex-direction:column;gap:12px">${Array.from({ length: 14 }, (_, i) => `<div class="mn-card" data-mn-variant="outlined" style="padding:12px 16px">Elemento de feed #${i + 1} — desplaza para probar Scroll-Exit</div>`).join('')}</div>`;
      const tb = document.createElement('div');
      tb.className = 'mn-toolbar';
      tb.setAttribute('data-mn-variant', 'vibrant');
      tb.setAttribute('data-qa', 'toolbar-exit-bar');
      tb.style.cssText = 'position:absolute;inset-block-end:12px;inset-inline:0;margin-inline:auto;inline-size:fit-content';
      tb.innerHTML = `<button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" aria-label="Inicio">${icon(ICONS.home)}</button><button type="button" class="mn-button" data-mn-variant="filled" data-mn-size="s">${icon(ICONS.fab)}Acción</button><button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" aria-label="Buscar">${icon(ICONS.search)}</button>`;
      wrap.append(scroller, tb);
      s2.appendChild(wrap);
      ctx.onCleanup(enhanceToolbar(tb, { scrollExit: true, scrollTarget: scroller }));

      host.append(s1, s2);
    },
  },

  /* ==========================================================================
   * 8. CARD
   * ========================================================================== */
  {
    id: 'card',
    title: 'Card',
    category: 'Contención',
    description: 'Elevated, Filled y Outlined × Interactive hover.',
    knobs: [
      { type: 'select', key: 'variant', label: 'Variante', options: ['elevated', 'filled', 'outlined'], defaultValue: 'elevated' },
      { type: 'boolean', key: 'interactive', label: 'Interactive', defaultValue: true },
      { type: 'boolean', key: 'showAction', label: 'Con acción', defaultValue: true },
      { type: 'text', key: 'headline', label: 'Título', defaultValue: 'Tarjeta Expressive' },
    ],
    renderInteractive(host, ctx) {
      const s = section('Interactive', '', 'card-interactive');
      const v = String(ctx.knobs.variant ?? 'elevated');
      const interactive = Boolean(ctx.knobs.interactive);
      const showAction = Boolean(ctx.knobs.showAction);
      const headline = esc(ctx.knobs.headline || 'Tarjeta Expressive');
      const vAttr = v === 'elevated' ? '' : `data-mn-variant="${v}"`;
      const btnVariant = v === 'filled' ? 'tonal' : v === 'outlined' ? 'outlined' : 'filled';
      const wrap = document.createElement('div');
      wrap.style.maxInlineSize = '420px';
      wrap.innerHTML = `
        <article class="mn-card" ${vAttr} ${interactive ? 'data-mn-interactive tabindex="0"' : ''} data-qa="card-interactive">
          <h3 class="mn-title-medium mn-emphasized" style="margin:0">${headline}</h3>
          <p class="mn-body-medium" style="margin:0;color:var(--mn-color-on-surface-variant)">Variante ${v}${interactive ? ' con elevación y respuesta táctil' : ' estática'}.</p>
          ${showAction ? `<div class="mn-row"><button type="button" class="mn-button" data-mn-variant="${btnVariant}" data-mn-size="s">Explorar</button></div>` : ''}
        </article>
      `;
      wrap.querySelector('article')!.addEventListener('click', () => ctx.log(`card interactive: click (${v})`));
      s.appendChild(wrap);
      host.appendChild(s);
    },
    renderMatrix(host) {
      const s = section('Elevated · Filled · Outlined · Interactive', '', 'card-matrix');
      s.innerHTML += `<div class="wb-grid-3">
        <article class="mn-card" data-qa="card-elevated">
          <h3 class="mn-title-medium mn-emphasized" style="margin:0">Elevated Card</h3>
          <p class="mn-body-medium" style="margin:0;color:var(--mn-color-on-surface-variant)">Superficie container-low con sombra elevation-1.</p>
          <div class="mn-row"><button type="button" class="mn-button" data-mn-variant="filled" data-mn-size="s">Abrir</button></div>
        </article>
        <article class="mn-card" data-mn-variant="filled" data-qa="card-filled">
          <h3 class="mn-title-medium mn-emphasized" style="margin:0">Filled Card</h3>
          <p class="mn-body-medium" style="margin:0;color:var(--mn-color-on-surface-variant)">Superficie container-highest sin borde ni sombra.</p>
          <div class="mn-row"><button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="s">Detalles</button></div>
        </article>
        <article class="mn-card" data-mn-variant="outlined" data-mn-interactive tabindex="0" data-qa="card-outlined">
          <h3 class="mn-title-medium mn-emphasized" style="margin:0">Outlined Interactive</h3>
          <p class="mn-body-medium" style="margin:0;color:var(--mn-color-on-surface-variant)">Borde outline-variant + elevación en hover.</p>
          <div class="mn-row"><button type="button" class="mn-button" data-mn-variant="outlined" data-mn-size="s">Explorar</button></div>
        </article>
      </div>`;
      host.appendChild(s);
    },
  },

  /* ==========================================================================
   * 9. BADGE
   * ========================================================================== */
  {
    id: 'badge',
    title: 'Badge',
    category: 'Contención',
    description: 'Dot 6dp, contador pequeño (3), grande (999+) y anclados sobre botones e ítems de navegación.',
    knobs: [
      { type: 'select', key: 'mode', label: 'Tipo', options: ['count', 'dot'], defaultValue: 'count' },
      { type: 'range', key: 'count', label: 'Contador', min: 1, max: 999, defaultValue: 12 },
      { type: 'boolean', key: 'anchored', label: 'Anclado', defaultValue: true },
    ],
    renderInteractive(host, ctx) {
      const s = section('Interactive', '', 'badge-interactive');
      const isDot = ctx.knobs.mode === 'dot';
      const count = Number(ctx.knobs.count ?? 12);
      const text = count >= 999 ? '999+' : String(count);
      const anchored = Boolean(ctx.knobs.anchored);
      const badgeHtml = isDot
        ? `<span class="mn-badge" data-mn-dot data-qa="badge-interactive"${anchored ? ' data-mn-position="top-end"' : ''}></span>`
        : `<span class="mn-badge" data-qa="badge-interactive"${anchored ? ' data-mn-position="top-end"' : ''}>${text}</span>`;
      const row = document.createElement('div');
      row.className = 'wb-row';
      row.innerHTML = anchored
        ? `<span class="mn-badge-anchor"><button type="button" class="mn-button mn-icon-button" data-mn-variant="tonal" aria-label="Notificaciones (${isDot ? 'nuevo' : text})">${icon(ICONS.sparkles)}</button>${badgeHtml}</span>`
        : badgeHtml;
      s.appendChild(row);
      host.appendChild(s);
    },
    renderMatrix(host) {
      const s = section('Badges Standalone & Anclados', '', 'badge-matrix');
      s.innerHTML += `<div class="wb-row" style="gap:24px">
        <span class="wb-cell-label">Dot: <span class="mn-badge" data-mn-dot data-qa="badge-dot"></span></span>
        <span class="wb-cell-label">Empty dot: <span class="mn-badge"></span></span>
        <span class="wb-cell-label">Count: <span class="mn-badge" data-qa="badge-count">4</span></span>
        <span class="wb-cell-label">Large: <span class="mn-badge" dir="ltr" data-qa="badge-large">999+</span></span>
        <span class="mn-badge-anchor">
          <button type="button" class="mn-button mn-icon-button" data-mn-variant="tonal" aria-label="Notificaciones">${icon(ICONS.sparkles)}</button>
          <span class="mn-badge" data-mn-position="top-end">12</span>
        </span>
      </div>`;
      host.appendChild(s);
    },
  },

  /* ==========================================================================
   * 10. DIVIDER
   * ========================================================================== */
  {
    id: 'divider',
    title: 'Divider',
    category: 'Contención',
    description: 'Horizontal, Inset y Vertical dentro de un contenedor flex.',
    knobs: [
      { type: 'select', key: 'orientation', label: 'Orientación', options: ['horizontal', 'vertical'], defaultValue: 'horizontal' },
      { type: 'boolean', key: 'inset', label: 'Inset (16px)', defaultValue: false },
    ],
    renderInteractive(host, ctx) {
      const s = section('Interactive', '', 'divider-interactive');
      const vertical = ctx.knobs.orientation === 'vertical';
      const inset = Boolean(ctx.knobs.inset);
      const box = document.createElement('div');
      box.className = 'wb-col';
      if (vertical) {
        box.innerHTML = `
          <div style="display:flex;align-items:center;gap:16px;min-block-size:48px">
            <span>Bloque A</span>
            <div class="mn-divider" data-mn-orientation="vertical" ${inset ? 'data-mn-inset' : ''} role="separator" aria-orientation="vertical" data-qa="divider-interactive"></div>
            <span>Bloque B</span>
          </div>
        `;
      } else {
        box.innerHTML = `
          <span>Sección superior</span>
          <hr class="mn-divider" ${inset ? 'data-mn-inset' : ''} data-qa="divider-interactive" />
          <span>Sección inferior</span>
        `;
      }
      s.appendChild(box);
      host.appendChild(s);
    },
    renderMatrix(host) {
      const s = section('Horizontal · Inset · Vertical', '', 'divider-matrix');
      s.innerHTML += `
        <div class="wb-col">
          <span class="wb-cell-label">Horizontal full-bleed</span>
          <hr class="mn-divider" data-qa="divider-h" />
          <span class="wb-cell-label">Horizontal inset (16px)</span>
          <hr class="mn-divider" data-mn-inset data-qa="divider-inset" />
          <span class="wb-cell-label">Vertical inside flex row</span>
          <div style="display:flex;align-items:center;gap:16px;min-block-size:44px">
            <span>Sección A</span>
            <div class="mn-divider" data-mn-orientation="vertical" role="separator" aria-orientation="vertical" data-qa="divider-v"></div>
            <span>Sección B</span>
            <div class="mn-divider" data-mn-orientation="vertical" role="separator" aria-orientation="vertical"></div>
            <span>Sección C</span>
          </div>
        </div>
      `;
      host.appendChild(s);
    },
  },

  /* ==========================================================================
   * 11. LIST & SEGMENTED LIST
   * ========================================================================== */
  {
    id: 'list',
    title: 'List & Segmented List',
    category: 'Contención',
    description: 'Lista estándar y Segmented List M3E (gap 2dp, radios 16dp exteriores / 4dp interiores, morph seleccionado).',
    knobs: [
      { type: 'select', key: 'variant', label: 'Variante', options: ['segmented', 'standard'], defaultValue: 'segmented' },
      { type: 'boolean', key: 'showSupporting', label: 'Texto soporte', defaultValue: true },
      { type: 'boolean', key: 'showBadges', label: 'Badges', defaultValue: true },
      { type: 'boolean', key: 'selectable', label: 'Seleccionable', defaultValue: true },
      { type: 'boolean', key: 'multiple', label: 'Varias a la vez', defaultValue: false },
      { type: 'select', key: 'check', label: 'Marca', options: ['none', 'start', 'end'], defaultValue: 'end' },
    ],
    renderInteractive(host, ctx) {
      const s = section('Interactive', '', 'list-interactive');
      const variant = String(ctx.knobs.variant ?? 'segmented');
      const showSupporting = Boolean(ctx.knobs.showSupporting);
      const showBadges = Boolean(ctx.knobs.showBadges);
      const rows = [
        { ic: ICONS.sparkles, title: 'Expressive Motion', sub: 'Resortes con overshoot controlado', badge: '3' },
        { ic: ICONS.palette, title: 'Esquema HCT', sub: 'Sub-temas dinámicos SPEC_2025', badge: 'NEW' },
        { ic: ICONS.code, title: 'Dual-Layer CSS', sub: 'Zero-runtime para SSR y HTMX', badge: '12' },
      ];
      const list = document.createElement('ul');
      list.className = 'mn-list';
      list.setAttribute('aria-label', 'Lista interactiva');
      list.setAttribute('data-qa', 'list-interactive');
      if (variant === 'segmented') list.setAttribute('data-mn-variant', 'segmented');
      if (ctx.knobs.selectable && ctx.knobs.check !== 'none') list.setAttribute('data-mn-check', String(ctx.knobs.check));
      list.innerHTML = rows
        .map((r, i) => {
          const div = variant === 'standard' && i > 0 ? '<li><hr class="mn-divider" data-mn-inset /></li>' : '';
          return `${div}<li class="mn-list-item" ${ctx.knobs.selectable && i === 0 ? 'data-mn-selected' : ''}>${icon(r.ic)}<div class="mn-list-item-body"><span class="mn-list-item-headline">${r.title}</span>${showSupporting ? `<span class="mn-list-item-supporting">${r.sub}</span>` : ''}</div>${showBadges ? `<span class="mn-badge">${r.badge}</span>` : ''}</li>`;
        })
        .join('');
      s.appendChild(list);
      host.appendChild(s);
      if (!ctx.knobs.selectable) return;
      ctx.onCleanup(
        enhanceList(list, {
          selectable: true,
          multiple: Boolean(ctx.knobs.multiple),
          onChange: ({ values }) => ctx.log(`list interactive (${variant}): [${values.join(', ')}]`),
        }),
      );
    },
    renderMatrix(host, ctx) {
      const s = section('Standard vs Segmented', '', 'list-matrix');
      const grid = document.createElement('div');
      grid.className = 'wb-grid-2';
      grid.innerHTML = `
        <div class="wb-cell">
          <span class="wb-cell-label">Standard List</span>
          <ul class="mn-list" data-qa="list-std">
            <li class="mn-list-item">${icon(ICONS.home)}<div class="mn-list-item-body"><span class="mn-list-item-headline">Resumen general</span><span class="mn-list-item-supporting">Estado del sistema actualizado</span></div><span class="mn-badge">3</span></li>
            <li><hr class="mn-divider" data-mn-inset /></li>
            <li class="mn-list-item">${icon(ICONS.palette)}<div class="mn-list-item-body"><span class="mn-list-item-headline">Apariencia y color</span><span class="mn-list-item-supporting">SPEC_2025 HCT Expressive</span></div></li>
          </ul>
        </div>
        <div class="wb-cell">
          <span class="wb-cell-label">Segmented List (M3E)</span>
          <ul class="mn-list" data-mn-variant="segmented" data-mn-selectable aria-label="Opciones segmentadas" data-qa="list-seg">
            <li class="mn-list-item" data-mn-selected>${icon(ICONS.sparkles)}<div class="mn-list-item-body"><span class="mn-list-item-headline">Expressive Motion</span><span class="mn-list-item-supporting">Resortes con overshoot controlado</span></div></li>
            <li class="mn-list-item">${icon(ICONS.motion)}<div class="mn-list-item-body"><span class="mn-list-item-headline">Standard Motion</span><span class="mn-list-item-supporting">Transiciones utilitarias sin rebote</span></div></li>
            <li class="mn-list-item">${icon(ICONS.code)}<div class="mn-list-item-body"><span class="mn-list-item-headline">Reduced Motion</span><span class="mn-list-item-supporting">Respeto a prefers-reduced-motion</span></div></li>
          </ul>
        </div>
      `;
      ctx.onCleanup(
        enhanceList(grid.querySelector<HTMLElement>('[data-qa="list-seg"]')!, {
          onChange: ({ values }) => ctx.log(`segmented-list: selected "${values[0]}"`),
        }),
      );
      s.appendChild(grid);
      host.appendChild(s);
    },
  },

  /* ==========================================================================
   * 12. ACCORDION
   * ========================================================================== */
  {
    id: 'accordion',
    title: 'Accordion (<details name>)',
    category: 'Contención',
    description: 'Acordeón exclusivo nativo HTML sin JS, con morph de border-radius y rotación del chevron.',
    knobs: [
      { type: 'boolean', key: 'exclusive', label: 'Exclusivo', defaultValue: true },
      { type: 'boolean', key: 'firstOpen', label: 'Primero abierto', defaultValue: true },
      { type: 'range', key: 'itemCount', label: 'Paneles', min: 2, max: 5, defaultValue: 3 },
    ],
    renderInteractive(host, ctx) {
      const s = section('Interactive', '', 'accordion-interactive');
      const exclusive = Boolean(ctx.knobs.exclusive);
      const firstOpen = Boolean(ctx.knobs.firstOpen);
      const count = Math.max(2, Math.min(5, Number(ctx.knobs.itemCount ?? 3)));
      const defs = [
        ['¿Cómo funciona la exclusividad?', 'Con el atributo nativo name en &lt;details&gt;, el navegador cierra los demás paneles sin JavaScript.'],
        ['¿Soporta teclado?', 'Sí: Tab enfoca &lt;summary&gt;, Enter y Espacio alternan el estado abierto/cerrado.'],
        ['¿Respeta movimiento reducido?', 'Las transiciones se desactivan con prefers-reduced-motion y data-mn-reduced-motion.'],
        ['¿Funciona en RTL?', 'Usa propiedades lógicas CSS para alinear flechas y márgenes en LTR y RTL.'],
        ['¿Qué pasa con prefijos?', 'Todos los selectores se reescriben automáticamente al compilar con --prefix.'],
      ].slice(0, count);
      const col = document.createElement('div');
      col.className = 'wb-col';
      col.style.gap = '8px';
      col.innerHTML = defs
        .map(
          ([q, a], i) =>
            `<details class="mn-accordion" ${exclusive ? 'name="wb-int-acc"' : ''} ${firstOpen && i === 0 ? 'open' : ''} data-qa="acc-int-${i + 1}"><summary>${q}</summary><div class="mn-accordion-body">${a}</div></details>`,
        )
        .join('');
      const onToggle = (e: Event) => {
        const d = e.target as HTMLDetailsElement;
        if (d.tagName === 'DETAILS') {
          ctx.log(`accordion interactive (${exclusive ? 'exclusive' : 'multi'}): "${d.querySelector('summary')?.textContent?.trim()}" open=${d.open}`);
        }
      };
      col.addEventListener('toggle', onToggle, true);
      ctx.onCleanup(() => col.removeEventListener('toggle', onToggle, true));
      s.appendChild(col);
      host.appendChild(s);
    },
    renderMatrix(host, ctx) {
      const s = section('Exclusive Accordion Group', '', 'accordion-matrix');
      const col = document.createElement('div');
      col.className = 'wb-col';
      col.style.gap = '8px';
      col.innerHTML = `
        <details class="mn-accordion" name="wb-acc" open data-qa="acc-1">
          <summary>¿Funciona sin JavaScript?</summary>
          <div class="mn-accordion-body">Sí: el atributo nativo <code>name</code> en <code>&lt;details&gt;</code> garantiza exclusividad mutua y <code>interpolate-size: allow-keywords</code> suaviza la apertura.</div>
        </details>
        <details class="mn-accordion" name="wb-acc" data-qa="acc-2">
          <summary>¿Soporta RTL y contraste alto?</summary>
          <div class="mn-accordion-body">Todas las propiedades usan lógica física/lógica CSS (<code>border-inline-end</code>) y reglas <code>forced-colors: active</code>.</div>
        </details>
        <details class="mn-accordion" name="wb-acc" data-qa="acc-3">
          <summary>¿Cómo personalizo el prefijo?</summary>
          <div class="mn-accordion-body">Ejecuta <code>bun run build -- --prefix=acme</code> para reescribir clases, variables, capas y keyframes.</div>
        </details>
      `;
      col.addEventListener('toggle', (e) => {
        const d = e.target as HTMLDetailsElement;
        if (d.open) ctx.log(`accordion opened: ${d.querySelector('summary')?.textContent}`);
      }, true);
      s.appendChild(col);
      host.appendChild(s);
    },
  },

  /* ==========================================================================
   * 13. DATA TABLE
   * ========================================================================== */
  {
    id: 'table',
    title: 'Data Table',
    category: 'Contención',
    description: 'Tabla responsive con cabecera sticky, selección de filas aria-selected y escala de densidad.',
    knobs: [
      { type: 'boolean', key: 'striped', label: 'Filas cebreadas', defaultValue: true },
      { type: 'boolean', key: 'selectable', label: 'Seleccionable', defaultValue: true },
      { type: 'range', key: 'rows', label: 'Filas', min: 3, max: 6, defaultValue: 4 },
    ],
    renderInteractive(host, ctx) {
      const s = section('Interactive', '', 'table-interactive');
      const striped = Boolean(ctx.knobs.striped);
      const selectable = Boolean(ctx.knobs.selectable);
      const rowCount = Math.max(3, Math.min(6, Number(ctx.knobs.rows ?? 4)));
      const data = [
        ['Button Suite', 'CSS-First', kb('css-button', false), 'Estable'],
        ['Slider', 'CSS + TS', kb('slider', false), 'Estable'],
        ['Date & Time Pickers', 'Advanced TS', kb('date-picker', false), 'Estable'],
        ['Carousel + Swipe', 'Advanced TS', kb('carousel', false), 'Estable'],
        ['Combobox ARIA 1.2', 'Advanced TS', kb('combobox', false), 'Estable'],
        ['Wavy Seekbar', 'Advanced TS', kb('seekbar', false), 'Estable'],
      ].slice(0, rowCount);
      const wrap = document.createElement('div');
      wrap.className = 'mn-table-container';
      wrap.style.maxBlockSize = '260px';
      wrap.setAttribute('data-qa', 'table-int-wrap');
      wrap.innerHTML = `
        <table class="mn-table" ${striped ? 'data-mn-striped' : ''} data-qa="table-int-el">
          <thead>
            <tr><th>Componente</th><th>Capa</th><th class="mn-table-num">Brotli</th><th>Estado</th></tr>
          </thead>
          <tbody>
            ${data
              .map(
                ([name, layer, size, st], i) =>
                  `<tr ${selectable ? `aria-selected="${i === 0}" tabindex="0" style="cursor:pointer"` : ''}><td>${name}</td><td>${layer}</td><td class="mn-table-num" dir="ltr">${size}</td><td>${st}</td></tr>`,
              )
              .join('')}
          </tbody>
          <tfoot>
            <tr><th colspan="3">Filas visibles</th><th class="mn-table-num">${data.length}</th></tr>
          </tfoot>
        </table>
      `;
      const tbody = wrap.querySelector('tbody')!;
      const toggleRow = (tr: HTMLTableRowElement) => {
        if (!selectable) return;
        const next = tr.getAttribute('aria-selected') !== 'true';
        tr.setAttribute('aria-selected', String(next));
        ctx.log(`table interactive: "${tr.cells[0]?.textContent}" selected=${next}`);
      };
      const onClick = (e: MouseEvent) => {
        const tr = (e.target as Element).closest<HTMLTableRowElement>('tr');
        if (tr) toggleRow(tr);
      };
      const onKey = (e: KeyboardEvent) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        const tr = (e.target as Element).closest<HTMLTableRowElement>('tr');
        if (tr && selectable) {
          e.preventDefault();
          toggleRow(tr);
        }
      };
      tbody.addEventListener('click', onClick);
      tbody.addEventListener('keydown', onKey);
      ctx.onCleanup(() => {
        tbody.removeEventListener('click', onClick);
        tbody.removeEventListener('keydown', onKey);
      });
      s.appendChild(wrap);
      host.appendChild(s);
    },
    renderMatrix(host, ctx) {
      const s = section('Data Table', '', 'table-matrix');
      const wrap = document.createElement('div');
      wrap.className = 'mn-table-container';
      wrap.style.maxBlockSize = '280px';
      wrap.setAttribute('data-qa', 'table-wrap');
      wrap.innerHTML = `
        <table class="mn-table" data-qa="table-el">
          <thead>
            <tr>
              <th>Componente</th>
              <th>Capa</th>
              <th>Brotli</th>
              <th>Estado</th>
              <th>Accesibilidad</th>
            </tr>
          </thead>
          <tbody>
            <tr aria-selected="true" tabindex="0" style="cursor:pointer"><td>Button + Group + Split</td><td>CSS-First</td><td><span dir="ltr" style="white-space:nowrap">${kb('css-button', false)}</span></td><td>Estable</td><td>WAI-ARIA APG</td></tr>
            <tr tabindex="0" style="cursor:pointer"><td>Slider</td><td>CSS + TS</td><td><span dir="ltr" style="white-space:nowrap">${kb('slider', false)}</span></td><td>Estable</td><td>HCM SVG Ticks</td></tr>
            <tr tabindex="0" style="cursor:pointer"><td>Date & Time Pickers</td><td>Advanced TS</td><td><span dir="ltr" style="white-space:nowrap">${kb('date-picker', false)}</span></td><td>Estable</td><td>DST-Safe + 42 Grid</td></tr>
            <tr tabindex="0" style="cursor:pointer"><td>Carousel + Swipe Reveal</td><td>Advanced TS</td><td><span dir="ltr" style="white-space:nowrap">${kb('carousel', false)}</span></td><td>Estable</td><td>WCAG 2.1.1 Keys</td></tr>
            <tr tabindex="0" style="cursor:pointer"><td>Combobox ARIA 1.2</td><td>Advanced TS</td><td><span dir="ltr" style="white-space:nowrap">${kb('combobox', false)}</span></td><td>Estable</td><td>CSS.highlights</td></tr>
            <tr tabindex="0" style="cursor:pointer"><td>Wavy Seekbar & Progress</td><td>Advanced TS</td><td><span dir="ltr" style="white-space:nowrap">${kb('seekbar', false)}</span></td><td>Estable</td><td>Round-Cap Guard</td></tr>
          </tbody>
        </table>
      `;
      const toggleRow = (tr: HTMLTableRowElement) => {
        const next = tr.getAttribute('aria-selected') !== 'true';
        tr.setAttribute('aria-selected', String(next));
        ctx.log(`table row "${tr.cells[0]?.textContent}": selected=${next}`);
      };
      wrap.querySelector('tbody')!.addEventListener('click', (e) => {
        const tr = (e.target as Element).closest<HTMLTableRowElement>('tr');
        if (tr) toggleRow(tr);
      });
      wrap.querySelector('tbody')!.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        const tr = (e.target as Element).closest<HTMLTableRowElement>('tr');
        if (tr) {
          e.preventDefault();
          toggleRow(tr);
        }
      });
      s.appendChild(wrap);
      host.appendChild(s);
    },
  },

  /* ==========================================================================
   * 14. DIALOG
   * ========================================================================== */
  {
    id: 'dialog',
    title: 'Dialog & confirmDialog()',
    category: 'Overlays',
    description: 'Nativo <dialog> modal con @starting-style spring scale/translate, backdrop fade y helper Promise.',
    knobs: [
      { type: 'text', key: 'title', label: 'Título', defaultValue: 'Confirmar acción' },
      { type: 'boolean', key: 'destructive', label: 'Destructivo', defaultValue: false },
      { type: 'select', key: 'closedby', label: 'Cierre', options: ['any', 'closerequest'], defaultValue: 'any' },
    ],
    renderInteractive(host, ctx) {
      const s = section('Interactive', '', 'dialog-interactive');
      const title = String(ctx.knobs.title || 'Confirmar acción');
      const destructive = Boolean(ctx.knobs.destructive);
      const closedby = String(ctx.knobs.closedby ?? 'any');
      const row = document.createElement('div');
      row.className = 'wb-row';
      row.innerHTML = `
        <button type="button" class="mn-button" data-mn-variant="filled" data-open-int-dlg>Abrir Dialog</button>
        <button type="button" class="mn-button" data-mn-variant="tonal" data-open-int-confirm>confirmDialog()</button>
        <dialog id="wb-int-dialog" class="mn-dialog" closedby="${closedby}" aria-labelledby="wb-int-dlg-title" aria-describedby="wb-int-dlg-body" data-qa="dialog-interactive">
          <h2 id="wb-int-dlg-title" class="mn-dialog-title">${esc(title)}</h2>
          <p id="wb-int-dlg-body" class="mn-dialog-body">Configurado con closedby="${closedby}"${destructive ? ' y estilo destructivo.' : '.'}</p>
          <div class="mn-dialog-actions">
            <button type="button" class="mn-button" data-mn-variant="text" data-int-cancel>Cancelar</button>
            <button type="button" class="mn-button" data-mn-variant="filled" data-int-ok>${destructive ? 'Eliminar' : 'Aceptar'}</button>
          </div>
        </dialog>
      `;
      const dlg = row.querySelector<HTMLDialogElement>('#wb-int-dialog')!;
      row.querySelector('[data-open-int-dlg]')!.addEventListener('click', () => {
        dlg.showModal();
        ctx.log(`dialog interactive: showModal (closedby=${closedby})`);
      });
      row.querySelector('[data-int-cancel]')!.addEventListener('click', () => {
        dlg.close('cancel');
        ctx.log('dialog interactive: cancel');
      });
      row.querySelector('[data-int-ok]')!.addEventListener('click', () => {
        dlg.close('accept');
        ctx.log('dialog interactive: accept');
      });
      row.querySelector('[data-open-int-confirm]')!.addEventListener('click', async () => {
        const ok = await confirmDialog({
          title,
          body: 'Esta confirmación se creó usando los knobs activos del Workbench.',
          confirmLabel: destructive ? 'Eliminar' : 'Aceptar',
          cancelLabel: 'Cancelar',
          destructive,
        });
        ctx.log(`dialog interactive confirmDialog: ${ok}`);
      });
      s.appendChild(row);
      host.appendChild(s);
    },
    renderMatrix(host, ctx) {
      const s = section('Dialog y confirmDialog()', '', 'dialog-matrix');
      const row = document.createElement('div');
      row.className = 'wb-row';
      row.innerHTML = `
        <button type="button" class="mn-button" data-mn-variant="filled" data-qa="dialog-open-std">Abrir Dialog Modal</button>
        <button type="button" class="mn-button" data-mn-variant="tonal" data-qa="dialog-open-confirm">confirmDialog() Destructivo</button>
        <dialog id="wb-sample-dialog" class="mn-dialog" closedby="any" aria-labelledby="wb-dlg-title" aria-describedby="wb-dlg-body" data-qa="dialog-el">
          <h2 id="wb-dlg-title" class="mn-dialog-title">¿Descartar borrador?</h2>
          <p id="wb-dlg-body" class="mn-dialog-body">Los cambios sin guardar en este componente se perderán de forma permanente.</p>
          <div class="mn-dialog-actions">
            <button type="button" class="mn-button" data-mn-variant="text" data-qa="dialog-cancel">Cancelar</button>
            <button type="button" class="mn-button" data-mn-variant="filled" data-qa="dialog-accept">Descartar</button>
          </div>
        </dialog>
      `;
      const dlg = row.querySelector<HTMLDialogElement>('#wb-sample-dialog')!;
      row.querySelector('[data-qa="dialog-open-std"]')!.addEventListener('click', () => {
        dlg.showModal();
        ctx.log('dialog: showModal()');
      });
      row.querySelector('[data-qa="dialog-cancel"]')!.addEventListener('click', () => {
        dlg.close('cancel');
        ctx.log('dialog: closed (cancel)');
      });
      row.querySelector('[data-qa="dialog-accept"]')!.addEventListener('click', () => {
        dlg.close('accept');
        ctx.log('dialog: closed (accept)');
      });
      row.querySelector('[data-qa="dialog-open-confirm"]')!.addEventListener('click', async () => {
        const ok = await confirmDialog({
          title: 'Eliminar token personalizado',
          body: 'Esta acción eliminará el esquema de prueba de la sesión actual.',
          confirmLabel: 'Eliminar',
          cancelLabel: 'Mantener',
          destructive: true,
        });
        ctx.log(`confirmDialog resolved: ${ok}`);
      });
      s.appendChild(row);
      host.appendChild(s);
    },
  },

  /* ==========================================================================
   * 14b. MORPH (A DIALOG THAT GROWS FROM ITS BUTTON)
   * ========================================================================== */
  {
    id: 'morph-modal',
    title: 'Morph Modal (Container Transform)',
    category: 'Overlays',
    description: 'El diálogo crece desde el botón, el FAB o la tarjeta que lo abre y vuelve a él al cerrarse, sea como sea que se cierre.',
    knobs: [
      { type: 'boolean', key: 'fullscreen', label: 'Fullscreen <600px', defaultValue: true },
      { type: 'boolean', key: 'blurContent', label: 'Blur contenido', defaultValue: true },
      { type: 'boolean', key: 'hideTrigger', label: 'Ocultar origen', defaultValue: false },
    ],
    renderInteractive(host, ctx) {
      const s = section('Interactive', '', 'morph-modal-interactive');
      const fullscreen = Boolean(ctx.knobs.fullscreen ?? true);
      const blurContent = Boolean(ctx.knobs.blurContent ?? true);
      const hideTrigger = Boolean(ctx.knobs.hideTrigger ?? false);
      const wrap = document.createElement('div');
      wrap.className = 'wb-row';
      wrap.innerHTML = `
        <button type="button" class="mn-button" data-mn-variant="filled" data-morph-int-trigger="btn" data-qa="morph-int-btn">${icon(ICONS.sparkles)}Expandir Botón</button>
        <button type="button" class="mn-fab" data-mn-variant="tertiary-container" data-morph-int-trigger="fab" aria-label="Expandir FAB" data-qa="morph-int-fab">${icon(ICONS.fab)}</button>
        <dialog id="wb-int-morph-dlg" class="mn-dialog"${fullscreen ? ' data-mn-fullscreen' : ''} closedby="any" aria-labelledby="wb-int-morph-title" data-qa="morph-int-dialog">
          <h2 id="wb-int-morph-title" class="mn-dialog-title">Morph Modal Interactivo</h2>
          <p class="mn-dialog-body">fullscreen=${String(fullscreen)} · blurContent=${String(blurContent)} · hideTrigger=${String(hideTrigger)}</p>
          <div class="mn-dialog-actions">
            <button type="button" class="mn-button" data-mn-variant="text" command="close" commandfor="wb-int-morph-dlg">Cerrar</button>
            <button type="button" class="mn-button" data-mn-variant="filled" command="close" commandfor="wb-int-morph-dlg">Confirmar</button>
          </div>
        </dialog>
      `;
      const dlg = wrap.querySelector<HTMLDialogElement>('#wb-int-morph-dlg')!;
      for (const trigger of wrap.querySelectorAll<HTMLElement>('[data-morph-int-trigger]')) {
        ctx.onCleanup(enhanceMorph(trigger, { target: dlg, blurContent, hideTrigger }));
        trigger.addEventListener('click', () => ctx.log(`morph-modal interactive: open from ${trigger.dataset.morphIntTrigger}`));
      }
      ctx.onCleanup(() => dlg.close());
      s.appendChild(wrap);
      host.appendChild(s);
    },
    renderMatrix(host, ctx) {
      const s = section('Container Transform', '', 'morph-modal-main');
      const wrap = document.createElement('div');
      wrap.className = 'wb-col';
      wrap.innerHTML = `
        <div class="wb-row" style="align-items:center">
          <button type="button" class="mn-button" data-mn-variant="filled" data-mn-size="m" data-morph-trigger="btn" data-qa="morph-btn">${icon(ICONS.sparkles)}Transformar desde Botón</button>
          <button type="button" class="mn-fab" data-mn-variant="tertiary-container" data-morph-trigger="fab" aria-label="Transformar desde FAB" data-qa="morph-fab">${icon(ICONS.fab)}</button>
        </div>
        <article class="mn-card" data-mn-variant="filled" data-mn-interactive tabindex="0" data-morph-trigger="card" style="max-inline-size:360px" data-qa="morph-card">
          <strong class="mn-title-medium mn-emphasized">Tarjeta interactiva → Modal</strong>
          <p class="mn-body-small" style="margin:0;color:var(--mn-color-on-surface-variant)">Haz clic: la tarjeta crece hasta convertirse en el diálogo.</p>
        </article>
        <dialog id="wb-morph-dlg" class="mn-dialog"${ctx.knobs.fullscreen === false ? '' : ' data-mn-fullscreen'} closedby="any" aria-labelledby="wb-morph-title" data-qa="morph-dialog">
          <h2 id="wb-morph-title" class="mn-dialog-title">Container Transform</h2>
          <p class="mn-dialog-body">Este <code>&lt;dialog&gt;</code> salió de lo que pulsaste y vuelve a su sitio al cerrarlo: con un botón, con Escape o pulsando fuera. En pantallas de menos de 600px ocupa toda la ventana.</p>
          <div class="mn-dialog-actions">
            <button type="button" class="mn-button" data-mn-variant="text" command="close" commandfor="wb-morph-dlg" data-qa="morph-close">Cancelar</button>
            <button type="button" class="mn-button" data-mn-variant="filled" command="close" commandfor="wb-morph-dlg">Confirmar</button>
          </div>
        </dialog>
      `;

      const dlg = wrap.querySelector<HTMLDialogElement>('#wb-morph-dlg')!;
      const titleEl = wrap.querySelector('#wb-morph-title')!;

      wrap.querySelectorAll<HTMLElement>('[data-morph-trigger]').forEach((trg) => {
        const kind = trg.dataset.morphTrigger;
        // Before the dialog is measured
        trg.addEventListener('click', () => {
          titleEl.textContent = kind === 'fab' ? 'Nueva acción (desde FAB)' : kind === 'card' ? 'Detalle de Tarjeta' : 'Container Transform';
          ctx.log(`morph-modal: open from ${kind}`);
        });
        ctx.onCleanup(
          enhanceMorph(trg, {
            target: dlg,
            blurContent: Boolean(ctx.knobs.blurContent ?? true),
            hideTrigger: Boolean(ctx.knobs.hideTrigger ?? false),
          }),
        );
      });

      s.appendChild(wrap);
      host.appendChild(s);
    },
  },

  /* ==========================================================================
   * 15. BOTTOM SHEET, SIDE SHEET & DRAGGABLE DETENT SHEET
   * ========================================================================== */
  {
    id: 'sheet',
    title: 'Bottom & Side Sheets (Detents)',
    category: 'Overlays',
    description: 'Bottom Sheet, Start/End Side Sheets con guarda de 32px contra overshoot + Bottom Sheet arrastrable con detents GPU.',
    knobs: [
      { type: 'select', key: 'edge', label: 'Borde', options: ['bottom', 'start', 'end'], defaultValue: 'bottom' },
      { type: 'boolean', key: 'detents', label: 'Detents (bottom)', defaultValue: true },
      { type: 'boolean', key: 'detached', label: 'Detached (side)', defaultValue: false },
      { type: 'boolean', key: 'resizable', label: 'Resizable (side)', defaultValue: true },
    ],
    renderInteractive(host, ctx) {
      const s = section('Interactive', '', 'sheet-interactive');
      const edge = String(ctx.knobs.edge ?? 'bottom');
      const useDetents = Boolean(ctx.knobs.detents);
      const detached = Boolean(ctx.knobs.detached);
      const resizable = Boolean(ctx.knobs.resizable);
      const isSide = edge !== 'bottom';
      const row = document.createElement('div');
      row.className = 'wb-row';
      row.innerHTML = `
        <button type="button" class="mn-button" data-mn-variant="filled" data-qa="sheet-int-open">Abrir Sheet (${esc(edge)})</button>
        <span class="wb-cell-label" data-qa="sheet-int-status">Listo · edge=${esc(edge)}</span>
        <dialog class="mn-sheet" data-mn-edge="${esc(edge)}" ${isSide && detached ? 'data-mn-detached' : ''} ${isSide && resizable ? 'data-mn-resizable' : ''} closedby="any" data-qa="sheet-int-dlg">
          <div class="mn-sheet-header">
            <h3 class="mn-title-large mn-emphasized" style="margin:0">Sheet (${esc(edge)})</h3>
            <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" data-int-close aria-label="Cerrar">${icon(ICONS.close)}</button>
          </div>
          <div class="mn-sheet-content">
            <p class="mn-body-medium" style="margin:0;color:var(--mn-color-on-surface-variant)">${
              isSide
                ? `Side Sheet en borde ${edge}${detached ? ' · detached' : ''}${resizable ? ' · arrastrable para redimensionar' : ''}.`
                : `Bottom Sheet${useDetents ? ' con detents collapsed · half · full.' : ' estándar.'}`
            }</p>
          </div>
          <div class="mn-sheet-footer">
            <button type="button" class="mn-button" data-mn-variant="filled" data-int-close>Cerrar</button>
          </div>
        </dialog>
      `;
      const dlg = row.querySelector<HTMLDialogElement>('[data-qa="sheet-int-dlg"]')!;
      const status = row.querySelector<HTMLElement>('[data-qa="sheet-int-status"]')!;
      if (!isSide && useDetents) {
        ctx.onCleanup(
          enhanceBottomSheet(dlg, {
            detents: ['collapsed', 'half', 'full'],
            detent: 'half',
            onDetentChange: ({ detent }) => {
              status.textContent = `Detent: ${detent}`;
              ctx.log(`sheet interactive detent: ${detent}`);
            },
          }),
        );
      } else if (isSide && resizable) {
        ctx.onCleanup(
          enhanceSideSheet(dlg, {
            resizable: true,
            minWidth: 260,
            maxWidth: 600,
            onSizeChange: (w) => {
              status.textContent = `Ancho: ${w}px`;
            },
          }),
        );
      }
      const onOpen = () => {
        if (!dlg.open) dlg.showModal();
        ctx.log(`sheet interactive: open (${edge})`);
      };
      const onClose = () => dlg.close();
      const closeBtns = Array.from(row.querySelectorAll('[data-int-close]'));
      row.querySelector('[data-qa="sheet-int-open"]')!.addEventListener('click', onOpen);
      closeBtns.forEach((b) => b.addEventListener('click', onClose));
      ctx.onCleanup(() => {
        closeBtns.forEach((b) => b.removeEventListener('click', onClose));
        if (dlg.open) dlg.close();
      });
      s.appendChild(row);
      host.appendChild(s);
    },
    renderMatrix(host, ctx) {
      const s = section('Bottom · Start · End · Detents', '', 'sheet-matrix');
      const row = document.createElement('div');
      row.className = 'wb-row';
      row.innerHTML = `
        <button type="button" class="mn-button" data-mn-variant="filled" data-qa="sheet-open-bottom">Bottom Sheet</button>
        <button type="button" class="mn-button" data-mn-variant="tonal" data-qa="sheet-open-detent">Draggable Detent Sheet</button>
        <button type="button" class="mn-button" data-mn-variant="outlined" data-qa="sheet-open-start">Side Sheet (Start)</button>
        <button type="button" class="mn-button" data-mn-variant="outlined" data-qa="sheet-open-end">Side Sheet (End)</button>
        <button type="button" class="mn-button" data-mn-variant="filled" data-qa="sheet-open-detached">Detached + Resizable Side Sheet</button>

        <dialog class="mn-sheet" data-mn-edge="bottom" closedby="any" data-qa="sheet-bottom">
          <h3 class="mn-title-large mn-emphasized" style="margin:0 0 8px">Bottom Sheet Estándar</h3>
          <p class="mn-body-medium" style="margin:0 0 16px;color:var(--mn-color-on-surface-variant)">Incluye guarda de sombra sólida de 32px en la base para que el rebote del resorte nunca muestre hueco inferior.</p>
          <button type="button" class="mn-button" data-mn-variant="filled" data-close>Cerrar</button>
        </dialog>

        <dialog class="mn-sheet" data-mn-edge="bottom" closedby="any" data-qa="sheet-detent">
          <h3 class="mn-title-large mn-emphasized" style="margin:0 0 8px">Draggable Detent Sheet</h3>
          <p class="mn-body-medium" style="margin:0 0 12px;color:var(--mn-color-on-surface-variant)">Arrastra el handle arriba/abajo (o usa flechas / clic) entre detents: collapsed · half · full.</p>
          <p class="mn-label-large" data-qa="sheet-detent-status" style="color:var(--mn-color-primary)">Detent activo: half</p>
          <div class="wb-col" style="margin-top:16px">
            ${Array.from({ length: 6 }, (_, i) => `<div class="mn-card" data-mn-variant="outlined" style="padding:12px">Contenido desplazable #${i + 1}</div>`).join('')}
          </div>
        </dialog>

        <dialog class="mn-sheet" data-mn-edge="start" closedby="any" data-qa="sheet-start">
          <h3 class="mn-title-large mn-emphasized" style="margin:0 0 8px">Start Side Sheet</h3>
          <p class="mn-body-medium" style="margin:0 0 16px;color:var(--mn-color-on-surface-variant)">Borde inicial lógico (izquierda en LTR, derecha en RTL).</p>
          <button type="button" class="mn-button" data-mn-variant="tonal" data-close>Cerrar</button>
        </dialog>

        <dialog class="mn-sheet" data-mn-edge="end" closedby="any" data-qa="sheet-end">
          <h3 class="mn-title-large mn-emphasized" style="margin:0 0 8px">End Side Sheet</h3>
          <p class="mn-body-medium" style="margin:0 0 16px;color:var(--mn-color-on-surface-variant)">Borde final lógico (derecha en LTR, izquierda en RTL).</p>
          <button type="button" class="mn-button" data-mn-variant="tonal" data-close>Cerrar</button>
        </dialog>

        <dialog class="mn-sheet" data-mn-edge="end" data-mn-detached data-mn-resizable closedby="any" data-qa="sheet-detached">
          <div class="mn-sheet-header">
            <h3 class="mn-title-large mn-emphasized" style="margin:0">Detached &amp; Resizable</h3>
            <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" data-close aria-label="Cerrar">${icon(ICONS.close)}</button>
          </div>
          <div class="mn-sheet-content">
            <p class="mn-body-medium" style="margin:0 0 12px;color:var(--mn-color-on-surface-variant)">Arrastra el borde lateral izquierdo (o usa flechas ← / →) para redimensionar este panel o deslízalo hacia afuera para cerrarlo. En móviles &lt;480px se acopla automáticamente a pantalla completa.</p>
            <div class="mn-card" data-mn-variant="filled" style="padding:14px">
              <strong class="mn-label-large">Ancho actual</strong>
              <span class="mn-body-small" data-qa="sheet-width-out">400px (arrastra para cambiar)</span>
            </div>
          </div>
          <div class="mn-sheet-footer">
            <button type="button" class="mn-button" data-mn-variant="filled" data-close>Guardar</button>
            <button type="button" class="mn-button" data-mn-variant="text" data-close>Cancelar</button>
          </div>
        </dialog>
      `;

      const bottom = row.querySelector<HTMLDialogElement>('[data-qa="sheet-bottom"]')!;
      const detent = row.querySelector<HTMLDialogElement>('[data-qa="sheet-detent"]')!;
      const start = row.querySelector<HTMLDialogElement>('[data-qa="sheet-start"]')!;
      const end = row.querySelector<HTMLDialogElement>('[data-qa="sheet-end"]')!;
      const detached = row.querySelector<HTMLDialogElement>('[data-qa="sheet-detached"]')!;
      const widthOut = row.querySelector<HTMLElement>('[data-qa="sheet-width-out"]')!;
      const status = row.querySelector<HTMLElement>('[data-qa="sheet-detent-status"]')!;

      ctx.onCleanup(
        enhanceSideSheet(detached, {
          resizable: true,
          minWidth: 280,
          maxWidth: 640,
          onSizeChange: (w) => {
            widthOut.textContent = `${w}px`;
          },
        }),
      );

      ctx.onCleanup(
        enhanceBottomSheet(detent, {
          detents: ['collapsed', 'half', 'full'],
          detent: 'half',
          onDetentChange: (change) => {
            status.textContent = `Detent activo: ${change.detent}`;
            ctx.log(`bottom-sheet detent: ${change.detent}`);
          },
        }),
      );

      row.querySelector('[data-qa="sheet-open-bottom"]')!.addEventListener('click', () => bottom.showModal());
      row.querySelector('[data-qa="sheet-open-detent"]')!.addEventListener('click', () => detent.showModal());
      row.querySelector('[data-qa="sheet-open-start"]')!.addEventListener('click', () => start.showModal());
      row.querySelector('[data-qa="sheet-open-end"]')!.addEventListener('click', () => end.showModal());
      row.querySelector('[data-qa="sheet-open-detached"]')!.addEventListener('click', () => detached.showModal());
      row.querySelectorAll('[data-close]').forEach((b) =>
        b.addEventListener('click', () => (b.closest('dialog') as HTMLDialogElement)?.close()),
      );

      s.appendChild(row);
      host.appendChild(s);
    },
  },

  /* ==========================================================================
   * 16. MENU (STANDARD, VIBRANT & COLLISION FLIP NEAR 4 CORNERS)
   * ========================================================================== */
  {
    id: 'menu',
    title: 'Menu (Standard & Vibrant)',
    category: 'Overlays',
    description: 'Menús Popover Standard y Vibrant con posicionamiento anclado y prueba de colisión en las 4 esquinas.',
    knobs: [
      { type: 'select', key: 'variant', label: 'Variante', options: ['standard', 'vibrant'], defaultValue: 'standard' },
      { type: 'select', key: 'placement', label: 'Posición', options: ['bottom-start', 'bottom-end', 'top-start', 'top-end'], defaultValue: 'bottom-start' },
      { type: 'boolean', key: 'showIcons', label: 'Con íconos', defaultValue: true },
    ],
    renderInteractive(host, ctx) {
      const s = section('Interactive', '', 'menu-interactive');
      const variant = String(ctx.knobs.variant ?? 'standard');
      const placement = String(ctx.knobs.placement ?? 'bottom-start') as 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end';
      const showIcons = Boolean(ctx.knobs.showIcons);
      const mid = 'wb-int-menu';
      const stage = document.createElement('div');
      stage.className = 'wb-menu-stage';
      stage.setAttribute('data-qa', 'menu-int-stage');
      stage.style.cssText =
        'position:relative;display:flex;align-items:center;justify-content:center;min-block-size:clamp(300px, 62dvh, 420px);padding:16px;border-radius:18px;border:1px dashed var(--mn-color-outline-variant);background:var(--mn-color-surface)';
      const wrap = document.createElement('div');
      wrap.className = 'wb-row';
      wrap.style.justifyContent = 'center';
      wrap.innerHTML = `
        <button type="button" class="mn-button" data-mn-variant="${variant === 'vibrant' ? 'filled' : 'tonal'}" popovertarget="${mid}" aria-haspopup="menu" data-qa="menu-int-trigger">Abrir Menu (${esc(variant)})</button>
        <div id="${mid}" class="mn-menu" data-mn-placement="${placement}" ${variant === 'vibrant' ? 'data-mn-variant="vibrant"' : ''} popover role="menu" style="min-inline-size:236px" data-qa="menu-int-pop">
          <button type="button" class="mn-menu-item" role="menuitemradio" aria-checked="true">${showIcons ? icon(ICONS.check) : ''}Opción activa</button>
          <button type="button" class="mn-menu-item" role="menuitemradio" aria-checked="false">${showIcons ? icon(ICONS.sparkles) : ''}Duplicar</button>
          <button type="button" class="mn-menu-item" role="menuitemradio" aria-checked="false">${showIcons ? icon(ICONS.palette) : ''}Cambiar estilo</button>
          <button type="button" class="mn-menu-item" role="menuitemradio" aria-checked="false">${showIcons ? icon(ICONS.close) : ''}Archivar</button>
        </div>
      `;
      const pop = wrap.querySelector<HTMLElement>(`#${mid}`)!;
      const status = document.createElement('div');
      status.className = 'wb-cell-label';
      status.setAttribute('data-qa', 'menu-int-status');
      status.style.cssText = 'position:absolute;inset-block-start:10px;inset-inline-start:14px;pointer-events:none';
      status.textContent = `Solicitada: ${placement} · Efectiva: —`;
      const onToggle = (e: Event) => {
        if ((e as ToggleEvent).newState !== 'open') return;
        // enhanceAll() attaches enhanceMenu() after renderInteractive(), so it positions the popover in
        // its own toggle listener; a macrotask lets every listener finish before reading the effective side.
        window.setTimeout(() => {
          if (!pop.isConnected) return;
          const placed = pop.getAttribute('data-mn-placed') ?? '—';
          const flipped = placed !== '—' && placed !== placement;
          status.textContent = `Solicitada: ${placement} · Efectiva: ${placed}${flipped ? ' (volteó por colisión)' : ''}`;
          ctx.log(`menu interactive (${variant}): open · solicitada=${placement}, efectiva=${placed}${flipped ? ' (flip)' : ''}`);
        }, 0);
      };
      const onClick = (e: MouseEvent) => {
        const item = (e.target as Element).closest<HTMLElement>('.mn-menu-item');
        if (!item) return;
        pop.querySelectorAll('.mn-menu-item').forEach((m) => m.setAttribute('aria-checked', String(m === item)));
        ctx.log(`menu interactive: "${item.textContent?.trim()}"`);
        pop.hidePopover?.();
      };
      pop.addEventListener('toggle', onToggle);
      pop.addEventListener('click', onClick);
      ctx.onCleanup(() => {
        pop.removeEventListener('toggle', onToggle);
        pop.removeEventListener('click', onClick);
        try { pop.hidePopover?.(); } catch {}
      });
      stage.append(wrap, status);
      s.appendChild(stage);
      host.appendChild(s);
    },
    renderMatrix(host, ctx) {
      const s = section('Menús anclados', '', 'menu-matrix');
      const arena = document.createElement('div');
      arena.className = 'wb-edge-arena';
      arena.setAttribute('data-qa', 'menu-arena');
      // Tall enough for 4-item menus to open inward from the top/bottom rows; collision flips against the viewport.
      arena.style.minBlockSize = '320px';

      const configs = [
        { id: 'tl', label: 'Top-Left Standard', variant: 'standard', placement: 'bottom-start' as const },
        { id: 'tr', label: 'Top-Right Vibrant', variant: 'vibrant', placement: 'bottom-end' as const },
        { id: 'bl', label: 'Bottom-Left Standard', variant: 'standard', placement: 'top-start' as const },
        { id: 'br', label: 'Bottom-Right Vibrant', variant: 'vibrant', placement: 'top-end' as const },
      ];
      const matrixStatus = document.createElement('div');
      matrixStatus.className = 'wb-cell-label';
      matrixStatus.setAttribute('data-qa', 'menu-matrix-status');
      matrixStatus.textContent = 'Solicitada: — · Efectiva: —';

      const makeBtnAndMenu = (cfg: (typeof configs)[number]) => {
        const w = document.createElement('div');
        const mid = `wb-menu-${cfg.id}`;
        w.innerHTML = `
          <button type="button" class="mn-button" data-mn-variant="${cfg.variant === 'vibrant' ? 'filled' : 'tonal'}" popovertarget="${mid}" aria-haspopup="menu" data-qa="menu-trigger-${cfg.id}">${cfg.label}</button>
          <div id="${mid}" class="mn-menu" data-mn-placement="${cfg.placement}" ${cfg.variant === 'vibrant' ? 'data-mn-variant="vibrant"' : ''} popover role="menu" data-qa="menu-pop-${cfg.id}">
            <button type="button" class="mn-menu-item" role="menuitemradio" aria-checked="true">${icon(ICONS.check)}Opción activa</button>
            <button type="button" class="mn-menu-item" role="menuitemradio" aria-checked="false">${icon(ICONS.sparkles)}Duplicar elemento</button>
            <button type="button" class="mn-menu-item" role="menuitemradio" aria-checked="false">${icon(ICONS.palette)}Cambiar estilo</button>
            <button type="button" class="mn-menu-item" role="menuitemradio" aria-checked="false">${icon(ICONS.close)}Archivar</button>
          </div>
        `;
        const pop = w.querySelector<HTMLElement>(`#${mid}`)!;
        pop.addEventListener('toggle', (e) => {
          if ((e as ToggleEvent).newState !== 'open') return;
          window.setTimeout(() => {
            if (!pop.isConnected) return;
            const placed = pop.getAttribute('data-mn-placed') ?? '—';
            const flipped = placed !== '—' && placed !== cfg.placement;
            matrixStatus.textContent = `Solicitada: ${cfg.placement} · Efectiva: ${placed}${flipped ? ' (volteó por colisión)' : ''}`;
            ctx.log(`menu ${cfg.id}: open · solicitada=${cfg.placement}, efectiva=${placed}${flipped ? ' (flip)' : ''}`);
          }, 0);
        });
        pop.addEventListener('click', (e) => {
          const item = (e.target as Element).closest<HTMLElement>('.mn-menu-item');
          if (!item) return;
          pop.querySelectorAll('.mn-menu-item').forEach((m) => m.setAttribute('aria-checked', String(m === item)));
          ctx.log(`menu ${cfg.id}: selected "${item.textContent?.trim()}"`);
          pop.hidePopover?.();
        });
        ctx.onCleanup(() => {
          try { pop.hidePopover?.(); } catch {}
        });
        return w;
      };

      const topRow = document.createElement('div');
      topRow.className = 'wb-edge-row';
      topRow.append(makeBtnAndMenu(configs[0]!), makeBtnAndMenu(configs[1]!));

      const botRow = document.createElement('div');
      botRow.className = 'wb-edge-row';
      botRow.append(makeBtnAndMenu(configs[2]!), makeBtnAndMenu(configs[3]!));

      arena.append(topRow, botRow);
      s.append(arena, matrixStatus);

      const sCtx = section('Context Menu', 'Clic derecho o Shift+F10', 'menu-context');
      const ctxZone = document.createElement('div');
      ctxZone.className = 'mn-card';
      ctxZone.setAttribute('data-mn-variant', 'filled');
      ctxZone.tabIndex = 0;
      ctxZone.setAttribute('data-qa', 'context-zone');
      ctxZone.style.cssText = 'min-block-size:120px;align-items:center;justify-content:center;text-align:center;cursor:context-menu';
      ctxZone.innerHTML = `
        <strong class="mn-title-medium mn-emphasized">Zona de Context Menu</strong>
        <span class="mn-body-small" style="color:var(--mn-color-on-surface-variant)">Clic derecho (o enfoca + Shift+F10) para abrir el menú clamped al viewport.</span>
        <div id="wb-ctx-menu" class="mn-menu" popover role="menu" data-qa="context-menu">
          <button type="button" class="mn-menu-item">${icon(ICONS.sparkles)}Inspeccionar elemento</button>
          <button type="button" class="mn-menu-item">${icon(ICONS.check)}Copiar token CSS</button>
          <hr class="mn-menu-divider" />
          <button type="button" class="mn-menu-item">${icon(ICONS.close)}Eliminar</button>
        </div>
      `;
      const ctxMenu = ctxZone.querySelector<HTMLElement>('#wb-ctx-menu')!;
      ctx.onCleanup(
        enhanceContextMenu(ctxZone, {
          menu: ctxMenu,
          onOpenChange: ({ open, target }) => ctx.log(`context-menu ${open ? `opened over <${target?.localName}>` : 'closed'}`),
        }),
      );
      ctxMenu.addEventListener('click', (e) => {
        const it = (e.target as Element).closest('.mn-menu-item');
        if (it) ctx.log(`context-menu: ${it.textContent?.trim()}`);
      });
      sCtx.appendChild(ctxZone);
      host.append(s, sCtx);
    },
  },

  /* ==========================================================================
   * 17. SNACKBAR & FIFO QUEUE
   * ========================================================================== */
  {
    id: 'snackbar',
    title: 'Snackbar & FIFO Queue',
    category: 'Overlays',
    description: 'Popover manual sin robo de foco, botón de acción, cola FIFO estricta e interrupción inmediata.',
    knobs: [
      { type: 'text', key: 'message', label: 'Mensaje', defaultValue: 'Cambios guardados correctamente' },
      { type: 'boolean', key: 'showAction', label: 'Con acción', defaultValue: true },
      { type: 'text', key: 'actionLabel', label: 'Acción', defaultValue: 'Deshacer' },
      { type: 'range', key: 'durationMs', label: 'Duración (ms)', min: 1000, max: 6000, step: 500, defaultValue: 3500 },
    ],
    renderInteractive(host, ctx) {
      const s = section('Interactive', '', 'snackbar-interactive');
      const message = String(ctx.knobs.message || 'Cambios guardados');
      const showAction = Boolean(ctx.knobs.showAction);
      const actionLabel = String(ctx.knobs.actionLabel || 'Deshacer');
      const durationMs = Number(ctx.knobs.durationMs ?? 3500);
      const row = document.createElement('div');
      row.className = 'wb-row';
      row.innerHTML = `<button type="button" class="mn-button" data-mn-variant="filled" data-qa="snack-interactive">Lanzar Snackbar (${durationMs}ms)</button>`;
      row.querySelector('button')!.addEventListener('click', () => {
        showSnackbar(message, {
          ...(showAction ? { actionLabel, onAction: () => ctx.log(`snackbar interactive: "${actionLabel}"`) } : {}),
          durationMs,
        });
        ctx.log(`snackbar interactive: "${message}" (${durationMs}ms)`);
      });
      s.appendChild(row);
      host.appendChild(s);
    },
    renderMatrix(host, ctx) {
      const s = section('Snackbar y cola FIFO', '', 'snackbar-matrix');
      const row = document.createElement('div');
      row.className = 'wb-row';
      row.innerHTML = `
        <button type="button" class="mn-button" data-mn-variant="filled" data-qa="snack-single">Mostrar Snackbar</button>
        <button type="button" class="mn-button" data-mn-variant="tonal" data-qa="snack-queue">Encolar 3 (FIFO)</button>
        <button type="button" class="mn-button" data-mn-variant="outlined" data-qa="snack-immediate">Interrumpir (inmediato)</button>
        <button type="button" class="mn-button" data-mn-variant="text" data-qa="snack-clear">Limpiar cola</button>
      `;
      row.querySelector('[data-qa="snack-single"]')!.addEventListener('click', () => {
        showSnackbar('Elemento archivado correctamente', {
          actionLabel: 'Deshacer',
          durationMs: 3500,
          onAction: () => ctx.log('snackbar: Deshacer pulsado'),
        });
        ctx.log('snackbar: enqueued single');
      });
      row.querySelector('[data-qa="snack-queue"]')!.addEventListener('click', () => {
        showSnackbar('Mensaje FIFO 1 de 3', { durationMs: 900 });
        showSnackbar('Mensaje FIFO 2 de 3', { durationMs: 900 });
        showSnackbar('Mensaje FIFO 3 de 3', { actionLabel: 'OK', durationMs: 1500 });
        ctx.log('snackbar: enqueued 3 FIFO messages');
      });
      row.querySelector('[data-qa="snack-immediate"]')!.addEventListener('click', () => {
        showSnackbar('Alerta prioritaria inmediata', { immediate: true, actionLabel: 'Ver', durationMs: 2500 });
        ctx.log('snackbar: immediate interrupt');
      });
      row.querySelector('[data-qa="snack-clear"]')!.addEventListener('click', () => {
        clearSnackbars();
        ctx.log('snackbar: cleared');
      });

      s.appendChild(row);
      ctx.onCleanup(() => clearSnackbars());
      host.appendChild(s);
    },
  },

  /* ==========================================================================
   * 18. TOOLTIP (PLAIN & RICH — WCAG 1.4.13 + EDGE CLAMPING)
   * ========================================================================== */
  {
    id: 'tooltip',
    title: 'Tooltip (Plain & Rich)',
    category: 'Overlays',
    description: 'WCAG 1.4.13 hoverable + focusable + Escape + posicionamiento seguro en bordes del viewport.',
    knobs: [
      { type: 'select', key: 'variant', label: 'Variante', options: ['plain', 'rich'], defaultValue: 'rich' },
      { type: 'select', key: 'placement', label: 'Posición', options: ['bottom', 'top', 'bottom-start', 'bottom-end'], defaultValue: 'bottom' },
      { type: 'text', key: 'text', label: 'Texto', defaultValue: 'Hover o foco para inspeccionar (Escape cierra).' },
    ],
    renderInteractive(host, ctx) {
      const s = section('Interactive', '', 'tooltip-interactive');
      const variant = String(ctx.knobs.variant ?? 'rich');
      const placement = String(ctx.knobs.placement ?? 'bottom');
      const text = esc(ctx.knobs.text || 'Tooltip Expressive');
      const tipId = 'wb-int-tip';
      const row = document.createElement('div');
      row.className = 'wb-row';
      row.innerHTML = `
        <button type="button" class="mn-button" data-mn-variant="filled" data-mn-tooltip="${tipId}" data-qa="tip-int-trigger">Hover o enfoca (${esc(variant)})</button>
        <div id="${tipId}" class="mn-tooltip" ${variant === 'rich' ? 'data-mn-variant="rich"' : ''} data-mn-placement="${esc(placement)}" data-qa="tip-int-pop">
          ${
            variant === 'rich'
              ? `<strong class="mn-title-small mn-emphasized" style="display:block;margin-bottom:4px">Rich Tooltip</strong><span>${text}</span>`
              : text
          }
        </div>
      `;
      const trigger = row.querySelector<HTMLElement>('[data-mn-tooltip]')!;
      const disposeTip = enhanceTooltip(trigger);
      const onFocus = () => ctx.log(`tooltip interactive (${variant}/${placement}): focus`);
      trigger.addEventListener('focus', onFocus);
      ctx.onCleanup(() => {
        trigger.removeEventListener('focus', onFocus);
        disposeTip();
      });
      s.appendChild(row);
      host.appendChild(s);
    },
    renderMatrix(host, ctx) {
      const s = section('Plain & Rich', '', 'tooltip-matrix');
      const arena = document.createElement('div');
      arena.className = 'wb-edge-arena';
      arena.innerHTML = `
        <div class="wb-edge-row">
          <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-tooltip="wb-tip-left" data-qa="tip-trigger-left">Borde Izquierdo</button>
          <button type="button" class="mn-button" data-mn-variant="filled" data-mn-tooltip="wb-tip-rich" data-qa="tip-trigger-rich">Rich Tooltip Centro</button>
          <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-tooltip="wb-tip-right" data-qa="tip-trigger-right">Borde Derecho</button>
        </div>
        <div class="wb-edge-row">
          <button type="button" class="mn-button" data-mn-variant="outlined" data-mn-tooltip="wb-tip-bottom" data-qa="tip-trigger-bottom">Borde Inferior</button>
        </div>
        <div id="wb-tip-left" class="mn-tooltip" data-qa="tip-pop-left">Tooltip plano en esquina izquierda (no debe cortarse)</div>
        <div id="wb-tip-rich" class="mn-tooltip" data-mn-variant="rich" data-qa="tip-pop-rich">
          <strong class="mn-title-small mn-emphasized" style="display:block;margin-bottom:4px">Rich Tooltip WCAG 1.4.13</strong>
          <span>Puedes mover el puntero sobre este contenido sin que desaparezca y cerrarlo con Escape.</span>
        </div>
        <div id="wb-tip-right" class="mn-tooltip" data-qa="tip-pop-right">Tooltip en borde derecho del viewport</div>
        <div id="wb-tip-bottom" class="mn-tooltip" data-qa="tip-pop-bottom">Tooltip que debe mantenerse dentro de la ventana</div>
      `;
      arena.querySelectorAll<HTMLElement>('[data-mn-tooltip]').forEach((t) => {
        ctx.onCleanup(enhanceTooltip(t));
      });
      s.appendChild(arena);
      host.appendChild(s);
    },
  },

  /* ==========================================================================
   * 19. TOP APP BAR
   * ========================================================================== */
  {
    id: 'app-bar',
    title: 'Top App Bar',
    category: 'Navegación',
    description: 'Small, Medium Flexible, Large Flexible, subtítulo, estado [data-mn-scrolled] y truncado ellipsis.',
    knobs: [
      { type: 'select', key: 'variant', label: 'Variante', options: ['small', 'medium', 'large'], defaultValue: 'small' },
      { type: 'boolean', key: 'scrolled', label: 'Scrolled', defaultValue: false },
      { type: 'boolean', key: 'showSubtitle', label: 'Subtítulo', defaultValue: true },
      { type: 'text', key: 'title', label: 'Título', defaultValue: 'Mi espacio Expressive' },
    ],
    renderInteractive(host, ctx) {
      const s = section('Interactive', '', 'app-bar-interactive');
      const variant = String(ctx.knobs.variant ?? 'small');
      const scrolled = Boolean(ctx.knobs.scrolled);
      const showSubtitle = Boolean(ctx.knobs.showSubtitle);
      const title = esc(ctx.knobs.title || 'Mi espacio Expressive');
      const attrs = [
        variant === 'small' ? '' : `data-mn-variant="${variant}"`,
        scrolled ? 'data-mn-scrolled' : '',
      ].filter(Boolean).join(' ');
      const box = document.createElement('div');
      box.className = 'wb-cell';
      box.style.cssText = 'padding:0;overflow:hidden';
      box.innerHTML = `
        <header class="mn-app-bar" ${attrs} style="position:static" data-qa="appbar-interactive">
          <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" aria-label="Menú">${icon(ICONS.menu)}</button>
          <div class="mn-app-bar-titles">
            <h3 class="mn-app-bar-title">${title}</h3>
            ${showSubtitle ? `<p class="mn-app-bar-subtitle">Variante ${variant}${scrolled ? ' · elevada' : ''}</p>` : ''}
          </div>
          <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" aria-label="Buscar">${icon(ICONS.search)}</button>
        </header>
      `;
      s.appendChild(box);
      host.appendChild(s);
    },
    renderMatrix(host) {
      const s = section('Small · Scrolled · Medium Flexible · Large Flexible', '', 'app-bar-matrix');
      const col = document.createElement('div');
      col.className = 'wb-col';
      col.innerHTML = `
        <div class="wb-cell" style="padding:0;overflow:hidden">
          <header class="mn-app-bar" style="position:static" data-qa="appbar-small">
            <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" aria-label="Menú">${icon(ICONS.menu)}</button>
            <div class="mn-app-bar-titles"><h3 class="mn-app-bar-title">Small App Bar con título largo que trunca limpio</h3><p class="mn-app-bar-subtitle">Subtítulo descriptivo</p></div>
            <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" aria-label="Buscar">${icon(ICONS.search)}</button>
          </header>
        </div>
        <div class="wb-cell" style="padding:0;overflow:hidden">
          <header class="mn-app-bar" data-mn-scrolled style="position:static" data-qa="appbar-scrolled">
            <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" aria-label="Menú">${icon(ICONS.menu)}</button>
            <div class="mn-app-bar-titles"><h3 class="mn-app-bar-title">Scrolled Elevated State</h3></div>
            <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs">Guardar</button>
          </header>
        </div>
        <div class="wb-cell" style="padding:0;overflow:hidden">
          <header class="mn-app-bar" data-mn-variant="medium" style="position:static" data-qa="appbar-medium">
            <div class="mn-app-bar-titles"><h3 class="mn-app-bar-title">Medium Flexible Bar</h3><p class="mn-app-bar-subtitle">112dp de altura</p></div>
            <button type="button" class="mn-button mn-icon-button" data-mn-variant="tonal" aria-label="Más">${icon(ICONS.sparkles)}</button>
          </header>
        </div>
        <div class="wb-cell" style="padding:0;overflow:hidden">
          <header class="mn-app-bar" data-mn-variant="large" style="position:static" data-qa="appbar-large">
            <div class="mn-app-bar-titles"><h3 class="mn-app-bar-title">Large Expressive Bar</h3><p class="mn-app-bar-subtitle">152dp flexible headline</p></div>
          </header>
        </div>
      `;
      s.appendChild(col);
      host.appendChild(s);
    },
  },

  /* ==========================================================================
   * 20. NAVIGATION BAR (@container RESPONSIVE)
   * ========================================================================== */
  {
    id: 'nav-bar',
    title: 'Navigation Bar (@container)',
    category: 'Navegación',
    description: 'Cambia automáticamente entre pills verticales (<600px) y pills horizontales (>=600px) por @container.',
    knobs: [
      { type: 'range', key: 'itemCount', label: 'Destinos', min: 3, max: 5, defaultValue: 4 },
      { type: 'boolean', key: 'showBadges', label: 'Badges', defaultValue: true },
      { type: 'select', key: 'containerMode', label: 'Contenedor', options: ['fluid', 'compact', 'medium'], defaultValue: 'fluid' },
    ],
    renderInteractive(host, ctx) {
      const s = section('Interactive', '', 'nav-bar-interactive');
      const count = Math.max(3, Math.min(5, Number(ctx.knobs.itemCount ?? 4)));
      const showBadges = Boolean(ctx.knobs.showBadges);
      const mode = String(ctx.knobs.containerMode ?? 'fluid');
      const innerSize = mode === 'medium' ? '640px' : mode === 'compact' ? 'min(100%, 360px)' : '100%';
      const defs = [
        { ic: ICONS.home, label: 'Inicio', badge: '4' },
        { ic: ICONS.search, label: 'Explorar', badge: '' },
        { ic: ICONS.palette, label: 'Temas', badge: 'dot' },
        { ic: ICONS.code, label: 'API', badge: '' },
        { ic: ICONS.sparkles, label: 'Más', badge: '1' },
      ].slice(0, count);
      const scrollWrap = document.createElement('div');
      scrollWrap.style.cssText = 'max-inline-size:100%;overflow-x:auto;scrollbar-width:thin;border-radius:var(--mn-shape-lg)';
      scrollWrap.innerHTML = `
        <div style="inline-size:${innerSize};border-radius:var(--mn-shape-lg);border:1px solid var(--mn-color-outline-variant);overflow:hidden">
          <nav class="mn-nav-bar" data-qa="navbar-interactive" aria-label="Navegación interactiva">
            ${defs
              .map(
                (d, i) =>
                  `<button type="button" class="mn-nav-item" ${i === 0 ? 'aria-current="page"' : ''}><span class="mn-nav-item-pill"><span class="mn-badge-anchor">${icon(d.ic)}${
                    showBadges && d.badge
                      ? `<span class="mn-badge" data-mn-position="top-end"${d.badge === 'dot' ? ' data-mn-dot>' : `>${d.badge}`}</span>`
                      : ''
                  }</span></span><span>${d.label}</span></button>`,
              )
              .join('')}
          </nav>
        </div>
      `;
      const nav = scrollWrap.querySelector('nav')!;
      const onClick = (e: MouseEvent) => {
        const item = (e.target as Element).closest<HTMLElement>('.mn-nav-item');
        if (!item) return;
        nav.querySelectorAll('.mn-nav-item').forEach((n) => n.removeAttribute('aria-current'));
        item.setAttribute('aria-current', 'page');
        ctx.log(`nav-bar interactive (${mode}): "${item.textContent?.trim()}"`);
      };
      nav.addEventListener('click', onClick);
      ctx.onCleanup(() => nav.removeEventListener('click', onClick));
      s.appendChild(scrollWrap);
      host.appendChild(s);
    },
    renderMatrix(host, ctx) {
      const s = section('Compact vs Medium', '', 'nav-bar-matrix');
      const col = document.createElement('div');
      col.className = 'wb-col';

      const makeBar = (widthCss: string, label: string, qa: string) => {
        const c = document.createElement('div');
        c.className = 'wb-cell';
        const fixed = qa === 'navbar-medium';
        const innerSize = fixed ? widthCss : `min(100%, ${widthCss})`;
        c.innerHTML = `<span class="wb-cell-label">${label} (${widthCss})</span>
          <div style="max-inline-size:100%;overflow-x:auto;scrollbar-width:thin;border-radius:var(--mn-shape-lg)">
            <div style="inline-size:${innerSize};border-radius:var(--mn-shape-lg);border:1px solid var(--mn-color-outline-variant);overflow:hidden">
              <nav class="mn-nav-bar" data-qa="${qa}" aria-label="${label}">
                <button type="button" class="mn-nav-item" aria-current="page"><span class="mn-nav-item-pill">${icon(ICONS.home)}</span><span>Inicio</span></button>
                <button type="button" class="mn-nav-item"><span class="mn-nav-item-pill">${icon(ICONS.search)}</span><span>Explorar</span></button>
                <button type="button" class="mn-nav-item"><span class="mn-nav-item-pill">${icon(ICONS.palette)}</span><span>Temas</span></button>
                <button type="button" class="mn-nav-item"><span class="mn-nav-item-pill">${icon(ICONS.code)}</span><span>API</span></button>
              </nav>
            </div>
          </div>`;
        const nav = c.querySelector('nav')!;
        nav.addEventListener('click', (e) => {
          const item = (e.target as Element).closest<HTMLElement>('.mn-nav-item');
          if (!item) return;
          nav.querySelectorAll('.mn-nav-item').forEach((n) => n.removeAttribute('aria-current'));
          item.setAttribute('aria-current', 'page');
          ctx.log(`nav-bar (${qa}): active "${item.textContent?.trim()}"`);
        });
        return c;
      };

      col.append(
        makeBar('360px', 'Compact container', 'navbar-compact'),
        makeBar('680px', 'Medium+ container (>=600px)', 'navbar-medium'),
      );
      s.appendChild(col);
      host.appendChild(s);
    },
  },

  /* ==========================================================================
   * 21. NAVIGATION RAIL (COLLAPSED 96dp <-> EXPANDED 256dp)
   * ========================================================================== */
  {
    id: 'nav-rail',
    title: 'Navigation Rail',
    category: 'Navegación',
    description: 'Expandable Navigation Rail M3E: colapsado (96dp) <-> expandido (256dp) con encabezados de sección.',
    knobs: [
      { type: 'boolean', key: 'expanded', label: 'Expandido', defaultValue: false },
      { type: 'boolean', key: 'showSections', label: 'Secciones', defaultValue: true },
      { type: 'boolean', key: 'showFab', label: 'Con FAB', defaultValue: true },
    ],
    renderInteractive(host, ctx) {
      const s = section('Interactive', '', 'nav-rail-interactive');
      const expanded = Boolean(ctx.knobs.expanded);
      const showSections = Boolean(ctx.knobs.showSections);
      const showFab = Boolean(ctx.knobs.showFab);
      const nav = document.createElement('nav');
      nav.className = 'mn-nav-rail';
      nav.id = 'wb-rail';
      if (expanded) nav.setAttribute('data-mn-expanded', '');
      nav.setAttribute('data-qa', 'rail-interactive');
      nav.setAttribute('aria-label', 'Rail interactivo');
      nav.style.cssText = 'position:static;max-inline-size:100%;block-size:460px;border:1px solid var(--mn-color-outline-variant);border-radius:var(--mn-shape-lg)';
      nav.innerHTML = `
        <button type="button" class="mn-button mn-icon-button" commandfor="wb-rail" command="--toggle" aria-label="Menú">${icon(ICONS.menu)}</button>
        ${showFab ? `<button type="button" class="mn-fab">${icon(ICONS.fab)}<span>Crear</span></button>` : ''}
        ${showSections ? '<span class="mn-nav-rail-section">Principal</span>' : ''}
        <button type="button" class="mn-nav-item" aria-current="page"><span class="mn-nav-item-pill">${icon(ICONS.home)}</span><span>Inicio</span></button>
        <button type="button" class="mn-nav-item"><span class="mn-nav-item-pill">${icon(ICONS.sparkles)}</span><span>Expressive</span></button>
        ${showSections ? '<span class="mn-nav-rail-section">Sistema</span>' : ''}
        <button type="button" class="mn-nav-item"><span class="mn-nav-item-pill">${icon(ICONS.palette)}</span><span>Colores</span></button>
      `;
      const onClick = (e: MouseEvent) => {
        const item = (e.target as Element).closest<HTMLElement>('.mn-nav-item');
        if (!item) return;
        nav.querySelectorAll('.mn-nav-item').forEach((n) => n.removeAttribute('aria-current'));
        item.setAttribute('aria-current', 'page');
        ctx.log(`nav-rail interactive: "${item.textContent?.trim()}"`);
      };
      nav.addEventListener('openchange', (e) => ctx.log(`nav-rail interactive: open=${(e as CustomEvent<OpenDetail>).detail.open}`));
      nav.addEventListener('click', onClick);
      ctx.onCleanup(() => nav.removeEventListener('click', onClick));
      s.appendChild(nav);
      host.appendChild(s);
    },
    renderMatrix(host, ctx) {
      const s = section('Collapsed vs Expanded', '', 'nav-rail-matrix');
      const row = document.createElement('div');
      row.className = 'wb-row';
      row.style.alignItems = 'stretch';

      const makeRail = (expanded: boolean, qa: string) => {
        const nav = document.createElement('nav');
        nav.className = 'mn-nav-rail';
        nav.id = `wb-${qa}`;
        if (expanded) nav.setAttribute('data-mn-expanded', '');
        nav.setAttribute('data-qa', qa);
        nav.style.cssText = 'position:static;block-size:400px;border:1px solid var(--mn-color-outline-variant);border-radius:var(--mn-shape-lg)';
        nav.innerHTML = `
          <button type="button" class="mn-button mn-icon-button" commandfor="wb-${qa}" command="--toggle" aria-label="Menú">${icon(ICONS.menu)}</button>
          <span class="mn-nav-rail-section">Principal</span>
          <button type="button" class="mn-nav-item" aria-current="page"><span class="mn-nav-item-pill">${icon(ICONS.home)}</span><span>Inicio</span></button>
          <button type="button" class="mn-nav-item"><span class="mn-nav-item-pill">${icon(ICONS.sparkles)}</span><span>Expressive</span></button>
          <span class="mn-nav-rail-section">Sistema</span>
          <button type="button" class="mn-nav-item"><span class="mn-nav-item-pill">${icon(ICONS.palette)}</span><span>Colores</span></button>
        `;
        nav.addEventListener('openchange', (e) => ctx.log(`nav-rail (${qa}): open=${(e as CustomEvent<OpenDetail>).detail.open}`));
        nav.addEventListener('click', (e) => {
          const item = (e.target as Element).closest<HTMLElement>('.mn-nav-item');
          if (!item) return;
          nav.querySelectorAll('.mn-nav-item').forEach((n) => n.removeAttribute('aria-current'));
          item.setAttribute('aria-current', 'page');
        });
        return nav;
      };

      row.append(makeRail(false, 'rail-collapsed'), makeRail(true, 'rail-expanded'));
      s.appendChild(row);
      host.appendChild(s);
    },
  },

  /* ==========================================================================
   * 22. TABS (ANCHOR INDICATOR + SCROLLABLE + WEB COMPONENT)
   * ========================================================================== */
  {
    id: 'tabs',
    title: 'Tabs & <mn-tabs>',
    category: 'Navegación',
    description: 'Indicador deslizante por CSS Anchor Positioning, navegación con flechas, tabpanels y Web Component.',
    knobs: [
      { type: 'range', key: 'tabCount', label: 'Pestañas', min: 2, max: 6, defaultValue: 4 },
      { type: 'range', key: 'activeTab', label: 'Activa', min: 1, max: 6, defaultValue: 1 },
      { type: 'boolean', key: 'showIcons', label: 'Con íconos', defaultValue: true },
    ],
    renderInteractive(host, ctx) {
      const s = section('Interactive', '', 'tabs-interactive');
      const count = Math.max(2, Math.min(6, Number(ctx.knobs.tabCount ?? 4)));
      const activeIdx = Math.max(0, Math.min(count - 1, Number(ctx.knobs.activeTab ?? 1) - 1));
      const showIcons = Boolean(ctx.knobs.showIcons);
      const defs = [
        { label: 'Resumen', ic: ICONS.sparkles, desc: 'Vista general y métricas del componente.' },
        { label: 'Tokens', ic: ICONS.palette, desc: 'Variables CSS y roles SPEC_2025.' },
        { label: 'Motion', ic: ICONS.motion, desc: 'Curvas linear() y transiciones de estado.' },
        { label: 'API', ic: ICONS.code, desc: 'Enhancers y utilidades TypeScript.' },
        { label: 'A11y', ic: ICONS.check, desc: 'Navegación por teclado y roles ARIA.' },
        { label: 'Buscar', ic: ICONS.search, desc: 'Filtrado y referencias rápidas.' },
      ].slice(0, count);
      const wrap = document.createElement('div');
      wrap.className = 'wb-col';
      wrap.innerHTML = `
        <div class="mn-tabs" data-qa="tabs-interactive">
          ${defs.map((d, i) => `<button type="button" class="mn-tab" aria-selected="${i === activeIdx}" aria-controls="wb-int-tp-${i + 1}">${showIcons ? icon(d.ic) : ''}${d.label}</button>`).join('')}
        </div>
        ${defs.map((d, i) => `<div id="wb-int-tp-${i + 1}" class="mn-card" data-mn-variant="outlined"${i === activeIdx ? '' : ' hidden'}>Panel ${i + 1} (${d.label}): ${d.desc}</div>`).join('')}
      `;
      const tabsEl = wrap.querySelector<HTMLElement>('.mn-tabs')!;
      ctx.onCleanup(enhanceTabs(tabsEl));
      tabsEl.addEventListener('click', (e) => {
        const t = (e.target as Element).closest('.mn-tab');
        if (t) ctx.log(`tabs interactive: "${t.textContent?.trim()}"`);
      });
      s.appendChild(wrap);
      host.appendChild(s);
    },
    renderMatrix(host, ctx) {
      const s1 = section('Tabs', '', 'tabs-main');
      const wrap = document.createElement('div');
      wrap.className = 'wb-col';
      wrap.innerHTML = `
        <div class="mn-tabs" data-qa="tabs-strip">
          <button type="button" class="mn-tab" aria-selected="true" aria-controls="wb-tp-1">${icon(ICONS.sparkles)}Resumen</button>
          <button type="button" class="mn-tab" aria-selected="false" aria-controls="wb-tp-2">${icon(ICONS.palette)}Tokens</button>
          <button type="button" class="mn-tab" aria-selected="false" aria-controls="wb-tp-3">${icon(ICONS.motion)}Animación</button>
          <button type="button" class="mn-tab" aria-selected="false" aria-controls="wb-tp-4">${icon(ICONS.code)}API</button>
        </div>
        <div id="wb-tp-1" class="mn-card" data-mn-variant="outlined">Panel 1: Resumen del componente y métricas.</div>
        <div id="wb-tp-2" class="mn-card" data-mn-variant="outlined" hidden>Panel 2: Tokens SPEC_2025 y variables CSS.</div>
        <div id="wb-tp-3" class="mn-card" data-mn-variant="outlined" hidden>Panel 3: Curvas de resorte linear() y transiciones.</div>
        <div id="wb-tp-4" class="mn-card" data-mn-variant="outlined" hidden>Panel 4: API de enhancers progresivos.</div>
      `;
      const tabsEl = wrap.querySelector<HTMLElement>('.mn-tabs')!;
      ctx.onCleanup(enhanceTabs(tabsEl));
      tabsEl.addEventListener('click', (e) => {
        const t = (e.target as Element).closest('.mn-tab');
        if (t) ctx.log(`tabs: selected "${t.textContent?.trim()}"`);
      });
      s1.appendChild(wrap);

      const s2 = section('Scrollable y <mn-tabs>', '', 'tabs-overflow');
      s2.innerHTML += `
        <mn-tabs data-qa="tabs-wc">
          ${['General', 'Colores', 'Tipografía', 'Formas', 'Resortes', 'Touch', 'RTL', 'Contraste', 'Accesibilidad', 'Rendimiento']
            .map((t, i) => `<button type="button" class="mn-tab" aria-selected="${i === 0}">${t}</button>`)
            .join('')}
        </mn-tabs>
      `;
      host.append(s1, s2);
    },
  },

  /* ==========================================================================
   * 23. NAVIGATION DRAWER (STANDARD PERMANENT & MODAL <dialog>)
   * ========================================================================== */
  {
    id: 'nav-drawer',
    title: 'Navigation Drawer (Standard & Modal)',
    category: 'Navegación',
    description: 'Drawer de navegación M3 de 360dp (permanente + modal <dialog> con secciones colapsables <details> y HCM).',
    knobs: [
      { type: 'select', key: 'mode', label: 'Modo', options: ['standard', 'modal'], defaultValue: 'standard' },
      { type: 'boolean', key: 'sectionsExpanded', label: 'Sección abierta', defaultValue: true },
      { type: 'boolean', key: 'showBadges', label: 'Badges', defaultValue: true },
    ],
    renderInteractive(host, ctx) {
      const s = section('Interactive', '', 'nav-drawer-interactive');
      const mode = String(ctx.knobs.mode ?? 'standard');
      const sectionsExpanded = Boolean(ctx.knobs.sectionsExpanded);
      const showBadges = Boolean(ctx.knobs.showBadges);
      const inner = `
        <button type="button" class="mn-nav-drawer-item" aria-current="page">${icon(ICONS.home)}<span>Inicio</span>${showBadges ? '<span class="mn-badge" style="margin-inline-start:auto">4</span>' : ''}</button>
        <button type="button" class="mn-nav-drawer-item">${icon(ICONS.sparkles)}<span>Expressive</span></button>
        <button type="button" class="mn-nav-drawer-item">${icon(ICONS.palette)}<span>Temas HCT</span></button>
        <hr class="mn-divider" />
        <details class="mn-nav-drawer-section" ${sectionsExpanded ? 'open' : ''}>
          <summary>Componentes</summary>
          <button type="button" class="mn-nav-drawer-item">${icon(ICONS.code)}<span>Botones &amp; FAB</span></button>
          <button type="button" class="mn-nav-drawer-item">${icon(ICONS.search)}<span>Campos &amp; Combobox</span></button>
        </details>
      `;
      const wrap = document.createElement('div');
      wrap.className = 'wb-col';
      if (mode === 'modal') {
        wrap.innerHTML = `
          <button type="button" class="mn-button" data-mn-variant="filled" style="align-self:flex-start" data-qa="drawer-int-open">${icon(ICONS.menu)}Abrir Modal Drawer</button>
          <dialog class="mn-nav-drawer" closedby="any" aria-label="Menú modal interactivo" data-qa="drawer-int-modal">
            <div class="mn-nav-drawer-header" style="display:flex;align-items:center;justify-content:space-between">
              <strong class="mn-title-medium mn-emphasized">Menú Modal</strong>
              <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" data-int-close aria-label="Cerrar">${icon(ICONS.close)}</button>
            </div>
            ${inner}
          </dialog>
        `;
        const dlg = wrap.querySelector<HTMLDialogElement>('dialog.mn-nav-drawer')!;
        const onOpen = () => {
          dlg.showModal();
          ctx.log('nav-drawer interactive: modal opened');
        };
        const onClose = () => dlg.close();
        wrap.querySelector('[data-qa="drawer-int-open"]')!.addEventListener('click', onOpen);
        wrap.querySelector('[data-int-close]')!.addEventListener('click', onClose);
        const onPick = (e: MouseEvent) => {
          const item = (e.target as Element).closest<HTMLElement>('.mn-nav-drawer-item');
          if (!item) return;
          dlg.querySelectorAll('.mn-nav-drawer-item').forEach((n) => n.removeAttribute('aria-current'));
          item.setAttribute('aria-current', 'page');
          ctx.log(`nav-drawer interactive: "${item.textContent?.trim()}"`);
        };
        dlg.addEventListener('click', onPick);
        ctx.onCleanup(() => {
          dlg.removeEventListener('click', onPick);
          if (dlg.open) dlg.close();
        });
      } else {
        wrap.innerHTML = `
          <nav class="mn-nav-drawer" style="block-size:340px;inline-size:min(300px, 100%);border:1px solid var(--mn-color-outline-variant)" aria-label="Menú interactivo" data-qa="drawer-int-standard">
            <div class="mn-nav-drawer-header"><strong class="mn-title-medium mn-emphasized">Workspace M3E</strong></div>
            ${inner}
          </nav>
        `;
        const nav = wrap.querySelector('nav')!;
        const onPick = (e: MouseEvent) => {
          const item = (e.target as Element).closest<HTMLElement>('.mn-nav-drawer-item');
          if (!item) return;
          nav.querySelectorAll('.mn-nav-drawer-item').forEach((n) => n.removeAttribute('aria-current'));
          item.setAttribute('aria-current', 'page');
          ctx.log(`nav-drawer interactive: "${item.textContent?.trim()}"`);
        };
        nav.addEventListener('click', onPick);
        ctx.onCleanup(() => nav.removeEventListener('click', onPick));
      }
      s.appendChild(wrap);
      host.appendChild(s);
    },
    renderMatrix(host, ctx) {
      const s = section('Standard & Modal Navigation Drawer', '', 'nav-drawer-matrix');
      const wrap = document.createElement('div');
      wrap.className = 'wb-row';
      wrap.style.alignItems = 'flex-start';
      wrap.innerHTML = `
        <nav class="mn-nav-drawer" style="block-size:380px;inline-size:min(300px, 100%);border:1px solid var(--mn-color-outline-variant)" aria-label="Menú principal" data-qa="drawer-standard">
          <div class="mn-nav-drawer-header">
            <strong class="mn-title-medium mn-emphasized">Workspace M3E</strong>
          </div>
          <button type="button" class="mn-nav-drawer-item" aria-current="page">${icon(ICONS.home)}<span>Inicio</span><span class="mn-badge" style="margin-inline-start:auto">4</span></button>
          <button type="button" class="mn-nav-drawer-item">${icon(ICONS.sparkles)}<span>Expressive</span></button>
          <button type="button" class="mn-nav-drawer-item">${icon(ICONS.palette)}<span>Temas HCT</span></button>
          <hr class="mn-divider" />
          <details class="mn-nav-drawer-section" open>
            <summary>Componentes</summary>
            <button type="button" class="mn-nav-drawer-item">${icon(ICONS.code)}<span>Botones &amp; FAB</span></button>
            <button type="button" class="mn-nav-drawer-item">${icon(ICONS.search)}<span>Campos &amp; Combobox</span></button>
          </details>
        </nav>

        <div class="wb-col">
          <button type="button" class="mn-button" data-mn-variant="filled" data-open-modal-drawer>${icon(ICONS.menu)}Abrir Modal Drawer</button>
          <dialog class="mn-nav-drawer" closedby="any" aria-label="Navegación modal" data-qa="drawer-modal">
            <div class="mn-nav-drawer-header" style="display:flex;align-items:center;justify-content:space-between">
              <strong class="mn-title-medium mn-emphasized">Menú Modal</strong>
              <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" data-close aria-label="Cerrar">${icon(ICONS.close)}</button>
            </div>
            <button type="button" class="mn-nav-drawer-item" aria-current="page">${icon(ICONS.home)}<span>Resumen</span></button>
            <button type="button" class="mn-nav-drawer-item">${icon(ICONS.palette)}<span>Ajustes</span></button>
          </dialog>
        </div>
      `;
      const dlg = wrap.querySelector<HTMLDialogElement>('dialog.mn-nav-drawer')!;
      wrap.querySelector('[data-open-modal-drawer]')?.addEventListener('click', () => {
        dlg.showModal();
        ctx.log('nav-drawer: modal opened');
      });
      wrap.querySelector('[data-close]')?.addEventListener('click', () => dlg.close());
      s.appendChild(wrap);
      host.appendChild(s);
    },
  },
];
