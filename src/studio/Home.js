import {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {useOutletContext} from 'react-router-dom';
import {gsap, ScrollTrigger, magnetic, reducedMotion, usePageMotion} from './motion';
import {Arrow, Ext, Go} from './Shell';
import Surface from './Surface';
import SurfaceArt, {RevealControl} from './SurfaceArt';
import Constellation from './Constellation';
import Standards from './Standards';
import Glyph from './Glyph';
import {preloadCase} from './caseRoute';
import {amazonWork, researchTools, gcve, academicService} from './data/background';
import {HOME_TITLE} from './data/caseMeta';
import {findingIndex as findings, themeOf} from './data/findingIndex';
import March from './Moments';
import Flagship from './Flagship';
import LongLived from './LongLived';
import Gallery from './Gallery';
import {Impact, Credits} from './Impact';
import {xgboost} from './data/impact';
import CampusArt from './CampusArt';
import Papers from './Papers';
import Stage from './Stage';
import PressRoom from './PressRoom';
import CoverageLibrary from './CoverageLibrary';
import {media, scholarProfile} from './data/media';
import {projects} from '../data/projects';
import {speaking} from '../data/speaking';
import {research} from '../data/research';
import {blogPosts} from '../data/blog';
import {skills} from '../data/skills';
import {sources} from '../experience/content';
import './home.css';

const linkedin = 'https://linkedin.com/in/aviralsrivastava23';
const github = 'https://github.com/Aviral2642';
const scholar = 'https://scholar.google.com/citations?user=bwwumvAAAAAJ&hl=en';
const htbProfile = 'https://profile.hackthebox.com/profile/019c48c2-965c-72ee-9f09-d047d439ab2c';
const criticalCount = findings.filter(f => f.severity === 'Critical').length;
const filters = [
  ['All', () => true],
  ['Critical', f => f.severity === 'Critical'],
  ['Identity', f => f.family === 'identity'],
  ['AI systems', f => !['Samba', 'authentik', 'PHP', 'Apache HTTP Server'].includes(f.product)],
  ['Web servers', f => ['PHP', 'Apache HTTP Server'].includes(f.product)],
];

const projectNotes = [
  ['AI / Security', 'A Bayesian red team tool that maps tests of language models and AI agents to MITRE ATLAS.'],
  ['Threat modeling', 'A structured map of AI security threats, from model behavior down to infrastructure.'],
  ['Security tooling', 'Security testing and adversary-emulation tooling.'],
  ['Systems research', 'Low-level systems security research across kernel and virtualization boundaries.'],
  ['Low-level code', 'Program transformation and low-level code generation.'],
  ['Security validation', 'MITRE ATT&CK-aligned security validation and attack simulation.'],
];

function Hero({ready}) {
  const root = useRef(null);
  useLayoutEffect(() => {
    if (reducedMotion()) return undefined;
    const ctx = gsap.context(() => {
      gsap.set('.hero-line > span', {yPercent: 112});
      gsap.set('[data-hero-in]', {autoAlpha: 0, y: 18});
    }, root);
    return () => ctx.revert();
  }, []);
  useEffect(() => {
    if (!ready || reducedMotion()) return undefined;
    const ctx = gsap.context(() => {
      gsap.timeline({delay: .1})
        .to('.hero-line > span', {yPercent: 0, duration: 1.35, ease: 'expo.out', stagger: .11})
        .to('[data-hero-in]', {autoAlpha: 1, y: 0, duration: 1, ease: 'expo.out', stagger: .08}, .45);
      gsap.to('.hero-name', {yPercent: -22, ease: 'none', scrollTrigger: {trigger: root.current, start: 'top top', end: 'bottom top', scrub: true}});
      gsap.to('.hero-canvas', {yPercent: 14, scale: 1.08, ease: 'none', scrollTrigger: {trigger: root.current, start: 'top top', end: 'bottom top', scrub: true}});
    }, root);
    return () => ctx.revert();
  }, [ready]);
  return <section className="hero" id="top" ref={root} aria-label="Introduction">
    <div className="hero-canvas"><Surface/></div>
    <div className="hero-top st-pad">
      <p className="st-meta" data-hero-in><b>Security Engineer · Amazon</b><br/>Ads Product Security · Sunnyvale, CA</p>
      <p className="st-meta hero-hint" data-hero-in>Independent research<br/><b>AI · Identity · Infrastructure</b></p>
    </div>
    <RevealControl/>
    <div className="hero-bottom st-pad">
      <h1 className="hero-name st-display" aria-label="Aviral Srivastava">
        <span className="hero-line" aria-hidden="true"><span>Aviral</span></span>
        <span className="hero-line hero-line-2" aria-hidden="true"><span>Srivastava<i>.</i></span></span>
      </h1>
      <div className="hero-foot">
        <p className="hero-statement" data-hero-in>I find the flaws that survive years of code reviews and production use.</p>
        <div className="hero-actions" data-hero-in>
          <Go to="/#highlights" className="st-btn">Explore my work<Arrow down/></Go>
          <Ext href={linkedin}>LinkedIn</Ext>
        </div>
        <ul className="hero-facts st-meta" data-hero-in>
          <li><Go to="/#findings"><b>{findings.length} CVEs</b>{criticalCount} Critical</Go></li>
          <li><Go to="/#recognition"><b>Pwnie Awards</b>2026 nominee</Go></li>
          <li><Go to="/cve/CVE-2026-33017/"><b>CISA KEV</b>Langflow</Go></li>
        </ul>
      </div>
    </div>
  </section>;
}

function Findings() {
  const [filter, setFilter] = useState(0);
  const visible = findings.filter(filters[filter][1]);
  useEffect(() => { ScrollTrigger.refresh(); }, [filter]);
  const [active, setActive] = useState(null);
  const preview = useRef(null), list = useRef(null);
  useEffect(() => {
    if (!matchMedia('(pointer: fine)').matches || reducedMotion()) return undefined;
    const x = gsap.quickTo(preview.current, 'x', {duration: .6, ease: 'power3.out'});
    const y = gsap.quickTo(preview.current, 'y', {duration: .6, ease: 'power3.out'});
    const move = e => { x(e.clientX); y(e.clientY); };
    const el = list.current;
    el.addEventListener('pointermove', move);
    return () => el.removeEventListener('pointermove', move);
  }, []);
  const shown = active === null ? null : visible[active];
  return <section className="find st-section" id="findings" aria-labelledby="find-title">
    <div className="st-head st-pad">
      <div>
        <h2 id="find-title" className="st-display find-title" data-rise>{findings.length} published<br/><em>CVEs.</em></h2>
      </div>
      <p className="st-head-side" data-fade>{criticalCount} Critical findings across AI platforms, identity infrastructure and PHP.</p>
    </div>
    <div className="find-other st-pad">
      <p className="st-meta">December 31, 2026 · New CVE</p>
      <Go className="st-link" to="/cve/CVE-2026-162896/">OAuth2 Proxy · 9.3 Critical <Arrow/></Go>
      <p>VulnCheck credits me as one of six finders. Kyberkit traced the 91 days between the fix and the CVE. Degreed published its assessment for customers.</p>
    </div>
    <Constellation/>
    <div className="find-controls st-pad" role="group" aria-label="Filter CVEs">
      {filters.map(([name, test], i) => <button key={name} type="button" aria-pressed={filter === i} onClick={() => { setActive(null); setFilter(i); }}>
        {name} <span>{findings.filter(test).length}</span>
      </button>)}
      <span className="st-sr" role="status">{visible.length} CVEs shown</span>
    </div>
    <ol className="find-list" ref={list} onPointerLeave={() => setActive(null)}>
      {visible.map((f, i) => <li key={f.id} style={{'--accent': themeOf(f).accent}}>
        <Go to={`/cve/${f.id}/`} className={`find-row st-pad${active === i ? ' is-active' : ''}`} onPointerEnter={() => setActive(i)} onFocus={() => setActive(i)} onBlur={() => setActive(null)}>
          <span className="find-n st-meta">{String(findings.indexOf(f) + 1).padStart(2, '0')}</span>
          <span className="find-product st-display">{f.product}</span>
          <span className="find-what"><span>{f.title}</span><small className="st-meta">{f.id}{f.flags.length ? ` · ${f.flags.join(' · ')}` : ''}</small></span>
          <span className="find-score"><b>{f.score ?? 'n/a'}</b><small className="st-meta">{f.severity}</small></span>
          <Arrow/>
        </Go>
      </li>)}
    </ol>
    <div className={`find-preview${shown ? ' is-on' : ''}`} ref={preview} style={shown ? {'--accent': themeOf(shown).accent} : undefined} aria-hidden="true">
      {shown && <div className="find-card" key={shown.id}>
        <span className="st-meta">{themeOf(shown).label}</span>
        <Glyph family={shown.family}/>
        <strong>{shown.id}</strong>
      </div>}
    </div>
  </section>;
}

function Recognition() {
  const root = useRef(null);
  useEffect(() => {
    if (reducedMotion()) return undefined;
    const ctx = gsap.context(() => {
      gsap.fromTo('.rec-word span', {xPercent: (i) => (i ? -8 : 8)}, {xPercent: (i) => (i ? 6 : -6), ease: 'none', scrollTrigger: {trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true}});
    }, root);
    return () => ctx.revert();
  }, []);
  const rows = [
    ['2026', 'Pwnie Awards nominee', 'Best Server-Side / Cloud Bug, for the Langflow research', 'https://news.risky.biz/risky-bulletin-pwnie-awards-2026-winners/'],
    ['2026', 'S4E’s top AI vulnerabilities', 'Langflow ranked second among ten AI vulnerabilities', 'https://s4e.io/blog/top-10-ai-vulnerabilities-2026'],
    ['2026', 'Detectify’s annual ranking', 'Langflow ranked fourth among 15 vulnerabilities', 'https://detectify.com/vulnerability-intel-report-2026'],
    ['2026', 'CISA Known Exploited Vulnerabilities', 'CVE-2026-33017 added to the federal catalog', sources.kev],
    ['2026', 'NIST accepted my mapping', 'OWASP LLM Top 10 to CSF 2.0 · Final entry in the OLIR catalog', 'https://csrc.nist.gov/projects/olir/informative-reference-catalog/details?referenceId=198'],
    ['2026', 'Kamailio contributor', 'Security review of the SIP server', 'https://github.com/kamailio/kamailio-credits/pull/31'],
    ['2026', 'RSA Conference speaker', 'Preparing for AI-native incidents', 'https://www.rsaconference.com/experts/aviral'],
    ['2025', 'RSA Security Scholar', 'RSA Conference', scholarProfile],
    ['', 'OSCP · CCSK v5 · CEH Practical', 'OffSec, Cloud Security Alliance and EC-Council', '/resume.pdf'],
    ['', 'Cybersecurity Innovator of the Year', 'BSides Bangalore', '/resume.pdf'],
  ];
  return <section className="rec st-section" id="recognition" ref={root} aria-labelledby="rec-title">
    <div className="rec-word st-display" aria-hidden="true"><span>Pwnie Awards</span><span>2026 Nominee</span></div>
    <div className="rec-body st-pad">
      <div>
        <p className="st-meta" data-fade>Recognition</p>
        <h2 id="rec-title" className="st-lead" data-rise>Nominated for a Pwnie Award in 2026, in the Best Server-Side / Cloud Bug category, for the Langflow finding.</h2>
        <p className="rec-note st-meta" data-fade>Langflow · CVE-2026-33017 · CVSS 9.3</p>
      </div>
      <ul className="rec-list">
        {rows.map(([year, name, detail, href]) => <li key={name} data-fade>
          <a href={href} target="_blank" rel="noopener noreferrer">
            <span className="st-meta">{year || '·'}</span><strong>{name}</strong><span>{detail}</span><Arrow/>
          </a>
        </li>)}
      </ul>
    </div>
    <PressRoom/>
    <div className="rec-body st-pad">
      <div>
        <p className="st-meta" data-fade>Selected coverage</p>
        <h2 className="st-lead" data-rise>Interviews and named coverage.</h2>
      </div>
      <ul className="rec-list">
        {media.map(({year, outlet, detail, url}) => <li key={url} data-fade>
          <a href={url} target="_blank" rel="noopener noreferrer" data-cursor="Read">
            <span className="st-meta">{year}</span><strong>{outlet}</strong><span>{detail}</span><Arrow/>
          </a>
        </li>)}
      </ul>
    </div>
    <CoverageLibrary/>
  </section>;
}

function Archive() {
  const root = useRef(null);
  const [count, setCount] = useState(null);
  useEffect(() => { import('../data/exploits').then(m => setCount(m.exploits.length)).catch(() => {}); }, []);
  useEffect(() => {
    if (reducedMotion()) return undefined;
    const ctx = gsap.context(() => {
      gsap.fromTo('.arc-media', {clipPath: 'inset(14% 10% 14% 10%)'}, {clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: {trigger: root.current, start: 'top 90%', end: 'top 25%', scrub: true}});
      gsap.fromTo('.arc-media img', {scale: 1.25, yPercent: -6}, {scale: 1.05, yPercent: 6, ease: 'none', scrollTrigger: {trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true}});
    }, root);
    return () => ctx.revert();
  }, []);
  return <section className="arc" ref={root} aria-labelledby="arc-title">
    <Go to="/exploits/" className="arc-link" cursor="Enter">
      <div className="arc-media"><img src="/editorial/exploits-silicon.webp" alt="" width="1536" height="1024" loading="lazy"/></div>
      <div className="arc-content st-pad">
        <p className="st-meta"><b>Research archive</b>{count ? ` · ${count} analyses` : ''}</p>
        <h2 id="arc-title" className="st-display" data-rise>Exploits<br/><em>and analysis.</em></h2>
        <div className="arc-foot"><p>{researchTools}</p><span className="st-link"><span>Open the archive</span><Arrow/></span></div>
      </div>
    </Go>
  </section>;
}

function Speaking() {
  const names = [...new Set(speaking.map(s => s.conference.replace(/ 20\d\d$/, '')))];
  return <section className="talk st-section" id="speaking" aria-labelledby="talk-title">
    <div className="talk-marquee" aria-hidden="true"><div className="talk-track st-display">
      {[0, 1].map(k => <div key={k}>{names.map(n => <span key={n}>{n}<i/></span>)}</div>)}
    </div></div>
    <Stage/>
    <div className="talk-body st-pad">
      <div className="talk-intro">
        <p className="st-meta" data-fade>Speaking</p>
        <h2 id="talk-title" className="st-lead" data-rise>{speaking.length} conference talks since 2024, from BSides Las Vegas to RSA Conference.</h2>
        <Ext href={sources.speaker}>Speaker profile</Ext>
      </div>
      <ul className="talk-list">
        {speaking.map(s => <li key={s.id} data-fade><span className="st-meta">{s.year}</span><span className="talk-conf">{s.conference}</span><span className="talk-title">{s.title}</span></li>)}
      </ul>
    </div>
  </section>;
}

function Experience() {
  const root = useRef(null);
  useEffect(() => {
    if (reducedMotion()) return undefined;
    const ctx = gsap.context(() => {
      gsap.fromTo('.exp-photo', {clipPath: 'inset(10% 6% 10% 6%)'}, {clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: {trigger: '.exp-photo', start: 'top 92%', end: 'top 30%', scrub: true}});
      gsap.fromTo('.exp-photo .campus-art', {scale: 1.22, yPercent: -7}, {scale: 1.04, yPercent: 7, ease: 'none', scrollTrigger: {trigger: '.exp-photo', start: 'top bottom', end: 'bottom top', scrub: true}});
      gsap.fromTo('.exp-word', {xPercent: 0}, {xPercent: 9, ease: 'none', scrollTrigger: {trigger: '.exp-photo', start: 'top bottom', end: 'bottom top', scrub: true}});
    }, root);
    return () => ctx.revert();
  }, []);
  const roles = [
    ['June 2025 to now', 'Amazon', 'Security Engineer, Ads Product Security', 'Sunnyvale, California'],
    ['2023 to 2024', 'Penn State University', 'Teaching Assistant, red teaming and CTFs', 'State College, Pennsylvania'],
    ['2022 to 2023', 'Six security internships', 'Malware reverse engineering, secure DevOps, governance and risk', 'Several firms'],
  ];
  return <section className="exp st-section" id="experience" ref={root} aria-labelledby="exp-title">
    <div className="st-head st-pad">
      <div><p className="st-meta" data-fade>Work experience</p><h2 id="exp-title" className="st-display" data-rise>Product<br/><em>security.</em></h2></div>
      <p className="st-head-side" data-fade>I lead security reviews for Amazon Ads across hundreds of services, from cloud infrastructure to AI agents.</p>
    </div>
    <div className="exp-feature st-pad">
      <figure className="exp-photo">
        <CampusArt/>
        <span className="exp-word st-display" aria-hidden="true">Amazon</span>
        <figcaption><strong>Security Engineer</strong><span>Ads Product Security · Sunnyvale, California · June 2025 to present</span></figcaption>
      </figure>
    </div>
    <div className="exp-scope st-pad">
      <h3 className="st-lead">What I do at Amazon</h3>
      <div>
        {amazonWork.map(text => <p key={text}>{text}</p>)}
      </div>
    </div>
    <ul className="exp-list st-pad">
      {roles.map(([when, org, role, where]) => <li key={org} data-fade><span className="st-meta">{when}</span><strong className="st-display">{org}</strong><span className="exp-role">{role}<small>{where}</small></span></li>)}
    </ul>
    <div className="st-pad exp-more" data-fade><Ext href="/resume.pdf">Full experience in the resume</Ext></div>
  </section>;
}

function Education() {
  const root = useRef(null);
  useEffect(() => {
    if (reducedMotion()) return undefined;
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.edu-card').forEach(card => {
        gsap.fromTo(card.querySelector('.edu-img'), {clipPath: 'inset(0% 0% 100% 0%)'}, {clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'expo.inOut', scrollTrigger: {trigger: card, start: 'top 82%', once: true}});
        gsap.fromTo(card.querySelector('img'), {scale: 1.25, yPercent: -6}, {scale: 1.06, yPercent: 6, ease: 'none', scrollTrigger: {trigger: card, start: 'top bottom', end: 'bottom top', scrub: true}});
      });
    }, root);
    return () => ctx.revert();
  }, []);
  const schools = [
    {year: '2025', name: 'Penn State', full: 'The Pennsylvania State University', degree: 'Master of Science, Cybersecurity Analytics and Operations', note: '4.0 GPA · May 2025. I taught red teaming and capture-the-flag exercises as a teaching assistant.', img: '/editorial/penn-state.webp', alt: 'Old Main at Penn State at sunset'},
    {year: '2023', name: 'Amity', full: 'Amity University', degree: 'Bachelor of Technology, Computer Science', note: 'Graduated in July 2023.', img: '/editorial/amity.webp', alt: 'Amity University campus at sunset'},
  ];
  return <section className="edu st-section st-pad" id="education" ref={root} aria-labelledby="edu-title">
    <div className="st-head">
      <div><p className="st-meta" data-fade>Education</p><h2 id="edu-title" className="st-display" data-rise>The<br/><em>foundations.</em></h2></div>
      <p className="st-head-side" data-fade>From computer science to security research.</p>
    </div>
    <div className="edu-grid">
      {schools.map(s => <article className="edu-card" key={s.name}>
        <div className="edu-img"><img src={s.img} alt={s.alt} width="1672" height="941" loading="lazy"/><span className="edu-year st-display" aria-hidden="true">{s.year}</span></div>
        <div className="edu-copy" data-fade>
          <span className="st-meta">{s.full}</span>
          <h3 className="st-display">{s.name}</h3>
          <p className="edu-degree">{s.degree}</p>
          <p>{s.note}</p>
          {s.year === '2025' && <Ext href={scholarProfile}>Penn State profile</Ext>}
        </div>
      </article>)}
    </div>
  </section>;
}

function Arena() {
  return <section className="arena st-section st-pad" id="hackthebox" aria-labelledby="arena-title">
    <div className="st-head">
      <div><h2 id="arena-title" className="st-display" data-rise>Hack<br/><em>The Box.</em></h2></div>
      <p className="st-head-side" data-fade>My peak rank was #34 worldwide and #10 in the US. The live profile below shows my current standing.</p>
    </div>
    <a className="arena-card" href={htbProfile} target="_blank" rel="noopener noreferrer" data-fade data-cursor="Profile">
      <img src="https://raw.githubusercontent.com/Aviral2642/Aviral2642/main/assets/htb.svg" alt="AviralxRoot’s Hack The Box statistics: rank, machines, challenges and category progress. The card shows when it was last updated." width="1200" loading="lazy"/>
    </a>
    <div className="arena-foot" data-fade><p className="st-meta">Refreshed automatically every six hours · the last update is shown on the card</p><Ext href={htbProfile}>View my HTB profile</Ext></div>
  </section>;
}

function About() {
  return <section className="about st-section st-pad" id="about" aria-labelledby="about-title">
    <div className="about-top">
      <h2 id="about-title" className="st-display" data-rise>About<br/><em>me.</em></h2>
    </div>
    <div className="about-grid">
      <p className="st-lead about-lead" data-read>I’m Aviral. By day I work in Ads Product Security at Amazon. On my own time I read source code until a system stops behaving the way its documentation says it should.</p>
      <div className="about-copy">
        <p className="st-copy" data-fade>I work across identity systems, web servers and AI infrastructure. The questions stay simple. Who does the system think you are? What can you do with that trust?</p>
        <div className="about-links" data-fade>
          <Ext href={gcve}>GCVE researcher credits</Ext><Ext href="/resume.pdf">Full background</Ext><Ext href={linkedin}>LinkedIn</Ext><Ext href={github}>GitHub</Ext>
        </div>
      </div>
    </div>
    <div className="skill-head" data-fade><span className="st-meta"><b>Expertise and practice</b></span><span className="st-meta">{String(skills.length).padStart(2, '0')} areas</span></div>
    <ul className="skill-grid">
      {skills.map((k, i) => <li key={k.id} data-fade><span className="st-meta">{String(i + 1).padStart(2, '0')}</span><strong>{k.title}</strong><p>{k.description}</p></li>)}
    </ul>
  </section>;
}

function Writing() {
  const channels = [
    ['Medium', 'First-person accounts of my research', 'https://medium.com/@aviral23'],
    ['HackerNoon', 'Security writing for a wider audience', 'https://hackernoon.com/u/aviralxroot'],
    ['Scholar', 'Research profile and citations', scholar],
  ];
  return <section className="write st-section st-pad" id="writing" aria-labelledby="write-title">
    <div className="st-head">
      <div><h2 id="write-title" className="st-display" data-rise>Papers &amp;<br/><em>writing.</em></h2></div>
      <p className="st-head-side" data-fade>{blogPosts.length} articles and {research.length} selected works, including conference papers, workshop research and preprints. {academicService}</p>
    </div>
    <Papers/>
    <ul className="write-channels">
      {channels.map(([name, note, href]) => <li key={name} data-fade><a href={href} target="_blank" rel="noopener noreferrer" data-cursor="Read"><span className="st-display">{name}</span><span>{note}</span><Arrow/></a></li>)}
    </ul>
    <div className="write-lists">
      <details data-fade><summary>All articles · {blogPosts.length}<span aria-hidden="true">+</span></summary><ul>{blogPosts.map(b => <li key={b.id}><a href={b.url} target="_blank" rel="noopener noreferrer">{b.title}<small> · {b.publication}</small></a></li>)}</ul></details>
      <details data-fade><summary>Selected works · {research.length}<span aria-hidden="true">+</span></summary><ul>{research.map(r => <li key={r.id}><a href={r.pdfUrl} target="_blank" rel="noopener noreferrer">{r.title}<small> · {r.venue}</small></a></li>)}</ul></details>
      <details data-fade><summary>Independent disclosures · 3<span aria-hidden="true">+</span></summary><ul>
        <li><a href={xgboost.article} target="_blank" rel="noopener noreferrer">XGBoost<small> · research and disclosure account</small></a></li>
        <li><a href="https://github.com/google/sentencepiece/pull/1207" target="_blank" rel="noopener noreferrer">SentencePiece<small> · my merged C++ patch</small></a></li>
        <li><a href={github} target="_blank" rel="noopener noreferrer">vLLM LoRA<small> · independent research, no CVE assignment claimed</small></a></li>
      </ul></details>
    </div>
  </section>;
}

export function Contact() {
  const cta = useRef(null);
  useEffect(() => magnetic(cta.current, .12), []);
  return <section className="contact" id="contact" aria-labelledby="contact-title">
    <div className="contact-inner st-pad">
      <p className="st-meta">Hiring for product security, AI security or vulnerability research?</p>
      <h2 id="contact-title"><a ref={cta} className="contact-cta st-display" href={linkedin} target="_blank" rel="noopener noreferrer" data-cursor="LinkedIn" aria-label="Let’s talk. Connect with me on LinkedIn"><span>Let’s</span><span>talk<Arrow/></span></a></h2>
      <div className="contact-links"><Ext href={linkedin}>LinkedIn</Ext><Ext href={github}>GitHub</Ext><a href="/resume.pdf" download="Aviral-Srivastava-Resume.pdf" className="st-link">Download résumé<Arrow down/></a></div>
    </div>
    <footer className="st-foot"><span>Aviral Srivastava © {new Date().getFullYear()}</span><span>Independent work. Personal views.</span><a href="/editorial/credits.txt">Credits</a></footer>
  </section>;
}

export default function Home() {
  const root = useRef(null);
  const {ready} = useOutletContext();
  usePageMotion(root, [ready], ready);
  useEffect(() => {
    if (!ready || reducedMotion()) return undefined;
    const ctx = gsap.context(() => {
      // Only lean type that's in view. Reset on the last scroll tick too.
      for (const node of root.current.querySelectorAll('.hero-name,.rec-word,.find-title,.talk-track')) {
        const lean = gsap.quickTo(node, 'skewX', {duration:.4, ease:'power3.out'});
        const settle = gsap.delayedCall(.075, () => lean(0)).pause();
        ScrollTrigger.create({trigger:node,start:'top bottom',end:'bottom top',onUpdate:self=>{
          lean(gsap.utils.clamp(-3.5,3.5,-self.getVelocity()*.0012));
          settle.restart(true);
        }});
      }
    },root);
    return () => ctx.revert();
  },[ready]);
  useEffect(() => {
    document.title = HOME_TITLE;
    const idle = window.requestIdleCallback || (fn => setTimeout(fn, 2500));
    idle(() => preloadCase().catch(() => {}));
    const refresh = () => ScrollTrigger.refresh();
    const details = root.current.querySelectorAll('details');
    details.forEach(d => d.addEventListener('toggle', refresh));
    return () => details.forEach(d => d.removeEventListener('toggle', refresh));
  }, []);
  return <main id="main" ref={root} className="home">
    <SurfaceArt/>
    <Hero ready={ready}/>
    <Flagship/>
    <March/>
    <LongLived/>
    <Impact/>
    <Credits/>
    <Findings/>
    <Recognition/>
    <Experience/>
    <Standards/>
    <Gallery projects={projects} notes={projectNotes}/>
    <Archive/>
    <Speaking/>
    <Education/>
    <Arena/>
    <About/>
    <Writing/>
    <Contact/>
  </main>;
}
