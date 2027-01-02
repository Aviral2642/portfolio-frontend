import Scrubber from './Scrubber';
import {useEffect, useRef, useState} from 'react';
import {Go, Arrow} from './Shell';
import Glyph from './Glyph';
import {findingIndex, themeOf} from './data/findingIndex';
import './constellation.css';

// Positions are editorial. Connections represent a shared infrastructure class
// or security topic. The case index supplies every link, title, score and hue.
const atlas = {
  33017: ['AI platforms', 23, 36],
  162896: ['Identity services', 77, 39],
  160086: ['Identity services', 61, 27],
  135115: ['Identity services', 80, 13],
  121991: ['Web servers', 91, 41, 'Apache SSL'],
  141404: ['Web servers', 78, 67, 'Apache H2'],
  129289: ['Web servers', 61, 85, 'PHP-FPM'],
  115563: ['MCP clients', 41, 12, 'MCP Python'],
  104850: ['MCP clients', 58, 55, 'MCP TS'],
  69258: ['AI platforms', 10, 63],
  73081: ['Automation', 25, 84, 'AP Build'],
  73083: ['Automation', 42, 78, 'AP V8'],
  73084: ['Automation', 40, 49, 'AP OAuth'],
  53923: ['AI platforms', 8, 13],
  32628: ['AI platforms', 24, 10],
};
const points = findingIndex.map((item, i) => {
  const [infrastructure, x, y, name = item.product] = atlas[item.id.split('-').pop()];
  return {...item, ...themeOf(item), i, x, y, name, infrastructure};
});
const edges = points.flatMap(a => points.filter(b => b.i > a.i &&
  (b.family === a.family || b.infrastructure === a.infrastructure)).map(b => [a.i, b.i]));
const facets = [['infrastructure', 'Infrastructure'], ['label', 'Topic'], ['severity', 'Impact']];
const mo = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
const mobileOrder = [12,13,6,0,11,1,8,7,2,9,10,3,5,4,14];
const small = points.map(({i}) => {
  const n = mobileOrder.indexOf(i);
  return {x: 16 + n%3*34, y: 8 + Math.floor(n/3)*19 + (n%3 === 1 ? 3 : 0)};
});

function SculptureCanvas({active, visible, paused, narrow}) {
  const canvas = useRef(null);
  const update = useRef(null);
  useEffect(() => {
    const element = canvas.current, stage = element.parentNode;
    const slots = Array.from(stage.querySelectorAll('.star-object'));
    let alive = true, onscreen = false, renderer, boxes, frame, scene;
    let previous = 0, clock = 0, tilt = 0;
    function tick(now) {
      frame = 0;
      if (!onscreen || !renderer || !scene) return;
      const delta = now - previous;
      if (boxes && !scene.paused && delta < 33) {
        frame = requestAnimationFrame(tick);
        return;
      }
      if (!boxes) {
        const rect = stage.getBoundingClientRect();
        const dpr = Math.min(2, window.devicePixelRatio || 1, 2600 / rect.width);
        const pixels = n => Math.round(dpr * n);
        // Assigning canvas dimensions invalidates the GPU buffers even if the
        // size is unchanged, so keep them intact across focus changes.
        if (element.width !== pixels(rect.width)) element.width = pixels(rect.width);
        if (element.height !== pixels(rect.height)) element.height = pixels(rect.height);
        boxes = slots.map(slot => {
          const b = slot.getBoundingClientRect();
          return [b.left-rect.left, rect.bottom-b.bottom, b.width, b.height].map(pixels);
        });
      }
      if (!scene.paused) clock += Math.min(delta, 50) / 1000;
      previous = now;
      renderer.draw(boxes, scene.active, scene.visible, clock, scene.paused ? 0 : tilt);
      if (!stage.classList.contains('is-sculpted')) stage.classList.add('is-sculpted');
      if (!scene.paused) frame = requestAnimationFrame(tick);
    }
    const redraw = () => {
      boxes = null;
      if (onscreen && !frame) frame = requestAnimationFrame(tick);
    };
    update.current = value => { scene = value; redraw(); };
    const move = e => { tilt = e.clientX / window.innerWidth - .5; };
    const lost = () => { stage.classList.remove('is-sculpted'); renderer = null; };
    element.addEventListener('webglcontextlost', lost);
    stage.addEventListener('pointermove', move);
    const resize = new ResizeObserver(redraw);
    resize.observe(stage);
    resize.observe(slots[0]);
    const observer = new IntersectionObserver(([entry]) => {
      onscreen = entry.isIntersecting;
      if (onscreen) redraw();
    });
    const load = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      load.disconnect();
      import('./constellationArt').then(({mountSculptures}) => {
        if (!alive) return;
        renderer = mountSculptures(element, points);
        if (renderer) observer.observe(stage);
      }).catch(lost);
    }, {rootMargin: '350px'});
    load.observe(stage);
    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      renderer?.dispose();
      stage.classList.remove('is-sculpted');
      element.removeEventListener('webglcontextlost', lost);
      stage.removeEventListener('pointermove', move);
      observer.disconnect(); load.disconnect(); resize.disconnect();
    };
  }, []);
  useEffect(() => update.current?.({active, visible, paused}), [active, visible, paused, narrow]);
  return <canvas aria-hidden="true" ref={canvas}/>;
}

function Traces({coords, active, visible}) {
  return <svg className="star-traces" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    {edges.map(([a,b]) => <line key={a+'-'+b} x1={coords[a].x} x2={coords[b].x} y1={coords[a].y} y2={coords[b].y}
      className={!visible.has(a) || !visible.has(b) ? 'dim' : a === active || b === active ? 'lit' : ''}/>)}
  </svg>;
}

export default function Constellation() {
  const section = useRef(null);
  const [compact, setCompact] = useState(false);
  const [paused, pause] = useState(false);
  const [selected, choose] = useState(0);
  const [filters, filter] = useState({});
  const [dates, setDates] = useState({});
  const month = filters.month || 12;
  const reset = () => filter({});
  useEffect(() => {
    const media = window.matchMedia('(max-width: 600px)');
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const resize = () => setCompact(media.matches);
    const preference = () => pause(motion.matches);
    resize(); preference();
    media.addEventListener('change', resize);
    motion.addEventListener('change', preference);
    // Load dates from the complete records when the reader approaches the map.
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      import('./data/findings').then(({findings}) => {
        setDates(Object.fromEntries(findings.map(f => [f.id, Number(f.published.slice(5,7))])));
      }).catch(() => setDates(null));
    }, {rootMargin: '600px'});
    observer.observe(section.current);
    return () => {
      observer.disconnect();
      media.removeEventListener('change', resize);
      motion.removeEventListener('change', preference);
    };
  }, []);

  const coords = compact ? small : points;
  const matches = points.filter(f => (!dates?.[f.id] || dates[f.id] <= month) &&
    facets.every(([key]) => !filters[key] || filters[key] === f[key])).map(f => f.i);
  const visible = new Set(matches);
  const active = visible.has(selected) ? selected : matches[0] ?? -1;
  const item = points[active];
  const prevNext = step => choose(matches[(matches.indexOf(active) + step + matches.length) % matches.length]);
  return <section className="constellation" aria-label="Interactive map of CVEs" ref={section} style={{'--star': item?.accent || 'var(--accent)'}}>
    <div className="star-controls">
      {facets.map(([key, name]) => <label key={key}><span>{name}</span>
        <select aria-label={name} value={filters[key] || ''} onChange={e => filter({...filters, [key]: e.target.value})}>
          <option value="">All {key === 'label' ? 'topics' : key === 'severity' ? 'levels' : 'systems'}</option>
          {Array.from(new Set(points.map(f => f[key]))).map(value => <option key={value}>{value}</option>)}
        </select>
      </label>)}
      {dates && <label className="star-time"><span>Through <b>{mo[month-1]} 2026</b></span>
        <Scrubber aria-label="Disclosures through month" aria-valuetext={mo[month-1] + ' 2026'}
          min="3" max="12" value={month} disabled={!Object.keys(dates).length}
          onValue={month=>filter({...filters,month})}/>
      </label>}
      <button type="button" className="star-reset" onClick={reset}>Reset</button>
    </div>
    <div className="star-stage">
      <div className="star-field">
        <Traces coords={coords} active={active} visible={visible}/>
        {points.map(({id, i, family, name, product, accent, title}) =>
          <Go key={id} to={'/cve/'+id+'/'} aria-label={product + ', ' + title + ', ' + id}
            className={'star-node' + (i === active ? ' chosen' : '') + (!visible.has(i) ? ' filtered' : '')}
            style={{left: coords[i].x+'%', top: coords[i].y+'%', '--star': accent}}
            onPointerEnter={() => choose(i)} onFocus={() => choose(i)}>
            <span className="star-object"><Glyph family={family}/></span>
            <span className="star-name">{name}</span>
          </Go>)}
        {!item && <div className="star-empty">No matching cases.<button type="button" onClick={reset}>Show all {points.length}</button></div>}
      </div>
      <div className="star-focus">
        <div className="star-scope">
          <div className="star-object">{item && <Glyph family={item.family}/>}</div>
        </div>
        {item && <div className="star-info" aria-live="polite" aria-atomic="true">
          <p>{item.id} <span>{item.severity} {item.score}</span></p>
          <h3>{item.product}</h3>
          <div>{item.title}</div>
          <Go className="star-open" to={'/cve/'+item.id+'/'}>Open case <Arrow/></Go>
        </div>}
        <div className="star-pages">
          <button type="button" disabled={matches.length < 2} onClick={() => prevNext(-1)} aria-label="Previous case">←</button>
          <button type="button" disabled={matches.length < 2} onClick={() => prevNext(1)} aria-label="Next case">→</button>
        </div>
      </div>
      <SculptureCanvas active={active} visible={visible} paused={paused} narrow={compact}/>
    </div>
    <div className="star-key">
      <strong role="status">{matches.length} of {points.length} cases</strong>
      <span>Lines connect cases that share infrastructure or a topic.</span>
      <button type="button" onClick={() => pause(!paused)}>{paused ? 'Play motion' : 'Pause motion'}</button>
    </div>
  </section>;
}
