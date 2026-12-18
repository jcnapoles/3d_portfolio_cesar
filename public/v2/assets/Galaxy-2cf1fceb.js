import{a as qe}from"./main-08a0ba2c.js";import{r as C}from"./react-vendor-06c22a1a.js";import"./chrome-a9b6077d.js";const Ke=8,pe=4,ze=2.2,yt='a,button,input,textarea,select,label,[role="button"],[data-no-warp]',xt=1.5,$=new WeakMap,bt=`#version 300 es
in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`,At=`#version 300 es
precision highp float;
precision highp int;
uniform float uTime;
uniform vec2 uResolution;
uniform vec2 uFocal;
uniform vec2 uRotation;
uniform float uGloss;
uniform float uDepth;
uniform float uDensity;
uniform float uHueShift;
uniform float uSpeed;
uniform vec2 uMouse;
uniform float uStarGlow;
uniform float uFlareGain;
uniform float uSquash;
uniform float uSaturation;
uniform float uMouseRepulsion;
uniform float uTwinkleIntensity;
uniform float uRotationAngle;
uniform float uRepulsionStrength;
uniform float uMouseActiveFactor;
uniform float uAutoCenterRepulsion;
uniform int uLayers;
uniform vec3 uColors[${pe}];
uniform int uColorCount;
uniform float uWarp;
uniform float uReveal;
uniform float uMode;
uniform vec3 uBackground;
uniform float uOpacity;
uniform float uFade;
out vec4 outColor;

#define STAR_COLOR_CUTOFF 0.2
#define MAT45 mat2(0.7071, -0.7071, 0.7071, 0.7071)
#define PERIOD 3.0

float Hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float tri(float x) {
  return abs(fract(x) * 2.0 - 1.0);
}

float tris(float x) {
  float t = fract(x);
  return 1.0 - smoothstep(0.0, 1.0, abs(2.0 * t - 1.0));
}

float trisn(float x) {
  float t = fract(x);
  return 2.0 * (1.0 - smoothstep(0.0, 1.0, abs(2.0 * t - 1.0))) - 1.0;
}

vec3 hsv2rgb(vec3 c) {
  vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
  vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
  return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
}

float Star(vec2 uv, float flare, vec2 radial, float invReach) {
#ifdef WARP
  float along = dot(uv, radial);
  float d = sqrt(max(dot(uv, uv) - uSquash * along * along, 0.0));
#else
  float d = length(uv);
#endif
  float m = uStarGlow / d;
  float rays = smoothstep(0.0, 1.0, 1.0 - abs(uv.x * uv.y * 1000.0));
  m += rays * flare * uFlareGain;
  uv *= MAT45;
  rays = smoothstep(0.0, 1.0, 1.0 - abs(uv.x * uv.y * 1000.0));
  m += rays * 0.3 * flare * uFlareGain;
  m *= smoothstep(1.0, 0.2, d * invReach);
#ifdef WARP
  m *= mix(1.0, smoothstep(1.0, 0.55, length(uv) * invReach), min(uWarp * 4.0, 1.0));
#endif
  return m;
}

vec3 StarLayer(vec2 uv, vec2 radial, vec2 repelAt, float pushCells, float spread) {
  vec3 col = vec3(0.0);
  vec2 gv = fract(uv) - 0.5;
  vec2 id = floor(uv);
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 offset = vec2(float(x), float(y));
      vec2 si = id + offset;
      float seed = Hash21(si);
      float size = fract(seed * 345.32);
      float glossLocal = tri(uGloss / (PERIOD * seed + 1.0));
      float flareSize = smoothstep(0.9, 1.0, size) * glossLocal;

#ifdef PALETTE
      float pick = Hash21(si + 7.0) * float(uColorCount);
      vec3 base = uColors[int(min(floor(pick), float(uColorCount - 1)))];
#else
      float red = smoothstep(STAR_COLOR_CUTOFF, 1.0, Hash21(si + 1.0)) + STAR_COLOR_CUTOFF;
      float blu = smoothstep(STAR_COLOR_CUTOFF, 1.0, Hash21(si + 3.0)) + STAR_COLOR_CUTOFF;
      float grn = min(red, blu) * seed;
      vec3 base = vec3(red, grn, blu);
      float hue = atan(base.g - base.r, base.b - base.r) / (2.0 * 3.14159) + 0.5;
      hue = fract(hue + uHueShift / 360.0);
      float sat = length(base - vec3(dot(base, vec3(0.299, 0.587, 0.114)))) * uSaturation;
      float val = max(max(base.r, base.g), base.b);
      base = hsv2rgb(vec3(hue, sat, val));
#endif

      vec2 pad = vec2(tris(seed * 34.0 + uTime * uSpeed / 10.0), tris(seed * 38.0 + uTime * uSpeed / 30.0)) - 0.5;
      vec2 shift = vec2(0.0);
      float invReach = 1.0;
#ifdef REPEL
      vec2 away = si + 0.5 + pad - repelAt;
      float dist = length(away);
      float q = dist * spread;
      float cells = pushCells * exp(-q * q);
      float moved = cells * inversesqrt(1.0 + cells * cells * 2.78);
      shift = away * (moved / max(dist, 0.0001));
      invReach = 1.0 / (1.0 - moved);
#endif
      float star = Star(gv - offset - pad - shift, flareSize, radial, invReach);
      float twinkle = trisn(uTime * uSpeed + seed * 6.2831) * 0.5 + 1.0;
      twinkle = mix(1.0, twinkle, uTwinkleIntensity);
      col += star * twinkle * size * base;
    }
  }
  return col;
}

void main() {
  vec2 focalPx = uFocal * uResolution;
  vec2 uv = (gl_FragCoord.xy - focalPx) / uResolution.y;
  vec2 mouseNorm = uMouse - vec2(0.5);

  vec2 repelAt = vec2(0.0);
  float strength = 0.0;
  float push = 0.0;
  if (uAutoCenterRepulsion > 0.0) {
    strength = uAutoCenterRepulsion;
    push = strength * 0.05;
  } else if (uMouseRepulsion > 0.5) {
    repelAt = (uMouse * uResolution - focalPx) / uResolution.y;
    strength = max(uRepulsionStrength, 0.0);
    push = strength * 0.05 * uMouseActiveFactor;
  } else {
    uv += mouseNorm * 0.1 * uMouseActiveFactor;
  }
  float radius = 0.16 + 0.04 * strength;

  vec2 radial = length(uv) > 0.0001 ? normalize(uv) : vec2(1.0, 0.0);
  float angle = uRotationAngle;
  uv = mat2(cos(angle), -sin(angle), sin(angle), cos(angle)) * uv;
  uv = mat2(uRotation.x, -uRotation.y, uRotation.y, uRotation.x) * uv;
  radial = mat2(cos(angle), -sin(angle), sin(angle), cos(angle)) * radial;
  radial = mat2(uRotation.x, -uRotation.y, uRotation.y, uRotation.x) * radial;
  repelAt = mat2(cos(angle), -sin(angle), sin(angle), cos(angle)) * repelAt;
  repelAt = mat2(uRotation.x, -uRotation.y, uRotation.y, uRotation.x) * repelAt;

  vec3 col = vec3(0.0);
  float layers = float(uLayers);
  for (int k = 0; k < ${Ke}; k++) {
    if (k >= uLayers) break;
    float i = float(k) / layers;
    float depth = fract(i + uDepth);
    float scale = mix(20.0 * uDensity, 0.5 * uDensity, depth);
    float fade = depth * smoothstep(1.0, 0.9, depth);
    vec2 offset = vec2(i * 453.32);
    col += StarLayer(uv * scale + offset, radial, repelAt * scale + offset, push * scale, 1.0 / (scale * radius)) * fade;
  }
  col *= uReveal;

  if (uMode > 1.5) {
    vec3 lit = col * smoothstep(0.0, 0.3, length(col));
    float energy = max(max(lit.r, lit.g), lit.b);
    vec3 tint = lit / max(energy, 0.0001);
    vec3 ink = tint * (0.16 / max(dot(tint, vec3(0.2126, 0.7152, 0.0722)), 0.16));
    float coverage = pow(min(energy * 1.3, 1.0), 1.3) * 0.92 * uOpacity;
    outColor = uMode > 2.5 ? vec4(ink * coverage, coverage) : vec4(mix(uBackground, ink, coverage), 1.0);
  } else if (uMode > 0.5) {
    float alpha = min(smoothstep(0.0, 0.3, length(col)), 1.0) * uOpacity;
    outColor = vec4(col * alpha, alpha);
  } else {
    outColor = vec4(mix(uBackground, col, uOpacity), 1.0);
  }
  // fork 8: linear fade to transparent over the bottom uFade of the canvas (premultiplied: scale every channel).
  if (uFade > 0.0) outColor *= clamp(gl_FragCoord.y / (uFade * uResolution.y), 0.0, 1.0);
}`,H=(n,c,g)=>Math.min(g,Math.max(c,n)),wt=[1,1,1],St=[0,0,0],Mt=1500,Et=(n,c,g)=>(n?4:0)+(c?2:0)+(g?1:0),Ct=(n,c,g,B)=>{const F=`${c?`#define PALETTE
`:""}${g?`#define REPEL
`:""}${B?`#define WARP
`:""}`,p=n.createProgram(),T=n.createShader(n.VERTEX_SHADER),k=n.createShader(n.FRAGMENT_SHADER);return!p||!T||!k?null:(n.shaderSource(T,bt),n.shaderSource(k,At.replace(`
`,`
${F}`)),n.compileShader(T),n.compileShader(k),n.attachShader(p,T),n.attachShader(p,k),n.bindAttribLocation(p,0,"aPosition"),n.linkProgram(p),n.deleteShader(T),n.deleteShader(k),p)},Ft=(n,c)=>{if(!n.getProgramParameter(c,n.LINK_STATUS))return null;const g={},B=n.getProgramParameter(c,n.ACTIVE_UNIFORMS);for(let F=0;F<B;F++){const p=n.getActiveUniform(c,F);p&&(g[p.name.replace("[0]","")]=n.getUniformLocation(c,p.name))}return{program:c,uniforms:g}},Ve=()=>{const n=typeof document<"u"?document.documentElement.dataset.motion:void 0;return n==="reduced"?!0:n==="full"?!1:window.matchMedia?.("(prefers-reduced-motion: reduce)").matches??!1},Pt=({focal:n=[.5,.5],rotation:c=[1,0],starSpeed:g=.5,density:B=1,hueShift:F=140,disableAnimation:p=!1,speed:T=1,mouseInteraction:k=!0,glowIntensity:$e=.3,saturation:Xe=0,mouseRepulsion:Ye=!0,repulsionStrength:je=2,twinkleIntensity:Je=.3,rotationSpeed:Qe=.1,autoCenterRepulsion:Ze=0,transparent:et=!0,lightMode:tt=!1,starColors:ve,starSize:ot=1,flareIntensity:nt=1,layers:at=4,direction:rt="forward",clickWarp:it=!0,intro:st=!0,introSeconds:lt=ze,controlsRef:he,onReady:ge,backgroundColor:ut,opacity:ct=1,dpr:ft,fade:dt=0,maxFps:mt=0,className:Re="",style:pt,...vt})=>{const ye=C.useRef(null),xe=C.useRef(null),J=C.useRef(null),be=C.useRef(he);be.current=he;const Ae=C.useRef(ge);Ae.current=ge;const ht=Array.isArray(ve)?ve.filter(Boolean).slice(0,pe):[],we={focal:Array.isArray(n)?n:[.5,.5],rotation:Array.isArray(c)?c:[1,0],starSpeed:g,density:Math.max(.01,B),hueShift:F,disableAnimation:p,speed:T,mouseInteraction:k,glowIntensity:Math.max(0,$e),saturation:Math.max(0,Xe),mouseRepulsion:Ye,repulsionStrength:je,twinkleIntensity:H(Je,0,1),rotationSpeed:Qe,autoCenterRepulsion:Math.max(0,Ze),transparent:et,lightMode:tt,palette:ht,starSize:Math.max(0,ot),flareIntensity:Math.max(0,nt),layers:H(Math.round(at),2,Ke),reverse:rt==="backward",clickWarp:it,intro:st,introSeconds:Math.max(.01,Number(lt)||ze),backgroundColor:ut,opacity:H(ct,0,1),dpr:ft,fade:H(Number(dt)||0,0,1),maxFps:Math.max(0,Number(mt)||0)},R=C.useRef(we);return R.current=we,C.useEffect(()=>{const M=ye.current,u=xe.current,U=u?$.get(u):void 0;U?.release&&(clearTimeout(U.release),U.release=0);const a=u?.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1});if(!M||!u||!a)return;const Se=a.getExtension("KHR_parallel_shader_compile"),q=U&&!a.isContextLost()?U.programs:new Map,Q={programs:q,release:0};$.set(u,Q);const X=(e,o,r)=>{const s=Et(e,o,r);let l=q.get(s);return l||(l={program:Ct(a,e,o,r),linked:null,done:!1},q.set(s,l)),l},Z=(e,o,r,s)=>{const l=X(e,o,r);if(!l.done&&l.program){if(!s&&Se&&!a.getProgramParameter(l.program,Se.COMPLETION_STATUS_KHR))return null;l.linked=Ft(a,l.program),l.done=!0}return l.linked},E=R.current;if(!Z(E.palette.length>0,!1,!1,!0)){q.forEach(e=>e.program&&a.deleteProgram(e.program)),$.delete(u);return}const Me=a.createBuffer(),ee=a.createVertexArray();a.bindVertexArray(ee),a.bindBuffer(a.ARRAY_BUFFER,Me),a.bufferData(a.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),a.STATIC_DRAW),a.enableVertexAttribArray(0),a.vertexAttribPointer(0,2,a.FLOAT,!1,0,0);const D=document.createElement("canvas").getContext("2d",{willReadFrequently:!0});let f=Ve();const te=new Map,Ee=(e,o)=>{if(!e)return o;const r=String(e);if(te.has(r))return te.get(r);let s=o;if(D){D.clearRect(0,0,1,1),D.fillStyle="#000000",D.fillStyle=r,D.fillRect(0,0,1,1);const[l,_,I]=D.getImageData(0,0,1,1).data;s=[l/255,_/255,I/255]}return te.set(r,s),s},oe=new Float32Array(pe*3),x={x:.5,y:.5,inside:!1},t={time:0,gloss:0,depth:0,angle:0,mx:.5,my:.5,active:0,boost:0,reveal:R.current.intro&&!f?0:1};let b=0,L=0,Ce=0,A=0,z=!0,P=!1,w=0,O=1,G=1,Fe=!1,Te=!1,ke=null,ne=0,Le=null,ae=0,re=0;const Y=()=>{const e=R.current;e.palette!==ke&&(ke=e.palette,oe.fill(0),e.palette.forEach((d,m)=>oe.set(Ee(d,[1,1,1]),m*3)),ne+=1);const o=e.lightMode?e.transparent?3:2:e.transparent?1:0,r=Ee(e.backgroundColor,e.lightMode?wt:St),s=t.reveal,l=e.palette.length>0,_=e.autoCenterRepulsion>0||e.mouseRepulsion&&e.repulsionStrength>0&&t.active>0,I=t.boost>0,N=Z(l,!1,!1,!0);if(!N)return;const S=(_||I?Z(l,_,I,!1):null)??N,y=S.uniforms,h=S.cache||(S.cache={}),i=(d,m)=>{h[d]!==m&&(h[d]=m,a.uniform1f(y[d],m))},W=(d,m,de)=>{const me=h[d];me&&me[0]===m&&me[1]===de||(h[d]=[m,de],a.uniform2f(y[d],m,de))},K=(d,m)=>{h[d]!==m&&(h[d]=m,a.uniform1i(y[d],m))};(ae!==u.width||re!==u.height)&&(ae=u.width,re=u.height,a.viewport(0,0,ae,re)),Le!==S&&(Le=S,a.useProgram(S.program)),a.bindVertexArray(ee),i("uTime",t.time),W("uResolution",u.width,u.height),W("uFocal",e.focal[0],e.focal[1]),W("uRotation",e.rotation[0],e.rotation[1]),i("uGloss",t.gloss),i("uDepth",t.depth),i("uDensity",e.density),i("uHueShift",e.hueShift),i("uSpeed",e.speed),W("uMouse",t.mx,t.my);const ce=1+t.boost*5;i("uStarGlow",.05*e.glowIntensity*e.starSize/Math.pow(ce,.6)),i("uFlareGain",e.glowIntensity*e.flareIntensity),i("uSquash",1-1/(ce*ce)),i("uSaturation",e.saturation),i("uMouseRepulsion",e.mouseRepulsion?1:0),i("uTwinkleIntensity",e.twinkleIntensity),i("uRotationAngle",t.angle),i("uRepulsionStrength",e.repulsionStrength),i("uMouseActiveFactor",t.active),i("uAutoCenterRepulsion",e.autoCenterRepulsion),K("uLayers",e.layers),h.colors!==ne&&(h.colors=ne,a.uniform3fv(y.uColors,oe)),K("uColorCount",e.palette.length),i("uWarp",t.boost);const fe=Math.min(1,s/.35);i("uReveal",fe*fe*(3-2*fe)),i("uMode",o),h.background!==r&&(h.background=r,a.uniform3fv(y.uBackground,r)),i("uOpacity",e.opacity),i("uFade",e.fade),a.drawArrays(a.TRIANGLES,0,3),Fe||(Fe=!0,requestAnimationFrame(()=>{Te||Ae.current?.()}))},ie=e=>{if(b=0,!z||document.hidden||P)return;const o=R.current,r=A?H((e-A)/1e3,5e-4,.05):1/60;A=e;const s=o.disableAnimation||f?0:1;o.intro&&!f&&t.reveal<1?(t.reveal=Math.min(1,t.reveal+r/o.introSeconds),t.boost=Math.max(t.boost,Math.pow(1-t.reveal,2)*1.4)):(!o.intro||f)&&(t.reveal=1),f||(t.boost=Math.max(t.boost,w)),O+=(G-O)*.08,Math.abs(G-O)<.001&&(O=G);const l=r*O,_=o.starSpeed/10*(o.reverse?-1:1);t.time+=l*s,t.gloss+=l*_*s,t.depth+=l*_*o.speed*s*(1+t.boost*14),t.angle+=r*o.rotationSpeed*s;const I=Math.exp(-r*1.3);t.boost*=I,t.boost<.001&&(t.boost=0),w*=I,w<.001&&(w=0);const N=1-Math.exp(-r/.325),S=o.mouseInteraction&&x.inside&&!f;S&&(t.mx+=(x.x-t.mx)*N,t.my+=(x.y-t.my)*N);const y=S?1:0;if(t.active+=(y-t.active)*N,Math.abs(y-t.active)<.001&&(t.active=y),Y(),!(s>0||t.boost>0||t.active!==y||t.reveal<1)){A=0;return}const i=o.maxFps,W=t.active===0||t.active===1&&e-Ce>Mt;if(i>0&&t.reveal>=1&&t.boost===0&&w===0&&O===G&&W){const K=1e3/i-(performance.now()-e)-8;if(K>1){L=setTimeout(()=>{L=0,!b&&z&&!document.hidden&&!P&&(b=requestAnimationFrame(ie))},K);return}}b=requestAnimationFrame(ie)},v=()=>{b||!z||document.hidden||P||(L&&(clearTimeout(L),L=0),b=requestAnimationFrame(ie))},se=()=>{cancelAnimationFrame(b),b=0,clearTimeout(L),L=0},le=()=>{const e=R.current,o=Math.max(1,M.clientWidth),r=Math.max(1,M.clientHeight),s=Math.min(e.dpr||window.devicePixelRatio||1,xt);u.width=Math.max(1,Math.round(o*s)),u.height=Math.max(1,Math.round(r*s)),Y(),v()},Pe=e=>{const o=M.getBoundingClientRect(),r=e.clientX-o.left,s=e.clientY-o.top;x.inside=r>=0&&s>=0&&r<=o.width&&s<=o.height,x.x=r/Math.max(1,o.width),x.y=1-s/Math.max(1,o.height)},Oe=e=>{Pe(e),R.current.mouseInteraction&&(Ce=performance.now(),v())},gt=M.closest("section")||M.parentElement||document.body,_e=e=>{const o=R.current;if(Pe(e),!x.inside||!o.clickWarp||f||P)return;const r=e.target;!(r instanceof Element)||!gt.contains(r)||r.closest(yt)||(t.boost=Math.min(1.6,t.boost+1),v())},j=e=>{e.pointerType!=="mouse"&&(x.inside=!1)},Ie=()=>{x.inside=!1},De=()=>{A=0,v()},Rt=()=>{const e=Ve();e!==f&&(f=e,f?(se(),A=0,t.reveal=1,t.boost=0,t.active=0,w=0,O=1,G=1,Y()):(A=0,v()))},Ge=new MutationObserver(Rt);Ge.observe(document.documentElement,{attributes:!0,attributeFilter:["data-motion"]});const Ne={setBoost(e){f||(w=H(Number(e)||0,0,1.6),w>t.boost&&(t.boost=w),v())},setDirection(e){G=e<0?-1:1,f||v()},setPaused(e){P=!!e,A=0,P?se():v()},warp(e=1){f||P||(t.boost=Math.min(t.boost+e,1.6),v())}},V=be.current;V&&(V.current=Ne);const We=new ResizeObserver(le);We.observe(M);const He=new IntersectionObserver(e=>{z=e.some(o=>o.isIntersecting),z&&(A=0,v())});He.observe(M),window.addEventListener("pointermove",Oe,{passive:!0}),window.addEventListener("pointerdown",_e,{passive:!0}),window.addEventListener("pointerup",j,{passive:!0}),window.addEventListener("pointercancel",j,{passive:!0}),document.documentElement.addEventListener("pointerleave",Ie),document.addEventListener("visibilitychange",De),le();const Be=E.autoCenterRepulsion>0||E.mouseInteraction&&E.mouseRepulsion,ue=E.palette.length>0;(E.clickWarp||E.intro)&&X(ue,!1,!0),Be&&X(ue,!0,!1),Be&&E.clickWarp&&X(ue,!0,!0);let Ue=R.current.dpr;return J.current=()=>{const e=R.current;if(e.dpr!==Ue){Ue=e.dpr,le();return}b||Y(),v()},()=>{Te=!0,se(),J.current=null,V&&V.current===Ne&&(V.current=null),Ge.disconnect(),We.disconnect(),He.disconnect(),window.removeEventListener("pointermove",Oe),window.removeEventListener("pointerdown",_e),window.removeEventListener("pointerup",j),window.removeEventListener("pointercancel",j),document.documentElement.removeEventListener("pointerleave",Ie),document.removeEventListener("visibilitychange",De),a.deleteBuffer(Me),a.deleteVertexArray(ee),Q.release=setTimeout(()=>{$.get(u)===Q&&$.delete(u),q.forEach(e=>e.program&&a.deleteProgram(e.program)),a.getExtension("WEBGL_lose_context")?.loseContext()},0)}},[]),C.useEffect(()=>{J.current?.()}),qe("div",{ref:ye,className:`galaxy-container${Re?` ${Re}`:""}`,style:pt,...vt,children:qe("canvas",{ref:xe,className:"galaxy-canvas","aria-hidden":"true"})})};export{Pt as default};
