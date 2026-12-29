# Hey, I'm Eshan 👋

**I build useful software for real people.**

I'm a computer science student at IIIT Nagpur, interested in the whole journey from an ambiguous idea to a working product. I enjoy building the interfaces people interact with and the systems that make them work.

### A few things I've built

- 🌬️ **Eminent** — a workspace for organising wind turbine blade inspection photos and findings.
- 🎲 **[LandGrab](https://e7j6h.aiccloud.online/)** — a multiplayer property-trading game powered by a Go engine and WebSockets.
- 📱 **[Class Connect](https://class-connect-chi.vercel.app/)** — a QR-based attendance workflow adopted by a professor at my college.
- ⚡ **[Digital Electronics Visualizer](https://circuits.eshanjogwar.in/)** — an interactive canvas for building and exploring logic circuits.

### Outside my own projects

I've contributed to open source, including a [merged fix in GORM](https://github.com/go-gorm/gorm/pull/7492) for change detection with partial update structs.

**I work with:** Go · Rust · React · TypeScript · PostgreSQL · WebSockets

### Say hello

[Email](mailto:eshanjogwar2@gmail.com) · [LinkedIn](https://www.linkedin.com/in/eshan-jogwar-365a13326) · [GitHub](https://github.com/Eshan-Jogwar)

---

<sub>This repository contains my portfolio website, built with React and Vite.</sub>

```bash
bun install
bun run dev
```

### Search and deployment

The production build pre-renders the homepage, work and about pages, project pages, and attendance guides. It generates `dist/sitemap.xml` from the route list in `src/seo.js`; add any new standalone routes there so they receive metadata and appear in the sitemap. Project detail routes are generated from `src/projects.js`. `public/robots.txt` points crawlers to the sitemap. Run `bun run build` and `bun run preview` to inspect the production output locally.

The canonical domain is `https://eshanjogwar.in`. The live apex domain was observed redirecting to `www.eshanjogwar.in`; in Vercel, make the apex domain primary and redirect the www domain to it before submitting the site. Verify the live HTTPS URLs, sitemap, and redirects after deploying.

In Google Search Console, add a domain property for `eshanjogwar.in` and complete the DNS TXT verification if prompted (or use a URL-prefix property and a supported verification method). Submit `https://eshanjogwar.in/sitemap.xml` under Sitemaps. Use URL Inspection to test the live homepage and request indexing. Google controls if and when pages are indexed.
