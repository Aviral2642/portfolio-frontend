import {useEffect, useRef, useState} from 'react';
import {Arrow, Ext, Go} from './Shell';
import {editions} from './data/stories';
import {gsap, reducedMotion, ScrollTrigger} from './motion';
import './pressRoom.css';

// Line engraving on each clipping. The point on a rolling circle traces
// a different rosette for each edition.
function Engraving({index}) {
  const lobes = [6, 3, 5, 7, 4][index % 5];
  return <svg viewBox="-160 -160 320 320" aria-hidden="true" fill="none" stroke="currentColor">
    <defs>
      <pattern id="pr-dots" width="5" height="5" patternUnits="userSpaceOnUse">
        <circle r="1.05" cx="2" cy="2" stroke="none" fill="currentColor"/>
      </pattern>
    </defs>
    <circle r="146" strokeWidth=".5" strokeDasharray="1 3"/>
    <circle r="135" stroke="none" fill="url(#pr-dots)"/>
    <path d="M-158 0h316M0 -158v316" strokeWidth=".4"/>
    <g>
      {Array.from({length:86},(_,i)=>{
        const a=i*Math.PI/43;
        const offset=70+14*Math.sin(lobes*a);
        return <ellipse key={i} cx={offset} rx={55} ry={28+22*Math.sin(lobes*a)} transform={'rotate('+a*180/Math.PI+')'} strokeWidth={i%4===0?2:1}/>;
      })}
    </g>
    <circle r="23" strokeWidth="1.7" fill="var(--newsprint)"/>
    <path d="M-11 0H11M0 -11V11" strokeWidth="3"/>
  </svg>;
}

const format = new Intl.DateTimeFormat('en-US', {year:'numeric',month:'short',day:'numeric',timeZone:'UTC'});
export default function PressRoom() {
  const root = useRef(null), start = useRef(null);
  const [index, select] = useState(0);
  const item = editions[index];
  useEffect(()=>{
    const observer=new ResizeObserver(()=>ScrollTrigger.refresh());
    observer.observe(root.current);
    return ()=>observer.disconnect();
  },[]);
  useEffect(()=>{
    if (reducedMotion()) return undefined;
    const ctx = gsap.context(()=>{
      gsap.fromTo('.pr-stack',{rotateZ:-6,rotateX:22,yPercent:15},{rotateZ:0,rotateX:0,yPercent:0,ease:'none',scrollTrigger:{trigger:root.current,start:'top bottom',end:'top 20%',scrub:.42}});
      gsap.fromTo('.pr-print',{rotation:-40},{rotation:42,ease:'none',scrollTrigger:{trigger:root.current,start:'top bottom',end:'bottom top',scrub:.5}});
    },root);
    return ()=>ctx.revert();
  },[]);
  function turn(by) { select(i=>(i+by+editions.length)%editions.length); }
  function drag(e) {
    if (!e.isPrimary || e.button!==0 || e.target.closest('a')) return;
    start.current=e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function move(e) {
    if (start.current===null || !e.isPrimary || reducedMotion()) return;
    e.currentTarget.style.setProperty('--drag', gsap.utils.clamp(-18,18,(e.clientX-start.current)*.06)+'deg');
  }
  function drop(e) {
    if (start.current===null || !e.isPrimary) return;
    const dx=e.clientX-start.current;
    start.current=null;
    e.currentTarget.style.removeProperty('--drag');
    if(e.type==='pointerup' && Math.abs(dx)>42) turn(dx<0 ? 1:-1);
  }
  return <section ref={root} className="pr-room st-pad" id="press" aria-label="Press room" aria-roledescription="carousel"
    onKeyDown={e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();turn(e.key==='ArrowLeft'?-1:1);}}}>
    <div className="pr-head">
      <h2 className="st-display">In print<em>.</em></h2>
      <div className="pr-buttons">
        <button type="button" aria-label="Previous clipping" onClick={()=>turn(-1)}><Arrow/></button>
        <span className="st-meta">0{index+1} / 0{editions.length}</span>
        <button type="button" aria-label="Next clipping" onClick={()=>turn(1)}><Arrow/></button>
      </div>
    </div>
    <div className="pr-stack" style={{'--dye':item.ink}} onPointerDown={drag} onPointerMove={move} onPointerUp={drop} onPointerCancel={drop}>
      <div className="pr-leaf" aria-live="polite" aria-atomic="true">
        <article className="pr-sheet" data-cursor="Swipe">
          <div className="pr-mast"><time dateTime={item.date}>{format.format(new Date(item.date))}</time><strong>{item.outlet}</strong><span>{item.subject}</span></div>
          <div className="pr-article">
            <div className="pr-print"><Engraving index={index}/></div>
            <div className="pr-text" key={index}>
              <h3>{item.title.split(/(CVE-\d+-\d+)/).map((part,i) => i%2 ? <bdi key={i}>{part}</bdi> : part)}</h3>
              <div className="pr-by">{item.byline}</div>
              {item.summary ? <p className="pr-summary">{item.summary}</p> : <>
                <blockquote cite={item.url}>{item.quote}</blockquote>
                <p>{item.attribution}</p>
              </>}
            </div>
          </div>
          <div className="pr-foot">{item.caseId ? <Go to={`/cve/${item.caseId}/`}>{item.caseId}</Go> : <span>Selected coverage · 2026</span>}<Ext href={item.url} data-cursor="Read">Read original</Ext></div>
        </article>
      </div>
    </div>
    <div className="pr-picker" role="group" aria-label="Choose a clipping">
      {editions.map((r,i)=><button key={r.url} type="button" aria-pressed={index===i} onClick={()=>select(i)}>
        {r.outlet}{r.outlet === 'The Hacker News' && ' · ' + r.subject}
      </button>)}
    </div>
  </section>;
}
