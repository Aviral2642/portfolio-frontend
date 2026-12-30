import Scrubber from './Scrubber';
import {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {Ext} from './Shell';
import {gsap, reducedMotion} from './motion';
import {march, clockStart, clockMinutes} from './data/stories';
import './moments.css';

function timeAt(minute) {
  const iso = new Date(clockStart + minute * 60000).toISOString();
  return iso.slice(8,10) + ' MAR · ' + iso.slice(11,16) + ' UTC';
}

// Only the two endpoints are observations. The moving dial measures elapsed
// minutes between them, without inventing intermediate incidents.
export function DisclosureClock() {
  const [minute, setMinute] = useState(clockMinutes);
  const [playing, play] = useState(() => !reducedMotion());
  const startFrom = useRef(0);
  useEffect(() => {
    if (!playing) return undefined;
    const state = {minute: startFrom.current};
    const motion = gsap.to(state, {
      minute: clockMinutes, duration: 8 * (1 - state.minute / clockMinutes), ease: 'none',
      onUpdate: () => setMinute(Math.floor(state.minute)),
      onComplete: () => play(false),
    });
    return () => motion.kill();
  }, [playing]);
  const fraction = minute / clockMinutes;
  const position = (minute === clockMinutes ? 'First attempt observed' : minute === 0 ? 'Advisory published' : 'Time since disclosure');
  const span = String(Math.floor(minute / 60)).padStart(2,'0') + ':' + String(minute % 60).padStart(2,'0');
  return <div className="event-clock">
    <svg viewBox="-150 -150 300 300" aria-hidden="true">
      <circle r="139" fill="none" stroke="#ffffff36"/>
      <circle r="139" fill="none" stroke="currentColor" strokeWidth="1.4" pathLength="1" strokeDasharray={fraction + ' 1'} transform="rotate(-90)"/>
      {Array.from({length:100},(_,i) => <path key={i} transform={`rotate(${3.6*i})`} d={i%5 ? 'M0 -133v3':'M0 -133v9'} stroke="currentColor" opacity={i/100 <= fraction ? 1:.35}/>)}
      <circle r="3.6" cy="-139" fill="#fff" transform={`rotate(${fraction*360})`}/>
    </svg>
    <div className="event-readout">
      <span className="st-meta">{position}</span>
      <strong className="st-display">{span}</strong>
      <span>{timeAt(minute)}</span>
    </div>
    <div className="event-play">
      <button type="button" onClick={() => {
        startFrom.current = minute === clockMinutes ? 0 : minute;
        play(!playing);
      }}>{playing ? 'Pause' : minute === clockMinutes ? 'Replay' : 'Play'}</button>
      <Scrubber min="0" max={clockMinutes} value={minute} aria-label="Minutes since Langflow disclosure"
        aria-valuetext={span+' elapsed, '+timeAt(minute)} onValue={value=>{play(false);setMinute(value);}}/>
    </div>
  </div>;
}

function Bridge() {
  // Original line engraving, with the suspension cable and its reflection
  // running continuously through both halves of the spread.
  const cable = x => 52 + 138 * (1 - Math.pow((x-700)/412, 2));
  return <svg className="mar-bridge" viewBox="0 0 1400 345" preserveAspectRatio="none" aria-hidden="true" fill="none" stroke="currentColor">
    <defs>
      <pattern id="mar-lines" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 1h4"/></pattern>
      <linearGradient id="mar-light"><stop stopColor="#ff8852"/><stop offset=".6" stopColor="#ffe5ab"/><stop offset="1" stopColor="#fff7de"/></linearGradient>
    </defs>
    <g className="mar-sun"><circle cx="866" cy="155" r="119" fill="url(#mar-light)" stroke="none"/>
      <circle cx="866" cy="155" r="119" fill="url(#mar-lines)" opacity=".35"/>
      <circle cx="866" cy="155" r="136" strokeDasharray="1 6"/>
    </g>
    <g strokeWidth="2">
      <path d="M-8 204Q130 180 288 52Q700 328 1112 52Q1270 180 1408 204"/>
      <path d="M-8 224 Q700 186 1408 224M-8 230Q700 192 1408 230" strokeWidth="3"/>
      {Array.from({length:73},(_,i)=>{
        const x = 288 + 824*i/72;
        return <path key={i} d={`M${x} ${cable(x)}V${205+19*((x-700)/700)**2}`} strokeWidth=".85"/>;
      })}
      {[288,1112].map(x=><g key={x} transform={`translate(${x} 0)`}>
        <path d="M-17 278L-10 40M17 278L10 40M-19 278h38" strokeWidth="8"/>
        {Array.from({length:8},(_,i)=><path key={i} d={`M-12 ${58+i*21}h24`} strokeWidth="5"/>)}
      </g>)}
    </g>
    <g className="mar-tide">
      {Array.from({length:27},(_,i)=><path key={i} opacity={.83-i*.028} d={`M-80 ${258+i*3.8} Q190 ${227+i*6} 435 ${264+i*3.6} T900 ${259+i*3.6} T1460 ${260+i*3.5}`}/>)}
    </g>
  </svg>;
}
export default function March() {
  const root = useRef(null);
  const [split, setSplit] = useState(50);
  useLayoutEffect(()=>{
    if (reducedMotion()) return undefined;
    const ctx = gsap.context(()=>{
      const trigger = {trigger:root.current, start:'top bottom', end:'bottom top', scrub:.45};
      gsap.fromTo('.mar-sun',{y:105},{y:-45,ease:'none',scrollTrigger:trigger});
      gsap.fromTo('.mar-tide',{x:-28},{x:25,ease:'none',scrollTrigger:trigger});
      gsap.fromTo('.mar-date',{letterSpacing:'.024em',yPercent:14},{letterSpacing:'-.027em',yPercent:0,scrollTrigger:{...trigger,end:'top 20%'}});
      gsap.from('.mar-story',{opacity:0,y:50,duration:1.1,stagger:.15,ease:'expo.out',scrollTrigger:{trigger:'.mar-columns',start:'top 94%',once:true}});
    },root);
    return ()=>ctx.revert();
  },[]);
  return <section className="march" id="march" ref={root} aria-label="March 25, 2026" style={{'--cut':split+'%'}}>
    <div className="mar-spread">
      <div className="mar-plate"><h2 className="mar-date st-display">Mar 25, 2026</h2><Bridge/></div>
      <div className="mar-mask" aria-hidden="true"/>
      <Scrubber className="mar-split" aria-label="Move the dividing line between the conference and the catalog" aria-valuetext={split+'% conference'} min="0" max="100" value={split}
        onValue={setSplit}/>
      <span className="mar-seam" aria-hidden="true"><i>‹　›</i></span>
    </div>
    <div className="mar-columns st-pad">
      <article className="mar-story">
        <span className="st-meta">San Francisco · 1:15 PM PDT</span>
        <h3>On stage at RSAC</h3>
        <p>{march.stage}</p>
        <Ext href={march.session}>From Prompt to Pager</Ext><Ext href={march.schedule}>AWS program</Ext>
      </article>
      <article className="mar-story">
        <span className="st-meta">CVE-2026-33017 · CISA KEV</span>
        <h3>On the federal patch list</h3>
        <p>{march.news}</p>
        <Ext href={march.catalog}>CISA catalog</Ext><Ext href={march.record}>Dated entry</Ext>
      </article>
    </div>
  </section>;
}
