import {useEffect, useRef} from 'react';
import './CampusArt.css';

// An imagined, low-angle glass skyline. All measurements are in the same
// 1600 × 900 space so the edge lights follow each facade as the framing changes.
function paint(canvas) {
  const ctx = canvas.getContext('2d');
  const {clientWidth:w, clientHeight:h} = canvas;
  if (!ctx || !w || !h) return;
  const dpi = Math.min(Math.max(1.3,devicePixelRatio), 2.25, 2600/w);
  const width = Math.round(w*dpi), height = Math.round(h*dpi);
  if (canvas.width === width && canvas.height === height) return;
  canvas.width = width;
  canvas.height = height;
  const scale = Math.max(width/1600,height/900);
  const crop = Math.max(0,1600-width/scale);
  ctx.setTransform(scale,0,0,scale,-.69*crop*scale,(height-900*scale)*.1+scale*23);
  let seed = 219;
  const rnd = () => (seed = Math.imul(48271,seed) >>> 0)/4294967296;
  const mix = (a,b,t) => [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];

  function tint(gradient, colors) {
    colors.forEach((c,i) => gradient.addColorStop(i/(colors.length-1),c));
    return gradient;
  }
  const gradient = (from,to,...colors) => tint(ctx.createLinearGradient(...from,...to),colors);
  function glow(x,y,r,...colors) {
    ctx.fillStyle = tint(ctx.createRadialGradient(x,y,0,x,y,r),colors);
    ctx.fillRect(x-r,y-r,2*r,2*r);
  }
  function shape(points,color,weight=0) {
    ctx.beginPath();
    for (const p of points) ctx.lineTo(...p);
    if (weight) {
      ctx.lineWidth = weight;
      ctx.strokeStyle = color;
      ctx.stroke();
    } else {
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
    }
  }
  function beam(a,b,color,width=2) {
    for (const [size,opacity] of [[13,'12'],[6,'23'],[2,'66'],[1,'ff']]) {
      shape([a,b],color+opacity,size*width);
    }
    shape([a,b],'#fff4db',width*.33);
  }

  ctx.fillStyle = gradient([400,0],[620,600],'#1e1151','#6845c0','#f18999','#ffbb72');
  ctx.fillRect(0,-24,1600,924);
  glow(707,296,537,'#fffec3','#ff9c5599','#fe247500');
  // Long shapes catch the last light above the skyline.
  for (let i=0; i<125; i++) {
    const x = rnd()*1700-140, y = rnd()*420, d = rnd()*360;
    shape([[x,y],[x+d,y-d*.28],[x+50,y+4]],i%5 ? '#ffc2da10' : '#5a429922');
  }
  for (let i=0; i<310; i++) {
    ctx.fillStyle = i%8 ? '#fcf8ff77' : '#fff5d7';
    ctx.fillRect(rnd()*1600,rnd()*340,1+rnd(),1.2);
  }

  // Project a facade as horizontal storeys and vertical fins. Glass panels
  // share a reflected horizon but have independent lighting and mullions.
  function face(a,b,cols,rows,colors,light) {
    const foot = p => [p[0]+(p[0]-602)*(1100-p[1])/(1240+p[1]),1100];
    const c = foot(a), d = foot(b);
    function point(u,v) {
      const t = v*(.6+.4*v);
      return mix(mix(a,b,u),mix(c,d,u),t);
    }
    shape([a,b,d,c],gradient(a,b,...colors));
    for (let j=0; j<rows; j++) {
      const v=j/rows, next=(j+1)/rows;
      const strip = (u,t,x,y,color) => shape([point(u,t),point(x,t),point(x,y),point(u,y)],color);
      const lit = rnd()>.69;
      strip(0,v,1,next,lit ? '#f1bcfc11' : '#08062119');
      for (let i=0; i<cols; i++) {
        const u=i/cols, right=(i+1)/cols;
        strip(u,v,right,next,rnd()<.5 ? '#b4d4ff11' : '#02032129');
        if (rnd() < (lit ? .48 : .17)) {
          strip(u,v,right,next,light+'38');
          strip(u+.005,v+.12/rows,right-.005,v+.22/rows,light+(rnd()<.43 ? 'fa' : '8b'));
          if (rnd()<.37) strip(u+.015,v+.36/rows,right,v+.41/rows,'#fff7cf9e');
        }
      }
      strip(0,v,1,v+.14/rows,'#06041dcc');
      shape([point(0,v),point(1,v)],'#d0bfff80',1.1);
      if (j%5===0) {
        strip(0,v,1,v+.24/rows,'#15122d');
        shape([point(0,v),point(1,v)],light+'b9',1.8);
      }
    }
    for (let i=0; i<=cols; i++) {
      const u=i/cols;
      const thick = i%4===0 ? 4.4 : 1.4;
      shape([point(u,0),point(u,1)],'#080921c9',thick);
      shape([point(u,0),point(u,1)],'#baaaff70',thick*.26);
    }
    beam(a,b,light,1.6);
    return {point};
  }
  const violet = ['#252066','#1b1847','#363878','#11102f'];
  const nightside = ['#5842bb','#271c5e','#0a102e','#332966','#121025'];
  const dusk = ['#f88855','#9d4d6b','#56337d','#1a1b4e','#6548aa','#17163c'];
  face([316,190],[603,366],14,24,dusk,'#ffbc70');
  face([12,338],[316,190],14,24,nightside,'#a193f8');
  face([554,412],[851,277],12,21,violet,'#ce9cff');
  face([1430,-22],[1110,335],13,24,dusk,'#ffb16a');
  face([1430,-22],[1660,154],13,24,violet,'#ab99ff');
  face([137,129],[-90,11],9,24,violet,'#76d9ff');
  const left = face([1023,107],[530,354],22,21,
    ['#ffcf8b','#ef824c','#ad5680','#663f94','#482885','#201444','#0f1431'],'#ffb558');
  const right = face([1023,107],[1288,269],14,21,nightside,'#a983ff');
  // Outriggers and exposed high-voltage busways along the front corner.
  for (const {point} of [left,right]) {
    for (const u of [0,.036,.068,.202,.985]) {
      const a=point(u,0), b=point(u,1);
      shape([a,b],'#14102ed4',8);
      beam(a,b,u===.202 ? '#9a85ff' : '#ff9d46',u===0 ? 3.6 : 1.2);
    }
    for (const i of [1,5,10]) beam(point(0,i/21),point(1,i/21),'#ff8d35',2);
  }
  glow(1022,110,157,'#ffedbe9a','#e44f4415','#ee873000');
  glow(717,250,258,'#fff8cecc','#ff974437','#ff652100');

  // Light trails sweep across the foreground at three different depths.
  ctx.globalCompositeOperation = 'lighter';
  function route(offset,color,thick) {
    ctx.beginPath();
    ctx.moveTo(-130,126+offset*2.3);
    ctx.bezierCurveTo(396,591+offset,1202,467-offset*.3,1770,43+offset*2.6);
    ctx.strokeStyle = color;
    ctx.lineWidth = thick;
    ctx.stroke();
  }
  for (const [y,color] of [[0,'#fb7033'],[24,'#fa9e36'],[86,'#8030ff']]) {
    route(y,color+'10',56);
    route(y,color+'30',15);
    route(y,color+'bc',3.4);
    route(y,'#fff1c9cc',1.5);
    for (let i=0; i<12; i++) route(y+rnd()*30-15,color+'70',rnd()*1.7);
  }
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = gradient([0,180],[0,800],'#09061d00','#09061d25','#09061d96');
  ctx.fillRect(0,-24,1600,924);
}

export default function CampusArt() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const resize = new ResizeObserver(() => paint(canvas));
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      resize.observe(canvas);
      observer.disconnect();
    }, {rootMargin:'100% 0px'});
    observer.observe(canvas);
    return () => { observer.disconnect(); resize.disconnect(); };
  }, []);
  return <canvas className="campus-art" ref={ref} aria-hidden="true"/>;
}
