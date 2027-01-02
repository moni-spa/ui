/**
 * The phones of the cover: seven apps, each one with its own palette, drawn with the real components and ready to
 * press, slide, toggle and type in.
 */
import { generateThemeTokens, type ThemeVariant } from '../../../../packages/theme/src/index.ts';
import { appBar, bar, btn, face, G, group, grow, ib, icon, mute, pic, ring, row, seg, slider, tr, tx, type Html } from '../official/kit.ts';
import { mediaImg, type PhotoMediaKey } from '../media.ts';

interface Look {
  seed: string;
  scheme: 'light' | 'dark';
  variant?: ThemeVariant;
  /** Colors of a brand that go their own way. */
  own?: string;
}

/** Each app keeps its palette, whatever the one of the page is. */
const palette = ({ seed, scheme, variant = 'tonal-spot', own = '' }: Look): string =>
  Object.entries(generateThemeTokens({ seed, variant })[scheme])
    .map(([role, color]) => `--mn-color-${role}:${color}`)
    .join(';') + (own ? `;${own}` : '');

const SIGNAL = '<svg viewBox="0 0 46 16" width="40" height="14" fill="currentColor" aria-hidden="true"><path d="M0 5.2a11.5 11.5 0 0 1 15 0L7.5 14Z"/><path d="M17 14V13L28 2v12Z"/><path d="M35 3h2V1.5h3V3h2v11h-7Z"/></svg>';

const phone = (name: string, look: Look, body: Html): Html => `
  <div class="home-phone home-phone--${name}" data-mn-scheme="${look.scheme}" style="${palette(look)}">
    <div class="home-phone-status" aria-hidden="true"><span>9:30</span><i></i>${SIGNAL}</div>
    <div class="home-phone-body">${body}</div>
    <span class="home-phone-bar" aria-hidden="true"></span>
  </div>`;

/** A photo cut with one of the 35 shapes. */
export const shaped = (shape: string, photo: PhotoMediaKey, size: string, cls = ''): Html =>
  `<span class="mn-shape${cls ? ` ${cls}` : ''}" data-mn-shape="${shape}" style="--mn-shape-size: ${size}">${mediaImg(photo, '', { eager: true })}</span>`;

const pair = ([es, en]: readonly [string, string]): string => tr(es, en);

const TRACKS = [
  { title: ['Nocturna', 'Nocturne'], artist: 'Clara Vidal', value: 38, now: '1:24', end: '3:42' },
  { title: ['Solsticio', 'Solstice'], artist: 'Marc Soler', value: 64, now: '2:18', end: '3:36' },
  { title: ['Marea', 'Tide'], artist: 'Nora Vega', value: 22, now: '0:52', end: '3:58' },
] as const;

const music = (): Html => {
  const first = TRACKS[0];
  return phone(
    'music',
    { seed: '#4b3df5', scheme: 'dark', own: '--mn-color-primary:#e4ff6b;--mn-color-on-primary:#232900;--mn-color-secondary-container:#6a5dff;--mn-color-on-secondary-container:#fff;--mn-color-surface:#4a3cf0;--mn-color-on-surface:#fff;--mn-color-on-surface-variant:#d9d5ff' },
    `${shaped('flower', 'vinylTurntable', '224px', 'mn-shape-spin')}
    <strong class="home-flex" data-home-track-title>${tr(...first.title)}</strong>
    <span class="mn-title-medium" style="color: var(--mn-color-on-surface-variant)" data-home-track-artist>${first.artist}</span>
    <div class="home-music-wave">${bar(first.value / 100, tr('Canción', 'Song'), { wavy: true, thick: true })}</div>
    <div class="home-music-time"><span data-home-track-now>${first.now}</span><span data-home-track-end>${first.end}</span></div>
    ${group([ib(tr('Anterior', 'Previous'), G.skipPrevious, { v: 'tonal', s: 'm', w: 'narrow', a: 'data-home-track="-1"' }), btn(tr('Pausa', 'Pause'), { s: 'm', i: G.pause, alt: tr('Reproducir', 'Play'), altIcon: G.play, on: false, a: 'data-home-play', style: 'flex: 1; --_px: 12px' }), ib(tr('Siguiente', 'Next'), G.skipNext, { v: 'tonal', s: 'm', w: 'narrow', a: 'data-home-track="1"' })], tr('Reproducción', 'Playback'), { s: 'm' })}`,
  );
};

const clock = (time: string, label: string, on: boolean): Html =>
  `<div class="home-alarm"${on ? ' data-on' : ''} data-home-alarm><span class="home-flex" data-home-alarm-time>${time}</span><span class="home-alarm-foot"><span>${label}</span><label class="mn-switch"><input type="checkbox" role="switch"${on ? ' checked' : ''} aria-label="${label}"></label></span></div>`;

const alarms = (): Html =>
  phone(
    'alarms',
    { seed: '#7a5af8', scheme: 'dark' },
    `<strong class="home-phone-title">${tr('Alarmas', 'Alarms')}</strong>
    <div class="home-alarms">
      ${clock('06:45', tr('Correr', 'Run'), true)}
      ${clock('08:10', tr('Tren', 'Train'), false)}
      ${clock('14:30', tr('Siesta', 'Nap'), false)}
      ${clock('22:00', tr('Leer', 'Read'), true)}
    </div>
    <div class="home-phone-end">${ib(tr('Nueva alarma', 'New alarm'), G.add, { v: 'filled', s: 'l', w: 'wide', a: 'data-home-alarm-add' })}</div>`,
  );

const said = (who: 'me' | 'them', text: string): Html =>
  `<button type="button" class="home-said" data-who="${who}" data-home-said aria-pressed="false">${text}</button>`;

const QUICK_REPLIES = [
  ['¡Llevo linternas!', 'Bringing flashlights!'],
  ['¿Quedamos en la plaza?', 'Meet at the square?'],
  ['¡Qué ganas!', 'Cannot wait!'],
] as const;

const chat = (): Html =>
  phone(
    'chat',
    { seed: '#007ea7', scheme: 'dark', variant: 'vibrant' },
    `<div class="home-chat-head">
      <span class="home-chat-faces">${shaped('cookie-9', 'portraitStudio1', '60px')}${shaped('clover-4', 'pineLake', '44px')}${shaped('circle', 'portraitStudio2', '52px')}</span>
      ${tx('title-medium', tr('Fin de semana en el lago', 'Weekend at the lake'))}
    </div>
    <div class="home-chat" data-home-chat-list>
      ${said('them', tr('¿Quién lleva la tienda?', 'Who brings the tent?'))}
      ${said('me', tr('Yo. Y el café', 'Me. And the coffee'))}
      ${pic('alpineCamp', { w: 176, h: 116, r: '20px 20px 20px 6px' })}
      ${said('them', tr('Este sitio, el año pasado', 'This spot, last year'))}
      ${said('me', tr('Salimos a las ocho', 'We leave at eight'))}
    </div>
    <form class="home-chat-box" data-home-chat-form>
      <button type="button" class="home-chat-btn" data-home-chat-quick aria-label="${tr('Respuesta rápida', 'Quick reply')}">${icon(G.add, 22)}</button>
      <input type="text" class="home-chat-input" placeholder="${tr('Mensaje', 'Message')}" aria-label="${tr('Mensaje', 'Message')}" autocomplete="off">
      <button type="submit" class="home-chat-btn" data-home-chat-send aria-label="${tr('Enviar mensaje', 'Send message')}">${icon(G.mic, 22)}</button>
    </form>`,
  );

const trip = (): Html =>
  phone(
    'trip',
    { seed: '#9a4d86', scheme: 'light' },
    `${pic('mountainDawn', { h: 232, r: 28 })}
    <strong class="home-flex">${tr('Cumbre al alba', 'Summit at dawn')}</strong>
    <div class="home-trip-facts">
      <span>${mute('label-medium', tr('Dónde', 'Where'))}${tx('title-small', 'Sierra Nevada')}</span>
      <span>${mute('label-medium', tr('Cuándo', 'When'))}${tx('title-small', tr('Sáb, 5:40', 'Sat, 5:40'))}</span>
    </div>
    ${row([face(1, 36), face(2, 36), face('L', 36, 'primary'), grow, `<span class="mn-body-medium text-muted" data-home-trip-count>${tr('12 se apuntan', '12 are going')}</span>`], 6)}
    ${seg(tr('¿Vas?', 'Going?'), [[tr('Voy', 'Going'), G.check], tr('Quizás', 'Maybe'), 'No'], 0, { s: 's', w: '100%' }).replace('role="group"', 'role="group" data-home-trip-rsvp')}`,
  );

const PERIODS = [
  { title: ['Hoy', 'Today'], ring: 74, steps: ['7.420', '7,420'], dist: ['5,1', '5.1'], distUnit: 'km', bpm: '68', time: ['54', '54'], timeUnit: 'min' },
  { title: ['Semana', 'Week'], ring: 88, steps: ['52.840', '52,840'], dist: ['36,4', '36.4'], distUnit: 'km', bpm: '66', time: ['6,2', '6.2'], timeUnit: 'h' },
  { title: ['Mes', 'Month'], ring: 63, steps: ['214k', '214k'], dist: ['148', '148'], distUnit: 'km', bpm: '65', time: ['25', '25'], timeUnit: 'h' },
] as const;

const steps = (): Html => {
  const first = PERIODS[0];
  return phone(
    'steps',
    { seed: '#ff7a3d', scheme: 'light', variant: 'vibrant' },
    `<strong class="home-phone-title" data-home-steps-title>${tr(...first.title)}</strong>
    <div class="home-steps-ring">${ring(first.ring / 100, tr('Pasos', 'Steps'), 212)}<span><strong class="home-flex" data-home-steps-count>${tr(...first.steps)}</strong>${mute('label-large', tr('pasos', 'steps'))}</span></div>
    <div class="home-steps-facts">
      <span>${icon(G.place, 22)}<span class="mn-title-large" data-home-steps-dist>${tr(...first.dist)}</span>${tx('label-medium', first.distUnit)}</span>
      <span>${icon(G.favorite, 22)}<span class="mn-title-large" data-home-steps-bpm>${first.bpm}</span>${tx('label-medium', tr('ppm', 'bpm'))}</span>
      <span>${icon(G.timer, 22)}<span class="mn-title-large" data-home-steps-time>${tr(...first.time)}</span><span class="mn-label-medium" data-home-steps-unit>${first.timeUnit}</span></span>
    </div>
    ${seg(tr('Periodo', 'Period'), [tr('Día', 'Day'), tr('Semana', 'Week'), tr('Mes', 'Month')], 0, { w: '100%' }).replace('role="group"', 'role="group" data-home-steps-period')}`,
  );
};

const HOURS = [
  { hour: '15', heat: 24, size: 0.9, shape: 'very-sunny', note: ['Sol toda la tarde', 'Sunny all afternoon'] },
  { hour: '16', heat: 25, size: 1, shape: 'sunny', note: ['Máxima del día', 'Daily high'] },
  { hour: '17', heat: 23, size: 0.78, shape: 'soft-burst', note: ['Brisa suave', 'Light breeze'] },
  { hour: '18', heat: 21, size: 0.6, shape: 'clover-8', note: ['Atardecer claro', 'Clear sunset'] },
  { hour: '19', heat: 19, size: 0.42, shape: 'flower', note: ['Noche despejada', 'Clear evening'] },
] as const;

const weather = (): Html => {
  const first = HOURS[0];
  return phone(
    'weather',
    { seed: '#ffb300', scheme: 'light', variant: 'vibrant' },
    `<button type="button" class="mn-shape home-weather-sun" data-mn-shape="${first.shape}" data-home-sun aria-label="${tr('Cambiar hora', 'Next hour')}"></button>
    ${tx('title-medium', 'Valencia')}
    <strong class="home-flex" data-home-weather-temp>${first.heat}°</strong>
    <span class="mn-title-large" data-home-weather-note>${tr(...first.note)}</span>
    <div class="home-weather-hours" role="group" aria-label="${tr('Por horas', 'Hourly')}">${HOURS.map(
      ({ hour, heat, size }, i) =>
        `<button type="button" class="home-weather-hour" data-home-hour="${i}" aria-pressed="${i === 0}"><b>${heat}°</b><i style="block-size: ${Math.round(size * 92)}px"></i><small>${hour}h</small></button>`,
    ).join('')}</div>`,
  );
};

const LIGHT_SCENES = [
  { id: 'movie', label: ['Cine', 'Movie'], level: 25, ceiling: false, reading: true },
  { id: 'dinner', label: ['Cena', 'Dinner'], level: 68, ceiling: true, reading: false },
  { id: 'night', label: ['Noche', 'Night'], level: 15, ceiling: true, reading: true },
] as const;

const lights = (): Html =>
  phone(
    'lights',
    { seed: '#2f9e6e', scheme: 'dark', variant: 'vibrant' },
    `${appBar(tr('Salón', 'Living room'), { lead: null, end: [ib(tr('Alternar luces', 'Toggle lights'), G.settings, { a: 'data-home-lights-all' })], style: 'padding-inline: 4px; background: none' })}
    ${pic('botanicalStudio', { h: 168, r: '28px 28px 8px 8px' })}
    <div class="home-lights">
      <button type="button" class="home-light" data-home-light="ceiling" data-on aria-pressed="true">${icon(G.sun, 24)}${tx('title-small', tr('Techo', 'Ceiling'))}<span class="mn-body-small" data-home-light-state>68 %</span></button>
      <button type="button" class="home-light" data-home-light="reading" aria-pressed="false">${icon(G.bed, 24)}${tx('title-small', tr('Lectura', 'Reading'))}<span class="mn-body-small" data-home-light-state>${tr('Apagada', 'Off')}</span></button>
    </div>
    ${slider(tr('Brillo', 'Brightness'), 68, { s: 'l', a: 'data-home-brightness' })}
    ${row(
      LIGHT_SCENES.map(
        (scene) =>
          `<button type="button" class="mn-chip" data-home-scene="${scene.id}" aria-pressed="${scene.id === 'dinner'}">${icon(G.check, 18).replace('<svg', '<svg data-mn-when="on"')}<span>${pair(scene.label)}</span></button>`,
      ),
      8,
    )}`,
  );

/** Three columns that go up and down on their own. */
export const coverScreens = (): Html =>
  [
    [trip, chat],
    [steps, music, lights],
    [alarms, weather],
  ]
    .map((column) => `<div class="home-drift">${column.map((screen) => screen()).join('')}</div>`)
    .join('');

/** Wires every interactive control inside the seven cover phones. */
export function mountCoverScreens(root: HTMLElement): () => void {
  const disposers: Array<() => void> = [];
  const on = <K extends keyof HTMLElementEventMap>(
    el: EventTarget | null,
    type: K,
    handler: (event: HTMLElementEventMap[K]) => void,
  ) => {
    if (!el) return;
    el.addEventListener(type, handler as EventListener);
    disposers.push(() => el.removeEventListener(type, handler as EventListener));
  };

  /* ---- music ---- */
  const musicPhone = root.querySelector<HTMLElement>('.home-phone--music');
  if (musicPhone) {
    let trackIndex = 0;
    const titleEl = musicPhone.querySelector<HTMLElement>('[data-home-track-title]')!;
    const artistEl = musicPhone.querySelector<HTMLElement>('[data-home-track-artist]')!;
    const nowEl = musicPhone.querySelector<HTMLElement>('[data-home-track-now]')!;
    const endEl = musicPhone.querySelector<HTMLElement>('[data-home-track-end]')!;
    const progressEl = musicPhone.querySelector<HTMLElement>('mn-progress')!;
    const playBtn = musicPhone.querySelector<HTMLButtonElement>('[data-home-play]')!;

    const syncPaused = () => {
      const paused = playBtn.getAttribute('aria-pressed') === 'true';
      musicPhone.toggleAttribute('data-music-paused', paused);
    };
    const showTrack = (index: number) => {
      trackIndex = (index + TRACKS.length) % TRACKS.length;
      const track = TRACKS[trackIndex]!;
      titleEl.textContent = pair(track.title);
      artistEl.textContent = track.artist;
      nowEl.textContent = track.now;
      endEl.textContent = track.end;
      progressEl.setAttribute('value', String(track.value));
      playBtn.setAttribute('aria-pressed', 'false');
      syncPaused();
    };
    on(playBtn, 'click', () => queueMicrotask(syncPaused));
    for (const stepBtn of musicPhone.querySelectorAll<HTMLButtonElement>('[data-home-track]')) {
      on(stepBtn, 'click', () => showTrack(trackIndex + Number(stepBtn.dataset.homeTrack)));
    }
  }

  /* ---- alarms ---- */
  const alarmsPhone = root.querySelector<HTMLElement>('.home-phone--alarms');
  if (alarmsPhone) {
    const cards = [...alarmsPhone.querySelectorAll<HTMLElement>('[data-home-alarm]')];
    const extraTimes = ['22:00', '22:30', '23:00', '21:30'] as const;
    let timeCycle = 0;

    for (const card of cards) {
      const input = card.querySelector<HTMLInputElement>('input[type="checkbox"]')!;
      on(input, 'change', () => card.toggleAttribute('data-on', input.checked));
      on(card, 'click', (event) => {
        if ((event.target as Element).closest('.mn-switch')) return;
        input.checked = !input.checked;
        input.dispatchEvent(new Event('change', { bubbles: true }));
      });
    }
    const addBtn = alarmsPhone.querySelector<HTMLButtonElement>('[data-home-alarm-add]');
    on(addBtn, 'click', () => {
      const offCard = cards.find((card) => !card.querySelector<HTMLInputElement>('input')?.checked);
      if (offCard) {
        const input = offCard.querySelector<HTMLInputElement>('input')!;
        input.checked = true;
        input.dispatchEvent(new Event('change', { bubbles: true }));
        return;
      }
      timeCycle = (timeCycle + 1) % extraTimes.length;
      const lastTime = cards.at(-1)?.querySelector<HTMLElement>('[data-home-alarm-time]');
      if (lastTime) lastTime.textContent = extraTimes[timeCycle]!;
    });
  }

  /* ---- chat ---- */
  const chatPhone = root.querySelector<HTMLElement>('.home-phone--chat');
  if (chatPhone) {
    const listEl = chatPhone.querySelector<HTMLElement>('[data-home-chat-list]')!;
    const formEl = chatPhone.querySelector<HTMLFormElement>('[data-home-chat-form]')!;
    const inputEl = formEl.querySelector<HTMLInputElement>('input')!;
    const quickBtn = formEl.querySelector<HTMLButtonElement>('[data-home-chat-quick]')!;
    const sendBtn = formEl.querySelector<HTMLButtonElement>('[data-home-chat-send]')!;
    let replyIndex = 0;

    const syncSendIcon = () => {
      sendBtn.innerHTML = icon(inputEl.value.trim() ? G.send : G.mic, 22);
    };
    const appendMessage = (text: string) => {
      const bubble = document.createElement('button');
      bubble.type = 'button';
      bubble.className = 'home-said';
      bubble.dataset.who = 'me';
      bubble.dataset.homeSaid = '';
      bubble.setAttribute('aria-pressed', 'false');
      bubble.textContent = text;
      listEl.appendChild(bubble);
      listEl.scrollTop = listEl.scrollHeight;
    };
    on(listEl, 'click', (event) => {
      const bubble = (event.target as Element).closest<HTMLButtonElement>('[data-home-said]');
      if (!bubble) return;
      bubble.setAttribute('aria-pressed', String(bubble.getAttribute('aria-pressed') !== 'true'));
    });
    on(inputEl, 'input', syncSendIcon);
    on(quickBtn, 'click', () => {
      const next = QUICK_REPLIES[replyIndex % QUICK_REPLIES.length]!;
      replyIndex += 1;
      appendMessage(pair(next));
    });
    on(formEl, 'submit', (event) => {
      event.preventDefault();
      const text = inputEl.value.trim();
      if (text) {
        appendMessage(text);
        inputEl.value = '';
        syncSendIcon();
      } else {
        const next = QUICK_REPLIES[replyIndex % QUICK_REPLIES.length]!;
        replyIndex += 1;
        appendMessage(pair(next));
      }
    });
  }

  /* ---- trip ---- */
  const tripPhone = root.querySelector<HTMLElement>('.home-phone--trip');
  if (tripPhone) {
    const countEl = tripPhone.querySelector<HTMLElement>('[data-home-trip-count]')!;
    const buttons = [...tripPhone.querySelectorAll<HTMLButtonElement>('[data-home-trip-rsvp] > button')];
    buttons.forEach((button, index) => {
      on(button, 'click', () => {
        countEl.textContent = index === 0 ? tr('12 se apuntan', '12 are going') : tr('11 se apuntan', '11 are going');
      });
    });
  }

  /* ---- steps ---- */
  const stepsPhone = root.querySelector<HTMLElement>('.home-phone--steps');
  if (stepsPhone) {
    const titleEl = stepsPhone.querySelector<HTMLElement>('[data-home-steps-title]')!;
    const countEl = stepsPhone.querySelector<HTMLElement>('[data-home-steps-count]')!;
    const distEl = stepsPhone.querySelector<HTMLElement>('[data-home-steps-dist]')!;
    const bpmEl = stepsPhone.querySelector<HTMLElement>('[data-home-steps-bpm]')!;
    const timeEl = stepsPhone.querySelector<HTMLElement>('[data-home-steps-time]')!;
    const unitEl = stepsPhone.querySelector<HTMLElement>('[data-home-steps-unit]')!;
    const ringEl = stepsPhone.querySelector<HTMLElement>('mn-progress')!;
    const buttons = [...stepsPhone.querySelectorAll<HTMLButtonElement>('[data-home-steps-period] > button')];

    buttons.forEach((button, index) => {
      on(button, 'click', () => {
        const period = PERIODS[index]!;
        titleEl.textContent = pair(period.title);
        countEl.textContent = pair(period.steps);
        distEl.textContent = pair(period.dist);
        bpmEl.textContent = period.bpm;
        timeEl.textContent = pair(period.time);
        unitEl.textContent = period.timeUnit;
        ringEl.setAttribute('value', String(period.ring));
      });
    });
  }

  /* ---- weather ---- */
  const weatherPhone = root.querySelector<HTMLElement>('.home-phone--weather');
  if (weatherPhone) {
    const sunEl = weatherPhone.querySelector<HTMLButtonElement>('[data-home-sun]')!;
    const tempEl = weatherPhone.querySelector<HTMLElement>('[data-home-weather-temp]')!;
    const noteEl = weatherPhone.querySelector<HTMLElement>('[data-home-weather-note]')!;
    const hourButtons = [...weatherPhone.querySelectorAll<HTMLButtonElement>('[data-home-hour]')];
    let activeHour = 0;

    const pickHour = (index: number) => {
      activeHour = (index + HOURS.length) % HOURS.length;
      const entry = HOURS[activeHour]!;
      sunEl.dataset.mnShape = entry.shape;
      tempEl.textContent = `${entry.heat}°`;
      noteEl.textContent = pair(entry.note);
      hourButtons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === activeHour)));
    };
    hourButtons.forEach((button, i) => on(button, 'click', () => pickHour(i)));
    on(sunEl, 'click', () => pickHour(activeHour + 1));
  }

  /* ---- lights ---- */
  const lightsPhone = root.querySelector<HTMLElement>('.home-phone--lights');
  if (lightsPhone) {
    const sliderEl = lightsPhone.querySelector<HTMLElement & { value?: string }>('[data-home-brightness]')!;
    const lightButtons = [...lightsPhone.querySelectorAll<HTMLButtonElement>('[data-home-light]')];
    const sceneButtons = [...lightsPhone.querySelectorAll<HTMLButtonElement>('[data-home-scene]')];
    const allBtn = lightsPhone.querySelector<HTMLButtonElement>('[data-home-lights-all]');
    let level = 68;

    const syncLights = () => {
      let anyOn = false;
      for (const button of lightButtons) {
        const isOn = button.hasAttribute('data-on') && level > 0;
        if (isOn) anyOn = true;
        button.setAttribute('aria-pressed', String(isOn));
        const stateEl = button.querySelector<HTMLElement>('[data-home-light-state]');
        if (stateEl) stateEl.textContent = isOn ? `${level} %` : tr('Apagada', 'Off');
      }
      lightsPhone.style.setProperty('--home-light-level', anyOn ? String(level / 100) : '0');
    };

    const setLevel = (next: number) => {
      level = Math.max(0, Math.min(100, Math.round(next)));
      sliderEl.setAttribute('value', String(level));
      if ('value' in sliderEl) sliderEl.value = String(level);
      if (level > 0 && lightButtons.every((button) => !button.hasAttribute('data-on'))) {
        lightButtons[0]?.setAttribute('data-on', '');
      }
      syncLights();
    };

    for (const button of lightButtons) {
      on(button, 'click', () => {
        button.toggleAttribute('data-on');
        if (button.hasAttribute('data-on') && level === 0) {
          level = 50;
          sliderEl.setAttribute('value', '50');
          if ('value' in sliderEl) sliderEl.value = '50';
        }
        syncLights();
      });
    }

    const onSlide = (event: Event) => {
      const detail = (event as CustomEvent<{ value?: number } | null>).detail;
      const next = detail?.value ?? Number((sliderEl as { value?: string }).value);
      if (!Number.isNaN(next)) setLevel(next);
    };
    on(sliderEl, 'input', onSlide);
    on(sliderEl, 'change', onSlide);

    for (const button of sceneButtons) {
      on(button, 'click', () => {
        const scene = LIGHT_SCENES.find((entry) => entry.id === button.dataset.homeScene);
        if (!scene) return;
        for (const other of sceneButtons) other.setAttribute('aria-pressed', String(other === button));
        lightButtons[0]?.toggleAttribute('data-on', scene.ceiling);
        lightButtons[1]?.toggleAttribute('data-on', scene.reading);
        setLevel(scene.level);
      });
    }

    on(allBtn, 'click', () => {
      const anyOn = lightButtons.some((button) => button.hasAttribute('data-on'));
      for (const button of lightButtons) button.toggleAttribute('data-on', !anyOn);
      if (!anyOn && level === 0) setLevel(68);
      else syncLights();
    });
    syncLights();
  }

  return () => {
    for (const dispose of disposers) dispose();
  };
}
