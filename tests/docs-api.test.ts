/** Everything that can be imported has a page that explains it, and React and Vue give the same. */
import { describe, expect, test } from 'bun:test';
import { apiModule, PUBLIC_MODULES } from '../docs/src/docs/api-names.ts';
import { resolveRoute } from '../docs/src/docs/registry.ts';

describe('Names that can be imported', () => {
  test('every one leads to a page of the docs', () => {
    for (const path of PUBLIC_MODULES) {
      const { values, types } = apiModule(path);
      expect(values.length, path).toBeGreaterThan(0);
      const lost = [...values, ...types].filter(({ route }) => !route || !resolveRoute(`#/${route}`).canonicalRoute);
      expect(lost.map(({ name }) => name), path).toEqual([]);
    }
  });

  test('React and Vue have the same ones', () => {
    const names = (path: string) => apiModule(path).values.map(({ name }) => name);
    expect(names('@moni-labs/ui-vue')).toEqual(names('@moni-labs/ui-react'));
  });
});
