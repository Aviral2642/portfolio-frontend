import {memo, useEffect, useRef, useState} from 'react';
import {Arrow, Ext, Go} from './Shell';
import {outcomes, flagship} from './data/impact';
import {editions, march} from './data/stories';
import './response.css';

const [research, prevention, training, detection] = outcomes;
const press = editions.find(e => e.outlet === 'Security Buzz');

// Only these six sources concern Langflow. Tenable belongs to a separate
// disclosure and has its own origin, path and case link.
const responses = [
  {
    name: 'Maintainers', role: 'Patch', title: 'Fix merged',
    detail: 'The Langflow team merged its fix for my finding on March 13, four days before the public advisory.',
    url: 'https://github.com/langflow-ai/langflow/pull/12160', link: 'Pull request #12160',
    x: 244, y: 65, path: 'M353 203 C293 177 375 65 244 65',
  },
  {
    ...prevention, role: 'Defense', title: 'IPS coverage', link: 'Protection report',
    x: 556, y: 65, path: 'M454 212 C546 182 458 65 556 65',
  },
  {
    name: 'CISA', role: 'Government', title: 'Federal action',
    detail: 'CISA added my Langflow finding to its Known Exploited Vulnerabilities catalog on March 25. Federal civilian agencies had until April 8 to act.',
    url: march.catalog, link: 'CISA catalog',
    x: 636, y: 260, path: 'M477 276 C552 318 564 260 636 260',
  },
  {
    name: press.outlet, role: 'Press', title: 'Quoted by name',
    detail: 'Jeff Pike credited me with discovering and reporting the Langflow flaw. He quoted my assessment in his coverage of how little time teams had to patch.',
    url: press.url, link: 'Read the story',
    x: 556, y: 455, path: 'M445 321 C521 387 431 455 556 455',
  },
  {
    ...research, role: 'Investigation', title: 'An AI agent tried', link: 'Unit 42 report',
    x: 244, y: 455, path: 'M344 311 C235 333 380 455 244 455',
  },
  {
    ...training, role: 'Training', title: 'Hands-on lab', link: 'INE training',
    x: 164, y: 260, path: 'M323 242 C254 206 256 260 164 260',
  },
];
const tenable = {...detection, role: 'Detection', title: 'Nessus check', link: 'Plugin 397523'};
const apacheId = 'CVE-2026-141404';

// Irregular loops of light curl out around a dark center. The two sets of
// contours rotate independently of the fixed paths and their button labels.
function contour(layer, n) {
  const points = [];
  for (let i = 0; i < 180; i++) {
    const a = Math.PI * 2 * i / 180;
    const wobble = Math.sin(a * 3 + layer * 1.7 + n * .08) * Math.sin(a * 2 - n * .07);
    const r = 96 + n * 1.25 + (.85 * n + 7) * wobble + 7 * Math.sin(a + layer * 4);
    points.push((400 + r * Math.cos(a)).toFixed(1) + ' ' + (260 + r * Math.sin(a)).toFixed(1));
  }
  return 'M' + points.join('L') + 'Z';
}

const loops = [0,1].map(layer => Array.from({length: 24}, (_,n) => contour(layer,n)));
const Corona = memo(function Corona() {
  return <>
    <defs>
      <radialGradient id="res-star">
        <stop offset=".28" stopColor="#0c0a13"/>
        <stop offset=".365" stopColor="#733731"/>
        <stop offset=".42" stopColor="#ff9d53" stopOpacity=".6"/>
        <stop offset=".48" stopColor="#fe5822" stopOpacity=".33"/>
        <stop offset=".75" stopColor="#b13056" stopOpacity=".09"/>
        <stop offset="1" stopColor="#a24df2" stopOpacity="0"/>
      </radialGradient>
      <linearGradient id="res-flare" x1="0" x2="1" y1="0" y2=".9">
        <stop stopColor="#ffc390"/><stop offset=".44" stopColor="#ff7749"/>
        <stop offset=".72" stopColor="#ffcb97"/><stop offset="1" stopColor="#cd5087"/>
      </linearGradient>
    </defs>
    <circle cx="400" cy="260" r="246" fill="url(#res-star)"/>
    <g className="res-orbit">
      <circle cx="400" cy="260" r="173" strokeDasharray="1 8"/>
      <circle cx="400" cy="260" r="191" strokeDasharray="66 244 8 4 2 41"/>
    </g>
    {loops.map((layer,i) => <g key={i} className={'res-flare res-wind-' + i}>
      {layer.map((path,n) => <path d={path} key={n} opacity={.8 - n * .027}/>)}
    </g>)}
    <circle cx="400" cy="260" r="84" fill="#100d17" stroke="#ffd089" strokeOpacity=".65"/>
  </>;
});

function Trace({path, selected, order, follow}) {
  return <g className={selected ? 'res-line res-lit' : 'res-line'} style={{'--delay': order * .13 + 's'}}>
    <path className="res-beam" d={path} pathLength="1"/>
    <path className="res-spark" d={path} pathLength="1"/>
    <path className="res-target" d={path} pathLength="1" onClick={follow}/>
  </g>;
}

function Branch({item, selected, choose, style, className = ''}) {
  return <button type="button" className={'res-branch ' + className} style={style}
    aria-pressed={selected === item} aria-controls="response-story" onClick={() => choose(item)}>
    <strong>{item.name}</strong>
    <span className="st-meta">{item.role}</span>
  </button>;
}

export default function Response() {
  const root = useRef(null);
  const [selected, choose] = useState(responses[4]);
  const isApache = selected === tenable;
  const id = isApache ? apacheId : flagship.id;
  useEffect(() => {
    const el = root.current;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) el.classList.add('res-drawn');
      el.classList.toggle('res-playing', entry.isIntersecting);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return <section id="response" className="res" ref={root} aria-labelledby="response-title">
    <header>
      <h3 className="st-display" id="response-title">Who <em>responded.</em></h3>
      <p>Choose a name to see what changed after my report.</p>
    </header>
    <div className="res-layout">
      <div className="res-map">
        <div className="res-system" role="group" aria-label="Responses to my Langflow report">
          <svg aria-hidden="true" className="res-art" viewBox="0 0 800 520">
            {responses.map((item,i) => <Trace key={item.name} path={item.path} selected={selected === item} order={i} follow={() => choose(item)}/>)}
            <Corona/>
          </svg>
          <span className="res-sun st-display">Langflow</span>
          {responses.map(item => <Branch key={item.name} item={item} choose={choose} selected={selected}
            className={item.x < 400 ? 'res-west' : 'res-east'}
            style={{top: item.y / 520 * 100 + '%', width: Math.min(item.x,800-item.x) / 8 + '%'}}/>)}
        </div>
        <div className="res-apache" role="group" aria-label="Response to my Apache HTTP Server report">
          <span className="st-display">Apache HTTP/2</span>
          <svg aria-hidden="true" className="res-art" viewBox="0 0 400 70" preserveAspectRatio="none">
            <Trace path="M0 35 C94 35 97 6 140 35 S240 35 274 35 H400" selected={isApache} order={6} follow={() => choose(tenable)}/>
          </svg>
          <Branch item={tenable} choose={choose} selected={selected} className="res-east"/>
        </div>
      </div>
      <div id="response-story" className={'res-story' + (isApache ? ' res-blue' : '')} aria-live="polite" aria-atomic="true">
        <div className="story-entry" key={selected.name}>
          <p className="st-meta">{isApache ? 'Apache HTTP Server' : 'Langflow'} · {selected.name} · {selected.role}</p>
          <h4 className="st-display">{selected.title}</h4>
          <p>{selected.detail}</p>
          <div className="world-links">
            <Ext href={selected.url}>{selected.link}</Ext>
            {selected.url === march.catalog && <Ext href={march.record}>Dated entry</Ext>}
            <Go className="st-link" to={'/cve/' + id + '/'}>{id}<Arrow/></Go>
          </div>
        </div>
      </div>
    </div>
  </section>;
}
