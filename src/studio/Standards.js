import {useEffect, useRef, useState} from 'react';
import {Ext} from './Shell';
import {contributions, xgboost} from './data/impact';
import {relationships, risks, subcategories, workbook} from './data/olir';
import './standards.css';

const [nist, google, kamailio] = contributions;
const functions = {GV: 'Govern', ID: 'Identify', PR: 'Protect', DE: 'Detect', RS: 'Respond', RC: 'Recover'};
const colors = {GV: '#b394ff', ID: '#82c0ff', PR: '#63e9dd', DE: '#ffce79', RS: '#ff8b67', RC: '#f991dc'};
const labels = {...risks, ...functions};
const byKey = Object.fromEntries(Object.keys(labels).map(key =>
  [key, relationships.filter(row => row.risk === key || row.group === key)]));
const countCodes = rows => new Set(rows.map(row => row.code)).size;

// One filament per workbook row. Sort each bundle by the opposite endpoint so
// sibling curves stay together along the full length of the ribbon.
function anchor(row, side, nodes) {
  const key = row[side];
  const opposite = side === 'risk' ? 'group' : 'risk';
  const otherNodes = side === 'risk' ? functions : risks;
  const order = Object.keys(otherNodes);
  const bundle = [...byKey[key]].sort((a,b) => order.indexOf(a[opposite]) - order.indexOf(b[opposite]));
  const slot = 600 / Object.keys(nodes).length;
  return slot * (Object.keys(nodes).indexOf(key) + .5 + .48 * ((bundle.indexOf(row) + .5) / bundle.length - .5));
}

const threads = relationships.map(row => {
  const a = anchor(row, 'risk', risks);
  const b = anchor(row, 'group', functions);
  return {row, path: 'M0 ' + a + ' C255 ' + a + ' 345 ' + b + ' 600 ' + b};
});

function Weave({rows, current}) {
  const diagram = useRef(null);
  useEffect(() => {
    const el = diagram.current;
    const observer = new IntersectionObserver(([entry]) => el.classList.toggle('std-inview', entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const active = new Set(rows);
  const singled = rows.length !== relationships.length;
  return <svg className="std-weave" ref={diagram} viewBox="0 0 600 600" preserveAspectRatio="none" aria-hidden="true">
    <defs>{Object.entries(colors).map(([key,color]) => <linearGradient key={key} id={'std-' + key}>
      <stop stopColor="#ad88ff"/><stop offset="0.62" stopColor={color}/><stop offset="1" stopColor={color}/>
    </linearGradient>)}</defs>
    {threads.map(({row,path}) => <path key={row.risk + row.code} className={!active.has(row) ? 'std-dim' : singled ? 'std-lit' : ''}
      stroke={'url(#std-' + row.group + ')'} d={path} vectorEffect="non-scaling-stroke"/>)}
    {threads.map(({row,path},i) => (singled ? active.has(row) && i % 2 === 0 : i % 10 === 0) &&
      <path className="std-pulse" key={'p' + i} style={{animationDelay: -(i * .523 % 4) + 's'}}
        d={path} pathLength="100" vectorEffect="non-scaling-stroke"/>)}
    {current && <path className="std-selected" stroke={colors[current.group]}
      d={threads[relationships.indexOf(current)].path} vectorEffect="non-scaling-stroke"/>}
  </svg>;
}

function Nodes({nodes, select, selected}) {
  return <div className={nodes === risks ? 'std-risks' : 'std-functions'}>
    {Object.entries(nodes).map(([key,name]) =>
      <button key={key} type="button" aria-pressed={selected === key} style={{'--tone': colors[key] || '#b99aff'}}
        aria-label={key + ' ' + name + ', ' + byKey[key].length + ' relationships'}
        onClick={() => select(selected === key ? null : key)}>
        <span className="std-key">{key}</span><span className="std-node-name">{name}</span>
        <span className="std-count">{byKey[key].length}</span>
      </button>)}
  </div>;
}

function Mapping() {
  const [selected, setSelected] = useState(null);
  const [index, setIndex] = useState(0);
  const rows = byKey[selected] || relationships;
  const current = rows[index];
  const select = key => { setSelected(key); setIndex(0); };
  const step = delta => setIndex(i => (i + delta + rows.length) % rows.length);
  return <div className="std-map">
    <div className="std-instructions">
      <p>Choose a risk or function to trace its relationships.</p>
      <button type="button" disabled={!selected && !index} onClick={() => select(null)}>Reset view</button>
    </div>
    <div className="std-legend st-meta"><span>OWASP <b>LLM Top 10</b></span><span>NIST <b>CSF 2.0</b></span></div>
    <div className="std-chart">
      <Nodes nodes={risks} select={select} selected={selected}/>
      <Weave rows={rows} current={selected || index ? current : null}/>
      <Nodes nodes={functions} select={select} selected={selected}/>
    </div>
    <div className="std-details" style={{'--tone': colors[current.group]}}>
      <div className="std-facts" aria-live="polite" aria-atomic="true">
        <h3>{selected ? labels[selected] : 'All ten risks'}</h3>
        <span>{rows.length} relationships · {countCodes(rows)} subcategories</span>
      </div>
      <div className="std-controls">
        <button type="button" onClick={() => step(-1)} aria-label="Previous relationship">←</button>
        <label>
          <span>{index + 1} / {rows.length} <span aria-hidden="true">⌄</span></span>
          <select aria-label="Choose a relationship" value={index} onChange={e => setIndex(Number(e.target.value))}>
            {rows.map((row, n) => <option key={row.code + row.risk} value={n}>{n + 1}. {row.code} · {row.risk}</option>)}
          </select>
        </label>
        <button type="button" onClick={() => step(1)} aria-label="Next relationship">→</button>
      </div>
      <div className="std-reading" aria-live="polite" aria-atomic="true">
        <p><strong>{current.code}</strong> {current.relation === 'superset of' ? 'is a superset of' : 'intersects with'} <b>{current.risk} · {risks[current.risk]}</b></p>
        <p>{subcategories[current.code]}</p>
        <span className="st-meta">{functions[current.group]} · Strength <b>{current.strength} / 10</b></span>
      </div>
    </div>
  </div>;
}

const files = [
  {name: 'unigram_model.cc', title: 'Keep every byte.',
    constraint: 'The tokenizer already knew the length of each key. The trie builder had to infer it from a terminator.',
    change: 'I passed the key lengths alongside the keys so the trie builder reads the complete string, including embedded null bytes.'},
  {name: 'model_interface.h', title: 'Check both bounds.',
    constraint: 'A token ID must fall within the model’s vocabulary. The reviewer wanted these checks confined to debug builds.',
    change: 'I added lower and upper bounds checks to 13 token accessors. I used DCHECK so release builds skip those assertions.'},
];

function SentencePiece() {
  const [selected, setSelected] = useState(0);
  const file = files[selected];
  return <article className="std-google" aria-labelledby="std-google-title">
    <header>
      <p className="st-meta">Google · C++ · Merged 13 April 2026</p>
      <h3 className="st-display" id="std-google-title">Sentence<em>Piece</em></h3>
      <p className="st-lead">Google merged my patch to its open-source tokenizer.</p>
      <div className="std-links"><Ext href={google.url}>{google.link}</Ext><Ext href={google.url + '/files'}>View diff</Ext></div>
    </header>
    <div className="std-change">
      <div className="std-files">
        {files.map((f,i) => <button key={f.name} type="button" aria-pressed={i === selected} onClick={() => setSelected(i)}>{f.name}</button>)}
      </div>
      <div className="std-spec" aria-live="polite">
        <div key={file.name}>
          <h4>{file.title}</h4>
          <p>{file.constraint}</p>
          <p>{file.change}</p>
        </div>
      </div>
      <p className="std-tests"><span aria-hidden="true">✓</span> I ran the existing test suite. All tests passed.</p>
    </div>
  </article>;
}

function DisclosurePage() {
  return <article className="std-xg" id="xgboost" aria-labelledby="std-xg-title">
    <div className="xg-drawing" aria-hidden="true">
      <svg viewBox="0 0 520 324" fill="none">
        <defs>
          <linearGradient id="xg-ink" gradientUnits="userSpaceOnUse" x1="20" x2="290"><stop stopColor="#6d52d8"/><stop offset=".5" stopColor="#7fbbff"/><stop offset="1" stopColor="#60f6d2"/></linearGradient>
          <linearGradient id="xg-paper" x2=".9" y2="1">
            <stop stopColor="#d3fff6"/><stop offset=".38" stopColor="#65dbc8"/><stop offset=".78" stopColor="#6698fd"/><stop offset="1" stopColor="#9475fe"/>
          </linearGradient>
        </defs>
        {Array.from({length:5},(_,i)=>{
          const y=42+i*60;
          const d='M67 '+y+' C185 '+y+' 157 162 313 162';
          return <g key={i}>
            <text x="23" y={y+5} fill="#c8b7ff">0{i+1}</text>
            <circle cx="67" cy={y} r="4" fill="#cbb8ff"/>
            <path d={d} stroke="url(#xg-ink)" strokeWidth="1.6"/>
            <path className="xg-dash" pathLength="1" d={d} stroke="#b3fff6" strokeWidth="2.4" style={{animationDelay:-.23*i+'s'}}/>
          </g>;
        })}
        <g transform="translate(281 53) rotate(8 96 110)">
          {Array.from({length:5},(_,i)=><path key={i} d="M0 0H126L176 50V215H0Z" fill="#15102b" stroke="url(#xg-ink)" transform={'translate('+(-20+i*5)+' '+(24-i*6)+')'}/>)}
          <path d="M0 0H126L176 50V215H0Z" fill="url(#xg-paper)"/>
          <path d="M126 0V50H176Z" fill="#ecfffa"/>
          <path d="M126 50H176V100Z" fill="#0a385244"/>
          <g stroke="#0d203e">
            <path d="M20 32H95M20 46H67" strokeWidth="7"/>
            {Array.from({length:12},(_,i)=><path key={i} d={'M20 '+(76+i*10)+'h'+(i%4===3 ? 73:135)} strokeWidth="2"/>)}
          </g>
        </g>
      </svg>
    </div>
    <div>
      <p className="st-meta">Upstream security · XGBoost 3.3.0</p>
      <h3 id="std-xg-title" className="st-display">XGBoost<em>.</em></h3>
      <p className="st-lead">{xgboost.text}</p>
      <p>{xgboost.detail}</p>
      <div className="std-links"><Ext href={xgboost.url}>{xgboost.link}</Ext><Ext href={xgboost.loader}>C++ validation check</Ext></div>
    </div>
    <ol className="xg-timeline" aria-label="XGBoost disclosure timeline, 2026">
      <li><time dateTime="2026-03-09" className="st-meta">Mar 09</time><Ext href={xgboost.article}>I reported five issues</Ext></li>
      <li><time dateTime="2026-03-18" className="st-meta">Mar 18</time><Ext href={xgboost.issue}>Maintainers opened #12102</Ext></li>
      <li><time dateTime="2026-03-24" className="st-meta">Mar 24</time><Ext href={xgboost.merge}>PR #12113 merged</Ext></li>
      <li><time dateTime="2026-06-17" className="st-meta">Jun 17</time><Ext href={xgboost.release}>3.3.0 released</Ext></li>
    </ol>
  </article>;
}

export default function Standards() {
  return <section className="std st-pad" id="contributions" aria-labelledby="std-title">
    <header className="std-intro">
      <div>
        <p className="st-meta">Mapping AI risk · OWASP to NIST CSF 2.0</p>
        <h2 className="st-display" id="std-title" data-rise>NIST accepted <em>my mapping.</em></h2>
      </div>
      <div>
        <p className="st-lead">My work connects the OWASP Top 10 for LLM Applications to NIST’s Cybersecurity Framework 2.0.</p>
        <p>NIST published all 169 relationships in its Online Informative References catalog. They cover all six functions and 77 of 106 subcategories.</p>
        <p className="std-record st-meta">OLIR 198 · Final · May 8, 2026</p>
        <div className="std-links"><Ext href={nist.url}>View NIST record</Ext><Ext href={workbook}>Original workbook</Ext></div>
      </div>
    </header>
    <Mapping/>
    <SentencePiece/>
    <DisclosurePage/>
    <article className="std-kamailio">
      <h3 className="st-display">{kamailio.name}</h3>
      <p>{kamailio.text}</p>
      <Ext href={kamailio.url}>{kamailio.link}</Ext>
    </article>
  </section>;
}
