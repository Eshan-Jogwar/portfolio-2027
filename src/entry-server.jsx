import React from 'react';
import {renderToString} from 'react-dom/server';
import {StaticRouter} from 'react-router-dom';
import {App} from './main.jsx';
export {routes, seoHead, siteUrl} from './seo.js';
export function render(path) {
  return renderToString(<StaticRouter location={path}><App/></StaticRouter>);
}
