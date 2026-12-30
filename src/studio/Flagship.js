import {useEffect, useRef, useState} from 'react';
import {Go, Arrow, Ext} from './Shell';
import {scrollTo} from './motion';
import {flagship} from './data/impact';
import {findingIndex} from './data/findingIndex';
import {DisclosureClock} from './Moments';
import './flagship.css';

const {id, chapters} = flagship;
const record = findingIndex.find(f => f.id === id);
const clamp = x => Math.max(0, Math.min(1, x));

export default function Flagship() {
  const root = useRef(null), canvas = useRef(null), flight = useRef({progress: 0});
  const [index, select] = useState(0);
  const chapter = chapters[index];

  useEffect(() => {
    const node = root.current, stage = node.firstElementChild, state = flight.current;
    let disposed = false, stop, loading;
    function update() {
      const distance = node.offsetHeight - stage.offsetHeight;
      if (distance <= 0) return;
      const p = clamp(-node.getBoundingClientRect().top / distance);
      state.progress = p;
      select(Math.min(chapters.length - 1, Math.floor(p * chapters.length)));
    }
    // Prepare the second scene only as it approaches the viewport.
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        update();
        window.addEventListener('scroll', update, {passive: true});
        if (!loading) {
          loading = true;
          import('./eclipse').then(({mount}) => {
            if (disposed) return;
            stop = mount(canvas.current, state);
            if (!stop) canvas.current.dataset.still = 'true';
          }).catch(() => {
            if (!disposed) canvas.current.dataset.still = 'true';
          });
        }
      } else window.removeEventListener('scroll', update);
    }, {rootMargin: '240px'});
    const resize = new ResizeObserver(update);
    resize.observe(node);
    observer.observe(node);
    return () => {
      disposed = true;
      stop?.();
      observer.disconnect();
      resize.disconnect();
      window.removeEventListener('scroll', update);
    };
  }, []);
  function jump(i) {
    const node = root.current, distance = node.offsetHeight - node.firstElementChild.offsetHeight;
    if (distance <= 0) {
      flight.current.progress = i / (chapters.length - 1);
      select(i);
      return;
    }
    const progress = (i + .5) / chapters.length;
    scrollTo(window.scrollY + node.getBoundingClientRect().top + distance * progress, {offset: 0, duration: .76});
  }
  return <section className="flag" ref={root} id="highlights" aria-label="Featured research on Langflow">
    <div className="flag-stage st-pad">
      <canvas className="flag-sky" aria-hidden="true" ref={canvas}/>
      <div className="flag-top st-meta">
        <p>{record.product} <span>/</span> {id}</p>
        <p>CVSS {record.score} <span>{record.severity}</span></p>
      </div>
      {index === 1 && <DisclosureClock/>}
      <div className="flag-body">
        <div id="flag-chapter" aria-live="polite" aria-atomic="true">
          <div key={chapter.label} className="flag-content">
            <p className="st-meta">{chapter.date}</p>
            <h2 className="st-display"><span>{chapter.title}<em>.</em></span></h2>
            <p className="flag-text">{chapter.text}</p>
            <Ext href={chapter.url}>{chapter.source}</Ext>
          </div>
        </div>
        <Go to={`/cve/${id}/`} className="st-btn">Read the case <Arrow/></Go>
      </div>
      <div className="flag-footer">
        <div className="flag-index" role="group" aria-label="Langflow chapters">
          {chapters.map((item,i) => <button key={item.label} aria-pressed={index === i} aria-controls="flag-chapter" onClick={() => jump(i)}>
            <span className="st-meta">0{i + 1}</span> {item.label}
          </button>)}
        </div>
        <Go to="/#march" className="st-link">March 25<Arrow down/></Go>
      </div>
    </div>
  </section>;
}
