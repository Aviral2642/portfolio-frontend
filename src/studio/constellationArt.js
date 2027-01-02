// Small analytic meshes. Every surface lives on a unit sphere and shares one
// context so the map can render all pieces with a single depth buffer.
const {sin, cos, PI, hypot} = Math;
const tau = PI * 2;
const unit = v => {
  const size = hypot(...v) || 1;
  return v.map(k => k / size);
};
const cross = ([a,b,c], [x,y,z]) => [b*z - c*y, c*x - a*z, a*y - b*x];
const diff = (a, b) => a.map((v, i) => v - b[i]);
const power = (v, exponent) => Math.sign(v) * Math.abs(v) ** exponent;

function tube(path, radius) {
  return (u,v) => {
    const center = path(u);
    const dir = unit(diff(path(u + .001), path(u - .001)));
    const right = unit(cross(dir, [0,0,1]));
    const up = cross(dir, right);
    const r = typeof radius === 'number' ? radius : radius(u,v);
    return center.map((p,i) => p + r*(cos(v)*right[i] + sin(v)*up[i]));
  };
}
function knot(p, q, thickness) {
  return tube(u => {
    const r = .63 + .24*cos(q*u);
    return [r*cos(p*u), r*sin(p*u), .34*sin(q*u)];
  }, thickness);
}
function ring(folds, wave, width) {
  return tube(u => [.71*cos(u), .71*sin(u), wave*sin(folds*u)], width);
}
function crystal(powerXY, powerZ, grooves = 0) {
  return (u,v) => {
    const lat = v/2 - PI/2;
    const r = power(cos(lat), powerZ) * (.84 + (grooves ? .12*cos(grooves*v) : 0));
    return [r*power(cos(u), powerXY), r*power(sin(u), powerXY), .93*power(sin(lat), powerZ)];
  };
}
const forms = {
  33017: knot(2, 3, .18),
  162896: ring(3, .31, .18),
  160086: ring(2, .26, u => .17 + .1*cos(4*u)),
  135115: tube(u => {
    const r = .62 + .24*cos(7*u);
    return [r*cos(u), r*sin(u), .22*sin(7*u)];
  }, .145),
  121991: crystal(.27, .33, 6),
  141404: ring(4, .42, .19),
  129289: knot(3, 5, .102),
  115563: crystal(1.7, 1.45, 9),
  104850: ring(1, .22, (u,v) => .245 + .08*cos(3*v + 9*u)),
  69258: tube(u => [.68*cos(u), .68*sin(u), .18*sin(3*u)], u => .17 + .1*cos(16*u)),
  73081: crystal(.18, .22),
  73083: knot(2, 5, .13),
  73084: ring(0, 0, (u,v) => .22 + .07*cos(5*v + 6*u)),
  53923: crystal(1, .47, 8),
  32628: tube(u => [.59*cos(u) + .21*cos(6*u), .59*sin(u) - .21*sin(6*u), .28*sin(3*u)], .16),
};

function surface(id) {
  const form = forms[id.split('-').pop()] || forms[33017];
  const n = 108, m = 28;
  const vertices = new Float32Array((n+1)*(m+1)*6), indices = new Uint16Array(n*m*6);
  // Finite differences on a sampled lattice keep mesh creation out of the frame loop.
  let radius = 0;
  const grid = Array.from({length: n}, (_, i) => Array.from({length: m+1}, (_, j) => {
    const p = form(i*tau/n, j*tau/m);
    radius = Math.max(radius, hypot(...p));
    return p;
  }));
  for (let i = 0; i <= n; i++) {
    const row = grid[i%n], left = grid[(i+n-1)%n], right = grid[(i+1)%n];
    for (let j = 0; j <= m; j++) {
      const index = i*(m+1)+j;
      const tangent = diff(right[j], left[j]);
      const normal = unit(cross(tangent, diff(row[Math.min(j+1,m)], row[Math.max(j-1,0)])));
      vertices.set(row[j].map(v => v/radius), index*6);
      vertices.set(normal, index*6+3);
      if (i < n && j < m) indices.set([index, index+m+1, index+1, index+1, index+m+1, index+m+2], (i*m+j)*6);
    }
  }
  return {vertices, indices};
}

const vertex = `#version 300 es
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
uniform vec3 angle;
uniform float scale;
out vec3 N;
out vec3 P;
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
vec3 spin(vec3 v){v.xy*=rot(angle.z); v.yz*=rot(angle.x); v.xz*=rot(angle.y); return v;}
void main(){
  N = spin(normal);
  P = spin(position);
  gl_Position = vec4(P.xy*scale*(1.+.08*P.z), -P.z*.8, 1.);
}`;
const fragment = `#version 300 es
precision highp float;
in vec3 N;
in vec3 P;
uniform vec3 dye;
uniform float intensity;
out vec4 color;
void main(){
  vec3 n = normalize(N);
  n *= n.z < 0. ? -1. : 1.;
  vec3 refl = reflect(normalize(vec3(P.xy*.18,-1.)), n);
  float rim = pow(1. - n.z, 2.5);
  float diffuse = .5+.5*dot(n,normalize(vec3(-.4,.75,.7)));
  float sheen = dot(refl,normalize(vec3(.25,.79,.35)));
  float ribbon = exp(-160.*pow(abs(sheen-.5),2.)) + .28*exp(-55.*pow(abs(sheen+.4),2.));
  float pin = pow(max(dot(refl,normalize(vec3(-.62,.3,.7))),0.),18.);
  float sky = smoothstep(.28,.9,refl.y);
  vec3 metal = dye*(.09+.43*diffuse+.36*sky+.48*rim);
  metal += mix(dye,vec3(1.),.6)*(ribbon*.9+pin+rim*.65);
  metal += vec3(.12,.02,.25)*smoothstep(.4,1.,refl.x);
  metal *= .85+.22*P.z;
  color = vec4(metal*intensity,1.);
}`;

// The caller reserves a transparent canvas above the connecting lines. Every
// object's viewport follows the corresponding keyboard-accessible DOM link.
export function mountSculptures(canvas, items) {
  const gl = canvas.getContext('webgl2', {alpha: true, antialias: true, powerPreference: 'low-power'});
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, code] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, code); gl.compileShader(shader);
    gl.attachShader(program,shader); gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program); return null;
  }
  gl.useProgram(program); gl.enable(gl.DEPTH_TEST);
  const u = Object.fromEntries(['angle','scale','dye','intensity'].map(key => [key, gl.getUniformLocation(program,key)]));
  const objects = items.map(item => {
    const vao = gl.createVertexArray(), points = gl.createBuffer(), faces = gl.createBuffer();
    const {vertices, indices} = surface(item.id);
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, points); gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, faces); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
    for (let i = 0; i < 2; i++) {
      gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, i*12);
    }
    return {vao, points, faces, count: indices.length, dye: item.accent.slice(1).match(/../g).map(h=>parseInt(h,16)/255)};
  });
  return {
    draw(boxes, active, visible, t, tilt) {
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      for (const [i, box] of boxes.entries()) {
        const big = i === items.length, index = big ? active : i;
        if (index < 0 || !visible.has(index)) continue;
        const obj = objects[index], selected = index === active;
        const angle = t * (big ? .44 : .23) + index*1.19;
        gl.viewport(...box);
        gl.bindVertexArray(obj.vao);
        gl.uniform3fv(u.dye,obj.dye);
        gl.uniform3f(u.angle,.52+.22*sin(angle),-.32+.24*cos(angle)+tilt*(selected ? .68 : .15),angle);
        gl.uniform1f(u.scale,big ? .93 : selected ? .96 : .76);
        gl.uniform1f(u.intensity,selected ? 1.15 : .94);
        gl.drawElements(gl.TRIANGLES, obj.count, gl.UNSIGNED_SHORT, 0);
      }
    },
    dispose() {
      for (const obj of objects) {
        gl.deleteBuffer(obj.points); gl.deleteBuffer(obj.faces); gl.deleteVertexArray(obj.vao);
      }
      gl.deleteProgram(program);
    },
  };
}
