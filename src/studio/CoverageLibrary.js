import {useCallback, useEffect, useRef, useState} from 'react';
import {Arrow} from './Shell';
import {ScrollTrigger} from './motion';

const pageSize = 8;
export default function CoverageLibrary() {
  const [articles, setArticles] = useState([]);
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(pageSize);
  const [credited, setCredited] = useState(false);
  const root = useRef(null);
  const loading=useRef(false);
  const load=useCallback(() => {
    if (loading.current) return;
    loading.current=true;
    import('./data/findings').then(({findings}) => {
      const links = new Map();
      for (const f of findings) for (const p of f.press || []) {
        if (!links.has(p.url)) links.set(p.url, {...p, cases: []});
        links.get(p.url).cases.push(`${f.product} ${f.id}`);
      }
      setArticles([...links.values()].sort((a,b) => (b.date || '').localeCompare(a.date || '')));
    }).catch(() => setArticles(null));
  },[]);
  useEffect(() => {
    const io = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      io.disconnect();
      load();
    }, {rootMargin: '900px'});
    io.observe(root.current);
    return () => io.disconnect();
  }, [load]);
  const matches = (articles || []).filter(p => (!credited || ['Named credit','Quoted','Credits Aviral2642'].includes(p.kind)) &&
    [p.outlet, p.title, ...p.cases].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  useEffect(() => { ScrollTrigger.refresh(); }, [articles, query, limit, credited]);
  return <details className="library st-pad" ref={root} onToggle={e=>{if (e.currentTarget.open) load();}}>
    <summary onFocus={load} onPointerDown={load}>Search coverage{articles?.length > 0 && <span> · {articles.length} sources</span>}</summary>
    {!articles ? <p>Coverage is available on the individual case pages.</p> : <>
      <div className="library-tools">
        <input type="search" aria-label="Search by outlet, product or CVE" placeholder="Outlet, product or CVE" value={query} onChange={e => { setQuery(e.target.value); setLimit(pageSize); }}/>
        <label><input type="checkbox" checked={credited} onChange={e => { setCredited(e.target.checked); setLimit(pageSize); }}/> Named credits and quotes</label>
        <span className="st-meta" role="status">{matches.length} matches</span>
      </div>
      {matches.length === 0 && <p>{articles.length ? 'No matching sources. Try another search or clear the filter.' : 'Loading coverage…'}</p>}
      <ul>{matches.slice(0,limit).map(p => <li key={p.url}>
        <a href={p.url} target="_blank" rel="noopener noreferrer"><strong>{p.outlet}</strong><span>{p.title}</span><small className="st-meta">{p.kind || p.date || 'Coverage'}</small><Arrow/></a>
      </li>)}</ul>
      {matches.length > limit && <button className="st-pill" onClick={() => setLimit(limit + pageSize)}>Show more sources<Arrow down/></button>}
    </>}
  </details>;
}
