import {useRef} from 'react';

// Mobile range controls can emit a new value on touch-down before the
// browser recognizes vertical scrolling. Defer that first value until a
// tap or horizontal intent is clear. Mouse and keyboard stay native.
export default function Scrubber({onValue, ...props}) {
  const gesture=useRef(null);
  function down(e) {
    if (e.pointerType==='touch' && e.isPrimary) {
      gesture.current={id:e.pointerId,x:e.clientX,y:e.clientY};
    }
  }
  function move(e) {
    const g=gesture.current;
    if (!g || g.id!==e.pointerId || g.axis) return;
    const dx=Math.abs(e.clientX-g.x), dy=Math.abs(e.clientY-g.y);
    if (Math.max(dx,dy) < 6) return;
    g.axis=dx>dy?'x':'y';
    if (g.axis==='x' && g.pending!==undefined) onValue(g.pending);
  }
  function end(e) {
    const g=gesture.current;
    if (!g || g.id!==e.pointerId) return;
    gesture.current=null;
    if (e.type==='pointerup' && !g.axis && g.pending!==undefined) onValue(g.pending);
  }
  function change(e) {
    const value=e.target.valueAsNumber;
    const g=gesture.current;
    if (!g || g.axis==='x') onValue(value);
    else g.pending=value;
  }
  return <input type="range" {...props} onChange={change} onPointerDown={down}
    onPointerMove={move} onPointerUp={end} onPointerCancel={end}/>;
}
