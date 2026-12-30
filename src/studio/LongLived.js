import Scrubber from './Scrubber';
import {useEffect, useRef, useState} from 'react';
import {Arrow, Go} from './Shell';
import {gsap} from './motion';
import './longLived.css';

import {longLived} from './data/impact';
import {releases} from './data/longLivedReleases';

const tau = 2 * Math.PI;
const samples = 144;

// Project a twisted ribbon around the time span. Every year adds one bright filament.
function ribbon(ctx, entry) {
  const {age, direction, color, fire} = entry;
  const phase = direction * 1.32;
  const rotation = phase * .46;
  const a = .26 + .19 * Math.sin(phase);
  const b = .26 * Math.cos(phase * .63);
  const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
  const curves = Array.from({length:samples+1}, () => new Float32Array(6));
  for (let i=0; i<=samples; i++) {
    const t = i * tau / samples;
    const twist = (direction > 0 ? 3 : 4) * t + phase + .28 * Math.sin(5 * t - phase);
    const base = 177 + Math.cos(2 * t + phase) * 10 + 9 * Math.sin(5 * t + phase);
    const point = curves[i];
    point[0] = Math.cos(t+rotation); point[1] = Math.sin(t+rotation);
    point[2] = Math.sin(twist); point[3] = Math.cos(twist);
    point[4] = base; point[5] = Math.sin(2*t-phase) * 23;
  }
  ctx.clearRect(-280,-280,560,560);
  const light = ctx.createLinearGradient(-165,-185,160,158);
  light.addColorStop(0, fire);
  light.addColorStop(.29, color);
  light.addColorStop(.48, '#fff');
  light.addColorStop(.67, color);
  light.addColorStop(1, fire);
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = light;
  const lines = age * 5;
  for (let j = 0; j < lines; j++) {
    const k = (j / (lines - 1)) * 2 - 1;
    const edge = j % 5 === 2;
    const width = k * 57;
    const bend = (1 - k*k) * (28 + 13 * Math.cos(phase + k * 3));
    ctx.beginPath();
    for (const point of curves) {
      const r = point[4] + width * point[3] + bend * point[2];
      const z = width * point[2] - bend * point[3] + point[5];
      const x = r * point[0], y = r * point[1] * ca - z * sa;
      const depth = r * point[1] * sa + z * ca;
      const perspective = 940 / (940 + depth * cb - x * sb);
      ctx.lineTo((x * cb + depth * sb) * perspective, y * perspective);
    }
    ctx.globalAlpha = edge ? .78 : .31;
    ctx.lineWidth = edge ? 1.15 : .68;
    ctx.stroke();
  }
  // Year marks and a small highlight on each orbit.
  ctx.fillStyle = color;
  for (let i=0; i<age; i++) {
    const angle = i * tau / age + phase * .2;
    ctx.globalAlpha = .55 + .42 * Math.sin(i + phase);
    ctx.beginPath();
    ctx.arc(Math.cos(angle)*251,Math.sin(angle)*251,2.3,0,tau);
    ctx.fill();
  }
  ctx.globalAlpha = .25;
  ctx.beginPath();
  ctx.arc(0,0,251,0,tau);
  ctx.lineWidth = .7;
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
}

function YearRing({entry, progress, onStep}) {
  const canvas = useRef(null);
  useEffect(() => {
    const el = canvas.current, layer = el.parentElement.parentElement, button = layer.parentElement;
    const ctx = el.getContext('2d');
    if (!ctx) return undefined;
    // Rasterize each filament once per actual size, then composite the
    // finished ring. No per-frame drawing, layout reads or React updates.
    const resize = new ResizeObserver(([{contentRect}])=>{
      const size = Math.min(1100, Math.round(contentRect.width * Math.min(devicePixelRatio,2)));
      if (!size || el.width === size && el.height === size) return;
      el.width = el.height = size;
      ctx.setTransform(size / 560, 0, 0, size / 560, size / 2, size / 2);
      ribbon(ctx,entry);
    });
    resize.observe(el);
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(layer,{rotation:-33*entry.direction},{rotation:33*entry.direction,ease:'none',
        scrollTrigger:{trigger:button,start:'top bottom',end:'bottom top',scrub:.32,
          onToggle:({isActive})=>button.classList.toggle('ll-visible',isActive)}});
      const yaw = gsap.quickTo(layer,'rotationY',{duration:.6,ease:'power3.out'});
      const pitch = gsap.quickTo(layer,'rotationX',{duration:.6,ease:'power3.out'});
      const move = e => {
        if (e.pointerType === 'touch') return;
        const box=button.getBoundingClientRect();
        yaw(26*((e.clientX-box.left)/box.width-.5));
        pitch(-26*((e.clientY-box.top)/box.height-.5));
      };
      const reset = () => { yaw(0); pitch(0); };
      button.addEventListener('pointermove',move,{passive:true});
      button.addEventListener('pointerleave',reset);
      return () => {
        button.removeEventListener('pointermove',move);
        button.removeEventListener('pointerleave',reset);
        button.classList.remove('ll-visible');
      };
    });
    return () => { resize.disconnect(); media.revert(); };
  },[entry]);
  return <div className="ll-case" style={{'--accent':entry.color, '--flare':entry.fire}}>
    <h3 className="st-display">{entry.name}</h3>
    <button type="button" className="ll-clock" onClick={onStep}
      aria-label={entry.name + ' · ' + entry.age + ' years · Show the previous release year'} data-cursor="Rewind">
      <span className="ll-orbit" aria-hidden="true">
        <span style={{rotate:(1 - progress) * entry.direction * 135 + 'deg'}}>
          <canvas ref={canvas}/>
        </span>
      </span>
      <span className="ll-age"><strong className="st-display">{entry.age}</strong><span>years</span></span>
    </button>
  </div>;
}

function CaseSummary({entry}) {
  return <article className="ll-copy" aria-label={entry.name} style={{'--accent':entry.color}}>
    <p className="st-meta">{entry.id} <b>{entry.score}</b></p>
    <p className="ll-impact">{entry.impact}</p>
    <p className="ll-credit">{entry.credit}</p>
    <div className="ll-links">
      <Go className="st-link" to={`/cve/${entry.id}/`} aria-label={`Read the ${entry.name} case`}>Read the case<Arrow/></Go>
      <a className="st-link" href={entry.href} target="_blank" rel="noopener noreferrer">{entry.source}<Arrow/></a>
    </div>
  </article>;
}

const lastYear = releases.length - 1;
const formatDay = new Intl.DateTimeFormat('en-GB',{day: 'numeric', month: 'short', timeZone: 'UTC'});

function Release({entry, project, release, fixed}) {
  return <a className="ll-release" style={{'--accent':entry.color}} href={release.url} target="_blank" rel="noopener noreferrer">
    <strong>{project} {release.version} <Arrow/></strong>
    <time dateTime={release.date}>{fixed ? 'Fixed' : 'Released'} {formatDay.format(new Date(release.date))}</time>
  </a>;
}

function History({index, setIndex}) {
  const {year, samba, php} = releases[index];
  const fixed = index === lastYear;
  return <div className="ll-history">
    <div className="ll-comparison" aria-live="polite" aria-atomic="true">
      <Release entry={longLived[0]} project="Samba" release={samba} fixed={fixed}/>
      <time className="st-display" key={year} dateTime={String(year)}>{year}</time>
      <Release entry={longLived[1]} project="PHP" release={php} fixed={fixed}/>
    </div>
    <div className="ll-years">
      <button type="button" aria-label="Previous release year" disabled={!index} onClick={() => setIndex(index-1)}>←</button>
      <div className="ll-track" style={{'--progress': 100 * index / lastYear + '%'}}>
        <div className="ll-graduations" aria-hidden="true">
          {releases.map((r,i) => <span key={r.year} className={i <= index ? 'll-elapsed' : ''}><b>{r.year}</b></span>)}
        </div>
        <Scrubber min="0" max={lastYear} step="1" value={index}
          aria-label="Compare Samba and PHP releases by year" aria-valuetext={String(year)}
          onValue={setIndex}/>
      </div>
      <button type="button" aria-label="Next release year" disabled={fixed} onClick={() => setIndex(index+1)}>→</button>
    </div>
    <p>Drag through one release per project each year. The final pair shows the fixes.</p>
  </div>;
}

export default function LongLived() {
  const [index, setIndex] = useState(lastYear);
  const rewind = () => setIndex(i => i ? i - 1 : lastYear);
  return <section id="long-lived" className="ll st-pad" aria-labelledby="ll-title">
    <h2 className="st-display" data-rise id="ll-title">A decade <em>in plain sight.</em></h2>
    <div className="ll-pair">
      {longLived.map(entry => <YearRing key={entry.id} entry={entry} progress={index / lastYear} onStep={rewind}/>)}
      <History index={index} setIndex={setIndex}/>
      {longLived.map(entry => <CaseSummary key={entry.id} entry={entry}/>)}
    </div>
  </section>;
}
