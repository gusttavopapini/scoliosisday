// scripts/assemble-site.mjs
// Roda DEPOIS de `vite build` e de `prerender-seo.mjs`.
//
// O site público (/) agora é o HTML estático aprovado pela diretoria, que
// vive em static-site/. O app React continua existindo, mas só para o
// painel e as telas de conta (/painel, /login, /cadastro, /esqueci-a-senha,
// /definir-senha) e para a página 404.
//
// Para isso:
//   1. dist/index.html (o app) vira dist/app.html, e o vercel.json manda para
//      ele tudo que não é arquivo estático.
//   2. As pastas pré-renderizadas das rotas públicas antigas (/sobre,
//      /edicoes ...) saem do dist: essas URLs agora redirecionam para a
//      âncora equivalente do site novo (ver vercel.json).
//   3. O conteúdo de static-site/ é copiado para a raiz do dist, e
//      static-site/index.html vira dist/index.html.
import { cpSync, existsSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const SITE = join(ROOT, 'static-site');

if (!existsSync(join(DIST, 'index.html'))) {
  throw new Error('dist/index.html não existe: rode `vite build` antes.');
}
if (!existsSync(join(SITE, 'index.html'))) {
  throw new Error('static-site/index.html não existe.');
}

renameSync(join(DIST, 'index.html'), join(DIST, 'app.html'));

for (const dir of ['edicoes', 'sobre', 'hall-de-estrelas', 'patrocinadores', 'academy']) {
  rmSync(join(DIST, dir), { recursive: true, force: true });
}

// Antes de copiar, garante que o site não sobrescreve nada que o app usa.
const taken = new Set(readdirSync(DIST));
for (const name of readdirSync(SITE)) {
  if (name !== 'index.html' && taken.has(name)) {
    throw new Error(`static-site/${name} colide com dist/${name}.`);
  }
}
cpSync(SITE, DIST, { recursive: true });
// O sitemap só pode listar URLs que respondem 200: as rotas antigas agora
// redirecionam, então fica apenas a home.
const today = new Date().toISOString().slice(0, 10);
writeFileSync(
  join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://scoliosisday.com/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
`,
);
console.log('[site] site estático montado em dist/ (app em dist/app.html)');
