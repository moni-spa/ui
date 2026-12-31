/**
 * What the touch circle uses in each picture. It only goes for the thing the caption talks about:
 * a picture that explains a colour, a text or a position keeps still, so it is not here.
 *
 * A step is a CSS selector; the first one that can be reached is used. How:
 * - `x`: use it and leave it as it was (on and off, open and shut, there and back).
 * - `+x`: press it once. The scene fades back to its start when the round ends.
 * - `~x`: slide what moves inside it, or the screen of the scene when it is just `~`.
 * - `>`: play again a job that nobody has to press.
 * - `-x`: it goes away on its own.
 */
export type Play = string | readonly string[];
type Plays = Readonly<Record<number, Play> & { cover?: Play }>;

/** The same for several pictures. */
const same = (play: Play, ...ids: readonly number[]): Record<number, Play> => Object.fromEntries(ids.map((id) => [id, play]));

const OPENER = '[data-of-open]';
const RUN = '[data-of-run]';
const NAV = '.mn-nav-item';
const DAY = '.mn-date-picker-cell';
const WHEEL = '.mn-scroll-field';
const FIELD = '.mn-field-input';
const SLIDER = '.mn-slider';
const SPLIT = '.mn-split-button > :is([popovertarget], [data-of-open])';
const FAB_MENU = '[data-of-fabmenu] > .mn-fab';
/** Pressing the veil closes it, and its button brings it back. */
const VEIL_AND_BACK = ['+.of-veil', `+${OPENER}`];
const LAST_ACTION = '+.mn-dialog-actions > :last-child';
/** A button of a group: when only one can be chosen, the library turns `aria-pressed` into `aria-checked`. */
const OPTION = '.mn-button-group > :is([aria-pressed], [aria-checked])';
const OTHER_OPTION = '.mn-button-group > :is([aria-pressed="false"], [aria-checked="false"])';

export const PLAYS: Readonly<Record<string, Plays>> = {
  buttons: {
    cover: '.mn-button',
    ...same('.mn-button[aria-pressed]:not(.mn-icon-button)', 126, 127, 128),
  },
  'icon-buttons': {
    cover: '[aria-pressed]',
    ...same('.mn-icon-button[aria-pressed]', 296, 297, 302, 304),
  },
  'button-groups': {
    cover: '[aria-pressed]',
    106: '.mn-button-group > :nth-child(3)',
    ...same(OPTION, 95, 96, 97, 107, 316, 319, 320, 330, 331, 335),
  },
  'split-buttons': { cover: SPLIT, ...same(SPLIT, 351, 357, 358) },
  fabs: { cover: '.mn-fab', 258: FAB_MENU, 270: '~', 271: NAV },
  'extended-fabs': { cover: '.mn-fab', 202: '~', 203: '.mn-fab' },
  'fab-menu': { cover: FAB_MENU, ...same(FAB_MENU, 215, 216, 217, 218, 222, 223, 224, 232, 235), 237: '~.mn-fab-menu' },
  toolbars: {
    cover: '.mn-toolbar [aria-pressed]',
    1370: '.mn-toolbar [aria-pressed]',
    1366: OPENER,
    ...same('~', 1403, 1404),
  },
  badges: {
    cover: `${NAV}:not([aria-current]):has(.mn-badge)`,
    ...same(`${NAV}:not([aria-current]):has(.mn-badge)`, 55, 56, 59),
  },
  'progress-indicators': {
    ...same(RUN, 751, 755, 762, 764, 765, 804),
    ...same('>', 757, 758, 792),
    789: '[data-of-clock] button',
  },
  snackbar: {
    cover: '+.mn-snackbar-action',
    1200: `+${RUN}`,
    1215: '+.mn-snackbar-action',
    1216: '-.mn-snackbar',
    1231: OPENER,
  },
  tooltips: { cover: OPENER, ...same(OPENER, 1415, 1417, 1419, 1422, 1425, 1428, 1429, 1434, 1435) },
  cards: {
    ...same(OPENER, 380, 393, 407),
    388: '[data-of-rate] > :last-child',
    389: '.mn-chip',
    390: SLIDER,
    410: '.mn-swipe-reveal',
    ...same('~', 398, 414, 415, 416),
  },
  carousel: {
    cover: '.mn-carousel',
    ...same('.mn-carousel', 429, 430, 431, 432, 436, 437, 438, 439, 440, 441, 449),
    ...same(OPENER, 452, 454),
  },
  dialogs: {
    cover: ['+.mn-dialog input:not(:checked)', LAST_ACTION],
    ...same(LAST_ACTION, 630, 647),
    640: ['+.mn-dialog input', '+[data-of-needs]'],
    648: ['+.mn-dialog input:not(:checked)', LAST_ACTION],
    649: DAY,
    650: '.mn-dial-face',
    652: [`+${OPENER}`, LAST_ACTION],
  },
  sheets: {
    cover: '[data-of-grip]',
    ...same('[data-of-grip]', 1096, 1101, 1113, 1114, 1115, 1116),
    ...same('.of-sheet .mn-list-item', 1097, 1100, 1106),
    1105: '+.of-veil',
    1117: '~.of-sheet',
    ...same('.of-sheet [data-of-close]', 1124, 1128, 1129),
    1143: '~.of-sheet',
  },
  lists: {
    cover: '[data-of-swiped]',
    702: '[data-of-sort] > .mn-list-item',
    ...same('.mn-list-item input:not(:checked)', 693, 698, 711, 724, 725),
    727: '.mn-list-item [aria-pressed]',
    730: '[data-of-swiped]',
    731: '[role="option"][aria-selected="false"]',
  },
  'accordion-divider': {},
  'app-bars': {
    ...same('.mn-app-bar [data-mn-variant="filled"]', 8, 9),
    13: 'input',
    33: '.mn-app-bar [aria-pressed]',
    ...same('~', 5, 38, 42),
  },
  'navigation-bar': {
    cover: NAV,
    ...same(NAV, 862, 863, 868, 873, 874, 876, 952, 958, 969, 971, 972, 974),
    893: '~',
    ...same('[command="--toggle"]', 957, 959),
  },
  'navigation-drawer': {
    cover: VEIL_AND_BACK,
    916: '.mn-nav-drawer-item',
    ...same(VEIL_AND_BACK, 917, 921),
    939: OPENER,
  },
  tabs: { cover: '.mn-tab', ...same('.mn-tab', 1275, 1276, 1277, 1289, 1290, 1291, 1292), ...same('~.mn-tabs', 1285, 1298), 1300: '~' },
  checkbox: {
    cover: '.mn-checkbox input',
    ...same('.mn-checkbox input:not([data-of-parent])', 470, 471, 477, 1009),
    ...same('[data-of-parent]', 472, 479),
    ...same('.mn-radio input:not(:checked)', 1002, 1006, 1008, 1011, 1018),
    1007: ['.mn-radio input:not(:checked)', '.mn-checkbox input:not(:checked)'],
    1015: OPENER,
    ...same('[data-of-dark]:not(:checked)', 480, 1021),
  },
  switch: { cover: '.mn-switch input', ...same('.mn-switch input', 1247, 1248, 1258, 1259, 1261, 1263, 1264), 1249: OTHER_OPTION },
  chips: {
    cover: '.mn-chip[aria-pressed]',
    ...same('.mn-chip[aria-pressed]:not([data-of-open])', 492, 494, 495, 499, 500),
    ...same(OPENER, 498, 507),
    502: '.of-chip-add',
    514: '+.mn-chip:nth-child(2)',
    519: '~',
    529: '+[data-of-send]',
    530: '+[data-of-ask]',
  },
  menus: {
    cover: OPENER,
    ...same(OPENER, 818, 821, 835, 837, 839, 840, 845, 846),
    ...same('.mn-menu-item[data-of-open]', 822, 833),
    825: '[data-of-context]',
    843: FIELD,
  },
  sliders: {
    cover: SLIDER,
    ...same(SLIDER, 1151, 1153, 1157, 1158, 1159, 1160, 1161, 1162, 1163, 1166, 1169, 1170, 1171, 1172, 1174, 1175, 1176, 1180, 1181),
    1173: ['+[data-of-step="+"]', '+[data-of-step="-"]'],
  },
  'date-time-pickers': {
    cover: DAY,
    ...same(DAY, 545, 547, 564, 571, 573),
    ...same(['+[data-of-turn]', '+[data-of-turn]'], 548),
    ...same(FIELD, 549, 567, 568),
    ...same('.mn-date-picker-option[aria-selected="true"] + .mn-date-picker-option', 560, 561),
    ...same(WHEEL, 592, 593, 598, 1027, 1030, 1031, 1033, 1040, 1041, 1042, 1043),
    ...same('.mn-time-picker-period > button', 594, 595),
    ...same('.mn-dial-face', 596, 599),
    597: ['+.mn-time-picker-actions > .mn-icon-button', '+.mn-time-picker-actions > .mn-icon-button'],
    600: '.of-slots > [aria-pressed]',
    601: OPENER,
    613: ['+[data-of-key="0"]', '+[data-of-key="8"]'],
    1032: '.mn-button[aria-pressed="false"]',
  },
  'text-fields': { cover: FIELD, ...same(FIELD, 1314, 1315, 1316, 1320, 1321, 1329, 1330, 1332, 1334), 1322: '~textarea' },
  search: {
    cover: 'input',
    ...same('.mn-search-bar > input', 1055, 1056, 1057, 1059, 1060, 1061, 1063, 1066, 1075, 1083),
    ...same(OPENER, 1058, 1065),
  },
};

const PICTURE = 'data-figure';
/** Steps of the scene drawn in `stage`; none if it keeps still. */
export function playOf(slug: string, stage: Element): readonly string[] {
  const id = stage.closest(`[${PICTURE}]`)?.getAttribute(PICTURE);
  const play = PLAYS[slug]?.[id === null || id === undefined ? 'cover' : Number(id)];
  return play === undefined ? [] : typeof play === 'string' ? [play] : play;
}
/** Whether any picture of the guide moves. */
export const guidePlays = (slug: string): boolean => Object.keys(PLAYS[slug] ?? {}).some((key) => key !== 'cover');
