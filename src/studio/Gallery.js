import Scrubber from './Scrubber';
import {useEffect, useRef, useState} from 'react';
import {Arrow, Ext} from './Shell';
import {reducedMotion} from './motion';
import './gallery.css';

const pair = n => String(n).padStart(2, '0');
const wrap = (n, total) => ((n % total) + total) % total;
const delta = (n, total) => wrap(n + total / 2, total) - total / 2;
const tau = Math.PI * 2;
const {cos, sin} = Math;

// One press sheet per project. Each is rendered once close to the viewport.
// Only the position of the finished prints changes during a drag.
const editions = [
  ['#200942', '#efe5ff', ['Adversary', 'Pilot']],
  ['#f2e1c3', '#1d161b', ['AI Attack', 'Mind Map']],
  ['#ff542f', '#220f0b', ['ZeroDay', 'Forge']],
  ['#031923', '#b5fbff', ['Kernel', 'Ghost']],
  ['#f9a1c8', '#350827', ['Polymorphic', 'Shellcode Engine']],
  ['#dbfc59', '#15190e', ['Adversary', 'Emulation Framework']],
];

function drawPrint(canvas, i) {
  const c = canvas.getContext('2d');
  if (!c) return;
  const [paper, ink] = editions[i];
  c.fillStyle = paper;
  c.fillRect(0, 0, 640, 850);
  c.save();
  c.translate(320, 337);
  if (i === 0) {
    // Slowly varying sections of a luminous twisted wing.
    c.globalCompositeOperation = 'lighter';
    c.scale(.93, .93);
    c.rotate(-.48);
    for (let k = 0; k < 242; k++) {
      const t = k / 241, a = t * 3.56;
      const x = (t - .5) * 448;
      c.beginPath();
      c.ellipse(x, 62 * sin(t * tau), 51 + 12 * sin(a), 174 + 68 * cos(a * 3), a, 0, tau);
      c.strokeStyle = `hsla(${182 + 137 * t},96%,65%,.31)`;
      c.lineWidth = k % 14 === 0 ? 2.8 : 1.04;
      c.stroke();
    }
  } else if (i === 1) {
    // Offset sun and eccentric orbits.
    c.fillStyle = '#ff4520';
    c.beginPath(); c.arc(79, -15, 184, 0, tau); c.fill();
    c.strokeStyle = ink;
    for (let n = 0; n < 104; n++) {
      const t = n * tau / 104;
      c.beginPath();
      c.ellipse(92 * cos(t), 56 * sin(t), 173, 204 + 49 * cos(t * 3), t * .5, 0, tau);
      c.lineWidth = n % 9 === 0 ? 2.8 : 1.4;
      c.stroke();
    }
    c.fillStyle = paper;
    c.beginPath(); c.arc(-24, 10, 57, 0, tau); c.fill();
    c.fillStyle = ink;
    c.beginPath(); c.arc(-24, 10, 39, 0, tau); c.fill();
  } else if (i === 2) {
    // Stacked pressings in a shifting die.
    c.rotate(.47);
    for (let n = 0; n < 48; n++) {
      const t = n / 47, x = 34 * sin(t * tau), y = 154 - 346 * t;
      const r = 161 + 79 * cos(7.7 * t - .51);
      c.beginPath();
      c.ellipse(x, y, r, r * .39, -.22 * sin(6.1 * t), 0, tau);
      c.fillStyle = ink; c.fill();
      c.strokeStyle = paper; c.lineWidth = 3.5; c.stroke();
    }
    c.fillStyle = '#ffe2bc';
    c.beginPath(); c.ellipse(0, -193, 102, 37, .04, 0, tau); c.fill();
  } else if (i === 3) {
    // A spectral cloth rendered as rows of halftone points.
    c.scale(1, .85);
    c.rotate(-.18);
    c.globalCompositeOperation = 'lighter';
    for (let n = 0; n < 105; n++) {
      const t = n / 104;
      for (let j = 0; j < 146; j++) {
        const a = j / 145, x = (a - .5) * 745;
        const r = Math.exp(-12 * (a - .46) ** 2);
        const y = 302 * (t - .23) - 241 * r * sin(t * 3.4 + .46)
          + sin(21 * a + t * 6) * (46 + 22 * sin(17 * a)) + 57 * cos(6 * a + t);
        const size = 1.05 + 2.5 * Math.pow(.5 + .5 * sin(a * 18 + 3 * t), 3);
        c.fillStyle = `hsla(${173 + 72 * t},92%,66%,${.38 + .44 * r})`;
        c.fillRect(x, y, size, size);
      }
    }
  } else if (i === 4) {
    // Folded mirror strips with staggered, sharply cut ends.
    c.scale(.93, .93);
    c.rotate(-.48);
    for (let j = 0; j < 30; j++) {
      const t = j / 29;
      const y = -225 + 452 * t, shift = 61 * sin(8 * t);
      const g = c.createLinearGradient(-225 + shift, y, 224 + shift, y);
      ['#28091f','#80285a','#ffdaed','#fff6f6','#512140','#210519','#ad447f','#fff4f3','#3e0923'].forEach((col,k) => g.addColorStop(k / 8,col));
      c.fillStyle = g; c.fillRect(-225 + shift, y, 449, 14);
    }
  } else {
    // A binary rosette with irregular lobes, the outside contours inverted.
    c.rotate(.24);
    for (let k = 105; k > 0; k--) {
      const t = k / 105;
      c.beginPath();
      for (let j = 0; j <= 240; j++) {
        const a = tau * j / 240;
        const r = (52 + 226 * t) * (1 + .16 * cos(5 * a + 7.5 * t));
        c.lineTo(r * cos(a), r * sin(a) * .92);
      }
      c.closePath();
      c.fillStyle = k % 3 ? ink : paper;
      c.fill();
    }
  }
  c.restore();
  // Print grain stays fixed to the paper, even while turning.
  let seed = 179 + i;
  for (let n = 0; n < 23000; n++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    c.fillStyle = n % 2 ? 'rgba(255,255,255,.13)' : 'rgba(0,0,0,.095)';
    c.fillRect(seed % 640, (seed >>> 16) % 850, 1.4, 1.4);
  }
}

export default function Gallery({projects, notes}) {
  const total = projects.length;
  const [selected, setSelected] = useState(0);
  const wall = useRef(null);
  const animator = useRef(null);

  useEffect(() => {
    const stage = wall.current;
    const prints = [...stage.children];
    const rail = stage.closest('.gallery').querySelector('.gallery-scrub');
    let wheel = null;
    const motion = !reducedMotion();
    let current = 0, goal = 0, tilt = 0, pitch = 0, pointer = null;
    let width = 1, frame = 0, printFrame = 0, last = 0, suppress = false;
    const layout = () => {
      prints.forEach((print,i) => {
        const d = delta(i - current, total), dist = Math.abs(d);
        const x = d * width * (1.16 - .061 * dist);
        const z = -.23 * dist * width;
        const y = -width * .045 * d * d;
        const turn = 37 * Math.tanh(.86 * d);
        print.style.transform = `translate3d(${x}px, ${y}px, ${z}px) rotateY(${turn}deg) rotateZ(${d * 1.5}deg)`;
        print.style.opacity = Math.max(0, Math.min(1 - dist * .13, (total / 2 - dist) * 2));
        print.style.pointerEvents = dist > 2.45 ? 'none' : '';
      });
      stage.style.setProperty('--lean', `${tilt}deg`);
      stage.style.setProperty('--pitch', `${pitch}deg`);
    };
    const animate = now => {
      frame = 0;
      const elapsed = Math.min(50, now - last);
      last = now;
      current += (goal - current) * (1 - Math.exp(-elapsed / 105));
      if (Math.abs(current - goal) < .0006) current = goal;
      layout();
      if (current !== goal) frame = requestAnimationFrame(animate);
    };
    const stopWheel = () => {
      clearTimeout(wheel?.timer);
      wheel = null;
    };
    const select = index => {
      stopWheel();
      goal = index;
      setSelected(wrap(index, total));
      if (!motion) { current = goal; layout(); }
      else if (!frame) { last = performance.now(); frame = requestAnimationFrame(animate); }
    };
    animator.current = {
      step: direction => select(goal + direction),
      go: index => select(goal + delta(index - goal, total)),
    };
    const resize = new ResizeObserver(() => {
      width = prints[0].offsetWidth;
      layout();
    });
    resize.observe(prints[0]);
    const paint = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      paint.disconnect();
      // Prioritize the center and its two neighbors without stalling scroll.
      const order = prints.map((_,i) => i).sort((a,b) => Math.abs(delta(a-goal,total)) - Math.abs(delta(b-goal,total)));
      const next = () => {
        const i = order.shift();
        drawPrint(prints[i].querySelector('canvas'), i);
        if (order.length) printFrame = requestAnimationFrame(next);
      };
      next();
    }, {rootMargin: '650px'});
    paint.observe(stage);
    // A horizontal trackpad gesture, Shift+wheel, or a standard mouse wheel
    // over the scrubber browses the prints. A vertical swipe scrolls the page.
    const onWheel = event => {
      if (pointer || event.ctrlKey || event.metaKey) return;
      const horizontal = Math.abs(event.deltaX) > Math.abs(event.deltaY);
      const direct = event.currentTarget === rail || event.shiftKey;
      if (!horizontal && !direct) return;
      const amount = horizontal ? event.deltaX : event.deltaY;
      if (!amount) return;
      if (event.cancelable) event.preventDefault();
      const units = event.deltaMode === 1 ? 24 : event.deltaMode === 2 ? width : 1;
      if (!wheel) wheel = {distance:0, origin:goal};
      clearTimeout(wheel.timer);
      wheel.distance += amount*units;
      const travel = wheel.distance / Math.max(200,width * .96);
      // Follow deliberate swipes and absorb the fading tail of inertia.
      const steps = Math.sign(travel) * Math.min(2,Math.max(1,Math.round(Math.abs(travel))));
      const dest = wheel.origin + (Math.abs(wheel.distance) > 32 ? steps : 0);
      if (motion) {
        current += (wheel.origin + Math.min(2,Math.max(-2,travel)) - current) * .55;
        cancelAnimationFrame(frame);
        frame=0;
        layout();
      }
      setSelected(wrap(dest,total));
      wheel.timer=setTimeout(()=>select(dest),110);
    };
    const down = event => {
      if (event.button !== 0 || !event.isPrimary) return;
      if (wheel) select(Math.round(current));
      suppress = false;
      pointer = {id:event.pointerId, x:event.clientX, y:event.clientY, start:current, last:event.clientX, speed:0, time:event.timeStamp};
    };
    const move = event => {
      if (!pointer) {
        if (!motion || event.pointerType !== 'mouse') return;
        const box = stage.getBoundingClientRect();
        tilt = 4 * ((event.clientX - box.left) / box.width - .5);
        pitch = -5 * ((event.clientY - box.top) / box.height - .5);
        stage.style.setProperty('--lean', `${tilt}deg`);
        stage.style.setProperty('--pitch', `${pitch}deg`);
        return;
      }
      if (pointer.id !== event.pointerId) return;
      const dx = event.clientX - pointer.x;
      if (!suppress) {
        if (Math.abs(dx) < 7 || Math.abs(dx) < Math.abs(event.clientY - pointer.y)) return;
        stage.setPointerCapture(pointer.id);
        pointer.start=current;
        suppress = true;
        cancelAnimationFrame(frame);
        frame = 0;
      }
      pointer.speed = (event.clientX - pointer.last) / Math.max(8,event.timeStamp - pointer.time);
      pointer.time = event.timeStamp;
      pointer.last = event.clientX;
      current = pointer.start - dx / width;
      if (motion) layout();
    };
    const release = event => {
      if (event.pointerId !== pointer?.id) return;
      if (suppress) {
        const impulse = event.timeStamp - pointer.time < 90 ? pointer.speed * 100 / width : 0;
        const distance = pointer.x - event.clientX;
        const moved = Math.abs(distance) >= Math.min(70,width*.2);
        const fling = Math.abs(distance)>18 && Math.abs(impulse)>.24;
        const origin = Math.round(pointer.start);
        const travel = Math.round(Math.abs(distance)/width);
        const snap = moved || fling ? origin+Math.sign(distance)*Math.max(1,travel) : origin;
        select(event.type === 'pointercancel' ? goal : snap);
      }
      pointer = null;
    };
    const leave = () => {
      if (!suppress) pointer = null;
      tilt = pitch = 0;
      if (!pointer) layout();
    };
    const cancel = event => { if (suppress && event.detail) event.preventDefault(); };
    const events = {pointerdown:down, pointermove:move, pointerup:release, pointercancel:release, pointerleave:leave, click:cancel};
    stage.addEventListener('wheel',onWheel,{passive:false});
    rail.addEventListener('wheel',onWheel,{passive:false});
    Object.entries(events).forEach(([key,fn]) => stage.addEventListener(key,fn));
    return () => {
      stopWheel();
      stage.removeEventListener('wheel',onWheel);
      rail.removeEventListener('wheel',onWheel);
      Object.entries(events).forEach(([key,fn]) => stage.removeEventListener(key,fn));
      cancelAnimationFrame(frame);
      cancelAnimationFrame(printFrame);
      resize.disconnect(); paint.disconnect();
    };
  }, [total]);

  useEffect(() => {
    if (wall.current.contains(document.activeElement)) wall.current.children[selected].focus({preventScroll:true});
  }, [selected]);

  const step = direction => animator.current?.step(direction);
  const keys = event => {
    if (event.target.tagName === 'INPUT' || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
    event.preventDefault();
    step(event.key === 'ArrowRight' ? 1 : -1);
  };
  const selectedProject = projects[selected];
  return <section className="work gallery" id="work" aria-labelledby="work-title" aria-roledescription="carousel" onKeyDown={keys}>
    <div className="gallery-heading st-pad">
      <h2 className="st-display" id="work-title" data-rise>Open <em>source.</em></h2>
      <div className="gallery-ctrl">
        <button type="button" aria-label="Previous project" onClick={() => step(-1)}><Arrow/></button>
        <span className="st-meta">{pair(selected + 1)} / {pair(total)}</span>
        <button type="button" aria-label="Next project" onClick={() => step(1)}><Arrow/></button>
      </div>
    </div>
    <div className="gallery-room">
      <div className="gallery-wall" aria-keyshortcuts="ArrowLeft ArrowRight" ref={wall} data-cursor="Drag">
        {projects.map((p,i) => {
          const [background,color,words] = editions[i];
          const active = selected === i;
          return <a key={p.id} className="gallery-sheet" href={p.githubUrl} style={{color,background}} target="_blank" rel="noopener noreferrer" draggable={false}
            data-cursor={active ? '↔ Drag' : 'Select'} tabIndex={active ? 0 : -1} aria-label={active ? `Open ${p.title} on GitHub` : `Select ${p.title}`}
            onClick={event => {
              if (active || event.defaultPrevented || event.ctrlKey || event.metaKey) return;
              event.preventDefault();
              animator.current?.go(i);
            }}>
            <div className="gallery-ink" aria-hidden="true">
              <canvas width="640" height="850"/>
              <div className="gallery-register"><span>{pair(i + 1)}</span><span>{notes[i][0]}</span></div>
              <p className="st-display">{words.map(word => <span key={word}>{word}</span>)}</p>
            </div>
          </a>;
        })}
      </div>
    </div>
    <label className="gallery-scrub st-pad">
      <span className="st-meta"><span>Drag or swipe</span><span className="gallery-mouse"> · Scroll here</span></span>
      <Scrubber aria-label="Browse projects" min="0" max={total-1} step="1" value={selected} aria-valuetext={selectedProject.title}
        style={{'--offset':(100*selected/(total-1))+'%'}} onValue={index=>animator.current?.go(index)}/>
      <span className="st-meta">{pair(selected+1)} / {pair(total)}</span>
    </label>
    <div className="gallery-strip st-pad">
      <div className="gallery-index" role="group" aria-label="Choose a project">
        {projects.map((p,i) => <button type="button" aria-label={p.title} aria-pressed={i === selected} key={p.id} onClick={() => animator.current?.go(i)}>{pair(i+1)}</button>)}
      </div>
      <div className="gallery-copy" aria-live="polite" aria-atomic="true">
        <h3>{selectedProject.title}</h3>
        <p>{notes[selected][1]}</p>
      </div>
      <Ext href={selectedProject.githubUrl}>View on GitHub</Ext>
    </div>
  </section>;
}
