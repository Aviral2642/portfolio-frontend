import {useEffect, useRef, useState} from 'react';
import {Ext} from './Shell';
import {ScrollTrigger} from './motion';
import {getResearchById} from '../data/research';
import {scholarProfile} from './data/media';
import './papers.css';

const selection = [
  [3,'LLM unlearning','How much work does a model have to do to forget a training example? I studied computational limits on unlearning and proposed protocols for removing learned information.', 'View ICLR poster'],
  [2,'Agent networks','We borrowed a question from epidemiology. When one agent passes information to its tools, under what conditions will it keep spreading through the network?', 'Read the FAST abstract'],
  [11,'Model behavior',null,'Read the preprint'],
  [9,'State operations','We examined the changing objectives and tactics of state-sponsored cyber operations and what those changes mean for national security.', 'View IEEE paper'],
  [10,'Connected devices','We proposed a framework that brings detection and mitigation into the same real-time process for connected devices.', 'View IEEE paper'],
].map(([id,topic,summary,link])=>({...getResearchById(id),topic,summary,link}));

function Waves({index}) {
  const {sin,cos}=Math;
  const paths=Array.from({length:28},(_,j)=>{
    const x = i=>i*4;
    const y = i=>54+(j-14)*1.95 + (12+7*sin(index*.6+i*.14)) * cos((j+i)*.18+index) * sin(i*.07+index*.35);
    let d='M0 '+y(0).toFixed(2);
    for(let i=1;i<=96;i++) d+='L'+x(i)+' '+y(i).toFixed(2);
    return d;
  });
  return <svg aria-hidden="true" viewBox="0 0 384 108" fill="none" stroke="currentColor" strokeWidth=".7">
    {paths.map((d,i)=><path key={i} pathLength="1" d={d}/>)}
  </svg>;
}
export default function Papers() {
  const [selected, select]=useState(0);
  const root=useRef(null);
  const paper=selection[selected];
  useEffect(()=>{
    const observer=new ResizeObserver(()=>ScrollTrigger.refresh());
    observer.observe(root.current);
    return ()=>observer.disconnect();
  },[]);
  return <div className="papers" ref={root}>
    <div className="papers-index">
      <h3 className="st-meta">Selected research</h3>
      <div role="group" aria-label="Featured publications">
        {selection.map((s,i)=><button key={s.id} type="button" onClick={()=>select(i)} aria-pressed={selected===i}>
          <span className="st-meta">{s.year}</span>{s.topic}
        </button>)}
      </div>
      <p>Penn State reported more than 20 peer-reviewed publications in its 2025 profile of my work.</p>
      <Ext href={scholarProfile}>University profile</Ext>
    </div>
    <div aria-live="polite" aria-atomic="true">
      <article className="papers-page" key={paper.id}>
        <p className="st-meta">{paper.venue}{paper.status==='preprint' && ' · '+paper.year}</p>
        <h4>{paper.title}</h4>
        <p className="papers-author">{paper.authors.join(' · ')}</p>
        <Waves index={selected}/>
        <p>{paper.summary || paper.description}</p>
        <Ext href={paper.pdfUrl}>{paper.link}</Ext>
      </article>
    </div>
  </div>;
}
