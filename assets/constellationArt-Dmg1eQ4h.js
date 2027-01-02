var{sin:e,cos:t,PI:n,hypot:r}=Math,i=n*2,a=e=>{let t=r(...e)||1;return e.map(e=>e/t)},o=([e,t,n],[r,i,a])=>[t*a-n*i,n*r-e*a,e*i-t*r],s=(e,t)=>e.map((e,n)=>e-t[n]),c=(e,t)=>Math.sign(e)*Math.abs(e)**t;function l(n,r){return(i,c)=>{let l=n(i),u=a(s(n(i+.001),n(i-.001))),d=a(o(u,[0,0,1])),f=o(u,d),p=typeof r==`number`?r:r(i,c);return l.map((n,r)=>n+p*(t(c)*d[r]+e(c)*f[r]))}}function u(n,r,i){return l(i=>{let a=.63+.24*t(r*i);return[a*t(n*i),a*e(n*i),.34*e(r*i)]},i)}function d(n,r,i){return l(i=>[.71*t(i),.71*e(i),r*e(n*i)],i)}function f(r,i,a=0){return(o,s)=>{let l=s/2-n/2,u=c(t(l),i)*(.84+(a?.12*t(a*s):0));return[u*c(t(o),r),u*c(e(o),r),.93*c(e(l),i)]}}var p={33017:u(2,3,.18),162896:d(3,.31,.18),160086:d(2,.26,e=>.17+.1*t(4*e)),135115:l(n=>{let r=.62+.24*t(7*n);return[r*t(n),r*e(n),.22*e(7*n)]},.145),121991:f(.27,.33,6),141404:d(4,.42,.19),129289:u(3,5,.102),115563:f(1.7,1.45,9),104850:d(1,.22,(e,n)=>.245+.08*t(3*n+9*e)),69258:l(n=>[.68*t(n),.68*e(n),.18*e(3*n)],e=>.17+.1*t(16*e)),73081:f(.18,.22),73083:u(2,5,.13),73084:d(0,0,(e,n)=>.22+.07*t(5*n+6*e)),53923:f(1,.47,8),32628:l(n=>[.59*t(n)+.21*t(6*n),.59*e(n)-.21*e(6*n),.28*e(3*n)],.16)};function m(e){let t=p[e.split(`-`).pop()]||p[33017],n=new Float32Array(18966),c=new Uint16Array(18144),l=0,u=Array.from({length:108},(e,n)=>Array.from({length:29},(e,a)=>{let o=t(n*i/108,a*i/28);return l=Math.max(l,r(...o)),o}));for(let e=0;e<=108;e++){let t=u[e%108],r=u[(e+108-1)%108],i=u[(e+1)%108];for(let u=0;u<=28;u++){let d=e*29+u,f=a(o(s(i[u],r[u]),s(t[Math.min(u+1,28)],t[Math.max(u-1,0)])));n.set(t[u].map(e=>e/l),d*6),n.set(f,d*6+3),e<108&&u<28&&c.set([d,d+28+1,d+1,d+1,d+28+1,d+28+2],(e*28+u)*6)}}return{vertices:n,indices:c}}var h=`#version 300 es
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
}`,g=`#version 300 es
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
}`;function _(n,r){let i=n.getContext(`webgl2`,{alpha:!0,antialias:!0,powerPreference:`low-power`});if(!i)return null;let a=i.createProgram();for(let[e,t]of[[i.VERTEX_SHADER,h],[i.FRAGMENT_SHADER,g]]){let n=i.createShader(e);i.shaderSource(n,t),i.compileShader(n),i.attachShader(a,n),i.deleteShader(n)}if(i.linkProgram(a),!i.getProgramParameter(a,i.LINK_STATUS))return i.deleteProgram(a),null;i.useProgram(a),i.enable(i.DEPTH_TEST);let o=Object.fromEntries([`angle`,`scale`,`dye`,`intensity`].map(e=>[e,i.getUniformLocation(a,e)])),s=r.map(e=>{let t=i.createVertexArray(),n=i.createBuffer(),r=i.createBuffer(),{vertices:a,indices:o}=m(e.id);i.bindVertexArray(t),i.bindBuffer(i.ARRAY_BUFFER,n),i.bufferData(i.ARRAY_BUFFER,a,i.STATIC_DRAW),i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,r),i.bufferData(i.ELEMENT_ARRAY_BUFFER,o,i.STATIC_DRAW);for(let e=0;e<2;e++)i.enableVertexAttribArray(e),i.vertexAttribPointer(e,3,i.FLOAT,!1,24,e*12);return{vao:t,points:n,faces:r,count:o.length,dye:e.accent.slice(1).match(/../g).map(e=>parseInt(e,16)/255)}});return{draw(n,a,c,l,u){i.clear(i.COLOR_BUFFER_BIT|i.DEPTH_BUFFER_BIT);for(let[d,f]of n.entries()){let n=d===r.length,p=n?a:d;if(p<0||!c.has(p))continue;let m=s[p],h=p===a,g=l*(n?.44:.23)+p*1.19;i.viewport(...f),i.bindVertexArray(m.vao),i.uniform3fv(o.dye,m.dye),i.uniform3f(o.angle,.52+.22*e(g),-.32+.24*t(g)+u*(h?.68:.15),g),i.uniform1f(o.scale,n?.93:h?.96:.76),i.uniform1f(o.intensity,h?1.15:.94),i.drawElements(i.TRIANGLES,m.count,i.UNSIGNED_SHORT,0)}},dispose(){for(let e of s)i.deleteBuffer(e.points),i.deleteBuffer(e.faces),i.deleteVertexArray(e.vao);i.deleteProgram(a)}}}export{_ as mountSculptures};