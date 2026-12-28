import{a as z,b as C,c as D,e as O}from"./chunk-7T6NGUI5.js";import{a as F,c as S,d as R,e as E,g}from"./chunk-JKDKZGGD.js";import"./chunk-3HN33SFP.js";import"./chunk-3T5N3NYN.js";import"./chunk-P75B37MV.js";var T={schema:5,compiler:"0.1.0",wgsl:`struct CompositeUniforms {
  size: vec2<u32>,
  columns: u32,
  count: u32,
  css: vec2<f32>,
}

struct Query {
  pixel: vec2<f32>,
  radius: f32,
}

struct Vertex {
  @builtin(position) position: vec4<f32>,
  @location(0) uv: vec2<f32>,
}

@group(0) @binding(0) var<uniform> composite: CompositeUniforms;
@group(0) @binding(1) var layerColor: texture_2d<f32>;
@group(0) @binding(2) var layerDepth: texture_2d<f32>;
@group(0) @binding(3) var backdrop: texture_2d<f32>;
@group(0) @binding(4) var<uniform> query: Query;

@vertex
fn fullscreen(@builtin(vertex_index) i: u32) -> Vertex {
  let x = select(-1.0, 3.0, (i == 1u));
  let y = select(-1.0, 3.0, (i == 2u));
  return Vertex(vec4<f32>(x, y, 0.0, 1.0), vec2<f32>(((x * 0.5) + 0.5), ((y * 0.5) + 0.5)));
}

fn atlasPixel(pixel: vec2<i32>, index: u32) -> vec2<i32> {
  return (pixel + (vec2<i32>(i32((index % composite.columns)), i32((index / composite.columns))) * vec2<i32>(composite.size)));
}

fn decodedDepth(value: vec4<f32>) -> f32 {
  let bytes = vec4<u32>(round((value * 255.0)));
  return bitcast<f32>((((bytes.x | (bytes.y << 8u)) | (bytes.z << 16u)) | (bytes.w << 24u)));
}

fn physicalPixel(uv: vec2<f32>) -> vec2<i32> {
  var pixel: vec2<i32> = clamp(vec2<i32>(floor((uv * vec2<f32>(composite.size)))), vec2<i32>(0), (vec2<i32>(composite.size) - vec2<i32>(1)));
  pixel.y = ((i32(composite.size.y) - 1) - pixel.y);
  return pixel;
}

@fragment
fn compose(@location(0) uv: vec2<f32>) -> @location(0) vec4<f32> {
  let _licm0 = composite.count;
  let pixel = physicalPixel(uv);
  let _cse0 = vec4<f32>(0.0);
  var result: vec4<f32> = _cse0;
  var previous: f32 = -1e+30;
  var previousIndex: i32 = -1;
  for (var layer: u32 = 0u; (layer < _licm0); layer = (layer + 1u)) {
    var nearest: f32 = 1e+30;
    var chosen: i32 = -1;
    var ink: vec4<f32> = _cse0;
    for (var index: u32 = 0u; (index < _licm0); index = (index + 1u)) {
      let at = atlasPixel(pixel, index);
      let color = textureLoad(layerColor, at, 0u);
      if ((color.w <= 0.0)) {
        continue;
      }
      let depth = decodedDepth(textureLoad(layerDepth, at, 0u));
      let after = ((depth > previous) || ((depth == previous) && (i32(index) > previousIndex)));
      let _ifc0 = (after && (depth < nearest));
      nearest = select(nearest, depth, _ifc0);
      chosen = select(chosen, i32(index), _ifc0);
      ink = select(ink, color, _ifc0);
    }
    if ((chosen < 0)) {
      break;
    }
    let alpha = ((1.0 - result.w) * ink.w);
    result = vec4<f32>((result.xyz + (ink.xyz * alpha)), (result.w + alpha));
    if ((result.w >= 1.0)) {
      break;
    }
    previous = nearest;
    previousIndex = chosen;
  }
  let ground = textureLoad(backdrop, pixel, 0u);
  return vec4<f32>((result.xyz + (ground.xyz * (1.0 - result.w))), 1.0);
}

fn front(pixel: vec2<i32>) -> u32 {
  let _licm0 = composite.count;
  var nearest: f32 = 1e+30;
  var chosen: u32 = 0u;
  for (var index: u32 = 0u; (index < _licm0); index = (index + 1u)) {
    let at = atlasPixel(pixel, index);
    if ((textureLoad(layerColor, at, 0u).w <= 0.0)) {
      continue;
    }
    let depth = decodedDepth(textureLoad(layerDepth, at, 0u));
    let _ifc0 = (depth < nearest);
    nearest = select(nearest, depth, _ifc0);
    chosen = select(chosen, (index + 1u), _ifc0);
  }
  return chosen;
}

@fragment
fn pick() -> @location(0) vec4<u32> {
  let _licm0 = query.pixel;
  let _licm1 = query.radius;
  let _licm2 = vec2<f32>(0.0);
  let _licm3 = composite.css;
  let scale = (vec2<f32>(composite.size) / _licm3);
  let center = (_licm0 * scale);
  let at = physicalPixel((_licm0 / _licm3));
  let immediate = front(at);
  if ((immediate != 0u)) {
    let uv = vec2<f32>(((f32(at.x) + 0.5) / f32(composite.size.x)), (1.0 - ((f32(at.y) + 0.5) / f32(composite.size.y))));
    return vec4<u32>(immediate, bitcast<vec2<u32>>((uv * _licm3)), 0u);
  }
  let radius = vec2<i32>(ceil((vec2<f32>(_licm1) * scale)));
  var distance_: f32 = (_licm1 + 1.0);
  var chosen: u32 = 0u;
  var point: vec2<f32> = _licm0;
  for (var y: i32 = (-radius.y); (y <= radius.y); y = (y + 1)) {
    for (var x: i32 = (-radius.x); (x <= radius.x); x = (x + 1)) {
      let local = ((floor(center) + vec2<f32>((f32(x) + 0.5), (f32(y) + 0.5))) / scale);
      let delta = length((local - _licm0));
      if (((((delta > _licm1) || (delta >= distance_)) || any((local < _licm2))) || any((local >= _licm3)))) {
        continue;
      }
      let hit = front(physicalPixel((local / _licm3)));
      let _ifc0 = (hit != 0u);
      distance_ = select(distance_, delta, _ifc0);
      chosen = select(chosen, hit, _ifc0);
      point = select(point, local, _ifc0);
    }
  }
  return select(vec4<u32>(chosen, bitcast<vec2<u32>>(point), bitcast<u32>(distance_)), vec4<u32>(0u), (chosen == 0u));
}
`,bindings:[{name:"composite",emitted:"composite",emittedGlsl:"composite",space:"uniform",group:0,binding:0,type:"struct:CompositeUniforms",resource:{resourceKind:"uniform-buffer",glslBlock:"composite_block_",structName:"CompositeUniforms",structEmitted:"CompositeUniforms"},stages:["fragment"],rule:"std140",layout:{kind:"struct",size:32,fields:[{name:"size",offset:0,layout:{kind:"vector",size:2,type:"u32"}},{name:"columns",offset:8,layout:{kind:"scalar",type:"u32"}},{name:"count",offset:12,layout:{kind:"scalar",type:"u32"}},{name:"css",offset:16,layout:{kind:"vector",size:2,type:"f32"}}]}},{name:"layerColor",emitted:"layerColor",emittedGlsl:"layerColor",space:"uniform",group:0,binding:1,type:"texture_2d<f32>",resource:{resourceKind:"texture",textureDim:"2d",textureElem:"f32",sampleType:"unfilterable-float"},stages:["fragment"]},{name:"layerDepth",emitted:"layerDepth",emittedGlsl:"layerDepth",space:"uniform",group:0,binding:2,type:"texture_2d<f32>",resource:{resourceKind:"texture",textureDim:"2d",textureElem:"f32",sampleType:"unfilterable-float"},stages:["fragment"]},{name:"backdrop",emitted:"backdrop",emittedGlsl:"backdrop",space:"uniform",group:0,binding:3,type:"texture_2d<f32>",resource:{resourceKind:"texture",textureDim:"2d",textureElem:"f32",sampleType:"unfilterable-float"},stages:["fragment"]},{name:"query",emitted:"query",emittedGlsl:"query",space:"uniform",group:0,binding:4,type:"struct:Query",resource:{resourceKind:"uniform-buffer",glslBlock:"query_block_",structName:"Query",structEmitted:"Query"},stages:["fragment"],rule:"std140",layout:{kind:"struct",size:16,fields:[{name:"pixel",offset:0,layout:{kind:"vector",size:2,type:"f32"}},{name:"radius",offset:8,layout:{kind:"scalar",type:"f32"}}]}}],entries:[{name:"fullscreen",emitted:"fullscreen",stage:"vertex",inputs:[{name:"i",emitted:"i",type:"u32",builtin:"vertex_index"}],outputs:[{name:"position",emitted:"position",type:"vec4<f32>",builtin:"position"},{name:"uv",emitted:"uv",type:"vec2<f32>",location:0,interpolate:["perspective","center"],emittedGlsl:"uv"}],bindings:[],line:{file:"shaders/scene-composite.shade.ts",line:16}},{name:"compose",emitted:"compose",stage:"fragment",inputs:[{name:"uv",emitted:"uv",type:"vec2<f32>",location:0,interpolate:["perspective","center"],emittedGlsl:"uv"}],outputs:[{name:"_ret",emitted:"_ret",type:"vec4<f32>",location:0}],bindings:[{name:"composite",writes:!1},{name:"layerColor",writes:!1},{name:"layerDepth",writes:!1},{name:"backdrop",writes:!1}],line:{file:"shaders/scene-composite.shade.ts",line:36}},{name:"pick",emitted:"pick",stage:"fragment",inputs:[],outputs:[{name:"_ret",emitted:"_ret",type:"vec4<u32>",location:0}],bindings:[{name:"composite",writes:!1},{name:"layerColor",writes:!1},{name:"layerDepth",writes:!1},{name:"query",writes:!1}],line:{file:"shaders/scene-composite.shade.ts",line:72}}],structs:[{name:"CompositeUniforms",emitted:"CompositeUniforms",fields:[{name:"size",emitted:"size",type:"vec2<u32>"},{name:"columns",emitted:"columns",type:"u32"},{name:"count",emitted:"count",type:"u32"},{name:"css",emitted:"css",type:"vec2<f32>"}],uniform:{name:"CompositeUniforms",emitted:"CompositeUniforms",size:32,align:16,fields:[{name:"size",emitted:"size",type:"vec2<u32>",offset:0,align:8,size:8,shape:{kind:"vector",type:"u32",size:2}},{name:"columns",emitted:"columns",type:"u32",offset:8,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"count",emitted:"count",type:"u32",offset:12,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"css",emitted:"css",type:"vec2<f32>",offset:16,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}}]},storage:{name:"CompositeUniforms",emitted:"CompositeUniforms",size:24,align:8,fields:[{name:"size",emitted:"size",type:"vec2<u32>",offset:0,align:8,size:8,shape:{kind:"vector",type:"u32",size:2}},{name:"columns",emitted:"columns",type:"u32",offset:8,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"count",emitted:"count",type:"u32",offset:12,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"css",emitted:"css",type:"vec2<f32>",offset:16,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}}]}},{name:"Query",emitted:"Query",fields:[{name:"pixel",emitted:"pixel",type:"vec2<f32>"},{name:"radius",emitted:"radius",type:"f32"}],uniform:{name:"Query",emitted:"Query",size:16,align:16,fields:[{name:"pixel",emitted:"pixel",type:"vec2<f32>",offset:0,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"radius",emitted:"radius",type:"f32",offset:8,align:4,size:4,shape:{kind:"scalar",type:"f32"}}]},storage:{name:"Query",emitted:"Query",size:16,align:8,fields:[{name:"pixel",emitted:"pixel",type:"vec2<f32>",offset:0,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"radius",emitted:"radius",type:"f32",offset:8,align:4,size:4,shape:{kind:"scalar",type:"f32"}}]}},{name:"Vertex",emitted:"Vertex",fields:[{name:"position",emitted:"position",type:"vec4<f32>"},{name:"uv",emitted:"uv",type:"vec2<f32>"}]}],overrides:[],features:[],gl:{vertices:{fullscreen:{vertex:`#version 300 es
precision highp float;
precision highp int;

out vec2 uv;

void main() {
  uint i = uint(gl_VertexID);
  float x = mix(-1.0, 3.0, (i == 1u));
  float y = mix(-1.0, 3.0, (i == 2u));
  gl_Position = vec4(x, y, 0.0, 1.0);
  uv = vec2(((x * 0.5) + 0.5), ((y * 0.5) + 0.5));
}
`,blocks:{},samplers:{}}},draws:{compose:{fragment:`#version 300 es
precision highp float;
precision highp int;

struct CompositeUniforms {
  uvec2 size;
  uint columns;
  uint count;
  vec2 css;
};
layout(std140) uniform composite_block_ {
  CompositeUniforms composite;
};

uniform sampler2D layerColor;

uniform sampler2D layerDepth;

uniform sampler2D backdrop;
uint _udiv(uint a, uint b) {
  return a / max(b, 1u);
}

uint _urem(uint a, uint b) {
  return a % max(b, 1u);
}

int _f2i(float x) {
  return int(mix(clamp(x, -2147483648.0, 2147483520.0), 0.0, isnan(x)));
}

ivec2 _f2i(vec2 x) {
  return ivec2(_f2i(x.x), _f2i(x.y));
}

uint _f2u(float x) {
  return uint(mix(clamp(x, 0.0, 4294967040.0), 0.0, isnan(x)));
}

uvec4 _f2u(vec4 x) {
  return uvec4(_f2u(x.x), _f2u(x.y), _f2u(x.z), _f2u(x.w));
}
ivec2 atlasPixel(ivec2 pixel, uint index) {
  return (pixel + (ivec2(int(_urem(index, composite.columns)), int(_udiv(index, composite.columns))) * ivec2(composite.size)));
}

float decodedDepth(vec4 value) {
  uvec4 bytes = _f2u(roundEven((value * 255.0)));
  return uintBitsToFloat((((bytes.x | (bytes.y << 8u)) | (bytes.z << 16u)) | (bytes.w << 24u)));
}

ivec2 physicalPixel(vec2 uv) {
  ivec2 pixel = clamp(_f2i(floor((uv * vec2(composite.size)))), ivec2(0), (ivec2(composite.size) - ivec2(1)));
  pixel.y = ((int(composite.size.y) - 1) - pixel.y);
  return pixel;
}
in vec2 uv;
layout(location = 0) out vec4 _ret;

void main() {
  uint _licm0 = composite.count;
  ivec2 pixel = physicalPixel(uv);
  vec4 _cse0 = vec4(0.0);
  vec4 result = _cse0;
  float previous = -1e+30;
  int previousIndex = -1;
  for (uint layer = 0u; (layer < _licm0); layer = (layer + 1u)) {
    float nearest = 1e+30;
    int chosen = -1;
    vec4 ink = _cse0;
    for (uint index = 0u; (index < _licm0); index = (index + 1u)) {
      ivec2 at = atlasPixel(pixel, index);
      vec4 color = texelFetch(layerColor, at, int(0u));
      if ((color.w <= 0.0)) {
        continue;
      }
      float depth = decodedDepth(texelFetch(layerDepth, at, int(0u)));
      bool after = ((depth > previous) || ((depth == previous) && (int(index) > previousIndex)));
      bool _ifc0 = (after && (depth < nearest));
      nearest = mix(nearest, depth, _ifc0);
      chosen = (_ifc0 ? int(index) : chosen);
      ink = mix(ink, color, bvec4(_ifc0));
    }
    if ((chosen < 0)) {
      break;
    }
    float alpha = ((1.0 - result.w) * ink.w);
    result = vec4((result.xyz + (ink.xyz * alpha)), (result.w + alpha));
    if ((result.w >= 1.0)) {
      break;
    }
    previous = nearest;
    previousIndex = chosen;
  }
  vec4 ground = texelFetch(backdrop, pixel, int(0u));
  _ret = vec4((result.xyz + (ground.xyz * (1.0 - result.w))), 1.0);
}
`,blocks:{composite:"composite_block_"},samplers:{layerColor:null,layerDepth:null,backdrop:null}},pick:{fragment:`#version 300 es
precision highp float;
precision highp int;

struct CompositeUniforms {
  uvec2 size;
  uint columns;
  uint count;
  vec2 css;
};

struct Query {
  vec2 pixel;
  float radius;
};
layout(std140) uniform composite_block_ {
  CompositeUniforms composite;
};

uniform sampler2D layerColor;

uniform sampler2D layerDepth;

layout(std140) uniform query_block_ {
  Query query;
};
uint _udiv(uint a, uint b) {
  return a / max(b, 1u);
}

uint _urem(uint a, uint b) {
  return a % max(b, 1u);
}

int _f2i(float x) {
  return int(mix(clamp(x, -2147483648.0, 2147483520.0), 0.0, isnan(x)));
}

ivec2 _f2i(vec2 x) {
  return ivec2(_f2i(x.x), _f2i(x.y));
}

uint _f2u(float x) {
  return uint(mix(clamp(x, 0.0, 4294967040.0), 0.0, isnan(x)));
}

uvec4 _f2u(vec4 x) {
  return uvec4(_f2u(x.x), _f2u(x.y), _f2u(x.z), _f2u(x.w));
}
ivec2 atlasPixel(ivec2 pixel, uint index) {
  return (pixel + (ivec2(int(_urem(index, composite.columns)), int(_udiv(index, composite.columns))) * ivec2(composite.size)));
}

float decodedDepth(vec4 value) {
  uvec4 bytes = _f2u(roundEven((value * 255.0)));
  return uintBitsToFloat((((bytes.x | (bytes.y << 8u)) | (bytes.z << 16u)) | (bytes.w << 24u)));
}

ivec2 physicalPixel(vec2 uv) {
  ivec2 pixel = clamp(_f2i(floor((uv * vec2(composite.size)))), ivec2(0), (ivec2(composite.size) - ivec2(1)));
  pixel.y = ((int(composite.size.y) - 1) - pixel.y);
  return pixel;
}

uint front(ivec2 pixel) {
  uint _licm0 = composite.count;
  float nearest = 1e+30;
  uint chosen = 0u;
  for (uint index = 0u; (index < _licm0); index = (index + 1u)) {
    ivec2 at = atlasPixel(pixel, index);
    if ((texelFetch(layerColor, at, int(0u)).w <= 0.0)) {
      continue;
    }
    float depth = decodedDepth(texelFetch(layerDepth, at, int(0u)));
    bool _ifc0 = (depth < nearest);
    nearest = mix(nearest, depth, _ifc0);
    chosen = (_ifc0 ? (index + 1u) : chosen);
  }
  return chosen;
}
layout(location = 0) out uvec4 _ret;

uvec4 pick_impl() {
  vec2 _licm0 = query.pixel;
  float _licm1 = query.radius;
  vec2 _licm2 = vec2(0.0);
  vec2 _licm3 = composite.css;
  vec2 scale = (vec2(composite.size) / _licm3);
  vec2 center = (_licm0 * scale);
  ivec2 at = physicalPixel((_licm0 / _licm3));
  uint immediate = front(at);
  if ((immediate != 0u)) {
    vec2 uv = vec2(((float(at.x) + 0.5) / float(composite.size.x)), (1.0 - ((float(at.y) + 0.5) / float(composite.size.y))));
    return uvec4(immediate, floatBitsToUint((uv * _licm3)), 0u);
  }
  ivec2 radius = _f2i(ceil((vec2(_licm1) * scale)));
  float distance_ = (_licm1 + 1.0);
  uint chosen = 0u;
  vec2 point = _licm0;
  for (int y = (-radius.y); (y <= radius.y); y = (y + 1)) {
    for (int x = (-radius.x); (x <= radius.x); x = (x + 1)) {
      vec2 local = ((floor(center) + vec2((float(x) + 0.5), (float(y) + 0.5))) / scale);
      float delta = length((local - _licm0));
      if (((((delta > _licm1) || (delta >= distance_)) || any(lessThan(local, _licm2))) || any(greaterThanEqual(local, _licm3)))) {
        continue;
      }
      uint hit = front(physicalPixel((local / _licm3)));
      bool _ifc0 = (hit != 0u);
      distance_ = mix(distance_, delta, _ifc0);
      chosen = (_ifc0 ? hit : chosen);
      point = mix(point, local, bvec2(_ifc0));
    }
  }
  return ((chosen == 0u) ? uvec4(0u) : uvec4(chosen, floatBitsToUint(point), floatBitsToUint(distance_)));
}

void main() {
  _ret = pick_impl();
}
`,blocks:{composite:"composite_block_",query:"query_block_"},samplers:{layerColor:null,layerDepth:null}}}}};var _=(m,e)=>{if(!Number.isFinite(m)||Math.abs(m)>3402823466e29)throw new RangeError(`${e} must be finite within the f32 range.`);return m};function j(m){if(!Array.isArray(m)||m.length!==2||m.some(e=>typeof e!="number"||Number.isNaN(e)||Number.isFinite(e)&&Math.abs(e)>3402823466e29)||!(m[1]>m[0])||m.every(Number.isFinite)&&m[1]-m[0]>3402823466e29)throw new RangeError("Curve domains need increasing f32 endpoints or infinities.");return[m[0],m[1]]}function q(m,e={samples:128,refinements:5}){let i={...e,...m};for(let[t,s,n]of[["samples",16,512],["refinements",1,8]])if(!Number.isSafeInteger(i[t])||i[t]<s||i[t]>n)throw new RangeError(`quality.${t} must be an integer from ${s} to ${n}.`);return i}var B={color:"#ff7f0e",curveWidth:2,lineStyle:"-",dashPeriod:.2,dashOffset:0,depthBias:0};function M(m,e=B){for(let t of Object.keys(m))if(!(t in B))throw new TypeError(`Unknown scene style '${t}'.`);let i={...e,...m};if(typeof i.color!="string"||!i.color.trim()||!["-","--",":"].includes(i.lineStyle))throw new TypeError("Invalid scene curve appearance.");if(!Number.isFinite(i.curveWidth)||i.curveWidth<0||i.curveWidth>32||!Number.isFinite(i.dashPeriod)||i.dashPeriod<=0)throw new RangeError("Curve width must be 0\u201332 CSS px and dashPeriod must be positive.");return _(i.dashOffset,"dashOffset"),_(i.depthBias,"depthBias"),i}var x=class{constructor(e,i,t,s,n,o,d,r,l,f,h){this.id=e;this.node=i;this.program=t;this.loaded=s;this.owner=n;this.scene=o;this.doc=d;this.invalidate=r;this.primary=f;if(t.version!==1||t.composition!=="layers-v1"||!["scalar","parametric","surface"].includes(t.kind))throw new Error("Recompile this mathematical program for scene composition.");this.manifest=t.manifest,this.inputNames=this.manifest.bindings.filter(a=>a.space==="storage"&&a.access==="read"&&a.type==="array<f32>").map(a=>a.name),this.values={...t.parameters};for(let[a,u]of Object.entries(this.values))_(u,a);if(this.checkParameters(l.parameters??{}),Object.assign(this.values,l.parameters),this.curveDomain=j(l.domain??[-1/0,1/0]),this.search=q(l.quality??{},{samples:t.cacheFormat==="uint-v1"?64:128,refinements:5}),this.appearance=M(l.style??{}),this.ink=g(this.appearance.color,d),this.surface=S({...l.surface,colorBar:!1}),"colorBar"in(l.surface??{}))throw new TypeError("Additional objects use the primary plot's color-bar controls.");if(this.bounds=R(l.surfaceDomain??{x:[-1/0,1/0],z:[-1/0,1/0]}),this.automaticDepth=l.surface?.depthRange===void 0,t.kind!=="surface"&&(l.surface||l.surfaceDomain))throw new TypeError("Surface settings need a surface callback.");if(!f){for(let[a,u]of Object.entries(l.data??{})){if(!this.inputNames.includes(a)||!(u instanceof Float32Array)||!u.length)throw new TypeError(`data.${a} needs a declared nonempty Float32Array.`);this.data.set(a,u)}for(let a of this.inputNames)if(!this.data.has(a))throw new TypeError(`Missing scene input '${a}'.`)}this.accelerated=t.kind!=="surface"&&h&&(t.cacheFormat==="uint-v1"||n.device.tier==="webgpu"||!!n.device.native.getExtension("EXT_color_buffer_float")),this.initial={parameters:{...this.values},domain:this.curveDomain,quality:this.search,style:this.appearance,surface:this.surface,bounds:this.bounds,automaticDepth:this.automaticDepth}}work=new F;manifest;inputNames;data=new Map;inputs=Object.create(null);retired=new Set;values;curveDomain;search;appearance;ink;surface;bounds;automaticDepth;initial;drawPipeline;intervalPipeline;seedPipeline;groupPipeline;candidatePipeline;queryPipeline;displayCache;generation=0;closed=!1;retirement;accelerated;originResources;alive(){if(this.closed)throw new Error("This scene object has been removed.")}initialize(e=!1){return this.work.run(async()=>{!this.primary&&this.program.parameterOrigin&&(this.originResources=new z(this.owner,this.loaded,this.manifest,Object.keys(this.values)));let i=[this.originResources?.initialize()??Promise.resolve(),this.owner.run(()=>this.loaded.render({vertex:"fullscreen",fragment:this.accelerated||this.program.kind==="surface"?"drawLayer":"drawLayerReference",targets:["rgba8unorm","rgba8unorm"]})).then(n=>{this.drawPipeline=n})];this.accelerated&&!e&&(this.program.curveSearch==="adaptive-v1"&&i.push(this.owner.run(()=>this.loaded.render({vertex:"fullscreen",fragment:"buildCurveGroups",targets:["rgba32uint"]})).then(n=>{this.groupPipeline=n})),this.program.curveSearch==="adaptive-v1"&&i.push(this.owner.run(()=>this.loaded.render({vertex:"fullscreen",fragment:"buildCurveSeeds",targets:[this.program.cacheFormat==="uint-v1"?"rgba32uint":"rgba32float"]})).then(n=>{this.seedPipeline=n})),i.push(this.owner.run(()=>this.loaded.render({vertex:"fullscreen",fragment:"buildCurveIntervals",targets:[this.program.cacheFormat==="uint-v1"?"rgba32uint":"rgba32float"]})).then(n=>{this.intervalPipeline=n})),i.push(this.owner.run(()=>this.loaded.render({vertex:"fullscreen",fragment:"buildCurveCandidates",targets:["rgba32uint"]})).then(n=>{this.candidatePipeline=n})));for(let[n,o]of this.data)this.inputs[n]=this.owner.array(o);this.data.clear();let t=await Promise.allSettled(i),s=t.find(n=>n.status==="rejected");if(s?.status==="rejected")throw s.reason})}createCache(){return{intervals:this.owner.device.texture({size:[this.program.curveSearch==="adaptive-v1"?2048:1024,6],format:this.program.cacheFormat==="uint-v1"?"rgba32uint":"rgba32float"}),candidates:this.owner.device.texture({size:[1,1],format:"rgba32uint"}),...this.program.curveSearch==="adaptive-v1"?{groups:this.owner.device.texture({size:[1,1],format:"rgba32uint"}),seeds:this.owner.device.texture({size:[1024,1],format:this.program.cacheFormat==="uint-v1"?"rgba32uint":"rgba32float"})}:{},key:""}}packet(e,i,t){this.alive(),!this.primary&&(this.appearance.color.includes("var(")||this.appearance.color==="currentColor")&&(this.ink=g(this.appearance.color,this.doc));let s=this.scene.nodeSnapshot(this.node),n=e.u,o=this.accelerated?this.primary&&e.cache?e.cache:t?this.createCache():this.displayCache??=this.createCache():void 0,d=!!(this.primary&&e.cache),r=C(s.transform,n,this.program.parameterOrigin),l=n.resolution,f=n.cameraLens,h=this.owner.device.tier==="webgpu"?this.owner.device.limits.maxTextureDimension2D??8192:this.owner.device.native.getParameter(this.owner.device.native.MAX_TEXTURE_SIZE),a=this.program.curveSearch==="adaptive-v1"?16:8,u=Math.max(4,Math.ceil(16/i),Math.ceil(l[0]/Math.max(1,Math.floor(h/a))),Math.ceil(l[1]/h)),p=Math.ceil(l[0]/u),y=Math.ceil(l[1]/u),c;this.primary?c={...n,...o&&!d?{curveTiles:[p,y,u,0]}:{}}:c={...n,...this.values,model:r.model,inverseModel:r.inverse,parameterBase:r.base,probe:this.program.parameterOrigin?n.probe+n.parameterBase-r.base:n.probe,parameterFocusSeed:this.program.parameterOrigin?0:n.parameterFocusSeed,sceneOpacity:[0,s.opacity],appearance:[0,0,this.appearance.curveWidth,n.appearance[3]],curveQuality:[this.search.samples,this.search.refinements],curvePattern:[this.appearance.lineStyle==="-"?0:1,this.appearance.dashPeriod,this.appearance.dashOffset+r.base%this.appearance.dashPeriod,this.appearance.lineStyle===":"?.12:.55],parameterBounds:this.curveDomain.map(P=>Number.isFinite(P)?P-r.base:0),parameterMode:(Number.isFinite(this.curveDomain[0])?0:1)|(Number.isFinite(this.curveDomain[1])?0:2),curveTiles:[p,y,u,0],...E(this.automaticDepth?{...this.surface,depthRange:[this.surface.depthRange[0],Math.max(this.surface.depthRange[1],f[1]*4)]}:this.surface,this.bounds)};let v=this.originResources?.packet(c,t,this.generation),b=Object.keys(this.program.parameters).map(P=>c[P]),w=JSON.stringify([c.resolution,c.plotCenter,c.plotSpan,c.rotationBasis,c.plotRotation,c.plotPan,c.view3d,c.cameraLens,c.plotCenterZ,c.model,c.parameterBase,c.parameterBounds,c.parameterMode,c.curveQuality,c.curvePattern,c.appearance[2],i,b,this.primary?e.generation:this.generation]),k=this.primary?{ink:[.09,.42,.92,1],bias:0}:{ink:this.ink,bias:this.appearance.depthBias},L={...this.primary?e.bindings:this.inputs,u:c,font:{pixelRatio:i},sceneMaterial:k,...v?{parameterOrigin:v.cache.texture}:{},...o?{curveIntervals:o.intervals,curveCandidates:o.candidates,...o.seeds?{curveSeeds:o.seeds}:{},...o.groups?{curveGroups:o.groups}:{}}:{}},N=JSON.stringify([w,c.surfaceBounds,c.surfaceDomainMode,c.surfaceRange,c.surfaceDepth,c.surfaceRender,c.surfaceFlags,c.appearance[3],c.labelStyle,c.sceneOpacity[1],k]);return{field:this,u:c,bindings:L,key:N,cache:o,external:d,origin:v,geometry:w}}draw(e,i,t){let s=new Set(this.manifest.entries.filter(n=>n.name===i.vertex||n.name===i.fragment).flatMap(n=>(n.bindings??[]).map(o=>o.name)));e.draw(i,Object.fromEntries(Object.entries(t).filter(([n])=>s.has(n))),{count:3})}prepare(e,i){i.origin&&this.originResources.record(e,i.origin,i.bindings);let t=i.cache;if(!t||i.external)return;let s=i.u.curveTiles,n=this.program.curveSearch==="adaptive-v1"?16:8;(t.candidates.width!==s[0]*n||t.candidates.height!==s[1])&&(t.candidates.resize(s[0]*n,s[1]),t.groups?.resize(s[0],s[1]),t.key="");let d=i.geometry;t.key!==d&&(t.seeds&&e.pass({color:[t.seeds]},r=>this.draw(r,this.seedPipeline,i.bindings)),e.pass({color:[t.intervals]},r=>this.draw(r,this.intervalPipeline,i.bindings)),e.pass({color:[t.candidates]},r=>this.draw(r,this.candidatePipeline,i.bindings)),t.groups&&e.pass({color:[t.groups]},r=>this.draw(r,this.groupPipeline,i.bindings)),t.key=d)}layer(e,i,t,s,n,o,d,r){this.prepare(e,i),e.pass({color:[{target:t,load:"load"},{target:s,load:"load"}]},l=>{l.setViewport(n,o,d,r),l.setScissorRect(n,o,d,r),this.draw(l,this.drawPipeline,i.bindings)})}query(e,i){return this.work.run(async()=>{this.queryPipeline??=this.owner.run(()=>this.loaded.render({vertex:"fullscreen",fragment:this.accelerated||this.program.kind==="surface"?"queryLayer":"queryLayerReference",targets:["rgba32uint"]}));let t=await this.queryPipeline;this.alive();let s=this.owner.device.texture({size:[2,1],format:"rgba32uint"});try{let n=this.owner.device.frame();n.pass({color:[s]},l=>this.draw(l,t,{...e.bindings,query:{pixel:i,radius:0}})),await n.submit();let o=await s.read();if(this.alive(),!new Uint32Array(o.buffer,o.byteOffset,8)[3])return null;let r=new Float32Array(o.buffer,o.byteOffset,8);return{point:[r[0],r[1],r[2]],...this.program.kind==="surface"?{}:{parameter:r[4]}}}finally{s.destroy()}})}parameters(){return this.alive(),{...this.values}}checkParameters(e){this.alive();for(let[i,t]of Object.entries(e)){if(!Object.hasOwn(this.values,i))throw new TypeError(`Unknown object parameter '${i}'.`);_(t,i)}}setParameters(e){this.checkParameters(e),Object.assign(this.values,e),this.invalidate()}setData(e,i){if(this.alive(),!this.inputNames.includes(e)||!(i instanceof Float32Array)||!i.length)throw new TypeError("Scene data needs a declared nonempty Float32Array.");let t=i.slice(),s=this.owner.array(t);this.retired.add(this.inputs[e]),this.inputs[e]=s,this.generation++,this.invalidate()}setStyle(e){this.alive();let i=M(e,this.appearance),t=g(i.color,this.doc);this.appearance=i,this.ink=t,this.invalidate()}setDomain(e){if(this.alive(),this.program.kind==="surface")throw new TypeError("Use setSurfaceDomain for surfaces.");this.curveDomain=j(e),this.invalidate()}setQuality(e){this.alive(),this.search=q(e,this.search),this.invalidate()}setSurface(e){if(this.alive(),this.program.kind!=="surface")throw new TypeError("Surface settings need a surface callback.");if("colorBar"in e)throw new TypeError("Color bars belong to the plot frame.");this.surface=S(e,this.surface),e.depthRange!==void 0&&(this.automaticDepth=!1),this.invalidate()}setSurfaceDomain(e){if(this.alive(),this.program.kind!=="surface")throw new TypeError("Surface domains need a surface callback.");this.bounds=R(e),this.invalidate()}reset(){this.alive(),this.values={...this.initial.parameters},this.curveDomain=this.initial.domain,this.search=this.initial.quality,this.appearance=this.initial.style,this.ink=g(this.appearance.color,this.doc),this.surface=this.initial.surface,this.bounds=this.initial.bounds,this.automaticDepth=this.initial.automaticDepth,this.invalidate()}afterFrame(){for(let e of this.retired)this.owner.release(e);this.retired.clear()}releasePacket(e){e.origin&&this.originResources.finish(e.origin),e.cache&&!e.external&&e.cache!==this.displayCache&&(e.cache.intervals.destroy(),e.cache.seeds?.destroy(),e.cache.groups?.destroy(),e.cache.candidates.destroy())}close(){return this.closed=!0,this.work.close()}dispose(e=Promise.resolve()){return this.retirement||(this.retirement=Promise.allSettled([this.close(),e]).then(()=>{this.originResources?.dispose(),this.displayCache?.intervals.destroy(),this.displayCache?.seeds?.destroy(),this.displayCache?.groups?.destroy(),this.displayCache?.candidates.destroy();for(let i of Object.values(this.inputs))this.owner.release(i);this.afterFrame(),this.data.clear();for(let i of Object.keys(this.inputs))delete this.inputs[i]})),this.retirement}};var A={color:{srcFactor:"src-alpha",dstFactor:"one-minus-src-alpha",operation:"add"},alpha:{srcFactor:"one",dstFactor:"one-minus-src-alpha",operation:"add"}},U=class{constructor(e,i,t,s,n,o,d,r,l,f,h){this.owner=e;this.scene=i;this.source=t;this.sourceProgram=s;this.format=n;this.doc=o;this.invalidateHost=d;this.idle=r;this.accelerate=l;this.primaryCache=f;this.labelsCached=h;this.programs.set(t,s),this.compositeProgram=e.device.load(T),this.primary=new x("primary",i.content,t,s,e,i,o,d,{},!0,l);let a=e.device.native;this.maxDimension=e.device.tier==="webgpu"?e.device.limits.maxTextureDimension2D??8192:Math.min(a.getParameter(a.MAX_TEXTURE_SIZE),a.getParameter(a.MAX_RENDERBUFFER_SIZE))}fields=new Map;active=new Set;programs=new Map;primary;compositeProgram;composePipeline;backdropPipeline;labelsPipeline;pickPipeline;display;closed=!1;revision=0;disposing;maxDimension;coordinates;coordinatePreparation;coordinatesEnabled=!1;get usesLayers(){return this.hasObjects||this.coordinatesEnabled}async setCoordinates(e){this.alive(),e&&!this.coordinates&&(this.coordinatePreparation??=this.owner.run(async()=>{let{CoordinatesRenderer:i}=await import("./chunk-OCD4HP26.js");this.alive();let t=new i(this.owner,this.format,this.source.kind==="surface",this.maxDimension);return this.coordinates=t,await t.initialize(),this.alive(),t}),await this.coordinatePreparation),this.coordinatesEnabled=e}isActive(e){return this.active.has(e)}get hasObjects(){return this.active.size>0}invalidate(){this.revision++}alive(){if(this.closed)throw new Error("This plot has been destroyed.")}async initialize(){let i=(await Promise.allSettled([this.primary.initialize(this.primaryCache),this.owner.run(()=>this.compositeProgram.render({vertex:"fullscreen",fragment:"compose",targets:[this.format]})).then(t=>{this.composePipeline=t}),this.owner.run(()=>this.sourceProgram.render({vertex:"fullscreen",fragment:this.labelsCached?"drawBackdrop":"drawBackdropReference",targets:[this.format]})).then(t=>{this.backdropPipeline=t}),this.owner.run(()=>this.sourceProgram.render({vertex:"fullscreen",fragment:this.labelsCached?"drawLabels":"drawLabelsReference",targets:[{format:this.format,blend:A}]})).then(t=>{this.labelsPipeline=t})])).find(t=>t.status==="rejected");if(i?.status==="rejected")throw i.reason}async attach(e,i,t){if(this.alive(),this.fields.size>=O-1)throw new RangeError("The scene is full.");let s=this.programs.get(i);s||(s=this.owner.device.load(i.manifest),this.programs.set(i,s));let n=new x(e.id,e,i,s,this.owner,this.scene,this.doc,this.invalidateHost,t,!1,this.accelerate);this.fields.set(e,n);try{return await n.initialize(),this.alive(),this.active.add(e),n}catch(o){throw this.fields.delete(e),await n.dispose(),o}}async detach(e){let i=this.fields.get(e);this.fields.delete(e),this.active.delete(e),this.invalidate(),i&&(await i.dispose(this.idle()),!this.usesLayers&&this.display&&(this.retire(this.display),this.display=void 0))}arrangement(e,i,t,s){let n={columns:1,rows:t,scale:0},o=1/0;for(let d=1;d<=t;d++){let r=Math.ceil(t/d),l=Math.min(1,this.maxDimension/(e*d),this.maxDimension/(i*r),Math.sqrt(s/(e*i*d*r))),f=Math.abs(Math.log(e*d/(i*r)));(l>n.scale||l===n.scale&&f<o)&&(n={columns:d,rows:r,scale:l},o=f)}return n}displayScale(e,i){return this.arrangement(e,i,this.active.size+1,8388608).scale}checkExportSize(e,i){if(this.usesLayers&&this.arrangement(e,i,this.active.size+1,16777216).scale<1-1e-9)throw new RangeError("PNG scene attachments exceed the device dimension or total 16-megapixel budget.")}bundle(e,i,t){let s=this.active.size+1,n=this.arrangement(e,i,s,t?16777216:8388608);if(n.scale<1-1e-9)throw new RangeError("The requested scene exceeds its attachment pixel budget or device dimensions. Lower the output size or pixel ratio.");let o=t?void 0:this.display;if(!o||o.width!==e||o.height!==i||o.columns!==n.columns||o.rows!==n.rows){o&&this.retire(o);let d=(r,l,f)=>this.owner.device.texture({size:[r,l],format:f});o={color:d(e*n.columns,i*n.rows,"rgba8unorm"),depth:d(e*n.columns,i*n.rows,"rgba8unorm"),backdrop:d(e,i,this.format),width:e,height:i,columns:n.columns,rows:n.rows,uniforms:{},packets:[],keys:[],owners:[],backdropKey:"",readers:0,retired:!1},t||(this.display=o)}return o}baseDraw(e,i,t,s,n="clear"){let o=this.source.manifest,d=new Set(o.entries.filter(r=>r.name===i.vertex||r.name===i.fragment).flatMap(r=>(r.bindings??[]).map(l=>l.name)));e.pass({color:[{target:s,load:n}]},r=>r.draw(i,Object.fromEntries(Object.entries(t).filter(([l])=>d.has(l))),{count:3}))}record(e,i,t,s,n,o,d=!1){this.alive();let r=this.bundle(t,s,d),l=[this.primary,...[...this.active].map(a=>this.fields.get(a))].sort((a,u)=>a.id<u.id?-1:a.id>u.id?1:0),f=[],h;try{for(let p=0;p<l.length;p++){let y=l[p],c=y.packet(i,n,d);f.push(c);let v=y.id+":"+c.key;(r.owners[p]!==y||r.keys[p]!==v)&&(y.layer(e,c,r.color,r.depth,p%r.columns*t,Math.floor(p/r.columns)*s,t,s),r.keys[p]=v,r.owners[p]=y)}let a=i.u;this.coordinatesEnabled&&(h=this.coordinates.prepare(e,i,n,d));let u=JSON.stringify([this.coordinatesEnabled,a.axesOrigin,a.resolution,a.axesModel,a.inverseAxesModel,a.plotCenter,a.plotSpan,a.rotationBasis,a.plotRotation,a.plotPan,a.cameraLens,a.plotCenterZ,a.view3d,a.appearance,a.labelStyle,a.decorations,a.decorationOpacity,a.sceneOpacity[0],n]);r.backdropKey!==u&&(h?this.coordinates.background(e,h,r.backdrop):this.baseDraw(e,this.backdropPipeline,i.bindings,r.backdrop),r.backdropKey=u),r.uniforms={size:[t,s],columns:r.columns,count:l.length,css:a.resolution},e.pass({color:[o]},p=>p.draw(this.composePipeline,{composite:r.uniforms,layerColor:r.color,layerDepth:r.depth,backdrop:r.backdrop},{count:3})),h?this.coordinates.foreground(e,h,o):this.baseDraw(e,this.labelsPipeline,i.bindings,o,"load"),r.packets=f}catch(a){h?.finish(!1),r.keys=[],r.backdropKey="";for(let u of f)u.cache&&!u.external&&(u.cache.key=""),u.origin&&(u.origin.cache.key="");for(let u of f)u.field.releasePacket(u);throw d&&this.retire(r),a}return(a=!0)=>{if(h?.finish(a),!a){r.keys=[],r.backdropKey="";for(let u of f)u.cache&&!u.external&&(u.cache.key=""),u.origin&&(u.origin.cache.key="")}if(d){for(let u of f)u.field.releasePacket(u);this.retire(r)}else for(let u of l)u.afterFrame()}}async pick(e,i){this.alive(),this.pickPipeline??=this.owner.run(()=>this.compositeProgram.render({vertex:"fullscreen",fragment:"pick",targets:["rgba32uint"]}));let t=await this.pickPipeline;this.alive();let s=this.display;if(!s)return null;let n=this.revision,o=[...s.packets],d={...s.uniforms},r=d.css;s.readers++;let l=this.owner.device.texture({size:[1,1],format:"rgba32uint"});try{let f=this.owner.device.frame();f.pass({color:[l]},k=>k.draw(t,{composite:d,layerColor:s.color,layerDepth:s.depth,query:{pixel:[e[0],r[1]-e[1]],radius:i}},{count:3})),await f.submit();let h=await l.read();if(this.closed||n!==this.revision)return null;let a=new Uint32Array(h.buffer,h.byteOffset,4),u=new Float32Array(h.buffer,h.byteOffset,4),p=o[a[0]-1];if(!p)return null;let y=await p.field.query(p,[u[1],u[2]]);if(!y||this.closed||n!==this.revision)return null;let c=p.u.model,v=y.point,b=p.u.worldCenter??[0,0,0],w=[b[0]+c[0]*v[0]+c[4]*v[1]+c[8]*v[2]+c[12],b[1]+c[1]*v[0]+c[5]*v[1]+c[9]*v[2]+c[13],b[2]+c[2]*v[0]+c[6]*v[1]+c[10]*v[2]+c[14]];return{kind:p.field.program.kind,point:D(v,p.field.program.parameterOrigin,p.u.parameterBase??0),...y.parameter===void 0?{}:{parameter:y.parameter+(p.u.parameterBase??0)},distance:u[3],objectId:p.field.id,object:p.field.node,worldPoint:w}}catch(f){if(this.closed||n!==this.revision)return null;throw f}finally{l.destroy(),s.readers--,s.retired&&this.retire(s)}}retire(e){e.retired=!0,!e.readers&&(e.color.destroy(),e.depth.destroy(),e.backdrop.destroy())}close(){this.closed=!0,this.invalidate(),this.primary.close();for(let e of this.fields.values())e.close()}dispose(){return this.close(),this.disposing??=Promise.all([this.primary.dispose(),...[...this.fields.values()].map(e=>e.dispose())]).then(()=>{this.coordinates?.dispose(),this.display&&this.retire(this.display),this.display=void 0,this.fields.clear(),this.active.clear(),this.programs.clear()}),this.disposing}};export{U as SceneComposer};
