import {lazy, Suspense, useEffect, useRef, useState} from 'react';
import {Arrow, Ext, Go} from './Shell';
import {citations, coverage} from './data/impact';
import Response from './Response';
import Aurora from './Aurora';
import './impact.css';

const Globe = lazy(() => import('./Globe'));
const pair = n => String(n).padStart(2, '0');

function Pager({label, count, selected, select}) {
  return <div className="story-pager">
    <button aria-label={`Previous ${label}`} onClick={() => select((selected + count - 1) % count)}><Arrow/></button>
    <span className="st-meta">{pair(selected + 1)} / {pair(count)}</span>
    <button aria-label={`Next ${label}`} onClick={() => select((selected + 1) % count)}><Arrow/></button>
  </div>;
}

export function Impact() {
  const [selected, select] = useState(0);
  const [visible, setVisible] = useState(false);
  const root = useRef(null);
  const c = coverage[selected];
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setVisible(true); observer.disconnect(); }
    }, {rootMargin: '180px'});
    observer.observe(root.current);
    return () => observer.disconnect();
  }, []);
  return <section id="impact" ref={root} className="world st-section st-pad" aria-labelledby="world-title">
    <div className="world-feature">
      <div className="world-head">
        <h2 className="st-display" id="world-title" data-rise>After<br/><em>disclosure.</em></h2>
        <p>My findings have reached hospitals, universities and government agencies. Turn the globe or choose a location to read the coverage.</p>
      </div>
      <div className="world-plot">{visible && <Suspense fallback={null}><Globe selected={selected} select={select}/></Suspense>}</div>
      <div className="world-picker">
        <div className="world-places" role="group" aria-label="Coverage by publisher location">
          {coverage.map((item,i) => <button key={item.place} aria-pressed={selected === i} onClick={() => select(i)}>{item.place}</button>)}
        </div>
        <div aria-live="polite" aria-atomic="true">
          <div key={c.place} className="story-entry">
            <h3>{c.outlet} <span> / {c.product}</span></h3>
            <p>{c.detail}</p>
            <div className="world-links"><Ext href={c.url}>Read the source</Ext>
              <Go className="st-link" to={`/cve/${c.id}/`}>{c.id}<Arrow/></Go>
            </div>
          </div>
        </div>
      </div>
    </div>
    <Response/>
  </section>;
}

const creditGroups = [...new Set(citations.map(c => c.group))].map(name => ({
  name, first: citations.findIndex(c => c.group === name), count: citations.filter(c => c.group === name).length,
}));

function Excerpt({entry}) {
  return <figure className="story-entry">
    <blockquote cite={entry.url} lang={entry.lang}>“{entry.quote.split(/(Aviral Srivastava|CVE-\d+-\d+)/).map((part,i) => {
      if (part === 'Aviral Srivastava') return <span key={i}>{part}</span>;
      if (part.startsWith('CVE-')) return <bdi key={i}>{part}</bdi>;
      return part;
    })}”</blockquote>
    <figcaption>
      {entry.speaker && <strong>{entry.speaker}</strong>}
      <Ext href={entry.url}>{entry.source}</Ext><span className="st-meta">{entry.context}</span>
    </figcaption>
  </figure>;
}

export function Credits() {
  const [selected, select] = useState(0);
  const start = useRef(null);
  const c = citations[selected];
  function turn(delta) {
    select(i => (i + delta + citations.length) % citations.length);
  }
  function swipe(event) {
    if (!start.current) return;
    const {clientX,clientY} = event.changedTouches[0];
    const dx = clientX - start.current.clientX;
    const dy = clientY - start.current.clientY;
    start.current = null;
    if (Math.abs(dx) > Math.max(45, Math.abs(dy)*1.5)) turn(dx < 0 ? 1 : -1);
  }
  return <section className="credits st-pad" id="credits" aria-label="Published quotes and research credits">
    <Aurora selected={selected}/>
    <div className="credits-top"><h2 className="st-meta">In their words</h2><Pager label="credit" selected={selected} select={select} count={citations.length}/></div>
    <div className="credits-groups" role="group" aria-label="Choose a type of coverage">
      {creditGroups.map(({name,first,count}) => <button key={name} aria-pressed={name === c.group}
        onClick={() => select(first)}>{name} <sup>{pair(count)}</sup></button>)}
    </div>
    <div aria-live="polite" aria-atomic="true" className="credits-stage"
      onTouchStart={e => { start.current = e.touches.length === 1 ? e.touches[0] : null; }}
      onTouchEnd={swipe} onTouchCancel={() => { start.current = null; }}>
      <Excerpt key={c.url} entry={c}/>
    </div>
    <div className="credits-sources" role="group" aria-label="Choose a source">
      {citations.map((source,i) => source.group === c.group && <button key={source.url} onClick={() => select(i)}
        aria-pressed={i===selected} aria-label={source.label ? source.source + ' · ' + source.context : undefined}>
        {source.label || source.source}
      </button>)}
    </div>
  </section>;
}
