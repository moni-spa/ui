import { describe, expect, test } from 'bun:test';
import { boardLines, planBoard } from '../docs/src/docs/board.ts';
import { captionSpecimens, marked } from '../docs/src/docs/scene.ts';
import { backdropOf } from '../docs/src/docs/templates.ts';

describe('showcase boards', () => {
  test('shares specimens among full lines, the longest first', () => {
    expect(boardLines(7, 2)).toEqual([4, 3]);
    expect(boardLines(5, 2)).toEqual([3, 2]);
    expect(boardLines(6, 3)).toEqual([2, 2, 2]);
  });

  test('uses the fewest lines where everything fits', () => {
    const seven = Array<number>(7).fill(120);
    expect(planBoard(seven, 1000, 4).lines).toEqual([7]);
    expect(planBoard(seven, 660, 4).lines).toEqual([4, 3]);
    expect(planBoard(seven, 130, 4).lines).toEqual([1, 1, 1, 1, 1, 1, 1]);
  });

  test('one wide specimen may take more room on a single line', () => {
    expect(planBoard([400, 100, 100], 660, 4)).toEqual({ lines: [3], even: false });
  });

  test('keeps the most per line and the lines asked for while they fit', () => {
    expect(planBoard([90, 90, 90, 90], 660, 4, { cols: 2 }).lines).toEqual([2, 2]);
    expect(planBoard([90, 90, 90], 660, 4, { rows: [1, 2] }).lines).toEqual([1, 2]);
    expect(planBoard([300, 300, 300], 320, 4, { rows: [1, 2] }).lines).toEqual([1, 1, 1]);
  });
});

describe('showcase captions', () => {
  const legend = [
    { num: 1, label: 'Filled', detail: ' · La acción principal' },
    { num: 2, label: 'A & B' },
  ];

  test('names go under their specimen and the list below goes away', () => {
    const out = captionSpecimens(marked(1, '<b>x</b>') + marked(2, '<b>y</b>'), legend);
    expect(out.legend).toEqual([]);
    expect(out.preview).toContain('<strong>Filled</strong>');
    expect(out.preview).toContain('<span class="doc-cap-detail">La acción principal</span>');
    expect(out.preview).toContain('<strong>A &amp; B</strong>');
    expect(out.preview).not.toContain('data-doc-cap');
  });

  test('a part that cannot be named in place keeps the numbered list', () => {
    const out = captionSpecimens(marked(1, '<b>x</b>'), legend);
    expect(out.legend).toEqual(legend);
    expect(out.preview).not.toContain('data-doc-cap');
  });

  test('apps go on the tone and loose components on paper', () => {
    expect(backdropOf('<div class="doc-mini-app"></div>')).toBe('tone');
    expect(backdropOf('<button class="mn-button"></button>')).toBe('sheet');
  });
});
