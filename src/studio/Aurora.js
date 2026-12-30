import {useEffect, useRef} from 'react';

// Two cached curtains of light. The filaments are painted once, then the
// browser moves the sheets independently without redrawing the gradients.
function paint(canvas, layer) {
  const c = canvas.getContext('2d');
  if (!c) return;
  let seed=37;
  const random = () => {
    seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  c.clearRect(0,0,1600,850);
  if (!layer) {
    for (let i=0;i<720;i++) {
      c.fillStyle='rgba(212,238,255,' + random()*.77 + ')';
      c.fillRect(random()*1600,random()*850,random()*2,.8+random());
    }
  }
  c.globalCompositeOperation='lighter';
  const {cos,sin} = Math;
  for (let x=-100; x<1700; x++) {
    const t=x/1600;
    const phase=9*t+layer*2.2;
    const y=354+153*sin(phase+cos(7*t))+62*sin(phase*2.5)+28*cos(phase*3.5)+layer*100;
    const length=180+100*(1+cos(phase*1.7))+120*random();
    const strength=(.23+.45*random()) * (.67+.23*cos(phase*7)+.1*cos(phase*21));
    const slope=(t-.56)*.26+.05*sin(phase);
    const beam=c.createLinearGradient(x,y+35,x,y-length);
    const hue=layer ? 245+29*sin(phase):162+24*cos(phase);
    beam.addColorStop(0,'transparent');
    beam.addColorStop(.13,'hsla('+hue+',94%,55%,.11)');
    beam.addColorStop(.21,'hsla('+hue+',100%,64%,.38)');
    beam.addColorStop(.42,'hsla('+(hue+20)+',98%,58%,.23)');
    beam.addColorStop(1,'transparent');
    c.globalAlpha=strength;
    c.fillStyle=beam;
    c.beginPath();
    c.moveTo(x,y+35);c.lineTo(x+4,y+35);
    c.lineTo(x+slope*length+3,y-length);c.lineTo(x+slope*length,y-length);
    c.fill();
  }
  c.globalAlpha=1;
  c.globalCompositeOperation='source-over';
}
export default function Aurora({selected}) {
  const root=useRef(null);
  useEffect(()=>{
    const el=root.current;
    let drawn=false;
    const observer=new IntersectionObserver(([entry])=>{
      if (entry.isIntersecting && !drawn) {
        Array.from(el.children).forEach(paint);
        drawn=true;
      }
      el.classList.toggle('is-visible', entry.isIntersecting);
    },{rootMargin:'200px'});
    observer.observe(el);
    return ()=>observer.disconnect();
  },[]);
  return <div className="credit-sky" ref={root} aria-hidden="true" style={{'--drift':((selected%4)*4-6)+'%'}}>
    <canvas width="1600" height="850"/><canvas width="1600" height="850"/>
  </div>;
}
