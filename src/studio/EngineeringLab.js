import Scrubber from './Scrubber';
import {useEffect, useRef, useState} from 'react';
import {Ext} from './Shell';
import {scrollTo} from './motion';
import {reviews} from './data/reviews';
import './engineeringLab.css';

const number = i => String(i + 1).padStart(2, '0');
const surface = 'M-150 0 L0 -75 150 0 0 75Z';
// Each layer names the part of the implementation covered by the same
// numbered check. The exploded model is conceptual, not an execution trace.
const layers = {
  'Graph builder': ['Stored graph', 'Public input', 'Revision lookup'],
  'Route policy': ['Public route', 'Private route', 'Visitor session'],
  'Forward auth': ['Visitor session', 'Route policy', 'Session owner'],
  'RPC identity': ['Peer credentials', 'Service identity', 'Server role'],
  'TLS callback': ['Client certificate', 'Access decision', 'Request reference'],
  'HTTP/2 stream': ['Input state', 'Stream reset', 'Peer streams'],
  'FastCGI reader': ['Request body', 'Record state', 'Connection reuse'],
  'OAuth provider': ['Issuer metadata', 'Issuer match', 'Client record'],
  'Client storage': ['Issuer binding', 'Issuer change', 'Legacy record'],
  'Flow runtime': ['Runtime state', 'Allowed overrides', 'Field policy'],
  'Build process': ['Step identifier', 'Name policy', 'Process arguments'],
  'V8 isolate': ['Module text', 'Host boundary', 'Return value'],
  'OAuth callback': ['Encoded value', 'Page template', 'Response headers'],
  'GPU dispatch': ['Count precision', 'Output tensor', 'Reference result'],
  'SQL driver': ['Table binding', 'Query result', 'Driver interface'],
};

// Each input has its own trace through the three planes. Paths have unit
// length so that the light always reaches the selected plane at the same time.
function Trace({d, active, output = false}) {
  return <>
    <path d={d} opacity={active ? .7 : .2} strokeWidth="1.4"/>
    {active && <path className={output ? 'lab-signal lab-return' : 'lab-signal'} d={d} pathLength="1"/>}
  </>;
}

function PatchDiagram({selected, select, component}) {
  const [spread, setSpread] = useState(64);
  const drag = useRef(null);
  const labels = layers[component];
  const plane = i => 218 + (i - 1) * (17 + .98 * spread);
  const port = i => 94 + i * 124;
  function start(event) {
    if (event.button !== 0 || !event.isPrimary) return;
    const svg = event.currentTarget;
    svg.setPointerCapture(event.pointerId);
    drag.current = {x: event.clientX, width: svg.getBoundingClientRect().width, spread};
  }
  function move(event) {
    const origin = drag.current;
    if (!origin || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const next = Math.round(origin.spread + (event.clientX - origin.x) * 200 / origin.width);
    setSpread(Math.max(0, Math.min(100, next)));
  }
  const root = useRef(null);
  useEffect(() => {
    const node = root.current;
    if (!window.IntersectionObserver) return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      node.classList.toggle('in-view', entry.isIntersecting);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return <div className="lab-model">
    <div className="lab-component st-meta">{component}</div>
    <div className="lab-cutaway">
    <svg className="lab-diagram" ref={root} viewBox="0 0 760 436"
      onPointerDown={start} onPointerMove={move} onLostPointerCapture={() => { drag.current = null; }}
      aria-hidden="true" fill="none" stroke="currentColor" strokeLinejoin="round">
    <defs>
      <linearGradient id="lab-plane" x1="0" x2="1" y1="0" y2="1">
        <stop stopColor="currentColor" stopOpacity=".5"/>
        <stop offset=".57" stopColor="currentColor" stopOpacity=".07"/>
        <stop offset="1" stopColor="currentColor" stopOpacity=".4"/>
      </linearGradient>
      <pattern id="lab-pins" width="12" height="12" patternUnits="userSpaceOnUse">
        <circle cx="6" cy="6" r="1.25" fill="currentColor" stroke="none"/>
      </pattern>
    </defs>
    <g opacity=".24">
      <path d="M260 12 V424 M48 218 H487 M61 110 L459 326 M61 326 L459 110" strokeDasharray="2 6"/>
      <ellipse cx="260" cy="218" rx="207" ry="181" strokeDasharray="1 7" strokeWidth="5"/>
      <ellipse cx="260" cy="218" rx="196" ry="171"/>
    </g>
    {labels.map((label, i) => <g key={label}>
      <circle cx="28" cy={port(i)} r="23" strokeOpacity={selected === i ? 1 : .3} fill={selected === i ? 'currentColor' : 'var(--bg)'}/>
      <text x="28" y={port(i) + 7} textAnchor="middle" stroke="none" fill={selected === i ? 'var(--accent-ink)' : 'var(--ink-2)'}>{number(i)}</text>
      <Trace d={`M51 ${port(i)} C89 ${port(i)} 72 ${plane(i)} 110 ${plane(i)}`} active={selected === i}/>
      <Trace d={`M410 ${plane(i)} C461 ${plane(i)} 440 ${port(i)} 491 ${port(i)}`} active={selected === i} output/>
      <circle cx="496" cy={port(i)} r="5" fill={selected === i ? 'currentColor' : 'var(--bg)'}/>
    </g>)}
    {[2, 1, 0].map(i => <g key={i} transform={`translate(260 ${plane(i)})`}>
      <g className={`lab-plane${selected === i ? ' is-selected' : ''}`}>
        <path d="M-150 0 V10 L0 85 150 10 V0 L0 75 Z" fill="var(--bg-2)"/>
        <path d="M0 75V85L150 10V0Z" fill="currentColor" fillOpacity=".25"/>
        <path d={surface} fill="var(--bg)" fillOpacity=".86"/>
        <path d={surface} fill="url(#lab-plane)"/>
        <path d={surface} transform="scale(.89)" fill="url(#lab-pins)" fillOpacity=".4"/>
        <path d="M-150 0L0 75 150 0" className="lab-edge"/>
      </g>
    </g>)}
    <g transform={`translate(260 ${plane(0)})`}>
      <g className="lab-lens">
        {Array.from({length: 12}, (_, i) => <ellipse key={i} rx="59" ry="27" cy={-i * 4} opacity={.18 + .055 * i}/>)}
        <ellipse cy="-44" rx="59" ry="27" fill="var(--bg-2)"/>
        <ellipse cy="-44" rx="50" ry="21" strokeDasharray="1 5.1" strokeWidth="4"/>
        <path d="M-23 -44L0 -55 23 -44 0 -33Z" fill="currentColor"/>
        <path d="M-10 -44L0 -49 10 -44 0 -39Z" fill="var(--bg)"/>
      </g>
    </g>
    </svg>
    {labels.map((label, i) => <button key={label} className="lab-layer" type="button"
      style={{top: (port(i) / 436 * 100) + '%'}} aria-pressed={selected === i}
      aria-controls={'lab-panel-' + i} onClick={() => select(i)}>{label}</button>)}
    </div>
    <label className="lab-spacing">
      <span>Drag to separate layers</span>
      <Scrubber min="0" max="100" aria-label="Layer separation"
        aria-valuetext={spread + '% separated'} value={spread} onValue={setSpread}/>
      <span>{spread}%</span>
    </label>
  </div>;
}

function CheckSelector({checks, selected, select}) {
  const buttons = useRef([]);
  const move = e => {
    const n = checks.length;
    const next = {
      ArrowRight: (selected + 1) % n, ArrowLeft: (selected + n - 1) % n,
      ArrowDown: (selected + 1) % n, ArrowUp: (selected + n - 1) % n,
      Home: 0, End: n - 1,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    buttons.current[next].focus();
    select(next);
  };
  return <div className="lab-choices" role="tablist" aria-label="Patch checks" onKeyDown={move}>
    {checks.map(({name}, i) =>
      <button type="button" key={name} ref={button => { buttons.current[i] = button; }} role="tab"
        id={`lab-tab-${i}`} aria-selected={i === selected} aria-controls={`lab-panel-${i}`}
        tabIndex={i === selected ? 0 : -1} onClick={() => select(i)}>
        <span>{number(i)}</span>{name}
      </button>)}
  </div>;
}

export default function EngineeringLab({finding}) {
  const [selected, select] = useState(0);
  const review = reviews[finding.id];
  // On a direct link the lazy case can mount after the shell handles its hash.
  useEffect(() => {
    if (!review || window.location.hash !== '#cv-lab') return undefined;
    const frame = requestAnimationFrame(() => {
      scrollTo('#cv-lab', {immediate: true});
    });
    return () => cancelAnimationFrame(frame);
  }, [review]);
  if (!review) return null;
  return <section className="lab st-pad" id="cv-lab" aria-labelledby="lab-title">
    <header className="lab-heading">
      <h2 className="st-display" id="lab-title" data-rise>Patch <em>review.</em></h2>
      <p>{review.invariant}</p>
    </header>
    <div className="lab-compare">
      <p><span className="st-meta">Before the fix</span>{review.before}</p>
      <p><span className="st-meta">After the fix</span>{review.after}</p>
    </div>
    <CheckSelector checks={review.checks} selected={selected} select={select}/>
    <div className="lab-stage">
      <figure className="lab-figure">
        <PatchDiagram selected={selected} select={select} component={review.component}/>
        <figcaption><span className="st-meta">Assertion · pseudocode</span>
          <code key={selected}>{review.checks[selected].assertion}</code>
        </figcaption>
      </figure>
      <div className="lab-panels">
        {review.checks.map(({name, input, expected, why}, i) =>
          <div key={name} id={`lab-panel-${i}`} role="tabpanel" tabIndex={selected === i ? 0 : -1}
            aria-labelledby={`lab-tab-${i}`} aria-hidden={selected !== i}>
            <dl>
              <dt className="st-meta">Input</dt><dd>{input}</dd>
              <dt className="st-meta">Expected behavior</dt><dd className="lab-expected">{expected}</dd>
              <dt className="st-meta">Why it matters</dt><dd>{why}</dd>
            </dl>
          </div>)}
      </div>
    </div>
    <footer className="lab-caption">
      <p>These examples describe expected behavior. No tests run on this page.</p>
      <Ext href={review.source}>{review.reference}</Ext>
    </footer>
  </section>;
}
