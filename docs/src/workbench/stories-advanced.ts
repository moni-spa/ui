import {
  enhanceButtonGroup,
  enhanceCarousel,
  enhanceChipSet,
  enhanceCombobox,
  enhanceDateField,
  enhanceDatePicker,
  enhanceForm,
  enhanceLoadingIndicator,
  enhanceMaskedField,
  enhanceNumberField,
  enhanceScrollField,
  enhanceSearchView,
  enhanceSeekbar,
  enhanceSlider,
  enhanceStepper,
  enhanceSwipeReveal,
  enhanceTimePicker,
  enhanceTree,
  enhanceProgress,
  listRegisteredIcons,
  M3E_SHAPE_NAMES,
  M3E_SPRINGS,
  type CarouselVariant,
} from '@moni-labs/ui';
import { ICONS, icon } from '../icons.ts';
import { WIDGET_STORIES } from './stories-widgets.ts';
import { cell, createPlaceholderImageDataUri, section, type ComponentStory } from './types.ts';

/** A chip that can be taken away. */
const addedChip = (label: string) =>
  `<div class="mn-chip"><span>${label}</span><button type="button" class="mn-chip-remove" aria-label="Quitar ${label}">${icon(ICONS.close)}</button></div>`;

/** A date field, as a page writes it: without JavaScript, the browser looks after the date. */
const dateFieldHtml = (qa: string, label: string) => `
  <div class="mn-date-field" data-qa="${qa}" data-mn-manual>
    <div class="mn-field"><div class="mn-field-box">
      <input class="mn-field-input" type="date" id="${qa}-input" />
      <label class="mn-field-label" for="${qa}-input">${esc(label)}</label>
    </div></div>
  </div>`;

/** A field for a number, or for a text with a shape. */
const typedFieldHtml = (qa: string, label: string, control: string) => `
    <div class="mn-field"><div class="mn-field-box">
      <input class="mn-field-input" id="${qa}-input" placeholder=" " ${control} />
      <label class="mn-field-label" for="${qa}-input">${esc(label)}</label>
    </div></div>`;

/** What goes in a search view: the box, what was looked for before and the results. */
const searchViewHtml = (leading: string, placeholder: string, results: string[], recent: string[]) => {
  const row = (title: string, path: string) =>
    `<button type="button" class="mn-list-item">${icon(path)}<span class="mn-list-item-body"><span class="mn-list-item-headline">${title}</span></span></button>`;
  return `
    <div class="mn-search-view-header">
      ${leading}
      <input type="search" placeholder="${placeholder}" />
      <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" data-mn-clear aria-label="Borrar" hidden>${icon(ICONS.close)}</button>
    </div>
    <div class="mn-search-view-results">
      ${recent.length > 0 ? `<div class="mn-list" data-mn-recent aria-label="Búsquedas recientes">${recent.map((text) => row(text, ICONS.history)).join('')}</div>` : ''}
      <div class="mn-list" aria-label="Resultados">${results.map((text) => row(text, ICONS.search)).join('')}</div>
    </div>`;
};

function esc(value: unknown): string {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]!));
}

export const ADVANCED_STORIES: readonly ComponentStory[] = [
  /* ==========================================================================
   * 23. CHECKBOX & RADIO
   * ========================================================================== */
  {
    id: 'checkbox-radio',
    title: 'Checkbox & Radio',
    category: 'Selección & Entradas',
    description: 'Estados checked, unchecked, indeterminate, disabled y touch target de 48×48dp sin fuentes de íconos.',
    knobs: [
      { type: 'select', key: 'state', label: 'Checkbox', options: ['unchecked', 'checked', 'indeterminate'], defaultValue: 'checked' },
      { type: 'boolean', key: 'disabled', label: 'Disabled', defaultValue: false },
      { type: 'select', key: 'radio', label: 'Radio activo', options: ['expressive', 'standard', 'reduced'], defaultValue: 'expressive' },
    ],
    renderInteractive(host, ctx) {
      const s = section('Interactive', '', 'checkbox-radio-interactive');
      const state = String(ctx.knobs.state ?? 'checked');
      const disabled = Boolean(ctx.knobs.disabled);
      const radio = String(ctx.knobs.radio ?? 'expressive');
      const wrap = document.createElement('div');
      wrap.className = 'wb-col';
      wrap.innerHTML = `
        <div class="wb-row" style="gap:20px">
          <label class="mn-checkbox" data-qa="cb-interactive"><input type="checkbox" ${state === 'checked' ? 'checked' : ''} ${disabled ? 'disabled' : ''} /><span>Aceptar cambios (${esc(state)})</span></label>
        </div>
        <div class="wb-row" role="radiogroup" aria-label="Movimiento interactivo" style="gap:28px">
          ${(['expressive', 'standard', 'reduced'] as const)
            .map(
              (r) =>
                `<label class="mn-radio"><input type="radio" name="wb-int-radio" value="${r}" ${radio === r ? 'checked' : ''} ${disabled ? 'disabled' : ''} /><span>${r}</span></label>`,
            )
            .join('')}
        </div>
      `;
      const cb = wrap.querySelector<HTMLInputElement>('input[type="checkbox"]')!;
      if (state === 'indeterminate') cb.indeterminate = true;
      const onChange = (e: Event) => {
        const t = e.target as HTMLInputElement;
        ctx.log(`checkbox-radio interactive: ${t.type}=${t.value} checked=${t.checked}`);
      };
      wrap.addEventListener('change', onChange);
      ctx.onCleanup(() => wrap.removeEventListener('change', onChange));
      s.appendChild(wrap);
      host.appendChild(s);
    },
    renderMatrix(host, ctx) {
      const s1 = section('Checkbox', '', 'checkbox-matrix');
      s1.innerHTML += `<div class="wb-row" style="gap:28px">
        <label class="mn-checkbox" data-qa="cb-unchecked"><input type="checkbox" /><span>Unchecked</span></label>
        <label class="mn-checkbox" data-qa="cb-checked"><input type="checkbox" checked /><span>Checked</span></label>
        <label class="mn-checkbox" data-qa="cb-indet"><input type="checkbox" id="wb-cb-indet" /><span>Indeterminate</span></label>
        <label class="mn-checkbox" data-qa="cb-disabled"><input type="checkbox" disabled checked /><span>Disabled Checked</span></label>
        <label class="mn-checkbox"><input type="checkbox" disabled /><span>Disabled</span></label>
      </div>`;
      const indet = s1.querySelector<HTMLInputElement>('#wb-cb-indet')!;
      indet.indeterminate = true;

      const s2 = section('Radio Group', '', 'radio-matrix');
      s2.innerHTML += `<div class="wb-row" role="radiogroup" aria-label="Plan" style="gap:28px">
        <label class="mn-radio" data-qa="radio-a"><input type="radio" name="wb-r" value="expressive" checked /><span>Expressive</span></label>
        <label class="mn-radio" data-qa="radio-b"><input type="radio" name="wb-r" value="standard" /><span>Standard</span></label>
        <label class="mn-radio" data-qa="radio-c"><input type="radio" name="wb-r" value="disabled" disabled /><span>Disabled</span></label>
      </div>`;

      host.append(s1, s2);
      host.addEventListener('change', (e) => {
        const el = e.target as HTMLInputElement;
        ctx.log(`selection change: ${el.type} checked=${el.checked} value=${el.value}`);
      });
    },
  },

  /* ==========================================================================
   * 24. SWITCH & <mn-switch>
   * ========================================================================== */
  {
    id: 'switch',
    title: 'Switch & <mn-switch>',
    category: 'Selección & Entradas',
    description: 'Track 52×32dp, thumb elástico 16→24→28dp en press, RTL lógico y Web Component con ElementInternals.',
    knobs: [
      { type: 'boolean', key: 'checked', label: 'Checked', defaultValue: true },
      { type: 'boolean', key: 'disabled', label: 'Disabled', defaultValue: false },
      { type: 'select', key: 'icons', label: 'Iconos', options: ['none', 'selected', 'both'], defaultValue: 'selected' },
      { type: 'text', key: 'label', label: 'Etiqueta', defaultValue: 'Notificaciones push' },
    ],
    renderInteractive(host, ctx) {
      const s = section('Interactive', '', 'switch-interactive');
      const checked = Boolean(ctx.knobs.checked);
      const disabled = Boolean(ctx.knobs.disabled);
      const label = esc(ctx.knobs.label || 'Notificaciones');
      const icons = ctx.knobs.icons === 'none' ? '' : esc(ctx.knobs.icons);
      const row = document.createElement('div');
      row.className = 'wb-row';
      row.style.gap = '24px';
      row.innerHTML = `
        <label class="mn-switch" data-qa="sw-interactive" ${icons ? `data-mn-icons="${icons}"` : ''}><input type="checkbox" ${checked ? 'checked' : ''} ${disabled ? 'disabled' : ''} /><span>${label}</span></label>
        <mn-switch data-qa="sw-wc-interactive" ${icons ? `icons="${icons}"` : ''} ${checked ? 'checked' : ''} ${disabled ? 'disabled' : ''} aria-label="${label}"><span>&lt;mn-switch&gt;</span></mn-switch>
      `;
      const onChange = (e: Event) => {
        const t = e.target as HTMLInputElement & { checked?: boolean };
        ctx.log(`switch interactive (${t.tagName.toLowerCase()}): checked=${Boolean(t.checked)}`);
      };
      row.addEventListener('change', onChange);
      ctx.onCleanup(() => row.removeEventListener('change', onChange));
      s.appendChild(row);
      host.appendChild(s);
    },
    renderMatrix(host, ctx) {
      const s = section('Switch y <mn-switch>', '', 'switch-matrix');
      s.innerHTML += `<div class="wb-row" style="gap:24px">
        <label class="mn-switch" data-qa="sw-off"><input type="checkbox" /><span>Off</span></label>
        <label class="mn-switch" data-qa="sw-on"><input type="checkbox" checked /><span>On</span></label>
        <label class="mn-switch" data-qa="sw-icons-off" data-mn-icons="both"><input type="checkbox" /><span>Icons Off</span></label>
        <label class="mn-switch" data-qa="sw-icons-on" data-mn-icons="both"><input type="checkbox" checked /><span>Icons On</span></label>
        <label class="mn-switch" data-qa="sw-dis-off"><input type="checkbox" disabled /><span>Disabled Off</span></label>
        <label class="mn-switch" data-qa="sw-dis-on"><input type="checkbox" checked disabled /><span>Disabled On</span></label>
        <div class="wb-cell">
          <span class="wb-cell-label">&lt;mn-switch&gt; (ElementInternals)</span>
          <mn-switch data-qa="sw-wc" checked aria-label="Notificaciones"></mn-switch>
        </div>
      </div>`;
      s.addEventListener('change', (e) => {
        const t = e.target as HTMLInputElement;
        ctx.log(`switch change: checked=${t.checked}`);
      });
      host.appendChild(s);
    },
  },

  /* ==========================================================================
   * 25. SLIDER (XS–XL) & <mn-slider>
   * ========================================================================== */
  {
    id: 'slider',
    title: 'Slider (XS–XL)',
    category: 'Selección & Entradas',
    description: '5 tamaños oficiales M3E (16→96dp), burbuja de valor, thumb bar delgado en press y Web Component.',
    knobs: [
      { type: 'select', key: 'size', label: 'Tamaño', options: ['xs', 's', 'm', 'l', 'xl'], defaultValue: 'm' },
      { type: 'range', key: 'value', label: 'Valor', min: 0, max: 100, defaultValue: 55 },
    ],
    renderInteractive(host, ctx) {
      const s = section('Interactive', '', 'slider-interactive');
      const sz = String(ctx.knobs.size);
      const val = Number(ctx.knobs.value);
      const wrap = document.createElement('div');
      wrap.style.cssText = 'inline-size:100%;max-inline-size:520px;padding-block:24px 8px';
      wrap.innerHTML = `<div class="mn-slider" data-mn-size="${sz}" style="--_pct:${val}%" data-qa="slider-main">
        <div class="mn-slider-track"><div class="mn-slider-active"></div><div class="mn-slider-inactive"></div></div>
        <div class="mn-slider-handle"></div>
        <output class="mn-slider-bubble">${val}</output>
        <input type="range" min="0" max="100" value="${val}" aria-label="Valor slider" />
      </div>`;
      const sl = wrap.querySelector<HTMLElement>('.mn-slider')!;
      ctx.onCleanup(enhanceSlider(sl));
      sl.addEventListener('input', (e) => {
        ctx.log(`slider (${sz}): value=${(e.target as HTMLInputElement).value}`);
      });
      s.appendChild(wrap);
      host.appendChild(s);
    },
    renderMatrix(host, ctx) {
      const s = section('Tamaños XS–XL', '', 'slider-sizes');
      const col = document.createElement('div');
      col.className = 'wb-col';
      for (const [sz, pct] of [['xs', 25], ['s', 45], ['m', 60], ['l', 72], ['xl', 50]] as const) {
        const c = document.createElement('div');
        c.className = 'wb-cell';
        c.style.paddingBlockStart = '32px';
        c.innerHTML = `<span class="wb-cell-label">size="${sz}" · value=${pct}</span>
          <div class="mn-slider" data-mn-size="${sz}" style="--_pct:${pct}%" data-qa="slider-${sz}">
            <div class="mn-slider-track"><div class="mn-slider-active"></div><div class="mn-slider-inactive"></div></div>
            <div class="mn-slider-handle"></div>
            <output class="mn-slider-bubble">${pct}</output>
            <input type="range" min="0" max="100" value="${pct}" aria-label="Slider ${sz}" />
          </div>`;
        ctx.onCleanup(enhanceSlider(c.querySelector<HTMLElement>('.mn-slider')!));
        col.appendChild(c);
      }
      const wcCell = document.createElement('div');
      wcCell.className = 'wb-cell';
      wcCell.style.paddingBlockStart = '32px';
      wcCell.innerHTML = `<span class="wb-cell-label">&lt;mn-slider&gt; (Zero-Lit Custom Element)</span>
        <mn-slider value="40" min="0" max="100" aria-label="Web Component slider" data-qa="slider-wc"></mn-slider>`;
      col.appendChild(wcCell);
      s.appendChild(col);
      host.appendChild(s);
    },
  },

  /* ==========================================================================
   * 26. SLIDER WITH ITS OWN HANDLES (RANGE, CENTERED, VERTICAL, TICKS)
   * ========================================================================== */
  {
    id: 'slider-range',
    title: 'Slider (rango, centrado y vertical)',
    category: 'Selección & Entradas',
    description: 'Dual-thumb sin cruce, Centered bidireccional (-50..+50), ticks SVG resistentes a HCM y orientación vertical.',
    knobs: [
      { type: 'select', key: 'mode', label: 'Modo', options: ['range', 'centered', 'standard'], defaultValue: 'range' },
      { type: 'select', key: 'size', label: 'Tamaño', options: ['xs', 's', 'm', 'l', 'xl'], defaultValue: 'm' },
      { type: 'select', key: 'orientation', label: 'Orientación', options: ['horizontal', 'vertical'], defaultValue: 'horizontal' },
      { type: 'boolean', key: 'ticks', label: 'SVG Ticks', defaultValue: true },
    ],
    renderInteractive(host, ctx) {
      const s = section('Interactive', '', 'slider-range-interactive');
      const mode = String(ctx.knobs.mode ?? 'range') as 'range' | 'centered' | 'standard';
      const size = String(ctx.knobs.size ?? 'm');
      const orientation = String(ctx.knobs.orientation ?? 'horizontal') as 'horizontal' | 'vertical';
      const ticks = Boolean(ctx.knobs.ticks);
      const wrap = document.createElement('div');
      wrap.className = 'wb-col';
      wrap.style.cssText = 'padding-block-start:24px;inline-size:100%;max-inline-size:520px;min-inline-size:0';
      wrap.innerHTML = `
        <div class="wb-edge-row">
          <span class="wb-cell-label">${esc(mode)} · ${esc(size)} · ${esc(orientation)}${ticks ? ' · ticks' : ''}</span>
          <span class="wb-cell-label" dir="ltr" data-qa="sv2-int-out">${mode === 'range' ? '20 – 75' : mode === 'centered' ? '+10' : '60'}</span>
        </div>
        <div style="${orientation === 'vertical' ? 'display:flex;justify-content:center;padding-block:8px' : 'inline-size:100%'}">
          <div class="mn-slider" data-mn-size="${esc(size)}" data-mn-manual data-qa="sv2-interactive"></div>
        </div>
      `;
      const out = wrap.querySelector<HTMLElement>('[data-qa="sv2-int-out"]')!;
      const el = wrap.querySelector<HTMLElement>('[data-qa="sv2-interactive"]')!;
      const dispose = enhanceSlider(el, {
        mode,
        orientation,
        ticks,
        min: mode === 'centered' ? -50 : 0,
        max: mode === 'centered' ? 50 : 100,
        step: ticks ? 10 : 1,
        ...(mode === 'range' ? { valueStart: 20, valueEnd: 75 } : { value: mode === 'centered' ? 10 : 60 }),
        onInput: (d) => {
          out.textContent = mode === 'range' ? `${d.start} – ${d.end}` : mode === 'centered' && d.value > 0 ? `+${d.value}` : String(d.value);
          ctx.log(`slider-range interactive (${mode}): ${out.textContent}`);
        },
      });
      ctx.onCleanup(dispose);
      s.appendChild(wrap);
      host.appendChild(s);
    },
    renderMatrix(host, ctx) {
      const s1 = section('Range · Centered · Ticks', '', 'slider-range-main');
      const col = document.createElement('div');
      col.className = 'wb-col';
      col.innerHTML = `
        <div class="wb-cell" style="padding-block-start:28px">
          <div class="wb-edge-row"><span class="wb-cell-label">Range dual-thumb (M)</span><span class="wb-cell-label" dir="ltr" data-qa="sv2-range-out">20 – 75</span></div>
          <div class="mn-slider" data-mn-size="m" data-mn-manual data-qa="sv2-range"></div>
        </div>
        <div class="wb-cell" style="padding-block-start:28px">
          <div class="wb-edge-row"><span class="wb-cell-label">Centered (-50 a +50)</span><span class="wb-cell-label" dir="ltr" data-qa="sv2-center-out">+18</span></div>
          <div class="mn-slider" data-mn-size="s" data-mn-manual data-qa="sv2-center"></div>
        </div>
        <div class="wb-cell" style="padding-block-start:28px">
          <div class="wb-edge-row"><span class="wb-cell-label">Discreto SVG Ticks (step=10, HCM-safe)</span><span class="wb-cell-label" dir="ltr" data-qa="sv2-ticks-out">60</span></div>
          <div class="mn-slider" data-mn-size="s" data-mn-manual data-qa="sv2-ticks"></div>
        </div>
      `;
      const rangeOut = col.querySelector('[data-qa="sv2-range-out"]')!;
      const centerOut = col.querySelector('[data-qa="sv2-center-out"]')!;
      const ticksOut = col.querySelector('[data-qa="sv2-ticks-out"]')!;

      ctx.onCleanup(enhanceSlider(col.querySelector('[data-qa="sv2-range"]')!, {
        mode: 'range', min: 0, max: 100, valueStart: 20, valueEnd: 75,
        onInput: (d) => { rangeOut.textContent = `${d.start} – ${d.end}`; ctx.log(`sv2 range: ${d.start}–${d.end}`); },
      }));
      ctx.onCleanup(enhanceSlider(col.querySelector('[data-qa="sv2-center"]')!, {
        mode: 'centered', min: -50, max: 50, value: 18,
        onInput: (d) => { centerOut.textContent = d.value > 0 ? `+${d.value}` : String(d.value); ctx.log(`sv2 centered: ${d.value}`); },
      }));
      ctx.onCleanup(enhanceSlider(col.querySelector('[data-qa="sv2-ticks"]')!, {
        min: 0, max: 100, step: 10, value: 60, ticks: true,
        onInput: (d) => { ticksOut.textContent = String(d.value); ctx.log(`sv2 ticks: ${d.value}`); },
      }));
      s1.appendChild(col);

      const s2 = section('Vertical Sliders', '', 'slider-range-vertical');
      const vRow = document.createElement('div');
      vRow.className = 'wb-row';
      vRow.style.gap = '40px';
      vRow.innerHTML = `
        <div class="mn-slider" data-mn-size="s" data-mn-manual data-qa="sv2-v1"></div>
        <div class="mn-slider" data-mn-size="m" data-mn-manual data-qa="sv2-v2"></div>
        <div class="mn-slider" data-mn-size="l" data-mn-manual data-qa="sv2-v3"></div>
      `;
      ctx.onCleanup(enhanceSlider(vRow.querySelector('[data-qa="sv2-v1"]')!, { orientation: 'vertical', value: 70 }));
      ctx.onCleanup(enhanceSlider(vRow.querySelector('[data-qa="sv2-v2"]')!, { orientation: 'vertical', value: 45 }));
      ctx.onCleanup(enhanceSlider(vRow.querySelector('[data-qa="sv2-v3"]')!, { orientation: 'vertical', value: 85 }));
      s2.appendChild(vRow);

      host.append(s1, s2);
    },
  },

  /* ==========================================================================
   * 27. CHIPS
   * ========================================================================== */
  {
    id: 'chips',
    title: 'Chips',
    category: 'Selección & Entradas',
    description: 'Filtros para elegir uno o varios, y chips que se añaden y se quitan. Las flechas pasan de uno a otro, y Suprimir quita el que tiene el foco.',
    knobs: [
      { type: 'boolean', key: 'multiple', label: 'Varios a la vez', defaultValue: true },
      { type: 'boolean', key: 'selectionRequired', label: 'Siempre uno elegido', defaultValue: false },
      { type: 'boolean', key: 'elevated', label: 'Elevated', defaultValue: false },
      { type: 'boolean', key: 'disabled', label: 'Disabled', defaultValue: false },
      { type: 'text', key: 'label', label: 'Etiqueta', defaultValue: 'Expressive' },
    ],
    renderInteractive(host, ctx) {
      const s = section('Interactive', '', 'chips-interactive');
      const look = `${ctx.knobs.elevated ? 'data-mn-elevated' : ''} ${ctx.knobs.disabled ? 'disabled' : ''}`;
      const label = esc(ctx.knobs.label || 'Expressive');
      const column = document.createElement('div');
      column.className = 'wb-col';
      column.innerHTML = `
        <div class="mn-chip-set" ${ctx.knobs.multiple ? 'data-mn-multiple' : ''} ${ctx.knobs.selectionRequired ? 'data-mn-selection-required' : ''} aria-label="Filtros" data-qa="chip-int-filters">
          <button type="button" class="mn-chip" ${look} aria-pressed="true" data-qa="chip-int-filter">${icon(ICONS.sparkles)}<span>${label}</span></button>
          <button type="button" class="mn-chip" ${look} aria-pressed="false"><span>Color</span></button>
          <button type="button" class="mn-chip" ${look} aria-pressed="false"><span>Movimiento</span></button>
        </div>
        <div class="mn-chip-set" aria-label="Etiquetas" data-qa="chip-int-input">${[label, 'Color', 'Movimiento'].map(addedChip).join('')}</div>`;
      s.appendChild(column);
      host.appendChild(s);
      for (const set of column.querySelectorAll<HTMLElement>('.mn-chip-set')) {
        ctx.onCleanup(enhanceChipSet(set, { onChange: ({ values }) => ctx.log(`chips · ${set.getAttribute('aria-label')}: [${values.join(', ')}]`) }));
      }
    },
    renderMatrix(host, ctx) {
      const s = section('Filtro, añadido, con icono y elevado', '', 'chips-matrix');
      const row = document.createElement('div');
      row.className = 'mn-chip-set';
      row.setAttribute('aria-label', 'Tipos de chip');
      row.setAttribute('data-mn-multiple', '');
      row.innerHTML = `
        <button type="button" class="mn-chip" aria-pressed="false" data-qa="chip-filter-off">Filtro</button>
        <button type="button" class="mn-chip" aria-pressed="true" data-qa="chip-filter-on">Filtro elegido</button>
        <button type="button" class="mn-chip" aria-pressed="false" data-qa="chip-assist">${icon(ICONS.sparkles)}Con icono</button>
        <button type="button" class="mn-chip" data-mn-elevated aria-pressed="false" data-qa="chip-elevated">${icon(ICONS.palette)}Elevado</button>
        <button type="button" class="mn-chip" data-mn-elevated aria-pressed="true">Elevado y elegido</button>
        <button type="button" class="mn-chip" disabled>Apagado</button>
        ${addedChip('Añadido')}
      `;
      s.appendChild(row);
      host.appendChild(s);
      ctx.onCleanup(enhanceChipSet(row, { onChange: ({ values }) => ctx.log(`chips: [${values.join(', ')}]`) }));
    },
  },

  /* ==========================================================================
   * 28. TEXT FIELD & VALIDATION
   * ========================================================================== */
  {
    id: 'text-field',
    title: 'Text Field & Form Validation',
    category: 'Selección & Entradas',
    description: 'Outlined & Filled con floating label CSS :has() 0-JS, textarea auto-grow, Connected Fields, select y error i18n.',
    knobs: [
      { type: 'select', key: 'variant', label: 'Variante', options: ['outlined', 'filled'], defaultValue: 'outlined' },
      { type: 'boolean', key: 'error', label: 'Error', defaultValue: false },
      { type: 'boolean', key: 'disabled', label: 'Disabled', defaultValue: false },
      { type: 'text', key: 'label', label: 'Etiqueta', defaultValue: 'Nombre del proyecto' },
    ],
    renderInteractive(host, ctx) {
      const s = section('Interactive', '', 'text-field-interactive');
      const variant = String(ctx.knobs.variant ?? 'outlined');
      const hasError = Boolean(ctx.knobs.error);
      const disabled = Boolean(ctx.knobs.disabled);
      const label = esc(ctx.knobs.label || 'Nombre del proyecto');
      const form = document.createElement('form');
      form.className = 'wb-col';
      form.style.maxInlineSize = '440px';
      form.innerHTML = `
        <div class="mn-field" ${variant === 'filled' ? 'data-mn-variant="filled"' : ''} ${hasError ? 'data-mn-error' : ''} data-qa="field-interactive">
          <div class="mn-field-box">
            <input id="wb-int-field" class="mn-field-input" required minlength="3" maxlength="32" placeholder=" " ${disabled ? 'disabled' : ''} value="${hasError ? 'x' : 'mn-studio'}" />
            <label class="mn-field-label" for="wb-int-field">${label}</label>
          </div>
          <div class="wb-edge-row" style="padding-inline:12px">
            <span class="mn-field-supporting">${hasError ? 'Revisa el formato (mín. 3 caracteres)' : 'Validación nativa con contador'}</span>
            <span class="mn-label-small" data-mn-counter>10 / 32</span>
          </div>
        </div>
        <div><button type="submit" class="mn-button" data-mn-variant="tonal" data-mn-size="s" ${disabled ? 'disabled' : ''}>Probar validación</button></div>
      `;
      ctx.onCleanup(enhanceForm(form));
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        ctx.log(`text-field interactive (${variant}): válido ✓`);
      });
      form.addEventListener('invalid', () => ctx.log(`text-field interactive (${variant}): error de validación`), true);
      s.appendChild(form);
      host.appendChild(s);
    },
    renderMatrix(host, ctx) {
      const s1 = section('Outlined · Filled · Error · Select · Textarea', '', 'field-matrix');
      const form = document.createElement('form');
      form.className = 'wb-grid-2';
      form.innerHTML = `
        <div class="mn-field" data-qa="field-outlined">
          <div class="mn-field-box">
            <input id="wb-f1" class="mn-field-input" required minlength="3" maxlength="24" placeholder="ej. diseño expressive" />
            <label class="mn-field-label" for="wb-f1">Nombre (Outlined vacío)</label>
          </div>
          <div class="wb-edge-row" style="padding-inline:12px">
            <span class="mn-field-supporting">Mínimo 3 caracteres</span>
            <span class="mn-label-small" data-mn-counter>0 / 24</span>
          </div>
        </div>
        <div class="mn-field" data-qa="field-outlined-pop">
          <div class="mn-field-box">
            ${icon(ICONS.search)}
            <input id="wb-f1b" class="mn-field-input" value="Material 3 Expressive" placeholder=" " />
            <label class="mn-field-label" for="wb-f1b">Búsqueda (Outlined + ícono)</label>
          </div>
          <span class="mn-field-supporting">Label flotando en el notch del borde superior</span>
        </div>
        <div class="mn-field" data-mn-variant="filled" data-qa="field-filled">
          <div class="mn-field-box">
            <input id="wb-f2" type="email" class="mn-field-input" value="demo@example.com" placeholder="correo@dominio.com" required />
            <label class="mn-field-label" for="wb-f2">Correo (Filled)</label>
          </div>
          <span class="mn-field-supporting">Floating label interior en variante Filled</span>
        </div>
        <div class="mn-field" data-mn-error data-qa="field-error">
          <div class="mn-field-box">
            <input id="wb-f3" class="mn-field-input" value="valor inválido" pattern="[0-9]{3}" placeholder=" " />
            <label class="mn-field-label" for="wb-f3">Campo con error</label>
          </div>
          <span class="mn-field-supporting">Este formato no es válido</span>
        </div>
        <div class="mn-field" data-qa="field-disabled">
          <div class="mn-field-box">
            <input id="wb-f3b" class="mn-field-input" value="Solo lectura deshabilitado" disabled placeholder=" " />
            <label class="mn-field-label" for="wb-f3b">Outlined Disabled</label>
          </div>
        </div>
        <div class="mn-field" data-mn-variant="filled" data-qa="field-select">
          <div class="mn-field-box">
            <select id="wb-f4" class="mn-field-input">
              <option value="expressive">Expressive</option>
              <option value="vibrant">Vibrant</option>
              <option value="tonal-spot">Tonal Spot</option>
            </select>
            <label class="mn-field-label" for="wb-f4">Variante HCT</label>
          </div>
        </div>
        <div class="mn-field" style="grid-column: 1 / -1" data-qa="field-textarea">
          <div class="mn-field-box">
            <textarea id="wb-f5" class="mn-field-input" placeholder="Escribe varias líneas..."></textarea>
            <label class="mn-field-label" for="wb-f5">Notas (field-sizing: content auto-grow)</label>
          </div>
        </div>
        <div class="wb-row" style="grid-column: 1 / -1">
          <button type="submit" class="mn-button" data-mn-variant="filled" data-qa="field-submit">Validar formulario</button>
        </div>
      `;
      ctx.onCleanup(enhanceForm(form));
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        ctx.log('form: validación superada ✓');
      });
      form.addEventListener('invalid', (e) => ctx.log(`form: ${(e.target as HTMLInputElement).id} no es válido`), true);
      s1.appendChild(form);

      const s2 = section('Connected Fields', '', 'field-connected');
      s2.innerHTML += `<div class="mn-field-group" style="max-inline-size:520px" data-qa="field-group">
        <div class="mn-field">
          <div class="mn-field-box"><input id="wb-fg1" class="mn-field-input" placeholder="Origen" /><label class="mn-field-label" for="wb-fg1">Origen</label></div>
        </div>
        <div class="mn-field">
          <div class="mn-field-box"><input id="wb-fg2" class="mn-field-input" placeholder="Destino" /><label class="mn-field-label" for="wb-fg2">Destino</label></div>
        </div>
      </div>`;

      const s3 = section('Números y textos con forma', '', 'field-typed');
      const typed = document.createElement('div');
      typed.className = 'wb-grid-2';
      const numbers = [
        ['nf-units', 'Unidades', 'type="number" min="1" max="12" value="3"', {}],
        ['nf-price', 'Precio', 'type="number" min="0" step="0.01" value="1234.5"', { currency: 'EUR', increment: 50 }],
        ['nf-weight', 'Peso', 'type="number" min="0" step="any" value="72.4"', { unit: 'kilogram', buttons: false }],
      ] as const;
      typed.innerHTML = [
        ...numbers.map(([qa, label, control]) => `<div class="mn-number-field" data-qa="${qa}" data-mn-manual>${typedFieldHtml(qa, label, control)}</div>`),
        `<div data-qa="mf-phone">${typedFieldHtml('mf-phone', 'Teléfono', 'type="tel" data-mn-manual')}</div>`,
        `<div data-qa="mf-plate">${typedFieldHtml('mf-plate', 'Matrícula', 'data-mn-manual value="1234bcd"')}</div>`,
      ].join('');
      for (const [qa, label, , options] of numbers) {
        ctx.onCleanup(
          enhanceNumberField(typed.querySelector<HTMLElement>(`[data-qa="${qa}"]`)!, {
            locale: 'es',
            ...options,
            onChange: ({ value }) => ctx.log(`number-field ${label}: ${value ?? 'vacío'}`),
          }),
        );
      }
      for (const [qa, mask] of [['mf-phone', '000 000 000'], ['mf-plate', '0000 >LLL']] as const) {
        ctx.onCleanup(
          enhanceMaskedField(typed.querySelector<HTMLInputElement>(`#${qa}-input`)!, {
            mask,
            onChange: ({ value, unmasked, complete }) => ctx.log(`masked-field ${value} (${unmasked}, ${complete ? 'completo' : 'a medias'})`),
          }),
        );
      }
      s3.appendChild(typed);

      host.append(s1, s2, s3);
    },
  },

  /* ==========================================================================
   * 29. SEARCH BAR & SEARCH VIEW
   * ========================================================================== */
  {
    id: 'search',
    title: 'Search Bar & Search View',
    category: 'Selección & Entradas',
    description: 'Barra de búsqueda y vista con resultados: marca lo que coincide, muestra lo reciente y avisa de cuántos hay.',
    knobs: [
      { type: 'text', key: 'placeholder', label: 'Placeholder', defaultValue: 'Buscar componentes...' },
      { type: 'select', key: 'variant', label: 'Variante', options: ['contained', 'divided'], defaultValue: 'contained' },
      { type: 'select', key: 'filterMode', label: 'Filtro', options: ['contains', 'starts-with', 'none'], defaultValue: 'contains' },
      { type: 'boolean', key: 'recent', label: 'Búsquedas recientes', defaultValue: true },
    ],
    renderInteractive(host, ctx) {
      const s = section('Interactive', '', 'search-interactive');
      const placeholder = esc(ctx.knobs.placeholder || 'Buscar componentes...');
      const view = document.createElement('div');
      view.className = 'mn-search-view';
      view.dataset.qa = 'search-int-view';
      if (ctx.knobs.variant === 'divided') view.setAttribute('data-mn-variant', 'divided');
      view.innerHTML = searchViewHtml(
        `<span style="display:grid;place-items:center;inline-size:24px">${icon(ICONS.search)}</span>`,
        placeholder,
        ['Button', 'Icon Button', 'FAB Menu', 'Date Picker', 'Time Picker', 'Slider', 'Seekbar'],
        ctx.knobs.recent ? ['picker', 'button'] : [],
      );
      const search = enhanceSearchView(view, {
        filterMode: String(ctx.knobs.filterMode ?? 'contains') as 'contains' | 'starts-with' | 'none',
        onChange: ({ value }) => ctx.log(`search · buscado: "${value}"`),
        onSelect: ({ value }) => ctx.log(`search · elegido: "${value}"`),
      });
      ctx.onCleanup(search);
      s.appendChild(view);
      host.appendChild(s);
    },
    renderMatrix(host, ctx) {
      const s = section('Search Bar y Search View', '', 'search-matrix');
      const wrap = document.createElement('div');
      wrap.className = 'wb-col';
      wrap.innerHTML = `
        <label class="mn-search-bar" style="max-inline-size:480px" data-qa="search-bar">
          ${icon(ICONS.search)}
          <input type="search" placeholder="Buscar en el catálogo..." />
        </label>
        <button type="button" class="mn-search-bar" style="max-inline-size:480px;inline-size:100%;border:0;font:inherit;text-align:start;cursor:pointer" data-mn-morph-for="wb-search-view" data-qa="search-view-open">
          ${icon(ICONS.search)}<span class="mn-body-large mn-text-muted">Abrir la vista de búsqueda</span>
        </button>
        <dialog class="mn-search-view" id="wb-search-view" data-qa="search-view-dlg">${searchViewHtml(
          `<button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" data-close aria-label="Volver">${icon(ICONS.arrowBack)}</button>`,
          'Escribe para filtrar...',
          ['Button Expressive', 'Circular Wavy Progress', 'Date Picker Calendar', 'Scroll Field', 'Swipe Reveal'],
          ['picker', 'progress'],
        )}</dialog>`;
      const dlg = wrap.querySelector<HTMLDialogElement>('[data-qa="search-view-dlg"]')!;
      wrap.querySelector('[data-close]')!.addEventListener('click', () => dlg.close());
      ctx.onCleanup(enhanceSearchView(dlg, { onSelect: ({ value }) => ctx.log(`search-view · elegido: "${value}"`) }));
      s.appendChild(wrap);
      host.appendChild(s);
    },
  },

  /* ==========================================================================
   * 30. COMBOBOX (ARIA 1.2 + CSS.highlights)
   * ========================================================================== */
  {
    id: 'combobox',
    title: 'Combobox (ARIA 1.2)',
    category: 'Selección & Entradas',
    description: 'Light-DOM cero clonación + resaltado nativo CSS.highlights (::highlight(mn-match)) + ↑/↓/Enter/Escape.',
    knobs: [
      { type: 'select', key: 'filterMode', label: 'Filtro', options: ['contains', 'starts-with', 'none'], defaultValue: 'contains' },
      { type: 'boolean', key: 'multiple', label: 'Multi-select', defaultValue: false },
      { type: 'boolean', key: 'clearable', label: 'Limpiable', defaultValue: true },
    ],
    renderInteractive(host, ctx) {
      const s = section('Interactive', '', 'combobox-interactive');
      const filterMode = String(ctx.knobs.filterMode ?? 'contains') as 'contains' | 'starts-with' | 'none';
      const multiple = Boolean(ctx.knobs.multiple);
      const clearable = Boolean(ctx.knobs.clearable);
      const items = ['HTML Semántico', 'HTMX', 'Astro', 'React 19', 'Vue 3', 'Svelte 5', 'SolidJS', 'Bun'];
      const wrap = document.createElement('div');
      wrap.style.maxInlineSize = '380px';
      wrap.innerHTML = `
        <div class="mn-combobox" data-qa="combobox-interactive" ${multiple ? 'data-mn-multiple' : ''}>
          <div class="mn-field">
            <div class="mn-field-box">
              <input id="wb-int-cb-input" class="mn-field-input" placeholder="Buscar tecnología..." />
              <label class="mn-field-label" for="wb-int-cb-input">Tecnología (${esc(filterMode)})</label>
              ${clearable ? `<button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" data-mn-size="s" data-mn-clear aria-label="Limpiar">${icon(ICONS.cancelOutline)}</button>` : ''}
            </div>
          </div>
          <div class="mn-listbox" popover="manual">
            ${items.map((it) => `<div class="mn-option" data-mn-value="${it.toLowerCase()}">${it}</div>`).join('')}
          </div>
        </div>
      `;
      const combo = wrap.querySelector<HTMLElement>('.mn-combobox')!;
      ctx.onCleanup(
        enhanceCombobox(combo, {
          filterMode,
          multiple,
          onChange: ({ value, label, labels }) =>
            ctx.log(multiple ? `combobox interactive multi: [${labels.join(', ')}]` : `combobox interactive: "${label}" (${value})`),
        }),
      );
      s.appendChild(wrap);
      host.appendChild(s);
    },
    renderMatrix(host, ctx) {
      const s = section('Combobox', '', 'combobox-matrix');
      const items = ['HTML Semántico', 'HTMX', 'Astro', 'React 19', 'Vue 3', 'Svelte 5', 'SolidJS', 'Angular', 'Bun Fullstack', 'Tailwind v4'];
      const wrap = document.createElement('div');
      wrap.style.maxInlineSize = '380px';
      wrap.innerHTML = `
        <div class="mn-combobox" data-qa="combobox-main">
          <div class="mn-field">
            <div class="mn-field-box">
              <input id="wb-cb-input" class="mn-field-input" placeholder="Buscar tecnología..." data-qa="combobox-input" />
              <label class="mn-field-label" for="wb-cb-input">Tecnología</label>
            </div>
          </div>
          <div class="mn-listbox" popover="manual" data-qa="combobox-listbox">
            ${items.map((it) => `<div class="mn-option" data-mn-value="${it.toLowerCase()}">${it}</div>`).join('')}
          </div>
        </div>
      `;
      wrap.addEventListener('change', (e) => {
        ctx.log(`combobox value: ${(e.target as HTMLInputElement).value}`);
      });
      s.appendChild(wrap);
      host.appendChild(s);
    },
  },

  /* ==========================================================================
   * 31. LOADING INDICATOR
   * ========================================================================== */
  {
    id: 'loading-indicator',
    title: 'Loading Indicator (7-Shape Morph)',
    category: 'Progreso & Media',
    description: 'Nuevo indicador M3E con 7 formas secuenciales morphables (Uncontained & Contained + <mn-loading-indicator>).',
    knobs: [
      { type: 'boolean', key: 'contained', label: 'Contained', defaultValue: true },
      { type: 'range', key: 'size', label: 'Tamaño (px)', min: 32, max: 96, step: 4, defaultValue: 56 },
    ],
    renderInteractive(host, ctx) {
      const s = section('Interactive', '', 'loading-interactive');
      const contained = Boolean(ctx.knobs.contained);
      const size = Number(ctx.knobs.size ?? 56);
      const row = document.createElement('div');
      row.className = 'wb-row';
      row.style.gap = '28px';
      row.innerHTML = `
        <div class="wb-cell" style="align-items:center">
          <span class="wb-cell-label">${contained ? 'Contained' : 'Uncontained'} (${size}px)</span>
          <div class="mn-loading-indicator" ${contained ? 'data-mn-contained' : ''} role="progressbar" aria-label="Cargando" style="--mn-loading-indicator-size:${size}px" data-qa="load-interactive"><span class="mn-loading-indicator-shape"></span></div>
        </div>
        <div class="wb-cell" style="align-items:center">
          <span class="wb-cell-label">&lt;mn-loading-indicator&gt;</span>
          <mn-loading-indicator ${contained ? 'contained' : ''} size="${size}px" data-qa="load-wc-interactive"></mn-loading-indicator>
        </div>
      `;
      row.querySelectorAll<HTMLElement>('.mn-loading-indicator').forEach((el) => {
        ctx.onCleanup(enhanceLoadingIndicator(el));
      });
      s.appendChild(row);
      host.appendChild(s);
    },
    renderMatrix(host, ctx) {
      const s = section('Loading Indicator', '', 'loading-matrix');
      const row = document.createElement('div');
      row.className = 'wb-row';
      row.style.gap = '32px';
      row.innerHTML = `
        <div class="wb-cell" style="align-items:center">
          <span class="wb-cell-label">Uncontained (48dp)</span>
          <div class="mn-loading-indicator" role="progressbar" aria-label="Cargando" data-qa="load-uncontained"><span class="mn-loading-indicator-shape"></span></div>
        </div>
        <div class="wb-cell" style="align-items:center">
          <span class="wb-cell-label">Contained (48dp)</span>
          <div class="mn-loading-indicator" data-mn-contained role="progressbar" aria-label="Cargando" data-qa="load-contained"><span class="mn-loading-indicator-shape"></span></div>
        </div>
        <div class="wb-cell" style="align-items:center">
          <span class="wb-cell-label">&lt;mn-loading-indicator contained&gt;</span>
          <mn-loading-indicator contained size="64px" data-qa="load-wc"></mn-loading-indicator>
        </div>
      `;
      row.querySelectorAll<HTMLElement>('.mn-loading-indicator').forEach((el) => {
        ctx.onCleanup(enhanceLoadingIndicator(el));
      });
      s.appendChild(row);
      host.appendChild(s);
    },
  },

  /* ==========================================================================
   * 32. PROGRESS (LINEAR, WAVY, CIRCULAR WAVY & HEBREW LTR)
   * ========================================================================== */
  {
    id: 'progress',
    title: 'Progress & Circular Wavy',
    category: 'Progreso & Media',
    description: 'Grosor thin (4px) / thick (8px) en lineal, wavy y circular, porcentaje opcional y regla M3 :lang(he) LTR.',
    knobs: [
      { type: 'range', key: 'value', label: 'Progreso (%)', min: 0, max: 100, defaultValue: 64 },
      { type: 'boolean', key: 'indeterminate', label: 'Indeterminate', defaultValue: false },
      { type: 'boolean', key: 'thick', label: 'Thick (8px)', defaultValue: true },
      { type: 'boolean', key: 'showValue', label: 'Mostrar % (thick)', defaultValue: true },
    ],
    renderInteractive(host, ctx) {
      const pct = Number(ctx.knobs.value ?? 64);
      const frac = pct / 100;
      const indet = Boolean(ctx.knobs.indeterminate);
      const thick = Boolean(ctx.knobs.thick);
      const showVal = thick && Boolean(ctx.knobs.showValue);
      const s = section(`Interactive (${indet ? 'indeterminate' : `${pct}%`})`, '', 'progress-interactive');
      const col = document.createElement('div');
      col.className = 'wb-col';
      col.innerHTML = `
        <div class="mn-progress" ${thick ? 'data-mn-thick' : ''} ${indet ? 'data-mn-indeterminate' : ''} ${showVal ? 'data-mn-show-value' : ''} style="--mn-progress-value:${frac}" role="progressbar" aria-label="Progreso" ${indet ? '' : `aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"`} data-qa="prog-interactive">
          <div class="mn-progress-active"></div><div class="mn-progress-track"></div>
        </div>
        <div class="mn-progress-wavy" ${thick ? 'data-mn-thick' : ''} ${indet ? 'data-mn-indeterminate' : `data-mn-value="${pct}"`} ${showVal && !indet ? 'data-mn-show-value' : ''} role="progressbar" aria-label="Progreso" ${indet ? '' : `aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"`} data-qa="prog-wavy-interactive"></div>
        <div class="wb-row"><mn-progress variant="circular" wavy aria-label="Progreso" ${indet ? 'indeterminate' : `value="${pct}"`} ${thick ? 'thick' : ''} ${showVal ? 'show-value' : ''} size="56px" data-qa="cw-interactive"></mn-progress></div>
      `;
      ctx.onCleanup(enhanceProgress(col.querySelector<HTMLElement>('[data-qa="prog-wavy-interactive"]')!));
      s.appendChild(col);
      host.appendChild(s);
    },
    renderMatrix(host, ctx) {
      const pct = Number(ctx.knobs.value ?? 64);
      const frac = pct / 100;
      const s1 = section(`Linear Flat · Thick · Indeterminate · Wavy (${pct}%)`, '', 'progress-linear');
      const col = document.createElement('div');
      col.className = 'wb-col';
      col.innerHTML = `
        <div class="wb-cell">
          <span class="wb-cell-label">Flat Determinate (4dp)</span>
          <div class="mn-progress" style="--mn-progress-value:${frac}" role="progressbar" aria-label="Progreso" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" data-qa="prog-flat">
            <div class="mn-progress-active"></div><div class="mn-progress-track"></div>
          </div>
        </div>
        <div class="wb-cell">
          <span class="wb-cell-label">Thick Determinate (8dp)</span>
          <div class="mn-progress" data-mn-thick style="--mn-progress-value:${frac}" role="progressbar" aria-label="Progreso" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" data-qa="prog-thick">
            <div class="mn-progress-active"></div><div class="mn-progress-track"></div>
          </div>
        </div>
        <div class="wb-cell">
          <span class="wb-cell-label">Indeterminate</span>
          <div class="mn-progress" data-mn-indeterminate role="progressbar" aria-label="Progreso" data-qa="prog-indet">
            <div class="mn-progress-active"></div><div class="mn-progress-track"></div>
          </div>
        </div>
        <div class="wb-cell">
          <span class="wb-cell-label">Linear Wavy thin (SVG Determinate)</span>
          <div class="mn-progress-wavy" data-mn-value="${pct}" role="progressbar" aria-label="Progreso" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" data-qa="prog-wavy"></div>
        </div>
        <div class="wb-cell">
          <span class="wb-cell-label">Linear Wavy thick (8px) + ${pct}%</span>
          <div class="mn-progress-wavy" data-mn-thick data-mn-show-value data-mn-value="${pct}" role="progressbar" aria-label="Progreso" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" data-qa="prog-wavy-thick"></div>
        </div>
        <div class="wb-cell">
          <span class="wb-cell-label">Linear Wavy Indeterminate (thin 4px)</span>
          <div class="mn-progress-wavy" data-mn-indeterminate role="progressbar" aria-label="Progreso" data-qa="prog-wavy-indet"></div>
        </div>
        <div class="wb-cell" dir="rtl" lang="he">
          <span class="wb-cell-label">Hebrew RTL document (debe mantenerse LTR)</span>
          <div class="mn-progress" data-mn-thick style="--mn-progress-value:${frac}" role="progressbar" aria-label="Progreso" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" data-qa="prog-hebrew">
            <div class="mn-progress-active"></div><div class="mn-progress-track"></div>
          </div>
        </div>
      `;
      for (const q of ['prog-wavy', 'prog-wavy-thick', 'prog-wavy-indet']) {
        const el = col.querySelector<HTMLElement>(`[data-qa="${q}"]`);
        if (el) ctx.onCleanup(enhanceProgress(el));
      }
      s1.appendChild(col);

      const s2 = section('Circular Flat (40px) · Circular Wavy (48px)', '', 'progress-circular');
      s2.innerHTML += `<div class="wb-row" style="gap:32px;flex-wrap:wrap">
        <div class="wb-cell" style="align-items:center">
          <span class="wb-cell-label">Circular flat thin (4px)</span>
          <div class="mn-progress-circular" aria-label="Progreso" data-mn-value="${pct}" data-qa="cf-thin"></div>
        </div>
        <div class="wb-cell" style="align-items:center">
          <span class="wb-cell-label">Circular flat thick (8px) + ${pct}%</span>
          <div class="mn-progress-circular" aria-label="Progreso" data-mn-thick data-mn-show-value data-mn-value="${pct}" data-qa="cf-thick"></div>
        </div>
        <div class="wb-cell" style="align-items:center">
          <span class="wb-cell-label">Circular wavy thin (${pct}%)</span>
          <mn-progress aria-label="Progreso" variant="circular" wavy value="${pct}" max="100" size="68px" data-qa="cw-det"></mn-progress>
        </div>
        <div class="wb-cell" style="align-items:center">
          <span class="wb-cell-label">Circular wavy thick (8px) + ${pct}%</span>
          <mn-progress aria-label="Progreso" variant="circular" wavy value="${pct}" max="100" thick show-value size="68px" data-qa="cw-thick"></mn-progress>
        </div>
        <div class="wb-cell" style="align-items:center">
          <span class="wb-cell-label">Circular wavy indeterminate (6s)</span>
          <mn-progress aria-label="Progreso" variant="circular" wavy indeterminate size="68px" data-qa="cw-indet"></mn-progress>
        </div>
        <div class="wb-cell" style="align-items:center">
          <span class="wb-cell-label">Small (44px)</span>
          <mn-progress aria-label="Progreso" variant="circular" wavy value="${pct}" size="44px"></mn-progress>
        </div>
      </div>`;
      for (const el of s2.querySelectorAll<HTMLElement>('div.mn-progress-circular')) ctx.onCleanup(enhanceProgress(el));
      host.append(s1, s2);
    },
  },

  /* ==========================================================================
   * 33. WAVY MEDIA SEEKBAR
   * ========================================================================== */
  {
    id: 'seekbar',
    title: 'Wavy Media Seekbar',
    category: 'Progreso & Media',
    description: 'Sincronización con play/pause (onda activa vs aplanada 0.2s), buffered track y scrub táctil.',
    knobs: [
      { type: 'boolean', key: 'playing', label: 'Reproduciendo', defaultValue: true },
      { type: 'range', key: 'value', label: 'Posición (s)', min: 0, max: 180, defaultValue: 54 },
      { type: 'range', key: 'buffered', label: 'Buffered (s)', min: 0, max: 180, defaultValue: 132 },
    ],
    renderInteractive(host, ctx) {
      const s = section('Interactive', '', 'seekbar-interactive');
      let playing = Boolean(ctx.knobs.playing);
      const val = Number(ctx.knobs.value ?? 54);
      const buffered = Math.max(val, Number(ctx.knobs.buffered ?? 132));
      const fmtTime = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
      const card = document.createElement('div');
      card.className = 'mn-card';
      card.setAttribute('data-mn-variant', 'filled');
      card.style.maxInlineSize = '540px';
      card.innerHTML = `
        <div class="wb-edge-row">
          <div class="wb-row">
            <button type="button" class="mn-button mn-icon-button" data-mn-variant="filled" data-qa="seek-int-toggle" aria-pressed="${playing}" aria-label="${playing ? 'Pausar' : 'Reproducir'}">${icon(playing ? ICONS.pause : ICONS.play)}</button>
            <div>
              <strong class="mn-title-small mn-emphasized">Seekbar Expressive</strong>
              <div class="wb-cell-label" data-qa="seek-int-status">${playing ? 'Playing · onda activa' : 'Paused · onda aplanada'}</div>
            </div>
          </div>
          <span class="wb-cell-label" dir="ltr" data-qa="seek-int-time">${fmtTime(val)} / 3:00</span>
        </div>
        <div class="mn-seekbar" ${playing ? 'data-mn-playing' : ''} data-mn-value="${val}" data-mn-max="180" data-mn-buffered="${buffered}" data-mn-manual data-qa="seek-int-bar"></div>
      `;
      const bar = card.querySelector<HTMLElement>('[data-qa="seek-int-bar"]')!;
      const btn = card.querySelector<HTMLButtonElement>('[data-qa="seek-int-toggle"]')!;
      const st = card.querySelector<HTMLElement>('[data-qa="seek-int-status"]')!;
      const tm = card.querySelector<HTMLElement>('[data-qa="seek-int-time"]')!;
      ctx.onCleanup(
        enhanceSeekbar(bar, {
          playing,
          value: val,
          max: 180,
          buffered,
          onInput: (d) => {
            tm.textContent = `${fmtTime(d.value)} / 3:00`;
            ctx.log(`seekbar interactive: ${Math.round(d.value)}s`);
          },
        }),
      );
      const onToggle = () => {
        playing = !playing;
        bar.toggleAttribute('data-mn-playing', playing);
        btn.setAttribute('aria-pressed', String(playing));
        btn.setAttribute('aria-label', playing ? 'Pausar' : 'Reproducir');
        btn.innerHTML = icon(playing ? ICONS.pause : ICONS.play);
        st.textContent = playing ? 'Playing · onda activa' : 'Paused · onda aplanada';
        ctx.log(`seekbar interactive playing=${playing}`);
      };
      btn.addEventListener('click', onToggle);
      ctx.onCleanup(() => btn.removeEventListener('click', onToggle));
      s.appendChild(card);
      host.appendChild(s);
    },
    renderMatrix(host, ctx) {
      const s = section('Media Seekbar', '', 'seekbar-matrix');
      const card = document.createElement('div');
      card.className = 'mn-card';
      card.setAttribute('data-mn-variant', 'filled');
      card.style.maxInlineSize = '540px';
      card.innerHTML = `
        <div class="wb-edge-row">
          <div class="wb-row">
            <button type="button" class="mn-button mn-icon-button" data-mn-variant="filled" data-qa="seek-toggle" aria-pressed="true" aria-label="Pausar">${icon(ICONS.pause)}</button>
            <div>
              <strong class="mn-title-small mn-emphasized">M3E Wavy Track</strong>
              <div class="wb-cell-label" data-qa="seek-status">Playing · onda activa</div>
            </div>
          </div>
          <span class="wb-cell-label" dir="ltr" data-qa="seek-time">0:54 / 3:00</span>
        </div>
        <div class="mn-seekbar" data-mn-playing data-mn-value="54" data-mn-max="180" data-mn-buffered="132" data-mn-manual data-qa="seek-bar"></div>
      `;
      const bar = card.querySelector<HTMLElement>('[data-qa="seek-bar"]')!;
      const btn = card.querySelector<HTMLButtonElement>('[data-qa="seek-toggle"]')!;
      const st = card.querySelector<HTMLElement>('[data-qa="seek-status"]')!;
      const tm = card.querySelector<HTMLElement>('[data-qa="seek-time"]')!;
      let playing = true;
      ctx.onCleanup(enhanceSeekbar(bar, {
        playing: true, value: 54, max: 180, buffered: 132,
        onInput: ({ value }) => {
          const m = Math.floor(value / 60);
          const sec = String(Math.floor(value % 60)).padStart(2, '0');
          tm.textContent = `${m}:${sec} / 3:00`;
          ctx.log(`seekbar: ${Math.round(value)}s`);
        },
      }));
      btn.addEventListener('click', () => {
        playing = !playing;
        bar.toggleAttribute('data-mn-playing', playing);
        btn.setAttribute('aria-pressed', String(playing));
        btn.setAttribute('aria-label', playing ? 'Pausar' : 'Reproducir');
        btn.innerHTML = icon(playing ? ICONS.pause : ICONS.play);
        st.textContent = playing ? 'Playing · onda activa' : 'Paused · onda aplanada';
        ctx.log(`seekbar playing=${playing}`);
      });
      s.appendChild(card);
      host.appendChild(s);
    },
  },

  /* ==========================================================================
   * 34. DATE PICKER CALENDAR
   * ========================================================================== */
  {
    id: 'date-picker',
    title: 'Date Picker Calendar',
    category: 'Pickers & Gestos',
    description: 'Grid DST-safe de 42 celdas, modos single/range, drilldown de años y navegación APG por teclado. También como campo que se escribe y abre su calendario.',
    knobs: [
      { type: 'select', key: 'variant', label: 'Variante', options: ['modal', 'docked', 'field'], defaultValue: 'modal' },
      { type: 'select', key: 'mode', label: 'Modo', options: ['single', 'range'], defaultValue: 'single' },
      { type: 'select', key: 'locale', label: 'Idioma', options: ['es-ES', 'en-US', 'fr-FR'], defaultValue: 'es-ES' },
      { type: 'select', key: 'firstDay', label: 'Inicio semana', options: ['lunes', 'domingo'], defaultValue: 'lunes' },
    ],
    renderInteractive(host, ctx) {
      const s = section('Interactive', '', 'datepicker-interactive');
      s.style.paddingInline = 'clamp(6px, 2vw, 18px)';
      const variant = String(ctx.knobs.variant ?? 'modal') as 'modal' | 'docked' | 'field';
      const mode = String(ctx.knobs.mode ?? 'single') as 'single' | 'range';
      const locale = String(ctx.knobs.locale ?? 'es-ES');
      const firstDay = ctx.knobs.firstDay === 'domingo' ? 0 : 1;
      const fmt = new Intl.DateTimeFormat(locale, { dateStyle: 'medium' });
      const wrap = document.createElement('div');
      wrap.className = 'wb-col';
      wrap.style.cssText = 'align-items:center;min-inline-size:0;gap:8px';
      wrap.innerHTML = `
        <span class="wb-cell-label" data-qa="dp-int-out">${esc(mode)} · ${esc(locale)}</span>
        <div class="mn-date-picker" data-qa="dp-interactive"></div>
      `;
      const out = wrap.querySelector<HTMLElement>('[data-qa="dp-int-out"]')!;
      if (variant === 'field') {
        wrap.querySelector('[data-qa="dp-interactive"]')!.outerHTML = dateFieldHtml('dp-interactive', mode === 'range' ? 'Estancia' : 'Fecha');
        const onChange = ({ iso }: { iso: string }) => {
          out.textContent = iso || 'Sin fecha';
          ctx.log(`date-field (${mode}/${locale}): ${out.textContent}`);
        };
        ctx.onCleanup(enhanceDateField(wrap.querySelector<HTMLElement>('[data-qa="dp-interactive"]')!, { mode, locale, firstDay, onChange }));
        s.appendChild(wrap);
        host.appendChild(s);
        return;
      }
      ctx.onCleanup(
        enhanceDatePicker(wrap.querySelector<HTMLElement>('[data-qa="dp-interactive"]')!, {
          variant,
          mode,
          locale,
          firstDay,
          onInput: (d) => {
            if (mode === 'range') {
              out.textContent = d.start ? (d.end ? `${fmt.format(d.start)} → ${fmt.format(d.end)}` : `${fmt.format(d.start)} → ...`) : 'Range';
            } else if (d.value) {
              out.textContent = fmt.format(d.value);
            }
            ctx.log(`date-picker interactive (${mode}/${locale}): ${out.textContent}`);
          },
        }),
      );
      s.appendChild(wrap);
      host.appendChild(s);
    },
    renderMatrix(host, ctx) {
      const s = section('Date Picker', '', 'datepicker-matrix');
      s.style.paddingInline = 'clamp(6px, 2vw, 18px)';
      const row = document.createElement('div');
      row.className = 'wb-row';
      row.style.alignItems = 'flex-start';
      const fmt = new Intl.DateTimeFormat('es-ES', { dateStyle: 'medium' });

      row.innerHTML = `
        <div class="wb-col" style="align-items:center;flex:1 1 320px;min-inline-size:0;gap:8px">
          <span class="wb-cell-label" data-qa="dp-single-out">Single mode</span>
          <div class="mn-date-picker" data-qa="dp-single"></div>
        </div>
        <div class="wb-col" style="align-items:center;flex:1 1 320px;min-inline-size:0;gap:8px">
          <span class="wb-cell-label" data-qa="dp-range-out">Range mode</span>
          <div class="mn-date-picker" data-qa="dp-range"></div>
        </div>
      `;
      const outS = row.querySelector('[data-qa="dp-single-out"]')!;
      const outR = row.querySelector('[data-qa="dp-range-out"]')!;
      ctx.onCleanup(enhanceDatePicker(row.querySelector('[data-qa="dp-single"]')!, {
        mode: 'single',
        onChange: (d) => {
          if (d.value) {
            outS.textContent = fmt.format(d.value);
            ctx.log(`date-picker single: ${fmt.format(d.value)}`);
          }
        },
      }));
      ctx.onCleanup(enhanceDatePicker(row.querySelector('[data-qa="dp-range"]')!, {
        mode: 'range',
        onInput: (d) => {
          outR.textContent = d.start ? (d.end ? `${fmt.format(d.start)} → ${fmt.format(d.end)}` : `${fmt.format(d.start)} → ...`) : 'Range mode';
          ctx.log(`date-picker range: ${outR.textContent}`);
        },
      }));
      s.appendChild(row);

      const fields = document.createElement('div');
      fields.className = 'wb-row';
      fields.style.cssText = 'align-items:flex-start;margin-block-start:24px';
      const samples = [
        ['Fecha', { value: '2026-12-21' }],
        ['Estancia', { mode: 'range', value: ['2026-12-21', '2026-12-28'] }],
        ['Con confirmación', { value: '2026-12-21', confirm: true }],
        ['Desde hoy', { value: '2020-01-01', min: new Date() }],
      ] as const;
      fields.innerHTML = samples.map(([label], i) => `<div class="wb-col" style="flex:1 1 260px;min-inline-size:0">${dateFieldHtml(`df-${i}`, label)}</div>`).join('');
      samples.forEach(([label, options], i) => {
        const onChange = ({ iso }: { iso: string }) => ctx.log(`date-field ${label}: ${iso || 'sin fecha'}`);
        const { value, ...rest } = options as { value: string | readonly [string, string]; mode?: 'range' };
        const start = typeof value === 'string' ? { value } : { valueStart: value[0], valueEnd: value[1] };
        ctx.onCleanup(enhanceDateField(fields.querySelector<HTMLElement>(`[data-qa="df-${i}"]`)!, { ...rest, ...start, onChange }));
      });
      s.appendChild(fields);
      host.appendChild(s);
    },
  },

  /* ==========================================================================
   * 35. TIME PICKER DIAL & SCROLL FIELD
   * ========================================================================== */
  {
    id: 'time-picker',
    title: 'Time Picker Dial & Scroll Field',
    category: 'Pickers & Gestos',
    description: 'Reloj 12h/24h concéntrico con @property + clip-path zero-JS y Scroll Field virtualizado de 5 filas.',
    knobs: [
      { type: 'boolean', key: 'is24h', label: 'Formato 24h', defaultValue: false },
      { type: 'select', key: 'mode', label: 'Modo', options: ['dial', 'input'], defaultValue: 'dial' },
      { type: 'select', key: 'minuteStep', label: 'Paso minutos', options: ['1', '5', '15'], defaultValue: '5' },
    ],
    renderInteractive(host, ctx) {
      const s = section('Interactive', '', 'timepicker-interactive');
      const is24h = Boolean(ctx.knobs.is24h);
      const mode = String(ctx.knobs.mode ?? 'dial') as 'dial' | 'input';
      const minuteStep = Number(ctx.knobs.minuteStep ?? 5);
      const wrap = document.createElement('div');
      wrap.className = 'wb-col';
      wrap.style.cssText = 'align-items:center;min-inline-size:0;gap:8px';
      wrap.innerHTML = `
        <span class="wb-cell-label" data-qa="tp-int-out">${is24h ? '14:30' : '02:30 PM'} (${esc(mode)})</span>
        <div class="mn-time-picker" data-qa="tp-interactive"></div>
      `;
      const out = wrap.querySelector<HTMLElement>('[data-qa="tp-int-out"]')!;
      ctx.onCleanup(
        enhanceTimePicker(wrap.querySelector<HTMLElement>('[data-qa="tp-interactive"]')!, {
          value: '14:30',
          is24h,
          mode,
          minuteStep,
          onInput: (d) => {
            out.textContent = d.formatted;
            ctx.log(`time-picker interactive (${is24h ? '24h' : '12h'}/${mode}): ${d.formatted}`);
          },
        }),
      );
      s.appendChild(wrap);
      host.appendChild(s);
    },
    renderMatrix(host, ctx) {
      const s1 = section('Time Picker', '', 'timepicker-matrix');
      const row = document.createElement('div');
      row.className = 'wb-row';
      row.style.alignItems = 'flex-start';
      row.innerHTML = `
        <div class="wb-col" style="align-items:center;flex:1 1 280px;min-inline-size:0;gap:8px">
          <span class="wb-cell-label" data-qa="tp-12-out">09:30 AM</span>
          <div class="mn-time-picker" data-qa="tp-12"></div>
        </div>
        <div class="wb-col" style="align-items:center;flex:1 1 280px;min-inline-size:0;gap:8px">
          <span class="wb-cell-label" data-qa="tp-24-out">18:45</span>
          <div class="mn-time-picker" data-qa="tp-24"></div>
        </div>
      `;
      const o12 = row.querySelector('[data-qa="tp-12-out"]')!;
      const o24 = row.querySelector('[data-qa="tp-24-out"]')!;
      ctx.onCleanup(enhanceTimePicker(row.querySelector('[data-qa="tp-12"]')!, {
        value: '09:30', is24h: false,
        onInput: (d) => { o12.textContent = d.formatted; ctx.log(`timepicker 12h: ${d.formatted}`); },
      }));
      ctx.onCleanup(enhanceTimePicker(row.querySelector('[data-qa="tp-24"]')!, {
        value: '18:45', is24h: true,
        onInput: (d) => { o24.textContent = d.formatted; ctx.log(`timepicker 24h: ${d.formatted}`); },
      }));
      s1.appendChild(row);

      const s2 = section('Scroll Field', '', 'scrollfield-matrix');
      const sfRow = document.createElement('div');
      sfRow.className = 'wb-row';
      sfRow.style.cssText = 'gap:8px;flex-wrap:nowrap;align-items:center';
      const sfCell = 'flex:1 1 0;min-inline-size:0;max-inline-size:104px';
      sfRow.innerHTML = `
        <div class="mn-scroll-field" data-qa="sf-h" aria-label="Hora" style="${sfCell}"></div>
        <span class="mn-display-small" style="flex:0 0 auto">:</span>
        <div class="mn-scroll-field" data-qa="sf-m" aria-label="Minuto" style="${sfCell}"></div>
        <div class="mn-scroll-field" data-qa="sf-ampm" aria-label="Periodo" style="${sfCell}"></div>
      `;
      ctx.onCleanup(enhanceScrollField(sfRow.querySelector('[data-qa="sf-h"]')!, {
        items: Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0')), index: 8,
        onChange: ({ index, value }) => ctx.log(`scroll-field hora: [${index}]=${value}`),
      }));
      ctx.onCleanup(enhanceScrollField(sfRow.querySelector('[data-qa="sf-m"]')!, {
        items: ['00', '15', '30', '45'], index: 2,
        onChange: ({ index, value }) => ctx.log(`scroll-field min: [${index}]=${value}`),
      }));
      ctx.onCleanup(enhanceScrollField(sfRow.querySelector('[data-qa="sf-ampm"]')!, {
        items: ['AM', 'PM'], index: 0, loop: false,
        onChange: ({ index, value }) => ctx.log(`scroll-field ampm: [${index}]=${value}`),
      }));
      s2.appendChild(sfRow);

      host.append(s1, s2);
    },
  },

  /* ==========================================================================
   * 36. CAROUSEL & SWIPE REVEAL
   * ========================================================================== */
  {
    id: 'carousel-swipe',
    title: 'Carousel & Swipe Reveal',
    category: 'Pickers & Gestos',
    description: 'Carousel continuo multi-ítem con inercia y morphing Compose (Multi-browse / Hero / Hero-Centered / Uncontained / Fullscreen) + Swipe Reveal accesible por teclado.',
    knobs: [
      { type: 'select', key: 'variant', label: 'Carousel Variant', options: ['multi-browse', 'hero', 'hero-centered', 'uncontained', 'fullscreen'], defaultValue: 'multi-browse' },
      { type: 'range', key: 'itemWidth', label: 'Ancho ítem (px)', min: 180, max: 360, step: 20, defaultValue: 280 },
      { type: 'range', key: 'friction', label: 'Fricción fling', min: 1.2, max: 6, step: 0.2, defaultValue: 2.6 },
      { type: 'boolean', key: 'loop', label: 'Da la vuelta', defaultValue: false },
    ],
    renderInteractive(host, ctx) {
      const variant = String(ctx.knobs.variant ?? 'multi-browse') as CarouselVariant;
      const itemWidth = Number(ctx.knobs.itemWidth ?? 280);
      const friction = Number(ctx.knobs.friction ?? 2.6);
      const loop = Boolean(ctx.knobs.loop);
      const slides = [
        ['Expressive', '#6750A4', '#B58392'],
        ['Springs', '#006874', '#4A6363'],
        ['35 Shapes', '#8E4E00', '#D84315'],
        ['WCAG 2.2', '#1B5E20', '#00695C'],
        ['Keylines', '#3949AB', '#7B1FA2'],
        ['Momentum', '#AD1457', '#F4511E'],
        ['Zero-JS', '#0277BD', '#00838F'],
      ] as const;
      const s = section(`Interactive (${variant})`, '', 'carousel-interactive');
      const car = document.createElement('div');
      car.className = 'mn-carousel';
      car.setAttribute('data-mn-variant', variant);
      car.setAttribute('data-mn-manual', '');
      car.setAttribute('data-qa', 'carousel-interactive');
      car.innerHTML = `<div class="mn-carousel-track">${slides
        .map(
          ([t, c1, c2]) => `<div class="mn-carousel-item"><img class="mn-carousel-media" src="${createPlaceholderImageDataUri(t, c1, c2)}" alt="${t}" /><div class="mn-carousel-caption"><strong>${t}</strong></div></div>`,
        )
        .join('')}</div>`;
      ctx.onCleanup(
        enhanceCarousel(car, {
          variant,
          itemWidth,
          friction,
          loop,
          onChange: ({ index }) => ctx.log(`carousel interactive (${variant}): slide ${index + 1}`),
        }),
      );
      s.appendChild(car);
      host.appendChild(s);
    },
    renderMatrix(host, ctx) {
      const variant = String(ctx.knobs.variant ?? 'multi-browse') as CarouselVariant;
      const slides = [
        ['Expressive', '#6750A4', '#B58392'],
        ['Springs', '#006874', '#4A6363'],
        ['35 Shapes', '#8E4E00', '#D84315'],
        ['WCAG 2.2', '#1B5E20', '#00695C'],
        ['Zero-JS', '#3949AB', '#7B1FA2'],
        ['Momentum', '#AD1457', '#F4511E'],
        ['Keylines', '#0277BD', '#00838F'],
      ] as const;

      const s1 = section(`Carousel (${variant})`, '', 'carousel-matrix');
      const car = document.createElement('div');
      car.className = 'mn-carousel';
      car.setAttribute('data-mn-variant', variant);
      car.setAttribute('data-mn-manual', '');
      car.setAttribute('data-qa', 'carousel-main');
      car.innerHTML = `<div class="mn-carousel-track">${slides
        .map(
          ([t, c1, c2]) => `<div class="mn-carousel-item"><img class="mn-carousel-media" src="${createPlaceholderImageDataUri(t, c1, c2)}" alt="${t}" /><div class="mn-carousel-caption"><strong>${t}</strong></div></div>`,
        )
        .join('')}</div>`;
      ctx.onCleanup(enhanceCarousel(car, { variant }));
      s1.appendChild(car);

      const s2 = section('Swipe Reveal', '', 'swipe-matrix');
      const swipeWrap = document.createElement('div');
      swipeWrap.className = 'wb-col';
      swipeWrap.innerHTML = `
        <div class="mn-swipe-reveal" data-mn-dismissible="trailing" data-mn-manual data-qa="swipe-main">
          <div class="mn-swipe-actions" data-mn-side="leading">
            <button type="button" class="mn-swipe-action" data-mn-action="archivar">Archivar</button>
          </div>
          <div class="mn-swipe-actions" data-mn-side="trailing">
            <button type="button" class="mn-swipe-action" data-mn-destructive data-mn-action="eliminar">Eliminar</button>
          </div>
          <div class="mn-swipe-content">
            <div class="mn-list-item">
              <div class="mn-list-item-body">
                <span class="mn-list-item-headline">Notificación de QA interactivo</span>
                <span class="mn-list-item-supporting">Desliza izq/der con touch o ratón, o enfoca y pulsa ← / →</span>
              </div>
              <span class="mn-badge">Nuevo</span>
            </div>
          </div>
        </div>
        <button type="button" class="mn-button" data-mn-variant="text" data-mn-size="xs" style="align-self:flex-start" data-qa="swipe-reset">Restaurar fila</button>
      `;
      const swipe = swipeWrap.querySelector<HTMLElement>('[data-qa="swipe-main"]')!;
      const swipeHandle = enhanceSwipeReveal(swipe, {
        dismissible: 'trailing',
        onAction: ({ action }) => ctx.log(`swipe-reveal action: ${action}`),
        onDismiss: ({ side }) => ctx.log(`swipe-reveal dismissed: ${side}`),
      });
      ctx.onCleanup(swipeHandle);
      swipeWrap.querySelector('[data-qa="swipe-reset"]')!.addEventListener('click', () => {
        swipeHandle.reset();
        ctx.log('swipe-reveal reset');
      });
      s2.appendChild(swipeWrap);

      host.append(s1, s2);
    },
  },

  /* ==========================================================================
   * 37. EXTRAS (TREE, STEPPER, BREADCRUMB, SKELETON, PAGINATOR, ICONS)
   * ========================================================================== */
  {
    id: 'extras',
    title: 'Tree, Stepper, Breadcrumb & Icons',
    category: 'Layout, Formas & Tema',
    description: 'WAI-ARIA Tree View, Stepper, Breadcrumb, Skeleton loader, Paginator y registro SVG Zero-Font.',
    knobs: [
      { type: 'select', key: 'orientation', label: 'Stepper', options: ['horizontal', 'vertical'], defaultValue: 'horizontal' },
      { type: 'range', key: 'activeStep', label: 'Paso activo', min: 1, max: 3, defaultValue: 2 },
      { type: 'boolean', key: 'expanded', label: 'Tree expandido', defaultValue: true },
    ],
    renderInteractive(host, ctx) {
      const s = section('Interactive', '', 'extras-interactive');
      const orientation = String(ctx.knobs.orientation ?? 'horizontal');
      const activeStep = Math.max(1, Math.min(3, Number(ctx.knobs.activeStep ?? 2)));
      const expanded = Boolean(ctx.knobs.expanded);
      const wrap = document.createElement('div');
      wrap.className = 'wb-col';
      const stepLabels = ['Cuenta', 'Preferencias', 'Confirmar'];
      wrap.innerHTML = `
        <ol class="mn-stepper" ${orientation === 'vertical' ? 'data-mn-orientation="vertical"' : ''} data-qa="stepper-interactive">
          ${stepLabels
            .map(
              (lbl, i) =>
                `<li class="mn-step" ${i + 1 < activeStep ? 'data-mn-completed' : ''} ${i + 1 === activeStep ? 'aria-current="step"' : ''}><button type="button" class="mn-step-button"><span class="mn-step-dot">${i + 1 < activeStep ? '✓' : i + 1}</span>${lbl}</button></li>`,
            )
            .join('')}
        </ol>
        <ul class="mn-tree" data-qa="tree-interactive">
          <li class="mn-tree-item" aria-expanded="${expanded}">
            <div class="mn-tree-row"><span class="mn-tree-chevron">▸</span> packages/</div>
            <ul>
              <li class="mn-tree-item" aria-selected="true"><div class="mn-tree-row">@moni-labs/ui</div></li>
              <li class="mn-tree-item"><div class="mn-tree-row">@moni-labs/ui-elements</div></li>
              <li class="mn-tree-item"><div class="mn-tree-row">@moni-labs/ui-theme</div></li>
            </ul>
          </li>
        </ul>
      `;
      const stepper = wrap.querySelector<HTMLElement>('[data-qa="stepper-interactive"]')!;
      const tree = wrap.querySelector<HTMLElement>('[data-qa="tree-interactive"]')!;
      ctx.onCleanup(enhanceStepper(stepper, { onChange: ({ index }) => ctx.log(`stepper interactive: paso ${index + 1}`) }));
      ctx.onCleanup(
        enhanceTree(tree, {
          onChange: ({ label }) => ctx.log(`tree interactive: "${label}"`),
          onOpenChange: ({ label, open }) => ctx.log(`tree interactive: "${label}" ${open ? 'abierta' : 'cerrada'}`),
        }),
      );
      s.appendChild(wrap);
      host.appendChild(s);
    },
    renderMatrix(host, ctx) {
      const iconNames = listRegisteredIcons();
      const s = section('Breadcrumb · Stepper · Tree · Skeleton · Paginator · Icons', '', 'extras-matrix');
      s.innerHTML += `
        <div class="wb-col">
          <nav aria-label="Breadcrumb" data-qa="breadcrumb-el">
            <ol class="mn-breadcrumb">
              <li><a href="#comp=button">Inicio</a></li>
              <li><a href="#comp=extras">Componentes</a></li>
              <li><span aria-current="page">Extras</span></li>
            </ol>
          </nav>

          <ol class="mn-stepper" data-qa="stepper-el">
            <li class="mn-step" data-mn-completed><button type="button" class="mn-step-button"><span class="mn-step-dot">✓</span>Cuenta</button></li>
            <li class="mn-step" aria-current="step"><button type="button" class="mn-step-button"><span class="mn-step-dot">2</span>Preferencias</button></li>
            <li class="mn-step"><button type="button" class="mn-step-button"><span class="mn-step-dot">3</span>Confirmar</button></li>
          </ol>

          <ol class="mn-stepper" data-mn-orientation="vertical" data-qa="stepper-vertical">
            <li class="mn-step" data-mn-completed><button type="button" class="mn-step-button"><span class="mn-step-dot">✓</span>Paso 1: Diseño</button></li>
            <li class="mn-step" aria-current="step"><button type="button" class="mn-step-button"><span class="mn-step-dot">2</span>Paso 2: QA Responsive</button></li>
            <li class="mn-step"><button type="button" class="mn-step-button"><span class="mn-step-dot">3</span>Paso 3: Publicar</button></li>
          </ol>

          <div class="wb-grid-3">
            <ul class="mn-tree" data-qa="tree-el">
              <li class="mn-tree-item" aria-expanded="true">
                <div class="mn-tree-row"><span class="mn-tree-chevron">▸</span> packages/</div>
                <ul>
                  <li class="mn-tree-item" aria-selected="true"><div class="mn-tree-row">@moni-labs/ui</div></li>
                  <li class="mn-tree-item"><div class="mn-tree-row">@moni-labs/ui-elements</div></li>
                  <li class="mn-tree-item"><div class="mn-tree-row">@moni-labs/ui-theme</div></li>
                </ul>
              </li>
            </ul>

            <div class="wb-col" data-qa="skeleton-el">
              <div class="wb-row">
                <span class="mn-skeleton" data-mn-shape="circle"></span>
                <div class="wb-col" style="flex:1;gap:6px">
                  <span class="mn-skeleton" style="inline-size:72%"></span>
                  <span class="mn-skeleton" style="inline-size:48%;block-size:12px"></span>
                </div>
              </div>
              <span class="mn-skeleton" style="block-size:48px;border-radius:var(--mn-shape-md)"></span>
            </div>

            <div class="wb-row" data-qa="icons-el">
              ${iconNames.map((n) => `<span title="${n}" style="padding:8px;border-radius:10px;background:var(--mn-color-surface-container)"><mn-icon name="${n}" size="22"></mn-icon></span>`).join('')}
            </div>
          </div>

          <nav class="mn-paginator" data-mn-count="128" data-mn-numbers aria-label="Páginas" data-qa="paginator-el"></nav>
        </div>
      `;
      ctx.onCleanup(enhanceTree(s.querySelector<HTMLElement>('[data-qa="tree-el"]')!, { onChange: ({ label }) => ctx.log(`tree: "${label}"`) }));
      host.appendChild(s);
    },
  },

  /* ==========================================================================
   * 38. SHAPES (35), SPRINGS (12) & SUB-THEMES (OKLCH + <mn-theme>)
   * ========================================================================== */
  {
    id: 'foundations',
    title: '35 Shapes, Springs & Sub-Themes',
    category: 'Layout, Formas & Tema',
    description: 'Todas las 35 formas oficiales morphables, pista de resortes linear(), sub-tema OKLCH 0-JS y <mn-theme> HCT.',
    knobs: [
      { type: 'select', key: 'shape', label: 'Forma', options: ['soft-burst', ...M3E_SHAPE_NAMES.slice(0, 11)], defaultValue: 'soft-burst' },
      { type: 'range', key: 'size', label: 'Tamaño (px)', min: 36, max: 112, step: 4, defaultValue: 68 },
      { type: 'select', key: 'motion', label: 'Resorte', options: ['expressive', 'standard'], defaultValue: 'expressive' },
    ],
    renderInteractive(host, ctx) {
      const s = section('Interactive', '', 'foundations-interactive');
      const shape = String(ctx.knobs.shape ?? 'soft-burst');
      const size = Number(ctx.knobs.size ?? 68);
      const motion = String(ctx.knobs.motion ?? 'expressive');
      const wrap = document.createElement('div');
      wrap.className = 'wb-row';
      wrap.style.gap = '24px';
      wrap.innerHTML = `
        <div class="wb-cell" style="align-items:center">
          <span class="mn-shape" data-mn-shape="${esc(shape)}" style="--mn-shape-size:${size}px;transition:transform var(--mn-motion-spatial-default)" data-qa="found-int-shape"></span>
          <span class="wb-cell-label">${esc(shape)} (${size}px)</span>
        </div>
        <div class="wb-col" style="flex:1 1 200px;min-inline-size:0" data-mn-motion="${esc(motion)}">
          <div style="position:relative;block-size:22px;border-radius:999px;background:var(--mn-color-surface-container-highest);overflow:hidden">
            <div data-int-puck style="position:absolute;inset-block:3px;inset-inline-start:3px;inline-size:16px;border-radius:50%;background:var(--mn-color-primary);transition:transform var(--mn-motion-spatial-default)"></div>
          </div>
          <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="s" style="align-self:flex-start" data-qa="found-int-run">Probar resorte (${esc(motion)})</button>
        </div>
      `;
      const puck = wrap.querySelector<HTMLElement>('[data-int-puck]')!;
      const btn = wrap.querySelector<HTMLButtonElement>('[data-qa="found-int-run"]')!;
      let toggled = false;
      const onRun = () => {
        toggled = !toggled;
        const rail = puck.parentElement!;
        const travel = Math.max(24, rail.clientWidth - 22);
        const rtlSign = document.documentElement.dir === 'rtl' ? -1 : 1;
        puck.style.transform = toggled ? `translateX(${rtlSign * travel}px)` : 'translateX(0px)';
        ctx.log(`foundations interactive: shape=${shape} motion=${motion} toggled=${toggled}`);
      };
      btn.addEventListener('click', onRun);
      ctx.onCleanup(() => btn.removeEventListener('click', onRun));
      s.appendChild(wrap);
      host.appendChild(s);
    },
    renderMatrix(host, ctx) {
      const s1 = section('35 Formas', '', 'shapes-matrix');
      const grid = document.createElement('div');
      grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(88px,1fr));gap:10px';
      grid.innerHTML = M3E_SHAPE_NAMES.map(
        (n) => `<div style="display:flex;flex-direction:column;align-items:center;gap:6px;padding:8px;border-radius:12px;background:var(--mn-color-surface)">
          <span class="mn-shape" data-mn-shape="${n}" style="--mn-shape-size:48px"></span>
          <span style="font-size:0.75rem;text-align:center;color:var(--mn-color-on-surface-variant)">${n}</span>
        </div>`,
      ).join('');
      s1.appendChild(grid);

      const s2 = section('Resortes linear()', '', 'springs-matrix');
      const spWrap = document.createElement('div');
      spWrap.className = 'wb-col';
      const trigger = document.createElement('button');
      trigger.type = 'button';
      trigger.className = 'mn-button';
      trigger.setAttribute('data-mn-variant', 'filled');
      trigger.setAttribute('data-qa', 'springs-run');
      trigger.textContent = 'Disparar Resortes';
      spWrap.appendChild(trigger);

      const springEntries: Array<{ key: string; scheme: string; label: string; cssVar: string }> = [];
      for (const scheme of Object.keys(M3E_SPRINGS) as Array<keyof typeof M3E_SPRINGS>) {
        for (const cat of Object.keys(M3E_SPRINGS[scheme]) as Array<'spatial' | 'effects'>) {
          for (const speed of Object.keys(M3E_SPRINGS[scheme][cat]) as Array<'fast' | 'default' | 'slow'>) {
            springEntries.push({
              key: `${scheme}-${cat}-${speed}`,
              scheme,
              label: `${scheme === 'expressive' ? 'exp' : 'std'} · ${cat}-${speed}`,
              cssVar: `--mn-motion-${cat}-${speed}`,
            });
          }
        }
      }
      const tracks = document.createElement('div');
      tracks.className = 'wb-col';
      tracks.innerHTML = springEntries
        .map(
          (sp) => `<div data-mn-motion="${sp.scheme}" style="display:grid;grid-template-columns:minmax(112px, 168px) minmax(0, 1fr);align-items:center;gap:10px">
            <span class="wb-cell-label" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${sp.label}</span>
            <div data-spring-rail style="position:relative;block-size:20px;border-radius:999px;background:var(--mn-color-surface-container-highest);overflow:hidden">
              <div data-spring-puck="${sp.key}" data-spring-var="${sp.cssVar}" style="position:absolute;inset-block:2px;inset-inline-start:2px;inline-size:16px;border-radius:50%;background:var(--mn-color-primary);transition:transform var(${sp.cssVar})"></div>
            </div>
          </div>`,
        )
        .join('');
      let toggled = false;
      trigger.addEventListener('click', () => {
        toggled = !toggled;
        const rtlSign = document.documentElement.dir === 'rtl' ? -1 : 1;
        tracks.querySelectorAll<HTMLElement>('[data-spring-puck]').forEach((p) => {
          const rail = p.parentElement!;
          const travel = Math.max(24, rail.clientWidth - 20);
          const v = p.dataset.springVar || '--mn-motion-spatial-default';
          p.style.transition = `transform var(${v})`;
          p.style.transform = toggled ? `translateX(${rtlSign * travel}px)` : 'translateX(0px)';
        });
        ctx.log(`springs triggered: toggled=${toggled} (${springEntries.length} springs)`);
      });
      spWrap.appendChild(tracks);
      s2.appendChild(spWrap);

      const s3 = section('Sub-temas', '', 'subthemes-matrix');
      s3.innerHTML += `<div class="wb-grid-2">
        <article class="mn-card" data-mn-variant="filled" data-mn-seed-tint style="--mn-seed:#006874" data-qa="subtheme-oklch">
          <h3 class="mn-title-medium mn-emphasized" style="margin:0">OKLCH Seed Tint (0 KB JS)</h3>
          <p class="mn-body-small" style="margin:0">Semilla #006874 derivada solo con CSS Relative Colors.</p>
          <div class="wb-row"><button type="button" class="mn-button" data-mn-variant="filled" data-mn-size="s">Primary</button><button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="s">Tonal</button></div>
        </article>
        <mn-theme seed="#D84315" variant="vibrant" scheme="dark" data-qa="subtheme-hct">
          <article class="mn-card" data-mn-variant="filled">
            <h3 class="mn-title-medium mn-emphasized" style="margin:0">&lt;mn-theme&gt; HCT Dark</h3>
            <p class="mn-body-small" style="margin:0">Semilla #D84315 · variant="vibrant" · scheme="dark".</p>
            <div class="wb-row"><button type="button" class="mn-button" data-mn-variant="filled" data-mn-size="s">Primary</button><button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="s">Tonal</button></div>
          </article>
        </mn-theme>
      </div>`;

      host.append(s1, s2, s3);
    },
  },

  /* ==========================================================================
   * 39. @moni-labs/ui-elements WEB COMPONENTS PARITY & FACE VALIDATION
   * ========================================================================== */
  {
    id: 'elements-parity',
    title: 'Web Components (@moni-labs/ui-elements)',
    category: 'Layout, Formas & Tema',
    description: 'Los web components dentro de un formulario: envían su valor, se validan y vuelven a su inicio con reset.',
    knobs: [
      { type: 'range', key: 'sliderValue', label: 'Valor slider', min: 0, max: 100, defaultValue: 55 },
      { type: 'boolean', key: 'checked', label: 'Switch activo', defaultValue: true },
      { type: 'boolean', key: 'wavy', label: 'Progress wavy', defaultValue: true },
    ],
    renderInteractive(host, ctx) {
      const s = section('Interactive', '', 'elements-interactive');
      const sliderValue = Number(ctx.knobs.sliderValue ?? 55);
      const checked = Boolean(ctx.knobs.checked);
      const wavy = Boolean(ctx.knobs.wavy);
      const form = document.createElement('form');
      form.className = 'wb-col';
      form.innerHTML = `
        <div class="wb-row" style="gap:16px">
          <mn-switch name="int-accept" ${checked ? 'checked' : ''} aria-label="Activar opción" data-qa="el-int-switch"><span>&lt;mn-switch&gt;</span></mn-switch>
          <mn-progress aria-label="Progreso" variant="circular" wavy value="${sliderValue}" size="48px" data-qa="el-int-cw"></mn-progress>
        </div>
        <mn-slider name="int-level" min="0" max="100" value="${sliderValue}" size="m" aria-label="Nivel interactivo" data-qa="el-int-slider"></mn-slider>
        <mn-progress aria-label="Progreso" value="${sliderValue}" ${wavy ? 'wavy' : ''} data-qa="el-int-progress"></mn-progress>
        <mn-button-group variant="connected" data-qa="el-int-bg">
          <button type="button" class="mn-button" aria-pressed="true">Día</button>
          <button type="button" class="mn-button" aria-pressed="false">Mes</button>
        </mn-button-group>
      `;
      const bg = form.querySelector<HTMLElement>('.mn-button-group');
      if (bg) ctx.onCleanup(enhanceButtonGroup(bg));
      const slider = form.querySelector<HTMLElement>('mn-slider')!;
      const prog = form.querySelector<HTMLElement>('[data-qa="el-int-progress"]')!;
      const cw = form.querySelector<HTMLElement>('[data-qa="el-int-cw"]')!;
      const onInput = () => {
        const v = String((slider as HTMLElement & { value?: string | number }).value ?? sliderValue);
        prog.setAttribute('value', v);
        cw.setAttribute('value', v);
        ctx.log(`elements interactive: value=${v}`);
      };
      const onChange = (e: Event) => {
        ctx.log(`elements interactive change: ${(e.target as Element).tagName.toLowerCase()}`);
      };
      slider.addEventListener('input', onInput);
      form.addEventListener('change', onChange);
      ctx.onCleanup(() => {
        slider.removeEventListener('input', onInput);
        form.removeEventListener('change', onChange);
      });
      s.appendChild(form);
      host.appendChild(s);
    },
    renderMatrix(host, ctx) {
      const s = section('Form-Associated & Interactive Custom Elements', '', 'elements-parity');
      const form = document.createElement('form');
      form.className = 'wb-col';
      form.innerHTML = `
        <div class="wb-row" style="align-items:center;gap:16px">
          <mn-switch name="accept" required aria-label="Aceptar términos" data-qa="el-switch"></mn-switch>
          <span class="mn-body-medium">&lt;mn-switch required&gt;</span>
          <mn-shape shape="sunny" size="40px" spin></mn-shape>
          <mn-loading-indicator contained label="Cargando"></mn-loading-indicator>
          <mn-progress aria-label="Progreso" variant="circular" wavy value="65" size="48px"></mn-progress>
        </div>
        <mn-slider name="level" min="0" max="100" value="45" size="m" aria-label="Nivel" data-qa="el-slider"></mn-slider>
        <mn-slider name="range" mode="range" min="0" max="100" step="20" value-start="20" value-end="80" ticks aria-label="Rango"></mn-slider>
        <mn-progress aria-label="Progreso" value="68" wavy></mn-progress>
        <mn-button-group variant="connected">
          <button type="button" class="mn-button" aria-pressed="true">Día</button>
          <button type="button" class="mn-button" aria-pressed="false">Semana</button>
          <button type="button" class="mn-button" aria-pressed="false">Mes</button>
        </mn-button-group>
        <div class="wb-row">
          <button type="submit" class="mn-button" data-mn-variant="filled">Validar Form</button>
          <button type="reset" class="mn-button" data-mn-variant="outlined">Reset Form</button>
        </div>
      `;
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const sw = form.querySelector<HTMLElement & { checkValidity?: () => boolean }>('mn-switch');
        ctx.log(`elements form checkValidity=${sw?.checkValidity?.() ?? true}`);
      });
      form.addEventListener('reset', () => ctx.log('elements form reset'));
      s.appendChild(form);
      host.appendChild(s);
    },
  },
  ...WIDGET_STORIES,
];
