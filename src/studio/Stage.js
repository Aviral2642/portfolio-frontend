import {useEffect, useRef, useState} from 'react';
import {Ext, Arrow} from './Shell';
import {gsap, reducedMotion} from './motion';
import {scholarProfile} from './data/media';
import {cactus, chapters, march} from './data/stories';
import {speaking} from '../data/speaking';
import './stage.css';

const years = [
  {year:'2025', role:'Scholar', detail:'I was finishing my master’s at Penn State when RSA Conference selected me as a Security Scholar.', href:scholarProfile, source:'Penn State profile'},
  {year:'2026', role:'Speaker', detail:'A year later, I returned to San Francisco to speak about what an incident responder needs to know when an AI agent takes an action.', href:march.session, source:'From Prompt to Pager'},
];
const talk = speaking.find(s=>s.conference === 'CactusCon 14');

// An original commemorative print, front and back.
function Pass({speaker, flip}) {
  return <button type="button" className="stage-pass" onClick={flip} aria-label={'Turn to ' + years[Number(!speaker)].year} data-cursor="Flip">
    <span className="stage-spin" aria-hidden="true">
      {years.map(({year,role})=><span className="stage-foil" key={year}>
        <span className="st-meta">RSA Conference</span>
        <span className="stage-foil-year st-display">{year}</span>
        <svg viewBox="0 0 300 154" fill="none" stroke="currentColor">
          {Array.from({length:35},(_,n)=><path d={'M-8 '+(150-n*3.7)+' C84 180 65 '+(-30+n*7)+' 148 77 S242 '+(190-n*7)+' 310 '+(4+n*3.9)} key={n}/>)}
        </svg>
        <span className="stage-role st-display">{role}</span>
        <span className="st-meta">Aviral Srivastava</span>
      </span>)}
    </span>
    <span className="stage-clasp" aria-hidden="true"/>
  </button>;
}

function Recording() {
  const [focus, setFocus] = useState(0);
  const chapter = chapters[focus];
  return <article className="recording st-pad" id="cactuscon" aria-labelledby="recording-title">
    <div>
      <p className="st-meta">{talk.conference} · Mesa, AZ · {talk.year}</p>
      <h3 className="st-display" id="recording-title">Agents<br/>under <em>siege.</em></h3>
      <p className="st-copy">What should your logs capture between a user’s request and an AI agent’s next action? Pick a chapter to jump into the talk.</p>
      <div className="rec-signal" aria-hidden="true">
        <svg viewBox="0 0 480 90" preserveAspectRatio="none">
          {Array.from({length:150},(_,i)=>{
            const height = 3+Math.abs(Math.sin(i*.13)*Math.cos(i*.035)*Math.cos(i*.73))*39;
            return <path key={i} d={'M'+(i*3.2+1)+' 45v'+height+'v'+(-2*height)} strokeWidth="1.8" stroke={i/150 < chapter.seconds/2609 ? '#b69cff':'#786999'}/>;
          })}
        </svg>
        <i style={{left:100*chapter.seconds/2609+'%'}}/>
      </div>
      <Ext href={cactus}>Watch on YouTube · 43:29</Ext>
    </div>
    <ol className="rec-cues">
      {chapters.map((c,i)=><li key={c.seconds}><a href={c.url} target="_blank" rel="noopener noreferrer" onFocus={()=>setFocus(i)} onPointerEnter={()=>setFocus(i)} data-current={i===focus} data-cursor="Watch">
        <span className="st-meta">{c.stamp}</span><span>{c.title}</span><Arrow/>
      </a></li>)}
    </ol>
  </article>;
}

export default function Stage() {
  const stage = useRef(null), manual = useRef(false);
  const [speaker, setSpeaker] = useState(false);
  const item = years[Number(speaker)];
  const choose = next => {manual.current = true; setSpeaker(next);};
  useEffect(()=>{
    if (reducedMotion()) return undefined;
    const ctx=gsap.context(()=>{
      const el = stage.current;
      gsap.fromTo('.stage-hang',{rotation:-12,yPercent:-20},{rotation:6,yPercent:3,ease:'none',
        scrollTrigger:{trigger:el,start:'top bottom',end:'bottom top',scrub:.5,
          onUpdate:({progress})=>{if (!manual.current) setSpeaker(progress>.5);},
        }});
      const lean = gsap.quickTo('.stage-pass','rotationY',{duration:.58, ease:'power3.out'});
      const move = e=>{if (e.pointerType==='mouse') lean(26*(e.clientX/innerWidth-.5));};
      el.addEventListener('pointermove',move,{passive:true});
      return () => el.removeEventListener('pointermove',move);
    },stage);
    return ()=>ctx.revert();
  },[]);
  return <>
    <div className="stage st-pad" ref={stage} data-speaking={speaker}>
      <div className="stage-hang"><Pass speaker={speaker} flip={()=>choose(!speaker)}/></div>
      <div className="stage-story">
        <p className="st-meta">RSA Conference · San Francisco</p>
        <h3 className="st-display">Scholar<br/>to <em>speaker.</em></h3>
        <div className="stage-years" role="group" aria-label="RSA Conference year">
          {years.map((y,i)=><button key={y.year} aria-pressed={i===Number(speaker)} onClick={()=>choose(!!i)}>{y.year} · {y.role}</button>)}
        </div>
        <div aria-live="polite"><div key={item.year} className="story-entry"><p>{item.detail}</p><Ext href={item.href}>{item.source}</Ext></div></div>
      </div>
    </div>
    <Recording/>
  </>;
}
