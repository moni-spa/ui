/** What the sections of the home page choose from. */
import type { PhotoMediaKey } from '../media.ts';

type Both = readonly [es: string, en: string];

export interface HomeColor {
  readonly seed: string;
  readonly name: Both;
  /** The photo that goes with it, and what the app calls it. */
  readonly photo: PhotoMediaKey;
  readonly place: Both;
}

export const COLORS: readonly HomeColor[] = [
  { seed: '#ff6b4a', name: ['Coral', 'Coral'], photo: 'coastalSunset', place: ['Cala al atardecer', 'Cove at sunset'] },
  { seed: '#0091a8', name: ['Mar', 'Sea'], photo: 'oceanWaves', place: ['Playa larga', 'Long beach'] },
  { seed: '#3f8f3a', name: ['Bosque', 'Forest'], photo: 'forestTrail', place: ['Sendero del norte', 'North trail'] },
  { seed: '#e0a100', name: ['Arena', 'Sand'], photo: 'desertDunes', place: ['Mar de dunas', 'Sea of dunes'] },
  { seed: '#6750a4', name: ['Malva', 'Mauve'], photo: 'mountainDawn', place: ['Cumbres al alba', 'Peaks at dawn'] },
  { seed: '#c2387f', name: ['Ciruela', 'Plum'], photo: 'concertStage', place: ['Noche de verano', 'Summer night'] },
];

export const ALL_SHAPES = [
  'circle', 'cookie-9', 'clover-4', 'pill', 'soft-burst', 'arch', 'gem',
  'flower', 'square', 'sunny', 'fan', 'puffy', 'cookie-4', 'heart',
  'slanted', 'clover-8', 'oval', 'cookie-12', 'pentagon', 'boom', 'semicircle',
  'very-sunny', 'bun', 'diamond', 'cookie-7', 'ghostish', 'cookie-6', 'arrow',
  'puffy-diamond', 'triangle', 'soft-boom', 'pixel-circle', 'clamshell', 'burst', 'pixel-triangle',
] as const;

/** Stylesheets to choose, besides the base. */
export const PARTS: ReadonlyArray<{ readonly id: string; readonly name: Both }> = [
  { id: 'css-button', name: ['Botones', 'Buttons'] },
  { id: 'css-field', name: ['Campos', 'Fields'] },
  { id: 'css-overlays', name: ['Diálogos y menús', 'Dialogs and menus'] },
  { id: 'css-controls', name: ['Interruptores y sliders', 'Switches and sliders'] },
  { id: 'css-containment', name: ['Tarjetas y listas', 'Cards and lists'] },
  { id: 'css-navigation', name: ['Navegación', 'Navigation'] },
  { id: 'css-pickers', name: ['Calendario', 'Calendar'] },
  { id: 'css-progress', name: ['Progreso', 'Progress'] },
  { id: 'css-fab', name: ['Botón flotante', 'Floating button'] },
  { id: 'css-carousel', name: ['Carrusel', 'Carousel'] },
];

/** The letters that the big figures and words are set in. Only those come, and not the whole typeface. */
const LETTERS = [...new Set('0123456789:.,° NocturnaNocturneCumbre al albaSummit at dawnExpresivaExpressive')].join('');

export const FLEX_FONT = `https://fonts.googleapis.com/css2?family=Google+Sans+Flex:wdth,wght,ROND@25..151,100..900,0..100&amp;text=${encodeURIComponent(LETTERS)}&amp;display=swap`;
