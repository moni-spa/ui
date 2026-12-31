import { describe, expect, test } from 'bun:test';
import { Window } from 'happy-dom';
import { createTypeahead, readableText } from '../packages/core/src/a11y/typeahead.ts';

const { document } = new Window() as unknown as { document: Document };
const items = (...names: string[]): Element[] => {
  const list = document.createElement('div');
  list.innerHTML = names.map((name) => `<div>${name}</div>`).join('');
  return [...list.children];
};
const key = (key: string, modifiers: Partial<KeyboardEvent> = {}) => ({ key, ctrlKey: false, metaKey: false, altKey: false, ...modifiers }) as KeyboardEvent;

describe('typing to reach an option', () => {
  const trips = items('Coast', 'Peak', 'Costa Rica', 'Última cima', 'Peru by train');

  test('a letter goes to the next one that starts with it, and around', () => {
    const typeahead = createTypeahead();
    expect(typeahead.find(key('p'), trips, 1)).toBe(4);
    expect(typeahead.find(key('p'), trips, 4)).toBe(1);
    typeahead.reset();
    expect(typeahead.find(key('x'), trips, 1)).toBe(-1);
  });

  test('several letters go to the one that starts with all of them, without leaving the current one if it does', () => {
    const typeahead = createTypeahead();
    expect(typeahead.find(key('c'), trips, -1)).toBe(0);
    expect(typeahead.find(key('o'), trips, 0)).toBe(0);
    expect(typeahead.find(key('s'), trips, 0)).toBe(2);
    typeahead.reset();
    let at = 0;
    const type = (text: string) => [...text].map((letter) => (at = typeahead.find(key(letter), trips, at)!));
    expect(type('peru b')).toEqual([1, 1, 4, 4, 4, 4]);
  });

  test('accents and capital letters do not count', () => {
    expect(createTypeahead().find(key('U'), trips, 0)).toBe(3);
  });

  test('what is not for typing is left to others', () => {
    const typeahead = createTypeahead();
    for (const event of [key('ArrowDown'), key('Enter'), key(' '), key('c', { ctrlKey: true }), key('c', { metaKey: true })]) {
      expect(typeahead.find(event, trips, 0)).toBeNull();
    }
  });

  test('it forgets after a moment', async () => {
    const typeahead = createTypeahead();
    typeahead.find(key('p'), trips, 0);
    await Bun.sleep(650);
    expect(typeahead.find(key('c'), trips, 0)).toBe(2);
  });

  test('it reads the label, and not what is hidden from a screen reader', () => {
    const [icon, label] = items('<span aria-hidden="true">delete</span> Remove', '<span>ignored</span>');
    label!.setAttribute('aria-label', 'Archive');
    expect(readableText(icon!).trim()).toBe('Remove');
    expect(readableText(label!)).toBe('Archive');
    expect(createTypeahead().find(key('r'), [icon!, label!], 1)).toBe(0);
  });
});
