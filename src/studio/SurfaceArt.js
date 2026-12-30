import {useEffect, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import './surfaceArt.css';

// The same control supports an exploratory hold and a latched inspection.
// A click anywhere on the sculpture works without laying a hitbox over links.
export function RevealControl() {
  const trigger = useRef(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const button = trigger.current;
    const hero = button.closest('#top');
    let active = false, hold = null;
    function reveal(next) {
      if (active === next) return;
      active = next;
      setOpen(next);
      hero.toggleAttribute('data-unfold', next);
      window.dispatchEvent(new CustomEvent('portfolio:unfold', {detail:next}));
      if (next) window.dispatchEvent(new CustomEvent('portfolio:tone', {detail:'reveal'}));
    }
    function begin(id, touch=false) {
      if (hold) return;
      hold = {id, start:performance.now()};
      // A vertical swipe across the artwork should never play the reveal cue.
      if (touch) hold.timer = setTimeout(() => {
        hold.timer = null;
        reveal(!active);
      },130);
      else reveal(!active);
    }
    function end(id) {
      if (hold?.id !== id) return;
      if (hold.timer) {
        clearTimeout(hold.timer);
        reveal(!active);
      } else if (performance.now() - hold.start > 470) reveal(false);
      hold = null;
    }
    function down(e) {
      if (!e.isPrimary || e.button !== 0) return;
      if (!button.contains(e.target)) {
        if (e.target.closest('a, button, .hero-foot, .hero-top')) return;
        const bounds = hero.getBoundingClientRect();
        const x = (e.clientX-bounds.left)/bounds.width, y = (e.clientY-bounds.top)/bounds.height;
        const narrow = bounds.width/bounds.height < .92;
        if (x < (narrow ? .08 : .47) || y < .12 || y > (narrow ? .52 : .71)) return;
      }
      begin(e.pointerId, e.pointerType === 'touch');
    }
    const up = e => end(e.pointerId);
    const cancel = () => { clearTimeout(hold?.timer); hold = null; reveal(false); };
    const keyDown = e => {
      if (e.key === 'Escape') cancel();
      if (e.target === button && e.key === 'Enter' && e.repeat) e.preventDefault();
      if (e.target === button && e.code === 'Space') {
        e.preventDefault();
        if (!e.repeat) begin('space');
      }
    };
    const keyUp = e => { if (e.code === 'Space') end('space'); };
    const click = e => { if (!e.detail) reveal(!active); };
    const events = [
      [hero,'pointerdown',down], [window,'pointerup',up],
      [window,'pointercancel',cancel], [window,'blur',cancel], [window,'scroll',cancel],
      [window,'keydown',keyDown], [window,'keyup',keyUp], [button,'click',click],
    ];
    events.forEach(([node,type,fn]) => node.addEventListener(type,fn));
    return () => {
      clearTimeout(hold?.timer);
      events.forEach(([node,type,fn]) => node.removeEventListener(type,fn));
    };
  }, []);
  return <div className="unfold" data-hero-in>
    <svg className="unfold-static" viewBox="0 0 400 400" aria-hidden="true">
      {['#6cedff','#d6a7ff','#ff80bc'].map((color,i) =>
        <path key={color} transform={'translate(0 '+(105*i-105)+')'} fill="none" stroke={color}
          strokeWidth={i === 1 ? 11 : 19} strokeDasharray={i === 1 ? 'none' : i ? '4 3' : '1 2'}
          d="M200 174 C325 232 420 205 359 169 S64 165 67 228 S343 242 289 162 S92 139 200 174Z"/>)}
    </svg>
    <div className="unfold-keys st-meta" aria-hidden="true">
      <span>AI agents</span><span>Identity</span><span>Infrastructure</span>
    </div>
    <button ref={trigger} type="button" className="unfold-trigger" aria-label={open ? 'Close layers' : 'Hold to reveal research layers'} aria-pressed={open} aria-describedby="reveal-info">
      <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" aria-hidden="true">
        <circle cx="16" cy="16" r="14" opacity=".45"/>
        <circle cx="16" cy="16" r="14" strokeWidth="1.5" pathLength="100"/>
        <path d="m10 16 6-3 6 3-6 3z M10 19l6 3 6-3 M10 13l6-3 6 3"/>
      </svg>
      <span>{open ? 'Close layers' : 'Hold to reveal'}</span>
    </button>
    <span className="st-sr" id="reveal-info">Hold to explore, or tap to toggle. The layers represent AI agents, identity and infrastructure.</span>
  </div>;
}

// Original pen strokes in a 500 × 230 viewBox, in writing order.
const strokes = [
  'M29 143C-6 186 50 239 101 137C121 96 132 40 128 34C123 26 94 162 119 181C134 193 151 170 166 144',
  'M11 159C46 138 138 112 190 116C214 118 169 135 159 138',
  'M151 144Q167 124 173 125C179 128 158 186 187 162C214 137 223 108 212 117C198 135 214 158 241 127C220 170 234 177 263 131C283 98 259 119 260 134C273 118 288 105 289 115Q292 126 301 123',
  'M341 117C336 95 284 142 301 149C312 157 340 116 346 107C330 141 333 153 357 130C389 96 425 15 403 24C384 31 321 184 401 130Q436 107 475 99',
  'M249 99l6-8',
  'M444 138Q151 175 91 213Q241 177 486 169',
];

export default function SurfaceArt() {
  const [title,setTitle] = useState(null);
  const particles = useRef(null), signature = useRef(null);
  useEffect(() => { setTitle(document.getElementById('contact-title')); }, []);
  useEffect(() => {
    if (title) return illuminate(particles.current, signature.current);
  },[title]);
  return <>
    <canvas ref={particles} className="surface-dust" aria-hidden="true" hidden/>
    {title && createPortal(<svg ref={signature} className="surface-sign" viewBox="0 0 500 230" aria-hidden="true">
      {strokes.map((d,i) => <path key={d} d={d} strokeWidth={i === 5 ? 2 : 4.5} pathLength="1"/>)}
    </svg>, title)}
  </>;
}

const mix = (a,b,x) => a+(b-a)*x;
function smooth(a,b,x) {
  const t = Math.max(0,Math.min(1,(x-a)/(b-a)));
  return t*t*(3-2*t);
}

function flare(color) {
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = 40;
  const ctx = sprite.getContext('2d');
  const light = ctx.createRadialGradient(20,20,0,20,20,20);
  light.addColorStop(0,'#fff');
  light.addColorStop(.12,color);
  light.addColorStop(.27,color+'73');
  light.addColorStop(1,color+'00');
  ctx.fillStyle = light;
  ctx.fillRect(0,0,40,40);
  return sprite;
}

function illuminate(canvas, signature) {
  const hero = document.getElementById('top');
  const globe = document.querySelector('#impact .world-plot');
  const contact = document.getElementById('contact');
  const ctx = canvas.getContext('2d');
  if (!ctx || !hero || !globe || !contact) return;

  const paths = Array.from(signature.children);
  const lengths = paths.map(path => path.getTotalLength());
  const total = lengths.reduce((sum,l) => sum+l,0);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const colors = ['#8959ff','#c1a1ff','#66dbff','#ff77c2','#d2b8ff'].map(flare);
  const count = innerWidth < 740 ? 420 : 920;
  // Keep each grain's position and stroke assignment stable on scroll reversal.
  const grains = Array.from({length:count}, (_,i) => {
    const u = i/count;
    let distance = u*total, n = 0;
    while (n < paths.length-1 && distance > lengths[n]) distance -= lengths[n++];
    const angle = u*Math.PI*2;
    return {
      u, angle, tip:paths[n].getPointAtLength(distance),
      a:Math.sin(413*i)*.5+.5, b:Math.sin(159*i)*Math.cos(28*i),
      x:(Math.sin(angle)+2*Math.sin(angle*2))/3,
      y:(Math.cos(angle)-2*Math.cos(angle*2))/3,
      sprite:colors[i%colors.length],
    };
  });
  let frame = 0, visible = false, previous = -1, ink = 0, last = 0;
  const schedule = () => { if (!frame) frame = requestAnimationFrame(render); };
  function render(now) {
    frame = 0;
    const h = innerHeight, w = innerWidth;
    const handoff = Math.max(0,window.scrollY/hero.offsetHeight);
    const earth = globe.getBoundingClientRect();
    const cy = earth.top+earth.height*.5;
    const cx = earth.left+earth.width*.5;
    const orbit = smooth(1.35,.54,cy/h);
    const arrival = smooth(1.62,1,cy/h) * smooth(.09,.5,cy/h);
    const footer = contact.getBoundingClientRect();
    const sign = smooth(0,.81,(h-footer.top)/Math.min(footer.height,h));
    const target = motion.matches ? 1 : sign;
    // Limit pen speed so even a direct jump to Contact draws the name.
    const dt = Math.min(.045,(now-last)/1000);
    last = now;
    ink = motion.matches ? 1 : Math.max(ink-dt*1.3,Math.min(ink+dt*.76,target));
    if (ink !== target) schedule();
    if (ink !== previous) {
      let offset = 0;
      paths.forEach((p,i) => {
        p.style.strokeDashoffset = Math.max(0,Math.min(1,1-(ink*total-offset)/lengths[i]));
        offset += lengths[i];
      });
      previous = ink;
    }
    const launch = smooth(.04,.28,handoff) * smooth(1.34,.51,handoff);
    const finish = sign>0 ? smooth(0,.26,sign)*smooth(1,.83,ink) : 0;
    // No painting or perpetual RAF loop while reading the rest of the page.
    const show = !motion.matches && launch+arrival+finish > 0;
    if (show !== visible) canvas.hidden = !show;
    visible = show;
    if (!show) return;
    ctx.clearRect(0,0,w,h);
    const ratio = Math.min(devicePixelRatio,1.5);
    if (canvas.width !== Math.round(w*ratio) || canvas.height !== Math.round(h*ratio)) {
      canvas.width = Math.round(w*ratio);
      canvas.height = Math.round(h*ratio);
      ctx.setTransform(ratio,0,0,ratio,0,0);
      ctx.globalCompositeOperation = 'lighter';
    }
    const t = smooth(.06,.87,handoff);
    const scale = Math.min(h*.35,w*(w/h<.93 ? .37 : .21));
    const phi = .45+now*.000115+1.7*handoff;
    const sin = Math.sin(phi), cos = Math.cos(phi);
    const matrix = finish ? signature.getScreenCTM() : null;
    for (const g of grains) {
      const {a,b,u,angle} = g;
      let x, y, alpha;
      if (matrix) {
        const destX = matrix.a*g.tip.x + matrix.c*g.tip.y + matrix.e;
        const destY = matrix.b*g.tip.x + matrix.d*g.tip.y + matrix.f;
        const pen = smooth(-.5,0,ink-u);
        const cloud = (1-pen)*w;
        x = destX+cloud*(.14 + b*.29 + .16*Math.cos(ink*7+angle*3));
        y = destY+cloud*(a-.5)*.5;
        alpha = finish * smooth(.035,0,ink-u) * (.19+pen);
      } else if (arrival) {
        const theta = angle + (1-orbit)*3 + b*.068;
        // The terrestrial disc in Globe.js has a radius of 259 / 640.
        const radius = earth.width*(259/640 + b*.021 + (1-orbit)*a*.66);
        x = cx+radius*Math.cos(theta);
        y = cy+radius*Math.sin(theta)-(1-orbit)*(1.2 + b)*h*.54;
        alpha = arrival*(1-.8*orbit);
      } else {
        const px = w*(w/h < .93 ? .52 : .716)+scale*(g.x*cos-g.y*sin+b*.12);
        const py = h*(.39-.76*handoff)-scale*(g.y*cos+g.x*sin+b*.12);
        const wave = Math.sin(angle*2.3+5*t+b*.37);
        x = mix(px,w*(1.05-u*1.12 + b*.26),t);
        y = mix(py,h*(.49+.23*wave+b*.6+a*.19),t);
        alpha = launch;
      }
      if (x < -12 || x>w+12 || y < -12 || y>h+12 || alpha <= 0) continue;
      const size = (w<700 ? 4 : 5)+8*a*a*a;
      ctx.globalAlpha = Math.min(1,alpha*(.35+.65*a));
      ctx.drawImage(g.sprite,x-size*.5,y-size*.5,size,size);
    }
  }
  const resize = new ResizeObserver(schedule);
  [hero,globe,contact].forEach(node => resize.observe(node));
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule);
  motion.addEventListener('change',schedule);
  schedule();
  return () => {
    resize.disconnect();
    removeEventListener('scroll',schedule);
    removeEventListener('resize',schedule);
    motion.removeEventListener('change',schedule);
    cancelAnimationFrame(frame);
  };
}
