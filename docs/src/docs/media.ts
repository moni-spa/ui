/**
 * The photos and drawings of the docs, all generated for them: none comes from another site.
 * Stored in `docs/media/*.webp` (outside `docs/assets/` so `bun run build` preserves them).
 */
/** A page with its own URL (`componentes/buttons/`) says where the root of the docs is. */
const ROOT = (typeof document === 'undefined' ? '' : document.documentElement?.dataset.docRoot) || './';

const inMedia = <Key extends string>(files: Record<Key, string>): Readonly<Record<Key, string>> => {
  const at = { ...files };
  for (const key of Object.keys(at) as Key[]) at[key] = `${ROOT}media/${at[key]}`;
  return at;
};

export const PHOTO_MEDIA = inMedia({
  concertStage: 'concert-stage.webp',
  alpineCamp: 'alpine-camp.webp',
  matchaCeremonial: 'matcha-ceremonial.webp',
  ceramicMug: 'ceramic-mug.webp',
  coastalSunset: 'coastal-sunset.webp',
  botanicalStudio: 'botanical-studio.webp',
  mountainDawn: 'mountain-dawn.webp',
  desertDunes: 'desert-dunes.webp',
  pineLake: 'pine-lake.webp',
  artisanBread: 'artisan-bread.webp',
  modernPavilion: 'modern-pavilion.webp',
  vinylTurntable: 'vinyl-turntable.webp',
  ceramicVases: 'ceramic-vases.webp',
  forestTrail: 'forest-trail.webp',
  oceanWaves: 'ocean-waves.webp',
  portraitStudio1: 'portrait-studio-1.webp',
  portraitStudio2: 'portrait-studio-2.webp',
  coffeePour: 'coffee-pour.webp',
});

export const HERO_ART = inMedia({
  artComponents: 'art-components.webp',
  artStyles: 'art-styles.webp',
  artTypography: 'art-typography.webp',
  artShapes: 'art-shapes.webp',
  artMotion: 'art-motion.webp',
  artDevelop: 'art-develop.webp',
  backdropActions: 'backdrop-actions.webp',
  backdropContainment: 'backdrop-containment.webp',
});

export const MEDIA = { ...PHOTO_MEDIA, ...HERO_ART } as const;

export type PhotoMediaKey = keyof typeof PHOTO_MEDIA;
export type HeroArtKey = keyof typeof HERO_ART;
export type MediaKey = keyof typeof MEDIA;

export function mediaImg(
  key: MediaKey,
  alt = '',
  opts: { className?: string; style?: string; eager?: boolean } = {},
): string {
  const cls = opts.className ? `doc-photo-img ${opts.className}` : 'doc-photo-img';
  const styleAttr = opts.style ? ` style="${opts.style}"` : '';
  const loading = opts.eager ? 'eager' : 'lazy';
  const aria = alt === '' ? ' aria-hidden="true"' : '';
  return `<img class="${cls}" src="${MEDIA[key]}" alt="${alt}" loading="${loading}" decoding="async"${aria}${styleAttr}>`;
}

export type HeroBackdropVariant = 'editorial' | 'framed' | 'compact';

export interface HeroBackdropOptions {
  /** 'editorial' = crisp full-bleed split hero art; 'framed' = sculptural backdrop behind floating UI cards; 'compact' = calm wash behind sub-tab pill. */
  variant?: HeroBackdropVariant;
  /** Optional tone/section key preserved on data-art-tone. */
  tone?: string;
  /** Optional CSS object-position focal point (default: center). */
  position?: string;
  /** Optional extra CSS class names on the wrapper. */
  className?: string;
  /** Whether to load the hero image eagerly (default: true). */
  eager?: boolean;
}

export function heroBackdrop(key: HeroArtKey, opts: HeroBackdropOptions = {}): string {
  const variant = opts.variant ?? 'framed';
  const classes = ['doc-hero-photo-bg', `doc-hero-photo-bg--${variant}`, opts.className ?? '']
    .filter(Boolean)
    .join(' ');
  const toneAttr = opts.tone ? ` data-art-tone="${opts.tone}"` : '';
  const styleAttr = opts.position ? ` style="object-position: ${opts.position}"` : '';
  const loading = opts.eager === false ? 'lazy' : 'eager';
  return `<div class="${classes}"${toneAttr} aria-hidden="true"><img class="doc-hero-photo-img" src="${HERO_ART[key]}" alt="" loading="${loading}" decoding="async"${styleAttr}></div>`;
}
