import { describe, expect, test } from 'bun:test';
import { BACKDROPS, findBackdrop, inkOver, parseBackdrop, sheetsOf } from '../docs/src/docs/backdrops.ts';

describe('showcase backdrops', () => {
  test('every backdrop has its own id and both names', () => {
    expect(new Set(BACKDROPS.map(({ id }) => id)).size).toBe(BACKDROPS.length);
    expect(BACKDROPS.every(({ name }) => name[0] && name[1])).toBe(true);
    expect(new Set(BACKDROPS.map(({ group }) => group)).size).toBe(3);
  });

  test('starts on lavender with paper sheets', () => {
    const state = parseBackdrop(null);
    expect(state.id).toBe('lavender');
    expect(sheetsOf(state)).toBe('paper');
  });

  test('what was saved comes back, and anything unknown is dropped', () => {
    expect(parseBackdrop('{"id":"sunset","sheets":"none"}')).toMatchObject({ id: 'sunset', sheets: 'none' });
    expect(parseBackdrop('{"id":"nope","from":"red;}","sheets":"wood"}')).toEqual(parseBackdrop(null));
    expect(parseBackdrop('not json')).toEqual(parseBackdrop(null));
  });

  test('soft backdrops bring glass and dark ones paper, unless told otherwise', () => {
    const base = parseBackdrop(null);
    expect(sheetsOf({ ...base, id: 'aurora' })).toBe('glass');
    expect(sheetsOf({ ...base, id: 'vivid' })).toBe('paper');
    expect(sheetsOf({ ...base, id: 'custom', from: '#101040', to: '#203050' })).toBe('paper');
    expect(sheetsOf({ ...base, id: 'vivid', sheets: 'glass' })).toBe('glass');
  });

  test('the letters of a custom backdrop follow its lightness', () => {
    expect(inkOver('#ffffff', '#ffe14d')).toBe('#1d1b20');
    expect(inkOver('#10204a', '#0c7a6b')).toBe('#ffffff');
    expect(findBackdrop({ id: 'custom', from: '#ff0000', to: '#0000ff' }).fill).toBe('linear-gradient(135deg, #ff0000, #0000ff)');
  });
});
