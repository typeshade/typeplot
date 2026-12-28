import{a as Ge,b as Y,g as M}from"./chunk-JKDKZGGD.js";import{B as Tt,C as Ft,D as Re,E as Et,F as W,G as At,H as te,I as De,K as Ot,a as Ie,b as $e,c as Ye,d as Xe,e as tt,f as nt,g as it,j as be,k as ot,l as lt,m as ct,v as xt,w as Pt,z as zt}from"./chunk-F5PAMNZ7.js";import{c as _e,d as ye,e as ge,f as Qe,g as Ze}from"./chunk-RKWQSXTK.js";import{a as U,b as ht,c as vt,d as _t,e as gt,k as bt,l as wt,m as kt,p as St,t as Dt,u as R}from"./chunk-7E2OM5H4.js";import{A as ke,D as yt,b as dt,d as we,e as $,f as ut,g as mt,i as pt,y as J}from"./chunk-BTSITO7B.js";import{b as ft}from"./chunk-WSNHJEQ7.js";import{a as Je,b as xe,c as et,d as I,l as ee,o as Rt}from"./chunk-ZJZV2NRP.js";import{e as Z,h as Se}from"./chunk-2EXRZWKF.js";import{U as Q,b as We,c as Ve,d as He,e as Ke,f as X,h as rt,i as at,j as st}from"./chunk-HSDABTRQ.js";import{a as Lt,b as Pe}from"./chunk-AZFSMYMS.js";import{a as Bt}from"./chunk-DDPNJOPS.js";import{b as qe}from"./chunk-3T5N3NYN.js";var ne=class{from;target;started=-1/0;constructor(e){this.from=e,this.target=e}value(e){let t=Math.max(0,Math.min(1,(e-this.started)/160));return this.from+(this.target-this.from)*t*t*(3-2*t)}set(e,t,n){e!==this.target&&(this.from=n?e:this.value(t),this.target=e,this.started=t)}active(e){return this.from!==this.target&&e-this.started<160}};var ie=class{constructor(e,t){this.win=e;this.gl=t}stopped=!1;pending=new Set;wait(){let e=this.gl;if(!e||this.stopped||e.isContextLost())return Promise.resolve();let t=e.fenceSync(e.SYNC_GPU_COMMANDS_COMPLETE,0);return t?(e.flush(),new Promise(n=>{let i=0,a=()=>{this.win.clearTimeout(i),e.deleteSync(t),this.pending.delete(a),n()},s=()=>{if(this.stopped||e.isContextLost()){a();return}e.clientWaitSync(t,0,0)===e.TIMEOUT_EXPIRED?i=this.win.setTimeout(s,4):a()};this.pending.add(a),s()})):Promise.resolve()}destroy(){this.stopped=!0;for(let e of[...this.pending])e()}};var re=class{constructor(e,t){this.device=e;this.completion=new ie(t,e.tier==="webgl2"?e.native:void 0)}scope=new Ge;completion;arrays=new Set;retirement;run(e){return this.scope.run(e)}array(e){this.scope.assertOpen();let t=this.device.array(e);return this.arrays.add(t),t}release(e){this.arrays.delete(e)&&this.device.release(e)}present(e){return this.run(async()=>{await e.submit(),await this.completion.wait()})}retire(e){if(!this.retirement){let t=this.scope.close();this.completion.destroy(),this.retirement=t.then(async()=>{let n=[],i=a=>{try{a()}catch(s){n.push(s)}};try{await e()}catch(a){n.push(a)}for(let a of[...this.arrays])i(()=>this.release(a));try{await this.device.dispose()}catch(a){n.push(a)}if(n.length)throw new AggregateError(n,"Rendering resources could not all be disposed.")})}return this.retirement}};var V=[];function Ct(r){let e={device:r,done:!1};return V.push(e),e}function Ut(r){if(r.done)return;r.done=!0;let e=V.lastIndexOf(r);e>=0&&V.splice(e,1)}function Mt(){return V[V.length-1]?.device}var Bn=new Set;async function Nt(r){for(let e of Bn)await e.forget(r)}function ze(r,e,t){if(typeof t!="string"||t==="")throw new TypeError(`${r}: ${e} takes a non-empty string that names the kernel loop.`)}function jt(r,e){if(e===void 0)return;if(typeof e!="object"||e===null)throw new TypeError(`${r}: the second argument takes an object, { chunk: { key, units } }.`);wt(r,e);let t=e.chunk;if(t===void 0)return;if(typeof t!="object"||t===null)throw new TypeError(`${r}: chunk takes an object, { key, units }.`);kt(r,t);let{key:n,units:i}=t;if(ze(r,"chunk.key",n),typeof i!="number"||!Number.isSafeInteger(i)||i<1)throw new TypeError(`${r}: chunk.units takes a whole number of 1 or more.`);return{key:n,units:i}}var qt=new WeakSet,ae=class{constructor(e,t,n){this.device=e;this.tierRuntime=t;this.refuse=n}#t;#e=!1;#n=new Set;get runtime(){if(this.#t===void 0){this.#t=this.tierRuntime.make();let e=this.#t.rhi;e!==void 0&&ht.set(e,this.device.owner)}return this.#t}#i(e){if(this.#e)throw new TypeError(`${this.device.label}.${e}: this Device was disposed. Make a new one with createDevice().`);return this.refuse?.(`${this.device.label}.${e}`),this.runtime}load(e,t){let n=this.#i("load()");if(t!==void 0){if(typeof t!="object"||t===null)throw new TypeError("device.load(): the second argument takes an object, { console }.");bt(t)}let i=n.load(e,t);return this.#l(i,["compute","render"],"a Program",a=>this.#l(a,["dispatch","draw"],"a pipeline")),i}memoryTexture(e,t){return this.tierRuntime.memoryTexture?.(e,this.device.tier,t)}texture(e){return this.#i("texture()").texture(e)}sampler(e){return this.#i("sampler()").sampler(e)}frame(){let e=this.#i("frame()").frame(),t=e.submit.bind(e);return this.#l(e,["dispatch","pass","generateMipmaps"],"a Frame"),e.submit=()=>this.#r(t,"a Frame"),e}submit(...e){try{let t=this.#i("submit()");return this.#r(()=>t.submit(...e),"submit()")}catch(t){return Promise.reject(t)}}#r(e,t){if(this.#e)return Promise.reject(this.#a(t));let n=e();this.#n.add(n);let i=()=>void this.#n.delete(n);return n.then(i,i),n}#a(e){return new TypeError(`${this.device.label}: ${e} was made by a Device that was disposed. Make a new one with createDevice().`)}#l(e,t,n,i){if(qt.has(e))return;qt.add(e);let a=e;for(let s of t.filter(o=>typeof a[o]=="function")){let o=a[s].bind(e);a[s]=(...f)=>{if(this.#e)throw this.#a(n);let c=o(...f);return i!==void 0&&c instanceof Promise?c.then(l=>(i(l),l)):c}}}close(){this.#e=!0}async release(){await Promise.allSettled([...this.#n]),this.#t?.destroy()}};function Gt(r){let e=r.bias,t=r.stencil;return{format:r.format,depthCompare:r.compare,depthWriteEnabled:r.write,...e.constant!==0?{depthBias:e.constant}:{},...e.slopeScale!==0?{depthBiasSlopeScale:e.slopeScale}:{},...e.clamp!==0?{depthBiasClamp:e.clamp}:{},...t!==void 0?{stencilFront:{...t.front},stencilBack:{...t.back},stencilReadMask:t.readMask,stencilWriteMask:t.writeMask}:{}}}var It=r=>r.count===1&&r.mask===4294967295?{}:{multisample:{...r.count!==1?{count:r.count}:{},...r.mask!==4294967295?{mask:r.mask}:{}}};var Cn=/^(?:r|rg|rgba|bgra)(8|16|32)/,Un={depth16unorm:2,depth24plus:4,depth32float:4,rgb10a2unorm:4,rg11b10ufloat:4};function $t(r){let e=Un[r];if(e!==void 0)return e;let t=Cn.exec(r);return t===null?void 0:(r.startsWith("rgba")||r.startsWith("bgra")?4:r.startsWith("rg")?2:1)*Number(t[1])/8}var Wt=1,Mn=8,Vt={"copy-src":1,"copy-dst":2,sampled:4,storage:8,render:16},se=r=>r,P=r=>r,Te=r=>P(r).mipLevelCount??1,Ht=r=>P(r).depthOrArrayLayers??1;function Nn(r,e){let[t,n,i=1]=r.size,a=Math.max(1,Math.floor(Math.log2(Math.max(t,n)))+1);if(!Number.isInteger(e)||e<1||e>a)throw new TypeError(`A texture of ${t}x${n} has 1 to ${a} mip levels, got ${e}.`);if(e!==1){if(r.dimension==="3d"||i>1)throw new TypeError("A 3D or layered texture with more than one mip level is not supported yet.");if((r.sampleCount??1)>1)throw new TypeError("A multisampled texture has one mip level, got "+e+".")}}function Kt(r,e){let t=I(e.format);return t!==void 0&&nt(t,e),e.mipLevelCount!==void 0&&Nn(e,e.mipLevelCount),se(r.createTexture({size:e.size,format:e.format,...e.dimension!==void 0?{dimension:e.dimension}:{},...e.sampleCount!==void 0?{sampleCount:e.sampleCount}:{},...e.mipLevelCount!==void 0?{mipLevelCount:e.mipLevelCount}:{},usage:e.usage.reduce((n,i)=>n|Vt[i],0)}))}var Yt=([r,e],t)=>r>0||e>0||t>0?{origin:[r,e,t]}:{};function Xt(r,e,t,n){let{bytesPerRow:i,width:a,height:s,mipLevel:o=0,layer:f=0,origin:c=[0,0]}=n;ye(Te(e),o,"writeTexture"),ge(Ht(e),f,"writeTexture"),Qe(e,o,c,a,s,"writeTexture");let l=P(e).usage;if(l!==void 0&&(l&Vt["copy-dst"])===0)throw new TypeError("write(): the host's texture has no COPY_DST usage. Add GPUTextureUsage.COPY_DST where the host makes it.");let d=I(e.format),p=d===void 0?void 0:it(d,e,n,t.byteLength),m=$t(e.format);m!==void 0&&Ze(m,i,a,s,t.byteLength,"writeTexture"),r.queue.writeTexture({texture:P(e),...o>0?{mipLevel:o}:{},...Yt(c,f)},t,p===void 0?{bytesPerRow:i}:{bytesPerRow:i,rowsPerImage:p.rowsPerImage},p===void 0?[a,s,1]:[p.width,p.height,1])}async function Qt(r,e,t,n={}){let{mipLevel:i=0,layer:a=0}=n;ye(Te(e),i,"readTexture"),ge(Ht(e),a,"readTexture");let{format:s}=e,o=_e(e.width,i),f=_e(e.height,i),c=o*t,l=Math.ceil(c/256)*256,d=r.createBuffer({size:l*f,usage:Wt|Mn}),p=r.createCommandEncoder();p.copyTextureToBuffer({texture:P(e),...i>0?{mipLevel:i}:{},...Yt([0,0],a),...s==="depth32float"?{aspect:"depth-only"}:{}},{buffer:d,bytesPerRow:l},[o,f,1]),r.queue.submit([p.finish()]),await d.mapAsync(Wt);let m=new Uint8Array(d.getMappedRange()),h=new Uint8Array(c*f);for(let u=0;u<f;u++)h.set(m.subarray(u*l,u*l+c),u*c);return d.unmap(),d.destroy(),h}function Zt(r){P(r).destroy()}function Jt(r,e){if(e===void 0||e.baseMipLevel===void 0&&e.mipLevelCount===void 0)return se(P(r).createView());let t=Te(r),n=e.baseMipLevel??0,i=e.mipLevelCount??t-n;if(!Number.isInteger(n)||!Number.isInteger(i)||n<0||i<1||n+i>t)throw new TypeError(`The view of mip levels ${n} to ${n+i-1} is not in this texture, which has ${t} mip ${t===1?"level":"levels"}.`);return se(P(r).createView({baseMipLevel:n,mipLevelCount:i}))}function en(r,e){let t=e.lodMinClamp??0,n=e.lodMaxClamp??32;if(!(t>=0)||!(n>=0)||t>n)throw new TypeError(`createSampler: the lod clamps ${t}..${n} are not a range from 0.`);return se(r.createSampler({...e}))}var z={MAP_READ:1,COPY_SRC:4,COPY_DST:8,INDEX:16,VERTEX:32,UNIFORM:64,STORAGE:128,INDIRECT:256};var qn=1,Gn={"map-read":z.MAP_READ,"copy-src":z.COPY_SRC,"copy-dst":z.COPY_DST,index:z.INDEX,vertex:z.VERTEX,uniform:z.UNIFORM,storage:z.STORAGE,indirect:z.INDIRECT},In=(r,e)=>e.reduce((t,n)=>t|r[n],0);var k=r=>r,x=r=>r,O=class{constructor(e){this.native=e}beginRenderPass(e){let t=e.depthStencilAttachment;return k(this.native.beginRenderPass({colorAttachments:e.colorAttachments.map(n=>({view:x(n.view),loadOp:n.loadOp,storeOp:n.storeOp,clearValue:n.clearValue})),...t!==void 0?{depthStencilAttachment:{...t,view:x(t.view)}}:{}}))}beginComputePass(){return k(this.native.beginComputePass())}copyBufferToBuffer(e,t,n,i,a){this.native.copyBufferToBuffer(x(e),t,x(n),i,a)}},Fe=(r,e)=>typeof r[e]=="function",$n={buffer:r=>"mapAsync"in r&&"getMappedRange"in r,texture:r=>"createView"in r,view:()=>!0,sampler:()=>!0,canvas:r=>"getCurrentTexture"in r,encoder:r=>r instanceof O||Fe(r,"finish"),"compute-pass":r=>"dispatchWorkgroups"in r,"render-pass":r=>Fe(r,"setPipeline")&&Fe(r,"draw")},Ee=class{constructor(e){this.native=e;let t=e;this.caps={compute:"native",shaderLanguage:"wgsl",immediate:!1,get limits(){return We(t.limits)},hasFeature:n=>t.features.has(n)}}backend="webgpu";caps;createBuffer(e){return k(this.native.createBuffer({size:e.size,usage:In(Gn,e.usage)}))}writeBuffer(e,t,n){this.native.queue.writeBuffer(x(e),t,n)}async readBuffer(e){let t=x(e);await t.mapAsync(qn);let n=t.getMappedRange().slice(0);return t.unmap(),n}destroyBuffer(e){x(e).destroy()}createTexture(e){return Kt(this.native,e)}writeTexture(e,t,n){Xt(this.native,e,t,n)}readTexture(e,t,n){return Qt(this.native,e,t,n)}destroyTexture(e){Zt(e)}createView(e,t){return Jt(e,t)}currentTexture(e){return k(x(e).getCurrentTexture())}createSampler(e){return en(this.native,e)}createShaderModule(e){if(typeof e!="string")throw new TypeError("The WebGPU backend runs WGSL text; it got a module's CPU program.");return k(this.native.createShaderModule({code:e}))}createBindGroupLayout(e){return k(this.native.createBindGroupLayout({entries:e.map(({name:t,label:n,samplerBinding:i,...a})=>a)}))}createBindGroup(e,t){return k(this.native.createBindGroup({layout:x(e),entries:t.map(({binding:n,resource:i})=>({binding:n,resource:"buffer"in i?{buffer:x(i.buffer),...i.size!==void 0?{size:i.size}:{}}:"view"in i?x(i.view):"sampler"in i?x(i.sampler):i.native}))}))}#t(e){return this.native.createPipelineLayout({bindGroupLayouts:e.map(t=>x(t))})}async createComputePipeline(e){let t={layout:this.#t(e.layouts),compute:{module:x(e.module),entryPoint:e.entryPoint,...e.constants!==void 0?{constants:e.constants}:{}}},n=this.native;return k(typeof n.createComputePipelineAsync=="function"?await n.createComputePipelineAsync(t):n.createComputePipeline(t))}#e(e){let t=x(e.module),n=e.constants===void 0?{}:{constants:e.constants},{vertex:i,fragment:a,primitive:s,depthStencil:o}=e;return{layout:this.#t(e.layouts),vertex:{module:t,entryPoint:i.entryPoint,buffers:i.buffers,...n},...a!==void 0?{fragment:{module:a.module===void 0?t:x(a.module),entryPoint:a.entryPoint,targets:a.targets,...n}}:{},primitive:{topology:s.topology,cullMode:s.cullMode,frontFace:s.frontFace},...o!==void 0?{depthStencil:Gt(o)}:{},...It(e.multisample)}}async createRenderPipeline(e){return k(await this.native.createRenderPipelineAsync(this.#e(e)))}createRenderPipelineSync(e){let t=this.native.createRenderPipeline;if(t===void 0)throw new TypeError("This WebGPU device has no synchronous createRenderPipeline.");return k(t.call(this.native,this.#e(e)))}createCommandEncoder(){return new O(this.native.createCommandEncoder())}submit(e){this.native.queue.submit(e.map(n=>n.native.finish()));let t=this.native.queue;return typeof t.onSubmittedWorkDone=="function"?t.onSubmittedWorkDone.call(this.native.queue):Promise.resolve()}pushValidationScope(){this.native.pushErrorScope("validation")}async popValidationScope(){let e=await this.native.popErrorScope();return e===null?null:e.message}fromNative(e,t){if($n[e](t))return e==="encoder"&&!(t instanceof O)?new O(t):k(t)}toNative(e){return e instanceof O?e.native:e}destroy(){this.native.destroy?.()}};function tn(r){return new Ee(r)}var nn="load(): the CPU tier runs a module's CPU program, which this manifest does not carry; a manifest read from JSON or made by packModule() has none. Load the default export of the module's host import (change 0120, O2 (a)).";var rn=r=>({isTexture:e=>e instanceof R||e instanceof ee,isCanvas:e=>r.fromNative("canvas",e)!==void 0,formatOf:e=>e.format??e.texture?.format}),oe=class{constructor(e,t,n,i,a){this.rhiPass=e;this.raw=t;this.limit=n;this.size=i;this.passState={...a,blend:[0,0,0,0],blendDeclared:!1,stencilReference:0}}passState;draw(e,t,n){e.draw(this,t,n)}setViewport(e,t,n,i,a,s){let o=ot(e,t,n,i,a,s,this.limit);this.rhiPass.setViewport(...o.rect,o.minDepth,o.maxDepth)}setScissorRect(e,t,n,i){this.rhiPass.setScissorRect(...lt(e,t,n,i,this.size))}setBlendConstant(e){let t=ct(e);this.rhiPass.setBlendConstant(t),this.passState.blend=t,this.passState.blendDeclared=!1}setStencilReference(e){let t=zt(e);this.rhiPass.setStencilReference(t),this.passState.stencilReference=t}};var le=class{constructor(e){this.rt=e;this.#t=e.rhi.createCommandEncoder(),this.#e=e.recordingOf(this.encoder),this.#e.scope=t=>this.scoped(t),W.set(this.encoder,{owner:e,scope:this.#e.scope})}#t;#e;#n=[];#i=!1;#r=!1;get encoder(){return this.rt.rhi.toNative(this.#t)}dispatch(e,t,n){this.scoped(()=>e.dispatch(this.#t,t,n))}scoped(e,t=!0){if(this.#i&&t)return e();let n=this.rt.rhi,i=this.#i;n.pushValidationScope(),this.#i=!0;try{return e()}finally{this.#i=i;let a=n.popValidationScope();a.catch(()=>{}),this.#n.push(a)}}pass(e,t){this.scoped(()=>{let n=this.rt.rhi;Rt(e,p=>p instanceof R,p=>p instanceof R&&p.rhi===n);let i=Tt(e,rn(n)),a,s=i.color.map(p=>{let m=an(n,p.target);return a??=m.size,{view:m.view,loadOp:p.load,storeOp:p.store,clearValue:p.clear}}),o=i.depth,f=o===void 0?void 0:an(n,o.target);a??=f?.size;let c=this.#t.beginRenderPass({colorAttachments:s,...o!==void 0&&f!==void 0?{depthStencilAttachment:Ft(f.view,o)}:{}}),l=this.rt.limits.maxTextureDimension2D??8192,d=new oe(c,n.toNative(c),l,a,{depthFormat:o?.format,depthReadOnly:o?.depth.readOnly??!1,stencilReadOnly:o?.stencil?.readOnly??!1});De.add(d.raw);try{this.rt.recording(this.#e,()=>t(d))}finally{De.delete(d.raw),c.end()}})}generateMipmaps(e){let t=this.rt.rhi,n=Et("generateMipmaps()",e,t,a=>a instanceof R),i=U("mipmaps","generateMipmaps()");this.scoped(()=>i.record(t,this.#t,n.handle))}async submit(){if(this.#r)throw new TypeError("This frame was submitted already; make a new one with device.frame().");this.#r=!0;let e=this.rt.recording(this.#e,()=>this.rt.takeConsole(this.#t)),t=this.scoped(()=>this.rt.rhi.submit([this.#t]),!1);W.delete(this.encoder),te.add(this.encoder),this.#e.scope=void 0;let n,i=new Promise(a=>n=a);this.rt.pool.release(e===void 0?t:Promise.allSettled([t,i]),this.#e.taken);try{let a=(await Promise.all(this.#n)).find(o=>o!==null);if(a!==void 0)throw this.rt.rhi.backend==="cpu"&&await t,new Error(`The frame did not validate: ${a}`);let s=e===void 0?[]:await e();return await t,{console:s}}finally{n()}}};function an(r,e){if(e instanceof R)return be(e.format),{view:e.rhiView(),size:{width:e.width,height:e.height}};if(e instanceof ee){let i=e.baseMipLevel,a=e.texture;return be(a.format),{view:a.rhiView({baseMipLevel:i,mipLevelCount:1}),size:{width:Se(a.width,i),height:Se(a.height,i)}}}let t=r.fromNative("canvas",e);if(t!==void 0){let i=r.currentTexture(t);return{view:r.createView(i),size:{width:i.width,height:i.height}}}let n=r.fromNative("texture",e);return n!==void 0?{view:r.createView(n)}:{view:r.fromNative("view",e)}}var ce=class{constructor(e){this.device=e}#t=new _t(67108864,e=>this.device.destroyBuffer(e));#e=[];#n=new Set;#i=new Set;#r=new WeakMap;#a=!1;take(e,t){let n=Math.max(16,Math.ceil(e/16)*16),i=`${[...t].sort().join("|")}:${n}`,a=this.#t.takeNewest(i)??this.device.createBuffer({size:n,usage:t});if(this.#e.push([i,a,n]),!this.#r.has(this.#e)){let s=new WeakRef(this.#e);this.#r.set(this.#e,s),this.#i.add(s)}return a}within(e,t){let n=this.#e;this.#e=e;try{return t()}finally{this.#e=n}}release(e,t=this.#e){let n=this.#r.get(t);n!==void 0&&this.#i.delete(n),this.#r.delete(t);for(let s of this.#i)s.deref()===void 0&&this.#i.delete(s);let i=t.splice(0).reverse();this.#n.add(i);let a=()=>{if(this.#n.delete(i))for(let[s,o,f]of i)this.#a?this.device.destroyBuffer(o):this.#t.put(s,o,f)};e.then(a,a)}destroy(){for(let t of this.#t.drain())this.device.destroyBuffer(t);let e=[...this.#i].map(t=>t.deref()).filter(t=>t!==void 0);for(let t of[...e,...this.#n])for(let[,n]of t)this.device.destroyBuffer(n);for(let t of e)t.splice(0),this.#r.delete(t);this.#i.clear(),this.#n.clear(),this.#a=!0}};function on(r,e,t,n){return r==="host"?"Request the limit in requestDevice({ requiredLimits }) for the device the runtime was given.":e[t]===n?"This adapter supports no more.":"Pass the program in createDevice({ programs }), or raise the limit with createDevice({ limits })."}function ln(r,e){for(let i of r.features)if(!e.caps.hasFeature(i))throw new TypeError(`The program needs the "${i}" feature, which this device lacks; request it, or pass the program in createDevice({ programs }).`);if(e.backend!=="webgpu")return r;let t=(r.optionalFeatures??[]).some(i=>!e.caps.hasFeature(i)),n=r.atomicFallback;if(!t||n===void 0)return r;if("none"in n)throw new TypeError(`The program has no form for this device: ${n.none}`);return{...r,wgsl:n.wgsl,bindings:n.bindings,entries:n.entries}}var Wn=1<<20,H=class{constructor(e,t,n,i={},a=!1,s=R){this.rhi=e;this.textureType=s;this.pool=new ce(e),this.info=X(e.backend==="cpu"?"cpu":"webgpu",e.native),this.limits=e.caps.limits,this.#t=typeof t.console=="function"?t.console:void 0,this.#e=t.consoleBytes??Wn,this.#c=n,this.#s=n||a?"device":"host",this.#f=t.emit,this.#d=i}info;limits;pool;#t;#e;#n=[];#i=new WeakMap;#r=new Map;#a;#l=new Ie;#c;#s;#f;#d;limitRemedy(e,t){return on(this.#s,this.#d,e,t)}get tier(){return this.rhi.backend==="cpu"?"cpu":"webgpu"}get device(){return this.rhi.native??this.rhi}load(e,t={}){if(Pt(e),this.rhi.backend==="cpu"){if(Xe(e)===void 0)throw new TypeError(nn);return new Re(this,e,!1)}e=ln(e,this.rhi);let n=t.console??e.console!==void 0;if(n&&e.console===void 0&&e.variants?.console===void 0){if(this.#f===void 0||e.ir===void 0)throw new TypeError(this.#f===void 0?"load({ console: true }): this manifest carries no recorded variant; build it with packModule(m, { console: true }) or in vite dev, or pass the load-time emitter, createDevice({ emit: repack }), with a manifest that carries its IR.":"load({ console: true }): this manifest carries no recorded variant and no IR to emit one from; build it with packModule(m, { ir: true }) or typeshade({ ir: true }).");e=this.#f(e,{console:!0})}return new Re(this,e,n)}texture(e){return new this.textureType(this.rhi,e,this.#l.track)}sampler(e){return new Dt(this.rhi,e)}frame(){return new le(this)}bindGroup(e,t,n){let i=this.#r.get(e);i===void 0&&this.#r.set(e,i=new Map);let a=i.get(t);return a===void 0&&(i.size>4096&&i.clear(),i.set(t,a=this.rhi.createBindGroup(e,n))),a}guardView(){if(this.#a===void 0){let e=Ye(this.rhi);this.#a={texture:e,view:this.rhi.createView(e)}}return this.#a.view}consoleBuffer(e,t){let n=this.#e,i=this.pool.take(n,["storage","copy-src","copy-dst"]);return this.rhi.writeBuffer(i,0,new Uint32Array(2)),this.#n.push({buffer:i,log:e,entry:t,size:n}),i}recording(e,t){let n=this.#n;this.#n=e.pending;try{return this.pool.within(e.taken,t)}finally{e.pending=this.#n,this.#n=n}}recordingOf(e){let t=this.#i.get(e);return t===void 0&&this.#i.set(e,t={taken:[],pending:[]}),t}recordingInto(e,t,n){let{via:i,record:a}=Ot(this.rhi,e,n,t),s=()=>At(this.#n,a),o=W.get(i);if(o!==void 0&&o.owner!==this)return o.scope(s);if(!("beginComputePass"in i))return s();let f=this.recordingOf(i);return this.recording(f,()=>f.scope===void 0?s():f.scope(s))}takeConsole(e){let t=this.#n;if(this.#n=[],t.length===0)return;let n=t.map(i=>{let a=this.pool.take(i.size,["map-read","copy-dst"]);return e.copyBufferToBuffer(i.buffer,0,a,0,i.size),{...i,staging:a}});return $e(this.rhi,this.#t,n)}async submit(...e){if(e.length===0)throw new TypeError("submit() takes the GPUCommandEncoders to submit.");let t=e.map(l=>{let d=typeof l=="object"&&l!==null?this.rhi.fromNative("encoder",l):void 0;if(d===void 0)throw new TypeError("submit() takes the GPUCommandEncoders to submit.");return d}),n=e.map(l=>this.recordingOf(l));for(let l of e)te.add(l);let i=n[n.length-1];i.pending.unshift(...[this.#n,...n.slice(0,-1).map(l=>l.pending)].flatMap(l=>l.splice(0)));let a=this.recording(i,()=>this.takeConsole(t[t.length-1])),s=this.rhi.submit(t),o=a?.(),f=o===void 0?s:Promise.allSettled([s,o]);for(let l of n)this.pool.release(f,l.taken);this.pool.release(f);let c=o===void 0?[]:await o;return await s,{console:c}}destroy(){this.pool.destroy();for(let e of this.#l.live())e.destroy();this.#a!==void 0&&this.rhi.destroyTexture(this.#a.texture),this.#a=void 0,this.#r.clear(),this.#c&&this.rhi.destroy()}};function cn(r){let{programs:e,console:t,consoleBytes:n,emit:i}=r;if(e!==void 0&&(!Array.isArray(e)||e.some(a=>typeof a!="object"||a===null)))throw new TypeError("createDevice({ programs }): programs takes a list of manifests.");if(t!==void 0&&t!=="print"&&typeof t!="function")throw new TypeError("createDevice({ console }): console takes 'print' or a sink function.");if(n!==void 0&&(!Number.isSafeInteger(n)||n<1))throw new TypeError("createDevice({ consoleBytes }): consoleBytes takes a whole number of bytes, 1 or more.");if(i!==void 0&&typeof i!="function")throw new TypeError("createDevice({ emit }): emit takes the load-time emitter, repack.");return{programs:e,console:t,consoleBytes:n,emit:i}}function fn(r){return xt(r.programs??[],r.emit!==void 0)}var Ae=(r,e,t=!1)=>({make:()=>new H(tn(r),e,!1,at(r),t)});async function dn(r){let[{cpuDevice:e},{CpuMemoryTexture:t},{kernelOnlyTexture:n}]=await Promise.all([import("./chunk-6CZFEUPK.js"),import("./chunk-6ZZA3BOJ.js"),import("./chunk-VN5RK4TW.js")]);return{make:()=>new H(e(),r,!0,{},!1,t),memoryTexture:n}}async function fe(r,e){for(let a of["console","consoleBytes","emit"])if(e[a]!==void 0)throw new TypeError(`createDevice({ ${a} }): recording console calls is not supported yet on the WebGL2 tier of a Device (Rule 11.9); omit ${a}, or prefer a tier that records.`);let[{GlRuntimeImpl:t},{kernelOnlyTexture:n},{hostGl:i}]=await Promise.all([import("./chunk-6NPXK6PE.js"),import("./chunk-VN5RK4TW.js"),import("./chunk-SU4U4IZ5.js")]);return{make:()=>new t(r),memoryTexture:n,hostContext:i}}var Vn=["maxStorageBufferBindingSize","maxUniformBufferBindingSize"];function un(r,e){let t=(e.programs??[]).flatMap(i=>i.features),n=fn(e);for(let i of Vn){let a=r.limits[i];a!==void 0&&(n.maxBufferSize=Math.max(n.maxBufferSize??0,a))}return{...r,features:Object.freeze([...new Set([...r.features,...t])]),optional:Object.freeze([...new Set((e.programs??[]).flatMap(i=>i.optionalFeatures??[]))]),derived:Object.freeze(n)}}function mn(r){if(r.limits!==void 0){if(typeof r.limits!="object"||r.limits===null||Array.isArray(r.limits))throw new TypeError("createDevice({ limits }): limits takes an object of limit values.");He(r.limits,"createDevice({ limits })")}if(r.features!==void 0&&(!Array.isArray(r.features)||r.features.some(e=>typeof e!="string")))throw new TypeError("createDevice({ features }): features takes a list of feature names.");return{limits:Object.freeze({...r.limits}),features:Object.freeze([...new Set(r.features??[])])}}function pn(r,e){let t=Q(r).limits,n=Object.keys(t).length>0;for(let[i,a]of n?Object.entries(e.limits):[]){let s=t[i];if(s===void 0)throw new TypeError(`createDevice({ limits }): "${i}" is not a limit this device reports.`);if(Ve(i)?a<s:a>s)throw new TypeError(`The device has ${i} ${s}; createDevice({ limits }) asks for ${a}. Enable the limit when requesting this device, or omit device.`)}for(let i of e.features)if(r.features?.has(i)!==!0)throw new TypeError(`createDevice({ features }): the supplied device has not enabled "${i}". Enable it when requesting this device, or omit device.`)}var Hn=250,hn=6e4;function vn(r){if(typeof r!="object"||r===null)throw new TypeError("createDevice(): takes an options object.");St(r);let e=["prefer","device"].filter(o=>r[o]!==void 0);if(e.length>1)throw new TypeError(`createDevice(): ${e.map(o=>`"${o}"`).join(" and ")} are exclusive; pass one of prefer and device.`);let t=cn(r),n=mn(r),i=r.poolBytes??67108864;if(!Number.isSafeInteger(i)||i<0)throw new TypeError("createDevice(): poolBytes takes a whole number of bytes, 0 or more.");let a=r.timeBudgetMs??Hn;if(typeof a!="number"||!Number.isFinite(a)||a<1||a>hn)throw new RangeError(`createDevice(): timeBudgetMs takes a finite number of milliseconds from 1 to ${hn}.`);let s=r.fp64Flavor===void 0?"auto":dt("createDevice({ fp64Flavor })",r.fp64Flavor);if(r.subgroups!==void 0&&r.subgroups!=="auto"&&r.subgroups!=="off")throw new TypeError(`createDevice({ subgroups }): ${JSON.stringify(r.subgroups)} is not a setting; the choices are 'auto' and 'off'.`);return{frames:t,request:n,poolBytes:i,timeBudgetMs:a,fp64Flavor:s}}function _n(r,e){return e!==null?e.lost:r===null?new Promise(()=>{}):r.lost.then(t=>{let n=t??{};return Object.freeze({reason:typeof n.reason=="string"?n.reason:"unknown",message:typeof n.message=="string"?n.message:"the WebGPU device was lost"})})}var yn=Object.freeze($(["webgl2","cpu"]));async function gn(r,e,t){if(Object.keys(e.limits).length>0)throw new TypeError("createDevice({ limits }): a WebGL2 context has no limits to request; omit limits, or pass a GPUDevice.");if(e.features.length>0)throw new TypeError("createDevice({ features }): a WebGL2 context has no features to request; omit features, or pass a GPUDevice.");if(r.isContextLost?.()===!0)throw new TypeError("createDevice({ device }): the WebGL2 context is lost; pass a context that is live.");return fe(r,t)}function xn(r,e){if(typeof e!="object"||e===null)throw new TypeError(`${r}: takes an options object, { size: [width, height], format }.`);let t=Object.getPrototypeOf(e);if(t!==Object.prototype&&t!==null)return!1;let{size:n,format:i,storage:a,dimension:s,sampleCount:o}=e;if(!Array.isArray(n)||n.length!==2&&n.length!==3||!n.every(f=>Number.isSafeInteger(f)&&f>=1))throw new TypeError(`${r}: size takes [width, height] or [width, height, layers], whole numbers of 1 or more.`);if(typeof i!="string"||i==="")throw new TypeError(`${r}: format takes a WebGPU texture format, such as "rgba8unorm".`);if(a!==void 0&&typeof a!="boolean")throw new TypeError(`${r}: storage takes true or false.`);if(s!==void 0&&s!=="2d"&&s!=="3d")throw new TypeError(`${r}: dimension takes "2d" or "3d".`);if(o!==void 0&&o!==1&&o!==4)throw new TypeError(`${r}: sampleCount takes 1 or 4.`);return!0}var Kn=(r,e)=>r.caps.compressionNames?.ofFamily(e)??[xe[e]];function Oe(r){return Object.freeze(Je.filter(e=>Kn(r,e).every(t=>r.caps.hasFeature(t))))}function Le(r,e){return(r.caps.compressionNames?.ofFormat(e.name)??[xe[e.family]]).every(n=>r.caps.hasFeature(n))}function bn(r){let{rhi:e}=r;return{rhi:e,families:Oe(e)}}var Yn=r=>r.length<2?r.join(""):`${r.slice(0,-1).join(", ")} and ${r.at(-1)}`;function Xn(r){let e=Oe(r),t=e.includes("bc")?[]:et.filter(i=>i.family==="bc"&&Le(r,i)).map(i=>i.name),n=[...e,...t.length===0?[]:[`part of bc (${t.join(", ")})`]];return n.length===0?"It holds no compressed format.":`It holds ${Yn(n)}.`}function wn(r,e){let{format:t,size:n,storage:i,sampleCount:a,dimension:s}=r,o=I(t);if(o===void 0)return;let f=e();if(!Le(f,o))throw new TypeError(`texture(): ${t} is not supported yet on this device (Rule 11.11). ${Xn(f)}`);let{blockWidth:c,blockHeight:l}=o,d=`${tt(t)} ${t}`;if(n[0]%c!==0||n[1]%l!==0)throw new TypeError(`texture(): ${d} texture takes a size in multiples of ${c} \xD7 ${l}. Got ${n[0]} \xD7 ${n[1]}.`);let p=i===!0?"storage":(a??1)>1?"sampleCount":s==="3d"?"dimension":void 0;if(p!==void 0)throw new TypeError(`texture(): ${d} texture is sampled only. It takes no ${p}.`)}function kn(r){let e=r;return typeof e.getParameter=="function"&&typeof e.createTransformFeedback=="function"}var Qn={live:0,liveBytes:0,pooledBytes:0,allocations:0,reuses:0,uploadBytes:0,readBytes:0},Zn=0,L=class{info;tier;fp64Flavor;timeBudgetMs;skipped;limits;lost;label;owner;#t;#e;#n;#i;#r;#a=new Map;#l=new Map;#c;#s;#f;constructor(e,t,n,i,a,s,o,f,c,l=null,d=null){this.tier=e,this.#e=d===null?null:c.hostContext(d);let p=i??d??(e==="webgl2"?J():null);this.info=X(e,p,l),this.fp64Flavor=o==="auto"?Ke(e,p,this.info):o,this.timeBudgetMs=f,this.skipped=Object.freeze(n.map(m=>Object.freeze({...m}))),this.#t=i,this.#n=a,this.#i=s,this.label=`Device #${++Zn}`,this.#s=new ae(this,c,this.#e?.refuse),this.limits=i===null?Object.freeze({}):Q(i).limits,this.lost=_n(i,this.#e),this.owner=Object.freeze({label:this.label,tiers:()=>t,gl:()=>this.#e===null?void 0:this.#e.isLost()?null:this.#e.gl,device:()=>Promise.resolve(i),fp64Flavor:()=>this.fp64Flavor,subgroupFolds:()=>this.info.subgroups!==null,dispatched:(m,h)=>{this.#l.set(m,h)},assertCall:()=>this.#o("call()"),scratchBuffer:(m,h,u)=>this.#d("call()").scratchBuffer(m,h,u),releaseScratch:m=>this.#r?.releaseScratch(m)??!1,result:m=>this.#d("call()").result(m)}),i!==null&&vt.set(this.owner,i)}#d(e){return this.#r??=new(U("buffers",e)).Store(this.owner,this.#t,this.#i)}get statistics(){return Object.freeze({...this.#r?.counts()??Qn,variants:Object.freeze(Object.fromEntries(this.#l))})}array(...e){return this.arrayAs(`${this.label}.array()`,e)}arrayAs(e,t){return this.#o("array()"),U("arrays",e)(this.#d(e),e,t)}get textureCompression(){return this.#c===void 0||this.#f!==void 0?this.#u().families:Object.freeze([])}#u(){return this.#f??=bn(this.#s.runtime)}texture(e){this.#o("texture()");let t=`${this.label}.texture()`,n=xn(t,e);n&&wn(e,()=>this.#u().rhi);let i=n?this.#s.memoryTexture(t,e):void 0;if(i!==void 0)return ke.set(i,this.owner),i;let a=this.#s.texture(e);return ke.set(a,this.owner),a}sampler(e){return this.#o("sampler()"),this.#s.sampler(e)}load(e,t){return this.#o("load()"),this.#s.load(e,t)}frame(){return this.#o("frame()"),this.#s.frame()}submit(...e){return this.#s.submit(...e)}get native(){return this.#t??this.#e?.gl??(this.tier==="webgl2"?J():null)}release(e){this.#o("release()");let t=ft(e);if(t===void 0)throw new TypeError(`${this.label}.release(): takes a Buffer this device made with array().`);this.#d("release()").release(t)}get chunkRates(){return Object.freeze(Object.fromEntries(this.#a))}chunkSize(e,t,n=1){this.#o("chunkSize()"),ze(`${this.label}.chunkSize()`,"key",e);for(let[i,a]of[["max",t],["min",n]])if(!Number.isSafeInteger(a)||a<1)throw new RangeError(`${this.label}.chunkSize(): ${i} takes a whole number of 1 or more.`);return this.tier==="cpu"?t:gt(this.#a.get(e),this.timeBudgetMs,t,n)}fuse(e,t){let n;try{this.#o("fuse()"),n=jt(`${this.label}.fuse()`,t)}catch(a){return Promise.reject(a)}let i;try{i=U("fuse",`${this.label}.fuse()`)}catch(a){return Promise.reject(a)}return n===void 0?i.run(e,this.owner):i.chunked(e,n,this.owner,this.#a,()=>this.#m())}async#m(){let e=this.#t?.queue;return typeof e?.onSubmittedWorkDone=="function"&&await e.onSubmittedWorkDone(),performance.now()}async wait(){this.#o("wait()"),await Z.idle(),await this.#m()}use(){this.#o("use()");let e=Ct(this),t=()=>Ut(e),n={dispose:t},i=Symbol.dispose;return typeof i=="symbol"&&Object.defineProperty(n,i,{value:t}),n}dispose(){return this.#c!==void 0?this.#c:(this.#c=(async()=>{if(this.#e?.stop(),this.#s.close(),await Z.idle(),await this.#s.release(),await Nt(this.owner),this.#r?.dispose(),this.#n&&this.#t!==null){let e=this.#t;Z.whenIdle(()=>e.destroy?.())}})(),this.#c)}#o(e){if(this.#c!==void 0)throw new TypeError(`${this.label}.${e}: this Device was disposed. Make a new one with createDevice().`)}};yt.of=()=>{let r=Mt();return r instanceof L?r.owner:void 0};async function de(r={}){let{frames:e,request:t,poolBytes:n,timeBudgetMs:i,fp64Flavor:a}=vn(r),s=(l,d,p,m=null)=>new L(l===null?"webgl2":"webgpu",l===null?yn:ut,[],l,!1,n,a,i,d,p,m),o=l=>r.subgroups==="off"?Promise.resolve(null):rt(l);if(r.device!==void 0){if(typeof r.device!="object"||r.device===null)throw new TypeError("createDevice({ device }): device takes a GPUDevice.");return kn(r.device)?s(null,await gn(r.device,t,e),null,r.device):(pn(r.device,t),s(r.device,Ae(r.device,e),await o(r.device)))}let f=r.prefer??we;if(!Array.isArray(f)||f.length===0)throw new TypeError("createDevice(): prefer takes a non-empty list of tiers.");for(let l of f)if(!we.includes(l))throw new TypeError(`createDevice(): "${String(l)}" is not a tier; the tiers are ${pt()}.`);if(new Set(f).size!==f.length)throw new TypeError("createDevice(): prefer names a tier twice.");let c=mt(f);for(let[l,d]of $(f).entries()){let p=$(f).slice(l);if(d==="webgpu"){let m;try{m=await st(un(t,e),"createDevice")}catch(h){c.push({tier:d,reason:h instanceof Error?h.message:String(h)});continue}if(m!==null)return new L(d,p,c,m,!0,n,a,i,Ae(m,e,!0),await o(m));c.push({tier:d,reason:"there is no WebGPU device"})}else if(d==="webgl2"){let m=J();if(m!==null)return new L(d,p,c,null,!1,n,a,i,await fe(m,e));c.push({tier:d,reason:"there is no WebGL2 context"})}else return new L(d,p,c,null,!1,n,a,i,await dn(e))}throw new Error(`createDevice(): no tier of prefer opened (${c.map(l=>`${l.tier}: ${l.reason}`).join("; ")}).`)}var Be={schema:5,compiler:"0.1.0",wgsl:`struct FontUniforms {
  pixelRatio: f32,
}

struct NumberFormat {
  value: f32,
  negative: bool,
  scientific: bool,
  decimals: i32,
  digits: i32,
  exponent: i32,
  length: i32,
}

struct DataUniforms {
  resolution: vec2<f32>,
  lower: vec2<f32>,
  span: vec2<f32>,
  logarithmic: vec2<f32>,
  grid: f32,
  labelStyle: vec4<f32>,
  layer: f32,
  background: vec4<f32>,
  legend: vec4<f32>,
  focus: f32,
}

struct SeriesUniforms {
  color: vec4<f32>,
  kind: f32,
  width: f32,
  dash: f32,
  marker: f32,
  count: u32,
  ordered: u32,
  period: f32,
  offset: f32,
  automatic: u32,
  xParameter: u32,
  parameterRange: f32,
  dataBounds: vec4<f32>,
  baseline: f32,
  capSize: f32,
  where_: u32,
}

struct TextUniforms {
  color: vec4<f32>,
  box: vec4<f32>,
  anchor: vec4<f32>,
  offset: vec2<f32>,
  target_: vec2<f32>,
  arrow: vec4<f32>,
}

struct Surface {
  @builtin(position) position: vec4<f32>,
  @location(0) uv: vec2<f32>,
}

struct Letter {
  @builtin(position) position: vec4<f32>,
  @location(0) local: vec2<f32>,
  @location(1) @interpolate(flat) code: u32,
  @location(2) size: f32,
}

struct DataHit {
  distance: f32,
  index: u32,
}

struct DataPickUniforms {
  pixel: vec2<f32>,
  radius: f32,
  series: u32,
}

struct FieldUniforms {
  bounds: vec4<f32>,
  range: vec2<f32>,
  shape: vec2<u32>,
  palette: u32,
  origin: u32,
  mode: u32,
  interpolation: u32,
  alpha: f32,
  levels: u32,
  lineWidth: f32,
}

struct FieldSample {
  value: f32,
  valid: bool,
  index: u32,
  gradient: vec2<f32>,
}

struct _spec3_result {
  distance: f32,
}

struct _spec8_result {
  value: f32,
  valid: bool,
  gradient: vec2<f32>,
}

@group(0) @binding(0) var<uniform> u: DataUniforms;
@group(0) @binding(1) var<uniform> s: SeriesUniforms;
@group(0) @binding(2) var<storage, read> points: array<f32>;
@group(0) @binding(3) var<uniform> text: TextUniforms;
@group(0) @binding(4) var<uniform> query: DataPickUniforms;
@group(0) @binding(5) var<uniform> field: FieldUniforms;
@group(0) @binding(6) var glyphAtlas: texture_2d<f32>;
@group(0) @binding(7) var<uniform> font: FontUniforms;

fn _smoothstep_f32(lo: f32, hi: f32, x: f32) -> f32 {
  return select(smoothstep(lo, hi, x), f32((x > lo)), (lo == hi));
}

fn colorMap(value: f32, palette: u32) -> vec3<f32> {
  let t = clamp(value, 0.0, 1.0);
  if ((palette == 3u)) {
    return vec3<f32>(t);
  }
  if ((palette == 2u)) {
    let _cse0 = vec3<f32>(0.87);
    return select(mix(_cse0, vec3<f32>(0.71, 0.02, 0.15), ((t * 2.0) - 1.0)), mix(vec3<f32>(0.23, 0.3, 0.75), _cse0, (t * 2.0)), (t < 0.5));
  }
  var a: vec3<f32> = vec3<f32>(0.267, 0.005, 0.329);
  var b: vec3<f32> = vec3<f32>(0.23, 0.322, 0.546);
  var c: vec3<f32> = vec3<f32>(0.128, 0.567, 0.551);
  var d: vec3<f32> = vec3<f32>(0.369, 0.789, 0.383);
  var e: vec3<f32> = vec3<f32>(0.993, 0.906, 0.144);
  if ((palette == 1u)) {
    a = vec3<f32>(0.05, 0.03, 0.528);
    b = vec3<f32>(0.495, 0.012, 0.658);
    c = vec3<f32>(0.798, 0.28, 0.47);
    d = vec3<f32>(0.973, 0.586, 0.252);
    e = vec3<f32>(0.94, 0.975, 0.131);
  }
  if ((t < 0.25)) {
    return mix(a, b, (t * 4.0));
  }
  if ((t < 0.5)) {
    return mix(b, c, ((t * 4.0) - 1.0));
  }
  if ((t < 0.75)) {
    return mix(c, d, ((t * 4.0) - 2.0));
  }
  return mix(d, e, ((t * 4.0) - 3.0));
}

fn tickMark(pixel: vec2<f32>, center: vec2<f32>, tangent: vec2<f32>, halfLength: f32, width: f32) -> f32 {
  if (((width <= 0.0) || (halfLength <= 0.0))) {
    return 0.0;
  }
  let delta = (pixel - center);
  let normal = vec2<f32>((-tangent.y), tangent.x);
  let q = (abs(vec2<f32>(dot(delta, tangent), dot(delta, normal))) - vec2<f32>((width * 0.5), halfLength));
  let distance_ = (length(max(q, vec2<f32>(0.0))) + min(max(q.x, q.y), 0.0));
  let aa = ((1.0 / max(font.pixelRatio, 0.0001)) * 0.5);
  return (1.0 - _smoothstep_f32((-aa), aa, distance_));
}

fn glyphLayers(p: vec2<f32>, code: i32, fontSize: f32, halo: f32) -> vec2<f32> {
  var _i0ret: i32;
  let _cse0 = (code >= 32);
  let _cse1 = (code - 32);
  if ((_cse0 && (code < 256))) {
    _i0ret = _cse1;
  } else {
    if (((code >= 880) && (code < 1024))) {
      _i0ret = ((224 + code) - 880);
    } else {
      if (((code >= 12592) && (code < 12688))) {
        _i0ret = ((368 + code) - 12592);
      } else {
        _i0ret = select(select(12404, ((11636 + code) - 8192), ((code >= 8192) && (code < 8960))), ((464 + code) - 44032), ((code >= 44032) && (code <= 55203)));
      }
    }
  }
  let index = _i0ret;
  let _cse2 = (fontSize * font.pixelRatio);
  var referenceSize: f32 = 24.0;
  var cell: vec2<f32> = vec2<f32>(30.0, 36.0);
  var origin: vec2<i32> = vec2<i32>(((index % 132) * 30), ((index / 132) * 36));
  if ((_cse0 && (code < 128))) {
    if ((_cse2 <= 14.0)) {
      referenceSize = 12.0;
      cell = vec2<f32>(15.0, 18.0);
      origin = vec2<i32>((_cse1 * 15), 3384);
    } else if ((_cse2 > 28.0)) {
      referenceSize = 48.0;
      cell = vec2<f32>(60.0, 72.0);
      origin = vec2<i32>(((_cse1 % 66) * 60), (3402 + ((_cse1 / 66) * 72)));
    }
  }
  let q = ((p * (referenceSize / fontSize)) - vec2<f32>(0.5));
  if (((((q.x < 0.0) || (q.y < 0.0)) || (q.x >= (cell.x - 1.0))) || (q.y >= (cell.y - 1.0)))) {
    return vec2<f32>(0.0);
  }
  let base = vec2<i32>(floor(q));
  let t = fract(q);
  let _gv0 = (origin + base);
  let a = textureLoad(glyphAtlas, _gv0, 0u).r;
  let b = textureLoad(glyphAtlas, (_gv0 + vec2<i32>(1, 0)), 0u).r;
  let c = textureLoad(glyphAtlas, (_gv0 + vec2<i32>(0, 1)), 0u).r;
  let d = textureLoad(glyphAtlas, (_gv0 + vec2<i32>(1, 1)), 0u).r;
  let distance_ = mix(mix(a, b, t.x), mix(c, d, t.x), t.y);
  let width = max((2.52 / max(_cse2, 1.0)), 0.003921568859368563);
  let fill = _smoothstep_f32((0.75 - width), (0.75 + width), distance_);
  let outerEdge = (0.75 - ((min(halo, (fontSize * 0.1)) * 3.0) / fontSize));
  return vec2<f32>(fill, _smoothstep_f32((outerEdge - width), (outerEdge + width), distance_));
}

fn numberFormat(input: f32, spacing: f32) -> NumberFormat {
  let _cse1 = abs(spacing);
  let value = select(input, 0.0, (abs(input) < (_cse1 * 0.0001)));
  var magnitude: f32 = abs(value);
  var exponent: i32 = i32(floor((log2(max(magnitude, 1e-30)) / 3.321928094887362)));
  let scientific = ((magnitude > 0.0) && ((exponent >= 5) || (exponent < -3)));
  let _cse0 = log2(max(_cse1, 1e-30));
  var decimals: i32 = i32(clamp(ceil(((-_cse0) / 3.321928094887362)), 0.0, 6.0));
  var digits: i32 = 1;
  if (scientific) {
    let _gv0 = f32(exponent);
    decimals = i32(clamp(ceil((_gv0 - (_cse0 / 3.321928094887362))), 0.0, 6.0));
    let scale = pow(10.0, f32(decimals));
    magnitude = floor((((magnitude / pow(10.0, _gv0)) * scale) + 0.5));
    let _ifc0 = (magnitude >= (10.0 * scale));
    magnitude = select(magnitude, scale, _ifc0);
    exponent = select(exponent, (exponent + 1), _ifc0);
  } else {
    let _gv1 = pow(10.0, f32(decimals));
    magnitude = floor(((magnitude * _gv1) + 0.5));
    digits = (i32(floor((log2(max(floor((magnitude / _gv1)), 1.0)) / 3.321928094887362))) + 1);
  }
  for (var i: i32 = 0; (i < 6); i = (i + 1)) {
    let _ifc1 = ((decimals > 0) && (abs((magnitude - (floor((magnitude / 10.0)) * 10.0))) < 0.01));
    magnitude = select(magnitude, (magnitude / 10.0), _ifc1);
    decimals = select(decimals, (decimals - 1), _ifc1);
  }
  let negative = (value < 0.0);
  let length_ = select(((digits + select(0, (1 + decimals), (decimals > 0))) + select(0, 1, negative)), ((5 + select(0, (1 + decimals), (decimals > 0))) + select(0, 1, negative)), scientific);
  return NumberFormat(magnitude, negative, scientific, decimals, digits, exponent, length_);
}

fn numberFormat_into(_dst: ptr<function, NumberFormat>, input: f32, spacing: f32) {
  let _cse1 = abs(spacing);
  let value = select(input, 0.0, (abs(input) < (_cse1 * 0.0001)));
  var magnitude: f32 = abs(value);
  var exponent: i32 = i32(floor((log2(max(magnitude, 1e-30)) / 3.321928094887362)));
  let scientific = ((magnitude > 0.0) && ((exponent >= 5) || (exponent < -3)));
  let _cse0 = log2(max(_cse1, 1e-30));
  var decimals: i32 = i32(clamp(ceil(((-_cse0) / 3.321928094887362)), 0.0, 6.0));
  var digits: i32 = 1;
  if (scientific) {
    let _gv0 = f32(exponent);
    decimals = i32(clamp(ceil((_gv0 - (_cse0 / 3.321928094887362))), 0.0, 6.0));
    let scale = pow(10.0, f32(decimals));
    magnitude = floor((((magnitude / pow(10.0, _gv0)) * scale) + 0.5));
    let _ifc0 = (magnitude >= (10.0 * scale));
    magnitude = select(magnitude, scale, _ifc0);
    exponent = select(exponent, (exponent + 1), _ifc0);
  } else {
    let _gv1 = pow(10.0, f32(decimals));
    magnitude = floor(((magnitude * _gv1) + 0.5));
    digits = (i32(floor((log2(max(floor((magnitude / _gv1)), 1.0)) / 3.321928094887362))) + 1);
  }
  for (var i: i32 = 0; (i < 6); i = (i + 1)) {
    let _ifc1 = ((decimals > 0) && (abs((magnitude - (floor((magnitude / 10.0)) * 10.0))) < 0.01));
    magnitude = select(magnitude, (magnitude / 10.0), _ifc1);
    decimals = select(decimals, (decimals - 1), _ifc1);
  }
  let negative = (value < 0.0);
  let length_ = select(((digits + select(0, (1 + decimals), (decimals > 0))) + select(0, 1, negative)), ((5 + select(0, (1 + decimals), (decimals > 0))) + select(0, 1, negative)), scientific);
  (*_dst) = NumberFormat(magnitude, negative, scientific, decimals, digits, exponent, length_);
}

fn tickNumberLayers(p: vec2<f32>, value: f32, spacing: f32, align: f32, fontSize: f32, halo: f32) -> vec2<f32> {
  var n: NumberFormat;
  numberFormat_into(&n, value, spacing);
  let advance = (fontSize * 0.625);
  let offset = (p + vec2<f32>(((f32(n.length) * advance) * align), 0.0));
  let _cse0 = vec2<f32>(0.0);
  if (((offset.y < 0.0) || (offset.y > (fontSize * 1.5)))) {
    return _cse0;
  }
  let column = i32(floor((offset.x / advance)));
  let atlasBearing = (fontSize * 0.125);
  var coverage: vec2<f32> = _cse0;
  for (var neighbor: i32 = -1; (neighbor <= 1); neighbor = (neighbor + 1)) {
    let index = (column + neighbor);
    if (((index >= 0) && (index < n.length))) {
      let local = vec2<f32>(((offset.x - (f32(index) * advance)) + atlasBearing), offset.y);
      var _i1ret: i32;
      var _i1_i: i32 = index;
      if ((n.negative && (_i1_i == 0))) {
        _i1ret = 45;
      } else {
        _i1_i = (_i1_i - select(0, 1, n.negative));
        if (n.scientific) {
          let _gv0 = (n.decimals > 0);
          let _i1_mantissaLength = (1 + select(0, (1 + n.decimals), _gv0));
          if ((_i1_i < _i1_mantissaLength)) {
            if ((_gv0 && (_i1_i == 1))) {
              _i1ret = 46;
            } else {
              let _i1_digit = (_i1_i - select(0, 1, (_i1_i > 1)));
              _i1ret = (48 + (i32(floor((n.value / pow(10.0, f32((n.decimals - _i1_digit)))))) % 10));
            }
          } else {
            let _i1_suffix = (_i1_i - _i1_mantissaLength);
            if ((_i1_suffix == 0)) {
              _i1ret = 101;
            } else {
              if ((_i1_suffix == 1)) {
                _i1ret = select(43, 45, (n.exponent < 0));
              } else {
                _i1ret = select((48 + (abs(n.exponent) % 10)), (48 + (abs(n.exponent) / 10)), (_i1_suffix == 2));
              }
            }
          }
        } else {
          if (((n.decimals > 0) && (_i1_i == n.digits))) {
            _i1ret = 46;
          } else {
            let _i1_digit_1 = (_i1_i - select(0, 1, (_i1_i > n.digits)));
            _i1ret = (48 + (i32(floor((n.value / pow(10.0, f32((((n.digits + n.decimals) - _i1_digit_1) - 1)))))) % 10));
          }
        }
      }
      coverage = max(coverage, glyphLayers(local, _i1ret, fontSize, halo));
    }
  }
  return coverage;
}

fn numberWidth(value: f32, spacing: f32, size: f32) -> f32 {
  return ((f32(numberFormat(value, spacing).length) * size) * 0.625);
}

fn tickLevels(raw: f32) -> vec3<f32> {
  let safe = max(raw, 1e-25);
  let unit = pow(10.0, floor((log2(safe) / 3.321928094887362)));
  let _gv0 = (safe < (unit * 2.0));
  let fine = select(select((unit * 5.0), (unit * 2.0), (safe < (unit * 5.0))), unit, _gv0);
  let coarse = select(select((unit * 10.0), (unit * 5.0), (safe < (unit * 5.0))), (unit * 2.0), _gv0);
  let phase = (log2((safe / fine)) / log2((coarse / fine)));
  return vec3<f32>(fine, coarse, (1.0 - smoothstep(0.0, 1.0, phase)));
}

fn tickOpacity(value: f32, levels: vec3<f32>) -> f32 {
  let multiple = (value / levels.y);
  return select(levels.z, 1.0, (abs((multiple - floor((multiple + 0.5)))) < 0.001));
}

fn numberPlate(p: vec2<f32>, value: f32, spacing: f32, align: f32, size: f32) -> f32 {
  let width = numberWidth(value, spacing, size);
  let center = vec2<f32>((width * (0.5 - align)), (size * 0.76));
  let half = vec2<f32>(((width * 0.5) + 3.5), ((size * 0.55) + 2.0));
  let q = ((abs((p - center)) - half) + vec2<f32>(3.0));
  let distance_ = _flow3_shared(q, q.x, q.y);
  let _cse0 = (1.0 / max(font.pixelRatio, 0.0001));
  return (1.0 - _smoothstep_f32(((-_cse0) * 0.5), (_cse0 * 0.5), distance_));
}

fn coarseTickOpacity(value: f32, levels: vec3<f32>) -> f32 {
  let multiple = (value / levels.x);
  return select((1.0 - levels.z), 1.0, (abs((multiple - floor((multiple + 0.5)))) < 0.001));
}

fn extent() -> vec2<f32> {
  return max((u.resolution - vec2<f32>(100.0, 104.0)), vec2<f32>(1.0));
}

fn pixelPoint(p: vec2<f32>) -> vec2<f32> {
  let q = vec2<f32>(select(p.x, (log2(max(p.x, 1e-30)) / 3.321928094887362), (u.logarithmic.x > 0.0)), select(p.y, (log2(max(p.y, 1e-30)) / 3.321928094887362), (u.logarithmic.y > 0.0)));
  let position = ((q - u.lower) / u.span);
  return (vec2<f32>(76.0, 42.0) + (vec2<f32>(position.x, (1.0 - position.y)) * extent()));
}

fn line(p: vec2<f32>, a: vec2<f32>, b: vec2<f32>, radius: f32) -> f32 {
  let d = (b - a);
  let _cse0 = (p - a);
  let t = clamp((dot(_cse0, d) / max(dot(d, d), 0.00001)), 0.0, 1.0);
  let aa = ((1.0 / max(font.pixelRatio, 0.0001)) * 0.5);
  return (1.0 - _smoothstep_f32(max(0.0, (radius - aa)), (radius + aa), length((_cse0 - (t * d)))));
}

@vertex
fn surfaceVertex(@builtin(vertex_index) i: u32) -> Surface {
  let x = select(-1.0, 3.0, (i == 1u));
  let y = select(-1.0, 3.0, (i == 2u));
  return Surface(vec4<f32>(x, y, 0.0, 1.0), vec2<f32>(((x * 0.5) + 0.5), ((y * 0.5) + 0.5)));
}

@fragment
fn axesFragment(v: Surface) -> @location(0) vec4<f32> {
  let _licm0 = u.lower.x;
  let _licm1 = u.span.x;
  let _licm2 = u.lower.y;
  let _licm3 = u.span.y;
  let _licm4 = (u.layer > 0.5);
  let _licm6 = vec2<f32>(1.0, 0.0);
  let _licm7 = u.labelStyle.x;
  let _licm8 = u.resolution.x;
  let _licm9 = u.labelStyle.z;
  let _licm10 = u.labelStyle.w;
  let _licm13 = vec2<f32>(0.0, 1.0);
  let _licm14 = (u.labelStyle.x * 1.6);
  let _licm15 = (u.labelStyle.x * 2.2);
  let _licm18 = (u.labelStyle.x * 0.75);
  let p = (vec2<f32>(v.uv.x, (1.0 - v.uv.y)) * u.resolution);
  let size = extent();
  let lo = vec2<f32>(76.0, 42.0);
  let hi = (lo + size);
  let inside = ((((p.x >= 76.0) && (p.x <= hi.x)) && (p.y >= 42.0)) && (p.y <= hi.y));
  let value = (u.lower + (vec2<f32>(((p.x - 76.0) / size.x), (1.0 - ((p.y - 42.0) / size.y))) * u.span));
  let _i3a2 = size.x;
  let _i3a3 = u.logarithmic.x;
  let _i3_rough = (((_licm1 * _licm7) * 4.0) / max(_i3a2, 1.0));
  let _gv0 = (_i3a3 > 0.0);
  let _i3_low = select(_licm0, pow(10.0, _licm0), _gv0);
  let _i3_high = select((_licm0 + _licm1), pow(10.0, (_licm0 + _licm1)), _gv0);
  var _sel0: f32;
  if (_gv0) {
    _sel0 = max((_i3_low * (pow(10.0, min(_i3_rough, 20.0)) - 1.0)), 1e-30);
  } else {
    _sel0 = _i3_rough;
  }
  let _i3_step = _sel0;
  let _i3_gap = max((_licm7 * 3.5), (max(numberWidth(_i3_low, _i3_step, _licm7), numberWidth(_i3_high, _i3_step, _licm7)) + (_licm7 * 1.3)));
  var _i3_raw: f32 = ((_licm1 * _i3_gap) / max((_i3a2 * u.labelStyle.y), 1.0));
  _i3_raw = select(_i3_raw, max(_i3_raw, 1.0), (_gv0 && (_licm1 >= 2.0)));
  let _i3ret = tickLevels(_i3_raw);
  let _i4a2 = size.y;
  let _i4a3 = u.logarithmic.y;
  let _i4_gap = (_licm7 * 2.6);
  var _i4_raw: f32 = ((_licm3 * _i4_gap) / max((_i4a2 * u.labelStyle.y), 1.0));
  _i4_raw = select(_i4_raw, max(_i4_raw, 1.0), ((_i4a3 > 0.0) && (_licm3 >= 2.0)));
  let _i4ret = tickLevels(_i4_raw);
  var grid: f32 = 0.0;
  var labels: vec3<f32> = vec3<f32>(0.0);
  let _lc0 = vec2<f32>(hi.x, 42.0);
  let _lc1 = vec2<f32>(76.0, hi.y);
  var coverage: f32 = max(max(line(p, lo, _lc0, 0.5), line(p, lo, _lc1, 0.5)), max(line(p, hi, _lc1, 0.5), line(p, hi, _lc0, 0.5)));
  let _cse0 = (u.logarithmic.x > 0.0);
  let _cse1 = (u.logarithmic.y > 0.0);
  for (var level: i32 = 0; (level < 2); level = (level + 1)) {
    let _gv1 = (level == 0);
    let spacing = select(vec2<f32>(_i3ret.y, _i4ret.y), vec2<f32>(_i3ret.x, _i4ret.x), _gv1);
    let nearest = (floor(((value / spacing) + 0.5)) * spacing);
    let tick = (lo + (vec2<f32>(((nearest.x - _licm0) / _licm1), (1.0 - ((nearest.y - _licm2) / _licm3))) * size));
    var _sel1: vec2<f32>;
    if (_gv1) {
      _sel1 = vec2<f32>(tickOpacity(nearest.x, _i3ret), tickOpacity(nearest.y, _i4ret));
    } else {
      _sel1 = vec2<f32>(coarseTickOpacity(nearest.x, _i3ret), coarseTickOpacity(nearest.y, _i4ret));
    }
    let weights = _sel1;
    grid = max(grid, max((line(p, vec2<f32>(tick.x, 42.0), vec2<f32>(tick.x, hi.y), 0.5) * weights.x), (line(p, vec2<f32>(76.0, tick.y), vec2<f32>(hi.x, tick.y), 0.5) * weights.y)));
    if (_licm4) {
      if (((tick.x >= 75.98999786376953) && (tick.x <= (hi.x + 0.01)))) {
        coverage = max(coverage, (tickMark(p, vec2<f32>(tick.x, (hi.y + 2.5)), _licm6, 2.5, 1.0) * weights.x));
        let n = select(nearest.x, pow(10.0, nearest.x), _cse0);
        let step_ = select(_i3ret.x, max((n * (pow(10.0, _i3ret.x) - 1.0)), 1e-30), _cse0);
        let width = numberWidth(n, step_, _licm7);
        let _lc2 = (width * 0.5);
        let room = min(((tick.x - _lc2) - 4.0), (((_licm8 - tick.x) - _lc2) - 4.0));
        let fit = _smoothstep_f32((width + 6.0), (width + 14.0), ((spacing.x / _licm1) * size.x));
        let opacity = ((weights.x * fit) * smoothstep(0.0, 5.0, room));
        let local = (p - vec2<f32>(tick.x, (hi.y + 6.0)));
        labels = max(labels, (vec3<f32>(tickNumberLayers(local, n, step_, 0.5, _licm7, _licm9), (numberPlate(local, n, step_, 0.5, _licm7) * _licm10)) * opacity));
      }
      if (((tick.y >= 41.9900016784668) && (tick.y <= (hi.y + 0.01)))) {
        coverage = max(coverage, (tickMark(p, vec2<f32>(73.5, tick.y), _licm13, 2.5, 1.0) * weights.y));
        let n_1 = select(nearest.y, pow(10.0, nearest.y), _cse1);
        let step_1 = select(_i4ret.x, max((n_1 * (pow(10.0, _i4ret.x) - 1.0)), 1e-30), _cse1);
        let width_1 = numberWidth(n_1, step_1, _licm7);
        let fit_1 = _smoothstep_f32(_licm14, _licm15, ((spacing.y / _licm3) * size.y));
        let opacity_1 = ((weights.y * fit_1) * smoothstep(0.0, 5.0, (63.0 - width_1)));
        let local_1 = (p - vec2<f32>(67.0, (tick.y - _licm18)));
        labels = max(labels, (vec3<f32>(tickNumberLayers(local_1, n_1, step_1, 1.0, _licm7, _licm9), (numberPlate(local_1, n_1, step_1, 1.0, _licm7) * _licm10)) * opacity_1));
      }
    }
  }
  if ((u.layer < 0.5)) {
    return vec4<f32>(select(u.background.rgb, mix(u.background.rgb, vec3<f32>(0.89, 0.91, 0.93), (grid * u.grid)), inside), u.background.a);
  }
  let alpha = max(max(coverage, labels.y), (labels.z * 0.94));
  let ink = max(coverage, labels.x);
  var color: vec4<f32> = vec4<f32>(mix(u.background.rgb, vec3<f32>(0.2, 0.26, 0.34), (ink / max(alpha, 1e-20))), alpha);
  let _ifc0 = (((((u.legend.z > 0.0) && (p.x >= u.legend.x)) && (p.y >= u.legend.y)) && (p.x <= (u.legend.x + u.legend.z))) && (p.y <= (u.legend.y + u.legend.w)));
  color = select(color, vec4<f32>(1.0, 1.0, 1.0, 0.96), _ifc0);
  let _ifc1 = ((u.focus > 0.0) && (min(min(p.x, p.y), min((_licm8 - p.x), (u.resolution.y - p.y))) < 2.0));
  color = select(color, vec4<f32>(0.09, 0.42, 0.92, 1.0), _ifc1);
  return color;
}

fn sampleAt(index: u32) -> vec4<f32> {
  let i = (index * 8u);
  let _gv0 = points[(i + 3u)];
  let p = vec4<f32>(points[i], points[(i + 1u)], points[(i + 2u)], 0.0);
  let valid = (((((_gv0 > 0.0) && (abs(points[i]) <= 3.4028234e+38)) && (abs(points[(i + 1u)]) <= 3.4028234e+38)) && ((u.logarithmic.x <= 0.0) || (points[i] > 0.0))) && (((u.logarithmic.y <= 0.0) || (points[(i + 1u)] > 0.0)) || (s.kind == 6.0)));
  return vec4<f32>(p.xyz, select(0.0, 1.0, valid));
}

fn segmentDistance(p: vec2<f32>, a: vec2<f32>, b: vec2<f32>) -> f32 {
  let delta = (b - a);
  let t = _flow7_shared(p, a, delta);
  return length(((p - a) - (t * delta)));
}

fn boxDistance(p: vec2<f32>, a: vec2<f32>, b: vec2<f32>) -> f32 {
  let q = (abs((p - ((a + b) * 0.5))) - (abs((b - a)) * 0.5));
  return (length(max(q, vec2<f32>(0.0))) + min(max(q.x, q.y), 0.0));
}

fn visibleDashPeriod() -> f32 {
  if (((s.dash <= 0.0) || (s.automatic == 0u))) {
    return s.period;
  }
  var rate: f32 = 0.0;
  if ((s.xParameter != 0u)) {
    let _cse0 = extent().x;
    rate = (u.span.x / _cse0);
    if ((u.logarithmic.x > 0.0)) {
      let visibleMaximum = min(s.dataBounds.z, pow(10.0, (u.lower.x + u.span.x)));
      rate *= (max(visibleMaximum, 1e-30) * 2.302585092994046);
      if (((s.ordered != 0u) && (s.count >= 2u))) {
        let right = min((s.count - 1u), max(1u, lowerBound(visibleMaximum)));
        let a = sampleAt((right - 1u));
        let b = sampleAt(right);
        let logSpan = ((log2(b.x) - log2(a.x)) / 3.321928094887362);
        rate = select(rate, (((abs((b.z - a.z)) / logSpan) * u.span.x) / _cse0), (((a.w > 0.0) && (b.w > 0.0)) && (logSpan > 1e-20)));
      }
    }
  } else {
    let projected = abs((pixelPoint(s.dataBounds.zw) - pixelPoint(s.dataBounds.xy)));
    rate = (s.parameterRange / max(max(projected.x, projected.y), 1e-20));
  }
  let pixelPeriod = select(max(8.0, (s.width * 4.0)), max(5.0, (s.width * 2.5)), (s.dash > 1.5));
  if (((rate > 0.0) == false)) {
    return s.period;
  }
  let level = ceil(log2(max(((rate * pixelPeriod) / s.period), 1e-20)));
  return max((s.period * pow(2.0, level)), 1e-30);
}

fn pathDistance(p: vec2<f32>, a: vec2<f32>, b: vec2<f32>, parameters: vec2<f32>, period: f32) -> f32 {
  let _licm0 = s.offset;
  let _licm1 = parameters.x;
  let _cse0 = segmentDistance(p, a, b);
  if ((s.dash <= 0.0)) {
    return _cse0;
  }
  let delta = (b - a);
  let along = _flow7_shared(p, a, delta);
  let parameter = mix(_licm1, parameters.y, along);
  let on = select(0.6, 0.0, (s.dash > 1.5));
  let phase = ((parameter - _licm0) / period);
  let cycle = floor(((phase - (on * 0.5)) + 0.5));
  let difference = (parameters.y - _licm1);
  if ((abs(difference) < 1e-20)) {
    let _sel2 = select(100000000000000000000.0, _cse0, (fract(phase) <= on));
    return _sel2;
  }
  var distance_: f32 = 100000000000000000000.0;
  for (var neighbor: i32 = -1; (neighbor <= 1); neighbor = (neighbor + 1)) {
    let start = (_licm0 + ((cycle + f32(neighbor)) * period));
    let first = ((start - _licm1) / difference);
    let second = (((start + (on * period)) - _licm1) / difference);
    let lo = max(0.0, min(first, second));
    let hi = min(1.0, max(first, second));
    if ((hi >= lo)) {
      distance_ = min(distance_, segmentDistance(p, mix(a, b, lo), mix(a, b, hi)));
    }
  }
  return distance_;
}

fn lowerBound(value: f32) -> u32 {
  var lo: u32 = 0u;
  var hi: u32 = s.count;
  for (var iteration: i32 = 0; (iteration < 32); iteration = (iteration + 1)) {
    if ((lo >= hi)) {
      break;
    }
    let middle = (lo + ((hi - lo) / 2u));
    let _ifc0 = (points[(middle * 8u)] < value);
    lo = select(lo, (middle + 1u), _ifc0);
    hi = select(middle, hi, _ifc0);
  }
  return lo;
}

fn validData(p: vec2<f32>) -> bool {
  return ((all((abs(p) <= vec2<f32>(3.4028234e+38))) && ((u.logarithmic.x <= 0.0) || (p.x > 0.0))) && ((u.logarithmic.y <= 0.0) || (p.y > 0.0)));
}

fn crossing(p: vec2<f32>, a: vec2<f32>, b: vec2<f32>) -> bool {
  return (((a.y > p.y) != (b.y > p.y)) && (p.x < ((((b.x - a.x) * (p.y - a.y)) / (b.y - a.y)) + a.x)));
}

fn bandDistance(p: vec2<f32>, a: vec2<f32>, b: vec2<f32>, c: vec2<f32>, d: vec2<f32>) -> f32 {
  let distance_ = min(min(segmentDistance(p, a, b), segmentDistance(p, b, c)), min(segmentDistance(p, c, d), segmentDistance(p, d, a)));
  let inside = (((crossing(p, a, b) != crossing(p, b, c)) != crossing(p, c, d)) != crossing(p, d, a));
  return select(distance_, (-distance_), inside);
}

fn stepDistance(p: vec2<f32>, a: vec4<f32>, b: vec4<f32>, period: f32) -> f32 {
  let first = pixelPoint(a.xy);
  let last = pixelPoint(b.xy);
  let middle = pixelPoint(vec2<f32>(((a.x + b.x) * 0.5), a.y)).x;
  let t = ((a.z + b.z) * 0.5);
  let _cse0 = (s.xParameter != 0u);
  if ((s.where_ == 0u)) {
    let corner = vec2<f32>(first.x, last.y);
    let parameter = select(t, a.z, _cse0);
    return min(pathDistance(p, first, corner, vec2<f32>(a.z, parameter), period), pathDistance(p, corner, last, vec2<f32>(parameter, b.z), period));
  }
  if ((s.where_ == 1u)) {
    let corner_1 = vec2<f32>(last.x, first.y);
    let parameter_1 = select(t, b.z, _cse0);
    return min(pathDistance(p, first, corner_1, vec2<f32>(a.z, parameter_1), period), pathDistance(p, corner_1, last, vec2<f32>(parameter_1, b.z), period));
  }
  let _lc0 = vec2<f32>(middle, first.y);
  let _lc1 = vec2<f32>(middle, last.y);
  return min(min(pathDistance(p, first, _lc0, vec2<f32>(a.z, t), period), pathDistance(p, _lc0, _lc1, vec2<f32>(t, t), period)), pathDistance(p, _lc1, last, vec2<f32>(t, b.z), period));
}

fn seriesHit_into(_dst: ptr<function, DataHit>, p: vec2<f32>, search: f32) {
  let _licm0 = (s.kind == 6.0);
  let _licm1 = (u.logarithmic.y > 0.0);
  let _licm2 = (s.kind == 1.0);
  let _licm3 = (s.marker > 0.5);
  let _licm4 = s.width;
  let _licm5 = (s.kind == 2.0);
  let _licm6 = (s.baseline <= 0.0);
  let _licm7 = pow(10.0, u.lower.x);
  let _licm8 = s.baseline;
  let _licm9 = (s.kind == 5.0);
  let _licm10 = (s.kind == 7.0);
  var distance_: f32 = 100000000000000000000.0;
  var selected: u32 = 0u;
  let _cse0 = (s.kind == 4.0);
  let lineKind = ((s.kind < 0.5) || _cse0);
  let _gv0 = (lineKind || _licm0);
  var start: u32 = 0u;
  var end: u32 = select(s.count, select(0u, (s.count - 1u), (s.count > 0u)), _gv0);
  let _cse1 = (_licm4 * 0.5);
  let radius = ((_cse1 + (1.0 / max(font.pixelRatio, 0.0001))) + search);
  let _cse3 = (u.logarithmic.x > 0.0);
  if ((_gv0 && (s.ordered > 0u))) {
    let _cse2 = extent().x;
    let low = (u.lower.x + ((((p.x - radius) - 76.0) / _cse2) * u.span.x));
    let high = (u.lower.x + ((((p.x + radius) - 76.0) / _cse2) * u.span.x));
    let left = lowerBound(select(low, pow(10.0, low), _cse3));
    start = select(0u, (left - 1u), (left > 0u));
    end = min(end, lowerBound(select(high, pow(10.0, high), _cse3)));
  }
  let period = visibleDashPeriod();
  let _cse4 = (_licm0 && _licm1);
  let _cse5 = (s.kind == 3.0);
  let _cse6 = select(_licm8, pow(10.0, u.lower.y), (_licm1 && _licm6));
  let _cse7 = vec2<f32>(0.0, s.capSize);
  let _cse8 = vec2<f32>(s.capSize, 0.0);
  for (var index: u32 = start; (index < end); index = (index + 1u)) {
    let a = sampleAt(index);
    if ((a.w <= 0.0)) {
      continue;
    }
    let point = pixelPoint(vec2<f32>(a.x, select(a.y, 1e-30, (_cse4 && (a.y <= 0.0)))));
    let extra = ((index * 8u) + 4u);
    var candidate: f32 = 100000000000000000000.0;
    if (_gv0) {
      let b = sampleAt((index + 1u));
      if ((b.w <= 0.0)) {
        continue;
      }
      let other = pixelPoint(vec2<f32>(b.x, select(b.y, 1e-30, (_cse4 && (b.y <= 0.0)))));
      if (_licm0) {
        let first = points[extra];
        let second = points[(extra + 8u)];
        let lowerA = vec2<f32>(a.x, select(first, 1e-30, (_licm1 && (first <= 0.0))));
        let lowerB = vec2<f32>(b.x, select(second, 1e-30, (_licm1 && (second <= 0.0))));
        if ((validData(lowerA) && validData(lowerB))) {
          candidate = bandDistance(p, point, other, pixelPoint(lowerB), pixelPoint(lowerA));
        }
      } else if ((all((p >= (min(point, other) - vec2<f32>(radius)))) && all((p <= (max(point, other) + vec2<f32>(radius)))))) {
        var _sel3: f32;
        if (_cse0) {
          _sel3 = stepDistance(p, a, b, period);
        } else {
          _sel3 = pathDistance(p, point, other, vec2<f32>(a.z, b.z), period);
        }
        candidate = (_sel3 - _cse1);
      }
    } else if (_licm2) {
      let q = abs((p - point));
      candidate = (select(length(q), max(q.x, q.y), _licm3) - _licm4);
    } else if ((_licm5 || _cse5)) {
      let baseline = select(_cse6, select(_licm8, _licm7, (_cse3 && _licm6)), _cse5);
      let first_1 = select(vec2<f32>(points[extra], a.y), vec2<f32>(baseline, points[extra]), _cse5);
      let last = select(vec2<f32>(points[(extra + 1u)], baseline), vec2<f32>(a.x, points[(extra + 1u)]), _cse5);
      if ((validData(first_1) && validData(last))) {
        candidate = boxDistance(p, pixelPoint(first_1), pixelPoint(last));
      }
    } else if (_licm9) {
      let baseline_1 = vec2<f32>(a.x, _cse6);
      if (validData(baseline_1)) {
        candidate = (segmentDistance(p, point, pixelPoint(baseline_1)) - _cse1);
      }
    } else if (_licm10) {
      let lowX = points[extra];
      let lowY = points[(extra + 2u)];
      let left_1 = vec2<f32>(select(lowX, 1e-30, (_cse3 && (lowX <= 0.0))), a.y);
      let right = vec2<f32>(points[(extra + 1u)], a.y);
      let bottom = vec2<f32>(a.x, select(lowY, 1e-30, (_licm1 && (lowY <= 0.0))));
      let top = vec2<f32>(a.x, points[(extra + 3u)]);
      if ((validData(left_1) && validData(right))) {
        let lo = pixelPoint(left_1);
        let hi = pixelPoint(right);
        candidate = min(candidate, (segmentDistance(p, lo, hi) - _cse1));
        candidate = min(candidate, (min(segmentDistance(p, (lo - _cse7), (lo + _cse7)), segmentDistance(p, (hi - _cse7), (hi + _cse7))) - _cse1));
      }
      if ((validData(bottom) && validData(top))) {
        let lo_1 = pixelPoint(bottom);
        let hi_1 = pixelPoint(top);
        candidate = min(candidate, (segmentDistance(p, lo_1, hi_1) - _cse1));
        candidate = min(candidate, (min(segmentDistance(p, (lo_1 - _cse8), (lo_1 + _cse8)), segmentDistance(p, (hi_1 - _cse8), (hi_1 + _cse8))) - _cse1));
      }
    }
    let _ifc0 = (candidate < distance_);
    distance_ = select(distance_, candidate, _ifc0);
    selected = select(selected, index, _ifc0);
  }
  (*_dst) = DataHit(distance_, selected);
}

@fragment
fn seriesFragment(v: Surface) -> @location(0) vec4<f32> {
  let p = (vec2<f32>(v.uv.x, (1.0 - v.uv.y)) * u.resolution);
  let _cse0 = vec2<f32>(76.0, 42.0);
  if ((any((p < _cse0)) || any((p > (_cse0 + extent()))))) {
    return vec4<f32>(0.0);
  }
  var hit: _spec3_result;
  _spec2_seriesHit_into(&hit, p, 0.0);
  let aa = ((1.0 / max(font.pixelRatio, 0.0001)) * 0.5);
  return vec4<f32>(s.color.rgb, (s.color.a * (1.0 - _smoothstep_f32((-aa), aa, hit.distance))));
}

@fragment
fn pickFragment(v: Surface) -> @location(0) vec4<u32> {
  let p = query.pixel;
  let _cse0 = vec2<f32>(76.0, 42.0);
  if ((any((p < _cse0)) || any((p > (_cse0 + extent()))))) {
    discard;
  }
  var hit: DataHit;
  seriesHit_into(&hit, p, query.radius);
  if ((hit.distance > query.radius)) {
    discard;
  }
  return vec4<u32>((query.series + 1u), (hit.index + 1u), bitcast<u32>(hit.distance), 1u);
}

@vertex
fn textVertex(@location(0) origin: vec2<f32>, @location(1) info: vec3<f32>, @location(2) unit: vec2<f32>) -> Letter {
  let size = info.y;
  let local = ((unit * vec2<f32>(20.0, 24.0)) * (size * 0.0625));
  let p = textPoint((origin + select(local, vec2<f32>(local.y, (-local.x)), (info.z > 0.0))));
  return Letter(vec4<f32>((((p.x / u.resolution.x) * 2.0) - 1.0), (1.0 - ((p.y / u.resolution.y) * 2.0)), 0.0, 1.0), local, u32(info.x), size);
}

@fragment
fn textFragment(v: Letter) -> @location(0) vec4<f32> {
  let layers = glyphLayers(v.local, i32(v.code), v.size, u.labelStyle.z);
  return vec4<f32>(mix(u.background.rgb, text.color.rgb, (layers.x / max(layers.y, 1e-20))), (text.color.a * layers.y));
}

@fragment
fn labelPlateFragment(v: Surface) -> @location(0) vec4<f32> {
  let p = (vec2<f32>(v.uv.x, (1.0 - v.uv.y)) * u.resolution);
  let q = ((abs((textLocal(p) - text.box.xy)) - text.box.zw) + vec2<f32>(3.0));
  let distance_ = _flow3_shared(q, q.x, q.y);
  let aa = ((1.0 / max(font.pixelRatio, 0.0001)) * 0.5);
  let coverage = (1.0 - _smoothstep_f32((-aa), aa, distance_));
  let border = (1.0 - _smoothstep_f32((-0.7 - aa), (-0.7 + aa), distance_));
  let fill = mix(u.background.rgb, vec3<f32>(0.995), 0.8);
  return vec4<f32>(mix(vec3<f32>(0.8, 0.84, 0.9), fill, border), (coverage * 0.94));
}

fn fieldAt(column: i32, row: i32) -> f32 {
  let x = u32(clamp(column, 0, (i32(field.shape.y) - 1)));
  let y = u32(clamp(row, 0, (i32(field.shape.x) - 1)));
  return points[((y * field.shape.y) + x)];
}

fn fieldLevel(index: u32) -> f32 {
  return points[((field.shape.x * field.shape.y) + index)];
}

fn fieldColors(value: f32) -> vec4<f32> {
  let _licm0 = field.levels;
  if ((field.mode != 2u)) {
    return vec4<f32>(colorMap(((value - field.range.x) / (field.range.y - field.range.x)), field.palette), 1.0);
  }
  var below: u32 = 0u;
  for (var i: u32 = 0u; (i < _licm0); i = (i + 1u)) {
    let _ifc0 = (value >= fieldLevel(i));
    below = select(below, (i + 1u), _ifc0);
  }
  let _cse0 = (_licm0 - 1u);
  if (((below == 0u) || (value > fieldLevel(_cse0)))) {
    return vec4<f32>(0.0);
  }
  return vec4<f32>(colorMap(((f32(min(below, _cse0)) - 0.5) / f32(_cse0)), field.palette), 1.0);
}

fn nearestLevel(value: f32) -> f32 {
  let _licm0 = field.levels;
  var distance_: f32 = 100000000000000000000.0;
  for (var i: u32 = 0u; (i < _licm0); i = (i + 1u)) {
    distance_ = min(distance_, abs((value - fieldLevel(i))));
  }
  return distance_;
}

@fragment
fn fieldFragment(v: Surface) -> @location(0) vec4<f32> {
  let p = (vec2<f32>(v.uv.x, (1.0 - v.uv.y)) * u.resolution);
  let _cse0 = vec2<f32>(76.0, 42.0);
  let _cse1 = extent();
  let _i5_position = ((p - _cse0) / _cse1);
  let _i5_scaled = (u.lower + (vec2<f32>(_i5_position.x, (1.0 - _i5_position.y)) * u.span));
  let _cse2 = (u.logarithmic.x > 0.0);
  let _cse3 = (u.logarithmic.y > 0.0);
  let _i5_value = vec2<f32>(select(_i5_scaled.x, pow(10.0, _i5_scaled.x), _cse2), select(_i5_scaled.y, pow(10.0, _i5_scaled.y), _cse3));
  let _cse4 = (field.bounds.zw - field.bounds.xy);
  let _i5_fraction = ((_i5_value - field.bounds.xy) / _cse4);
  let _cse8 = f32(field.shape.x);
  let _cse5 = vec2<f32>(f32(field.shape.y), _cse8);
  var _i5_coordinate: vec2<f32> = ((_i5_fraction * _cse5) - vec2<f32>(0.5));
  if ((field.origin != 0u)) {
    _i5_coordinate.y = ((_cse8 - 1.0) - _i5_coordinate.y);
  }
  let _i5_nearest = _flow11_shared(_i5_coordinate, field.shape.y, field.shape.x);
  let _i5_index = ((_i5_nearest.y * field.shape.y) + _i5_nearest.x);
  var _i5_sample: f32 = points[_i5_index];
  let _cse6 = vec2<f32>(0.0);
  var _i5_gradient: vec2<f32> = _cse6;
  if ((field.interpolation != 0u)) {
    let _i5_low = vec2<i32>(floor(_i5_coordinate));
    let _i5_t = fract(_i5_coordinate);
    let _i5_a = fieldAt(_i5_low.x, _i5_low.y);
    let _gv0 = (_i5_low.x + 1);
    let _i5_b = fieldAt(_gv0, _i5_low.y);
    let _gv1 = (_i5_low.y + 1);
    let _i5_c = fieldAt(_i5_low.x, _gv1);
    let _i5_d = fieldAt(_gv0, _gv1);
    _i5_sample = mix(mix(_i5_a, _i5_b, _i5_t.x), mix(_i5_c, _i5_d, _i5_t.x), _i5_t.y);
    let _i5_dataRate = ((u.span / _cse1) * vec2<f32>(select(1.0, (_i5_value.x * 2.302585092994046), _cse2), select(1.0, (_i5_value.y * 2.302585092994046), _cse3)));
    _i5_gradient = (((vec2<f32>(mix((_i5_b - _i5_a), (_i5_d - _i5_c), _i5_t.y), mix((_i5_c - _i5_a), (_i5_d - _i5_b), _i5_t.x)) * _cse5) / _cse4) * _i5_dataRate);
  }
  let _i5_spec10_field = _i5_sample;
  let _i5_spec11_field = ((all((_i5_fraction >= _cse6)) && all((_i5_fraction <= vec2<f32>(1.0)))) && (abs(_i5_sample) <= 3.4028234e+38));
  let _i5_spec13_field = _i5_gradient;
  let magnitude = max(abs(_i5_spec13_field.x), abs(_i5_spec13_field.y));
  let rate = select(0.0, (magnitude * length((_i5_spec13_field / max(magnitude, 1e-30)))), (magnitude > 0.0));
  if (((any((p < _cse0)) || any((p > (_cse0 + _cse1)))) || (_i5_spec11_field == false))) {
    return vec4<f32>(0.0);
  }
  let tint = fieldColors(_i5_spec10_field);
  let distance_ = (nearestLevel(_i5_spec10_field) / max(rate, 1e-30));
  let aa = ((1.0 / max(font.pixelRatio, 0.0001)) * 0.5);
  var _sel4: f32;
  if ((field.mode == 1u)) {
    if (((rate > 1e-30) && (rate < 3.4028234e+38))) {
      let _cse7 = (field.lineWidth * 0.5);
      _sel4 = (1.0 - _smoothstep_f32(max(0.0, (_cse7 - aa)), (_cse7 + aa), distance_));
    } else {
      _sel4 = 0.0;
    }
  } else {
    _sel4 = 1.0;
  }
  let coverage = _sel4;
  return vec4<f32>(tint.rgb, ((tint.a * field.alpha) * coverage));
}

@fragment
fn fieldPickFragment(v: Surface) -> @location(0) vec4<u32> {
  let p = query.pixel;
  let _cse0 = vec2<f32>(76.0, 42.0);
  let _cse1 = extent();
  let _i2_position = ((p - _cse0) / _cse1);
  let _i2_scaled = (u.lower + (vec2<f32>(_i2_position.x, (1.0 - _i2_position.y)) * u.span));
  let _cse2 = (u.logarithmic.x > 0.0);
  let _cse3 = (u.logarithmic.y > 0.0);
  let _i2_value = vec2<f32>(select(_i2_scaled.x, pow(10.0, _i2_scaled.x), _cse2), select(_i2_scaled.y, pow(10.0, _i2_scaled.y), _cse3));
  let _cse4 = (field.bounds.zw - field.bounds.xy);
  let _i2_fraction = ((_i2_value - field.bounds.xy) / _cse4);
  let _cse7 = f32(field.shape.x);
  let _cse5 = vec2<f32>(f32(field.shape.y), _cse7);
  var _i2_coordinate: vec2<f32> = ((_i2_fraction * _cse5) - vec2<f32>(0.5));
  if ((field.origin != 0u)) {
    _i2_coordinate.y = ((_cse7 - 1.0) - _i2_coordinate.y);
  }
  let _i2_nearest = _flow11_shared(_i2_coordinate, field.shape.y, field.shape.x);
  let _i2_index = ((_i2_nearest.y * field.shape.y) + _i2_nearest.x);
  var _i2_sample: f32 = points[_i2_index];
  let _cse6 = vec2<f32>(0.0);
  var _i2_gradient: vec2<f32> = _cse6;
  if ((field.interpolation != 0u)) {
    let _i2_low = vec2<i32>(floor(_i2_coordinate));
    let _i2_t = fract(_i2_coordinate);
    let _i2_a = fieldAt(_i2_low.x, _i2_low.y);
    let _gv0 = (_i2_low.x + 1);
    let _i2_b = fieldAt(_gv0, _i2_low.y);
    let _gv1 = (_i2_low.y + 1);
    let _i2_c = fieldAt(_i2_low.x, _gv1);
    let _i2_d = fieldAt(_gv0, _gv1);
    _i2_sample = mix(mix(_i2_a, _i2_b, _i2_t.x), mix(_i2_c, _i2_d, _i2_t.x), _i2_t.y);
    let _i2_dataRate = ((u.span / _cse1) * vec2<f32>(select(1.0, (_i2_value.x * 2.302585092994046), _cse2), select(1.0, (_i2_value.y * 2.302585092994046), _cse3)));
    _i2_gradient = (((vec2<f32>(mix((_i2_b - _i2_a), (_i2_d - _i2_c), _i2_t.y), mix((_i2_c - _i2_a), (_i2_d - _i2_b), _i2_t.x)) * _cse5) / _cse4) * _i2_dataRate);
  }
  let _i2ret_value = _i2_sample;
  let _i2ret_valid = ((all((_i2_fraction >= _cse6)) && all((_i2_fraction <= vec2<f32>(1.0)))) && (abs(_i2_sample) <= 3.4028234e+38));
  let _i2ret_gradient = _i2_gradient;
  if ((((any((p < _cse0)) || any((p > (_cse0 + _cse1)))) || (_i2ret_valid == false)) || (fieldColors(_i2ret_value).a == 0.0))) {
    discard;
  }
  if ((field.mode == 1u)) {
    let magnitude = max(abs(_i2ret_gradient.x), abs(_i2ret_gradient.y));
    let rate = select(0.0, (magnitude * length((_i2ret_gradient / max(magnitude, 1e-30)))), (magnitude > 0.0));
    if (((((rate > 1e-30) && (rate < 3.4028234e+38)) == false) || ((nearestLevel(_i2ret_value) / rate) > (query.radius + (field.lineWidth * 0.5))))) {
      discard;
    }
  }
  return vec4<u32>((query.series + 1u), (_i2_index + 1u), 0u, 1u);
}

@fragment
fn colorBarFragment(v: Surface) -> @location(0) vec4<f32> {
  let _licm0 = field.range.x;
  let _licm1 = field.range.y;
  let _licm2 = (u.labelStyle.x * 0.75);
  let _licm3 = ((field.range.y - field.range.x) * 0.5);
  let _licm4 = u.labelStyle.x;
  let _licm5 = u.labelStyle.z;
  let p = (vec2<f32>(v.uv.x, (1.0 - v.uv.y)) * u.resolution);
  let height = min(140.0, (u.resolution.y * 0.4));
  let _cse0 = (u.resolution.x - 40.0);
  let lo = vec2<f32>(_cse0, 58.0);
  let hi = (lo + vec2<f32>(10.0, height));
  let fraction = clamp((1.0 - ((p.y - 58.0) / height)), 0.0, 1.0);
  let value = mix(_licm0, _licm1, fraction);
  let tint = fieldColors(value);
  let distance_ = boxDistance(p, lo, hi);
  let aa = ((1.0 / max(font.pixelRatio, 0.0001)) * 0.5);
  let coverage = ((1.0 - _smoothstep_f32((-aa), aa, distance_)) * tint.a);
  var layers: vec2<f32> = vec2<f32>(0.0);
  let _licm6 = (_cse0 - 5.0);
  for (var i: i32 = 0; (i < 3); i = (i + 1)) {
    let t = (f32(i) * 0.5);
    let n = mix(_licm0, _licm1, t);
    let local = (p - vec2<f32>(_licm6, ((58.0 + ((1.0 - t) * height)) - _licm2)));
    layers = max(layers, tickNumberLayers(local, n, _licm3, 1.0, _licm4, _licm5));
  }
  let alpha = max(coverage, layers.y);
  let ink = mix(u.background.rgb, vec3<f32>(0.2, 0.26, 0.34), (layers.x / max(layers.y, 1e-20)));
  return vec4<f32>(mix(tint.rgb, ink, (layers.y / max(alpha, 1e-20))), alpha);
}

fn textPoint(p: vec2<f32>) -> vec2<f32> {
  if ((text.anchor.z == 0.0)) {
    return p;
  }
  let c = cos(text.anchor.w);
  let sine = sin(text.anchor.w);
  return ((pixelPoint(text.anchor.xy) + text.offset) + vec2<f32>(((c * p.x) + (sine * p.y)), (((-sine) * p.x) + (c * p.y))));
}

fn textLocal(p: vec2<f32>) -> vec2<f32> {
  if ((text.anchor.z == 0.0)) {
    return p;
  }
  let delta = ((p - pixelPoint(text.anchor.xy)) - text.offset);
  let c = cos(text.anchor.w);
  let sine = sin(text.anchor.w);
  return vec2<f32>(((c * delta.x) - (sine * delta.y)), ((sine * delta.x) + (c * delta.y)));
}

fn triangleDistance(p: vec2<f32>, a: vec2<f32>, b: vec2<f32>, c: vec2<f32>) -> f32 {
  let ab = (b - a);
  let bc = (c - b);
  let ca = (a - c);
  let pa = (p - a);
  let pb = (p - b);
  let pc = (p - c);
  let x = ((ab.x * pa.y) - (ab.y * pa.x));
  let y = ((bc.x * pb.y) - (bc.y * pb.x));
  let z = ((ca.x * pc.y) - (ca.y * pc.x));
  let inside = ((((x >= 0.0) && (y >= 0.0)) && (z >= 0.0)) || (((x <= 0.0) && (y <= 0.0)) && (z <= 0.0)));
  let distance_ = min(segmentDistance(p, a, b), min(segmentDistance(p, b, c), segmentDistance(p, c, a)));
  return select(distance_, (-distance_), inside);
}

@fragment
fn annotationFragment(v: Surface) -> @location(0) vec4<f32> {
  let p = (vec2<f32>(v.uv.x, (1.0 - v.uv.y)) * u.resolution);
  let target_1 = pixelPoint(text.target_);
  let localTarget = textLocal(target_1);
  let start = textPoint(clamp(localTarget, (text.box.xy - text.box.zw), (text.box.xy + text.box.zw)));
  let _gv0 = (target_1 - start);
  let lengthToTarget = length(_gv0);
  if ((lengthToTarget < 0.0001)) {
    return vec4<f32>(0.0);
  }
  let direction = (_gv0 / lengthToTarget);
  let normal = vec2<f32>((-direction.y), direction.x);
  let size = min(text.arrow.z, (lengthToTarget * 0.5));
  let back = (target_1 - (direction * size));
  let aa = ((1.0 / max(font.pixelRatio, 0.0001)) * 0.5);
  var _sel5: f32;
  if ((size > 0.0)) {
    let _lc0 = ((normal * size) * 0.4);
    _sel5 = (1.0 - _smoothstep_f32((-aa), aa, triangleDistance(p, target_1, (back + _lc0), (back - _lc0))));
  } else {
    _sel5 = 0.0;
  }
  let head = _sel5;
  var _sel6: f32;
  if ((text.arrow.y > 0.0)) {
    _sel6 = line(p, start, back, (text.arrow.y * 0.5));
  } else {
    _sel6 = 0.0;
  }
  let shaft = _sel6;
  return vec4<f32>(text.color.rgb, (text.color.a * max(shaft, head)));
}

fn _spec2_seriesHit_into(_dst: ptr<function, _spec3_result>, p: vec2<f32>, search: f32) {
  let _licm0 = (s.kind == 6.0);
  let _licm1 = (u.logarithmic.y > 0.0);
  let _licm2 = (s.kind == 1.0);
  let _licm3 = (s.marker > 0.5);
  let _licm4 = s.width;
  let _licm5 = (s.kind == 2.0);
  let _licm6 = (s.baseline <= 0.0);
  let _licm7 = pow(10.0, u.lower.x);
  let _licm8 = s.baseline;
  let _licm9 = (s.kind == 5.0);
  let _licm10 = (s.kind == 7.0);
  var distance_: f32 = 100000000000000000000.0;
  let _cse0 = (s.kind == 4.0);
  let lineKind = ((s.kind < 0.5) || _cse0);
  let _gv0 = (lineKind || _licm0);
  var start: u32 = 0u;
  var end: u32 = select(s.count, select(0u, (s.count - 1u), (s.count > 0u)), _gv0);
  let _cse1 = (_licm4 * 0.5);
  let radius = ((_cse1 + (1.0 / max(font.pixelRatio, 0.0001))) + search);
  let _cse3 = (u.logarithmic.x > 0.0);
  if ((_gv0 && (s.ordered > 0u))) {
    let _cse2 = extent().x;
    let low = (u.lower.x + ((((p.x - radius) - 76.0) / _cse2) * u.span.x));
    let high = (u.lower.x + ((((p.x + radius) - 76.0) / _cse2) * u.span.x));
    let left = lowerBound(select(low, pow(10.0, low), _cse3));
    start = select(0u, (left - 1u), (left > 0u));
    end = min(end, lowerBound(select(high, pow(10.0, high), _cse3)));
  }
  let period = visibleDashPeriod();
  let _cse4 = (_licm0 && _licm1);
  let _cse5 = (s.kind == 3.0);
  let _cse6 = select(_licm8, pow(10.0, u.lower.y), (_licm1 && _licm6));
  let _cse7 = vec2<f32>(0.0, s.capSize);
  let _cse8 = vec2<f32>(s.capSize, 0.0);
  for (var index: u32 = start; (index < end); index = (index + 1u)) {
    let a = sampleAt(index);
    if ((a.w <= 0.0)) {
      continue;
    }
    let point = pixelPoint(vec2<f32>(a.x, select(a.y, 1e-30, (_cse4 && (a.y <= 0.0)))));
    let extra = ((index * 8u) + 4u);
    var candidate: f32 = 100000000000000000000.0;
    if (_gv0) {
      let b = sampleAt((index + 1u));
      if ((b.w <= 0.0)) {
        continue;
      }
      let other = pixelPoint(vec2<f32>(b.x, select(b.y, 1e-30, (_cse4 && (b.y <= 0.0)))));
      if (_licm0) {
        let first = points[extra];
        let second = points[(extra + 8u)];
        let lowerA = vec2<f32>(a.x, select(first, 1e-30, (_licm1 && (first <= 0.0))));
        let lowerB = vec2<f32>(b.x, select(second, 1e-30, (_licm1 && (second <= 0.0))));
        if ((validData(lowerA) && validData(lowerB))) {
          candidate = bandDistance(p, point, other, pixelPoint(lowerB), pixelPoint(lowerA));
        }
      } else if ((all((p >= (min(point, other) - vec2<f32>(radius)))) && all((p <= (max(point, other) + vec2<f32>(radius)))))) {
        var _sel7: f32;
        if (_cse0) {
          _sel7 = stepDistance(p, a, b, period);
        } else {
          _sel7 = pathDistance(p, point, other, vec2<f32>(a.z, b.z), period);
        }
        candidate = (_sel7 - _cse1);
      }
    } else if (_licm2) {
      let q = abs((p - point));
      candidate = (select(length(q), max(q.x, q.y), _licm3) - _licm4);
    } else if ((_licm5 || _cse5)) {
      let baseline = select(_cse6, select(_licm8, _licm7, (_cse3 && _licm6)), _cse5);
      let first_1 = select(vec2<f32>(points[extra], a.y), vec2<f32>(baseline, points[extra]), _cse5);
      let last = select(vec2<f32>(points[(extra + 1u)], baseline), vec2<f32>(a.x, points[(extra + 1u)]), _cse5);
      if ((validData(first_1) && validData(last))) {
        candidate = boxDistance(p, pixelPoint(first_1), pixelPoint(last));
      }
    } else if (_licm9) {
      let baseline_1 = vec2<f32>(a.x, _cse6);
      if (validData(baseline_1)) {
        candidate = (segmentDistance(p, point, pixelPoint(baseline_1)) - _cse1);
      }
    } else if (_licm10) {
      let lowX = points[extra];
      let lowY = points[(extra + 2u)];
      let left_1 = vec2<f32>(select(lowX, 1e-30, (_cse3 && (lowX <= 0.0))), a.y);
      let right = vec2<f32>(points[(extra + 1u)], a.y);
      let bottom = vec2<f32>(a.x, select(lowY, 1e-30, (_licm1 && (lowY <= 0.0))));
      let top = vec2<f32>(a.x, points[(extra + 3u)]);
      if ((validData(left_1) && validData(right))) {
        let lo = pixelPoint(left_1);
        let hi = pixelPoint(right);
        candidate = min(candidate, (segmentDistance(p, lo, hi) - _cse1));
        candidate = min(candidate, (min(segmentDistance(p, (lo - _cse7), (lo + _cse7)), segmentDistance(p, (hi - _cse7), (hi + _cse7))) - _cse1));
      }
      if ((validData(bottom) && validData(top))) {
        let lo_1 = pixelPoint(bottom);
        let hi_1 = pixelPoint(top);
        candidate = min(candidate, (segmentDistance(p, lo_1, hi_1) - _cse1));
        candidate = min(candidate, (min(segmentDistance(p, (lo_1 - _cse8), (lo_1 + _cse8)), segmentDistance(p, (hi_1 - _cse8), (hi_1 + _cse8))) - _cse1));
      }
    }
    distance_ = select(distance_, candidate, (candidate < distance_));
  }
  let _spec5_field = distance_;
  (*_dst) = _spec3_result(_spec5_field);
}

fn _flow3_shared(_flow0_input: vec2<f32>, _flow1_input: f32, _flow2_input: f32) -> f32 {
  return ((length(max(_flow0_input, vec2<f32>(0.0))) + min(max(_flow1_input, _flow2_input), 0.0)) - 3.0);
}

fn _flow7_shared(_flow4_input: vec2<f32>, _flow5_input: vec2<f32>, _flow6_input: vec2<f32>) -> f32 {
  return clamp((dot((_flow4_input - _flow5_input), _flow6_input) / max(dot(_flow6_input, _flow6_input), 1e-20)), 0.0, 1.0);
}

fn _flow11_shared(_flow8_input: vec2<f32>, _flow9_input: u32, _flow10_input: u32) -> vec2<u32> {
  return vec2<u32>(clamp(floor((_flow8_input + vec2<f32>(0.5))), vec2<f32>(0.0), vec2<f32>((f32(_flow9_input) - 1.0), (f32(_flow10_input) - 1.0))));
}
`,bindings:[{name:"u",emitted:"u",emittedGlsl:"u",space:"uniform",group:0,binding:0,type:"struct:DataUniforms",resource:{resourceKind:"uniform-buffer",glslBlock:"u_block_",structName:"DataUniforms",structEmitted:"DataUniforms"},stages:["vertex","fragment"],rule:"std140",layout:{kind:"struct",size:128,fields:[{name:"resolution",offset:0,layout:{kind:"vector",size:2,type:"f32"}},{name:"lower",offset:8,layout:{kind:"vector",size:2,type:"f32"}},{name:"span",offset:16,layout:{kind:"vector",size:2,type:"f32"}},{name:"logarithmic",offset:24,layout:{kind:"vector",size:2,type:"f32"}},{name:"grid",offset:32,layout:{kind:"scalar",type:"f32"}},{name:"labelStyle",offset:48,layout:{kind:"vector",size:4,type:"f32"}},{name:"layer",offset:64,layout:{kind:"scalar",type:"f32"}},{name:"background",offset:80,layout:{kind:"vector",size:4,type:"f32"}},{name:"legend",offset:96,layout:{kind:"vector",size:4,type:"f32"}},{name:"focus",offset:112,layout:{kind:"scalar",type:"f32"}}]}},{name:"s",emitted:"s",emittedGlsl:"s",space:"uniform",group:0,binding:1,type:"struct:SeriesUniforms",resource:{resourceKind:"uniform-buffer",glslBlock:"s_block_",structName:"SeriesUniforms",structEmitted:"SeriesUniforms"},stages:["fragment"],rule:"std140",layout:{kind:"struct",size:96,fields:[{name:"color",offset:0,layout:{kind:"vector",size:4,type:"f32"}},{name:"kind",offset:16,layout:{kind:"scalar",type:"f32"}},{name:"width",offset:20,layout:{kind:"scalar",type:"f32"}},{name:"dash",offset:24,layout:{kind:"scalar",type:"f32"}},{name:"marker",offset:28,layout:{kind:"scalar",type:"f32"}},{name:"count",offset:32,layout:{kind:"scalar",type:"u32"}},{name:"ordered",offset:36,layout:{kind:"scalar",type:"u32"}},{name:"period",offset:40,layout:{kind:"scalar",type:"f32"}},{name:"offset",offset:44,layout:{kind:"scalar",type:"f32"}},{name:"automatic",offset:48,layout:{kind:"scalar",type:"u32"}},{name:"xParameter",offset:52,layout:{kind:"scalar",type:"u32"}},{name:"parameterRange",offset:56,layout:{kind:"scalar",type:"f32"}},{name:"dataBounds",offset:64,layout:{kind:"vector",size:4,type:"f32"}},{name:"baseline",offset:80,layout:{kind:"scalar",type:"f32"}},{name:"capSize",offset:84,layout:{kind:"scalar",type:"f32"}},{name:"where",offset:88,layout:{kind:"scalar",type:"u32"}}]}},{name:"points",emitted:"points",emittedGlsl:"points",space:"storage",group:0,binding:2,access:"read",type:"array<f32>",resource:{resourceKind:"storage-buffer",glslDataTexture:"r32f"},stages:["fragment"],rule:"std430",layout:{kind:"array",length:null,stride:4,element:{kind:"scalar",type:"f32"}},dataTexture:{format:"r32float",lanes:1}},{name:"text",emitted:"text",emittedGlsl:"text",space:"uniform",group:0,binding:3,type:"struct:TextUniforms",resource:{resourceKind:"uniform-buffer",glslBlock:"text_block_",structName:"TextUniforms",structEmitted:"TextUniforms"},stages:["vertex","fragment"],rule:"std140",layout:{kind:"struct",size:80,fields:[{name:"color",offset:0,layout:{kind:"vector",size:4,type:"f32"}},{name:"box",offset:16,layout:{kind:"vector",size:4,type:"f32"}},{name:"anchor",offset:32,layout:{kind:"vector",size:4,type:"f32"}},{name:"offset",offset:48,layout:{kind:"vector",size:2,type:"f32"}},{name:"target",offset:56,layout:{kind:"vector",size:2,type:"f32"}},{name:"arrow",offset:64,layout:{kind:"vector",size:4,type:"f32"}}]}},{name:"query",emitted:"query",emittedGlsl:"query",space:"uniform",group:0,binding:4,type:"struct:DataPickUniforms",resource:{resourceKind:"uniform-buffer",glslBlock:"query_block_",structName:"DataPickUniforms",structEmitted:"DataPickUniforms"},stages:["fragment"],rule:"std140",layout:{kind:"struct",size:16,fields:[{name:"pixel",offset:0,layout:{kind:"vector",size:2,type:"f32"}},{name:"radius",offset:8,layout:{kind:"scalar",type:"f32"}},{name:"series",offset:12,layout:{kind:"scalar",type:"u32"}}]}},{name:"field",emitted:"field",emittedGlsl:"field",space:"uniform",group:0,binding:5,type:"struct:FieldUniforms",resource:{resourceKind:"uniform-buffer",glslBlock:"field_block_",structName:"FieldUniforms",structEmitted:"FieldUniforms"},stages:["fragment"],rule:"std140",layout:{kind:"struct",size:64,fields:[{name:"bounds",offset:0,layout:{kind:"vector",size:4,type:"f32"}},{name:"range",offset:16,layout:{kind:"vector",size:2,type:"f32"}},{name:"shape",offset:24,layout:{kind:"vector",size:2,type:"u32"}},{name:"palette",offset:32,layout:{kind:"scalar",type:"u32"}},{name:"origin",offset:36,layout:{kind:"scalar",type:"u32"}},{name:"mode",offset:40,layout:{kind:"scalar",type:"u32"}},{name:"interpolation",offset:44,layout:{kind:"scalar",type:"u32"}},{name:"alpha",offset:48,layout:{kind:"scalar",type:"f32"}},{name:"levels",offset:52,layout:{kind:"scalar",type:"u32"}},{name:"lineWidth",offset:56,layout:{kind:"scalar",type:"f32"}}]}},{name:"glyphAtlas",emitted:"glyphAtlas",emittedGlsl:"glyphAtlas",space:"uniform",group:0,binding:6,type:"texture_2d<f32>",resource:{resourceKind:"texture",textureDim:"2d",textureElem:"f32",sampleType:"unfilterable-float"},stages:["fragment"]},{name:"font",emitted:"font",emittedGlsl:"font",space:"uniform",group:0,binding:7,type:"struct:FontUniforms",resource:{resourceKind:"uniform-buffer",glslBlock:"font_block_",structName:"FontUniforms",structEmitted:"FontUniforms"},stages:["fragment"],rule:"std140",layout:{kind:"struct",size:16,fields:[{name:"pixelRatio",offset:0,layout:{kind:"scalar",type:"f32"}}]}}],entries:[{name:"surfaceVertex",emitted:"surfaceVertex",stage:"vertex",inputs:[{name:"i",emitted:"i",type:"u32",builtin:"vertex_index"}],outputs:[{name:"position",emitted:"position",type:"vec4<f32>",builtin:"position"},{name:"uv",emitted:"uv",type:"vec2<f32>",location:0,interpolate:["perspective","center"],emittedGlsl:"uv"}],bindings:[],line:{file:"shaders/data.shade.ts",line:74}},{name:"axesFragment",emitted:"axesFragment",stage:"fragment",inputs:[{name:"position",emitted:"position",type:"vec4<f32>",builtin:"position"},{name:"uv",emitted:"uv",type:"vec2<f32>",location:0,interpolate:["perspective","center"],emittedGlsl:"uv"}],outputs:[{name:"_ret",emitted:"_ret",type:"vec4<f32>",location:0}],bindings:[{name:"u",writes:!1},{name:"glyphAtlas",writes:!1},{name:"font",writes:!1}],line:{file:"shaders/data.shade.ts",line:81}},{name:"seriesFragment",emitted:"seriesFragment",stage:"fragment",inputs:[{name:"position",emitted:"position",type:"vec4<f32>",builtin:"position"},{name:"uv",emitted:"uv",type:"vec2<f32>",location:0,interpolate:["perspective","center"],emittedGlsl:"uv"}],outputs:[{name:"_ret",emitted:"_ret",type:"vec4<f32>",location:0}],bindings:[{name:"u",writes:!1},{name:"s",writes:!1},{name:"points",writes:!1},{name:"font",writes:!1}],line:{file:"shaders/data.shade.ts",line:310}},{name:"pickFragment",emitted:"pickFragment",stage:"fragment",inputs:[{name:"position",emitted:"position",type:"vec4<f32>",builtin:"position"},{name:"uv",emitted:"uv",type:"vec2<f32>",location:0,interpolate:["perspective","center"],emittedGlsl:"uv"}],outputs:[{name:"_ret",emitted:"_ret",type:"vec4<u32>",location:0}],bindings:[{name:"u",writes:!1},{name:"s",writes:!1},{name:"points",writes:!1},{name:"query",writes:!1},{name:"font",writes:!1}],line:{file:"shaders/data.shade.ts",line:317}},{name:"textVertex",emitted:"textVertex",stage:"vertex",inputs:[{name:"origin",emitted:"origin",type:"vec2<f32>",location:0},{name:"info",emitted:"info",type:"vec3<f32>",location:1},{name:"unit",emitted:"unit",type:"vec2<f32>",location:2}],outputs:[{name:"position",emitted:"position",type:"vec4<f32>",builtin:"position"},{name:"local",emitted:"local",type:"vec2<f32>",location:0,interpolate:["perspective","center"],emittedGlsl:"local"},{name:"code",emitted:"code",type:"u32",location:1,interpolate:["flat","first"],emittedGlsl:"code"},{name:"size",emitted:"size",type:"f32",location:2,interpolate:["perspective","center"],emittedGlsl:"size"}],bindings:[{name:"u",writes:!1},{name:"text",writes:!1}],vertex:{arrayStride:28,attributes:[{name:"origin",emitted:"origin",emittedGlsl:"a_origin",location:0,offset:0,format:"float32x2",type:"vec2<f32>"},{name:"info",emitted:"info",emittedGlsl:"a_info",location:1,offset:8,format:"float32x3",type:"vec3<f32>"},{name:"unit",emitted:"unit",emittedGlsl:"a_unit",location:2,offset:20,format:"float32x2",type:"vec2<f32>"}]},line:{file:"shaders/data.shade.ts",line:325}},{name:"textFragment",emitted:"textFragment",stage:"fragment",inputs:[{name:"position",emitted:"position",type:"vec4<f32>",builtin:"position"},{name:"local",emitted:"local",type:"vec2<f32>",location:0,interpolate:["perspective","center"],emittedGlsl:"local"},{name:"code",emitted:"code",type:"u32",location:1,interpolate:["flat","first"],emittedGlsl:"code"},{name:"size",emitted:"size",type:"f32",location:2,interpolate:["perspective","center"],emittedGlsl:"size"}],outputs:[{name:"_ret",emitted:"_ret",type:"vec4<f32>",location:0}],bindings:[{name:"u",writes:!1},{name:"text",writes:!1},{name:"glyphAtlas",writes:!1},{name:"font",writes:!1}],line:{file:"shaders/data.shade.ts",line:331}},{name:"labelPlateFragment",emitted:"labelPlateFragment",stage:"fragment",inputs:[{name:"position",emitted:"position",type:"vec4<f32>",builtin:"position"},{name:"uv",emitted:"uv",type:"vec2<f32>",location:0,interpolate:["perspective","center"],emittedGlsl:"uv"}],outputs:[{name:"_ret",emitted:"_ret",type:"vec4<f32>",location:0}],bindings:[{name:"u",writes:!1},{name:"text",writes:!1},{name:"font",writes:!1}],line:{file:"shaders/data.shade.ts",line:337}},{name:"fieldFragment",emitted:"fieldFragment",stage:"fragment",inputs:[{name:"position",emitted:"position",type:"vec4<f32>",builtin:"position"},{name:"uv",emitted:"uv",type:"vec2<f32>",location:0,interpolate:["perspective","center"],emittedGlsl:"uv"}],outputs:[{name:"_ret",emitted:"_ret",type:"vec4<f32>",location:0}],bindings:[{name:"u",writes:!1},{name:"points",writes:!1},{name:"field",writes:!1},{name:"font",writes:!1}],line:{file:"shaders/data.shade.ts",line:398}},{name:"fieldPickFragment",emitted:"fieldPickFragment",stage:"fragment",inputs:[{name:"position",emitted:"position",type:"vec4<f32>",builtin:"position"},{name:"uv",emitted:"uv",type:"vec2<f32>",location:0,interpolate:["perspective","center"],emittedGlsl:"uv"}],outputs:[{name:"_ret",emitted:"_ret",type:"vec4<u32>",location:0}],bindings:[{name:"u",writes:!1},{name:"points",writes:!1},{name:"query",writes:!1},{name:"field",writes:!1}],line:{file:"shaders/data.shade.ts",line:410}},{name:"colorBarFragment",emitted:"colorBarFragment",stage:"fragment",inputs:[{name:"position",emitted:"position",type:"vec4<f32>",builtin:"position"},{name:"uv",emitted:"uv",type:"vec2<f32>",location:0,interpolate:["perspective","center"],emittedGlsl:"uv"}],outputs:[{name:"_ret",emitted:"_ret",type:"vec4<f32>",location:0}],bindings:[{name:"u",writes:!1},{name:"points",writes:!1},{name:"field",writes:!1},{name:"glyphAtlas",writes:!1},{name:"font",writes:!1}],line:{file:"shaders/data.shade.ts",line:420}},{name:"annotationFragment",emitted:"annotationFragment",stage:"fragment",inputs:[{name:"position",emitted:"position",type:"vec4<f32>",builtin:"position"},{name:"uv",emitted:"uv",type:"vec2<f32>",location:0,interpolate:["perspective","center"],emittedGlsl:"uv"}],outputs:[{name:"_ret",emitted:"_ret",type:"vec4<f32>",location:0}],bindings:[{name:"u",writes:!1},{name:"text",writes:!1},{name:"font",writes:!1}],line:{file:"shaders/data.shade.ts",line:455}}],structs:[{name:"FontUniforms",emitted:"FontUniforms",fields:[{name:"pixelRatio",emitted:"pixelRatio",type:"f32"}],uniform:{name:"FontUniforms",emitted:"FontUniforms",size:16,align:16,fields:[{name:"pixelRatio",emitted:"pixelRatio",type:"f32",offset:0,align:4,size:4,shape:{kind:"scalar",type:"f32"}}]},storage:{name:"FontUniforms",emitted:"FontUniforms",size:4,align:4,fields:[{name:"pixelRatio",emitted:"pixelRatio",type:"f32",offset:0,align:4,size:4,shape:{kind:"scalar",type:"f32"}}]}},{name:"NumberFormat",emitted:"NumberFormat",fields:[{name:"value",emitted:"value",type:"f32"},{name:"negative",emitted:"negative",type:"bool"},{name:"scientific",emitted:"scientific",type:"bool"},{name:"decimals",emitted:"decimals",type:"i32"},{name:"digits",emitted:"digits",type:"i32"},{name:"exponent",emitted:"exponent",type:"i32"},{name:"length",emitted:"length",type:"i32"}]},{name:"DataUniforms",emitted:"DataUniforms",fields:[{name:"resolution",emitted:"resolution",type:"vec2<f32>"},{name:"lower",emitted:"lower",type:"vec2<f32>"},{name:"span",emitted:"span",type:"vec2<f32>"},{name:"logarithmic",emitted:"logarithmic",type:"vec2<f32>"},{name:"grid",emitted:"grid",type:"f32"},{name:"labelStyle",emitted:"labelStyle",type:"vec4<f32>"},{name:"layer",emitted:"layer",type:"f32"},{name:"background",emitted:"background",type:"vec4<f32>"},{name:"legend",emitted:"legend",type:"vec4<f32>"},{name:"focus",emitted:"focus",type:"f32"}],uniform:{name:"DataUniforms",emitted:"DataUniforms",size:128,align:16,fields:[{name:"resolution",emitted:"resolution",type:"vec2<f32>",offset:0,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"lower",emitted:"lower",type:"vec2<f32>",offset:8,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"span",emitted:"span",type:"vec2<f32>",offset:16,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"logarithmic",emitted:"logarithmic",type:"vec2<f32>",offset:24,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"grid",emitted:"grid",type:"f32",offset:32,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"labelStyle",emitted:"labelStyle",type:"vec4<f32>",offset:48,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"layer",emitted:"layer",type:"f32",offset:64,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"background",emitted:"background",type:"vec4<f32>",offset:80,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"legend",emitted:"legend",type:"vec4<f32>",offset:96,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"focus",emitted:"focus",type:"f32",offset:112,align:4,size:4,shape:{kind:"scalar",type:"f32"}}]},storage:{name:"DataUniforms",emitted:"DataUniforms",size:128,align:16,fields:[{name:"resolution",emitted:"resolution",type:"vec2<f32>",offset:0,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"lower",emitted:"lower",type:"vec2<f32>",offset:8,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"span",emitted:"span",type:"vec2<f32>",offset:16,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"logarithmic",emitted:"logarithmic",type:"vec2<f32>",offset:24,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"grid",emitted:"grid",type:"f32",offset:32,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"labelStyle",emitted:"labelStyle",type:"vec4<f32>",offset:48,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"layer",emitted:"layer",type:"f32",offset:64,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"background",emitted:"background",type:"vec4<f32>",offset:80,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"legend",emitted:"legend",type:"vec4<f32>",offset:96,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"focus",emitted:"focus",type:"f32",offset:112,align:4,size:4,shape:{kind:"scalar",type:"f32"}}]}},{name:"SeriesUniforms",emitted:"SeriesUniforms",fields:[{name:"color",emitted:"color",type:"vec4<f32>"},{name:"kind",emitted:"kind",type:"f32"},{name:"width",emitted:"width",type:"f32"},{name:"dash",emitted:"dash",type:"f32"},{name:"marker",emitted:"marker",type:"f32"},{name:"count",emitted:"count",type:"u32"},{name:"ordered",emitted:"ordered",type:"u32"},{name:"period",emitted:"period",type:"f32"},{name:"offset",emitted:"offset",type:"f32"},{name:"automatic",emitted:"automatic",type:"u32"},{name:"xParameter",emitted:"xParameter",type:"u32"},{name:"parameterRange",emitted:"parameterRange",type:"f32"},{name:"dataBounds",emitted:"dataBounds",type:"vec4<f32>"},{name:"baseline",emitted:"baseline",type:"f32"},{name:"capSize",emitted:"capSize",type:"f32"},{name:"where",emitted:"where_",type:"u32"}],uniform:{name:"SeriesUniforms",emitted:"SeriesUniforms",size:96,align:16,fields:[{name:"color",emitted:"color",type:"vec4<f32>",offset:0,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"kind",emitted:"kind",type:"f32",offset:16,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"width",emitted:"width",type:"f32",offset:20,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"dash",emitted:"dash",type:"f32",offset:24,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"marker",emitted:"marker",type:"f32",offset:28,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"count",emitted:"count",type:"u32",offset:32,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"ordered",emitted:"ordered",type:"u32",offset:36,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"period",emitted:"period",type:"f32",offset:40,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"offset",emitted:"offset",type:"f32",offset:44,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"automatic",emitted:"automatic",type:"u32",offset:48,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"xParameter",emitted:"xParameter",type:"u32",offset:52,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"parameterRange",emitted:"parameterRange",type:"f32",offset:56,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"dataBounds",emitted:"dataBounds",type:"vec4<f32>",offset:64,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"baseline",emitted:"baseline",type:"f32",offset:80,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"capSize",emitted:"capSize",type:"f32",offset:84,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"where",emitted:"where_",type:"u32",offset:88,align:4,size:4,shape:{kind:"scalar",type:"u32"}}]},storage:{name:"SeriesUniforms",emitted:"SeriesUniforms",size:96,align:16,fields:[{name:"color",emitted:"color",type:"vec4<f32>",offset:0,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"kind",emitted:"kind",type:"f32",offset:16,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"width",emitted:"width",type:"f32",offset:20,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"dash",emitted:"dash",type:"f32",offset:24,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"marker",emitted:"marker",type:"f32",offset:28,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"count",emitted:"count",type:"u32",offset:32,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"ordered",emitted:"ordered",type:"u32",offset:36,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"period",emitted:"period",type:"f32",offset:40,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"offset",emitted:"offset",type:"f32",offset:44,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"automatic",emitted:"automatic",type:"u32",offset:48,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"xParameter",emitted:"xParameter",type:"u32",offset:52,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"parameterRange",emitted:"parameterRange",type:"f32",offset:56,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"dataBounds",emitted:"dataBounds",type:"vec4<f32>",offset:64,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"baseline",emitted:"baseline",type:"f32",offset:80,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"capSize",emitted:"capSize",type:"f32",offset:84,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"where",emitted:"where_",type:"u32",offset:88,align:4,size:4,shape:{kind:"scalar",type:"u32"}}]}},{name:"TextUniforms",emitted:"TextUniforms",fields:[{name:"color",emitted:"color",type:"vec4<f32>"},{name:"box",emitted:"box",type:"vec4<f32>"},{name:"anchor",emitted:"anchor",type:"vec4<f32>"},{name:"offset",emitted:"offset",type:"vec2<f32>"},{name:"target",emitted:"target_",type:"vec2<f32>"},{name:"arrow",emitted:"arrow",type:"vec4<f32>"}],uniform:{name:"TextUniforms",emitted:"TextUniforms",size:80,align:16,fields:[{name:"color",emitted:"color",type:"vec4<f32>",offset:0,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"box",emitted:"box",type:"vec4<f32>",offset:16,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"anchor",emitted:"anchor",type:"vec4<f32>",offset:32,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"offset",emitted:"offset",type:"vec2<f32>",offset:48,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"target",emitted:"target_",type:"vec2<f32>",offset:56,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"arrow",emitted:"arrow",type:"vec4<f32>",offset:64,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}}]},storage:{name:"TextUniforms",emitted:"TextUniforms",size:80,align:16,fields:[{name:"color",emitted:"color",type:"vec4<f32>",offset:0,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"box",emitted:"box",type:"vec4<f32>",offset:16,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"anchor",emitted:"anchor",type:"vec4<f32>",offset:32,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"offset",emitted:"offset",type:"vec2<f32>",offset:48,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"target",emitted:"target_",type:"vec2<f32>",offset:56,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"arrow",emitted:"arrow",type:"vec4<f32>",offset:64,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}}]}},{name:"Surface",emitted:"Surface",fields:[{name:"position",emitted:"position",type:"vec4<f32>"},{name:"uv",emitted:"uv",type:"vec2<f32>"}]},{name:"Letter",emitted:"Letter",fields:[{name:"position",emitted:"position",type:"vec4<f32>"},{name:"local",emitted:"local",type:"vec2<f32>"},{name:"code",emitted:"code",type:"u32"},{name:"size",emitted:"size",type:"f32"}]},{name:"DataHit",emitted:"DataHit",fields:[{name:"distance",emitted:"distance",type:"f32"},{name:"index",emitted:"index",type:"u32"}],uniform:{name:"DataHit",emitted:"DataHit",size:16,align:16,fields:[{name:"distance",emitted:"distance",type:"f32",offset:0,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"index",emitted:"index",type:"u32",offset:4,align:4,size:4,shape:{kind:"scalar",type:"u32"}}]},storage:{name:"DataHit",emitted:"DataHit",size:8,align:4,fields:[{name:"distance",emitted:"distance",type:"f32",offset:0,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"index",emitted:"index",type:"u32",offset:4,align:4,size:4,shape:{kind:"scalar",type:"u32"}}]}},{name:"DataPickUniforms",emitted:"DataPickUniforms",fields:[{name:"pixel",emitted:"pixel",type:"vec2<f32>"},{name:"radius",emitted:"radius",type:"f32"},{name:"series",emitted:"series",type:"u32"}],uniform:{name:"DataPickUniforms",emitted:"DataPickUniforms",size:16,align:16,fields:[{name:"pixel",emitted:"pixel",type:"vec2<f32>",offset:0,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"radius",emitted:"radius",type:"f32",offset:8,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"series",emitted:"series",type:"u32",offset:12,align:4,size:4,shape:{kind:"scalar",type:"u32"}}]},storage:{name:"DataPickUniforms",emitted:"DataPickUniforms",size:16,align:8,fields:[{name:"pixel",emitted:"pixel",type:"vec2<f32>",offset:0,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"radius",emitted:"radius",type:"f32",offset:8,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"series",emitted:"series",type:"u32",offset:12,align:4,size:4,shape:{kind:"scalar",type:"u32"}}]}},{name:"FieldUniforms",emitted:"FieldUniforms",fields:[{name:"bounds",emitted:"bounds",type:"vec4<f32>"},{name:"range",emitted:"range",type:"vec2<f32>"},{name:"shape",emitted:"shape",type:"vec2<u32>"},{name:"palette",emitted:"palette",type:"u32"},{name:"origin",emitted:"origin",type:"u32"},{name:"mode",emitted:"mode",type:"u32"},{name:"interpolation",emitted:"interpolation",type:"u32"},{name:"alpha",emitted:"alpha",type:"f32"},{name:"levels",emitted:"levels",type:"u32"},{name:"lineWidth",emitted:"lineWidth",type:"f32"}],uniform:{name:"FieldUniforms",emitted:"FieldUniforms",size:64,align:16,fields:[{name:"bounds",emitted:"bounds",type:"vec4<f32>",offset:0,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"range",emitted:"range",type:"vec2<f32>",offset:16,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"shape",emitted:"shape",type:"vec2<u32>",offset:24,align:8,size:8,shape:{kind:"vector",type:"u32",size:2}},{name:"palette",emitted:"palette",type:"u32",offset:32,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"origin",emitted:"origin",type:"u32",offset:36,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"mode",emitted:"mode",type:"u32",offset:40,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"interpolation",emitted:"interpolation",type:"u32",offset:44,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"alpha",emitted:"alpha",type:"f32",offset:48,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"levels",emitted:"levels",type:"u32",offset:52,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"lineWidth",emitted:"lineWidth",type:"f32",offset:56,align:4,size:4,shape:{kind:"scalar",type:"f32"}}]},storage:{name:"FieldUniforms",emitted:"FieldUniforms",size:64,align:16,fields:[{name:"bounds",emitted:"bounds",type:"vec4<f32>",offset:0,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"range",emitted:"range",type:"vec2<f32>",offset:16,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"shape",emitted:"shape",type:"vec2<u32>",offset:24,align:8,size:8,shape:{kind:"vector",type:"u32",size:2}},{name:"palette",emitted:"palette",type:"u32",offset:32,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"origin",emitted:"origin",type:"u32",offset:36,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"mode",emitted:"mode",type:"u32",offset:40,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"interpolation",emitted:"interpolation",type:"u32",offset:44,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"alpha",emitted:"alpha",type:"f32",offset:48,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"levels",emitted:"levels",type:"u32",offset:52,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"lineWidth",emitted:"lineWidth",type:"f32",offset:56,align:4,size:4,shape:{kind:"scalar",type:"f32"}}]}},{name:"FieldSample",emitted:"FieldSample",fields:[{name:"value",emitted:"value",type:"f32"},{name:"valid",emitted:"valid",type:"bool"},{name:"index",emitted:"index",type:"u32"},{name:"gradient",emitted:"gradient",type:"vec2<f32>"}]}],overrides:[],features:[],gl:{vertices:{surfaceVertex:{vertex:`#version 300 es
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
`,blocks:{},samplers:{}},textVertex:{vertex:`#version 300 es
precision highp float;
precision highp int;

struct DataUniforms {
  vec2 resolution;
  vec2 lower;
  vec2 span;
  vec2 logarithmic;
  float grid;
  vec4 labelStyle;
  float layer;
  vec4 background;
  vec4 legend;
  float focus;
};

struct TextUniforms {
  vec4 color;
  vec4 box;
  vec4 anchor;
  vec2 offset;
  vec2 target;
  vec4 arrow;
};

struct Letter {
  vec4 position;
  vec2 local;
  uint code;
  float size;
};
layout(std140) uniform u_block_ {
  DataUniforms u;
};

layout(std140) uniform text_block_ {
  TextUniforms text;
};
uint _f2u(float x) {
  return uint(mix(clamp(x, 0.0, 4294967040.0), 0.0, isnan(x)));
}
vec2 extent() {
  return max((u.resolution - vec2(100.0, 104.0)), vec2(1.0));
}

vec2 pixelPoint(vec2 p) {
  vec2 q = vec2(mix(p.x, (log2(max(p.x, 1e-30)) / 3.321928094887362), (u.logarithmic.x > 0.0)), mix(p.y, (log2(max(p.y, 1e-30)) / 3.321928094887362), (u.logarithmic.y > 0.0)));
  vec2 position = ((q - u.lower) / u.span);
  return (vec2(76.0, 42.0) + (vec2(position.x, (1.0 - position.y)) * extent()));
}

vec2 textPoint(vec2 p) {
  if ((text.anchor.z == 0.0)) {
    return p;
  }
  float c = cos(text.anchor.w);
  float sine = sin(text.anchor.w);
  return ((pixelPoint(text.anchor.xy) + text.offset) + vec2(((c * p.x) + (sine * p.y)), (((-sine) * p.x) + (c * p.y))));
}
layout(location = 0) in vec2 a_origin;
layout(location = 1) in vec3 a_info;
layout(location = 2) in vec2 a_unit;
out vec2 local;
flat out uint code;
out float size;

Letter textVertex_impl(vec2 origin, vec3 info, vec2 unit) {
  float size = info.y;
  vec2 local = ((unit * vec2(20.0, 24.0)) * (size * 0.0625));
  vec2 p = textPoint((origin + mix(local, vec2(local.y, (-local.x)), bvec2((info.z > 0.0)))));
  return Letter(vec4((((p.x / u.resolution.x) * 2.0) - 1.0), (1.0 - ((p.y / u.resolution.y) * 2.0)), 0.0, 1.0), local, _f2u(info.x), size);
}

void main() {
  Letter _out = textVertex_impl(a_origin, a_info, a_unit);
  gl_Position = _out.position;
  local = _out.local;
  code = _out.code;
  size = _out.size;
}
`,blocks:{u:"u_block_",text:"text_block_"},samplers:{}}},draws:{axesFragment:{fragment:`#version 300 es
precision highp float;
precision highp int;

struct FontUniforms {
  float pixelRatio;
};

struct NumberFormat {
  float value;
  bool negative;
  bool scientific;
  int decimals;
  int digits;
  int exponent;
  int length;
};

struct DataUniforms {
  vec2 resolution;
  vec2 lower;
  vec2 span;
  vec2 logarithmic;
  float grid;
  vec4 labelStyle;
  float layer;
  vec4 background;
  vec4 legend;
  float focus;
};

struct Surface {
  vec4 position;
  vec2 uv;
};
layout(std140) uniform u_block_ {
  DataUniforms u;
};

uniform sampler2D glyphAtlas;

layout(std140) uniform font_block_ {
  FontUniforms font;
};
int _irem(int a, int b) {
  int d = (b == 0 || (a == int(0x80000000u) && b == -1)) ? 1 : b;
  return a - (a / d) * d;
}

int _f2i(float x) {
  return int(mix(clamp(x, -2147483648.0, 2147483520.0), 0.0, isnan(x)));
}

ivec2 _f2i(vec2 x) {
  return ivec2(_f2i(x.x), _f2i(x.y));
}
float _smoothstep_f32(float lo, float hi, float x) {
  return ((lo == hi) ? float((x > lo)) : smoothstep(lo, hi, x));
}

float tickMark(vec2 pixel, vec2 center, vec2 tangent, float halfLength, float width) {
  if (((width <= 0.0) || (halfLength <= 0.0))) {
    return 0.0;
  }
  vec2 delta = (pixel - center);
  vec2 normal = vec2((-tangent.y), tangent.x);
  vec2 q = (abs(vec2(dot(delta, tangent), dot(delta, normal))) - vec2((width * 0.5), halfLength));
  float distance_ = (length(max(q, vec2(0.0))) + min(max(q.x, q.y), 0.0));
  float aa = ((1.0 / max(font.pixelRatio, 0.0001)) * 0.5);
  return (1.0 - _smoothstep_f32((-aa), aa, distance_));
}

vec2 glyphLayers(vec2 p, int code, float fontSize, float halo) {
  int _i0ret = 0;
  bool _cse0 = (code >= 32);
  int _cse1 = (code - 32);
  if ((_cse0 && (code < 256))) {
    _i0ret = _cse1;
  } else {
    if (((code >= 880) && (code < 1024))) {
      _i0ret = ((224 + code) - 880);
    } else {
      if (((code >= 12592) && (code < 12688))) {
        _i0ret = ((368 + code) - 12592);
      } else {
        _i0ret = (((code >= 44032) && (code <= 55203)) ? ((464 + code) - 44032) : (((code >= 8192) && (code < 8960)) ? ((11636 + code) - 8192) : 12404));
      }
    }
  }
  int index = _i0ret;
  float _cse2 = (fontSize * font.pixelRatio);
  float referenceSize = 24.0;
  vec2 cell = vec2(30.0, 36.0);
  ivec2 origin = ivec2((_irem(index, 132) * 30), ((index / 132) * 36));
  if ((_cse0 && (code < 128))) {
    if ((_cse2 <= 14.0)) {
      referenceSize = 12.0;
      cell = vec2(15.0, 18.0);
      origin = ivec2((_cse1 * 15), 3384);
    } else if ((_cse2 > 28.0)) {
      referenceSize = 48.0;
      cell = vec2(60.0, 72.0);
      origin = ivec2((_irem(_cse1, 66) * 60), (3402 + ((_cse1 / 66) * 72)));
    }
  }
  vec2 q = ((p * (referenceSize / fontSize)) - vec2(0.5));
  if (((((q.x < 0.0) || (q.y < 0.0)) || (q.x >= (cell.x - 1.0))) || (q.y >= (cell.y - 1.0)))) {
    return vec2(0.0);
  }
  ivec2 base = _f2i(floor(q));
  vec2 t = fract(q);
  ivec2 _gv0 = (origin + base);
  float a = texelFetch(glyphAtlas, _gv0, int(0u)).r;
  float b = texelFetch(glyphAtlas, (_gv0 + ivec2(1, 0)), int(0u)).r;
  float c = texelFetch(glyphAtlas, (_gv0 + ivec2(0, 1)), int(0u)).r;
  float d = texelFetch(glyphAtlas, (_gv0 + ivec2(1, 1)), int(0u)).r;
  float distance_ = mix(mix(a, b, t.x), mix(c, d, t.x), t.y);
  float width = max((2.52 / max(_cse2, 1.0)), 0.003921568859368563);
  float fill = _smoothstep_f32((0.75 - width), (0.75 + width), distance_);
  float outerEdge = (0.75 - ((min(halo, (fontSize * 0.1)) * 3.0) / fontSize));
  return vec2(fill, _smoothstep_f32((outerEdge - width), (outerEdge + width), distance_));
}

NumberFormat numberFormat(float input_, float spacing) {
  float _cse1 = abs(spacing);
  float value = mix(input_, 0.0, (abs(input_) < (_cse1 * 0.0001)));
  float magnitude = abs(value);
  int exponent = _f2i(floor((log2(max(magnitude, 1e-30)) / 3.321928094887362)));
  bool scientific = ((magnitude > 0.0) && ((exponent >= 5) || (exponent < -3)));
  float _cse0 = log2(max(_cse1, 1e-30));
  int decimals = _f2i(clamp(ceil(((-_cse0) / 3.321928094887362)), 0.0, 6.0));
  int digits = 1;
  if (scientific) {
    float _gv0 = float(exponent);
    decimals = _f2i(clamp(ceil((_gv0 - (_cse0 / 3.321928094887362))), 0.0, 6.0));
    float scale = pow(10.0, float(decimals));
    magnitude = floor((((magnitude / pow(10.0, _gv0)) * scale) + 0.5));
    bool _ifc0 = (magnitude >= (10.0 * scale));
    magnitude = mix(magnitude, scale, _ifc0);
    exponent = (_ifc0 ? (exponent + 1) : exponent);
  } else {
    float _gv1 = pow(10.0, float(decimals));
    magnitude = floor(((magnitude * _gv1) + 0.5));
    digits = (_f2i(floor((log2(max(floor((magnitude / _gv1)), 1.0)) / 3.321928094887362))) + 1);
  }
  for (int i = 0; (i < 6); i = (i + 1)) {
    bool _ifc1 = ((decimals > 0) && (abs((magnitude - (floor((magnitude / 10.0)) * 10.0))) < 0.01));
    magnitude = mix(magnitude, (magnitude / 10.0), _ifc1);
    decimals = (_ifc1 ? (decimals - 1) : decimals);
  }
  bool negative = (value < 0.0);
  int length_ = (scientific ? ((5 + ((decimals > 0) ? (1 + decimals) : 0)) + (negative ? 1 : 0)) : ((digits + ((decimals > 0) ? (1 + decimals) : 0)) + (negative ? 1 : 0)));
  return NumberFormat(magnitude, negative, scientific, decimals, digits, exponent, length_);
}

vec2 tickNumberLayers(vec2 p, float value, float spacing, float align, float fontSize, float halo) {
  NumberFormat n = numberFormat(value, spacing);
  float advance = (fontSize * 0.625);
  vec2 offset = (p + vec2(((float(n.length) * advance) * align), 0.0));
  vec2 _cse0 = vec2(0.0);
  if (((offset.y < 0.0) || (offset.y > (fontSize * 1.5)))) {
    return _cse0;
  }
  int column = _f2i(floor((offset.x / advance)));
  float atlasBearing = (fontSize * 0.125);
  vec2 coverage = _cse0;
  for (int neighbor = -1; (neighbor <= 1); neighbor = (neighbor + 1)) {
    int index = (column + neighbor);
    if (((index >= 0) && (index < n.length))) {
      vec2 local = vec2(((offset.x - (float(index) * advance)) + atlasBearing), offset.y);
      int _i1ret = 0;
      int _i1_i = index;
      if ((n.negative && (_i1_i == 0))) {
        _i1ret = 45;
      } else {
        _i1_i = (_i1_i - (n.negative ? 1 : 0));
        if (n.scientific) {
          bool _gv0 = (n.decimals > 0);
          int _i1_mantissaLength = (1 + (_gv0 ? (1 + n.decimals) : 0));
          if ((_i1_i < _i1_mantissaLength)) {
            if ((_gv0 && (_i1_i == 1))) {
              _i1ret = 46;
            } else {
              int _i1_digit = (_i1_i - ((_i1_i > 1) ? 1 : 0));
              _i1ret = (48 + _irem(_f2i(floor((n.value / pow(10.0, float((n.decimals - _i1_digit)))))), 10));
            }
          } else {
            int _i1_suffix = (_i1_i - _i1_mantissaLength);
            if ((_i1_suffix == 0)) {
              _i1ret = 101;
            } else {
              if ((_i1_suffix == 1)) {
                _i1ret = ((n.exponent < 0) ? 45 : 43);
              } else {
                _i1ret = ((_i1_suffix == 2) ? (48 + (abs(n.exponent) / 10)) : (48 + _irem(abs(n.exponent), 10)));
              }
            }
          }
        } else {
          if (((n.decimals > 0) && (_i1_i == n.digits))) {
            _i1ret = 46;
          } else {
            int _i1_digit_1 = (_i1_i - ((_i1_i > n.digits) ? 1 : 0));
            _i1ret = (48 + _irem(_f2i(floor((n.value / pow(10.0, float((((n.digits + n.decimals) - _i1_digit_1) - 1)))))), 10));
          }
        }
      }
      coverage = max(coverage, glyphLayers(local, _i1ret, fontSize, halo));
    }
  }
  return coverage;
}

float numberWidth(float value, float spacing, float size) {
  return ((float(numberFormat(value, spacing).length) * size) * 0.625);
}

vec3 tickLevels(float raw) {
  float safe = max(raw, 1e-25);
  float unit = pow(10.0, floor((log2(safe) / 3.321928094887362)));
  bool _gv0 = (safe < (unit * 2.0));
  float fine = mix(mix((unit * 5.0), (unit * 2.0), (safe < (unit * 5.0))), unit, _gv0);
  float coarse = mix(mix((unit * 10.0), (unit * 5.0), (safe < (unit * 5.0))), (unit * 2.0), _gv0);
  float phase = (log2((safe / fine)) / log2((coarse / fine)));
  return vec3(fine, coarse, (1.0 - smoothstep(0.0, 1.0, phase)));
}

float tickOpacity(float value, vec3 levels) {
  float multiple = (value / levels.y);
  return mix(levels.z, 1.0, (abs((multiple - floor((multiple + 0.5)))) < 0.001));
}

float _flow3_shared(vec2 _flow0_input, float _flow1_input, float _flow2_input) {
  return ((length(max(_flow0_input, vec2(0.0))) + min(max(_flow1_input, _flow2_input), 0.0)) - 3.0);
}

float numberPlate(vec2 p, float value, float spacing, float align, float size) {
  float width = numberWidth(value, spacing, size);
  vec2 center = vec2((width * (0.5 - align)), (size * 0.76));
  vec2 half_ = vec2(((width * 0.5) + 3.5), ((size * 0.55) + 2.0));
  vec2 q = ((abs((p - center)) - half_) + vec2(3.0));
  float distance_ = _flow3_shared(q, q.x, q.y);
  float _cse0 = (1.0 / max(font.pixelRatio, 0.0001));
  return (1.0 - _smoothstep_f32(((-_cse0) * 0.5), (_cse0 * 0.5), distance_));
}

float coarseTickOpacity(float value, vec3 levels) {
  float multiple = (value / levels.x);
  return mix((1.0 - levels.z), 1.0, (abs((multiple - floor((multiple + 0.5)))) < 0.001));
}

vec2 extent() {
  return max((u.resolution - vec2(100.0, 104.0)), vec2(1.0));
}

float line(vec2 p, vec2 a, vec2 b, float radius) {
  vec2 d = (b - a);
  vec2 _cse0 = (p - a);
  float t = clamp((dot(_cse0, d) / max(dot(d, d), 0.00001)), 0.0, 1.0);
  float aa = ((1.0 / max(font.pixelRatio, 0.0001)) * 0.5);
  return (1.0 - _smoothstep_f32(max(0.0, (radius - aa)), (radius + aa), length((_cse0 - (t * d)))));
}
in vec2 uv;
layout(location = 0) out vec4 _ret;

vec4 axesFragment_impl(Surface v) {
  float _licm0 = u.lower.x;
  float _licm1 = u.span.x;
  float _licm2 = u.lower.y;
  float _licm3 = u.span.y;
  bool _licm4 = (u.layer > 0.5);
  vec2 _licm6 = vec2(1.0, 0.0);
  float _licm7 = u.labelStyle.x;
  float _licm8 = u.resolution.x;
  float _licm9 = u.labelStyle.z;
  float _licm10 = u.labelStyle.w;
  vec2 _licm13 = vec2(0.0, 1.0);
  float _licm14 = (u.labelStyle.x * 1.6);
  float _licm15 = (u.labelStyle.x * 2.2);
  float _licm18 = (u.labelStyle.x * 0.75);
  vec2 p = (vec2(v.uv.x, (1.0 - v.uv.y)) * u.resolution);
  vec2 size = extent();
  vec2 lo = vec2(76.0, 42.0);
  vec2 hi = (lo + size);
  bool inside = ((((p.x >= 76.0) && (p.x <= hi.x)) && (p.y >= 42.0)) && (p.y <= hi.y));
  vec2 value = (u.lower + (vec2(((p.x - 76.0) / size.x), (1.0 - ((p.y - 42.0) / size.y))) * u.span));
  float _i3a2 = size.x;
  float _i3a3 = u.logarithmic.x;
  float _i3_rough = (((_licm1 * _licm7) * 4.0) / max(_i3a2, 1.0));
  bool _gv0 = (_i3a3 > 0.0);
  float _i3_low = mix(_licm0, pow(10.0, _licm0), _gv0);
  float _i3_high = mix((_licm0 + _licm1), pow(10.0, (_licm0 + _licm1)), _gv0);
  float _sel0;
  if (_gv0) {
    _sel0 = max((_i3_low * (pow(10.0, min(_i3_rough, 20.0)) - 1.0)), 1e-30);
  } else {
    _sel0 = _i3_rough;
  }
  float _i3_step = _sel0;
  float _i3_gap = max((_licm7 * 3.5), (max(numberWidth(_i3_low, _i3_step, _licm7), numberWidth(_i3_high, _i3_step, _licm7)) + (_licm7 * 1.3)));
  float _i3_raw = ((_licm1 * _i3_gap) / max((_i3a2 * u.labelStyle.y), 1.0));
  _i3_raw = mix(_i3_raw, max(_i3_raw, 1.0), (_gv0 && (_licm1 >= 2.0)));
  vec3 _i3ret = tickLevels(_i3_raw);
  float _i4a2 = size.y;
  float _i4a3 = u.logarithmic.y;
  float _i4_gap = (_licm7 * 2.6);
  float _i4_raw = ((_licm3 * _i4_gap) / max((_i4a2 * u.labelStyle.y), 1.0));
  _i4_raw = mix(_i4_raw, max(_i4_raw, 1.0), ((_i4a3 > 0.0) && (_licm3 >= 2.0)));
  vec3 _i4ret = tickLevels(_i4_raw);
  float grid = 0.0;
  vec3 labels = vec3(0.0);
  vec2 _lc0 = vec2(hi.x, 42.0);
  vec2 _lc1 = vec2(76.0, hi.y);
  float coverage = max(max(line(p, lo, _lc0, 0.5), line(p, lo, _lc1, 0.5)), max(line(p, hi, _lc1, 0.5), line(p, hi, _lc0, 0.5)));
  bool _cse0 = (u.logarithmic.x > 0.0);
  bool _cse1 = (u.logarithmic.y > 0.0);
  for (int level = 0; (level < 2); level = (level + 1)) {
    bool _gv1 = (level == 0);
    vec2 spacing = mix(vec2(_i3ret.y, _i4ret.y), vec2(_i3ret.x, _i4ret.x), bvec2(_gv1));
    vec2 nearest = (floor(((value / spacing) + 0.5)) * spacing);
    vec2 tick = (lo + (vec2(((nearest.x - _licm0) / _licm1), (1.0 - ((nearest.y - _licm2) / _licm3))) * size));
    vec2 _sel1;
    if (_gv1) {
      _sel1 = vec2(tickOpacity(nearest.x, _i3ret), tickOpacity(nearest.y, _i4ret));
    } else {
      _sel1 = vec2(coarseTickOpacity(nearest.x, _i3ret), coarseTickOpacity(nearest.y, _i4ret));
    }
    vec2 weights = _sel1;
    grid = max(grid, max((line(p, vec2(tick.x, 42.0), vec2(tick.x, hi.y), 0.5) * weights.x), (line(p, vec2(76.0, tick.y), vec2(hi.x, tick.y), 0.5) * weights.y)));
    if (_licm4) {
      if (((tick.x >= 75.98999786376953) && (tick.x <= (hi.x + 0.01)))) {
        coverage = max(coverage, (tickMark(p, vec2(tick.x, (hi.y + 2.5)), _licm6, 2.5, 1.0) * weights.x));
        float n = mix(nearest.x, pow(10.0, nearest.x), _cse0);
        float step_ = mix(_i3ret.x, max((n * (pow(10.0, _i3ret.x) - 1.0)), 1e-30), _cse0);
        float width = numberWidth(n, step_, _licm7);
        float _lc2 = (width * 0.5);
        float room = min(((tick.x - _lc2) - 4.0), (((_licm8 - tick.x) - _lc2) - 4.0));
        float fit = _smoothstep_f32((width + 6.0), (width + 14.0), ((spacing.x / _licm1) * size.x));
        float opacity = ((weights.x * fit) * smoothstep(0.0, 5.0, room));
        vec2 local = (p - vec2(tick.x, (hi.y + 6.0)));
        labels = max(labels, (vec3(tickNumberLayers(local, n, step_, 0.5, _licm7, _licm9), (numberPlate(local, n, step_, 0.5, _licm7) * _licm10)) * opacity));
      }
      if (((tick.y >= 41.9900016784668) && (tick.y <= (hi.y + 0.01)))) {
        coverage = max(coverage, (tickMark(p, vec2(73.5, tick.y), _licm13, 2.5, 1.0) * weights.y));
        float n_1 = mix(nearest.y, pow(10.0, nearest.y), _cse1);
        float step_1 = mix(_i4ret.x, max((n_1 * (pow(10.0, _i4ret.x) - 1.0)), 1e-30), _cse1);
        float width_1 = numberWidth(n_1, step_1, _licm7);
        float fit_1 = _smoothstep_f32(_licm14, _licm15, ((spacing.y / _licm3) * size.y));
        float opacity_1 = ((weights.y * fit_1) * smoothstep(0.0, 5.0, (63.0 - width_1)));
        vec2 local_1 = (p - vec2(67.0, (tick.y - _licm18)));
        labels = max(labels, (vec3(tickNumberLayers(local_1, n_1, step_1, 1.0, _licm7, _licm9), (numberPlate(local_1, n_1, step_1, 1.0, _licm7) * _licm10)) * opacity_1));
      }
    }
  }
  if ((u.layer < 0.5)) {
    return vec4(mix(u.background.rgb, mix(u.background.rgb, vec3(0.89, 0.91, 0.93), (grid * u.grid)), bvec3(inside)), u.background.a);
  }
  float alpha = max(max(coverage, labels.y), (labels.z * 0.94));
  float ink = max(coverage, labels.x);
  vec4 color = vec4(mix(u.background.rgb, vec3(0.2, 0.26, 0.34), (ink / max(alpha, 1e-20))), alpha);
  bool _ifc0 = (((((u.legend.z > 0.0) && (p.x >= u.legend.x)) && (p.y >= u.legend.y)) && (p.x <= (u.legend.x + u.legend.z))) && (p.y <= (u.legend.y + u.legend.w)));
  color = mix(color, vec4(1.0, 1.0, 1.0, 0.96), bvec4(_ifc0));
  bool _ifc1 = ((u.focus > 0.0) && (min(min(p.x, p.y), min((_licm8 - p.x), (u.resolution.y - p.y))) < 2.0));
  color = mix(color, vec4(0.09, 0.42, 0.92, 1.0), bvec4(_ifc1));
  return color;
}

void main() {
  Surface v;
  v.position = gl_FragCoord;
  v.uv = uv;
  _ret = axesFragment_impl(v);
}
`,blocks:{u:"u_block_",font:"font_block_"},samplers:{glyphAtlas:null}},seriesFragment:{fragment:`#version 300 es
precision highp float;
precision highp int;

struct FontUniforms {
  float pixelRatio;
};

struct DataUniforms {
  vec2 resolution;
  vec2 lower;
  vec2 span;
  vec2 logarithmic;
  float grid;
  vec4 labelStyle;
  float layer;
  vec4 background;
  vec4 legend;
  float focus;
};

struct SeriesUniforms {
  vec4 color;
  float kind;
  float width;
  float dash;
  float marker;
  uint count;
  uint ordered;
  float period;
  float offset;
  uint automatic;
  uint xParameter;
  float parameterRange;
  vec4 dataBounds;
  float baseline;
  float capSize;
  uint where;
};

struct Surface {
  vec4 position;
  vec2 uv;
};

struct _spec3_result {
  float distance;
};
layout(std140) uniform u_block_ {
  DataUniforms u;
};

layout(std140) uniform s_block_ {
  SeriesUniforms s;
};

uniform highp sampler2D points;

layout(std140) uniform font_block_ {
  FontUniforms font;
};
float _sfetch(highp sampler2D t, int i) {
  int w = textureSize(t, 0).x;
  return texelFetch(t, ivec2(i % w, i / w), 0).r;
}
float _smoothstep_f32(float lo, float hi, float x) {
  return ((lo == hi) ? float((x > lo)) : smoothstep(lo, hi, x));
}

vec2 extent() {
  return max((u.resolution - vec2(100.0, 104.0)), vec2(1.0));
}

vec2 pixelPoint(vec2 p) {
  vec2 q = vec2(mix(p.x, (log2(max(p.x, 1e-30)) / 3.321928094887362), (u.logarithmic.x > 0.0)), mix(p.y, (log2(max(p.y, 1e-30)) / 3.321928094887362), (u.logarithmic.y > 0.0)));
  vec2 position = ((q - u.lower) / u.span);
  return (vec2(76.0, 42.0) + (vec2(position.x, (1.0 - position.y)) * extent()));
}

vec4 sampleAt(uint index) {
  uint i = (index * 8u);
  vec4 p = vec4(_sfetch(points, int(i)), _sfetch(points, int((i + 1u))), _sfetch(points, int((i + 2u))), _sfetch(points, int((i + 3u))));
  bool valid = (((((p.w > 0.0) && (abs(p.x) <= 3.4028234e+38)) && (abs(p.y) <= 3.4028234e+38)) && ((u.logarithmic.x <= 0.0) || (p.x > 0.0))) && (((u.logarithmic.y <= 0.0) || (p.y > 0.0)) || (s.kind == 6.0)));
  return vec4(p.xyz, mix(0.0, 1.0, valid));
}

float _flow7_shared(vec2 _flow4_input, vec2 _flow5_input, vec2 _flow6_input) {
  return clamp((dot((_flow4_input - _flow5_input), _flow6_input) / max(dot(_flow6_input, _flow6_input), 1e-20)), 0.0, 1.0);
}

float segmentDistance(vec2 p, vec2 a, vec2 b) {
  vec2 delta = (b - a);
  float t = _flow7_shared(p, a, delta);
  return length(((p - a) - (t * delta)));
}

float boxDistance(vec2 p, vec2 a, vec2 b) {
  vec2 q = (abs((p - ((a + b) * 0.5))) - (abs((b - a)) * 0.5));
  return (length(max(q, vec2(0.0))) + min(max(q.x, q.y), 0.0));
}

uint lowerBound(float value) {
  uint lo = 0u;
  uint hi = s.count;
  for (int iteration = 0; (iteration < 32); iteration = (iteration + 1)) {
    if ((lo >= hi)) {
      break;
    }
    uint middle = (lo + ((hi - lo) / 2u));
    bool _ifc0 = (_sfetch(points, int((middle * 8u))) < value);
    lo = (_ifc0 ? (middle + 1u) : lo);
    hi = (_ifc0 ? hi : middle);
  }
  return lo;
}

float visibleDashPeriod() {
  if (((s.dash <= 0.0) || (s.automatic == 0u))) {
    return s.period;
  }
  float rate = 0.0;
  if ((s.xParameter != 0u)) {
    float _cse0 = extent().x;
    rate = (u.span.x / _cse0);
    if ((u.logarithmic.x > 0.0)) {
      float visibleMaximum = min(s.dataBounds.z, pow(10.0, (u.lower.x + u.span.x)));
      rate *= (max(visibleMaximum, 1e-30) * 2.302585092994046);
      if (((s.ordered != 0u) && (s.count >= 2u))) {
        uint right = min((s.count - 1u), max(1u, lowerBound(visibleMaximum)));
        vec4 a = sampleAt((right - 1u));
        vec4 b = sampleAt(right);
        float logSpan = ((log2(b.x) - log2(a.x)) / 3.321928094887362);
        rate = mix(rate, (((abs((b.z - a.z)) / logSpan) * u.span.x) / _cse0), (((a.w > 0.0) && (b.w > 0.0)) && (logSpan > 1e-20)));
      }
    }
  } else {
    vec2 projected = abs((pixelPoint(s.dataBounds.zw) - pixelPoint(s.dataBounds.xy)));
    rate = (s.parameterRange / max(max(projected.x, projected.y), 1e-20));
  }
  float pixelPeriod = mix(max(8.0, (s.width * 4.0)), max(5.0, (s.width * 2.5)), (s.dash > 1.5));
  if (((rate > 0.0) == false)) {
    return s.period;
  }
  float level = ceil(log2(max(((rate * pixelPeriod) / s.period), 1e-20)));
  return max((s.period * pow(2.0, level)), 1e-30);
}

float pathDistance(vec2 p, vec2 a, vec2 b, vec2 parameters, float period) {
  float _licm0 = s.offset;
  float _licm1 = parameters.x;
  float _cse0 = segmentDistance(p, a, b);
  if ((s.dash <= 0.0)) {
    return _cse0;
  }
  vec2 delta = (b - a);
  float along = _flow7_shared(p, a, delta);
  float parameter = mix(_licm1, parameters.y, along);
  float on = mix(0.6, 0.0, (s.dash > 1.5));
  float phase = ((parameter - _licm0) / period);
  float cycle = floor(((phase - (on * 0.5)) + 0.5));
  float difference = (parameters.y - _licm1);
  if ((abs(difference) < 1e-20)) {
    float _sel2 = mix(100000000000000000000.0, _cse0, (fract(phase) <= on));
    return _sel2;
  }
  float distance_ = 100000000000000000000.0;
  for (int neighbor = -1; (neighbor <= 1); neighbor = (neighbor + 1)) {
    float start = (_licm0 + ((cycle + float(neighbor)) * period));
    float first = ((start - _licm1) / difference);
    float second = (((start + (on * period)) - _licm1) / difference);
    float lo = max(0.0, min(first, second));
    float hi = min(1.0, max(first, second));
    if ((hi >= lo)) {
      distance_ = min(distance_, segmentDistance(p, mix(a, b, lo), mix(a, b, hi)));
    }
  }
  return distance_;
}

bool validData(vec2 p) {
  return ((all(lessThanEqual(abs(p), vec2(3.4028234e+38))) && ((u.logarithmic.x <= 0.0) || (p.x > 0.0))) && ((u.logarithmic.y <= 0.0) || (p.y > 0.0)));
}

bool crossing(vec2 p, vec2 a, vec2 b) {
  return (((a.y > p.y) != (b.y > p.y)) && (p.x < ((((b.x - a.x) * (p.y - a.y)) / (b.y - a.y)) + a.x)));
}

float bandDistance(vec2 p, vec2 a, vec2 b, vec2 c, vec2 d) {
  float distance_ = min(min(segmentDistance(p, a, b), segmentDistance(p, b, c)), min(segmentDistance(p, c, d), segmentDistance(p, d, a)));
  bool inside = (((crossing(p, a, b) != crossing(p, b, c)) != crossing(p, c, d)) != crossing(p, d, a));
  return mix(distance_, (-distance_), inside);
}

float stepDistance(vec2 p, vec4 a, vec4 b, float period) {
  vec2 first = pixelPoint(a.xy);
  vec2 last = pixelPoint(b.xy);
  float middle = pixelPoint(vec2(((a.x + b.x) * 0.5), a.y)).x;
  float t = ((a.z + b.z) * 0.5);
  bool _cse0 = (s.xParameter != 0u);
  if ((s.where == 0u)) {
    vec2 corner = vec2(first.x, last.y);
    float parameter = mix(t, a.z, _cse0);
    return min(pathDistance(p, first, corner, vec2(a.z, parameter), period), pathDistance(p, corner, last, vec2(parameter, b.z), period));
  }
  if ((s.where == 1u)) {
    vec2 corner_1 = vec2(last.x, first.y);
    float parameter_1 = mix(t, b.z, _cse0);
    return min(pathDistance(p, first, corner_1, vec2(a.z, parameter_1), period), pathDistance(p, corner_1, last, vec2(parameter_1, b.z), period));
  }
  vec2 _lc0 = vec2(middle, first.y);
  vec2 _lc1 = vec2(middle, last.y);
  return min(min(pathDistance(p, first, _lc0, vec2(a.z, t), period), pathDistance(p, _lc0, _lc1, vec2(t, t), period)), pathDistance(p, _lc1, last, vec2(t, b.z), period));
}

_spec3_result _spec2_seriesHit(vec2 p, float search) {
  bool _licm0 = (s.kind == 6.0);
  bool _licm1 = (u.logarithmic.y > 0.0);
  bool _licm2 = (s.kind == 1.0);
  bool _licm3 = (s.marker > 0.5);
  float _licm4 = s.width;
  bool _licm5 = (s.kind == 2.0);
  bool _licm6 = (s.baseline <= 0.0);
  float _licm7 = pow(10.0, u.lower.x);
  float _licm8 = s.baseline;
  bool _licm9 = (s.kind == 5.0);
  bool _licm10 = (s.kind == 7.0);
  float distance_ = 100000000000000000000.0;
  bool _cse0 = (s.kind == 4.0);
  bool lineKind = ((s.kind < 0.5) || _cse0);
  bool _gv0 = (lineKind || _licm0);
  uint start = 0u;
  uint end = (_gv0 ? ((s.count > 0u) ? (s.count - 1u) : 0u) : s.count);
  float _cse1 = (_licm4 * 0.5);
  float radius = ((_cse1 + (1.0 / max(font.pixelRatio, 0.0001))) + search);
  bool _cse3 = (u.logarithmic.x > 0.0);
  if ((_gv0 && (s.ordered > 0u))) {
    float _cse2 = extent().x;
    float low = (u.lower.x + ((((p.x - radius) - 76.0) / _cse2) * u.span.x));
    float high = (u.lower.x + ((((p.x + radius) - 76.0) / _cse2) * u.span.x));
    uint left = lowerBound(mix(low, pow(10.0, low), _cse3));
    start = ((left > 0u) ? (left - 1u) : 0u);
    end = min(end, lowerBound(mix(high, pow(10.0, high), _cse3)));
  }
  float period = visibleDashPeriod();
  bool _cse4 = (_licm0 && _licm1);
  bool _cse5 = (s.kind == 3.0);
  float _cse6 = mix(_licm8, pow(10.0, u.lower.y), (_licm1 && _licm6));
  vec2 _cse7 = vec2(0.0, s.capSize);
  vec2 _cse8 = vec2(s.capSize, 0.0);
  for (uint index = start; (index < end); index = (index + 1u)) {
    vec4 a = sampleAt(index);
    if ((a.w <= 0.0)) {
      continue;
    }
    vec2 point = pixelPoint(vec2(a.x, mix(a.y, 1e-30, (_cse4 && (a.y <= 0.0)))));
    uint extra = ((index * 8u) + 4u);
    float candidate = 100000000000000000000.0;
    if (_gv0) {
      vec4 b = sampleAt((index + 1u));
      if ((b.w <= 0.0)) {
        continue;
      }
      vec2 other = pixelPoint(vec2(b.x, mix(b.y, 1e-30, (_cse4 && (b.y <= 0.0)))));
      if (_licm0) {
        float first = _sfetch(points, int(extra));
        float second = _sfetch(points, int((extra + 8u)));
        vec2 lowerA = vec2(a.x, mix(first, 1e-30, (_licm1 && (first <= 0.0))));
        vec2 lowerB = vec2(b.x, mix(second, 1e-30, (_licm1 && (second <= 0.0))));
        if ((validData(lowerA) && validData(lowerB))) {
          candidate = bandDistance(p, point, other, pixelPoint(lowerB), pixelPoint(lowerA));
        }
      } else if ((all(greaterThanEqual(p, (min(point, other) - vec2(radius)))) && all(lessThanEqual(p, (max(point, other) + vec2(radius)))))) {
        float _sel7;
        if (_cse0) {
          _sel7 = stepDistance(p, a, b, period);
        } else {
          _sel7 = pathDistance(p, point, other, vec2(a.z, b.z), period);
        }
        candidate = (_sel7 - _cse1);
      }
    } else if (_licm2) {
      vec2 q = abs((p - point));
      candidate = (mix(length(q), max(q.x, q.y), _licm3) - _licm4);
    } else if ((_licm5 || _cse5)) {
      float baseline = mix(_cse6, mix(_licm8, _licm7, (_cse3 && _licm6)), _cse5);
      vec2 first_1 = mix(vec2(_sfetch(points, int(extra)), a.y), vec2(baseline, _sfetch(points, int(extra))), bvec2(_cse5));
      vec2 last = mix(vec2(_sfetch(points, int((extra + 1u))), baseline), vec2(a.x, _sfetch(points, int((extra + 1u)))), bvec2(_cse5));
      if ((validData(first_1) && validData(last))) {
        candidate = boxDistance(p, pixelPoint(first_1), pixelPoint(last));
      }
    } else if (_licm9) {
      vec2 baseline_1 = vec2(a.x, _cse6);
      if (validData(baseline_1)) {
        candidate = (segmentDistance(p, point, pixelPoint(baseline_1)) - _cse1);
      }
    } else if (_licm10) {
      float lowX = _sfetch(points, int(extra));
      float lowY = _sfetch(points, int((extra + 2u)));
      vec2 left_1 = vec2(mix(lowX, 1e-30, (_cse3 && (lowX <= 0.0))), a.y);
      vec2 right = vec2(_sfetch(points, int((extra + 1u))), a.y);
      vec2 bottom = vec2(a.x, mix(lowY, 1e-30, (_licm1 && (lowY <= 0.0))));
      vec2 top = vec2(a.x, _sfetch(points, int((extra + 3u))));
      if ((validData(left_1) && validData(right))) {
        vec2 lo = pixelPoint(left_1);
        vec2 hi = pixelPoint(right);
        candidate = min(candidate, (segmentDistance(p, lo, hi) - _cse1));
        candidate = min(candidate, (min(segmentDistance(p, (lo - _cse7), (lo + _cse7)), segmentDistance(p, (hi - _cse7), (hi + _cse7))) - _cse1));
      }
      if ((validData(bottom) && validData(top))) {
        vec2 lo_1 = pixelPoint(bottom);
        vec2 hi_1 = pixelPoint(top);
        candidate = min(candidate, (segmentDistance(p, lo_1, hi_1) - _cse1));
        candidate = min(candidate, (min(segmentDistance(p, (lo_1 - _cse8), (lo_1 + _cse8)), segmentDistance(p, (hi_1 - _cse8), (hi_1 + _cse8))) - _cse1));
      }
    }
    distance_ = mix(distance_, candidate, (candidate < distance_));
  }
  float _spec5_field = distance_;
  return _spec3_result(_spec5_field);
}
in vec2 uv;
layout(location = 0) out vec4 _ret;

vec4 seriesFragment_impl(Surface v) {
  vec2 p = (vec2(v.uv.x, (1.0 - v.uv.y)) * u.resolution);
  vec2 _cse0 = vec2(76.0, 42.0);
  if ((any(lessThan(p, _cse0)) || any(greaterThan(p, (_cse0 + extent()))))) {
    return vec4(0.0);
  }
  _spec3_result hit = _spec2_seriesHit(p, 0.0);
  float aa = ((1.0 / max(font.pixelRatio, 0.0001)) * 0.5);
  return vec4(s.color.rgb, (s.color.a * (1.0 - _smoothstep_f32((-aa), aa, hit.distance))));
}

void main() {
  Surface v;
  v.position = gl_FragCoord;
  v.uv = uv;
  _ret = seriesFragment_impl(v);
}
`,blocks:{u:"u_block_",s:"s_block_",font:"font_block_"},samplers:{},data:["points"]},pickFragment:{fragment:`#version 300 es
precision highp float;
precision highp int;

struct FontUniforms {
  float pixelRatio;
};

struct DataUniforms {
  vec2 resolution;
  vec2 lower;
  vec2 span;
  vec2 logarithmic;
  float grid;
  vec4 labelStyle;
  float layer;
  vec4 background;
  vec4 legend;
  float focus;
};

struct SeriesUniforms {
  vec4 color;
  float kind;
  float width;
  float dash;
  float marker;
  uint count;
  uint ordered;
  float period;
  float offset;
  uint automatic;
  uint xParameter;
  float parameterRange;
  vec4 dataBounds;
  float baseline;
  float capSize;
  uint where;
};

struct Surface {
  vec4 position;
  vec2 uv;
};

struct DataHit {
  float distance;
  uint index;
};

struct DataPickUniforms {
  vec2 pixel;
  float radius;
  uint series;
};
layout(std140) uniform u_block_ {
  DataUniforms u;
};

layout(std140) uniform s_block_ {
  SeriesUniforms s;
};

uniform highp sampler2D points;

layout(std140) uniform query_block_ {
  DataPickUniforms query;
};

layout(std140) uniform font_block_ {
  FontUniforms font;
};
float _sfetch(highp sampler2D t, int i) {
  int w = textureSize(t, 0).x;
  return texelFetch(t, ivec2(i % w, i / w), 0).r;
}
vec2 extent() {
  return max((u.resolution - vec2(100.0, 104.0)), vec2(1.0));
}

vec2 pixelPoint(vec2 p) {
  vec2 q = vec2(mix(p.x, (log2(max(p.x, 1e-30)) / 3.321928094887362), (u.logarithmic.x > 0.0)), mix(p.y, (log2(max(p.y, 1e-30)) / 3.321928094887362), (u.logarithmic.y > 0.0)));
  vec2 position = ((q - u.lower) / u.span);
  return (vec2(76.0, 42.0) + (vec2(position.x, (1.0 - position.y)) * extent()));
}

vec4 sampleAt(uint index) {
  uint i = (index * 8u);
  vec4 p = vec4(_sfetch(points, int(i)), _sfetch(points, int((i + 1u))), _sfetch(points, int((i + 2u))), _sfetch(points, int((i + 3u))));
  bool valid = (((((p.w > 0.0) && (abs(p.x) <= 3.4028234e+38)) && (abs(p.y) <= 3.4028234e+38)) && ((u.logarithmic.x <= 0.0) || (p.x > 0.0))) && (((u.logarithmic.y <= 0.0) || (p.y > 0.0)) || (s.kind == 6.0)));
  return vec4(p.xyz, mix(0.0, 1.0, valid));
}

float _flow7_shared(vec2 _flow4_input, vec2 _flow5_input, vec2 _flow6_input) {
  return clamp((dot((_flow4_input - _flow5_input), _flow6_input) / max(dot(_flow6_input, _flow6_input), 1e-20)), 0.0, 1.0);
}

float segmentDistance(vec2 p, vec2 a, vec2 b) {
  vec2 delta = (b - a);
  float t = _flow7_shared(p, a, delta);
  return length(((p - a) - (t * delta)));
}

float boxDistance(vec2 p, vec2 a, vec2 b) {
  vec2 q = (abs((p - ((a + b) * 0.5))) - (abs((b - a)) * 0.5));
  return (length(max(q, vec2(0.0))) + min(max(q.x, q.y), 0.0));
}

uint lowerBound(float value) {
  uint lo = 0u;
  uint hi = s.count;
  for (int iteration = 0; (iteration < 32); iteration = (iteration + 1)) {
    if ((lo >= hi)) {
      break;
    }
    uint middle = (lo + ((hi - lo) / 2u));
    bool _ifc0 = (_sfetch(points, int((middle * 8u))) < value);
    lo = (_ifc0 ? (middle + 1u) : lo);
    hi = (_ifc0 ? hi : middle);
  }
  return lo;
}

float visibleDashPeriod() {
  if (((s.dash <= 0.0) || (s.automatic == 0u))) {
    return s.period;
  }
  float rate = 0.0;
  if ((s.xParameter != 0u)) {
    float _cse0 = extent().x;
    rate = (u.span.x / _cse0);
    if ((u.logarithmic.x > 0.0)) {
      float visibleMaximum = min(s.dataBounds.z, pow(10.0, (u.lower.x + u.span.x)));
      rate *= (max(visibleMaximum, 1e-30) * 2.302585092994046);
      if (((s.ordered != 0u) && (s.count >= 2u))) {
        uint right = min((s.count - 1u), max(1u, lowerBound(visibleMaximum)));
        vec4 a = sampleAt((right - 1u));
        vec4 b = sampleAt(right);
        float logSpan = ((log2(b.x) - log2(a.x)) / 3.321928094887362);
        rate = mix(rate, (((abs((b.z - a.z)) / logSpan) * u.span.x) / _cse0), (((a.w > 0.0) && (b.w > 0.0)) && (logSpan > 1e-20)));
      }
    }
  } else {
    vec2 projected = abs((pixelPoint(s.dataBounds.zw) - pixelPoint(s.dataBounds.xy)));
    rate = (s.parameterRange / max(max(projected.x, projected.y), 1e-20));
  }
  float pixelPeriod = mix(max(8.0, (s.width * 4.0)), max(5.0, (s.width * 2.5)), (s.dash > 1.5));
  if (((rate > 0.0) == false)) {
    return s.period;
  }
  float level = ceil(log2(max(((rate * pixelPeriod) / s.period), 1e-20)));
  return max((s.period * pow(2.0, level)), 1e-30);
}

float pathDistance(vec2 p, vec2 a, vec2 b, vec2 parameters, float period) {
  float _licm0 = s.offset;
  float _licm1 = parameters.x;
  float _cse0 = segmentDistance(p, a, b);
  if ((s.dash <= 0.0)) {
    return _cse0;
  }
  vec2 delta = (b - a);
  float along = _flow7_shared(p, a, delta);
  float parameter = mix(_licm1, parameters.y, along);
  float on = mix(0.6, 0.0, (s.dash > 1.5));
  float phase = ((parameter - _licm0) / period);
  float cycle = floor(((phase - (on * 0.5)) + 0.5));
  float difference = (parameters.y - _licm1);
  if ((abs(difference) < 1e-20)) {
    float _sel2 = mix(100000000000000000000.0, _cse0, (fract(phase) <= on));
    return _sel2;
  }
  float distance_ = 100000000000000000000.0;
  for (int neighbor = -1; (neighbor <= 1); neighbor = (neighbor + 1)) {
    float start = (_licm0 + ((cycle + float(neighbor)) * period));
    float first = ((start - _licm1) / difference);
    float second = (((start + (on * period)) - _licm1) / difference);
    float lo = max(0.0, min(first, second));
    float hi = min(1.0, max(first, second));
    if ((hi >= lo)) {
      distance_ = min(distance_, segmentDistance(p, mix(a, b, lo), mix(a, b, hi)));
    }
  }
  return distance_;
}

bool validData(vec2 p) {
  return ((all(lessThanEqual(abs(p), vec2(3.4028234e+38))) && ((u.logarithmic.x <= 0.0) || (p.x > 0.0))) && ((u.logarithmic.y <= 0.0) || (p.y > 0.0)));
}

bool crossing(vec2 p, vec2 a, vec2 b) {
  return (((a.y > p.y) != (b.y > p.y)) && (p.x < ((((b.x - a.x) * (p.y - a.y)) / (b.y - a.y)) + a.x)));
}

float bandDistance(vec2 p, vec2 a, vec2 b, vec2 c, vec2 d) {
  float distance_ = min(min(segmentDistance(p, a, b), segmentDistance(p, b, c)), min(segmentDistance(p, c, d), segmentDistance(p, d, a)));
  bool inside = (((crossing(p, a, b) != crossing(p, b, c)) != crossing(p, c, d)) != crossing(p, d, a));
  return mix(distance_, (-distance_), inside);
}

float stepDistance(vec2 p, vec4 a, vec4 b, float period) {
  vec2 first = pixelPoint(a.xy);
  vec2 last = pixelPoint(b.xy);
  float middle = pixelPoint(vec2(((a.x + b.x) * 0.5), a.y)).x;
  float t = ((a.z + b.z) * 0.5);
  bool _cse0 = (s.xParameter != 0u);
  if ((s.where == 0u)) {
    vec2 corner = vec2(first.x, last.y);
    float parameter = mix(t, a.z, _cse0);
    return min(pathDistance(p, first, corner, vec2(a.z, parameter), period), pathDistance(p, corner, last, vec2(parameter, b.z), period));
  }
  if ((s.where == 1u)) {
    vec2 corner_1 = vec2(last.x, first.y);
    float parameter_1 = mix(t, b.z, _cse0);
    return min(pathDistance(p, first, corner_1, vec2(a.z, parameter_1), period), pathDistance(p, corner_1, last, vec2(parameter_1, b.z), period));
  }
  vec2 _lc0 = vec2(middle, first.y);
  vec2 _lc1 = vec2(middle, last.y);
  return min(min(pathDistance(p, first, _lc0, vec2(a.z, t), period), pathDistance(p, _lc0, _lc1, vec2(t, t), period)), pathDistance(p, _lc1, last, vec2(t, b.z), period));
}

DataHit seriesHit(vec2 p, float search) {
  bool _licm0 = (s.kind == 6.0);
  bool _licm1 = (u.logarithmic.y > 0.0);
  bool _licm2 = (s.kind == 1.0);
  bool _licm3 = (s.marker > 0.5);
  float _licm4 = s.width;
  bool _licm5 = (s.kind == 2.0);
  bool _licm6 = (s.baseline <= 0.0);
  float _licm7 = pow(10.0, u.lower.x);
  float _licm8 = s.baseline;
  bool _licm9 = (s.kind == 5.0);
  bool _licm10 = (s.kind == 7.0);
  float distance_ = 100000000000000000000.0;
  uint selected = 0u;
  bool _cse0 = (s.kind == 4.0);
  bool lineKind = ((s.kind < 0.5) || _cse0);
  bool _gv0 = (lineKind || _licm0);
  uint start = 0u;
  uint end = (_gv0 ? ((s.count > 0u) ? (s.count - 1u) : 0u) : s.count);
  float _cse1 = (_licm4 * 0.5);
  float radius = ((_cse1 + (1.0 / max(font.pixelRatio, 0.0001))) + search);
  bool _cse3 = (u.logarithmic.x > 0.0);
  if ((_gv0 && (s.ordered > 0u))) {
    float _cse2 = extent().x;
    float low = (u.lower.x + ((((p.x - radius) - 76.0) / _cse2) * u.span.x));
    float high = (u.lower.x + ((((p.x + radius) - 76.0) / _cse2) * u.span.x));
    uint left = lowerBound(mix(low, pow(10.0, low), _cse3));
    start = ((left > 0u) ? (left - 1u) : 0u);
    end = min(end, lowerBound(mix(high, pow(10.0, high), _cse3)));
  }
  float period = visibleDashPeriod();
  bool _cse4 = (_licm0 && _licm1);
  bool _cse5 = (s.kind == 3.0);
  float _cse6 = mix(_licm8, pow(10.0, u.lower.y), (_licm1 && _licm6));
  vec2 _cse7 = vec2(0.0, s.capSize);
  vec2 _cse8 = vec2(s.capSize, 0.0);
  for (uint index = start; (index < end); index = (index + 1u)) {
    vec4 a = sampleAt(index);
    if ((a.w <= 0.0)) {
      continue;
    }
    vec2 point = pixelPoint(vec2(a.x, mix(a.y, 1e-30, (_cse4 && (a.y <= 0.0)))));
    uint extra = ((index * 8u) + 4u);
    float candidate = 100000000000000000000.0;
    if (_gv0) {
      vec4 b = sampleAt((index + 1u));
      if ((b.w <= 0.0)) {
        continue;
      }
      vec2 other = pixelPoint(vec2(b.x, mix(b.y, 1e-30, (_cse4 && (b.y <= 0.0)))));
      if (_licm0) {
        float first = _sfetch(points, int(extra));
        float second = _sfetch(points, int((extra + 8u)));
        vec2 lowerA = vec2(a.x, mix(first, 1e-30, (_licm1 && (first <= 0.0))));
        vec2 lowerB = vec2(b.x, mix(second, 1e-30, (_licm1 && (second <= 0.0))));
        if ((validData(lowerA) && validData(lowerB))) {
          candidate = bandDistance(p, point, other, pixelPoint(lowerB), pixelPoint(lowerA));
        }
      } else if ((all(greaterThanEqual(p, (min(point, other) - vec2(radius)))) && all(lessThanEqual(p, (max(point, other) + vec2(radius)))))) {
        float _sel3;
        if (_cse0) {
          _sel3 = stepDistance(p, a, b, period);
        } else {
          _sel3 = pathDistance(p, point, other, vec2(a.z, b.z), period);
        }
        candidate = (_sel3 - _cse1);
      }
    } else if (_licm2) {
      vec2 q = abs((p - point));
      candidate = (mix(length(q), max(q.x, q.y), _licm3) - _licm4);
    } else if ((_licm5 || _cse5)) {
      float baseline = mix(_cse6, mix(_licm8, _licm7, (_cse3 && _licm6)), _cse5);
      vec2 first_1 = mix(vec2(_sfetch(points, int(extra)), a.y), vec2(baseline, _sfetch(points, int(extra))), bvec2(_cse5));
      vec2 last = mix(vec2(_sfetch(points, int((extra + 1u))), baseline), vec2(a.x, _sfetch(points, int((extra + 1u)))), bvec2(_cse5));
      if ((validData(first_1) && validData(last))) {
        candidate = boxDistance(p, pixelPoint(first_1), pixelPoint(last));
      }
    } else if (_licm9) {
      vec2 baseline_1 = vec2(a.x, _cse6);
      if (validData(baseline_1)) {
        candidate = (segmentDistance(p, point, pixelPoint(baseline_1)) - _cse1);
      }
    } else if (_licm10) {
      float lowX = _sfetch(points, int(extra));
      float lowY = _sfetch(points, int((extra + 2u)));
      vec2 left_1 = vec2(mix(lowX, 1e-30, (_cse3 && (lowX <= 0.0))), a.y);
      vec2 right = vec2(_sfetch(points, int((extra + 1u))), a.y);
      vec2 bottom = vec2(a.x, mix(lowY, 1e-30, (_licm1 && (lowY <= 0.0))));
      vec2 top = vec2(a.x, _sfetch(points, int((extra + 3u))));
      if ((validData(left_1) && validData(right))) {
        vec2 lo = pixelPoint(left_1);
        vec2 hi = pixelPoint(right);
        candidate = min(candidate, (segmentDistance(p, lo, hi) - _cse1));
        candidate = min(candidate, (min(segmentDistance(p, (lo - _cse7), (lo + _cse7)), segmentDistance(p, (hi - _cse7), (hi + _cse7))) - _cse1));
      }
      if ((validData(bottom) && validData(top))) {
        vec2 lo_1 = pixelPoint(bottom);
        vec2 hi_1 = pixelPoint(top);
        candidate = min(candidate, (segmentDistance(p, lo_1, hi_1) - _cse1));
        candidate = min(candidate, (min(segmentDistance(p, (lo_1 - _cse8), (lo_1 + _cse8)), segmentDistance(p, (hi_1 - _cse8), (hi_1 + _cse8))) - _cse1));
      }
    }
    bool _ifc0 = (candidate < distance_);
    distance_ = mix(distance_, candidate, _ifc0);
    selected = (_ifc0 ? index : selected);
  }
  return DataHit(distance_, selected);
}
in vec2 uv;
layout(location = 0) out uvec4 _ret;

void main() {
  Surface v;
  v.position = gl_FragCoord;
  v.uv = uv;
  vec2 p = query.pixel;
  vec2 _cse0 = vec2(76.0, 42.0);
  if ((any(lessThan(p, _cse0)) || any(greaterThan(p, (_cse0 + extent()))))) {
    discard;
  }
  DataHit hit = seriesHit(p, query.radius);
  if ((hit.distance > query.radius)) {
    discard;
  }
  _ret = uvec4((query.series + 1u), (hit.index + 1u), floatBitsToUint(hit.distance), 1u);
}
`,blocks:{u:"u_block_",s:"s_block_",query:"query_block_",font:"font_block_"},samplers:{},data:["points"]},textFragment:{fragment:`#version 300 es
precision highp float;
precision highp int;

struct FontUniforms {
  float pixelRatio;
};

struct DataUniforms {
  vec2 resolution;
  vec2 lower;
  vec2 span;
  vec2 logarithmic;
  float grid;
  vec4 labelStyle;
  float layer;
  vec4 background;
  vec4 legend;
  float focus;
};

struct TextUniforms {
  vec4 color;
  vec4 box;
  vec4 anchor;
  vec2 offset;
  vec2 target;
  vec4 arrow;
};
layout(std140) uniform u_block_ {
  DataUniforms u;
};

layout(std140) uniform text_block_ {
  TextUniforms text;
};

uniform sampler2D glyphAtlas;

layout(std140) uniform font_block_ {
  FontUniforms font;
};
int _irem(int a, int b) {
  int d = (b == 0 || (a == int(0x80000000u) && b == -1)) ? 1 : b;
  return a - (a / d) * d;
}

int _f2i(float x) {
  return int(mix(clamp(x, -2147483648.0, 2147483520.0), 0.0, isnan(x)));
}

ivec2 _f2i(vec2 x) {
  return ivec2(_f2i(x.x), _f2i(x.y));
}
float _smoothstep_f32(float lo, float hi, float x) {
  return ((lo == hi) ? float((x > lo)) : smoothstep(lo, hi, x));
}

vec2 glyphLayers(vec2 p, int code, float fontSize, float halo) {
  int _i0ret = 0;
  bool _cse0 = (code >= 32);
  int _cse1 = (code - 32);
  if ((_cse0 && (code < 256))) {
    _i0ret = _cse1;
  } else {
    if (((code >= 880) && (code < 1024))) {
      _i0ret = ((224 + code) - 880);
    } else {
      if (((code >= 12592) && (code < 12688))) {
        _i0ret = ((368 + code) - 12592);
      } else {
        _i0ret = (((code >= 44032) && (code <= 55203)) ? ((464 + code) - 44032) : (((code >= 8192) && (code < 8960)) ? ((11636 + code) - 8192) : 12404));
      }
    }
  }
  int index = _i0ret;
  float _cse2 = (fontSize * font.pixelRatio);
  float referenceSize = 24.0;
  vec2 cell = vec2(30.0, 36.0);
  ivec2 origin = ivec2((_irem(index, 132) * 30), ((index / 132) * 36));
  if ((_cse0 && (code < 128))) {
    if ((_cse2 <= 14.0)) {
      referenceSize = 12.0;
      cell = vec2(15.0, 18.0);
      origin = ivec2((_cse1 * 15), 3384);
    } else if ((_cse2 > 28.0)) {
      referenceSize = 48.0;
      cell = vec2(60.0, 72.0);
      origin = ivec2((_irem(_cse1, 66) * 60), (3402 + ((_cse1 / 66) * 72)));
    }
  }
  vec2 q = ((p * (referenceSize / fontSize)) - vec2(0.5));
  if (((((q.x < 0.0) || (q.y < 0.0)) || (q.x >= (cell.x - 1.0))) || (q.y >= (cell.y - 1.0)))) {
    return vec2(0.0);
  }
  ivec2 base = _f2i(floor(q));
  vec2 t = fract(q);
  ivec2 _gv0 = (origin + base);
  float a = texelFetch(glyphAtlas, _gv0, int(0u)).r;
  float b = texelFetch(glyphAtlas, (_gv0 + ivec2(1, 0)), int(0u)).r;
  float c = texelFetch(glyphAtlas, (_gv0 + ivec2(0, 1)), int(0u)).r;
  float d = texelFetch(glyphAtlas, (_gv0 + ivec2(1, 1)), int(0u)).r;
  float distance_ = mix(mix(a, b, t.x), mix(c, d, t.x), t.y);
  float width = max((2.52 / max(_cse2, 1.0)), 0.003921568859368563);
  float fill = _smoothstep_f32((0.75 - width), (0.75 + width), distance_);
  float outerEdge = (0.75 - ((min(halo, (fontSize * 0.1)) * 3.0) / fontSize));
  return vec2(fill, _smoothstep_f32((outerEdge - width), (outerEdge + width), distance_));
}
in vec2 local;
flat in uint code;
in float size;
layout(location = 0) out vec4 _ret;

void main() {
  vec2 layers = glyphLayers(local, int(code), size, u.labelStyle.z);
  _ret = vec4(mix(u.background.rgb, text.color.rgb, (layers.x / max(layers.y, 1e-20))), (text.color.a * layers.y));
}
`,blocks:{u:"u_block_",text:"text_block_",font:"font_block_"},samplers:{glyphAtlas:null}},labelPlateFragment:{fragment:`#version 300 es
precision highp float;
precision highp int;

struct FontUniforms {
  float pixelRatio;
};

struct DataUniforms {
  vec2 resolution;
  vec2 lower;
  vec2 span;
  vec2 logarithmic;
  float grid;
  vec4 labelStyle;
  float layer;
  vec4 background;
  vec4 legend;
  float focus;
};

struct TextUniforms {
  vec4 color;
  vec4 box;
  vec4 anchor;
  vec2 offset;
  vec2 target;
  vec4 arrow;
};
layout(std140) uniform u_block_ {
  DataUniforms u;
};

layout(std140) uniform text_block_ {
  TextUniforms text;
};

layout(std140) uniform font_block_ {
  FontUniforms font;
};
float _smoothstep_f32(float lo, float hi, float x) {
  return ((lo == hi) ? float((x > lo)) : smoothstep(lo, hi, x));
}

vec2 extent() {
  return max((u.resolution - vec2(100.0, 104.0)), vec2(1.0));
}

vec2 pixelPoint(vec2 p) {
  vec2 q = vec2(mix(p.x, (log2(max(p.x, 1e-30)) / 3.321928094887362), (u.logarithmic.x > 0.0)), mix(p.y, (log2(max(p.y, 1e-30)) / 3.321928094887362), (u.logarithmic.y > 0.0)));
  vec2 position = ((q - u.lower) / u.span);
  return (vec2(76.0, 42.0) + (vec2(position.x, (1.0 - position.y)) * extent()));
}

vec2 textLocal(vec2 p) {
  if ((text.anchor.z == 0.0)) {
    return p;
  }
  vec2 delta = ((p - pixelPoint(text.anchor.xy)) - text.offset);
  float c = cos(text.anchor.w);
  float sine = sin(text.anchor.w);
  return vec2(((c * delta.x) - (sine * delta.y)), ((sine * delta.x) + (c * delta.y)));
}

float _flow3_shared(vec2 _flow0_input, float _flow1_input, float _flow2_input) {
  return ((length(max(_flow0_input, vec2(0.0))) + min(max(_flow1_input, _flow2_input), 0.0)) - 3.0);
}
in vec2 uv;
layout(location = 0) out vec4 _ret;

void main() {
  vec2 p = (vec2(uv.x, (1.0 - uv.y)) * u.resolution);
  vec2 q = ((abs((textLocal(p) - text.box.xy)) - text.box.zw) + vec2(3.0));
  float distance_ = _flow3_shared(q, q.x, q.y);
  float aa = ((1.0 / max(font.pixelRatio, 0.0001)) * 0.5);
  float coverage = (1.0 - _smoothstep_f32((-aa), aa, distance_));
  float border = (1.0 - _smoothstep_f32((-0.7 - aa), (-0.7 + aa), distance_));
  vec3 fill = mix(u.background.rgb, vec3(0.995), 0.8);
  _ret = vec4(mix(vec3(0.8, 0.84, 0.9), fill, border), (coverage * 0.94));
}
`,blocks:{u:"u_block_",text:"text_block_",font:"font_block_"},samplers:{}},fieldFragment:{fragment:`#version 300 es
precision highp float;
precision highp int;

struct FontUniforms {
  float pixelRatio;
};

struct DataUniforms {
  vec2 resolution;
  vec2 lower;
  vec2 span;
  vec2 logarithmic;
  float grid;
  vec4 labelStyle;
  float layer;
  vec4 background;
  vec4 legend;
  float focus;
};

struct Surface {
  vec4 position;
  vec2 uv;
};

struct FieldUniforms {
  vec4 bounds;
  vec2 range;
  uvec2 shape;
  uint palette;
  uint origin;
  uint mode;
  uint interpolation;
  float alpha;
  uint levels;
  float lineWidth;
};
layout(std140) uniform u_block_ {
  DataUniforms u;
};

uniform highp sampler2D points;

layout(std140) uniform field_block_ {
  FieldUniforms field;
};

layout(std140) uniform font_block_ {
  FontUniforms font;
};
float _sfetch(highp sampler2D t, int i) {
  int w = textureSize(t, 0).x;
  return texelFetch(t, ivec2(i % w, i / w), 0).r;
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

uvec2 _f2u(vec2 x) {
  return uvec2(_f2u(x.x), _f2u(x.y));
}
float _smoothstep_f32(float lo, float hi, float x) {
  return ((lo == hi) ? float((x > lo)) : smoothstep(lo, hi, x));
}

vec3 colorMap(float value, uint palette) {
  float t = clamp(value, 0.0, 1.0);
  if ((palette == 3u)) {
    return vec3(t);
  }
  if ((palette == 2u)) {
    vec3 _cse0 = vec3(0.87);
    return mix(mix(_cse0, vec3(0.71, 0.02, 0.15), ((t * 2.0) - 1.0)), mix(vec3(0.23, 0.3, 0.75), _cse0, (t * 2.0)), bvec3((t < 0.5)));
  }
  vec3 a = vec3(0.267, 0.005, 0.329);
  vec3 b = vec3(0.23, 0.322, 0.546);
  vec3 c = vec3(0.128, 0.567, 0.551);
  vec3 d = vec3(0.369, 0.789, 0.383);
  vec3 e = vec3(0.993, 0.906, 0.144);
  if ((palette == 1u)) {
    a = vec3(0.05, 0.03, 0.528);
    b = vec3(0.495, 0.012, 0.658);
    c = vec3(0.798, 0.28, 0.47);
    d = vec3(0.973, 0.586, 0.252);
    e = vec3(0.94, 0.975, 0.131);
  }
  if ((t < 0.25)) {
    return mix(a, b, (t * 4.0));
  }
  if ((t < 0.5)) {
    return mix(b, c, ((t * 4.0) - 1.0));
  }
  if ((t < 0.75)) {
    return mix(c, d, ((t * 4.0) - 2.0));
  }
  return mix(d, e, ((t * 4.0) - 3.0));
}

vec2 extent() {
  return max((u.resolution - vec2(100.0, 104.0)), vec2(1.0));
}

float fieldAt(int column, int row) {
  uint x = uint(clamp(column, 0, (int(field.shape.y) - 1)));
  uint y = uint(clamp(row, 0, (int(field.shape.x) - 1)));
  return _sfetch(points, int(((y * field.shape.y) + x)));
}

float fieldLevel(uint index) {
  return _sfetch(points, int(((field.shape.x * field.shape.y) + index)));
}

vec4 fieldColors(float value) {
  uint _licm0 = field.levels;
  if ((field.mode != 2u)) {
    return vec4(colorMap(((value - field.range.x) / (field.range.y - field.range.x)), field.palette), 1.0);
  }
  uint below = 0u;
  for (uint i = 0u; (i < _licm0); i = (i + 1u)) {
    bool _ifc0 = (value >= fieldLevel(i));
    below = (_ifc0 ? (i + 1u) : below);
  }
  uint _cse0 = (_licm0 - 1u);
  if (((below == 0u) || (value > fieldLevel(_cse0)))) {
    return vec4(0.0);
  }
  return vec4(colorMap(((float(min(below, _cse0)) - 0.5) / float(_cse0)), field.palette), 1.0);
}

float nearestLevel(float value) {
  uint _licm0 = field.levels;
  float distance_ = 100000000000000000000.0;
  for (uint i = 0u; (i < _licm0); i = (i + 1u)) {
    distance_ = min(distance_, abs((value - fieldLevel(i))));
  }
  return distance_;
}

uvec2 _flow11_shared(vec2 _flow8_input, uint _flow9_input, uint _flow10_input) {
  return _f2u(clamp(floor((_flow8_input + vec2(0.5))), vec2(0.0), vec2((float(_flow9_input) - 1.0), (float(_flow10_input) - 1.0))));
}
in vec2 uv;
layout(location = 0) out vec4 _ret;

vec4 fieldFragment_impl(Surface v) {
  vec2 p = (vec2(v.uv.x, (1.0 - v.uv.y)) * u.resolution);
  vec2 _cse0 = vec2(76.0, 42.0);
  vec2 _cse1 = extent();
  vec2 _i5_position = ((p - _cse0) / _cse1);
  vec2 _i5_scaled = (u.lower + (vec2(_i5_position.x, (1.0 - _i5_position.y)) * u.span));
  bool _cse2 = (u.logarithmic.x > 0.0);
  bool _cse3 = (u.logarithmic.y > 0.0);
  vec2 _i5_value = vec2(mix(_i5_scaled.x, pow(10.0, _i5_scaled.x), _cse2), mix(_i5_scaled.y, pow(10.0, _i5_scaled.y), _cse3));
  vec2 _cse4 = (field.bounds.zw - field.bounds.xy);
  vec2 _i5_fraction = ((_i5_value - field.bounds.xy) / _cse4);
  float _cse8 = float(field.shape.x);
  vec2 _cse5 = vec2(float(field.shape.y), _cse8);
  vec2 _i5_coordinate = ((_i5_fraction * _cse5) - vec2(0.5));
  if ((field.origin != 0u)) {
    _i5_coordinate.y = ((_cse8 - 1.0) - _i5_coordinate.y);
  }
  uvec2 _i5_nearest = _flow11_shared(_i5_coordinate, field.shape.y, field.shape.x);
  uint _i5_index = ((_i5_nearest.y * field.shape.y) + _i5_nearest.x);
  float _i5_sample = _sfetch(points, int(_i5_index));
  vec2 _cse6 = vec2(0.0);
  vec2 _i5_gradient = _cse6;
  if ((field.interpolation != 0u)) {
    ivec2 _i5_low = _f2i(floor(_i5_coordinate));
    vec2 _i5_t = fract(_i5_coordinate);
    float _i5_a = fieldAt(_i5_low.x, _i5_low.y);
    int _gv0 = (_i5_low.x + 1);
    float _i5_b = fieldAt(_gv0, _i5_low.y);
    int _gv1 = (_i5_low.y + 1);
    float _i5_c = fieldAt(_i5_low.x, _gv1);
    float _i5_d = fieldAt(_gv0, _gv1);
    _i5_sample = mix(mix(_i5_a, _i5_b, _i5_t.x), mix(_i5_c, _i5_d, _i5_t.x), _i5_t.y);
    vec2 _i5_dataRate = ((u.span / _cse1) * vec2(mix(1.0, (_i5_value.x * 2.302585092994046), _cse2), mix(1.0, (_i5_value.y * 2.302585092994046), _cse3)));
    _i5_gradient = (((vec2(mix((_i5_b - _i5_a), (_i5_d - _i5_c), _i5_t.y), mix((_i5_c - _i5_a), (_i5_d - _i5_b), _i5_t.x)) * _cse5) / _cse4) * _i5_dataRate);
  }
  float _i5_spec10_field = _i5_sample;
  bool _i5_spec11_field = ((all(greaterThanEqual(_i5_fraction, _cse6)) && all(lessThanEqual(_i5_fraction, vec2(1.0)))) && (abs(_i5_sample) <= 3.4028234e+38));
  vec2 _i5_spec13_field = _i5_gradient;
  float magnitude = max(abs(_i5_spec13_field.x), abs(_i5_spec13_field.y));
  float rate = mix(0.0, (magnitude * length((_i5_spec13_field / max(magnitude, 1e-30)))), (magnitude > 0.0));
  if (((any(lessThan(p, _cse0)) || any(greaterThan(p, (_cse0 + _cse1)))) || (_i5_spec11_field == false))) {
    return vec4(0.0);
  }
  vec4 tint = fieldColors(_i5_spec10_field);
  float distance_ = (nearestLevel(_i5_spec10_field) / max(rate, 1e-30));
  float aa = ((1.0 / max(font.pixelRatio, 0.0001)) * 0.5);
  float _sel4 = 0.0;
  if ((field.mode == 1u)) {
    if (((rate > 1e-30) && (rate < 3.4028234e+38))) {
      float _cse7 = (field.lineWidth * 0.5);
      _sel4 = (1.0 - _smoothstep_f32(max(0.0, (_cse7 - aa)), (_cse7 + aa), distance_));
    } else {
      _sel4 = 0.0;
    }
  } else {
    _sel4 = 1.0;
  }
  float coverage = _sel4;
  return vec4(tint.rgb, ((tint.a * field.alpha) * coverage));
}

void main() {
  Surface v;
  v.position = gl_FragCoord;
  v.uv = uv;
  _ret = fieldFragment_impl(v);
}
`,blocks:{u:"u_block_",field:"field_block_",font:"font_block_"},samplers:{},data:["points"]},fieldPickFragment:{fragment:`#version 300 es
precision highp float;
precision highp int;

struct DataUniforms {
  vec2 resolution;
  vec2 lower;
  vec2 span;
  vec2 logarithmic;
  float grid;
  vec4 labelStyle;
  float layer;
  vec4 background;
  vec4 legend;
  float focus;
};

struct Surface {
  vec4 position;
  vec2 uv;
};

struct DataPickUniforms {
  vec2 pixel;
  float radius;
  uint series;
};

struct FieldUniforms {
  vec4 bounds;
  vec2 range;
  uvec2 shape;
  uint palette;
  uint origin;
  uint mode;
  uint interpolation;
  float alpha;
  uint levels;
  float lineWidth;
};
layout(std140) uniform u_block_ {
  DataUniforms u;
};

uniform highp sampler2D points;

layout(std140) uniform query_block_ {
  DataPickUniforms query;
};

layout(std140) uniform field_block_ {
  FieldUniforms field;
};
float _sfetch(highp sampler2D t, int i) {
  int w = textureSize(t, 0).x;
  return texelFetch(t, ivec2(i % w, i / w), 0).r;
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

uvec2 _f2u(vec2 x) {
  return uvec2(_f2u(x.x), _f2u(x.y));
}
vec3 colorMap(float value, uint palette) {
  float t = clamp(value, 0.0, 1.0);
  if ((palette == 3u)) {
    return vec3(t);
  }
  if ((palette == 2u)) {
    vec3 _cse0 = vec3(0.87);
    return mix(mix(_cse0, vec3(0.71, 0.02, 0.15), ((t * 2.0) - 1.0)), mix(vec3(0.23, 0.3, 0.75), _cse0, (t * 2.0)), bvec3((t < 0.5)));
  }
  vec3 a = vec3(0.267, 0.005, 0.329);
  vec3 b = vec3(0.23, 0.322, 0.546);
  vec3 c = vec3(0.128, 0.567, 0.551);
  vec3 d = vec3(0.369, 0.789, 0.383);
  vec3 e = vec3(0.993, 0.906, 0.144);
  if ((palette == 1u)) {
    a = vec3(0.05, 0.03, 0.528);
    b = vec3(0.495, 0.012, 0.658);
    c = vec3(0.798, 0.28, 0.47);
    d = vec3(0.973, 0.586, 0.252);
    e = vec3(0.94, 0.975, 0.131);
  }
  if ((t < 0.25)) {
    return mix(a, b, (t * 4.0));
  }
  if ((t < 0.5)) {
    return mix(b, c, ((t * 4.0) - 1.0));
  }
  if ((t < 0.75)) {
    return mix(c, d, ((t * 4.0) - 2.0));
  }
  return mix(d, e, ((t * 4.0) - 3.0));
}

vec2 extent() {
  return max((u.resolution - vec2(100.0, 104.0)), vec2(1.0));
}

float fieldAt(int column, int row) {
  uint x = uint(clamp(column, 0, (int(field.shape.y) - 1)));
  uint y = uint(clamp(row, 0, (int(field.shape.x) - 1)));
  return _sfetch(points, int(((y * field.shape.y) + x)));
}

float fieldLevel(uint index) {
  return _sfetch(points, int(((field.shape.x * field.shape.y) + index)));
}

vec4 fieldColors(float value) {
  uint _licm0 = field.levels;
  if ((field.mode != 2u)) {
    return vec4(colorMap(((value - field.range.x) / (field.range.y - field.range.x)), field.palette), 1.0);
  }
  uint below = 0u;
  for (uint i = 0u; (i < _licm0); i = (i + 1u)) {
    bool _ifc0 = (value >= fieldLevel(i));
    below = (_ifc0 ? (i + 1u) : below);
  }
  uint _cse0 = (_licm0 - 1u);
  if (((below == 0u) || (value > fieldLevel(_cse0)))) {
    return vec4(0.0);
  }
  return vec4(colorMap(((float(min(below, _cse0)) - 0.5) / float(_cse0)), field.palette), 1.0);
}

float nearestLevel(float value) {
  uint _licm0 = field.levels;
  float distance_ = 100000000000000000000.0;
  for (uint i = 0u; (i < _licm0); i = (i + 1u)) {
    distance_ = min(distance_, abs((value - fieldLevel(i))));
  }
  return distance_;
}

uvec2 _flow11_shared(vec2 _flow8_input, uint _flow9_input, uint _flow10_input) {
  return _f2u(clamp(floor((_flow8_input + vec2(0.5))), vec2(0.0), vec2((float(_flow9_input) - 1.0), (float(_flow10_input) - 1.0))));
}
in vec2 uv;
layout(location = 0) out uvec4 _ret;

void main() {
  Surface v;
  v.position = gl_FragCoord;
  v.uv = uv;
  vec2 p = query.pixel;
  vec2 _cse0 = vec2(76.0, 42.0);
  vec2 _cse1 = extent();
  vec2 _i2_position = ((p - _cse0) / _cse1);
  vec2 _i2_scaled = (u.lower + (vec2(_i2_position.x, (1.0 - _i2_position.y)) * u.span));
  bool _cse2 = (u.logarithmic.x > 0.0);
  bool _cse3 = (u.logarithmic.y > 0.0);
  vec2 _i2_value = vec2(mix(_i2_scaled.x, pow(10.0, _i2_scaled.x), _cse2), mix(_i2_scaled.y, pow(10.0, _i2_scaled.y), _cse3));
  vec2 _cse4 = (field.bounds.zw - field.bounds.xy);
  vec2 _i2_fraction = ((_i2_value - field.bounds.xy) / _cse4);
  float _cse7 = float(field.shape.x);
  vec2 _cse5 = vec2(float(field.shape.y), _cse7);
  vec2 _i2_coordinate = ((_i2_fraction * _cse5) - vec2(0.5));
  if ((field.origin != 0u)) {
    _i2_coordinate.y = ((_cse7 - 1.0) - _i2_coordinate.y);
  }
  uvec2 _i2_nearest = _flow11_shared(_i2_coordinate, field.shape.y, field.shape.x);
  uint _i2_index = ((_i2_nearest.y * field.shape.y) + _i2_nearest.x);
  float _i2_sample = _sfetch(points, int(_i2_index));
  vec2 _cse6 = vec2(0.0);
  vec2 _i2_gradient = _cse6;
  if ((field.interpolation != 0u)) {
    ivec2 _i2_low = _f2i(floor(_i2_coordinate));
    vec2 _i2_t = fract(_i2_coordinate);
    float _i2_a = fieldAt(_i2_low.x, _i2_low.y);
    int _gv0 = (_i2_low.x + 1);
    float _i2_b = fieldAt(_gv0, _i2_low.y);
    int _gv1 = (_i2_low.y + 1);
    float _i2_c = fieldAt(_i2_low.x, _gv1);
    float _i2_d = fieldAt(_gv0, _gv1);
    _i2_sample = mix(mix(_i2_a, _i2_b, _i2_t.x), mix(_i2_c, _i2_d, _i2_t.x), _i2_t.y);
    vec2 _i2_dataRate = ((u.span / _cse1) * vec2(mix(1.0, (_i2_value.x * 2.302585092994046), _cse2), mix(1.0, (_i2_value.y * 2.302585092994046), _cse3)));
    _i2_gradient = (((vec2(mix((_i2_b - _i2_a), (_i2_d - _i2_c), _i2_t.y), mix((_i2_c - _i2_a), (_i2_d - _i2_b), _i2_t.x)) * _cse5) / _cse4) * _i2_dataRate);
  }
  float _i2ret_value = _i2_sample;
  bool _i2ret_valid = ((all(greaterThanEqual(_i2_fraction, _cse6)) && all(lessThanEqual(_i2_fraction, vec2(1.0)))) && (abs(_i2_sample) <= 3.4028234e+38));
  vec2 _i2ret_gradient = _i2_gradient;
  if ((((any(lessThan(p, _cse0)) || any(greaterThan(p, (_cse0 + _cse1)))) || (_i2ret_valid == false)) || (fieldColors(_i2ret_value).a == 0.0))) {
    discard;
  }
  if ((field.mode == 1u)) {
    float magnitude = max(abs(_i2ret_gradient.x), abs(_i2ret_gradient.y));
    float rate = mix(0.0, (magnitude * length((_i2ret_gradient / max(magnitude, 1e-30)))), (magnitude > 0.0));
    if (((((rate > 1e-30) && (rate < 3.4028234e+38)) == false) || ((nearestLevel(_i2ret_value) / rate) > (query.radius + (field.lineWidth * 0.5))))) {
      discard;
    }
  }
  _ret = uvec4((query.series + 1u), (_i2_index + 1u), 0u, 1u);
}
`,blocks:{u:"u_block_",query:"query_block_",field:"field_block_"},samplers:{},data:["points"]},colorBarFragment:{fragment:`#version 300 es
precision highp float;
precision highp int;

struct FontUniforms {
  float pixelRatio;
};

struct NumberFormat {
  float value;
  bool negative;
  bool scientific;
  int decimals;
  int digits;
  int exponent;
  int length;
};

struct DataUniforms {
  vec2 resolution;
  vec2 lower;
  vec2 span;
  vec2 logarithmic;
  float grid;
  vec4 labelStyle;
  float layer;
  vec4 background;
  vec4 legend;
  float focus;
};

struct FieldUniforms {
  vec4 bounds;
  vec2 range;
  uvec2 shape;
  uint palette;
  uint origin;
  uint mode;
  uint interpolation;
  float alpha;
  uint levels;
  float lineWidth;
};
layout(std140) uniform u_block_ {
  DataUniforms u;
};

uniform highp sampler2D points;

layout(std140) uniform field_block_ {
  FieldUniforms field;
};

uniform sampler2D glyphAtlas;

layout(std140) uniform font_block_ {
  FontUniforms font;
};
float _sfetch(highp sampler2D t, int i) {
  int w = textureSize(t, 0).x;
  return texelFetch(t, ivec2(i % w, i / w), 0).r;
}
int _irem(int a, int b) {
  int d = (b == 0 || (a == int(0x80000000u) && b == -1)) ? 1 : b;
  return a - (a / d) * d;
}

int _f2i(float x) {
  return int(mix(clamp(x, -2147483648.0, 2147483520.0), 0.0, isnan(x)));
}

ivec2 _f2i(vec2 x) {
  return ivec2(_f2i(x.x), _f2i(x.y));
}
float _smoothstep_f32(float lo, float hi, float x) {
  return ((lo == hi) ? float((x > lo)) : smoothstep(lo, hi, x));
}

vec3 colorMap(float value, uint palette) {
  float t = clamp(value, 0.0, 1.0);
  if ((palette == 3u)) {
    return vec3(t);
  }
  if ((palette == 2u)) {
    vec3 _cse0 = vec3(0.87);
    return mix(mix(_cse0, vec3(0.71, 0.02, 0.15), ((t * 2.0) - 1.0)), mix(vec3(0.23, 0.3, 0.75), _cse0, (t * 2.0)), bvec3((t < 0.5)));
  }
  vec3 a = vec3(0.267, 0.005, 0.329);
  vec3 b = vec3(0.23, 0.322, 0.546);
  vec3 c = vec3(0.128, 0.567, 0.551);
  vec3 d = vec3(0.369, 0.789, 0.383);
  vec3 e = vec3(0.993, 0.906, 0.144);
  if ((palette == 1u)) {
    a = vec3(0.05, 0.03, 0.528);
    b = vec3(0.495, 0.012, 0.658);
    c = vec3(0.798, 0.28, 0.47);
    d = vec3(0.973, 0.586, 0.252);
    e = vec3(0.94, 0.975, 0.131);
  }
  if ((t < 0.25)) {
    return mix(a, b, (t * 4.0));
  }
  if ((t < 0.5)) {
    return mix(b, c, ((t * 4.0) - 1.0));
  }
  if ((t < 0.75)) {
    return mix(c, d, ((t * 4.0) - 2.0));
  }
  return mix(d, e, ((t * 4.0) - 3.0));
}

vec2 glyphLayers(vec2 p, int code, float fontSize, float halo) {
  int _i0ret = 0;
  bool _cse0 = (code >= 32);
  int _cse1 = (code - 32);
  if ((_cse0 && (code < 256))) {
    _i0ret = _cse1;
  } else {
    if (((code >= 880) && (code < 1024))) {
      _i0ret = ((224 + code) - 880);
    } else {
      if (((code >= 12592) && (code < 12688))) {
        _i0ret = ((368 + code) - 12592);
      } else {
        _i0ret = (((code >= 44032) && (code <= 55203)) ? ((464 + code) - 44032) : (((code >= 8192) && (code < 8960)) ? ((11636 + code) - 8192) : 12404));
      }
    }
  }
  int index = _i0ret;
  float _cse2 = (fontSize * font.pixelRatio);
  float referenceSize = 24.0;
  vec2 cell = vec2(30.0, 36.0);
  ivec2 origin = ivec2((_irem(index, 132) * 30), ((index / 132) * 36));
  if ((_cse0 && (code < 128))) {
    if ((_cse2 <= 14.0)) {
      referenceSize = 12.0;
      cell = vec2(15.0, 18.0);
      origin = ivec2((_cse1 * 15), 3384);
    } else if ((_cse2 > 28.0)) {
      referenceSize = 48.0;
      cell = vec2(60.0, 72.0);
      origin = ivec2((_irem(_cse1, 66) * 60), (3402 + ((_cse1 / 66) * 72)));
    }
  }
  vec2 q = ((p * (referenceSize / fontSize)) - vec2(0.5));
  if (((((q.x < 0.0) || (q.y < 0.0)) || (q.x >= (cell.x - 1.0))) || (q.y >= (cell.y - 1.0)))) {
    return vec2(0.0);
  }
  ivec2 base = _f2i(floor(q));
  vec2 t = fract(q);
  ivec2 _gv0 = (origin + base);
  float a = texelFetch(glyphAtlas, _gv0, int(0u)).r;
  float b = texelFetch(glyphAtlas, (_gv0 + ivec2(1, 0)), int(0u)).r;
  float c = texelFetch(glyphAtlas, (_gv0 + ivec2(0, 1)), int(0u)).r;
  float d = texelFetch(glyphAtlas, (_gv0 + ivec2(1, 1)), int(0u)).r;
  float distance_ = mix(mix(a, b, t.x), mix(c, d, t.x), t.y);
  float width = max((2.52 / max(_cse2, 1.0)), 0.003921568859368563);
  float fill = _smoothstep_f32((0.75 - width), (0.75 + width), distance_);
  float outerEdge = (0.75 - ((min(halo, (fontSize * 0.1)) * 3.0) / fontSize));
  return vec2(fill, _smoothstep_f32((outerEdge - width), (outerEdge + width), distance_));
}

NumberFormat numberFormat(float input_, float spacing) {
  float _cse1 = abs(spacing);
  float value = mix(input_, 0.0, (abs(input_) < (_cse1 * 0.0001)));
  float magnitude = abs(value);
  int exponent = _f2i(floor((log2(max(magnitude, 1e-30)) / 3.321928094887362)));
  bool scientific = ((magnitude > 0.0) && ((exponent >= 5) || (exponent < -3)));
  float _cse0 = log2(max(_cse1, 1e-30));
  int decimals = _f2i(clamp(ceil(((-_cse0) / 3.321928094887362)), 0.0, 6.0));
  int digits = 1;
  if (scientific) {
    float _gv0 = float(exponent);
    decimals = _f2i(clamp(ceil((_gv0 - (_cse0 / 3.321928094887362))), 0.0, 6.0));
    float scale = pow(10.0, float(decimals));
    magnitude = floor((((magnitude / pow(10.0, _gv0)) * scale) + 0.5));
    bool _ifc0 = (magnitude >= (10.0 * scale));
    magnitude = mix(magnitude, scale, _ifc0);
    exponent = (_ifc0 ? (exponent + 1) : exponent);
  } else {
    float _gv1 = pow(10.0, float(decimals));
    magnitude = floor(((magnitude * _gv1) + 0.5));
    digits = (_f2i(floor((log2(max(floor((magnitude / _gv1)), 1.0)) / 3.321928094887362))) + 1);
  }
  for (int i = 0; (i < 6); i = (i + 1)) {
    bool _ifc1 = ((decimals > 0) && (abs((magnitude - (floor((magnitude / 10.0)) * 10.0))) < 0.01));
    magnitude = mix(magnitude, (magnitude / 10.0), _ifc1);
    decimals = (_ifc1 ? (decimals - 1) : decimals);
  }
  bool negative = (value < 0.0);
  int length_ = (scientific ? ((5 + ((decimals > 0) ? (1 + decimals) : 0)) + (negative ? 1 : 0)) : ((digits + ((decimals > 0) ? (1 + decimals) : 0)) + (negative ? 1 : 0)));
  return NumberFormat(magnitude, negative, scientific, decimals, digits, exponent, length_);
}

vec2 tickNumberLayers(vec2 p, float value, float spacing, float align, float fontSize, float halo) {
  NumberFormat n = numberFormat(value, spacing);
  float advance = (fontSize * 0.625);
  vec2 offset = (p + vec2(((float(n.length) * advance) * align), 0.0));
  vec2 _cse0 = vec2(0.0);
  if (((offset.y < 0.0) || (offset.y > (fontSize * 1.5)))) {
    return _cse0;
  }
  int column = _f2i(floor((offset.x / advance)));
  float atlasBearing = (fontSize * 0.125);
  vec2 coverage = _cse0;
  for (int neighbor = -1; (neighbor <= 1); neighbor = (neighbor + 1)) {
    int index = (column + neighbor);
    if (((index >= 0) && (index < n.length))) {
      vec2 local = vec2(((offset.x - (float(index) * advance)) + atlasBearing), offset.y);
      int _i1ret = 0;
      int _i1_i = index;
      if ((n.negative && (_i1_i == 0))) {
        _i1ret = 45;
      } else {
        _i1_i = (_i1_i - (n.negative ? 1 : 0));
        if (n.scientific) {
          bool _gv0 = (n.decimals > 0);
          int _i1_mantissaLength = (1 + (_gv0 ? (1 + n.decimals) : 0));
          if ((_i1_i < _i1_mantissaLength)) {
            if ((_gv0 && (_i1_i == 1))) {
              _i1ret = 46;
            } else {
              int _i1_digit = (_i1_i - ((_i1_i > 1) ? 1 : 0));
              _i1ret = (48 + _irem(_f2i(floor((n.value / pow(10.0, float((n.decimals - _i1_digit)))))), 10));
            }
          } else {
            int _i1_suffix = (_i1_i - _i1_mantissaLength);
            if ((_i1_suffix == 0)) {
              _i1ret = 101;
            } else {
              if ((_i1_suffix == 1)) {
                _i1ret = ((n.exponent < 0) ? 45 : 43);
              } else {
                _i1ret = ((_i1_suffix == 2) ? (48 + (abs(n.exponent) / 10)) : (48 + _irem(abs(n.exponent), 10)));
              }
            }
          }
        } else {
          if (((n.decimals > 0) && (_i1_i == n.digits))) {
            _i1ret = 46;
          } else {
            int _i1_digit_1 = (_i1_i - ((_i1_i > n.digits) ? 1 : 0));
            _i1ret = (48 + _irem(_f2i(floor((n.value / pow(10.0, float((((n.digits + n.decimals) - _i1_digit_1) - 1)))))), 10));
          }
        }
      }
      coverage = max(coverage, glyphLayers(local, _i1ret, fontSize, halo));
    }
  }
  return coverage;
}

float boxDistance(vec2 p, vec2 a, vec2 b) {
  vec2 q = (abs((p - ((a + b) * 0.5))) - (abs((b - a)) * 0.5));
  return (length(max(q, vec2(0.0))) + min(max(q.x, q.y), 0.0));
}

float fieldLevel(uint index) {
  return _sfetch(points, int(((field.shape.x * field.shape.y) + index)));
}

vec4 fieldColors(float value) {
  uint _licm0 = field.levels;
  if ((field.mode != 2u)) {
    return vec4(colorMap(((value - field.range.x) / (field.range.y - field.range.x)), field.palette), 1.0);
  }
  uint below = 0u;
  for (uint i = 0u; (i < _licm0); i = (i + 1u)) {
    bool _ifc0 = (value >= fieldLevel(i));
    below = (_ifc0 ? (i + 1u) : below);
  }
  uint _cse0 = (_licm0 - 1u);
  if (((below == 0u) || (value > fieldLevel(_cse0)))) {
    return vec4(0.0);
  }
  return vec4(colorMap(((float(min(below, _cse0)) - 0.5) / float(_cse0)), field.palette), 1.0);
}
in vec2 uv;
layout(location = 0) out vec4 _ret;

void main() {
  float _licm0 = field.range.x;
  float _licm1 = field.range.y;
  float _licm2 = (u.labelStyle.x * 0.75);
  float _licm3 = ((field.range.y - field.range.x) * 0.5);
  float _licm4 = u.labelStyle.x;
  float _licm5 = u.labelStyle.z;
  vec2 p = (vec2(uv.x, (1.0 - uv.y)) * u.resolution);
  float height = min(140.0, (u.resolution.y * 0.4));
  float _cse0 = (u.resolution.x - 40.0);
  vec2 lo = vec2(_cse0, 58.0);
  vec2 hi = (lo + vec2(10.0, height));
  float fraction = clamp((1.0 - ((p.y - 58.0) / height)), 0.0, 1.0);
  float value = mix(_licm0, _licm1, fraction);
  vec4 tint = fieldColors(value);
  float distance_ = boxDistance(p, lo, hi);
  float aa = ((1.0 / max(font.pixelRatio, 0.0001)) * 0.5);
  float coverage = ((1.0 - _smoothstep_f32((-aa), aa, distance_)) * tint.a);
  vec2 layers = vec2(0.0);
  float _licm6 = (_cse0 - 5.0);
  for (int i = 0; (i < 3); i = (i + 1)) {
    float t = (float(i) * 0.5);
    float n = mix(_licm0, _licm1, t);
    vec2 local = (p - vec2(_licm6, ((58.0 + ((1.0 - t) * height)) - _licm2)));
    layers = max(layers, tickNumberLayers(local, n, _licm3, 1.0, _licm4, _licm5));
  }
  float alpha = max(coverage, layers.y);
  vec3 ink = mix(u.background.rgb, vec3(0.2, 0.26, 0.34), (layers.x / max(layers.y, 1e-20)));
  _ret = vec4(mix(tint.rgb, ink, (layers.y / max(alpha, 1e-20))), alpha);
}
`,blocks:{u:"u_block_",field:"field_block_",font:"font_block_"},samplers:{glyphAtlas:null},data:["points"]},annotationFragment:{fragment:`#version 300 es
precision highp float;
precision highp int;

struct FontUniforms {
  float pixelRatio;
};

struct DataUniforms {
  vec2 resolution;
  vec2 lower;
  vec2 span;
  vec2 logarithmic;
  float grid;
  vec4 labelStyle;
  float layer;
  vec4 background;
  vec4 legend;
  float focus;
};

struct TextUniforms {
  vec4 color;
  vec4 box;
  vec4 anchor;
  vec2 offset;
  vec2 target;
  vec4 arrow;
};

struct Surface {
  vec4 position;
  vec2 uv;
};
layout(std140) uniform u_block_ {
  DataUniforms u;
};

layout(std140) uniform text_block_ {
  TextUniforms text;
};

layout(std140) uniform font_block_ {
  FontUniforms font;
};
float _smoothstep_f32(float lo, float hi, float x) {
  return ((lo == hi) ? float((x > lo)) : smoothstep(lo, hi, x));
}

vec2 extent() {
  return max((u.resolution - vec2(100.0, 104.0)), vec2(1.0));
}

vec2 pixelPoint(vec2 p) {
  vec2 q = vec2(mix(p.x, (log2(max(p.x, 1e-30)) / 3.321928094887362), (u.logarithmic.x > 0.0)), mix(p.y, (log2(max(p.y, 1e-30)) / 3.321928094887362), (u.logarithmic.y > 0.0)));
  vec2 position = ((q - u.lower) / u.span);
  return (vec2(76.0, 42.0) + (vec2(position.x, (1.0 - position.y)) * extent()));
}

float line(vec2 p, vec2 a, vec2 b, float radius) {
  vec2 d = (b - a);
  vec2 _cse0 = (p - a);
  float t = clamp((dot(_cse0, d) / max(dot(d, d), 0.00001)), 0.0, 1.0);
  float aa = ((1.0 / max(font.pixelRatio, 0.0001)) * 0.5);
  return (1.0 - _smoothstep_f32(max(0.0, (radius - aa)), (radius + aa), length((_cse0 - (t * d)))));
}

float _flow7_shared(vec2 _flow4_input, vec2 _flow5_input, vec2 _flow6_input) {
  return clamp((dot((_flow4_input - _flow5_input), _flow6_input) / max(dot(_flow6_input, _flow6_input), 1e-20)), 0.0, 1.0);
}

float segmentDistance(vec2 p, vec2 a, vec2 b) {
  vec2 delta = (b - a);
  float t = _flow7_shared(p, a, delta);
  return length(((p - a) - (t * delta)));
}

vec2 textPoint(vec2 p) {
  if ((text.anchor.z == 0.0)) {
    return p;
  }
  float c = cos(text.anchor.w);
  float sine = sin(text.anchor.w);
  return ((pixelPoint(text.anchor.xy) + text.offset) + vec2(((c * p.x) + (sine * p.y)), (((-sine) * p.x) + (c * p.y))));
}

vec2 textLocal(vec2 p) {
  if ((text.anchor.z == 0.0)) {
    return p;
  }
  vec2 delta = ((p - pixelPoint(text.anchor.xy)) - text.offset);
  float c = cos(text.anchor.w);
  float sine = sin(text.anchor.w);
  return vec2(((c * delta.x) - (sine * delta.y)), ((sine * delta.x) + (c * delta.y)));
}

float triangleDistance(vec2 p, vec2 a, vec2 b, vec2 c) {
  vec2 ab = (b - a);
  vec2 bc = (c - b);
  vec2 ca = (a - c);
  vec2 pa = (p - a);
  vec2 pb = (p - b);
  vec2 pc = (p - c);
  float x = ((ab.x * pa.y) - (ab.y * pa.x));
  float y = ((bc.x * pb.y) - (bc.y * pb.x));
  float z = ((ca.x * pc.y) - (ca.y * pc.x));
  bool inside = ((((x >= 0.0) && (y >= 0.0)) && (z >= 0.0)) || (((x <= 0.0) && (y <= 0.0)) && (z <= 0.0)));
  float distance_ = min(segmentDistance(p, a, b), min(segmentDistance(p, b, c), segmentDistance(p, c, a)));
  return mix(distance_, (-distance_), inside);
}
in vec2 uv;
layout(location = 0) out vec4 _ret;

vec4 annotationFragment_impl(Surface v) {
  vec2 p = (vec2(v.uv.x, (1.0 - v.uv.y)) * u.resolution);
  vec2 target = pixelPoint(text.target);
  vec2 localTarget = textLocal(target);
  vec2 start = textPoint(clamp(localTarget, (text.box.xy - text.box.zw), (text.box.xy + text.box.zw)));
  vec2 _gv0 = (target - start);
  float lengthToTarget = length(_gv0);
  if ((lengthToTarget < 0.0001)) {
    return vec4(0.0);
  }
  vec2 direction = (_gv0 / lengthToTarget);
  vec2 normal = vec2((-direction.y), direction.x);
  float size = min(text.arrow.z, (lengthToTarget * 0.5));
  vec2 back = (target - (direction * size));
  float aa = ((1.0 / max(font.pixelRatio, 0.0001)) * 0.5);
  float _sel5;
  if ((size > 0.0)) {
    vec2 _lc0 = ((normal * size) * 0.4);
    _sel5 = (1.0 - _smoothstep_f32((-aa), aa, triangleDistance(p, target, (back + _lc0), (back - _lc0))));
  } else {
    _sel5 = 0.0;
  }
  float head = _sel5;
  float _sel6;
  if ((text.arrow.y > 0.0)) {
    _sel6 = line(p, start, back, (text.arrow.y * 0.5));
  } else {
    _sel6 = 0.0;
  }
  float shaft = _sel6;
  return vec4(text.color.rgb, (text.color.a * max(shaft, head)));
}

void main() {
  Surface v;
  v.position = gl_FragCoord;
  v.uv = uv;
  _ret = annotationFragment_impl(v);
}
`,blocks:{u:"u_block_",text:"text_block_",font:"font_block_"},samplers:{}}}}};var ei={color:{srcFactor:"src-alpha",dstFactor:"one-minus-src-alpha",operation:"add"},alpha:{srcFactor:"one",dstFactor:"one-minus-src-alpha",operation:"add"}};function Sn(r,e){return(r>=12592&&r<=55203?16:10)*e/16}function Ce(r,e){return Array.from(r).reduce((t,n)=>t+Sn(n.codePointAt(0),e),0)}function ti(r,e,t,n,i=0,a=!1){let s=[],o=-Ce(r,n)*i;for(let f of r){let c=f.codePointAt(0);for(let[l,d]of[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]])s.push(e+(a?0:o),t+(a?-o:0),c,n,a?1:0,l,d);o+=Sn(c,n)}return new Float32Array(s)}var ue=class r{constructor(e,t,n,i){this.canvas=e;this.device=t;this.target=n;this.format=i;this.session=new re(t,e.ownerDocument.defaultView)}axes;series;text;labelPlate;picking;fieldPipeline;fieldPicking;colorBar;annotationLine;glyphs;fullGlyphs=!1;glyphUpgrade;program;samples=new Map;fields=new Map;destroyed=!1;session;get backend(){return this.device.tier}static async create(e,t="auto"){if(!["auto","webgpu","webgl2"].includes(t))throw new TypeError("Unknown plot backend.");let n=e.ownerDocument.defaultView,i=Be,a=Lt();if(t!=="webgl2"){let c,l;try{c=await de({prefer:["webgpu"],programs:[i]});let d=n.navigator.gpu.getPreferredCanvasFormat();l=new r(e,c,void 0,d),await l.initialize(a);let p=e.getContext("webgpu");if(!p)throw new Error("This canvas has no WebGPU context.");return p.configure({device:c.native,format:d,alphaMode:"premultiplied"}),l.target=p,l}catch(d){if(l?l.destroy():await c?.dispose(),t==="webgpu")throw d}}let s=e.getContext("webgl2",{alpha:!0,antialias:!1});if(!s)throw new Error("TypePlot requires WebGPU or WebGL2 in this browser.");let o=await de({device:s}),f=new r(e,o,s,"rgba8unorm");try{return await f.initialize(a),f}catch(c){throw f.destroy(),c}}async initialize(e){this.program=this.device.load(Be);let t=this.session.run(()=>Pe(this.device,!1,void 0,()=>!this.destroyed,e).then(a=>{this.glyphs=a}));await Promise.resolve();let i=(await Promise.allSettled([this.pipeline("axesFragment").then(a=>{this.axes=a}),this.pipeline("seriesFragment").then(a=>{this.series=a}),this.pipeline("textFragment","textVertex").then(a=>{this.text=a}),t])).find(a=>a.status==="rejected");if(i?.status==="rejected")throw i.reason}pipeline(e,t="surfaceVertex",n=!1){return this.session.run(()=>this.program.render({vertex:t,fragment:e,targets:n?["rgba32uint"]:[{format:this.format,blend:ei}]}))}async prepareScene(e){let t=[this.ensureGlyphs(e)];!this.fieldPipeline&&e.axes.some(n=>n.fields.length)&&t.push(this.pipeline("fieldFragment").then(n=>{this.fieldPipeline=n})),!this.colorBar&&e.axes.some(n=>n.fields.some(i=>i.options.colorBar))&&t.push(this.pipeline("colorBarFragment").then(n=>{this.colorBar=n})),!this.labelPlate&&e.axes.some(n=>n.settings.labelBackground)&&t.push(this.pipeline("labelPlateFragment").then(n=>{this.labelPlate=n})),!this.annotationLine&&e.axes.some(n=>n.annotations.some(i=>i.options.arrow))&&t.push(this.pipeline("annotationFragment").then(n=>{this.annotationLine=n})),await Promise.all(t)}async ensureGlyphs(e){if(this.fullGlyphs)return;let t=/[\uac00-\ud7a3]/;(t.test(e.title??"")||e.axes.some(i=>[i.settings.title,i.settings.xLabel,i.settings.yLabel].some(a=>t.test(a??""))||i.series.some(a=>t.test(a.style.label))||i.annotations.some(a=>t.test(a.value))))&&(this.glyphUpgrade||(this.glyphUpgrade=this.session.run(()=>Pe(this.device,!0,this.glyphs,()=>!this.destroyed)).then(()=>{this.fullGlyphs=!0}).finally(()=>{this.glyphUpgrade=void 0})),await this.glyphUpgrade)}uniform(e,t,n,i,a){return{resolution:[t,n],lower:[e.bounds.x[0],e.bounds.y[0]],span:[e.bounds.x[1]-e.bounds.x[0],e.bounds.y[1]-e.bounds.y[0]],logarithmic:[e.settings.xScale==="log"?1:0,e.settings.yScale==="log"?1:0],grid:e.gridOpacity,labelStyle:[e.settings.labelSize??11,e.settings.tickDensity??1,e.settings.labelHalo??.8,e.settings.labelBackground?1:0],layer:0,background:i,legend:a,focus:e.focused?1:0}}sampleResource(e){let t=this.samples.get(e.key);if(t?.data===e.data&&t.parameter===e.style.parameter)return t;t&&this.release(t.points);let{x:n,y:i}=e.data,a=n.every((u,v)=>Number.isFinite(u)&&(v===0||u>n[v-1])),s=e.style.parameter==="x"||e.style.parameter==="auto"&&a,o=new Float32Array(n.length*8),f=1/0,c=-1/0,l=1/0,d=1/0,p=-1/0,m=-1/0;for(let u=0;u<n.length;u++){let v=s?n[u]:u,_=[0,0,0,0];e.kind==="bar"?_=[e.edges?.[u]??n[u]-e.style.width/2,e.edges?.[u+1]??n[u]+e.style.width/2,0,0]:e.kind==="barh"?_=[i[u]-e.style.width/2,i[u]+e.style.width/2,0,0]:e.kind==="fill"?_[0]=e.data.lower[u]:e.kind==="error"&&(_=[e.data.xLow?.[u]??NaN,e.data.xHigh?.[u]??NaN,e.data.yLow?.[u]??NaN,e.data.yHigh?.[u]??NaN]),o.set([n[u],i[u],v,1,..._],u*8),Number.isFinite(n[u])&&Number.isFinite(i[u])&&(l=Math.min(l,n[u]),p=Math.max(p,n[u]),d=Math.min(d,i[u]),m=Math.max(m,i[u])),Number.isFinite(v)&&(f=Math.min(f,v),c=Math.max(c,v))}let h={data:e.data,points:this.session.array(o),count:n.length,ordered:a,period:Math.max((c-f)/60,1e-20),parameter:e.style.parameter,parameterRange:Number.isFinite(c-f)?c-f:0,xParameter:s,bounds:Number.isFinite(l)?[l,d,p,m]:[0,0,0,0]};return this.samples.set(e.key,h),h}release(e){this.session.release(e)}prune(e){let t=new Set(e.axes.flatMap(i=>i.series.map(a=>a.key)));for(let[i,a]of this.samples)t.has(i)||(this.release(a.points),this.samples.delete(i));let n=new Set(e.axes.flatMap(i=>i.fields.map(a=>a.key)));for(let[i,a]of this.fields)n.has(i)||(this.release(a.points),this.fields.delete(i))}fieldResource(e){let t=JSON.stringify(e.options.levels),n=this.fields.get(e.key);if(n?.values===e.values&&n.levels===t)return n.points;n&&this.release(n.points);let i=new Float32Array(e.values.length+e.options.levels.length);i.set(e.values),i.set(e.options.levels,e.values.length);let a=this.session.array(i);return this.fields.set(e.key,{values:e.values,levels:t,points:a}),a}drawField(e,t,n,i,a,s=!1){let o=n.options;if(!o.visible||o.alpha<=0)return;let[f,c,l,d]=o.extent,p={bounds:[f,l,c,d],range:o.valueRange,shape:o.shape,palette:Y.indexOf(o.colorMap),origin:o.origin==="upper"?1:0,mode:["image","contour","contourf"].indexOf(n.mode),interpolation:o.interpolation==="linear"?1:0,alpha:o.alpha,levels:o.levels.length,lineWidth:o.lineWidth};e.draw(a?this.fieldPicking:s?this.colorBar:this.fieldPipeline,{u:t,field:p,points:this.fieldResource(n),...a?{}:{font:{pixelRatio:i}},...s?{glyphAtlas:this.glyphs}:{},...a?{query:a}:{}},{count:3})}drawSeries(e,t,n,i,a,s){let o=i.style;if(!o.visible||o.alpha<=0)return;let f=M(o.color,this.canvas.ownerDocument);if(f[3]*=o.alpha,f[3]<=0)return;let c=l=>{let d=this.sampleResource(i);if(!d.count)return;let p={color:f,kind:l,width:l===1?o.markerSize:o.lineWidth,dash:l===0||l===4?o.lineStyle==="--"?1:o.lineStyle===":"?2:0:0,marker:o.marker==="s"?1:0,count:d.count,ordered:d.ordered&&(t.settings.xScale!=="log"||i.data.x[0]>0)?1:0,period:o.dashPeriod||d.period,offset:o.dashOffset,automatic:o.dashPeriod>0?0:1,parameterRange:d.parameterRange,xParameter:d.xParameter?1:0,dataBounds:d.bounds,baseline:o.baseline,capSize:o.capSize,where:["pre","post","mid"].indexOf(o.where)};e.draw(s?this.picking:this.series,{u:n,s:p,points:d.points,font:{pixelRatio:a},...s?{query:s}:{}},{count:3})};i.kind==="bar"?c(2):i.kind==="barh"?c(3):i.kind==="fill"?c(6):((i.kind==="line"||i.kind==="step"||i.kind==="error")&&o.lineStyle!=="none"&&c(i.kind==="step"?4:0),i.kind==="stem"&&c(5),i.kind==="error"&&c(7),o.marker!=="none"&&c(1))}pick(e,t,n,i){return this.session.run(()=>this.pickFrame(e,t,n,i))}async pickFrame(e,t,n,i){if(this.destroyed)throw new Error("This renderer has been destroyed.");if(!Array.isArray(n)||n.length!==2||!n.every(Number.isFinite)||!Number.isFinite(i)||i<0||i>64)throw new RangeError("Picking needs a finite CSS-pixel position and radius between zero and 64.");let a=e.axes[t];if(!a)throw new RangeError("Unknown subplot.");let s=[];if(!this.picking&&a.series.length&&s.push(this.pipeline("pickFragment","surfaceVertex",!0).then(l=>{this.picking=l})),!this.fieldPicking&&a.fields.length&&s.push(this.pipeline("fieldPickFragment","surfaceVertex",!0).then(l=>{this.fieldPicking=l})),await Promise.all(s),this.destroyed)return null;let o=e.width/e.cols,f=(e.height-(e.titleHeight??0))/e.rows;if(n[0]<0||n[1]<0||n[0]>o||n[1]>f)return null;let c=this.device.texture({size:[1,1],format:"rgba32uint"});try{let l=this.uniform(a,o,f,M(e.background??"#fff",this.canvas.ownerDocument),[0,0,0,0]),d=this.device.frame();d.pass({color:[{target:c,clear:[0,0,0,0]}]},h=>{a.fields.forEach((u,v)=>this.drawField(h,l,u,1,{pixel:n,radius:i,series:v})),a.series.forEach((u,v)=>this.drawSeries(h,a,l,u,1,{pixel:n,radius:i,series:v+a.fields.length}))}),await d.submit();let p=await c.read(),m=new Uint32Array(p.buffer,p.byteOffset,4);return m[3]?{series:m[0]-1,index:m[1]-1}:null}finally{c.destroy()}}scene(e,t,n,i){let a=n/t.width,s=i/t.height,o=t.title?t.titleHeight??42:0,f=t.width/t.cols,c=(t.height-o)/t.rows,l=this.canvas.ownerDocument,d=M(t.background??"#fff",l),p=[.06,.09,.16,1],m=(h,u,v,_,w,C=0,D=!1,G=p,g)=>{if(!u)return;let b=h,E=Ce(u,w),y=D?[v+w*.76,_-E*(.5-C)]:[v+E*(.5-C),_+w*.76],A=D?[w*.55+2,E*.5+3.5]:[E*.5+3.5,w*.55+2],Ln=[...y,...A],ve={color:G,box:Ln,anchor:g?[...g.position,1,g.options.rotation]:[0,0,0,0],offset:g?.options.offset??[0,0],target:g?.target??[0,0],arrow:g?[g.options.arrow?1:0,g.options.lineWidth,g.options.headSize,0]:[0,0,0,0]};g?.options.arrow&&e.draw(this.annotationLine,{u:h,text:ve,font:{pixelRatio:Math.min(a,s)}},{count:3}),b.labelStyle[3]>0&&u!=="\u2014"&&e.draw(this.labelPlate,{u:h,text:ve,font:{pixelRatio:Math.min(a,s)}},{count:3});let je=ti(u,v,_,w,C,D);e.draw(this.text,{u:h,text:ve,glyphAtlas:this.glyphs,font:{pixelRatio:Math.min(a,s)}},{vertices:je,count:je.length/7})};if(t.axes.forEach((h,u)=>{let v=Math.round(u%t.cols*f*a),_=Math.round((u%t.cols+1)*f*a),w=Math.round((o+Math.floor(u/t.cols)*c)*s),C=Math.round((o+(Math.floor(u/t.cols)+1)*c)*s);e.setViewport(v,w,_-v,C-w),e.setScissorRect(v,w,_-v,C-w);let D=h.settings.legend?h.series.filter(y=>y.style.label&&!y.style.label.startsWith("_")):[],G=D.length?Math.min(f-120,Math.max(...D.map(y=>Ce(y.style.label,12)))+48):0,g=G>50?[f-32-G,50,G,D.length*22+12]:[0,0,0,0],b=this.uniform(h,f,c,d,g);e.draw(this.axes,{u:b,glyphAtlas:this.glyphs,font:{pixelRatio:Math.min(a,s)}},{count:3});for(let y of h.fields)this.drawField(e,b,y,Math.min(a,s));for(let y of h.series)this.drawSeries(e,h,b,y,Math.min(a,s));for(let y of h.annotations){let A=M(y.options.color,l);A[3]*=y.options.alpha,m(b,y.value,0,0,y.options.fontSize,["left","center","right"].indexOf(y.options.align)*.5,!1,A,y)}e.draw(this.axes,{u:{...b,layer:1},glyphAtlas:this.glyphs,font:{pixelRatio:Math.min(a,s)}},{count:3}),m(b,h.settings.title??"",(76+f-24)/2,6,14,.5);let E=[...h.fields].reverse().find(y=>y.options.colorBar&&y.options.visible);E&&this.drawField(e,b,E,Math.min(a,s),void 0,!0),m(b,h.settings.xLabel??"",(76+f-24)/2,c-29,13,.5),m(b,h.settings.yLabel??"",2,(42+c-62)/2,13,.5,!0),g[2]>0&&D.forEach((y,A)=>{m(b,"\u2014",g[0]+8,g[1]+4+A*22,12,0,!1,M(y.style.color,l)),m(b,y.style.label,g[0]+36,g[1]+4+A*22,12)})}),t.title){e.setViewport(0,0,n,Math.round(o*s)),e.setScissorRect(0,0,n,Math.round(o*s));let h=this.uniform(t.axes[0],t.width,o,d,[0,0,0,0]);e.draw(this.axes,{u:{...h,grid:0},glyphAtlas:this.glyphs,font:{pixelRatio:Math.min(a,s)}},{count:3}),m(h,t.title,t.width/2,8,16,.5)}}render(e,t){return this.destroyed?Promise.resolve():this.session.run(()=>this.renderFrame(e,t))}async renderFrame(e,t){if(this.destroyed||(await this.prepareScene(e),this.destroyed))return;let n=Math.max(1,Math.round(e.width*t)),i=Math.max(1,Math.round(e.height*t));this.canvas.width!==n&&(this.canvas.width=n),this.canvas.height!==i&&(this.canvas.height=i);let a=this.device.frame();this.prune(e),a.pass({color:[{target:this.target,clear:[0,0,0,0]}]},s=>this.scene(s,e,n,i)),await this.session.present(a)}pixels(e,t){return this.session.run(()=>this.readPixels(e,t))}async readPixels(e,t){if(this.destroyed)throw new Error("This renderer has been destroyed.");if(await this.prepareScene(e),this.destroyed)throw new Error("This renderer has been destroyed.");let n=Math.ceil(e.width*t),i=Math.ceil(e.height*t),a=this.device.texture({size:[n,i],format:this.format});try{let s=this.device.frame();this.prune(e),s.pass({color:[{target:a,clear:[0,0,0,0]}]},f=>this.scene(f,e,n,i)),await s.submit();let o=await a.read();if(this.format.startsWith("bgra"))for(let f=0;f<o.length;f+=4){let c=o[f];o[f]=o[f+2],o[f+2]=c}for(let f=0;f<o.length;f+=4){let c=o[f+3];if(c>0&&c<255)for(let l=0;l<3;l++)o[f+l]=Math.min(255,Math.round(o[f+l]*255/c))}return{bytes:o,width:n,height:i}}finally{a.destroy()}}destroy(){this.destroyed||(this.destroyed=!0,this.backend==="webgpu"&&this.target?.unconfigure(),this.session.retire(()=>{this.glyphs?.destroy(),this.samples.clear(),this.fields.clear()}).catch(e=>console.error("[typeplot] Resource disposal failed",e)))}};async function Rn(r,e,t){let n=new Uint8Array((e*4+1)*t);for(let c=0;c<t;c++)n.set(r.subarray(c*e*4,(c+1)*e*4),c*(e*4+1)+1);let i=new Uint8Array(await new Response(new Blob([n]).stream().pipeThrough(new CompressionStream("deflate"))).arrayBuffer()),a=new TextEncoder;function s(c,l){let d=new Uint8Array(l.length+12),p=new DataView(d.buffer);p.setUint32(0,l.length),d.set(a.encode(c),4),d.set(l,8);let m=4294967295;for(let h=4;h<l.length+8;h++){m^=d[h];for(let u=0;u<8;u++)m=m>>>1^(m&1?3988292384:0)}return p.setUint32(l.length+8,(m^4294967295)>>>0),d}let o=new Uint8Array(13),f=new DataView(o.buffer);return f.setUint32(0,e),f.setUint32(4,t),o[8]=8,o[9]=6,new Blob([new Uint8Array([137,80,78,71,13,10,26,10]),s("IHDR",o),s("IDAT",i),s("IEND",new Uint8Array)],{type:"image/png"})}var me=class{constructor(e,t,n){this.canvas=e;this.query=t;this.report=n;this.win=e.ownerDocument.defaultView,e.addEventListener("pointermove",this.move),e.addEventListener("pointerleave",this.leave),e.addEventListener("pointerdown",this.down),e.addEventListener("pointercancel",this.cancel),e.addEventListener("click",this.click)}listeners={hover:new Set,click:new Set};win;frame=0;busy=!1;disposed=!1;generation=0;pending;pressed;dragged=!1;on(e,t){if(this.disposed)throw new Error("This picker has been destroyed.");if(!this.listeners[e]||typeof t!="function")throw new TypeError("Picking needs a hover/click event and a listener.");this.listeners[e].add(t)}off(e,t){this.listeners[e]?.delete(t)}position(e){let t=this.canvas.getBoundingClientRect();return[e.clientX-t.left,e.clientY-t.top]}emit(e,t,n,i){if(!this.disposed)for(let a of this.listeners[e])try{a({type:e,result:t,position:n,originalEvent:i})}catch(s){this.report(s)}}down=e=>{this.pressed=[e.clientX,e.clientY],this.dragged=!1,this.invalidate(),this.emit("hover",null,this.position(e),e)};cancel=()=>{this.pressed=void 0,this.dragged=!0,this.invalidate()};move=e=>{this.pressed&&e.buttons&&Math.hypot(e.clientX-this.pressed[0],e.clientY-this.pressed[1])>4&&(this.dragged=!0),!(e.buttons||e.pointerType==="touch"||!this.listeners.hover.size)&&(this.pending={event:e,position:this.position(e),generation:++this.generation},this.schedule())};schedule(){!this.disposed&&!this.busy&&this.pending&&!this.frame&&(this.frame=this.win.requestAnimationFrame(()=>{this.frame=0,this.flush()}))}async flush(){let e=this.pending;if(this.pending=void 0,!(!e||this.disposed||!this.listeners.hover.size)){this.busy=!0;try{let t=await this.query(e.position);e.generation===this.generation&&this.emit("hover",t,e.position,e.event)}catch(t){this.disposed||this.report(t)}finally{this.busy=!1,this.schedule()}}}leave=e=>{this.invalidate(),this.emit("hover",null,this.position(e),e)};click=e=>{if(e.button!==0||e.detail!==0&&this.dragged||!this.listeners.click.size)return;let t=this.position(e);this.query(t).then(n=>this.emit("click",n,t,e)).catch(n=>{this.disposed||this.report(n)})};invalidate(){this.generation++,this.pending=void 0}destroy(){this.disposed=!0,this.invalidate(),this.frame&&this.win.cancelAnimationFrame(this.frame),this.listeners.hover.clear(),this.listeners.click.clear(),this.canvas.removeEventListener("pointermove",this.move),this.canvas.removeEventListener("pointerleave",this.leave),this.canvas.removeEventListener("pointerdown",this.down),this.canvas.removeEventListener("pointercancel",this.cancel),this.canvas.removeEventListener("click",this.click)}};var N=3402823466e29;function Ue(r,e,t){let n=r.shape;if(!Array.isArray(n)||n.length!==2||n.some(u=>!Number.isSafeInteger(u)||u<1)||n[0]*n[1]>4194304)throw new RangeError("Field shape needs positive rows/columns with at most 4194304 values.");if(!e||e.length!==n[0]*n[1])throw new RangeError("Field data length must equal rows times columns.");let i=1/0,a=-1/0,s=Array.from(e,u=>{if(typeof u!="number"||Number.isFinite(u)&&Math.abs(u)>N)throw new RangeError("Field data must contain f32 numbers; NaN/Infinity are missing values.");return Number.isFinite(u)&&(i=Math.min(i,Math.fround(u)),a=Math.max(a,Math.fround(u))),u});if(i===1/0&&(i=0,a=1),i===a){let u=Math.max(Math.abs(i)*.05,.5);i=Math.max(-N,i-u),a=Math.min(N,a+u)}let o=r.extent??[-.5,n[1]-.5,-.5,n[0]-.5];if(!Array.isArray(o)||o.length!==4||!o.every(u=>Number.isFinite(u)&&Math.abs(u)<=3402823466e23)||!(o[1]>o[0]&&o[3]>o[2]))throw new RangeError("Field extent needs finite, increasing x/y ranges.");let f=r.valueRange??[i,a];if(!Array.isArray(f)||f.length!==2||!f.every(u=>Number.isFinite(u)&&Math.abs(u)<=N)||!(Math.fround(f[1])>Math.fround(f[0]))||f[1]-f[0]>N)throw new RangeError("valueRange needs two distinguishable, increasing f32 values.");let c=r.colorMap??"viridis";if(!Y.includes(c))throw new TypeError("Unknown colorMap.");let l=r.interpolation??(t==="image"?"nearest":"linear"),d=r.origin??"upper";if(!["nearest","linear"].includes(l)||!["lower","upper"].includes(d))throw new TypeError("Unknown field interpolation or origin.");if(t==="contour"&&l!=="linear")throw new TypeError("Contour lines require linear interpolation.");let p=r.alpha??1,m=r.lineWidth??1;if(!Number.isFinite(p)||p<0||p>1||!Number.isFinite(m)||m<=0||m>32)throw new RangeError("Field alpha must be 0\u20131 and lineWidth must be 0\u201332 CSS pixels.");if(r.colorBar!==void 0&&typeof r.colorBar!="boolean"||r.visible!==void 0&&typeof r.visible!="boolean")throw new TypeError("colorBar and visible must be booleans.");let h=[];if(t!=="image"){let u=r.levels??10;if(typeof u=="number"){if(!Number.isSafeInteger(u)||u<2||u>64)throw new RangeError("levels must be 2\u201364 or an increasing array.");h=Array.from({length:u},(v,_)=>f[0]*(1-_/(u-1))+f[1]*_/(u-1))}else h=Array.from(u);if(h.length<2||h.length>64||h.some((v,_)=>!Number.isFinite(v)||Math.abs(v)>N||_>0&&Math.fround(v)<=Math.fround(h[_-1])))throw new RangeError("Contour levels must contain 2\u201364 distinguishable, increasing finite f32 values.")}return{values:s,options:{shape:[n[0],n[1]],extent:[o[0],o[1],o[2],o[3]],valueRange:[f[0],f[1]],colorMap:c,interpolation:l,origin:d,alpha:p,colorBar:r.colorBar??!1,levels:h,lineWidth:m,visible:r.visible??!0}}}function Dn(r){return{...r,shape:[...r.shape],...r.extent?{extent:[...r.extent]}:{},...r.valueRange?{valueRange:[...r.valueRange]}:{},...r.levels!==void 0&&typeof r.levels!="number"?{levels:Array.from(r.levels)}:{}}}var j=class{constructor(e,t,n,i){this.axes=e;this.mode=i;let a=Ue(n,t,i);this.values=a.values,this.options=a.options,this.input=Dn(n)}values;options;removed=!1;input;alive(){if(this.axes.assertAlive(),this.removed)throw new Error("This field has been removed.")}setData(e){this.alive();let t=Ue(this.input,e,this.mode);return this.values=t.values,this.options=t.options,this.axes.presentationChanged(),this}set(e){if(this.alive(),Object.hasOwn(e,"shape"))throw new TypeError("Recreate a field to change its shape.");let t=Dn({...this.input,...e}),n=Ue(t,this.values,this.mode),i=this.input,a=this.options;this.input=t,this.options=n.options;try{e.extent?this.axes.refresh():this.axes.presentationChanged()}catch(s){throw this.input=i,this.options=a,s}return this}remove(){this.alive(),this.removed=!0,this.axes.removeField(this)}detach(){this.removed=!0}};function pe(r){if(!Array.isArray(r)||r.length!==2||r.some(e=>!Number.isFinite(e)||Math.abs(e)>3402823466e29))throw new RangeError("Annotation coordinates must be finite f32 pairs.");return[r[0],r[1]]}function Pn(r){let e={color:"#334155",fontSize:12,alpha:1,align:"left",rotation:0,offset:[0,0],arrow:!1,lineWidth:1,headSize:6,...r};if(typeof e.color!="string"||!e.color.trim()||!["left","center","right"].includes(e.align)||typeof e.arrow!="boolean")throw new TypeError("Invalid annotation appearance.");for(let[t,n,i]of[["fontSize",6,96],["alpha",0,1],["lineWidth",0,32],["headSize",0,64]])if(!Number.isFinite(e[t])||e[t]<n||e[t]>i)throw new RangeError(`Annotation ${t} must be between ${n} and ${i}.`);if(!Number.isFinite(e.rotation))throw new RangeError("Annotation rotation must be finite.");return e.offset=pe(e.offset),e}var q=class{constructor(e,t,n,i={},a=n){this.axes=e;this.position=pe(n),this.target=pe(a),this.value=zn(t),this.options=Pn(i)}position;target;value;options;removed=!1;alive(){if(this.axes.assertAlive(),this.removed)throw new Error("This annotation has been removed.")}setText(e){return this.alive(),this.value=zn(e),this.axes.redraw(),this}setPosition(e){return this.alive(),this.position=pe(e),this.axes.redraw(),this}set(e){return this.alive(),this.options=Pn({...this.options,...e}),this.axes.redraw(),this}remove(){this.alive(),this.removed=!0,this.axes.removeAnnotation(this)}detach(){this.removed=!0}};function zn(r){if(typeof r!="string"||r.length>4096)throw new TypeError("Annotation text must be a string of at most 4096 characters.");return r}var Tn=["#1f77b4","#ff7f0e","#2ca02c","#d62728","#9467bd","#8c564b","#e377c2","#7f7f7f","#bcbd22","#17becf"],T={left:76,right:24,top:42,bottom:62};function F(r,e){if(!Number.isFinite(r)||r<=0)throw new RangeError(`${e} must be positive and finite.`);return r}function Fn(r,e,t){if(r.length!==2||!r.every(Number.isFinite)||!(r[1]>r[0])||!Number.isFinite((r[1]-r[0])*1e6))throw new RangeError(`${t} needs two finite, increasing endpoints within the supported range.`);if(e==="log"&&r[0]<=0)throw new RangeError(`${t} must be positive on a log axis.`);return[r[0],r[1]]}function K(r,e){return e==="log"?r>0?Math.log10(r):NaN:r}function En(r,e){return e==="log"?10**r:r}function B(r,e){if(!r||!Number.isSafeInteger(r.length)||r.length<0)throw new TypeError(`${e} must be an array or typed array of numbers.`);return Array.from(r,t=>{if(typeof t!="number")throw new TypeError(`${e} must contain numbers. Use NaN for missing values.`);if(Number.isFinite(t)&&Math.abs(t)>3402823466e29)throw new RangeError(`${e} exceeds the finite f32 range used by TypeShade.`);return t})}function S(r,e){let t=B(r,"data");if(e===void 0)return{x:t.map((i,a)=>a),y:t};let n=typeof e=="function"?t.map(e):B(e,"y");if(t.length!==n.length)throw new RangeError("x and y must have the same length.");if(n.some(i=>typeof i!="number"))throw new TypeError("The plot callback must return numbers.");return{x:t,y:n}}function On(r){return r!==null&&typeof r=="object"&&"length"in r}function An(r,e,t){let n={label:r.label??"",color:r.color??Tn[e%Tn.length],lineWidth:r.lineWidth??1.8,lineStyle:r.lineStyle??"-",parameter:r.parameter??"auto",dashPeriod:r.dashPeriod??0,dashOffset:r.dashOffset??0,marker:r.marker??(t==="scatter"?"o":"none"),markerSize:r.markerSize??3.5,alpha:r.alpha??1,visible:r.visible??!0,baseline:r.baseline??0,capSize:r.capSize??4,where:r.where??"pre",width:r.width??.8};if(!["auto","x","index"].includes(n.parameter))throw new TypeError("Unknown curve parameter.");if(r.dashPeriod!==void 0&&F(r.dashPeriod,"dashPeriod"),!Number.isFinite(n.dashOffset))throw new RangeError("dashOffset must be finite.");if(F(n.lineWidth,"lineWidth"),F(n.markerSize,"markerSize"),F(n.width,"width"),!Number.isFinite(n.alpha)||n.alpha<0||n.alpha>1)throw new RangeError("alpha must be between zero and one.");if(!["-","--",":","none"].includes(n.lineStyle))throw new TypeError("Unknown lineStyle.");if(!["o","s","none"].includes(n.marker))throw new TypeError("Unknown marker.");if(typeof n.visible!="boolean")throw new TypeError("visible must be a boolean.");if(!Number.isFinite(n.baseline)||Math.abs(n.baseline)>3402823466e29)throw new RangeError("baseline must be a finite f32.");if(!Number.isFinite(n.capSize)||n.capSize<0||n.capSize>64)throw new RangeError("capSize must be between zero and 64 CSS pixels.");if(!["pre","post","mid"].includes(n.where))throw new TypeError("where must be pre, post or mid.");if(typeof n.color!="string"||!n.color.trim())throw new TypeError("color must be a CSS color.");return n}var Me=class{constructor(e,t,n,i,a){this.axes=e;this.kind=t;this.data=n,this.style=An(i,a,t)}data;style;edges;removed=!1;setData(e,t){if(this.axes.assertAlive(),this.removed)throw new Error("This series has been removed.");if(this.edges)throw new Error("Remove and recreate a histogram to change its bins.");if(this.kind==="fill"||this.kind==="error")throw new Error("Use setBandData or recreate error bars to update their full bounds.");let n=S(e,t),i=this.data;this.data=n;try{this.axes.refresh()}catch(a){throw this.data=i,a}return this}setBandData(e,t,n=0){if(this.axes.assertAlive(),this.removed||this.kind!=="fill")throw new Error("setBandData requires a live fillBetween series.");let i=S(e,t),a=typeof n=="number"?i.x.map(()=>n):B(n,"second");if(a.length!==i.x.length)throw new RangeError("Band arrays must have the same length.");let s=this.data;this.data={...i,lower:a};try{this.axes.refresh()}catch(o){throw this.data=s,o}return this}setStyle(e){if(this.axes.assertAlive(),this.removed)throw new Error("This series has been removed.");let t=An({...this.style,dashPeriod:this.style.dashPeriod||void 0,...e},0,this.kind),n={...this.style};Object.assign(this.style,t);try{e.baseline!==void 0?this.axes.refresh():this.axes.presentationChanged()}catch(i){throw Object.assign(this.style,n),i}return this}setVisible(e){return this.setStyle({visible:e})}setAlpha(e){return this.setStyle({alpha:e})}remove(){this.axes.assertAlive(),!this.removed&&(this.removed=!0,this.axes.removeSeries(this))}detach(){this.removed=!0}},Ne=class{constructor(e,t){this.figure=e;this.index=t;let n=e.element.ownerDocument;this.canvas=n.createElement("canvas"),this.canvas.style.cssText="display:block;width:100%;height:100%;min-width:0;min-height:0;background:transparent",this.canvas.setAttribute("role","img"),this.canvas.setAttribute("aria-label",`Subplot ${t+1}`),this.canvas.title="Drag to pan; scroll to zoom; double-click or Home to reset; Escape stops inertia; arrow keys move; +/\u2212 zoom.",this.canvas.textContent="Chart. Provide a data table or description alongside this figure for access to the underlying values.",this.controller=Bt(this.canvas,{x:[0,1],y:[0,1]},()=>this.redraw(),e.options.interactive!==!1,()=>{let i=this.canvas.getBoundingClientRect();return{left:i.left+T.left,top:i.top+T.top,width:Math.max(1,i.width-T.left-T.right),height:Math.max(1,i.height-T.top-T.bottom)}},{inertia:e.options.inertia,doubleClickReset:e.options.doubleClickReset}),this.canvas.addEventListener("focus",this.redraw),this.canvas.addEventListener("blur",this.redraw),this.picker=new me(this.canvas,i=>this.pick(i),i=>e.reportError(i))}canvas;controller;artists=[];fields=[];annotations=[];settings={};gridFade=new ne(0);fadeFrame=0;htmlLegend;legendSignature="";colorIndex=0;disposed=!1;picker;assertAlive(){if(this.disposed)throw new Error("This axes has been destroyed.")}plot(e,t,n={}){let i=typeof t=="function"||On(t);return this.add("line",S(e,i?t:void 0),i?n:t??{})}scatter(e,t,n={}){return this.add("scatter",S(e,t),n)}bar(e,t,n={}){return this.add("bar",S(e,t),n)}barh(e,t,n={}){return this.add("barh",S(t,e),n)}step(e,t,n={}){return this.add("step",S(e,t),n)}stem(e,t,n={}){return this.add("stem",S(e,t),{marker:"o",...n})}fillBetween(e,t,n=0,i={}){let a=S(e,t),s=typeof n=="number"?a.x.map(()=>n):B(n,"second");if(s.length!==a.x.length)throw new RangeError("Band arrays must have the same length.");return this.add("fill",{...a,lower:s},{alpha:.3,...i})}errorbar(e,t,n={}){let i=S(e,t),a=(l,d)=>{let p=m=>{let h=typeof m=="number"||m===void 0?i.x.map(()=>m??0):B(m,d);if(h.length!==i.x.length||h.some(u=>!Number.isFinite(u)||u<0))throw new RangeError(`${d} must contain nonnegative finite errors matching the data.`);return h};return l&&typeof l=="object"&&"lower"in l?[p(l.lower),p(l.upper)]:[p(l),p(l)]},[s,o]=a(n.xError,"xError"),[f,c]=a(n.yError,"yError");return this.add("error",{...i,...n.xError!==void 0?{xLow:i.x.map((l,d)=>l-s[d]),xHigh:i.x.map((l,d)=>l+o[d])}:{},...n.yError!==void 0?{yLow:i.y.map((l,d)=>l-f[d]),yHigh:i.y.map((l,d)=>l+c[d])}:{}},{marker:"o",...n})}imshow(e,t){return this.addField(e,t,"image")}text(e,t,n,i={}){this.assertAlive();let a=new q(this,n,[e,t],i);return this.annotations.push(a),this.redraw(),a}annotate(e,t,n={}){this.assertAlive();let{xyText:i=t,...a}=n,s=new q(this,e,i,a,t);return this.annotations.push(s),this.redraw(),s}removeAnnotation(e){let t=this.annotations.indexOf(e);t>=0&&this.annotations.splice(t,1),this.redraw()}contour(e,t){return this.addField(e,t,"contour")}contourf(e,t){return this.addField(e,t,"contourf")}addField(e,t,n){this.assertAlive();let i=new j(this,e,t,n);this.fields.push(i);try{this.refresh()}catch(a){throw this.fields.pop(),a}return i}colorbar(e,t=!0){if(this.assertAlive(),!this.fields.includes(e))throw new Error("The colorbar field must belong to this axes.");for(let n of this.fields)n.set({colorBar:n===e&&t});return this}removeField(e){let t=this.fields.indexOf(e);t>=0&&this.fields.splice(t,1),this.refresh()}async pick(e,t=8){this.assertAlive();let n=await this.figure.pickAxes(this.index,e,t);this.assertAlive();let i=n?.artist;if(!n||!i)return null;if(i instanceof j){if(!this.fields.includes(i)||i.values!==n.data||n.index>=i.values.length)return null;let[a,s]=i.options.shape,[o,f,c,l]=i.options.extent,d=Math.floor(n.index/s),p=n.index%s;return{axes:this,series:i,index:n.index,x:o+(p+.5)/s*(f-o),y:c+(i.options.origin==="upper"?a-d-.5:d+.5)/a*(l-c),value:i.values[n.index]}}return!this.artists.includes(i)||i.data!==n.data||n.index>=i.data.x.length?null:{axes:this,series:i,index:n.index,x:i.data.x[n.index],y:i.data.y[n.index]}}on(e,t){return this.assertAlive(),this.picker.on(e,t),this}off(e,t){return this.picker.off(e,t),this}histogram(e,t={}){this.assertAlive();let n=B(e,"values").filter(Number.isFinite),i=t.bins??10,a;if(typeof i=="number"){if(!Number.isSafeInteger(i)||i<1||i>1e4)throw new RangeError("bins must be an integer from 1 to 10000, or increasing bin edges.");let c=1/0,l=-1/0;for(let d of n)c=Math.min(c,d),l=Math.max(l,d);if(n.length||(c=0,l=1),c===l){let d=Math.max(.5,Math.abs(c)*.05);c-=d,l+=d}Fn([c,l],"linear","histogram range"),a=Array.from({length:i+1},(d,p)=>c+(l-c)*(p/i)),a[i]=l}else a=B(i,"bins");if(a.length<2||a.some((c,l)=>!Number.isFinite(c)||l>0&&c<=a[l-1]))throw new RangeError("Histogram edges must be finite and strictly increasing.");let s=new Array(a.length-1).fill(0),o=0;for(let c of n){if(c<a[0]||c>a[a.length-1])continue;let l=0,d=a.length-1;for(;d-l>1;){let p=l+d>>>1;c<a[p]?d=p:l=p}s[Math.min(l,s.length-1)]++,o++}if(t.density&&o)for(let c=0;c<s.length;c++)s[c]/=o*(a[c+1]-a[c]);let f=this.add("bar",{x:s.map((c,l)=>a[l]/2+a[l+1]/2),y:[...s]},t,a);return{counts:s,bins:[...a],series:f}}add(e,t,n,i){this.assertAlive();let a=new Me(this,e,t,n,this.colorIndex);a.edges=i,this.artists.push(a);try{this.refresh()}catch(s){throw this.artists.pop(),s}return this.colorIndex++,a}set(e){this.assertAlive();let t={...this.settings,...e};for(let i of["x","y"]){let a=t[`${i}Scale`]??"linear";if(a!=="linear"&&a!=="log")throw new TypeError("Axis scale must be linear or log.");let s=t[`${i}Limits`];s&&(t[`${i}Limits`]=Fn(s,a,`${i}Limits`))}for(let[i,a,s]of[["labelSize",6,24],["tickDensity",.25,4],["labelHalo",0,2]]){let o=t[i];if(o!==void 0&&(!Number.isFinite(o)||o<a||o>s))throw new RangeError(`${i} must be between ${a} and ${s}.`)}if(t.labelBackground!==void 0&&typeof t.labelBackground!="boolean")throw new TypeError("labelBackground must be a boolean.");if(t.legend!==void 0&&t.legend!==!0&&t.legend!==!1&&t.legend!=="html")throw new TypeError("legend must be a boolean or html.");let n=this.settings;this.settings=t;try{if(e.legend!==void 0&&this.updateHtmlLegend(),e.grid!==void 0){let i=this.canvas.ownerDocument.defaultView;this.gridFade.set(e.grid?1:0,i.performance.now(),i.matchMedia?.("(prefers-reduced-motion: reduce)").matches??!1)}["xLimits","yLimits","xScale","yScale"].some(i=>Object.hasOwn(e,i))?this.refresh():(this.updateLabel(),this.redraw())}catch(i){throw this.settings=n,i}return this}setTitle(e){return this.set({title:e})}setXLabel(e){return this.set({xLabel:e})}setYLabel(e){return this.set({yLabel:e})}setXLimits(e,t){return this.set({xLimits:[e,t]})}setYLimits(e,t){return this.set({yLimits:[e,t]})}setXScale(e){return this.set({xScale:e})}setYScale(e){return this.set({yScale:e})}grid(e=!0){return this.set({grid:e})}legend(e=!0){return this.assertAlive(),this.settings.legend===e?this:this.set({legend:e})}autoscale(){return this.assertAlive(),this.settings={...this.settings,xLimits:void 0,yLimits:void 0},this.refresh(),this}clear(){return this.assertAlive(),this.artists.forEach(e=>e.detach()),this.fields.forEach(e=>e.detach()),this.fields.length=0,this.annotations.forEach(e=>e.detach()),this.annotations.length=0,this.htmlLegend?.remove(),this.htmlLegend=void 0,this.artists.length=0,this.colorIndex=0,this.settings={},this.refresh(),this}reset(){return this.assertAlive(),this.controller.reset(),this}bounds(){this.assertAlive();let e=this.controller.bounds();return{x:e.x.map(t=>En(t,this.settings.xScale??"linear")),y:e.y.map(t=>En(t,this.settings.yScale??"linear"))}}removeSeries(e){let t=this.artists.indexOf(e);t>=0&&this.artists.splice(t,1),this.refresh()}refresh(){let e={x:[1/0,-1/0],y:[1/0,-1/0]},t={x:this.settings.xScale??"linear",y:this.settings.yScale??"linear"},n=(i,a)=>{let s=K(a,t[i]);Number.isFinite(s)&&(e[i][0]=Math.min(e[i][0],s),e[i][1]=Math.max(e[i][1],s))};for(let i of this.fields){let[a,s,o,f]=i.options.extent;n("x",a),n("x",s),n("y",o),n("y",f)}for(let i of this.artists)for(let a=0;a<i.data.x.length;a++){let s=i.data.x[a],o=i.data.y[a];if(i.kind==="fill"){let f=i.data.lower[a];Number.isFinite(K(s,t.x))&&Number.isFinite(o)&&Number.isFinite(f)&&(n("x",s),n("y",o),n("y",f));continue}!Number.isFinite(K(s,t.x))||!Number.isFinite(K(o,t.y))||(n("x",s),n("y",o),i.data.lower&&n("y",i.data.lower[a]),i.data.xLow&&(n("x",i.data.xLow[a]),n("x",i.data.xHigh[a])),i.data.yLow&&(n("y",i.data.yLow[a]),n("y",i.data.yHigh[a])),i.kind==="bar"&&(n("x",i.edges?.[a]??s-i.style.width/2),n("x",i.edges?.[a+1]??s+i.style.width/2),(t.y==="linear"||i.style.baseline>0)&&n("y",i.style.baseline)),i.kind==="barh"&&(n("y",o-i.style.width/2),n("y",o+i.style.width/2),n("x",i.style.baseline)),i.kind==="stem"&&n("y",i.style.baseline))}for(let i of["x","y"]){let a=this.settings[`${i}Limits`];if(a){e[i]=a.map(c=>K(c,t[i]));continue}let[s,o]=e[i];if(!Number.isFinite(s)){e[i]=[0,1];continue}let f=s===o?Math.max(Math.abs(s)*.05,t[i]==="log"?.5:.05):(o-s)*.05;s-=f,o+=f,e[i]=[s,o]}for(let i of[e.x,e.y])if((i[1]-i[0])*1e6>3402823466e29)throw new RangeError("Plot range exceeds the f32 interaction range.");this.controller.setBounds(e),this.updateLabel()}updateLabel(){let e=[this.settings.title,this.settings.xLabel&&`x: ${this.settings.xLabel}`,this.settings.yLabel&&`y: ${this.settings.yLabel}`,...this.artists.map(t=>t.style.label),...this.fields.map(t=>`${t.mode}, ${t.options.shape[0]} rows by ${t.options.shape[1]} columns`)].filter(Boolean);this.canvas.setAttribute("aria-label",e.join(". ")||`Subplot ${this.index+1}, ${this.artists.length} series`)}redraw=()=>{this.picker?.invalidate(),this.disposed||this.figure.redraw()};presentationChanged(){this.updateLabel(),this.updateHtmlLegend(),this.redraw()}updateHtmlLegend(){if(this.settings.legend!=="html"){this.htmlLegend?.remove(),this.htmlLegend=void 0,this.legendSignature="";return}let e=this.artists.filter(n=>n.style.label&&!n.style.label.startsWith("_")),t=JSON.stringify(e.map(n=>[n.style.label,n.style.color,n.style.lineStyle,n.style.alpha]));if(!this.htmlLegend){let n=this.canvas.ownerDocument.createElement("ul");this.htmlLegend=n,n.className="typeplot-html-legend",n.setAttribute("aria-label","Legend"),n.style.cssText="position:absolute;z-index:2;list-style:none;margin:0;padding:6px 9px;border:1px solid #dce2e9;border-radius:6px;background:#ffffffef;color:#334155;font:12px system-ui,sans-serif;transform:translateX(-100%);max-width:45%;pointer-events:auto",this.canvas.parentElement?.appendChild(n)}if(t!==this.legendSignature){this.htmlLegend.replaceChildren();for(let n of e){let i=this.canvas.ownerDocument.createElement("li");i.style.cssText="display:flex;align-items:center;gap:8px;padding:3px 0";let a=this.canvas.ownerDocument.createElement("span");a.setAttribute("aria-hidden","true"),a.style.cssText=`display:inline-block;flex:0 0 18px;border-top:2px ${n.style.lineStyle==="--"?"dashed":n.style.lineStyle===":"?"dotted":"solid"}`,a.style.borderColor=n.style.color,a.style.opacity=String(n.style.alpha);let s=this.canvas.ownerDocument.createElement("span");s.textContent=n.style.label,i.append(a,s),this.htmlLegend.appendChild(i)}this.legendSignature=t}this.htmlLegend.hidden=!e.length,this.htmlLegend.style.left=`${this.canvas.offsetLeft+this.canvas.clientWidth-T.right-8}px`,this.htmlLegend.style.top=`${this.canvas.offsetTop+T.top+8}px`}snapshot(e=!1){e||this.updateHtmlLegend();let t=this.canvas.ownerDocument.defaultView.performance.now();return!e&&this.gridFade.active(t)&&!this.fadeFrame&&(this.fadeFrame=this.canvas.ownerDocument.defaultView.requestAnimationFrame(()=>{this.fadeFrame=0,this.redraw()})),{gridOpacity:e?this.settings.grid?1:0:this.gridFade.value(t),bounds:this.controller.bounds(),settings:{...this.settings,...this.settings.xLimits?{xLimits:[...this.settings.xLimits]}:{},...this.settings.yLimits?{yLimits:[...this.settings.yLimits]}:{},...this.settings.legend==="html"?{legend:e}:{}},series:this.artists.map(n=>({key:n,kind:n.kind,data:n.data,style:{...n.style},edges:n.edges})),fields:this.fields.map(n=>({key:n,values:n.values,mode:n.mode,options:{...n.options,shape:[...n.options.shape],extent:[...n.options.extent],valueRange:[...n.options.valueRange],levels:[...n.options.levels]}})),annotations:this.annotations.map(n=>({value:n.value,position:[...n.position],target:[...n.target],options:{...n.options,offset:[...n.options.offset]}})),focused:this.canvas.matches(":focus-visible")}}destroy(){this.disposed||(this.disposed=!0,this.fadeFrame&&this.canvas.ownerDocument.defaultView.cancelAnimationFrame(this.fadeFrame),this.controller.destroy(),this.picker.destroy(),this.canvas.removeEventListener("focus",this.redraw),this.canvas.removeEventListener("blur",this.redraw),this.artists.length=0,this.fields.forEach(e=>e.detach()),this.fields.length=0,this.annotations.forEach(e=>e.detach()),this.annotations.length=0,this.canvas.remove())}},he=class{element;axes;options;pixelRatio;observer;win;disposed=!1;rows;cols;surface;stage;renderer;frames;ready;get backend(){return this.renderer?.backend}report=e=>{if(this.disposed)return;let t=e instanceof Error?e:new Error(String(e));if(this.element.setAttribute("data-error",t.message),this.options.onError)try{this.options.onError(t)}catch(n){console.error("[typeplot] onError failed",n)}else this.element.dispatchEvent(new CustomEvent("typeploterror",{detail:t,bubbles:!0}))};reportError(e){this.report(e)}async pickAxes(e,t,n){if(this.disposed)throw new Error("This figure has been destroyed.");if(await this.ready,this.disposed)throw new Error("This figure has been destroyed.");let i=this.stage.getBoundingClientRect(),a=this.snapshot(i.width,i.height),s=[...a.axes[e].fields,...a.axes[e].series],o=s.map(l=>l.key),f=s.map(l=>"values"in l?l.values:l.data),c=await this.renderer.pick(a,e,t,n);return c&&o[c.series]?{artist:o[c.series],data:f[c.series],index:c.index}:null}constructor(e,t,n={}){if(!Number.isSafeInteger(e)||!Number.isSafeInteger(t)||e<1||t<1||e*t>100)throw new RangeError("Subplots need positive integer rows/columns, with at most 100 axes.");if(typeof document>"u")throw new Error("TypePlot figures need a browser document. Create them after mounting the view.");let i=typeof n.target=="string"?document.querySelector(n.target):n.target??document.body;if(!i||typeof i.appendChild!="function")throw new TypeError("Figure target must resolve to a container element.");let a=i.ownerDocument,s=a.defaultView;if(!s)throw new Error("Figure target needs a browser window.");let o=F(n.width??640*t,"width"),f=F(n.height??400*e,"height"),c=F(n.pixelRatio??Math.min(s.devicePixelRatio||1,4,16384/Math.max(o,f+(n.title?42:0)),Math.sqrt(16777216/(o*(f+(n.title?42:0))))),"pixelRatio");if(c>4||Math.ceil(o*c)*Math.ceil(f*c)>16777216||Math.max(o,f)*c>16384)throw new RangeError("Figure exceeds the 16 megapixel or 16384 pixel dimension limit, or pixelRatio exceeds four.");this.options={...n,width:o,height:f},this.pixelRatio=c,this.win=s,this.frames=new qe(s,async()=>{if(this.disposed||!this.renderer)return;let m=this.stage.getBoundingClientRect();m.width>0&&m.height>0&&await this.renderer.render(this.snapshot(m.width,m.height),this.pixelRatio)},this.report),this.rows=e,this.cols=t,this.element=a.createElement("div"),this.element.style.cssText=`overflow:auto;width:min(100%, ${o}px);font:13px system-ui,sans-serif;color:#0f172a;background:${n.background??"#ffffff"}`,this.element.setAttribute("role","group"),this.element.setAttribute("aria-label",n.title||"TypePlot figure");let l=n.title?42:0;this.stage=a.createElement("div"),this.stage.style.cssText=`position:relative;width:100%;min-width:${Math.min(o,280*t)}px;aspect-ratio:${o}/${f+l}`,this.surface=a.createElement("canvas"),this.surface.style.cssText="position:absolute;inset:0;width:100%;height:100%;pointer-events:none",this.surface.setAttribute("aria-hidden","true"),this.stage.appendChild(this.surface);let d=a.createElement("div");d.style.cssText=`position:absolute;inset:${l/(f+l)*100}% 0 0;display:grid;grid-template-columns:repeat(${t},minmax(0,1fr));grid-template-rows:repeat(${e},minmax(0,1fr))`,this.stage.appendChild(d),this.element.appendChild(this.stage);let p=[];this.axes=p,this.ready=Promise.resolve().then(async()=>{let m=await ue.create(this.surface,n.backend);if(this.disposed)throw m.destroy(),new Error("This figure has been destroyed.");this.renderer=m,await this.paint()}),this.ready.catch(this.report);try{for(let m=0;m<e*t;m++){let h=new Ne(this,m);p.push(h),d.appendChild(h.canvas)}if(n.toolbar!==!1){let m=a.createElement("div");m.setAttribute("role","group"),m.setAttribute("aria-label","Figure controls"),m.style.cssText="display:flex;gap:8px;align-items:center;padding:8px 12px;flex-wrap:wrap";let h=a.createElement("span");h.setAttribute("role","status");let u=a.createElement("button");u.type="button",u.textContent="Reset view",u.onclick=()=>this.axes.forEach(_=>_.reset());let v=a.createElement("button");v.type="button",v.textContent="Save PNG",v.onclick=()=>{this.saveImage().catch(_=>{h.textContent=_ instanceof Error?_.message:String(_)})},m.append(u,v,h),this.element.appendChild(m)}i.appendChild(this.element),typeof s.ResizeObserver=="function"&&(this.observer=new s.ResizeObserver(this.redraw),this.observer.observe(d)),s.addEventListener("resize",this.redraw)}catch(m){throw this.destroy(),m}}redraw=()=>{this.disposed||this.frames.request()};snapshot(e,t,n=!1){return{width:e,height:t,rows:this.rows,cols:this.cols,titleHeight:this.options.title?t*42/(this.options.height+42):0,title:this.options.title,background:this.options.background,axes:this.axes.map(i=>i.snapshot(n))}}paint(){return this.disposed||!this.renderer?Promise.resolve():this.frames.flush()}async toBlob(e={}){if(this.disposed)throw new Error("This figure has been destroyed.");await this.ready;let t=F(e.pixelRatio??this.pixelRatio,"pixelRatio"),n=this.options.width,i=this.options.height+(this.options.title?42:0);if(Math.ceil(n*t)*Math.ceil(i*t)>16777216||Math.max(n,i)*t>16384)throw new RangeError("PNG export exceeds the 16 megapixel or 16384 pixel dimension limit.");if(this.disposed)throw new Error("This figure has been destroyed.");let a=await this.renderer.pixels(this.snapshot(n,i,!0),t);return Rn(a.bytes,a.width,a.height)}async saveImage(e="typeplot.png",t={}){if(!e.toLowerCase().endsWith(".png"))throw new TypeError("saveImage currently supports .png files.");let n=await this.toBlob(t);if(this.disposed)throw new Error("This figure has been destroyed.");let i=URL.createObjectURL(n),a=this.element.ownerDocument.createElement("a");a.href=i,a.download=e,a.hidden=!0,this.element.appendChild(a);try{a.click()}finally{a.remove(),this.win.setTimeout(()=>URL.revokeObjectURL(i),1e3)}}destroy(){this.disposed||(this.disposed=!0,this.observer?.disconnect(),this.frames.stop(),this.renderer?.destroy(),this.win.removeEventListener("resize",this.redraw),this.axes.forEach(e=>e.destroy()),this.element.remove())}};function ni(r={}){return new he(1,1,r)}function Ra(r=1,e=1,t={}){let n=new he(r,e,t);return{fig:n,axes:n.axes}}function Da(r,e,t=50){if(!Number.isFinite(r)||!Number.isFinite(e))throw new RangeError("linspace endpoints must be finite.");if(!Number.isSafeInteger(t)||t<0||t>1e7)throw new RangeError("linspace count must be an integer from zero to ten million.");return Float64Array.from({length:t},(n,i)=>t===1?r:i===t-1?e:r*(1-i/(t-1))+e*(i/(t-1)))}function Pa(r,e,t={}){let n=typeof e=="function"||On(e),i=n?t:e??{},a=ni({...i,title:void 0});try{let s=a.axes[0];return s.set(i),n?s.plot(r,e,i):s.plot(r,i),a}catch(s){throw a.destroy(),s}}export{re as a,me as b,Rn as c,ne as d,de as e,j as f,q as g,Me as h,Ne as i,he as j,ni as k,Ra as l,Da as m,Pa as n};
