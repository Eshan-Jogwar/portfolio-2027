import {defineConfig} from 'vite';
import {routes} from './src/seo.js';

// Match Vercel clean URLs when testing the production build locally.
export default defineConfig({
  plugins: [{
    name: 'preview-prerendered-pages',
    configurePreviewServer(server) {
      server.middlewares.use((req, _res, next) => {
        const url = new URL(req.url, 'http://localhost');
        const path = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, '') : '/';
        if (path !== '/' && routes.includes(path)) req.url = `${path}.html${url.search}`;
        next();
      });
    },
  }],
});
