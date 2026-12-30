import {useEffect, useRef} from 'react';
import {gsap, reducedMotion} from './motion';
import {coverage} from './data/impact';
import land from './data/land';

const rad = Math.PI / 180;
function point(lat, lon) {
  const c = Math.cos(lat * rad);
  return [c * Math.sin(lon * rad), Math.sin(lat * rad), c * Math.cos(lon * rad)];
}
const places = coverage.map(({lat, lon}) => point(lat, lon));
const dots = land.flatMap(([lat, ...edges]) => {
  const row = [];
  const spacing = 1.06 / Math.cos(lat * rad);
  for (let i = 0; i < edges.length; i += 2) {
    for (let x = Math.ceil(edges[i] / spacing) * spacing; x < edges[i + 1]; x += spacing) row.push(point(lat, x));
  }
  return row;
});

// Orthographic view. Rotate the earth itself, keeping the selected publisher in focus.
function paint(ctx, camera) {
  const {lat, lon, selected} = camera;
  const s = Math.sin(lon * rad), c = Math.cos(lon * rad);
  const tilt = Math.sin(lat * rad), level = Math.cos(lat * rad);
  const project = ([x, y, z]) => {
    const depth = x * s + z * c;
    return [320 + 259 * (x * c - z * s), 320 - 259 * (y * level - depth * tilt), depth * level + y * tilt];
  };
  const ring = (x, y, r) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
  };
  ctx.clearRect(0, 0, 640, 640);
  const halo = ctx.createRadialGradient(320, 320, 160, 320, 320, 317);
  halo.addColorStop(0, '#1b1134');
  halo.addColorStop(.61, '#482588');
  halo.addColorStop(.64, '#854ce55c');
  halo.addColorStop(1, '#50209700');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, 640, 640);
  const shade = ctx.createRadialGradient(155, 136, 28, 330, 300, 290);
  shade.addColorStop(0, '#4d2989');
  shade.addColorStop(.85, '#0b0715');
  shade.addColorStop(1, '#201044');
  ctx.fillStyle = shade;
  ring(320, 320, 259);
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = '#bc96ff8a';
  ctx.stroke();
  ctx.beginPath();
  for (let i = 0; i < 180; i++) {
    const a = i * 2 * rad, h = i % 15 ? 283 : 291;
    ctx.moveTo(320 + 279 * Math.sin(a), 320 + 279 * Math.cos(a));
    ctx.lineTo(320 + h * Math.sin(a), 320 + h * Math.cos(a));
  }
  ctx.stroke();
  ctx.strokeStyle = '#b397fa36';
  ctx.lineWidth = .65;
  ctx.beginPath();
  for (let l = -180; l < 180; l += 15) {
    for (let a = -90; a <= 90; a += 2) {
      const [x,y,z] = project(point(a, l));
      if (z > 0 && a !== -90) ctx.lineTo(x,y); else ctx.moveTo(x,y);
    }
    if (Math.abs(l) <= 75) {
      for (let a = -180; a <= 180; a += 2) {
        const [x,y,z] = project(point(l, a));
        if (z > 0 && a !== -180) ctx.lineTo(x,y); else ctx.moveTo(x,y);
      }
    }
  }
  ctx.stroke();
  const ink = ctx.createLinearGradient(90, 150, 510, 508);
  ink.addColorStop(0, '#f3eaff');
  ink.addColorStop(.45, '#b996ff');
  ink.addColorStop(1, '#6136c1');
  ctx.fillStyle = ink;
  ctx.beginPath();
  for (const p of dots) {
    const [x,y,z] = project(p);
    if (z <= 0) continue;
    const r = .44 + z * .92;
    ctx.moveTo(x + r,y); ctx.arc(x,y,r,0,2 * Math.PI);
  }
  ctx.fill();
  places.forEach((p,i) => {
    const [x,y,z] = project(p);
    if (z < .01 || i === selected) return;
    ring(x,y,3.4); ctx.fillStyle = '#fff'; ctx.fill();
  });
  if (selected < 0) return;
  const [x,y,z] = project(places[selected]);
  if (z <= 0) return;
  ctx.strokeStyle = '#ffdf94';
  ctx.fillStyle = '#ffdf94';
  ctx.lineWidth = 1.7;
  ring(x,y,18); ctx.stroke();
  ring(x,y,6); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x+12,y-13); ctx.lineTo(x+47,y-48); ctx.lineTo(x+67,y-48); ctx.stroke();
  ctx.font = 'bold 14px "JetBrains Mono", monospace';
  ctx.fillText(coverage[selected].place.toUpperCase(),x+74,y-43);
}

export default function Globe({selected, select}) {
  const ref = useRef(null);
  // Start facing the first publisher. Reserve the high-detail globe redraw
  // for direct interactions so the entrance stays on the compositor.
  const camera = useRef({lat: coverage[0].lat - 9, lon: coverage[0].lon + 7, selected: 0});
  useEffect(() => {
    const el = ref.current, ctx = el.getContext('2d');
    if (!ctx) return undefined;
    const state = camera.current;
    state.selected = selected;
    const draw = () => paint(ctx, state);
    const {lat,lon} = coverage[selected];
    const target = lon + 7;
    const delta = () => ((target - state.lon) % 360 + 540) % 360 - 180;
    const resize = new ResizeObserver(() => {
      const size = Math.min(1400, Math.round(el.clientWidth * Math.min(2, window.devicePixelRatio)));
      if (!size || el.width === size && el.height === size) return;
      el.width = el.height = size;
      ctx.setTransform(size / 640,0,0,size / 640,0,0);
      draw();
    });
    resize.observe(el);
    let tween, drag, frame;
    const focus = () => {
      state.selected = selected;
      if (!delta() && lat - 9 === state.lat) { draw(); return; }
      tween = gsap.to(state, {
        lon: state.lon + delta(), lat: lat - 9, duration: reducedMotion() ? 0 : 1.1,
        ease: 'power3.inOut', onUpdate: draw, onComplete: () => { state.lon = target; },
      });
    };
    const down = e => {
      if (!e.isPrimary || e.button !== 0) return;
      el.setPointerCapture(e.pointerId);
      tween?.kill();
      drag = {x: e.clientX, lon: state.lon};
    };
    const move = e => {
      if (!drag || !e.isPrimary) return;
      state.selected = -1;
      state.lon = drag.lon + (drag.x - e.clientX) * 250 / el.clientWidth;
      if (!frame) frame = requestAnimationFrame(() => { frame = 0; draw(); });
    };
    const end = e => {
      if (!drag || !e.isPrimary) return;
      const moved = Math.abs(e.clientX - drag.x);
      drag = null;
      if (e.type === 'pointercancel') { focus(); return; }
      // Snap to the nearest publisher after a drag. A tap advances one location.
      let next = (selected + 1) % coverage.length;
      if (moved > 5) {
        const distance = place => Math.abs(((place.lon + 7 - state.lon) % 360 + 540) % 360 - 180);
        next = coverage.reduce((best, place, i) => distance(place) < distance(coverage[best]) ? i : best, selected);
      }
      if (next === selected) focus(); else select(next);
    };
    focus();
    const listeners = {pointerdown: down, pointermove: move, pointerup: end, pointercancel: end};
    for (const [key, fn] of Object.entries(listeners)) el.addEventListener(key, fn);
    return () => {
      tween?.kill();
      cancelAnimationFrame(frame);
      resize.disconnect();
      for (const [key, fn] of Object.entries(listeners)) el.removeEventListener(key, fn);
    };
  }, [selected, select]);
  return <canvas ref={ref} className="world-globe" data-cursor="Turn" aria-hidden="true"/>;
}
