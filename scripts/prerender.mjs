import {readFile, writeFile, mkdir, rm} from 'node:fs/promises';
import {dirname} from 'node:path';
import {render, routes, seoHead, siteUrl} from '../.ssr/entry-server.js';
const template = await readFile('dist/index.html', 'utf8');
for (const route of routes) {
  const html = template.replace('<!--seo-head-->', seoHead(route)).replace('<div id="root"></div>', `<div id="root">${render(route)}</div>`);
  const target = route === '/' ? 'dist/index.html' : `dist${route}.html`;
  await mkdir(dirname(target), {recursive:true});
  await writeFile(target, html);
}
const notFound = template.replace('<!--seo-head-->', seoHead('/404')).replace('<div id="root"></div>', `<div id="root">${render('/404')}</div>`);
await writeFile('dist/404.html', notFound);
const locations = routes.map(route=>`  <url><loc>${siteUrl}${route}</loc></url>`).join('\n');
await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${locations}\n</urlset>\n`);
await rm('.ssr', {recursive:true, force:true});
console.log(`Pre-rendered ${routes.length} pages and generated sitemap.xml`);
