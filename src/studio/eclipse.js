// A single fullscreen triangle. An analytic disk and a lensed second image of
// it share polar coordinates, with noise advected along the orbital direction.
const vertex = `#version 300 es
void main() {
  vec2 p = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.);
  gl_Position = vec4(p,0.,1.);
}`;
const fragment = `#version 300 es
precision highp float;
uniform vec2 size, mouse;
uniform float time, progress, portrait;
out vec4 pixel;
float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  p3 += dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 p) {
  vec2 i=floor(p), a=fract(p);
  a=a*a*(3.-2.*a);
  return mix(mix(hash(i),hash(i+vec2(1,0)),a.x),
    mix(hash(i+vec2(0,1)),hash(i+vec2(1)),a.x),a.y);
}
float marbling(vec2 v) {
  float a = .55, f = 0.;
  for(int j=0;j<5;j++) {
    f += a * noise(v);
    v = mat2(1.89,.61,-.61,1.89)*v+18.32;
    a *= .5;
  }
  return f;
}
mat2 spin(float phi) {
  return mat2(cos(phi),sin(phi),-sin(phi),cos(phi));
}
float stars(vec2 p) {
  vec2 cell = floor(p);
  float mag = hash(cell);
  vec2 d = fract(p)-.1-.8*vec2(hash(cell+82.),hash(cell-12.));
  return smoothstep(.76,1.,mag) * exp(-340.*dot(d,d));
}
vec3 fire(float x, vec3 tint) {
  return tint*x + vec3(.92,.71,.42)*x*x*.32 + vec3(.3,.35,.62)*pow(x,3.)*.084;
}
void main() {
  vec2 uv = gl_FragCoord.xy / size;
  float wave = sin(3.141593*progress);
  float t = time*.16 + progress*4.;
  vec2 origin = mix(vec2(.74,.515),vec2(.58,.717),portrait) + mouse*.028;
  float scale = mix(min(size.x*.196,size.y*.322), min(size.x*.262,size.y*.141), portrait);
  vec2 p = (uv-origin)*size/(scale*(.92+.40*wave));
  p *= spin(.32 - .86*progress + .18*mouse.y+.045*sin(time*.35));
  float r = max(.0001,length(p));
  float angle = atan(p.y,p.x);
  float horizon = r - .875;
  vec2 dir = p/r;
  // A field of distant dust bends towards the rim.
  vec2 space = p + .34*dir/(r+.15);
  float mist=marbling(space*1.65+vec2(.6,-.15)*t);
  float dust=stars(space*13.-mouse*.1)+.74*stars(space*29.+.33*t);
  vec3 sky = vec3(.016,.009,.038) + vec3(.23,.077,.34)*mist*mist
    + vec3(.85,.73,1.)*dust*(.5+mist);
  vec3 ember = mix(vec3(1.5,.217,.022),vec3(.5,.17,1.15),smoothstep(.14,.75,progress));
  ember = mix(ember,vec3(1.4,.52,.045),smoothstep(.67,1.,progress));
  // Filament structure of the photon ring.
  vec2 a = spin(-t+.7*r)*dir;
  float grain = marbling(4.*a+dir*vec2(1.2,-.9)*horizon);
  float ring = abs(horizon);
  float corona=exp(-ring*(2.7+3.*grain))*(.34+1.5*grain*grain)
     + .88*exp(-ring*52.) + 2.1*exp(-ring*380.);
  float arc = noise(a*34.+ring*4.);
  float ripples = marbling(vec2(10.*a.x+5.*a.y+ring*2.,ring*104.+grain*3.));
  corona *= .51 + .86*ripples+.3*arc;
  float beam = smoothstep(-.9,.92,dot(dir,normalize(vec2(-.85,.4))));
  sky += fire(corona*(.6+.68*beam),ember);
  sky = mix(vec3(.017,.008,.029)+ember*.065*pow(min(1.,r/.87),6.),sky,smoothstep(-.018,.0,horizon));
  // The far side is pulled up over the shadow. In front, individual luminous
  // bands cross it at different velocities, preserving the narrow dark core.
  float tilt = .17 + .105*wave + .045*mouse.x;
  float bend = .92*exp(-1.4*p.x*p.x);
  float vertical = p.y + .21*bend - .04;
  vec2 disk = vec2(p.x, vertical/tilt);
  float d = length(disk);
  float u = atan(disk.y,disk.x);
  float inner = smoothstep(.94,1.13,d);
  float outer = exp(-max(0.,d-1.)*.64);
  float behind = smoothstep(-.12,.11,vertical);
  float visible = mix(1.,smoothstep(.86,1.22,r),behind);
  float phase = t/(.42+d*.46) + u;
  float flow = marbling(vec2(d*4.4+sin(phase*2.)*.31, 3.*cos(phase)+.61*d));
  float bands = noise(vec2(d*62.+flow*5.,sin(phase)*4.5));
  float streaks = noise(vec2(d*183.+flow*3.,cos(phase)*1.8));
  float radiance = (.58+flow*flow*3.+bands*.59+streaks*.43) * inner*outer*visible;
  radiance *= .91-.34*sin(u+1.1);
  float halo = exp(-abs(vertical)*7.)*exp(-.54*abs(p.x))*visible;
  sky += fire(radiance+.68*halo, mix(ember,vec3(1.31,.23,.064),.23));
  // Fainter secondary arc and reflected pinpricks around the front surface.
  float layer = max(0.,horizon);
  float lens = exp(-layer*6.)*smoothstep(-.025,.045,horizon)*(.5+.5*dir.y);
  sky += fire(lens*(.4+grain+ripples*1.5),ember);
  sky += vec3(.55,.37,.21)*smoothstep(.87,1.5,r)*stars(vec2(50.*r,22.*sin(angle-t*.2)));
  sky = 1.-exp(-1.04*sky);
  sky += .028*(hash(gl_FragCoord.xy)-.5);
  pixel=vec4(sky,1.);
}`;

export function mount(canvas, state) {
  const gl = canvas.getContext('webgl2', {antialias: false, alpha: true, depth: false, powerPreference: 'low-power'});
  if (!gl) return;
  const program = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    if (import.meta.env.DEV) console.warn('Eclipse shader', gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    return;
  }
  gl.useProgram(program);
  const uniform = name => gl.getUniformLocation(program, name);
  const size = uniform('size'), time = uniform('time'), mouse = uniform('mouse');
  const progress = uniform('progress'), portrait = uniform('portrait');
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const stage = canvas.parentElement;
  let x = 0, y = 0, mx = 0, my = 0, elapsed = 0, last = 0, frame, visible = false;
  const move = e => {
    const box = stage.getBoundingClientRect();
    mx = (e.clientX - box.left) * 2 / box.width - 1;
    my = 1 - (e.clientY - box.top) * 2 / box.height;
  };
  const leave = () => { mx = 0; my = 0; };
  function paint() {
    gl.uniform1f(time, elapsed);
    gl.uniform1f(progress, state.progress);
    gl.uniform2f(mouse, x, y);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function tick(now) {
    const delta = now - last;
    if (delta > 30) {
      last = now;
      elapsed += Math.min(delta, 60) * .001;
      x += (mx - x) * .105;
      y += (my - y) * .105;
      paint();
    }
    frame = requestAnimationFrame(tick);
  }
  function run() {
    cancelAnimationFrame(frame);
    if (visible && !document.hidden && motion.matches) frame = requestAnimationFrame(tick);
    else paint();
  }
  const view = new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); });
  const resize = new ResizeObserver(() => {
    const {clientWidth: w, clientHeight: h} = canvas;
    if (!w || !h) return;
    const ratio = Math.min(devicePixelRatio, 1.65, Math.sqrt(1240000/(w*h)));
    canvas.width = Math.round(w*ratio);
    canvas.height = Math.round(h*ratio);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(size, canvas.width, canvas.height);
    gl.uniform1f(portrait, w <= 740 || w / h <= .8 ? 1 : 0);
    paint();
  });
  resize.observe(canvas);
  view.observe(canvas);
  motion.addEventListener('change', run);
  document.addEventListener('visibilitychange', run);
  stage.addEventListener('pointermove', move);
  stage.addEventListener('pointerleave', leave);
  return () => {
    cancelAnimationFrame(frame);
    resize.disconnect();
    view.disconnect();
    motion.removeEventListener('change', run);
    document.removeEventListener('visibilitychange', run);
    stage.removeEventListener('pointermove', move);
    stage.removeEventListener('pointerleave', leave);
    gl.deleteProgram(program);
  };
}
