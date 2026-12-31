import type { Html } from './kit.ts';

export interface OfficialFigure {
  /** Number of the picture in the capture of m3.material.io this scene recreates. */
  readonly id: number;
  readonly kind?: 'do' | 'dont' | 'caution';
  readonly es: string;
  readonly en: string;
  readonly scene: () => Html;
  /** Stage height in px. */
  readonly h?: number;
  /** Takes the whole row. */
  readonly wide?: boolean;
  /** The picture is dark whatever the theme. */
  readonly dark?: boolean;
  readonly rtl?: boolean;
  /** `plain`: near-white; `dots`: near-white with a dot grid; `deep`: stronger lilac. */
  readonly bg?: 'plain' | 'dots' | 'deep';
}

export interface OfficialSection {
  readonly es: string;
  readonly en: string;
  readonly figures: readonly OfficialFigure[];
}

export interface OfficialGuide {
  /** Component page the guide belongs to. */
  readonly slug: string;
  /** Live version of the picture that opens the official page. */
  readonly cover?: () => Html;
  readonly sections: readonly OfficialSection[];
}

type Options = Pick<OfficialFigure, 'h' | 'wide' | 'dark' | 'rtl' | 'bg'>;
const figure =
  (kind?: OfficialFigure['kind']) =>
  (id: number, es: string, en: string, scene: () => Html, options: Options = {}): OfficialFigure => ({ id, es, en, scene, ...(kind ? { kind } : { wide: true }), ...options });

/** Plain picture (full width unless told otherwise). */
export const fig = figure();
export const yes = figure('do');
export const no = figure('dont');
export const care = figure('caution');
export const part = (es: string, en: string, ...figures: readonly OfficialFigure[]): OfficialSection => ({ es, en, figures });
