export const fluidVertexShader = `
attribute vec2 position;
varying vec2 vUv;
void main() {
  vUv = position * .5 + .5;
  gl_Position = vec4(position, 0., 1.);
}`;

// Gradient Perlin noise: seeded corner gradients with quintic interpolation.
export const fluidFragmentShader = `
precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform float uAspect;
uniform float uTone;
vec3 gradient(vec3 p) {
  return normalize(fract(sin(vec3(dot(p, vec3(127.1,311.7,74.7)),
    dot(p, vec3(269.5,183.3,246.1)), dot(p, vec3(113.5,271.9,124.6)))) * 43758.5453) * 2. - 1.);
}
float noise(vec3 p) {
  vec3 i = floor(p), f = fract(p), u = f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(mix(dot(gradient(i),f),dot(gradient(i+vec3(1,0,0)),f-vec3(1,0,0)),u.x),
    mix(dot(gradient(i+vec3(0,1,0)),f-vec3(0,1,0)),dot(gradient(i+vec3(1,1,0)),f-vec3(1,1,0)),u.x),u.y),
    mix(mix(dot(gradient(i+vec3(0,0,1)),f-vec3(0,0,1)),dot(gradient(i+vec3(1,0,1)),f-vec3(1,0,1)),u.x),
    mix(dot(gradient(i+vec3(0,1,1)),f-vec3(0,1,1)),dot(gradient(i+vec3(1,1,1)),f-vec3(1,1,1)),u.x),u.y),u.z);
}
void main() {
  vec2 p = vec2(vUv.x * min(uAspect, 2.4), vUv.y);
  float t = uTime * .085;
  vec2 warp = vec2(noise(vec3(p*1.5,t)), noise(vec3(p*1.6+6.3,t+.7)));
  vec2 q = p + warp * .9;
  float flow = noise(vec3(q*1.8,t*.7));
  float band = vUv.x*.7 + vUv.y*.45 + flow*.48 + warp.x*.35;
  vec3 violet = vec3(.38,.16,.94);
  vec3 pink = vec3(.98,.23,.65);
  vec3 orange = vec3(1.,.51,.22);
  vec3 cyan = vec3(.15,.87,.89);
  vec3 gold = vec3(1.,.81,.42);
  if (uTone > .5 && uTone < 1.5) { pink = vec3(.48,.60,1.); orange = vec3(.29,.83,.89); }
  if (uTone > 1.5) { cyan = vec3(1.,.73,.49); violet = vec3(.72,.23,.81); }
  vec3 color = mix(cyan, violet, smoothstep(.0,.32,band));
  color = mix(color, pink, smoothstep(.28,.57,band));
  color = mix(color, orange, smoothstep(.53,.8,band));
  color = mix(color, gold, smoothstep(.79,1.15,band));
  float fold = sin((q.y*.7 + q.x*.25 + flow*.32)*22.);
  color += .06 * fold + .10 * pow(max(0.,fold),8.);
  gl_FragColor = vec4(clamp(color,0.,1.),1.);
}`;

export const globeFragmentShader = `
precision highp float;
varying vec3 vNormal;
varying float vFacing;
uniform vec3 uAmbient;
uniform vec3 uLight;
uniform vec3 uLightDirection;
void main() {
  if (vFacing < .04) discard;
  vec2 xy = gl_PointCoord * 2. - 1.;
  float r = dot(xy,xy);
  if (r > 1.) discard;
  vec3 normal = normalize(vNormal + vec3(xy*.24, sqrt(max(0.,1.-r))*.2));
  float diffuse = max(0., dot(normal, uLightDirection));
  float specular = pow(max(0.,dot(normal,normalize(uLightDirection+vec3(0,0,1)))),22.);
  vec3 base = mix(vec3(.47,.37,1.),vec3(.24,.85,1.),smoothstep(-.5,.6,vNormal.y));
  vec3 color = base*(uAmbient + uLight*diffuse*.65) + vec3(.7,.92,1.)*specular*.75;
  float alpha = (1.-smoothstep(.12,1.,r))*smoothstep(.04,.32,vFacing);
  gl_FragColor = vec4(color,alpha);
}`;

export const globeVertexShader = `
uniform float uPointScale;
varying vec3 vNormal;
varying float vFacing;
void main() {
  vNormal = normalize(normalMatrix * position);
  vFacing = vNormal.z;
  vec4 point = modelViewMatrix * vec4(position,1.);
  gl_Position = projectionMatrix * point;
  gl_PointSize = clamp(uPointScale / -point.z, 1., 7.);
}`;

export const nativeGlobeVertexShader = `
attribute vec3 position;
uniform float uRotation;
uniform float uAspect;
uniform float uPointScale;
varying vec3 vNormal;
varying float vFacing;
void main() {
  float c = cos(uRotation), s = sin(uRotation);
  vec3 p = vec3(c*position.x+s*position.z,position.y,-s*position.x+c*position.z);
  float tilt = -.12;
  p = vec3(p.x, cos(tilt)*p.y-sin(tilt)*p.z, sin(tilt)*p.y+cos(tilt)*p.z);
  vNormal = normalize(p);
  vFacing = p.z;
  float distance = 3.5-p.z;
  float focal = 2.747;
  gl_Position = vec4(p.x*focal/max(1.,uAspect),p.y*focal*min(1.,uAspect),0.,distance);
  gl_PointSize = clamp(uPointScale/distance,1.,7.);
}`;
