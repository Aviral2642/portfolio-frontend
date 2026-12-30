import {Suspense, createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState} from 'react';
import {Outlet, useLocation, useNavigate} from 'react-router-dom';
import {gsap, ScrollTrigger, magnetic, reducedMotion, scrollTo, stopJump} from './motion';
import {preloadCase} from './caseRoute';
import {findingIndex, themeOf} from './data/findingIndex';
import Sound from './Sound';
import './studio.css';

const Travel = createContext(() => {});
export const useTravel = () => useContext(Travel);

// Internal link that runs the page curtain before the route changes.
export function Go({to, children, className, cursor, ...rest}) {
  const travel = useTravel();
  return <a href={to} className={className} data-cursor={cursor} {...rest} onClick={event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    travel(to);
  }}>{children}</a>;
}

export const Arrow = ({down = false}) => <svg className="st-arrow" viewBox="0 0 24 24" fill="none" aria-hidden="true">
  <path d={down ? 'M12 4v16m-7-7 7 7 7-7' : 'M6 18 18 6M8 6h10v10'} stroke="currentColor" strokeWidth="1.5"/>
</svg>;

export function Ext({href, children, className = '', ...rest}) {
  const external = /^https?:/.test(href) || href.endsWith('.pdf');
  return <a className={`st-link ${className}`} href={href} {...(external ? {target: '_blank', rel: 'noopener noreferrer'} : {})} {...rest}>
    <span>{children}</span><Arrow/>
  </a>;
}

function Cursor() {
  const dot = useRef(null), ring = useRef(null), label = useRef(null);
  useEffect(() => {
    if (!matchMedia('(pointer: fine)').matches || reducedMotion()) return undefined;
    document.documentElement.classList.add('st-has-cursor');
    const rx = gsap.quickTo(ring.current, 'x', {duration: .45, ease: 'power3.out'});
    const ry = gsap.quickTo(ring.current, 'y', {duration: .45, ease: 'power3.out'});
    let shown = false;
    const move = e => {
      gsap.set(dot.current, {x: e.clientX, y: e.clientY});
      rx(e.clientX); ry(e.clientY);
      if (!shown) { shown = true; gsap.to([dot.current, ring.current], {autoAlpha: 1, duration: .3}); }
    };
    const over = e => {
      if (!ring.current) return;
      const target = e.target.closest?.('[data-cursor], a, button, summary');
      const text = target?.dataset.cursor;
      ring.current.classList.toggle('is-active', Boolean(target) && !text);
      ring.current.classList.toggle('is-label', Boolean(text));
      label.current.textContent = text || '';
    };
    const leave = () => { shown = false; gsap.to([dot.current, ring.current], {autoAlpha: 0, duration: .2}); };
    window.addEventListener('pointermove', move, {passive: true});
    document.addEventListener('pointerover', over, {passive: true});
    document.documentElement.addEventListener('pointerleave', leave);
    return () => {
      document.documentElement.classList.remove('st-has-cursor');
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerover', over);
      document.documentElement.removeEventListener('pointerleave', leave);
    };
  }, []);
  return <div aria-hidden="true">
    <div className="st-cursor-ring" ref={ring}><span ref={label}/></div>
    <div className="st-cursor-dot" ref={dot}/>
  </div>;
}

const links = [
  ['highlights', 'Research'], ['march', 'March 25'], ['long-lived', 'A decade'], ['impact', 'Impact'],
  ['credits', 'Credits'], ['findings', 'Findings'], ['recognition', 'Recognition'], ['press', 'Press'],
  ['experience', 'Experience'], ['contributions', 'Standards'], ['work', 'Projects'], ['speaking', 'Speaking'],
  ['education', 'Education'], ['about', 'About'], ['writing', 'Writing'], ['contact', 'Contact'],
].map(([id,name], i) => ['/#' + id, name, String(i+1).padStart(2,'0')]);
const quickLinks = [0,5,7,8,10,11,15].map(i=>links[i]);

function Nav() {
  const [open, setOpen] = useState(false);
  const [chapter, setChapter] = useState(0);
  const button = useRef(null);
  const bar = useRef(null), resume = useRef(null), panel = useRef(null);
  const {pathname} = useLocation();
  useEffect(() => magnetic(resume.current, .2), []);
  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    // Hide while reading down, return on any upward scroll.
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      bar.current?.classList.toggle('is-hidden', y > last && y > 240 && !open);
      bar.current?.classList.toggle('is-solid', y > 40);
      last = y;
    };
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => window.removeEventListener('scroll', onScroll);
  }, [open]);
  useEffect(() => {
    if (open) stopJump();
    if (!panel.current) return undefined;
    panel.current.inert = !open;
    if (!open) return undefined;
    const main = document.getElementById('main');
    if (main) main.inert = true;
    bar.current.classList.remove('is-hidden');
    panel.current.scrollTop = 0;
    // Wait for the panel to become visible before moving keyboard focus.
    const focusFrame = requestAnimationFrame(() => panel.current?.querySelector('a')?.focus({preventScroll:true}));
    const tween = !reducedMotion() && gsap.fromTo(panel.current.querySelectorAll('.st-menu-link > span'),
      {yPercent: 115}, {yPercent: 0, duration: .75, ease: 'expo.out', stagger: .026, delay: .1});
    return () => {
      cancelAnimationFrame(focusFrame);
      if (main) main.inert = false;
      if (tween) tween.kill();
    };
  }, [open]);
  useEffect(() => {
    const key = e => {
      if (e.key === 'Escape' && open) {
        setOpen(false);
        button.current?.focus({preventScroll:true});
      }
      if (e.key === 'Tab' && open) {
        const last = panel.current.querySelector('.st-menu-foot a:last-of-type');
        if (e.shiftKey && document.activeElement === button.current) { e.preventDefault(); last.focus(); }
        if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); button.current.focus(); }
      }
      if (e.key === 'g' && !e.repeat && !e.altKey && !e.ctrlKey && !e.metaKey && !e.target.closest?.('input, textarea, select, [contenteditable]')) {
        setOpen(v=>!v);
        if (open) button.current?.focus({preventScroll:true});
      }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [open]);
  return <>
    <header className="st-nav" ref={bar} onClickCapture={e => { if (open && e.target.closest('a')) { setOpen(false); } }}>
      <Go to="/" className="st-brand" aria-label="Aviral Srivastava, home"><span>Aviral Srivastava</span><i aria-hidden="true"/></Go>
      <nav className="st-nav-links" aria-label="Main navigation">
        {quickLinks.map(([to, name]) => <Go key={to} to={to}>{name}</Go>)}
      </nav>
      <div className="st-nav-end">
        <Sound/>
        <a className="st-pill" ref={resume} href="/resume.pdf" target="_blank" rel="noopener noreferrer">Resume<Arrow/></a>
        <button ref={button} aria-keyshortcuts="g" title="Menu (G)" className={`st-burger${open ? ' is-open' : ''}`} aria-expanded={open} aria-controls="st-menu" onClick={() => setOpen(v => !v)}>
          <span className="st-sr">{open ? 'Close menu' : 'Open menu'}</span><i/><i/>
        </button>
      </div>
    </header>
    <div id="st-menu" className={`st-menu${open ? ' is-open' : ''}`} ref={panel}>
      <svg className="st-menu-art" viewBox="-240 -240 480 480" aria-hidden="true" style={{'--turn':(chapter * 19)+'deg'}}>
        <g>{Array.from({length:52},(_,i)=><ellipse key={i} rx={125+i*2} ry={24+i*2.8} transform={`rotate(${i*4.5})`} strokeOpacity={.28+i*.011}/>)}</g>
      </svg>
      <div className="st-menu-caption st-meta">Beneath the surface <span>Index / 16</span></div>
      <nav aria-label="Menu" onClickCapture={event => {
        if (!event.target.closest('a')) return;
        setOpen(false);
      }}>
        {links.map(([to, name, index], i) => <Go onFocus={()=>setChapter(i)} onPointerEnter={()=>setChapter(i)} key={to} to={to} className="st-menu-link"><span><small aria-hidden="true">{index}</small>{name}<Arrow/></span></Go>)}
      </nav>
      <div className="st-menu-foot">
        <a href="https://linkedin.com/in/aviralsrivastava23" target="_blank" rel="noopener noreferrer">LinkedIn</a>
        <a href="https://github.com/Aviral2642" target="_blank" rel="noopener noreferrer">GitHub</a>
        <a href="/resume.pdf" target="_blank" rel="noopener noreferrer">Resume</a>
        <span className="st-meta">G to toggle · Esc to close</span>
      </div>
    </div>
  </>;
}

let booted = false;

export default function Shell() {
  const navigate = useNavigate();
  const location = useLocation();
  const curtain = useRef(null), loader = useRef(null), count = useRef(null);
  const busy = useRef(false), pendingHash = useRef('');
  const [ready, setReady] = useState(booted || reducedMotion());

  useEffect(() => stopJump, []);

  // First visit: a short count while fonts settle, then the page opens.
  useLayoutEffect(() => {
    if (ready) { booted = true; document.documentElement.classList.add('st-ready'); return undefined; }
    const state = {v: 0};
    const tl = gsap.timeline({onComplete: () => { booted = true; setReady(true); }});
    tl.to(state, {v: 100, duration: .38, ease: 'power2.inOut', onUpdate: () => { if (count.current) count.current.textContent = String(Math.round(state.v)).padStart(3, '0'); }})
      .to(loader.current.querySelector('.st-loader-bar i'), {scaleX: 1, duration: .38, ease: 'power2.inOut'}, 0)
      .add(() => document.documentElement.classList.add('st-ready'), '>-0.05')
      .to(loader.current, {clipPath: 'inset(0 0 100% 0)', duration: .52, ease: 'expo.inOut'});
    return () => tl.kill();
  }, [ready]);

  const settle = useCallback(hash => {
    if (hash) requestAnimationFrame(() => {
      scrollTo(hash, {immediate: true, offset: hash === '#highlights' ? 0 : -72});
    });
    else scrollTo(0, {immediate:true});
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }, []);

  const travel = useCallback(to => {
    const [path, hash] = to.split('#');
    const target = hash ? `#${hash}` : '';
    if (path.replace(/\/$/, '') === window.location.pathname.replace(/\/$/, '') || path === '') {
      if (target) scrollTo(target, {offset: target === '#highlights' ? 0 : -72}); else scrollTo(0);
      return;
    }
    if (busy.current) return;
    if (reducedMotion()) { pendingHash.current = target; navigate(path); return; }
    busy.current = true;
    const el = curtain.current;
    const nextCase = findingIndex.find(item => path.includes('/' + item.id + '/'));
    el.style.setProperty('--destination', nextCase ? themeOf(nextCase).accent : '#a077ff');
    el.querySelector('b').textContent = nextCase?.id || (path.startsWith('/exploits') ? 'Research archive' : 'Aviral Srivastava');
    const cover = gsap.timeline()
      .set(el, {visibility: 'visible', clipPath: 'inset(100% 0 0 0)'})
      .to(el, {clipPath: 'inset(0% 0 0 0)', duration: .57, ease: 'expo.inOut'})
      .fromTo(el.querySelector('b'), {yPercent: 80, opacity: 0}, {yPercent: 0, opacity: 1, duration: .28, ease: 'power3.out'}, .29)
      .fromTo(el.querySelectorAll('i'), {scaleY: .22}, {scaleY: 1, stagger: .025, duration: .38, ease: 'expo.out'}, 0);
    // The curtain closes while the destination's code arrives; whichever is slower sets the pace.
    const code = path.startsWith('/cve/') ? preloadCase().catch(() => {}) : null;
    Promise.all([cover.then(), code]).then(() => { pendingHash.current = target; navigate(path); });
  }, [navigate]);

  // After every route change: place the scroll, then lift the curtain.
  useEffect(() => {
    const hash = pendingHash.current || location.hash;
    pendingHash.current = '';
    settle(hash);
    const el = curtain.current;
    if (!busy.current) return;
    gsap.timeline({delay: .1, onComplete: () => { busy.current = false; gsap.set(el, {visibility: 'hidden'}); }})
      .to(el, {clipPath: 'inset(0 0 100% 0)', duration: .7, ease: 'expo.inOut'});
  }, [location.pathname, location.hash, settle]);

  return <Travel.Provider value={travel}>
    <div className="st">
      <a className="st-skip" href="#main">Skip to content</a>
      <Cursor/>
      <Nav/>
      <Suspense fallback={null}><Outlet context={{ready}}/></Suspense>
      <div className="st-grain" aria-hidden="true"/>
      <div className="st-curtain" ref={curtain} aria-hidden="true">
        <div>{Array.from({length: 7}, (_, i) => <i key={i}/>)}</div>
        <b className="st-display"/>
      </div>
      {!ready && <div className="st-loader" ref={loader} role="status" aria-label="Loading">
        <div className="st-loader-inner"><span className="st-loader-name">Aviral Srivastava</span><span className="st-loader-count" ref={count}>000</span></div>
        <div className="st-loader-bar"><i/></div>
      </div>}
    </div>
  </Travel.Provider>;
}
