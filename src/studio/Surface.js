import {useEffect, useRef} from 'react';

// "Beneath the surface": folded spectral silk over a lit circuit layer.
// The pointer leaves a decaying trail that parts the fabric and shows what is
// underneath. Raw WebGL2. The homepage adds a refracting glass pass over the silk.
// Decorative only: content, links and reading never depend on it.

const VERT = `#version 300 es
precision highp float;
out vec2 uv;
void main(){
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  uv = p;
  gl_Position = vec4(p * 2. - 1., 0., 1.);
}`;

const NOISE = `
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
`;

// Trail: previous frame drifts along a slow noise field, fades, and receives
// a soft capsule between the last two pointer positions.
const TRAIL = `#version 300 es
precision highp float;
in vec2 uv; out vec4 o;
uniform sampler2D prev;
uniform vec2 a, b;       // pointer segment, uv space
uniform float aspect, radius, power, time;
${NOISE}
void main(){
  vec2 flow = vec2(noise(uv * 5. + time * .12) - .5, noise(uv * 5. + 7.3 - time * .1) - .5);
  float v = texture(prev, uv - flow * .0022).r;
  v = max(0., v * .982 - .0016);
  vec2 p = uv, pa = p - a, ba = b - a;
  pa.x *= aspect; ba.x *= aspect;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0., 1.);
  float d = length(pa - ba * h);
  v += smoothstep(radius, 0., d) * power;
  o = vec4(min(v, 1.), 0., 0., 1.);
}`;

const COMPOSITE = `#version 300 es
precision highp float;
in vec2 uv; out vec4 o;
uniform sampler2D trail;
uniform vec2 res;
uniform float time, seed, fade;
uniform int mode;
uniform vec3 accent;
${NOISE}

// Warped, tapering folds. The main crease emits a sharp caustic and a
// much wider halo. Suppress the fine filaments below the pixel footprint.
vec3 silk(vec2 p, float t, float phase){
  float x = p.x + .12 * sin(p.y * 6.5 - t + phase) - .1 * p.y;
  float lift = sin(6.1 * x - t * .64 + phase);
  float curl = sin(3.8 * x + t * .48 + phase);
  float width = .098 + .064 * curl;
  float y = (p.y - .105 * lift - .049 * curl - .24 * x) / width;
  y += .23 * sin(3. * y + 6. * x + t * .55) + .075 * sin(8. * y - t);
  float body = exp2(-.78 * y * y);
  float light = .54 + .46 * sin(5. * x - .7 * y + t + phase);
  float edge = abs(y - .42 * sin(2. * x - t * .6));
  float sheen = 1. / (1. + 20. * edge * edge);
  float thread = y * 7. + .15 * sin(11. * x + t);
  float hair = (1. - smoothstep(.09, .55, fwidth(thread))) *
    (1. - smoothstep(.0, .24, abs(fract(thread) - .5)));
  vec3 dye = mix(vec3(.22, .035, .89), vec3(.79, .095, .87), .5 + .5 * curl);
  dye = mix(dye, vec3(.04, .67, 1.), smoothstep(.53, 1., -lift));
  vec3 highlight = mix(dye, vec3(.91, .87, 1.), .32 + .45 * light);
  return dye * body * (.13 + .33 * light + .22 * hair)
    + highlight * (sheen * (.22 + .49 * light) + .44 * exp2(-edge * 39.));
}

// Routed traces: quarter-arc Truchet tiles with travelling pulses and pads.
vec3 circuit(vec2 p){
  vec2 g = p * 7.;
  vec2 id = floor(g), f = fract(g);
  float r = hash(id + seed);
  if (r > .5) f.x = 1. - f.x;
  float d1 = abs(length(f) - .5), d2 = abs(length(f - 1.) - .5);
  float d = min(d1, d2);
  vec2 c = d1 < d2 ? f : f - 1.;
  float ang = atan(c.y, c.x) * .6366;
  float line = smoothstep(.055, .0, d);
  float glow = smoothstep(.34, .0, d) * .22;
  float pulse = smoothstep(.82, 1., fract(ang * .5 + time * .22 + r * 7.)) * line;
  float pad = step(.86, hash(id + 3.1 + seed)) * smoothstep(.2, .11, length(fract(g) - .5));
  // finer second layer, offset, for depth
  vec2 g2 = p * 19. + 3.7;
  vec2 f2 = fract(g2); float r2 = hash(floor(g2) + seed * 2.);
  if (r2 > .5) f2.x = 1. - f2.x;
  float e = min(abs(length(f2) - .5), abs(length(f2 - 1.) - .5));
  float fine = smoothstep(.05, .0, e) * .2;
  vec3 col = accent * (line * .6 + glow + fine) + vec3(1.) * (pulse * .95 + pad * .5);
  return col + accent * pad * .8;
}

// Case-page fields. Each is a different structure that the pointer trail lights up.
vec3 field(vec2 p, float m){
  vec3 base = vec3(.018, .015, .026) + accent * .028;
  float t = time;
  if (mode == 1) { // interference rings: two issuers, overlapping claims
    vec2 c1 = vec2(-.55 + .1 * sin(seed), .12), c2 = vec2(.6, -.18 + .1 * cos(seed));
    float v = sin(46. * length(p - c1) - t * .9) + sin(38. * length(p - c2) + t * .7);
    float line = smoothstep(.16, 0., abs(v));
    float core = smoothstep(.09, 0., length(p - c1)) + smoothstep(.09, 0., length(p - c2));
    return base + accent * (line * (.16 + m * 1.3) + core * .5);
  }
  if (mode == 2) { // nested containment cells, one of them never closing
    vec2 q = p * 2.6 + seed; vec2 id = floor(q), f = fract(q) - .5;
    float r = hash(id);
    float d = max(abs(f.x), abs(f.y));
    float rings = smoothstep(.035, 0., abs(fract(d * 5. - t * .12 * (r + .2)) - .5));
    float gap = step(.72, r) * step(abs(f.y), .09) * step(0., f.x);
    return base + accent * (rings * (1. - gap) * (.1 + r * .22 + m * 1.2));
  }
  if (mode == 3) { // memory cells with a sweep that stops short
    vec2 g = p * vec2(30., 30.) + seed; vec2 id = floor(g), f = fract(g);
    float cell = step(.14, f.x) * step(.14, f.y);
    float v = hash(id + floor(t * .5 + hash(id) * 9.));
    float sweep = smoothstep(.1, 0., abs(fract(t * .1) * 2.4 - 1.2 - p.x)) * step(p.x, .25);
    return base + accent * cell * (v * v * .26 + sweep * .7 + m * 1.2 * (.3 + v));
  }
  if (mode == 4) { // rows of records streaming past each other
    float row = floor(p.y * 24. + seed); float fy = fract(p.y * 24. + seed);
    float dir = hash(vec2(row, 3.)) > .5 ? 1. : -1.;
    float x = p.x * 7. + t * (hash(vec2(row, 1.)) * .5 + .12) * dir;
    float seg = step(.5, hash(vec2(floor(x), row))) * smoothstep(0., .08, fract(x)) * smoothstep(1., .9, fract(x));
    float bar = smoothstep(.5, .28, abs(fy - .5));
    return base + accent * seg * bar * (.18 + m * 1.2);
  }
  // 5: fracture lines, a surface that has already been broken into
  vec2 q = p * 3.2 + seed; vec2 id = floor(q), f = fract(q);
  float f1 = 9., f2 = 9.; float shade = 0.;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 o = vec2(float(i), float(j));
    vec2 h = vec2(hash(id + o), hash(id + o + 7.3));
    vec2 c = o + .5 + .42 * sin(t * .22 + 6.28 * h);
    float d = length(c - f);
    if (d < f1) { f2 = f1; f1 = d; shade = h.x; } else if (d < f2) f2 = d;
  }
  float edge = smoothstep(.07, 0., f2 - f1);
  return base + accent * (edge * (.42 + m * 1.5) + shade * .07 * (1. + m * 3.));
}

void main(){
  vec2 p = (uv - .5) * vec2(res.x / res.y, 1.);
  float m = texture(trail, uv).r;
  m = smoothstep(.02, .85, m);

  if (mode > 0) {
    vec3 c = field(p, m) + accent * m * .1;
    float vg = smoothstep(1.3, .2, length(p * vec2(.75, 1.05)));
    c *= mix(.3, 1., vg);
    c = mix(vec3(.022, .02, .032), c, smoothstep(0., .4, uv.y) * fade);
    c += (hash(uv * res + time) - .5) * .026;
    o = vec4(c, 1.);
    return;
  }

  // A wide sweep through the open space above the surname. On a phone
  // the composition lifts and tightens to fit above the first name.
  float portrait = 1. - smoothstep(.58, 1.12, res.x / res.y);
  float t = time * .28;
  vec2 q = (uv - vec2(.68, .675 + .014 * portrait)) * vec2(1.63 - .69 * portrait, 1. + .44 * portrait);
  q += vec2(.035, -.056) * m;
  float bend = .39 * sin(2.7 * q.x - .44 * t) - .7 * q.x;
  q.y += .24 * bend;
  vec3 front = silk(q, t, .18);
  vec3 back = silk(vec2(q.x * .88, -.85 * q.y + .015), t * .81, 2.82);
  float halo = exp2(-dot(q, q) * 9.);
  vec3 fabric = vec3(.018, .011, .032) + vec3(.09, .018, .19) * halo
    + front + back * .57;
  // Open the weave through to the live circuit, with a thin iridescent lip.
  float rim = 1. - smoothstep(0., .34, abs(m - .4));
  vec3 under = vec3(.018, .009, .057) + circuit(p + vec2(time * .006, .045 * m));
  vec3 col = mix(fabric, under, smoothstep(.25, .68, m));
  col += (accent + vec3(.14, .19, .32)) * rim * .56;
  float light = smoothstep(.32 - portrait * .39, .68, uv.x) *
    smoothstep(.41, .62, uv.y) * (1. - smoothstep(.74, .97, uv.y));
  // Keep the navigation and the two top captions clear as folds pass.
  float top = (1. - uv.y) * res.y / min(1.5, max(.8, res.y / 760.));
  float shade = smoothstep(60., 185., top);
  float corners = 1. - smoothstep(.22, .33, abs(uv.x - .5));
  col *= (.31 + light * .68) * mix(.21, 1., max(shade, corners * smoothstep(42., 123., top)));
  // frame: vignette, floor fade into the page, fine grain
  float vig = 1. - smoothstep(.37, 1.25, length(p * vec2(.8, 1.05)));
  col *= mix(.35, 1., vig);
  col = mix(vec3(.027, .024, .043), col, smoothstep(0., .34, uv.y) * fade);
  col += (hash(uv * res + time) - .5) * .028;
  o = vec4(col, 1.);
}`;

function build(gl, vs, fsSource, names) {
  const fs = gl.createShader(gl.FRAGMENT_SHADER);
  gl.shaderSource(fs, fsSource); gl.compileShader(fs);
  if (!gl.getShaderParameter(fs, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(fs));
  const program = gl.createProgram();
  gl.attachShader(program, vs); gl.attachShader(program, fs); gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  return {program, fs, u: Object.fromEntries(names.map(n => [n, gl.getUniformLocation(program, n)]))};
}

// An indexed tube around a trefoil. Its cross-section turns from a flattened
// lens into a fluted prism along the curve. The frame follows the tangent.
const rings = 288, sides = 80;
const KNOT = `#version 300 es
precision highp float;
uniform float time, scroll, unfold;
flat out float layer;
uniform vec2 res, pointer;
out vec3 pos, norm;
out vec2 weave;
mat2 rotate(float a) {
  return mat2(cos(a), sin(a), -sin(a), cos(a));
}
void main(){
  float u = 6.2831853 * float(gl_VertexID / ${sides+1}) / ${rings}.;
  float v = 6.2831853 * float(gl_VertexID % ${sides+1}) / ${sides}.;
  // The outer shell, wire lattice and core follow the same live spine.
  layer = float(gl_InstanceID);
  float band = layer == 1. ? 1. : layer == 2. ? -1. : 0.;
  float t = time * .24;
  float r = .98 + .14 * sin(3. * u + t);
  vec3 center = vec3(r*sin(u)+2.*sin(2.*u), r*cos(u)-2.*cos(2.*u), -1.13*sin(3.*u)) / 3.;
  vec3 tangent = normalize(vec3(r*cos(u)+4.*cos(2.*u), -r*sin(u)+4.*sin(2.*u), -3.39*cos(3.*u))
    + .42 * cos(3.*u+t) * vec3(sin(u), cos(u), 0.));
  vec3 right = normalize(cross(tangent, vec3(0.,0.,1.)));
  vec3 up = cross(right,tangent);
  float twist = u * 2. + t * .64 + .46 * sin(3. * u - t);
  vec2 size = vec2(.253, .155) * (1. + .13 * cos(6.*u+t));
  size *= mix(1.,layer == 0. ? .58 : layer == 1. ? .88 : 1.04,unfold);
  vec2 circle = vec2(cos(v),sin(v));
  float flute = 1. + .031 * cos(6. * v);
  vec2 local = rotate(twist) * (circle * size * flute);
  vec2 slope = rotate(twist) * ((circle + .186 * sin(6.*v) * vec2(-circle.y,circle.x)) / size);
  pos = center + right * local.x + up * local.y;
  norm = normalize(right * slope.x + up * slope.y);
  mat2 pitch = rotate(-.31 + .21 * sin(.79*t) - pointer.y * .55 + scroll * .68);
  mat2 yaw = rotate(.27 * cos(.85*t) + pointer.x * .68 - scroll * 1.48);
  mat2 spin = rotate(.45 + .48*t + scroll * 1.7);
  pos.yz = pitch * pos.yz; norm.yz = pitch * norm.yz;
  pos.xz = yaw * pos.xz; norm.xz = yaw * norm.xz;
  pos.xy = spin * pos.xy; norm.xy = spin * norm.xy;
  weave = vec2(u,v);
  float aspect = res.x / res.y;
  float phone = 1. - smoothstep(.56, 1.14, aspect);
  vec2 origin = mix(vec2(.716,.598),vec2(.519,.635),phone);
  origin += vec2(.017*sin(t), .018*cos(t)) + .023*pointer;
  float scale = min(.347,aspect * mix(.211,.372,phone)) * (1. + .30 * scroll);
  if (unfold > 0.) {
    // Exploded view. Tilt the entire assembly, then lift each layer.
    pos.xy = rotate(.28*band*unfold) * pos.xy;
    pos.y = mix(pos.y, .36*pos.y + .18*pos.z + .14*pos.x, unfold);
    pos.z = mix(pos.z, .48*pos.z - .36*band, unfold);
    origin += unfold * vec2(-.032*band, .01 + band*mix(.156,.127,phone));
    scale *= 1. - .12*unfold;
  }
  vec2 screen = pos.xy * scale / vec2(aspect, 1.) / (1. - .19 * pos.z);
  gl_Position = vec4(2. * (origin + screen) - 1., -.96 * pos.z, 1.);
}`;

const CRYSTAL = `#version 300 es
precision highp float;
uniform sampler2D silk;
uniform vec2 res;
uniform float time, fade, cssHeight, unfold, scroll;
flat in float layer;
in vec3 pos, norm;
in vec2 weave;
out vec4 frag;
float strip(float x,float width){
  float a = x/width;
  return 1./(1.+a*a);
}
void main(){
  // Disassemble progressively at the actual mesh seams during handoff.
  vec2 cell = floor(weave * vec2(45.83662,12.7324));
  float tile = fract(dot(fract(cell * vec2(.1031,.173)),vec2(37.07,91.33)));
  float crack = smoothstep(.045,.51,scroll);
  if (tile < crack) discard;
  vec3 view = normalize(vec3(-pos.xy*.19, 1.));
  vec3 n = normalize(norm);
  if (dot(n,view)<0.) n = -n;
  vec3 r = reflect(-view,n);
  float fresnel = pow(1. - max(0.,dot(n,view)), 2.3);
  vec2 uv = gl_FragCoord.xy/res;
  // Refract the actual silk and pointer traces through three indices.
  vec2 bend = refract(-view,n,.64).xy * vec2(res.y / res.x,1.);
  vec3 transmission = vec3(texture(silk,uv + .28*bend).r, texture(silk,uv + .237*bend).g, texture(silk,uv + .204*bend).b);
  vec3 violet = vec3(.42,.12,1.);
  vec3 blue = vec3(.025,.74,1.);
  vec3 pink = vec3(1.,.095,.58);
  vec3 mint = mix(blue,violet,smoothstep(-.86,.58,r.y));
  vec3 coat = mix(mint,pink,smoothstep(.0,1., r.x + .13));
  float key = dot(r,vec3(.26,.91,.32))-.33;
  float fill = dot(r,vec3(.69,-.56,.46))+.18;
  float arc = abs(r.z+.34);
  float flash = strip(key,.041) + .85 * strip(fill,.021) + .59*strip(arc,.065);
  vec3 reflection = coat * (strip(key,.158) * .58 + strip(arc,.13) * .32)
    + mint * (strip(fill,.112) * .46 + .058);
  vec3 prism = .81 * vec3(strip(key-.036,.018),strip(key,.025),strip(key+.054,.026));
  float lines = .5+.5*cos(weave.y*52. + .27*sin(weave.x*5. + time*.49));
  float pulse = pow(.5+.5*cos(weave.x*3.-time*1.31),20.);
  float glint = strip(sin(weave.y*3.),.12) * (.18 + pulse);
  vec3 col = vec3(.014,.006,.034) + transmission * vec3(.54,.50,.78) +
    reflection + .72 * flash + prism + coat * fresnel * 1.32 + (.38 + coat) * glint;
  col += .037 * lines * coat;
  col *= smoothstep(-1.13,.59,pos.z)*.77+.37;
  // Vary the light falloff in CSS pixels so the captions stay readable
  // even on short screens or at a high pixel density.
  float fromTop = (1.-uv.y)*cssHeight;
  float header = smoothstep(55.,146.,fromTop);
  float labels = smoothstep(.61,.79,uv.x);
  float protect = mix(labels,1.,1.-smoothstep(.58,1.14,res.x/res.y));
  header *= mix(1.,smoothstep(105.,205.,fromTop),protect);
  float text = smoothstep(.385,.615,uv.y) * smoothstep(.29,.58,uv.x);
  float portrait = 1. - smoothstep(.58,1.14,res.x/res.y);
  text = mix(text, smoothstep(.42,.62,uv.y),portrait);
  if (unfold > 0.) {
    vec2 grid = .5 + .5 * cos(weave * vec2(96.,16.));
    float node = pow(grid.x*grid.y,6.);
    float wire = pow(grid.x,24.) + pow(grid.y,12.);
    if (layer > .5 && tile > smoothstep(.04,.76,unfold)) discard;
    if (layer == 1.) {
      if (wire < .28 && node < .05 && fresnel < .7) discard;
      col = vec3(.13,.72,1.) * (.15 + .5*wire + fresnel) + node + pulse*.42;
    } else if (layer == 2.) {
      if (grid.x < .56 && fresnel < .5) discard;
      col = mix(col, vec3(.95,.11,.49) * (.18 + .71*abs(r.y) + fresnel) + flash + .24*prism,.76);
    } else {
      col += unfold * (vec3(.35,.18,.89) * (.43+wire) + .8*pulse);
    }
    header = mix(header,smoothstep(55.+42.*portrait,134.+16.*portrait,fromTop),unfold);
    text = mix(text,1.,unfold);
  }
  col += vec3(.44,.77,1.) * smoothstep(.94,1.,1.-tile+crack) * min(1.,crack*7.);
  col *= (.125+.875*header) * (.245 + .755*text);
  frag = vec4(mix(vec3(.027,.024,.043),col,fade),1.);
}`;

// One indexed draw per visible frame. Reuse the same transmission texture,
// copying only the current canvas, with no GPU-to-CPU readback.
function sculpture(gl) {
  const vs = gl.createShader(gl.VERTEX_SHADER);
  gl.shaderSource(vs,KNOT); gl.compileShader(vs);
  if (!gl.getShaderParameter(vs,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(vs));
  const {program,fs,u} = build(gl,vs,CRYSTAL,['res','time','pointer','scroll','silk','fade','cssHeight','unfold']);
  const indices = new Uint16Array(rings*sides*6);
  for (let i=0, k=0; i<rings; i++) for (let j=0; j<sides; j++) {
    const a=i*(sides+1)+j, b=a+sides+1;
    indices.set([a,b,b+1,a,b+1,a+1],k);
    k+=6;
  }
  const mesh = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,mesh);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
  const silk = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,silk);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.MIRRORED_REPEAT);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.MIRRORED_REPEAT);
  let w=0, h=0, x=0, y=0;
  return {
    draw(time,fade,point,scroll,unfold) {
      gl.bindTexture(gl.TEXTURE_2D,silk);
      if (w!==gl.drawingBufferWidth || h!==gl.drawingBufferHeight) {
        w = gl.drawingBufferWidth; h = gl.drawingBufferHeight;
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
      }
      gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,w,h);
      x += ((point ? point[0]-.5 : 0) - x)*.065;
      y += ((point ? point[1]-.5 : 0) - y)*.065;
      gl.useProgram(program);
      gl.uniform2f(u.res,w,h);
      gl.uniform2f(u.pointer,x,y);
      gl.uniform1f(u.time,time);
      gl.uniform1f(u.fade,fade);
      gl.uniform1f(u.scroll,scroll);
      gl.uniform1f(u.unfold,unfold);
      gl.uniform1f(u.cssHeight,gl.canvas.clientHeight);
      gl.uniform1i(u.silk,0);
      gl.enable(gl.DEPTH_TEST);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.drawElementsInstanced(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0,unfold > .04 ? 3 : 1);
      gl.disable(gl.DEPTH_TEST);
    },
    dispose() {
      gl.deleteTexture(silk); gl.deleteBuffer(mesh);
      gl.deleteProgram(program); gl.deleteShader(fs); gl.deleteShader(vs);
    },
  };
}

function hexToRgb(hex) {
  const n = parseInt(hex.replace('#', ''), 16);
  return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
}

// Keep the original composition when the browser cannot create a GL context.
function still(canvas) {
  canvas.dataset.still = 'true';
  return () => { delete canvas.dataset.still; };
}

function start(canvas, {accent, seed, mode}) {
  const gl = canvas.getContext('webgl2', {antialias: false, depth: mode === 0, alpha: mode === 0, powerPreference: 'high-performance'});
  if (!gl) return mode === 0 ? still(canvas) : null;
  let vs, trailP, compP;
  try {
    vs = gl.createShader(gl.VERTEX_SHADER);
    gl.shaderSource(vs, VERT); gl.compileShader(vs);
    trailP = build(gl, vs, TRAIL, ['prev', 'a', 'b', 'aspect', 'radius', 'power', 'time']);
    compP = build(gl, vs, COMPOSITE, ['trail', 'res', 'time', 'seed', 'fade', 'accent', 'mode']);
  } catch (error) {
    if (import.meta.env.DEV) console.warn('[surface]', error);
    return mode === 0 ? still(canvas) : null;
  }
  const TW = 320, TH = 200;
  const target = () => {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, TW, TH, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    return {tex, fbo};
  };
  let read = target(), write = target();
  let glass;
  if (mode === 0) {
    try { glass = sculpture(gl); }
    catch (error) { if (import.meta.env.DEV) console.warn('[glass]',error); still(canvas); }
  }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rgb = hexToRgb(accent);
  const state = {frame: 0, visible: true, disposed: false, last: null, point: null, lastInput: -1e9, t0: performance.now(), fade: 0};

  function resize() {
    const dpr = Math.max(mode ? .8 : 1, Math.min(window.devicePixelRatio || 1, 1.5) * (canvas.clientWidth > 900 ? .8 : 1));
    const w = Math.max(2, Math.round(canvas.clientWidth * dpr)), h = Math.max(2, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  }

  let open = false, unfold = 0, lastFrame = 0;
  function draw(now) {
    state.frame = 0;
    if (state.disposed) return;
    const time = reduced && mode === 0 ? 3 : (now - state.t0) / 1000;
    resize();
    // With no recent input, a slow figure keeps the surface opening on its own.
    let p = state.point;
    const idle = now - state.lastInput > 2600;
    if (idle && mode === 0 && !reduced) {
      p = [.68 + .16 * Math.sin(time * .32), .65 + .086 * Math.sin(time * .47 + 1.3)];
    } else if (idle && mode) {
      p = [.5 + .3 * Math.sin(time * .33) + .08 * Math.sin(time * .9), .52 + .2 * Math.sin(time * .47 + 1.3)];
    }
    const to = p || [.5, .5], from = state.last || to;
    const speed = Math.hypot(to[0] - from[0], to[1] - from[1]);
    gl.useProgram(trailP.program);
    gl.bindFramebuffer(gl.FRAMEBUFFER, write.fbo);
    gl.viewport(0, 0, TW, TH);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, read.tex);
    gl.uniform1i(trailP.u.prev, 0);
    gl.uniform2f(trailP.u.a, from[0], from[1]);
    gl.uniform2f(trailP.u.b, to[0], to[1]);
    gl.uniform1f(trailP.u.aspect, canvas.width / canvas.height);
    gl.uniform1f(trailP.u.radius, idle ? .13 : Math.min(.2, .085 + speed * 1.6));
    gl.uniform1f(trailP.u.power, p ? (idle ? (mode ? .05 : .014) : .2) : 0);
    gl.uniform1f(trailP.u.time, time);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    [read, write] = [write, read];
    state.last = to;

    state.fade = Math.min(1, mode ? state.fade + .02 : time * 1.3);
    gl.useProgram(compP.program);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.bindTexture(gl.TEXTURE_2D, read.tex);
    gl.uniform1i(compP.u.trail, 0);
    gl.uniform2f(compP.u.res, canvas.width, canvas.height);
    gl.uniform1f(compP.u.time, time);
    gl.uniform1f(compP.u.seed, seed);
    gl.uniform1i(compP.u.mode, mode);
    gl.uniform1f(compP.u.fade, reduced ? 1 : state.fade);
    gl.uniform3f(compP.u.accent, rgb[0], rgb[1], rgb[2]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (glass) {
      const scroll = reduced ? 0 : Math.min(1,window.scrollY / canvas.clientHeight);
      const dt = Math.min(64,now-lastFrame);
      unfold += (Number(open)-unfold) * (reduced ? 1 : 1-Math.exp(-dt/145));
      if (unfold < .001) unfold = 0;
      lastFrame = now;
      if (scroll < .51) glass.draw(time,reduced ? 1 : state.fade,idle ? null : p,scroll,unfold);
    }
    canvas.dataset.ready = 'true';
    if (!reduced && state.visible && !document.hidden) state.frame = requestAnimationFrame(draw);
  }
  const kick = () => { if (!state.frame && !state.disposed) state.frame = requestAnimationFrame(draw); };

  function pointer(e) {
    const r = canvas.getBoundingClientRect();
    if ((reduced && mode === 0) || e.clientY < r.top || e.clientY > r.bottom) return;
    state.point = [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height];
    state.lastInput = performance.now();
    if (reduced) kick();
  }
  const observer = new IntersectionObserver(([entry]) => { state.visible = entry.isIntersecting; if (state.visible) kick(); });
  observer.observe(canvas);
  const visibility = () => { if (!document.hidden) kick(); };
  const reveal = e => { open = e.detail; kick(); };
  if (mode === 0) window.addEventListener('portfolio:unfold',reveal);
  const lost = e => { e.preventDefault(); state.disposed = true; canvas.dataset.ready = 'false'; if (mode === 0) still(canvas); };
  window.addEventListener('pointermove', pointer, {passive: true});
  window.addEventListener('resize', kick, {passive: true});
  document.addEventListener('visibilitychange', visibility);
  canvas.addEventListener('webglcontextlost', lost);
  if (reduced) {
    // Freeze the hero. Case pages keep their existing fixed opening.
    if (mode === 0) draw(state.t0);
    else {
      state.point = [.68, .56]; state.lastInput = performance.now();
      for (let i = 0; i < 14; i++) draw(state.t0 + 40000);
    }
  } else kick();

  return () => {
    state.disposed = true;
    cancelAnimationFrame(state.frame);
    observer.disconnect();
    window.removeEventListener('portfolio:unfold',reveal);
    window.removeEventListener('pointermove', pointer);
    window.removeEventListener('resize', kick);
    document.removeEventListener('visibilitychange', visibility);
    canvas.removeEventListener('webglcontextlost', lost);
    for (const t of [read, write]) { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fbo); }
    for (const p of [trailP, compP]) { gl.deleteProgram(p.program); gl.deleteShader(p.fs); }
    glass?.dispose();
    gl.deleteShader(vs);
  };
}

export default function Surface({accent = '#a077ff', seed = 0, mode = 0, className = ''}) {
  const canvas = useRef(null);
  useEffect(() => start(canvas.current, {accent, seed, mode}) || undefined, [accent, seed, mode]);
  return <canvas ref={canvas} className={`st-surface ${className}`} aria-hidden="true"/>;
}
