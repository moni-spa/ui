import { describe, expect, test } from 'bun:test';
import { FAMILIES, FAMILY_BY_ID, SPECIMENS } from '../docs/src/capture/specimens.ts';

describe('capture catalog (atomic specimens)', () => {
  test('ids are unique and every specimen points to a declared family', () => {
    const ids = new Set<string>();
    for (const spec of SPECIMENS) {
      expect(ids.has(spec.id)).toBe(false);
      ids.add(spec.id);
      expect(FAMILY_BY_ID.has(spec.family)).toBe(true);
      expect(spec.id === spec.family || spec.id.startsWith(`${spec.family}-`)).toBe(true);
    }
  });

  test('every family has at least one specimen and no empty html', () => {
    for (const family of FAMILIES) {
      const elements = SPECIMENS.filter((s) => s.family === family.id);
      expect(elements.length).toBeGreaterThan(0);
    }
    for (const spec of SPECIMENS) {
      expect(spec.html.trim().length).toBeGreaterThan(0);
      expect(spec.title.trim().length).toBeGreaterThan(0);
    }
  });

  test('interaction steps are ordered and within the 3 s take', () => {
    for (const spec of SPECIMENS) {
      let prev = -1;
      for (const step of spec.steps ?? []) {
        expect(step.at).toBeGreaterThanOrEqual(0);
        expect(step.at).toBeLessThan(3000);
        expect(step.at).toBeGreaterThanOrEqual(prev);
        prev = step.at;
      }
    }
  });
});
