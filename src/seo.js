import {projects} from './projects.js';

export const siteUrl = 'https://www.eshanjogwar.in';
const image = `${siteUrl}/social-share.webp`;
const base = {
  '/': ['Eshan Jogwar | Software Developer & Builder', 'Explore software by Eshan Jogwar, a developer and IIIT Nagpur student building useful products with Go, React, Rust and more.'],
  '/work': ['Projects | Eshan Jogwar', 'Explore Eshan Jogwar’s software projects, from a multiplayer game and classroom attendance to wind turbine inspections and digital circuits.'],
  '/about': ['About Eshan Jogwar | Software Developer', 'Meet Eshan Jogwar, a computer science student at IIIT Nagpur interested in building useful software, from interfaces to backend systems.'],
  '/projects/attendance/session': ['Creating an Attendance Session | Eshan Jogwar', 'See how Class Connect creates and manages a QR attendance session, including its session token and in-memory records.'],
  '/projects/attendance/student': ['Marking Attendance | Eshan Jogwar', 'Explore how Class Connect processes student attendance submissions and records them against a classroom session.'],
};
for (const project of projects) base[`/projects/${project.id}`] = [`${project.name} | Eshan Jogwar`, project.desc];
export const routes = Object.keys(base);
export function getSeo(pathname) {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : '/';
  const entry = base[path];
  const project = projects.find(p => path === `/projects/${p.id}`);
  const url = `${siteUrl}${path}`;
  const [title, description] = entry || ['Page not found | Eshan Jogwar', 'This page could not be found.'];
  const person = {'@type':'Person', '@id':`${siteUrl}/#person`, name:'Eshan Jogwar', url:`${siteUrl}/`, image:`${siteUrl}/eshan.webp`, jobTitle:'Software Developer', description:'Computer science student and software developer building useful products and systems.', sameAs:['https://github.com/Eshan-Jogwar','https://www.linkedin.com/in/eshan-jogwar-365a13326'], knowsAbout:['Go','Rust','React','TypeScript','PostgreSQL','WebSockets']};
  const graph = [person, {'@type':'WebSite','@id':`${siteUrl}/#website`,url:`${siteUrl}/`,name:'Eshan Jogwar',publisher:{'@id':`${siteUrl}/#person`}}, {'@type':'WebPage','@id':`${url}#webpage`,url,name:title,description,isPartOf:{'@id':`${siteUrl}/#website`},about:{'@id':`${siteUrl}/#person`}}];
  if (project) graph.push({'@type':'CreativeWork',name:project.name,description:project.desc,url,creator:{'@id':`${siteUrl}/#person`}});
  return {title,description,url,image,robots:entry?'index, follow':'noindex, follow',jsonld:{'@context':'https://schema.org','@graph':graph}};
}
const escape = value => String(value).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
export function seoHead(path) {
  const s=getSeo(path);
  const meta=(key,value,property=false)=>`<meta ${property?'property':'name'}="${key}" content="${escape(value)}">`;
  return `<title>${escape(s.title)}</title>\n${meta('description',s.description)}\n${meta('robots',s.robots)}\n<link rel="canonical" href="${escape(s.url)}">\n${meta('og:title',s.title,true)}\n${meta('og:description',s.description,true)}\n${meta('og:type','website',true)}\n${meta('og:url',s.url,true)}\n${meta('og:site_name','Eshan Jogwar',true)}\n${meta('og:image',s.image,true)}\n${meta('og:image:width','1265',true)}\n${meta('og:image:height','712',true)}\n${meta('og:image:alt','Preview of Eshan Jogwar’s portfolio website',true)}\n${meta('twitter:card','summary_large_image')}\n${meta('twitter:title',s.title)}\n${meta('twitter:description',s.description)}\n${meta('twitter:image',s.image)}\n${meta('twitter:image:alt','Preview of Eshan Jogwar’s portfolio website')}\n<script type="application/ld+json">${JSON.stringify(s.jsonld).replace(/</g,'\\u003c')}</script>`;
}
export function applySeo(path) {
  const s=getSeo(path); document.title=s.title;
  const set=(selector,attr,value)=>{const element=document.head.querySelector(selector);if(element)element.setAttribute(attr,value)};
  for(const [key,value] of Object.entries({description:s.description,robots:s.robots,'twitter:title':s.title,'twitter:description':s.description,'twitter:image':s.image})) set(`meta[name="${key}"]`,'content',value);
  for(const [key,value] of Object.entries({'og:title':s.title,'og:description':s.description,'og:url':s.url,'og:image':s.image})) set(`meta[property="${key}"]`,'content',value);
  set('link[rel="canonical"]','href',s.url);
  const script=document.head.querySelector('script[type="application/ld+json"]');if(script)script.textContent=JSON.stringify(s.jsonld);
}
