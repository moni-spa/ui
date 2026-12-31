/**
 * What can be imported from each package: the paths of its `exports` and the names that each one gives,
 * as the TypeScript compiler sees them. The docs read it from `docs/src/docs/api.json`.
 */
import { readFileSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import ts from 'typescript';

export interface ModuleSpec {
  /** `@moni-labs/ui/forms` */
  path: string;
  /** Functions, classes and constants. */
  exports: string[];
  types: string[];
}

interface Manifest {
  name: string;
  exports: Record<string, string | { default?: string }>;
}

export function readPackageModules(root: string, packages = ['core', 'theme', 'elements', 'react', 'vue', 'icons']): ModuleSpec[] {
  const entries = packages.flatMap((dir) => {
    const manifest = JSON.parse(readFileSync(resolve(root, 'packages', dir, 'package.json'), 'utf8')) as Manifest;
    return Object.entries(manifest.exports).flatMap(([path, target]) => {
      const file = typeof target === 'object' ? target.default : undefined;
      // Styles, data, and the ones that stand for many (`./register/*`)
      if (!file?.endsWith('.js') || path.includes('*')) return [];
      const source = resolve(root, 'packages', dir, file.replace('/dist/', '/src/').replace(/\.js$/, '.ts')).replaceAll('\\', '/');
      return [{ path: manifest.name + path.slice(1), source }];
    });
  });

  const { config } = ts.readConfigFile(resolve(root, 'tsconfig.json'), ts.sys.readFile);
  const { options } = ts.parseJsonConfigFileContent(config, ts.sys, root);
  const program = ts.createProgram(entries.map((entry) => entry.source), options);
  const checker = program.getTypeChecker();
  return entries.map(({ path, source }) => {
    const file = program.getSourceFile(source);
    if (!file) throw new Error(`${path} points to ${source}, which does not exist`);
    // A file that only does something when imported is not a module for TypeScript
    const symbol = checker.getSymbolAtLocation(file);
    const names = (ofTypes: boolean) =>
      (symbol ? checker.getExportsOfModule(symbol) : [])
        .filter((s) => ofTypes !== Boolean((s.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(s) : s).flags & ts.SymbolFlags.Value))
        .map((s) => s.name)
        .sort((a, b) => (a < b ? -1 : 1));
    return { path, exports: names(false), types: names(true) };
  });
}

/** Writes the names of each path for the docs. */
export async function writeApi(root: string): Promise<ModuleSpec[]> {
  const modules = readPackageModules(root);
  const api = Object.fromEntries(modules.map(({ path, exports, types }) => [path, { values: exports, types }]));
  await writeFile(resolve(root, 'docs/src/docs/api.json'), `${JSON.stringify(api, null, 2)}\n`, 'utf8');
  return modules;
}

if (import.meta.main) {
  for (const { path, exports, types } of await writeApi(resolve(import.meta.dir, '..'))) {
    console.log(`${path}: ${exports.length} and ${types.length} types`);
  }
}
