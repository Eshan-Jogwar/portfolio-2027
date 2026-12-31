import React, {useEffect, useRef, useState} from 'react';
import Lenis from 'lenis';
import {animate, AnimatePresence, inView, motion, useInView, useReducedMotion} from 'motion/react';
import 'lenis/dist/lenis.css';
import {createRoot, hydrateRoot} from 'react-dom/client';
import {BrowserRouter, Link, useLocation} from 'react-router-dom';
import './style.css';
import './fonts.css';
import {projects} from './projects.js';
import {applySeo} from './seo.js';

const walkthroughs = {
 landgrab: [
  {image:'/landgrab-lobby.webp', title:'Bring the table together', text:'Players can join the matchmaking queue or create a private lobby. A host shares a six-character code or invite link, sees who has joined, and starts the game once at least two players are ready.', alt:'A private LandGrab lobby with two players'},
  {image:'/landgrab-board.webp', title:'A shared board, one turn at a time', text:'The board shows positions, property prices, each player’s balance and the active turn. Players roll dice to move; the interface presents the next action and a countdown for the current turn.', alt:'LandGrab game board with two players and a roll dice action'},
  {image:'/landgrab-decision.webp', title:'Decisions with consequences', text:'Landing on an available property presents a buy-or-pass decision. In the test game, buying Beacon Street deducted its price, added it to the player’s assets and updated the board.', alt:'LandGrab showing the option to buy or pass on a property'},
  {image:'/landgrab-assets.webp', title:'Manage what you own', text:'The asset manager groups owned properties, shows rent and colour-group progress, and offers actions such as mortgaging or improving eligible properties. Available actions reflect the current game state.', alt:'LandGrab property and asset manager showing an owned property'},
  {image:'/landgrab-trade.webp', title:'Make a deal', text:'The marketplace lets a player choose a trading partner, select eligible properties, and add cash on either side of an offer. The offer builder makes the exchange visible before it is published.', alt:'Trade offer builder with a property selected and a second player'}
 ],
 circuits: [
  {image:'/circuit-xor-on.webp',title:'An XOR circuit in action',text:'Two input switches connect to an XOR gate and output indicator. Here the first input is on and the second is off, so the output is on.',alt:'XOR circuit with one input on and its output illuminated'},
  {image:'/circuit-xor-off.webp',title:'Both inputs off',text:'With both input switches off, the gate and output indicator turn off. The two screenshots show the result changing as the circuit is operated.',alt:'XOR circuit with both inputs off and its output off'},
  {image:'/circuits-menu.webp',title:'Choose a component',text:'The add-node menu lists inputs, outputs, logic gates and more complex components. A search field helps find the component to place on the canvas.',alt:'Circuit editor component menu showing available logic gates'},
  {image:'/circuits-config.webp',title:'Configure the gate',text:'Some gates can be configured before placement. For example, the AND gate offers a choice of input count, making it possible to build circuits with different fan-in.',alt:'AND gate configuration showing the number of inputs'},
  {image:'/circuits.webp',title:'Build on a visual canvas',text:'Once added, a gate appears as a node with connection points. The canvas provides zoom and fit controls for navigating a growing circuit.',alt:'AND gate on the circuit visualizer canvas'}
 ],
 eminent: [
  {image:'/eminent-search.webp',title:'Find the right blade',text:'Search narrows the fleet by organization, blade name, site, turbine and region. Opening a result takes the inspector directly to that blade’s surfaces.',alt:'Blade search with organization, site, turbine and region filters'},
  {image:'/eminent-sides.webp',title:'Start with the blade',text:'Each blade is divided into pressure and suction sides, leading edge and trailing edge. The surface cards give inspectors a quick view of photo and defect counts before opening a workspace.',alt:'Inspection dashboard showing the four blade surfaces and finding counts'},
  {image:'/eminent-upload.webp',title:'Bring field photos into the workspace',text:'A surface workspace provides filters for upload status and marked images, plus controls for ordering and thumbnail size. The upload dialog accepts batches and describes background WebP conversion before direct object storage upload.',alt:'Inspection photo upload dialog and image workspace controls'},
  {image:'/eminent-infrastructure.webp',title:'Maintain the reference data',text:'Infrastructure settings bring together wind farm sites, turbine specifications, regions and defect taxonomy. This supporting data keeps inspections connected to the assets they describe.',alt:'Infrastructure settings with the defect taxonomy tab open'}
 ],
 attendance: [
  {image:'/attendance.webp',title:'Start a session',text:'The instructor enters the admin password and chooses how long each session token remains valid. Creating the session opens a screen with a QR code for students to scan.',alt:'Attendance application session setup with password and token timeout fields'},
  {image:'/attendance-result.webp?v=2',title:'See attendance arrive',text:'After a student scans the session QR code and marks attendance, the instructor’s screen updates the attendance count and enables a CSV export. This capture shows the count after a test scan.',alt:'Full attendance session screen with the QR code and one recorded attendance'}
 ]
};
// Remember images revealed during this visit, even when a route unmounts them.
const revealedImages = new Set();
// Intrinsic dimensions reserve the right space before each image loads.
const imageDimensions = {
  '/eshan.webp': [200, 200],
  '/blade.webp': [8064, 6048],
  '/attendance-result.webp': [1111, 917],
  '/eminent-search.webp': [1036, 917],
  '/eminent-sides.webp': [1036, 917],
  '/eminent-upload.webp': [1036, 917],
  '/eminent-infrastructure.webp': [1036, 917],
};
function LoadingImage({src, ...props}) {
  const [loading, setLoading] = useState(true);
  const imageRef = useRef(null);
  useEffect(() => {
    const image = imageRef.current;
    setLoading(!(image && image.complete));
  }, [src]);
  useEffect(() => {
    const image = imageRef.current;
    if (!image || loading || !image.naturalWidth || revealedImages.has(src)) return;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (preference.matches || !('IntersectionObserver' in window)) return;
    const rect = image.getBoundingClientRect();
    if (rect.top >= window.innerHeight || rect.bottom <= 0) {
      image.style.opacity = '0';
      image.style.filter = 'blur(8px)';
    }
    let animation;
    const stop = inView(image, () => {
      revealedImages.add(src);
      animation = animate(image, {opacity: [0, 1], filter: ['blur(8px)', 'blur(0px)']}, {duration: 0.7, ease: 'easeOut'});
    }, {margin: '0px 0px -24px 0px'});
    const showImmediately = () => {
      if (!preference.matches) return;
      stop();
      animation?.cancel();
      image.style.removeProperty('opacity');
      image.style.removeProperty('filter');
    };
    preference.addEventListener('change', showImmediately);
    return () => {
      stop();
      animation?.cancel();
      preference.removeEventListener('change', showImmediately);
      image.style.removeProperty('opacity');
      image.style.removeProperty('filter');
    };
  }, [src, loading]);
  const [width, height] = imageDimensions[src.split('?')[0]] || [1280, 720];
  return <><img width={width} height={height} {...props} ref={imageRef} src={src} data-image-loading={loading ? 'true' : undefined} onLoad={() => setLoading(false)} onError={() => setLoading(false)}/>{loading && <span className="image-spinner" aria-hidden="true"/>}</>;
}
function Walkthrough({project}) { const items=walkthroughs[project.id] || []; return <section className="walkthrough wrap"><div className="walkthrough-head"><span className="eyebrow">A CLOSER LOOK</span><h2>How it <i>works.</i></h2><p>A look at the product and the decisions behind it.</p></div><div className="walkthrough-list">{items.map((item,i)=><section className="walkthrough-item" key={item.title}><div className="walkthrough-copy"><span className="eyebrow">0{i+1} / {project.name.toUpperCase()}</span><h3>{item.title}</h3><p>{item.text}</p></div><figure><LoadingImage loading="lazy" src={item.image} alt={item.alt}/><figcaption>{item.alt}</figcaption></figure></section>)}</div></section> }

function Header(){const location=useLocation();return <header><Link className="logo" to="/">Eshan Jogwar<span>✳</span></Link><nav aria-label="Main navigation"><Link to="/">Home</Link><Link to="/work">Projects</Link><Link to="/about">About</Link><Link to={{pathname:location.pathname,hash:"#contact"}}>Contact <span>↗</span></Link></nav></header>}
function Footer(){const [year, setYear] = useState(2026);useEffect(()=>setYear(new Date().getFullYear()),[]);return <footer id="contact"><div className="footer-top"><span className="eyebrow light">CONTACT</span><h2>Let’s make something <i>useful.</i></h2><div className="contact-list"><a href="mailto:eshanjogwar2@gmail.com">eshanjogwar2@gmail.com ↗</a><a href="tel:+918200028093">+91 82000 28093 ↗</a><a target="_blank" rel="noopener noreferrer" href="https://github.com/Eshan-Jogwar">GitHub ↗</a><a target="_blank" rel="noopener noreferrer" href="https://www.linkedin.com/in/eshan-jogwar-365a13326">LinkedIn ↗</a></div></div><div className="footer-bottom"><span>© {year} Eshan Jogwar</span><span>Made with care in India.</span></div></footer>}
function WorkCard({p}){return <Link to={'/projects/'+p.id} className={'project project-'+p.id}><div className="project-image">{p.image?<LoadingImage src={p.image} alt={p.id === "eminent" ? "Wind turbine blade inspection photograph" : `${p.name} application screenshot`}/>:<div className={'art art-'+p.id}><span>{p.id==='landgrab'?'↗':p.id==='attendance'?'✳':'◌'}</span><small>{p.name}</small></div>}<span className="project-arrow">↗</span></div><div className="project-meta"><span>{p.num} / {p.kind}</span><span>VIEW PROJECT ↗</span></div><h2>{p.name}</h2><p className="project-tagline">{p.title}</p><p>{p.desc}</p><p className="project-stack">{p.tags}</p></Link>}
const featuredImages = {eminent:'/eminent-sides.webp', landgrab:'/landgrab-board.webp', attendance:'/attendance-result.webp?v=2', circuits:'/circuit-xor-on.webp'};
function FadeIn({children, className=''}) {
  const reduced = useReducedMotion();
  return <motion.div className={className} initial={reduced ? false : {opacity:0, y:24, filter:'blur(8px)'}} whileInView={{opacity:1, y:0, filter:'blur(0px)'}} viewport={{once:true, amount:0.15}} transition={{duration:0.75, ease:[0.22,1,0.36,1]}}>{children}</motion.div>;
}
function HeroShader() {
 const canvasRef = useRef(null);
 useEffect(() => {
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  let cancelled = false, stop = () => {};
  const start = async () => {
   stop(); stop = () => {};
   if (preference.matches) return;
   const {startHeroShader} = await import('./hero-shader.js');
   if (!cancelled && !preference.matches && canvasRef.current) stop = startHeroShader(canvasRef.current);
  };
  start(); preference.addEventListener('change', start);
  return () => { cancelled = true; preference.removeEventListener('change', start); stop(); };
 }, []);
 return <canvas ref={canvasRef} className="hero-shader" aria-hidden="true"/>;
}
function Home(){
 const reducedMotion = useReducedMotion();
 const [active, setActive] = useState(0);
 const [pageVisible, setPageVisible] = useState(true);
 const [selectionCount, setSelectionCount] = useState(0);
 const showcaseRef = useRef(null);
 const showcaseVisible = useInView(showcaseRef, {amount: 0.1});
 const manualPauseUntil = useRef(0);
 useEffect(() => {
  const updateVisibility = () => setPageVisible(!document.hidden);
  updateVisibility();
  document.addEventListener('visibilitychange', updateVisibility);
  return () => document.removeEventListener('visibilitychange', updateVisibility);
 }, []);
 useEffect(() => {
  if (!showcaseVisible || !pageVisible) return;
  const delay = Math.max(5000, manualPauseUntil.current - Date.now());
  const timer = window.setTimeout(() => setActive(current => (current + 1) % projects.length), delay);
  return () => window.clearTimeout(timer);
 }, [active, showcaseVisible, pageVisible, selectionCount]);
 const selectProject = (index) => {
  manualPauseUntil.current = Date.now() + 60000;
  setActive(index);
  setSelectionCount(count => count + 1);
 };
 const project = projects[active];
 return <div className="experiment-home">
  <section className="profound-hero wrap">
   <HeroShader/>
   <FadeIn className="hero-content"><span className="availability"><span/> SOFTWARE DEVELOPER · INDIA</span><h1>Software built for<br/><span>real people.</span></h1><p>Hi, I’m Eshan Jogwar. I turn ideas into useful software, from interactive experiences to the systems behind them.</p><div className="hero-actions"><a className="hero-button" href="#selected-work">Explore my work <span>↗</span></a><Link className="hero-secondary" to="/about">A little about me <span>↗</span></Link></div></FadeIn>
   <div className="hero-foot"><span>INDEPENDENT BUILDER & DEVELOPER</span><span>SCROLL TO EXPLORE ↓</span></div>
  </section>
  <section className="showcase wrap" id="selected-work" ref={showcaseRef}><FadeIn className="showcase-heading"><span className="eyebrow">SELECTED WORK / 01—04</span><h2>Ideas are only the beginning.</h2><p>A closer look at the products I’ve built and the problems they solve.</p></FadeIn>
   <div className="showcase-tabs" role="group" aria-label="Featured projects">{projects.map((p,i)=><button key={p.id} aria-pressed={active===i} aria-controls="featured-project" id={'project-tab-'+i} onClick={()=>selectProject(i)}>{active===i && <motion.span className="showcase-tab-indicator" layoutId="showcase-tab-indicator" transition={reducedMotion ? {duration: 0} : {type: "spring", stiffness: 350, damping: 32}}/>}<span className="showcase-tab-label">{p.name}</span></button>)}</div>
   <div className="showcase-mobile-selector" role="group" aria-label="Featured projects">
    <button type="button" aria-label="Previous project" aria-controls="featured-project" onClick={()=>selectProject((active - 1 + projects.length) % projects.length)}>←</button>
    <div className="showcase-mobile-name"><AnimatePresence mode="wait" initial={false}><motion.span key={project.id} initial={reducedMotion ? {opacity:0} : {opacity:0,y:8}} animate={{opacity:1,y:0}} exit={reducedMotion ? {opacity:0} : {opacity:0,y:-8}} transition={{duration:reducedMotion ? 0 : 0.2}}>{project.name}</motion.span></AnimatePresence></div>
    <button type="button" aria-label="Next project" aria-controls="featured-project" onClick={()=>selectProject((active + 1) % projects.length)}>→</button>
   </div>
   <div className="showcase-panel" id="featured-project" aria-label={project.name}>
    <AnimatePresence mode="wait" initial={false}>
    <motion.div className="showcase-content" key={project.id} initial={reducedMotion ? {opacity: 0} : {opacity: 0, y: 12, filter: 'blur(4px)'}} animate={{opacity: 1, y: 0, filter: 'blur(0px)'}} exit={reducedMotion ? {opacity: 0} : {opacity: 0, y: -8, filter: 'blur(4px)'}} transition={{duration: reducedMotion ? 0.15 : 0.4, ease: 'easeInOut'}}>
    <div className="showcase-copy"><span className="eyebrow">{project.num} / {project.kind}</span><h3>{project.name}</h3><p>{project.desc}</p><span className="showcase-stack">{project.tags}</span><Link className="showcase-link" to={'/projects/'+project.id}>Explore the project <span>↗</span></Link></div>
    <div className="showcase-screen"><div className="screen-bar"><div><i/><i/><i/></div><span>{project.name}</span><span>↗</span></div><img loading="lazy" src={featuredImages[project.id]} srcSet={project.id === 'eminent' ? '/eminent-sides-520-v1.webp 520w, /eminent-sides-768-v1.webp 768w, /eminent-sides.webp 1036w' : undefined} sizes={project.id === 'eminent' ? '(max-width: 700px) 60vw, 450px' : undefined} alt={project.name+' application screenshot'}/></div>
    </motion.div></AnimatePresence>
   </div><div className="showcase-more"><Link to="/work">See all projects <span>↗</span></Link></div>
  </section>
  <section className="statement wrap"><FadeIn><span className="eyebrow">THE APPROACH</span><h2>From the first idea to the details that make it work.</h2><p>I enjoy building the whole thing: understanding the problem, shaping the interface, and engineering the systems underneath.</p></FadeIn></section>
  <section className="capabilities wrap"><FadeIn className="capabilities-head"><span className="eyebrow">WHAT I DO</span><h2>Built with curiosity.<br/>Made to be useful.</h2></FadeIn><div className="capability-grid"><FadeIn className="capability"><span>01 / INTERFACES</span><h3>Make it clear.</h3><p>Thoughtful interfaces that make complex workflows easier to understand and use.</p><div className="capability-visual visual-interface"><div/><div/><div/></div></FadeIn><FadeIn className="capability"><span>02 / SYSTEMS</span><h3>Make it work.</h3><p>Backends and real-time systems built around the way people actually use them.</p><div className="capability-visual visual-systems"><code>request → logic → result<span>_</span></code></div></FadeIn><FadeIn className="capability"><span>03 / OPEN SOURCE</span><h3>Make it better.</h3><p>Contributing fixes to tools developers rely on, including a merged contribution to GORM.</p><a href="https://github.com/go-gorm/gorm/pull/7492" target="_blank" rel="noopener noreferrer">View the contribution ↗</a></FadeIn></div></section>
  <section className="home-ending wrap"><FadeIn><span className="eyebrow">LET’S BUILD SOMETHING</span><h2>Have an idea worth<br/>bringing to life?</h2><p>I’m always interested in useful problems and thoughtful projects.</p><a className="hero-button" href="mailto:eshanjogwar2@gmail.com">Get in touch <span>↗</span></a></FadeIn></section>
 </div>;
}
function AboutSection({standalone=false}){const Heading=standalone ? 'h1' : 'h2';return <section className="about wrap" id="about"><div className="about-label eyebrow">A LITTLE ABOUT ME <span>✳</span></div><div className={standalone ? "about-content about-content-portrait" : "about-content"}><div className="about-copy"><Heading>Curious by nature.<br/><i>Builder by practice.</i></Heading><p>I’m a computer science student at IIIT Nagpur who enjoys turning ambiguous ideas into useful, working software. I care about the whole journey—from understanding a problem to building the systems and interfaces that solve it.</p><p>I work across frontend and backend, and I’m particularly interested in the decisions that make software clear, reliable and a pleasure to use.</p><p>Beyond my own projects, I’ve contributed to open source, including a merged fix to GORM’s update behaviour.</p><div className="about-links"><a target="_blank" rel="noopener noreferrer" href="https://github.com/Eshan-Jogwar">GITHUB ↗</a><a target="_blank" rel="noopener noreferrer" href="https://www.linkedin.com/in/eshan-jogwar-365a13326">LINKEDIN ↗</a></div></div>{standalone && <figure className="about-portrait"><LoadingImage src="/eshan.webp" alt="Eshan Jogwar outdoors"/><figcaption>ESHAN JOGWAR · DEVELOPER &amp; BUILDER</figcaption></figure>}</div></section>}
function About(){return <AboutSection standalone/>}

const workDetails={
 eminent:{lead:'A freelance project for a wind turbine inspection business: a place to organise the photographs and findings from blade inspections.',points:['Browse by site, turbine, blade and surface','Upload inspection photos and mark defects','Search the fleet and work with inspection reports']},
 landgrab:{lead:'A multiplayer property-trading game, with a Go engine keeping everyone on the same turn.',points:['Join a match or invite friends to a private lobby','Buy properties, manage assets and propose trades','WebSockets, reconnection recovery and a shared game state']},
 attendance:{lead:'A QR-based attendance workflow built for a classroom and adopted by a professor at my college. A session displays a QR code while the instructor sees attendance arrive.',points:['Create a session with a configurable token timeout','Accept student attendance against the current session token','Poll for records from the running session']},
 circuits:{lead:'Build a circuit by connecting gates, then toggle the inputs to see the signals change.',points:['Add inputs, outputs and gates to a canvas','Connect components by dragging between their small circles','See intermediate gate states and outputs update in real time']}
};
function CircuitVideo({id}){const videoRef=useRef(null);useEffect(()=>{const media=window.matchMedia('(prefers-reduced-motion: reduce)');const video=videoRef.current;if(!video)return;const sync=()=>{if(media.matches)video.pause();else video.play().catch(()=>{});};sync();media.addEventListener('change',sync);return ()=>media.removeEventListener('change',sync)},[]);return <video ref={videoRef} className="circuit-video" src="/circuit-demo.webm" poster="/circuit-xor-on.webp" muted loop playsInline preload="metadata" aria-label="Demonstration of connecting logic gates and switching circuit inputs"/>}
function Work(){return <section className="work-page work-index wrap"><span className="eyebrow">SELECTED WORK / 01—04</span><div className="work-index-intro"><h1>Things I’ve built<span>.</span></h1><p>A few projects, what they do, and the problems I worked through while building them.</p></div><div className="work-list">{projects.map(p=><article className={'work-entry work-entry-'+p.id} key={p.id}><div className="work-entry-copy"><div className="work-entry-top"><span>{p.num} / {p.kind}</span><span>{p.tags}</span></div><h2>{p.name}</h2><p className="work-entry-lead">{workDetails[p.id].lead}</p><ul>{workDetails[p.id].points.map(point=><li key={point}>{point}</li>)}</ul><div className="work-actions"><Link to={'/projects/'+p.id}>Project details ↗</Link>{p.url&&<a target="_blank" rel="noopener noreferrer" href={p.url}>Try the project ↗</a>}{p.repo&&<a target="_blank" rel="noopener noreferrer" href={p.repo}>Code ↗</a>}</div></div><figure className="work-entry-media">{p.id==='circuits'?<CircuitVideo/>:<LoadingImage loading="lazy" src={p.id==='landgrab'?'/landgrab-board.webp':p.image} alt={p.id==='eminent'?'Wind turbine blade from an inspection':p.name+' application screenshot'}/>}<figcaption>{p.id==='circuits'?'A short recording of the circuit editor in use':p.id==='landgrab'?'A two-player game in progress':p.id==='eminent'?'A photograph from a blade inspection':'The attendance session setup screen'}</figcaption></figure></article>)}</div><OpenSourceWork/></section>}
function OpenSourceWork(){return <section className="open-source-work" aria-labelledby="open-source-heading"><div className="open-source-intro"><span className="eyebrow">OPEN SOURCE / MERGED CONTRIBUTION</span><h2 id="open-source-heading">A fix for GORM<span>.</span></h2><p>Alongside my own projects, I’ve contributed to GORM, the Go ORM library.</p></div><div className="contribution-layout"><div className="contribution-story"><div className="contribution-meta"><span>GORM · GO</span><span>MERGED 25 JUN 2025</span><span>PR #7492</span></div><h3>Fixing change detection for partial structs</h3><p>GORM users can update a model using a smaller struct containing only the fields they want to change. In a <code>BeforeUpdate</code> hook, checking <code>Statement.Changed("age")</code> could panic because the update struct’s fields did not line up with the original model’s field indexes.</p><p>I changed the relevant field lookup to use the field name and added tests covering partial update structs, including different field orders. The pull request was merged into GORM.</p><div className="work-actions"><a href="https://github.com/go-gorm/gorm/pull/7492" target="_blank" rel="noopener noreferrer">View merged PR ↗</a><a href="https://github.com/go-gorm/gorm/issues/7486" target="_blank" rel="noopener noreferrer">Original issue ↗</a><a href="https://www.linkedin.com/feed/update/urn:li:activity:7344054853582622722/" target="_blank" rel="noopener noreferrer">My LinkedIn post ↗</a></div></div><div className="contribution-example" aria-label="Example of a partial struct update"><span className="example-label">THE CASE THAT EXPOSED THE BUG</span><pre><code>{`// Model: ID, Age, Name, Detail
// Update: only Age
update := struct {
    Age int
}{Age: 30}

// In the BeforeUpdate hook:
tx.Statement.Changed("age")`}</code></pre><p>The update struct has a different shape from the model, so a field’s index in one is not necessarily its index in the other.</p></div></div></section>}
function CircuitGuide(){return <section className="circuit-guide wrap"><div className="circuit-guide-heading"><span className="eyebrow">A CLOSER LOOK / INTERACTIVE CIRCUITS</span><h2>Build it. Connect it. Try it.</h2><p>I made this to help students and teachers see what happens inside a circuit, not just its final answer.</p></div><div className="circuit-guide-grid"><div><h3>How to use it</h3><ol><li><strong>Add the pieces.</strong> Choose <span className="ui-chip">Add Node</span>, pick an input, output or gate, and add it to the canvas.</li><li><strong>Wire the circuit.</strong> Drag from a small circle on one node to a connection point on another. Include input and output nodes to complete the circuit.</li><li><strong>Change an input.</strong> Click the large circle on an input node. The circuit shows the intermediate gate states and output as the signal changes.</li></ol><a target="_blank" rel="noopener noreferrer" href="https://circuits.eshanjogwar.in/">Open the visualizer ↗</a></div><figure><CircuitVideo/><figcaption>A circuit being connected and tested in the visualizer.</figcaption></figure></div></section>}

const attendancePages={session:{number:'01',title:'Creating a session.',intro:'A session gives the classroom a shared, changing token and a place to collect attendance.',steps:[['Start with the session','The host supplies an administrator password and token timeout to create a session. The backend checks the password against a configured bcrypt hash.'],['Create the shared state','On success the server generates a session ID and token, sets an expiry time, and keeps a list of attendance records in memory.'],['Poll for updates','The host can poll the session to retrieve its current token and records. When polled after expiry, the server replaces the token and sets a new expiry time.']]},student:{number:'02',title:'Marking attendance.',intro:'A student submission ties a person and a token to a particular classroom session.',steps:[['Prepare a submission','The backend exposes a student token endpoint. A mark request includes the student ID and name, attendance token, session ID and the current session token.'],['Check the session token','The server finds the session and compares the submitted session token with the current token. If they do not match, it rejects the request.'],['Record the result','A matching request adds a timestamped attendance entry to the in-memory session. Session polling returns those records to the caller.']]}};
function AttendanceGuide(){const part=useLocation().pathname.split('/')[3];const page=attendancePages[part];if(!page)return <div className="wrap"><h1>Page not found.</h1><Link to="/">Back home</Link></div>;return <article className="guide wrap"><Link className="back" to="/projects/attendance">← ATTENDANCE PROJECT</Link><span className="eyebrow guide-label">ATTENDANCE / {page.number}</span><h1>{page.title}</h1><p className="guide-intro">{page.intro}</p><div className="guide-steps">{page.steps.map(([title,text],i)=><section key={title}><span className="eyebrow">0{i+1} / THE FLOW</span><h2>{title}</h2><p>{text}</p></section>)}</div><div className="guide-note"><b>Implementation note</b><p>Sessions live in server memory and are lost when the process restarts. Token rotation occurs during polling; the mark endpoint compares the current token and does not independently check expiry.</p></div><Link className="primary-link" to={part==='session'?'/projects/attendance/student':'/projects/attendance/session'}>{part==='session'?'Explore student attendance':'Explore session setup'} ↗</Link></article>}
function Detail(){const id=useLocation().pathname.split("/")[2];const p=projects.find(x=>x.id===id);if(!p)return <div className="wrap"><h1>Project not found.</h1><Link to="/">Back home</Link></div>;return <article><div className="detail-head wrap"><Link className="back" to="/work">← ALL PROJECTS</Link><div className="detail-kicker"><span>{p.num} / {p.kind}</span><span>{p.tags}</span></div><h1>{p.intro}</h1><div className="detail-summary"><span>{p.name}</span><p>{p.context}</p></div><div className="detail-links">{p.url&&<a target="_blank" rel="noopener noreferrer" href={p.url}>VISIT LIVE PROJECT ↗</a>}{p.repo&&<a target="_blank" rel="noopener noreferrer" href={p.repo}>VIEW REPOSITORY ↗</a>}</div></div><div className={'detail-visual '+(!p.image?'detail-art':'')}>{p.image?<LoadingImage src={p.id==='circuits'?'/circuit-xor-on.webp':p.image} alt={p.id === "eminent" ? "A photograph of a wind turbine blade from an inspection" : `${p.name} application screenshot`}/>:<div className={'art art-'+p.id}><span>{p.id==='landgrab'?'↗':p.id==='attendance'?'✳':'◌'}</span><small>{p.name}</small></div>}</div><div className="case-body wrap"><div className="case-side"><span className="eyebrow">THE STORY</span><p>{p.name}<br/>{p.tags}</p></div><div>{p.sections.map(([title,body],i)=><section key={title} className="case-section"><span className="eyebrow">0{i+1} / THE WORK</span><h2>{title}</h2><p>{body}</p></section>)}</div></div>{p.id==='circuits'?<CircuitGuide/>:<Walkthrough project={p}/>} {p.id==='attendance'&&<section className="guide-links wrap"><span className="eyebrow">EXPLORE THE FLOW</span><h2>Under the hood.</h2><div><Link to="/projects/attendance/session"><small>01 / HOST</small><strong>Creating a session</strong><span>↗</span></Link><Link to="/projects/attendance/student"><small>02 / STUDENT</small><strong>Marking attendance</strong><span>↗</span></Link></div></section>}<div className="next wrap"><span className="eyebrow">KEEP EXPLORING</span><Link to={'/projects/'+projects[(projects.indexOf(p)+1)%projects.length].id}>Next project <span>↗</span></Link></div></article>}
// Observe individual pieces of content, rather than whole sections that may be taller than the viewport.
const revealTargets = [
  'main h1', 'main h2', 'main h3', 'main p', 'main .eyebrow',
  'main .primary-link', 'main .back', 'main .detail-links', 'main .work-actions',
  'main .about-links', 'main .work-entry ul', 'main .circuit-guide-grid ol',
  'main figure', 'main .detail-visual', 'main .contribution-example',
  'main .guide-links a', 'main .next a',
  'footer .eyebrow', 'footer h2', 'footer .contact-list', 'footer .footer-bottom'
].join(',');

function useScrollReveals(pathname) {
  useEffect(() => {
    if (pathname === '__experiment-home') return;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const elements = [...document.querySelectorAll(revealTargets)]
      // A figure and its caption are one visual unit; avoid nested reveals.
      .filter(element => !element.parentElement.closest('figure, .contribution-example'))
      // Images have their own blur reveal, rather than a second reveal on their container.
      .filter(element => !element.matches('figure:has(img), .detail-visual:has(img)'));
    let cleanupAnimations = () => {};
    const reset = () => {
      cleanupAnimations();
      if (preference.matches || !('IntersectionObserver' in window)) return;
      const cleanups = elements.map(element => {
        const rect = element.getBoundingClientRect();
        const hidden = rect.top >= window.innerHeight || rect.bottom <= 0;
        if (hidden) {
          element.style.opacity = '0';
          element.style.transform = 'translateY(16px)';
        }
        let animation;
        let revealed = false;
        const reveal = () => {
          if (revealed) return;
          revealed = true;
          animation = animate(element, {opacity: [hidden ? 0 : 1, 1], y: [hidden ? 16 : 0, 0]}, {duration: hidden ? 0.42 : 0, ease: [0.22, 1, 0.36, 1]});
        };
        const stop = inView(element, reveal, {margin: '0px 0px -24px 0px'});
        element.addEventListener('focusin', reveal);
        return () => {
          stop();
          animation?.cancel();
          element.removeEventListener('focusin', reveal);
          element.style.removeProperty('opacity');
          element.style.removeProperty('transform');
        };
      });
      cleanupAnimations = () => cleanups.forEach(cleanup => cleanup());
    };
    reset();
    preference.addEventListener('change', reset);
    return () => {
      cleanupAnimations();
      preference.removeEventListener('change', reset);
    };
  }, [pathname]);
}

export function App(){const location=useLocation();useScrollReveals(location.pathname === "/" ? "__experiment-home" : location.pathname);useEffect(()=>{applySeo(location.pathname)},[location.pathname]);const lenisRef=useRef(null);useEffect(()=>{const lenis=new Lenis({autoRaf:true, syncTouch:false, stopInertiaOnNavigate:true});lenisRef.current=lenis;return ()=>{lenis.destroy();lenisRef.current=null}},[]);useEffect(()=>{const timer=setTimeout(()=>{const lenis=lenisRef.current;if(location.hash){const target=document.getElementById(decodeURIComponent(location.hash.slice(1)));if(target) lenis?.scrollTo(target);}else if(lenis) lenis.scrollTo(0,{immediate:true});else window.scrollTo(0,0)},0);return ()=>clearTimeout(timer)},[location]);return <><Header/><main>{location.pathname==='/'?<Home/>:location.pathname==='/work'?<Work/>:location.pathname==='/about'?<About/>:location.pathname.startsWith('/projects/attendance/')?<AttendanceGuide/>:<Detail/>}</main><Footer/></>};
if (typeof document !== 'undefined') {
  const root = document.getElementById('root');
  const app = <BrowserRouter><App/></BrowserRouter>;
  if (root.hasChildNodes()) hydrateRoot(root, app);
  else createRoot(root).render(app);
}
