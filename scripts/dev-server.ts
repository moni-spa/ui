/**
 * Lightweight zero-dependency Bun static dev server for the interactive M3 Expressive playground.
 * Supports clean per-page documentation URLs (`/componentes/buttons`, `/desarrollar/frameworks`, etc.).
 */

import { resolve } from 'node:path';

const docsDir = resolve(import.meta.dir, '../docs');
const port = Number(process.env.PORT ?? 4321);

const server = Bun.serve({
  port,
  async fetch(req) {
    const url = new URL(req.url);
    const cleanPath = url.pathname.replace(/\/+$/, '') || '/';
    const candidates =
      cleanPath === '/'
        ? ['/index.html']
        : [`${cleanPath}`, `${cleanPath}/index.html`];

    for (const candidate of candidates) {
      const target = resolve(docsDir, `.${candidate}`);
      if (!target.startsWith(docsDir)) continue;
      const file = Bun.file(target);
      if (await file.exists()) {
        return new Response(file);
      }
    }
    return new Response('Not Found', { status: 404 });
  },
});

console.log(`M3 Expressive Playground running at http://localhost:${server.port}`);
console.log(`  Docs:             http://localhost:${server.port}/`);
console.log(`  Visual/Grid Lab:  http://localhost:${server.port}/lab.html`);
console.log(`  QA Workbench:     http://localhost:${server.port}/workbench.html`);
