var t=1,a="surface",l={schema:5,compiler:"0.1.0",wgsl:`struct FontUniforms {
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

struct PlotViewport {
  resolution: vec2<f32>,
  plotCenter: vec2<f32>,
  plotSpan: vec2<f32>,
  plotRotation: vec2<f32>,
  rotationBasis: vec4<f32>,
  plotPan: vec2<f32>,
  plotBlend: f32,
  appearance: vec4<f32>,
  decorations: u32,
  labelStyle: vec4<f32>,
  decorationOpacity: vec3<f32>,
}

struct PlotUniforms {
  resolution: vec2<f32>,
  plotCenter: vec2<f32>,
  plotSpan: vec2<f32>,
  plotRotation: vec2<f32>,
  rotationBasis: vec4<f32>,
  plotPan: vec2<f32>,
  plotBlend: f32,
  appearance: vec4<f32>,
  decorations: u32,
  labelStyle: vec4<f32>,
  decorationOpacity: vec3<f32>,
  model: mat4x4<f32>,
  inverseModel: mat4x4<f32>,
  axesModel: mat4x4<f32>,
  inverseAxesModel: mat4x4<f32>,
  sceneOpacity: vec2<f32>,
  cameraLens: vec2<f32>,
  plotCenterZ: f32,
  probe: f32,
  parameterFocusSeed: f32,
  view3d: u32,
  parameterBounds: vec2<f32>,
  parameterMode: u32,
  curveQuality: vec2<u32>,
  curvePattern: vec4<f32>,
  curveTiles: vec4<u32>,
  surfaceBounds: vec4<f32>,
  surfaceDomainMode: u32,
  surfaceRange: vec2<f32>,
  surfaceHeight: vec2<f32>,
  surfaceDepth: vec2<f32>,
  surfaceRender: vec4<f32>,
  surfaceFlags: u32,
}

struct PickUniforms {
  pixel: vec2<f32>,
  radius: f32,
}

struct ViewRay {
  origin: vec3<f32>,
  direction: vec3<f32>,
}

struct SpatialDecor {
  color: vec3<f32>,
  labels: vec3<f32>,
}

struct SurfaceHit {
  point: vec3<f32>,
  depth: f32,
  valid: bool,
}

struct SceneLayer {
  @location(0) color: vec4<f32>,
  @location(1) depth: vec4<f32>,
}

struct SceneMaterial {
  ink: vec4<f32>,
  bias: f32,
}

struct Uniforms {
  resolution: vec2<f32>,
  plotCenter: vec2<f32>,
  plotSpan: vec2<f32>,
  plotRotation: vec2<f32>,
  rotationBasis: vec4<f32>,
  plotPan: vec2<f32>,
  plotBlend: f32,
  appearance: vec4<f32>,
  decorations: u32,
  labelStyle: vec4<f32>,
  decorationOpacity: vec3<f32>,
  model: mat4x4<f32>,
  inverseModel: mat4x4<f32>,
  axesModel: mat4x4<f32>,
  inverseAxesModel: mat4x4<f32>,
  sceneOpacity: vec2<f32>,
  cameraLens: vec2<f32>,
  plotCenterZ: f32,
  probe: f32,
  parameterFocusSeed: f32,
  view3d: u32,
  parameterBounds: vec2<f32>,
  parameterMode: u32,
  curveQuality: vec2<u32>,
  curvePattern: vec4<f32>,
  curveTiles: vec4<u32>,
  surfaceBounds: vec4<f32>,
  surfaceDomainMode: u32,
  surfaceRange: vec2<f32>,
  surfaceHeight: vec2<f32>,
  surfaceDepth: vec2<f32>,
  surfaceRender: vec4<f32>,
  surfaceFlags: u32,
  gridXMin: f32,
  gridXMax: f32,
  gridZMin: f32,
  gridZMax: f32,
  gridRows: f32,
  gridColumns: f32,
  gridCount: f32,
  heightScale: f32,
  heightOffset: f32,
}

struct VertexOutput {
  @builtin(position) position: vec4<f32>,
  @location(0) uv: vec2<f32>,
}

@group(0) @binding(0) var<uniform> u: Uniforms;
@group(0) @binding(1) var<storage, read> heights: array<f32>;
@group(0) @binding(6) var spatialLabels: texture_2d<u32>;
@group(0) @binding(7) var<uniform> query: PickUniforms;
@group(0) @binding(8) var<uniform> sceneMaterial: SceneMaterial;
@group(0) @binding(9) var glyphAtlas: texture_2d<f32>;
@group(0) @binding(10) var<uniform> font: FontUniforms;

fn _smoothstep_f32(lo: f32, hi: f32, x: f32) -> f32 {
  return select(smoothstep(lo, hi, x), f32((x > lo)), (lo == hi));
}

fn _smoothstep_vec2(lo: vec2<f32>, hi: vec2<f32>, x: vec2<f32>) -> vec2<f32> {
  return select(smoothstep(lo, hi, x), vec2<f32>((x > lo)), (lo == hi));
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
  var _i1ret: i32;
  let _cse0 = (code >= 32);
  let _cse1 = (code - 32);
  if ((_cse0 && (code < 256))) {
    _i1ret = _cse1;
  } else {
    if (((code >= 880) && (code < 1024))) {
      _i1ret = ((224 + code) - 880);
    } else {
      if (((code >= 12592) && (code < 12688))) {
        _i1ret = ((368 + code) - 12592);
      } else {
        _i1ret = select(select(12404, ((11636 + code) - 8192), ((code >= 8192) && (code < 8960))), ((464 + code) - 44032), ((code >= 44032) && (code <= 55203)));
      }
    }
  }
  let index = _i1ret;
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
      var _i2ret: i32;
      var _i2_i: i32 = index;
      if ((n.negative && (_i2_i == 0))) {
        _i2ret = 45;
      } else {
        _i2_i = (_i2_i - select(0, 1, n.negative));
        if (n.scientific) {
          let _gv0 = (n.decimals > 0);
          let _i2_mantissaLength = (1 + select(0, (1 + n.decimals), _gv0));
          if ((_i2_i < _i2_mantissaLength)) {
            if ((_gv0 && (_i2_i == 1))) {
              _i2ret = 46;
            } else {
              let _i2_digit = (_i2_i - select(0, 1, (_i2_i > 1)));
              _i2ret = (48 + (i32(floor((n.value / pow(10.0, f32((n.decimals - _i2_digit)))))) % 10));
            }
          } else {
            let _i2_suffix = (_i2_i - _i2_mantissaLength);
            if ((_i2_suffix == 0)) {
              _i2ret = 101;
            } else {
              if ((_i2_suffix == 1)) {
                _i2ret = select(43, 45, (n.exponent < 0));
              } else {
                _i2ret = select((48 + (abs(n.exponent) % 10)), (48 + (abs(n.exponent) / 10)), (_i2_suffix == 2));
              }
            }
          }
        } else {
          if (((n.decimals > 0) && (_i2_i == n.digits))) {
            _i2ret = 46;
          } else {
            let _i2_digit_1 = (_i2_i - select(0, 1, (_i2_i > n.digits)));
            _i2ret = (48 + (i32(floor((n.value / pow(10.0, f32((((n.digits + n.decimals) - _i2_digit_1) - 1)))))) % 10));
          }
        }
      }
      coverage = max(coverage, glyphLayers(local, _i2ret, fontSize, halo));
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
  let distance_ = ((length(max(q, vec2<f32>(0.0))) + min(max(q.x, q.y), 0.0)) - 3.0);
  let _cse0 = (1.0 / max(font.pixelRatio, 0.0001));
  return (1.0 - _smoothstep_f32(((-_cse0) * 0.5), (_cse0 * 0.5), distance_));
}

fn coarseTickOpacity(value: f32, levels: vec3<f32>) -> f32 {
  let multiple = (value / levels.x);
  return select((1.0 - levels.z), 1.0, (abs((multiple - floor((multiple + 0.5)))) < 0.001));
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

fn axesUniforms(typeplot_shared_u: ptr<function, PlotUniforms>) -> PlotUniforms {
  return PlotUniforms((*typeplot_shared_u).resolution, (*typeplot_shared_u).plotCenter, (*typeplot_shared_u).plotSpan, (*typeplot_shared_u).plotRotation, (*typeplot_shared_u).rotationBasis, (*typeplot_shared_u).plotPan, (*typeplot_shared_u).plotBlend, (*typeplot_shared_u).appearance, (*typeplot_shared_u).decorations, (*typeplot_shared_u).labelStyle, (*typeplot_shared_u).decorationOpacity, (*typeplot_shared_u).axesModel, (*typeplot_shared_u).inverseAxesModel, (*typeplot_shared_u).axesModel, (*typeplot_shared_u).inverseAxesModel, (*typeplot_shared_u).sceneOpacity, (*typeplot_shared_u).cameraLens, (*typeplot_shared_u).plotCenterZ, (*typeplot_shared_u).probe, (*typeplot_shared_u).parameterFocusSeed, (*typeplot_shared_u).view3d, (*typeplot_shared_u).parameterBounds, (*typeplot_shared_u).parameterMode, (*typeplot_shared_u).curveQuality, (*typeplot_shared_u).curvePattern, (*typeplot_shared_u).curveTiles, (*typeplot_shared_u).surfaceBounds, (*typeplot_shared_u).surfaceDomainMode, (*typeplot_shared_u).surfaceRange, (*typeplot_shared_u).surfaceHeight, (*typeplot_shared_u).surfaceDepth, (*typeplot_shared_u).surfaceRender, (*typeplot_shared_u).surfaceFlags);
}

fn axisLabel(pixel: vec2<f32>, at: vec2<f32>, code: i32, typeplot_shared_u_2: PlotViewport) -> vec3<f32> {
  if (_flow345_shared(pixel, at, typeplot_shared_u_2.appearance.w, font.pixelRatio)) {
    return vec3<f32>(0.0);
  }
  let local = vec2<f32>((pixel.x - at.x), ((at.y - pixel.y) + (typeplot_shared_u_2.appearance.w * 0.75)));
  return vec3<f32>(glyphLayers((local + vec2<f32>((typeplot_shared_u_2.appearance.w * 0.42), 0.0)), code, typeplot_shared_u_2.appearance.w, typeplot_shared_u_2.labelStyle.y), (numberPlate(local, 0.0, 1.0, 0.5, typeplot_shared_u_2.appearance.w) * typeplot_shared_u_2.labelStyle.z));
}

fn distanceCoverage(distance_: f32, width: f32) -> f32 {
  if ((width <= 0.0)) {
    return 0.0;
  }
  let aa = ((1.0 / max(font.pixelRatio, 0.0001)) * 0.5);
  let _cse0 = (width * 0.5);
  return (1.0 - _smoothstep_f32(max(0.0, (_cse0 - aa)), (_cse0 + aa), distance_));
}

fn stroke(p: vec2<f32>, a: vec2<f32>, b: vec2<f32>, width: f32) -> f32 {
  let radius = (width * 0.5);
  if ((((width <= 0.0) || any((p < (min(a, b) - vec2<f32>((radius + 1.0)))))) || any((p > (max(a, b) + vec2<f32>((radius + 1.0))))))) {
    return 0.0;
  }
  let ab = (b - a);
  let _cse0 = (p - a);
  let t = clamp((dot(_cse0, ab) / max(dot(ab, ab), 0.0001)), 0.0, 1.0);
  return distanceCoverage(length((_cse0 - (ab * t))), width);
}

fn numberAt(pixel: vec2<f32>, anchor: vec2<f32>, value: f32, spacing: f32, align: f32, size: f32, halo: f32, plate: f32) -> vec3<f32> {
  let _cse0 = (pixel.x - anchor.x);
  let _cse1 = (anchor.y - pixel.y);
  let delta = vec2<f32>(_cse0, _cse1);
  if ((((_cse1 < 0.0) || (_cse1 > (size * 1.5))) || (abs(_cse0) > (size * 16.0)))) {
    return vec3<f32>(0.0);
  }
  return vec3<f32>(tickNumberLayers(delta, value, spacing, align, size, halo), (numberPlate(delta, value, spacing, align, size) * plate));
}

fn labelColor(color: vec3<f32>, labels: vec3<f32>) -> vec3<f32> {
  let plated = mix(color, vec3<f32>(0.995), (labels.z * 0.94));
  return mix(mix(plated, vec3<f32>(0.965, 0.973, 0.985), labels.y), vec3<f32>(0.25, 0.29, 0.35), labels.x);
}

fn axes2D(uv: vec2<f32>, typeplot_shared_u_4: PlotViewport, vertical: i32) -> vec4<f32> {
  let _licm0 = vec2<f32>(1.0, 0.0);
  let _licm1 = typeplot_shared_u_4.appearance.x;
  let _licm2 = vec2<f32>(0.0, 1.0);
  let _licm3 = typeplot_shared_u_4.appearance.y;
  let _licm4 = typeplot_shared_u_4.appearance.w;
  let _licm5 = (typeplot_shared_u_4.appearance.w * 1.6);
  let _licm6 = (typeplot_shared_u_4.appearance.w * 2.2);
  let _licm7 = (typeplot_shared_u_4.appearance.w * 0.65);
  let _licm8 = typeplot_shared_u_4.labelStyle.y;
  let _licm9 = typeplot_shared_u_4.labelStyle.z;
  let _licm10 = (typeplot_shared_u_4.appearance.w * 0.75);
  let size = max(typeplot_shared_u_4.resolution, vec2<f32>(1.0));
  let span = max(typeplot_shared_u_4.plotSpan, vec2<f32>(0.00001));
  let lo = (typeplot_shared_u_4.plotCenter - (span * 0.5));
  let p = (lo + (uv * span));
  let pixel = (uv * size);
  let _cse0 = vec2<f32>(14.0);
  let origin = clamp((((-lo) / span) * size), _cse0, (size - _cse0));
  let _gv0 = (size.x - 12.0);
  var axes: f32 = max(stroke(pixel, vec2<f32>(12.0, origin.y), vec2<f32>(_gv0, origin.y), _licm1), stroke(pixel, vec2<f32>(origin.x, 12.0), vec2<f32>(origin.x, (size.y - 12.0)), _licm1));
  let xLevels = _spec0_axisLevels(typeplot_shared_u_4.plotCenter.x, span.x, size.x, typeplot_shared_u_4);
  let yLevels = _spec1_axisLevels(typeplot_shared_u_4.plotCenter.y, span.y, size.y, typeplot_shared_u_4);
  var labels: vec3<f32> = vec3<f32>(0.0);
  var backgroundGrid: f32 = 0.0;
  let _cse1 = ((typeplot_shared_u_4.decorations & 2u) != 0u);
  let _cse2 = (_licm4 * 2.0);
  let _cse3 = (_licm4 * 6.0);
  for (var level: i32 = 0; (level < 2); level = (level + 1)) {
    let _gv1 = (level == 0);
    let tickStep = select(vec2<f32>(xLevels.y, yLevels.y), vec2<f32>(xLevels.x, yLevels.x), _gv1);
    let nearest = (floor(((p / tickStep) + 0.5)) * tickStep);
    var _sel0: vec2<f32>;
    if (_gv1) {
      _sel0 = vec2<f32>(tickOpacity(nearest.x, xLevels), tickOpacity(nearest.y, yLevels));
    } else {
      _sel0 = vec2<f32>(coarseTickOpacity(nearest.x, xLevels), coarseTickOpacity(nearest.y, yLevels));
    }
    let weights = _sel0;
    let grid = ((abs((p - nearest)) / span) * size);
    let at = (((nearest - lo) / span) * size);
    axes = max(axes, max((tickMark(pixel, vec2<f32>(at.x, origin.y), _licm0, 4.0, _licm1) * weights.x), (tickMark(pixel, vec2<f32>(origin.x, at.y), _licm2, 4.0, _licm1) * weights.y)));
    backgroundGrid = max(backgroundGrid, max((distanceCoverage(grid.x, _licm3) * weights.x), (distanceCoverage(grid.y, _licm3) * weights.y)));
    let width = numberWidth(nearest.x, xLevels.x, _licm4);
    let xFit = _smoothstep_f32((width + 6.0), (width + 14.0), ((tickStep.x / span.x) * size.x));
    let yFit = _smoothstep_f32(_licm5, _licm6, ((tickStep.y / span.y) * size.y));
    if (((_cse1 && (at.x > ((width * 0.5) + 6.0))) && (at.x < ((size.x - (width * 0.5)) - 6.0)))) {
      labels = max(labels, ((numberAt(pixel, vec2<f32>(at.x, select((origin.y - _licm7), (origin.y + _cse2), (origin.y < _cse2))), nearest.x, xLevels.x, 0.5, _licm4, _licm8, _licm9) * weights.x) * xFit));
    }
    if ((((_cse1 && (at.y > 25.0)) && (at.y < (size.y - 25.0))) && (abs(nearest.y) > (yLevels.x * 0.001)))) {
      let _lc0 = (origin.x < _cse3);
      labels = max(labels, ((numberAt(pixel, vec2<f32>(select((origin.x - 8.0), (origin.x + 8.0), _lc0), (at.y + _licm10)), nearest.y, yLevels.x, select(1.0, 0.0, _lc0), _licm4, _licm8, _licm9) * weights.y) * yFit));
    }
  }
  labels *= typeplot_shared_u_4.decorationOpacity.y;
  let _cse4 = ((typeplot_shared_u_4.decorations & 4u) != 0u);
  if (_cse4) {
    labels = max(labels, (axisLabel(pixel, vec2<f32>(_gv0, clamp((origin.y + 30.0), 40.0, (size.y - 40.0))), 120, typeplot_shared_u_4) * typeplot_shared_u_4.decorationOpacity.z));
  }
  if (_cse4) {
    labels = max(labels, (axisLabel(pixel, vec2<f32>(clamp((origin.x + 14.0), 28.0, (size.x - 28.0)), (size.y - 40.0)), vertical, typeplot_shared_u_4) * typeplot_shared_u_4.decorationOpacity.z));
  }
  return vec4<f32>(max(axes, select(0.0, ((backgroundGrid * 0.2) * typeplot_shared_u_4.decorationOpacity.x), ((typeplot_shared_u_4.decorations & 1u) != 0u))), labels);
}

fn basisVector_function(p: vec3<f32>, typeplot_shared_u_5: ptr<function, PlotUniforms>) -> vec3<f32> {
  let span = max((*typeplot_shared_u_5).plotSpan, vec2<f32>(0.00001));
  let q = (p / vec3<f32>(span, max(span.x, span.y)));
  let basis = (*typeplot_shared_u_5).rotationBasis;
  let horizontal = ((q.x * basis.y) + (q.z * basis.x));
  let depth = (((-q.x) * basis.x) + (q.z * basis.y));
  return vec3<f32>(horizontal, ((q.y * basis.w) - (depth * basis.z)), ((q.y * basis.z) + (depth * basis.w)));
}

fn basisVector_value(p: vec3<f32>, typeplot_shared_u_5: PlotUniforms) -> vec3<f32> {
  let span = max(typeplot_shared_u_5.plotSpan, vec2<f32>(0.00001));
  let q = (p / vec3<f32>(span, max(span.x, span.y)));
  let basis = typeplot_shared_u_5.rotationBasis;
  let horizontal = ((q.x * basis.y) + (q.z * basis.x));
  let depth = (((-q.x) * basis.x) + (q.z * basis.y));
  return vec3<f32>(horizontal, ((q.y * basis.w) - (depth * basis.z)), ((q.y * basis.z) + (depth * basis.w)));
}

fn cameraPoint_function(p: vec3<f32>, typeplot_shared_u_6: ptr<function, PlotUniforms>) -> vec3<f32> {
  return basisVector_function((((*typeplot_shared_u_6).model * vec4<f32>(p, 1.0)).xyz - vec3<f32>((*typeplot_shared_u_6).plotCenter, (*typeplot_shared_u_6).plotCenterZ)), typeplot_shared_u_6);
}

fn cameraPoint_value(p: vec3<f32>, typeplot_shared_u_6: PlotUniforms) -> vec3<f32> {
  return basisVector_value(((typeplot_shared_u_6.model * vec4<f32>(p, 1.0)).xyz - vec3<f32>(typeplot_shared_u_6.plotCenter, typeplot_shared_u_6.plotCenterZ)), typeplot_shared_u_6);
}

fn cameraVector_function(p: vec3<f32>, typeplot_shared_u_7: ptr<function, PlotUniforms>) -> vec3<f32> {
  return basisVector_function(((*typeplot_shared_u_7).model * vec4<f32>(p, 0.0)).xyz, typeplot_shared_u_7);
}

fn cameraVector_value(p: vec3<f32>, typeplot_shared_u_7: PlotUniforms) -> vec3<f32> {
  return basisVector_value((typeplot_shared_u_7.model * vec4<f32>(p, 0.0)).xyz, typeplot_shared_u_7);
}

fn inverseCamera_function(p: vec3<f32>, typeplot_shared_u_9: ptr<function, PlotUniforms>) -> vec3<f32> {
  let basis = (*typeplot_shared_u_9).rotationBasis;
  let y = ((p.y * basis.w) + (p.z * basis.z));
  let depth = (((-p.y) * basis.z) + (p.z * basis.w));
  let q = vec3<f32>(((p.x * basis.y) - (depth * basis.x)), y, ((p.x * basis.x) + (depth * basis.y)));
  return ((*typeplot_shared_u_9).inverseModel * vec4<f32>((q * vec3<f32>((*typeplot_shared_u_9).plotSpan, max((*typeplot_shared_u_9).plotSpan.x, (*typeplot_shared_u_9).plotSpan.y))), 0.0)).xyz;
}

fn inverseCamera_value(p: vec3<f32>, typeplot_shared_u_9: PlotUniforms) -> vec3<f32> {
  let basis = typeplot_shared_u_9.rotationBasis;
  let y = ((p.y * basis.w) + (p.z * basis.z));
  let depth = (((-p.y) * basis.z) + (p.z * basis.w));
  let q = vec3<f32>(((p.x * basis.y) - (depth * basis.x)), y, ((p.x * basis.x) + (depth * basis.y)));
  return (typeplot_shared_u_9.inverseModel * vec4<f32>((q * vec3<f32>(typeplot_shared_u_9.plotSpan, max(typeplot_shared_u_9.plotSpan.x, typeplot_shared_u_9.plotSpan.y))), 0.0)).xyz;
}

fn project_function(p: vec3<f32>, typeplot_shared_u_11: ptr<function, PlotUniforms>) -> vec2<f32> {
  let h = _spec2_homogeneous_function(p, typeplot_shared_u_11);
  return (h.xy / max(h.z, 0.101));
}

fn project_value(p: vec3<f32>, typeplot_shared_u_11: PlotUniforms) -> vec2<f32> {
  let h = _spec2_homogeneous_value(p, typeplot_shared_u_11);
  return (h.xy / max(h.z, 0.101));
}

fn cameraDistance_function(p: vec3<f32>, typeplot_shared_u_12: ptr<function, PlotUniforms>) -> f32 {
  return ((*typeplot_shared_u_12).cameraLens.y - cameraPoint_function(p, typeplot_shared_u_12).z);
}

fn cameraDistance_value(p: vec3<f32>, typeplot_shared_u_12: PlotUniforms) -> f32 {
  return (typeplot_shared_u_12.cameraLens.y - cameraPoint_value(p, typeplot_shared_u_12).z);
}

fn inFront_function(p: vec3<f32>, typeplot_shared_u_13: ptr<function, PlotUniforms>) -> bool {
  return (((*typeplot_shared_u_13).view3d != 2u) || (cameraDistance_function(p, typeplot_shared_u_13) >= 0.101));
}

fn inFront_value(p: vec3<f32>, typeplot_shared_u_13: PlotUniforms) -> bool {
  return ((typeplot_shared_u_13.view3d != 2u) || (cameraDistance_value(p, typeplot_shared_u_13) >= 0.101));
}

fn viewRay_into_function_function(_dst: ptr<function, ViewRay>, uv: vec2<f32>, typeplot_shared_u_14: ptr<function, PlotUniforms>) {
  let screen = ((uv - vec2<f32>(0.5)) - (*typeplot_shared_u_14).plotPan);
  let size = max((*typeplot_shared_u_14).resolution, vec2<f32>(1.0));
  let cameraXY = (vec2<f32>((screen.x * (size.x / size.y)), screen.y) * (*typeplot_shared_u_14).cameraLens.x);
  let _cse0 = ((*typeplot_shared_u_14).view3d == 2u);
  let origin = select(vec3<f32>((cameraXY * (*typeplot_shared_u_14).cameraLens.y), (*typeplot_shared_u_14).cameraLens.y), vec3<f32>(0.0, 0.0, (*typeplot_shared_u_14).cameraLens.y), _cse0);
  let direction = select(vec3<f32>(0.0, 0.0, -1.0), vec3<f32>(cameraXY, -1.0), _cse0);
  (*_dst) = ViewRay((inverseCamera_function(origin, typeplot_shared_u_14) + ((*typeplot_shared_u_14).inverseModel * vec4<f32>((*typeplot_shared_u_14).plotCenter, (*typeplot_shared_u_14).plotCenterZ, 1.0)).xyz), inverseCamera_function(direction, typeplot_shared_u_14));
}

fn viewRay_into_function_value(_dst: ptr<function, ViewRay>, uv: vec2<f32>, typeplot_shared_u_14: PlotUniforms) {
  let screen = ((uv - vec2<f32>(0.5)) - typeplot_shared_u_14.plotPan);
  let size = max(typeplot_shared_u_14.resolution, vec2<f32>(1.0));
  let cameraXY = (vec2<f32>((screen.x * (size.x / size.y)), screen.y) * typeplot_shared_u_14.cameraLens.x);
  let _cse0 = (typeplot_shared_u_14.view3d == 2u);
  let origin = select(vec3<f32>((cameraXY * typeplot_shared_u_14.cameraLens.y), typeplot_shared_u_14.cameraLens.y), vec3<f32>(0.0, 0.0, typeplot_shared_u_14.cameraLens.y), _cse0);
  let direction = select(vec3<f32>(0.0, 0.0, -1.0), vec3<f32>(cameraXY, -1.0), _cse0);
  (*_dst) = ViewRay((inverseCamera_value(origin, typeplot_shared_u_14) + (typeplot_shared_u_14.inverseModel * vec4<f32>(typeplot_shared_u_14.plotCenter, typeplot_shared_u_14.plotCenterZ, 1.0)).xyz), inverseCamera_value(direction, typeplot_shared_u_14));
}

fn axisField_function_function(pixel: vec2<f32>, axis: vec3<f32>, ray: ptr<function, ViewRay>, typeplot_shared_u_15: ptr<function, PlotUniforms>) -> f32 {
  let _cse0 = vec3<f32>(0.0);
  let origin = _spec2_homogeneous_function(_cse0, typeplot_shared_u_15);
  let direction = _spec3_homogeneous_function(axis, typeplot_shared_u_15);
  let coefficients = cross(origin, direction);
  let magnitude = length(coefficients.xy);
  var distance_: f32 = length((pixel - project_function(_cse0, typeplot_shared_u_15)));
  distance_ = select(distance_, (abs(dot(coefficients, vec3<f32>(pixel, 1.0))) / magnitude), (magnitude > 1e-12));
  let transverse = (vec3<f32>(1.0) - axis);
  let a = ((*ray).origin * transverse);
  let b = ((*ray).direction * transverse);
  let depth = ((-dot(a, b)) / max(dot(b, b), 1e-20));
  var _sel1: f32;
  if ((((*typeplot_shared_u_15).view3d != 2u) || (depth >= 0.101))) {
    _sel1 = distanceCoverage(distance_, (*typeplot_shared_u_15).appearance.x);
  } else {
    _sel1 = 0.0;
  }
  return _sel1;
}

fn axisField_function_value(pixel: vec2<f32>, axis: vec3<f32>, ray: ptr<function, ViewRay>, typeplot_shared_u_15: PlotUniforms) -> f32 {
  let _cse0 = vec3<f32>(0.0);
  let origin = _spec2_homogeneous_value(_cse0, typeplot_shared_u_15);
  let direction = _spec3_homogeneous_value(axis, typeplot_shared_u_15);
  let coefficients = cross(origin, direction);
  let magnitude = length(coefficients.xy);
  var distance_: f32 = length((pixel - project_value(_cse0, typeplot_shared_u_15)));
  distance_ = select(distance_, (abs(dot(coefficients, vec3<f32>(pixel, 1.0))) / magnitude), (magnitude > 1e-12));
  let transverse = (vec3<f32>(1.0) - axis);
  let a = ((*ray).origin * transverse);
  let b = ((*ray).direction * transverse);
  let depth = ((-dot(a, b)) / max(dot(b, b), 1e-20));
  var _sel1: f32;
  if (((typeplot_shared_u_15.view3d != 2u) || (depth >= 0.101))) {
    _sel1 = distanceCoverage(distance_, typeplot_shared_u_15.appearance.x);
  } else {
    _sel1 = 0.0;
  }
  return _sel1;
}

fn groundField_function_function(ray: ptr<function, ViewRay>, typeplot_shared_u_16: ptr<function, PlotUniforms>, xLevels: vec3<f32>, zLevels: vec3<f32>) -> f32 {
  let _licm0 = vec2<f32>(xLevels.x, zLevels.x);
  let _licm1 = vec2<f32>(xLevels.y, zLevels.y);
  let _licm2 = clamp((*typeplot_shared_u_16).labelStyle.x, 0.5, 2.0);
  let _licm3 = (*typeplot_shared_u_16).appearance.y;
  let _cse0 = abs((*ray).direction.y);
  let denominator = select((*ray).direction.y, select(1e-8, -1e-8, ((*ray).direction.y < 0.0)), (_cse0 < 1e-8));
  let depth = ((-(*ray).origin.y) / denominator);
  let ground = ((*ray).origin + ((*ray).direction * depth)).xz;
  let gradient = _flow348_shared(ground.x, ground.y);
  var field: f32 = 0.0;
  let _cse1 = (1.0 / max(font.pixelRatio, 0.0001));
  let _licm4 = vec2<f32>((12.0 / _licm2));
  let _licm5 = vec2<f32>((28.0 / _licm2));
  for (var level: i32 = 0; (level < 2); level = (level + 1)) {
    let _gv0 = (level == 0);
    let spacing = select(_licm1, _licm0, _gv0);
    let _gv1 = ((ground / spacing) + 0.5);
    let distance_ = (((abs((fract(_gv1) - 0.5)) * spacing) / gradient) * _cse1);
    let separation = ((spacing / gradient) * _cse1);
    let fade = _smoothstep_vec2(_licm4, _licm5, separation);
    let nearest = (floor(_gv1) * spacing);
    var _sel2: vec2<f32>;
    if (_gv0) {
      _sel2 = vec2<f32>(tickOpacity(nearest.x, xLevels), tickOpacity(nearest.y, zLevels));
    } else {
      _sel2 = vec2<f32>(coarseTickOpacity(nearest.x, xLevels), coarseTickOpacity(nearest.y, zLevels));
    }
    let weights = _sel2;
    field = max(field, max(((distanceCoverage(distance_.x, _licm3) * fade.x) * weights.x), ((distanceCoverage(distance_.y, _licm3) * fade.y) * weights.y)));
  }
  return select(0.0, (field * (*typeplot_shared_u_16).decorationOpacity.x), (((((*typeplot_shared_u_16).view3d != 2u) || (depth >= 0.101)) && (_cse0 >= 1e-8)) && (((*typeplot_shared_u_16).decorations & 1u) != 0u)));
}

fn groundField_function_value(ray: ptr<function, ViewRay>, typeplot_shared_u_16: PlotUniforms, xLevels: vec3<f32>, zLevels: vec3<f32>) -> f32 {
  let _licm0 = vec2<f32>(xLevels.x, zLevels.x);
  let _licm1 = vec2<f32>(xLevels.y, zLevels.y);
  let _licm2 = clamp(typeplot_shared_u_16.labelStyle.x, 0.5, 2.0);
  let _licm3 = typeplot_shared_u_16.appearance.y;
  let _cse0 = abs((*ray).direction.y);
  let denominator = select((*ray).direction.y, select(1e-8, -1e-8, ((*ray).direction.y < 0.0)), (_cse0 < 1e-8));
  let depth = ((-(*ray).origin.y) / denominator);
  let ground = ((*ray).origin + ((*ray).direction * depth)).xz;
  let gradient = _flow348_shared(ground.x, ground.y);
  var field: f32 = 0.0;
  let _cse1 = (1.0 / max(font.pixelRatio, 0.0001));
  let _licm4 = vec2<f32>((12.0 / _licm2));
  let _licm5 = vec2<f32>((28.0 / _licm2));
  for (var level: i32 = 0; (level < 2); level = (level + 1)) {
    let _gv0 = (level == 0);
    let spacing = select(_licm1, _licm0, _gv0);
    let _gv1 = ((ground / spacing) + 0.5);
    let distance_ = (((abs((fract(_gv1) - 0.5)) * spacing) / gradient) * _cse1);
    let separation = ((spacing / gradient) * _cse1);
    let fade = _smoothstep_vec2(_licm4, _licm5, separation);
    let nearest = (floor(_gv1) * spacing);
    var _sel2: vec2<f32>;
    if (_gv0) {
      _sel2 = vec2<f32>(tickOpacity(nearest.x, xLevels), tickOpacity(nearest.y, zLevels));
    } else {
      _sel2 = vec2<f32>(coarseTickOpacity(nearest.x, xLevels), coarseTickOpacity(nearest.y, zLevels));
    }
    let weights = _sel2;
    field = max(field, max(((distanceCoverage(distance_.x, _licm3) * fade.x) * weights.x), ((distanceCoverage(distance_.y, _licm3) * fade.y) * weights.y)));
  }
  return select(0.0, (field * typeplot_shared_u_16.decorationOpacity.x), ((((typeplot_shared_u_16.view3d != 2u) || (depth >= 0.101)) && (_cse0 >= 1e-8)) && ((typeplot_shared_u_16.decorations & 1u) != 0u)));
}

fn axisParameter_function(pixel: vec2<f32>, axis: vec3<f32>, typeplot_shared_u_17: ptr<function, PlotUniforms>) -> f32 {
  let origin = _spec2_homogeneous_function(vec3<f32>(0.0), typeplot_shared_u_17);
  let direction = _spec3_homogeneous_function(axis, typeplot_shared_u_17);
  let line = cross(origin, direction);
  let foot = (pixel - ((line.xy * dot(line, vec3<f32>(pixel, 1.0))) / max(dot(line.xy, line.xy), 1e-20)));
  let slope = (direction.xy - (foot * direction.z));
  return (dot(((foot * origin.z) - origin.xy), slope) / max(dot(slope, slope), 1e-20));
}

fn axisParameter_value(pixel: vec2<f32>, axis: vec3<f32>, typeplot_shared_u_17: PlotUniforms) -> f32 {
  let origin = _spec2_homogeneous_value(vec3<f32>(0.0), typeplot_shared_u_17);
  let direction = _spec3_homogeneous_value(axis, typeplot_shared_u_17);
  let line = cross(origin, direction);
  let foot = (pixel - ((line.xy * dot(line, vec3<f32>(pixel, 1.0))) / max(dot(line.xy, line.xy), 1e-20)));
  let slope = (direction.xy - (foot * direction.z));
  return (dot(((foot * origin.z) - origin.xy), slope) / max(dot(slope, slope), 1e-20));
}

fn PlotUniforms_as_PlotViewport(value: ptr<function, PlotUniforms>) -> PlotViewport {
  return PlotViewport((*value).resolution, (*value).plotCenter, (*value).plotSpan, (*value).plotRotation, (*value).rotationBasis, (*value).plotPan, (*value).plotBlend, (*value).appearance, (*value).decorations, (*value).labelStyle, (*value).decorationOpacity);
}

fn PlotUniforms_as_PlotViewport_into_function_function(_dst: ptr<function, PlotViewport>, value: ptr<function, PlotUniforms>) {
  (*_dst) = PlotViewport((*value).resolution, (*value).plotCenter, (*value).plotSpan, (*value).plotRotation, (*value).rotationBasis, (*value).plotPan, (*value).plotBlend, (*value).appearance, (*value).decorations, (*value).labelStyle, (*value).decorationOpacity);
}

fn PlotUniforms_as_PlotViewport_into_function_value(_dst: ptr<function, PlotViewport>, value: PlotUniforms) {
  (*_dst) = PlotViewport(value.resolution, value.plotCenter, value.plotSpan, value.plotRotation, value.rotationBasis, value.plotPan, value.plotBlend, value.appearance, value.decorations, value.labelStyle, value.decorationOpacity);
}

fn spatialLevels_function(axis: vec3<f32>, typeplot_shared_u_18: ptr<function, PlotUniforms>) -> vec3<f32> {
  let center = axisParameter_function((max((*typeplot_shared_u_18).resolution, vec2<f32>(1.0)) * 0.5), axis, typeplot_shared_u_18);
  let span = max((*typeplot_shared_u_18).plotSpan.x, (*typeplot_shared_u_18).plotSpan.y);
  let h = (span * 0.001);
  let tangent = ((project_function((axis * (center + h)), typeplot_shared_u_18) - project_function((axis * (center - h)), typeplot_shared_u_18)) / (2.0 * h));
  let pixels = max((length(tangent) * span), 1.0);
  let horizontal = (abs(tangent.x) >= (abs(tangent.y) * 0.7));
  var _i3a4: PlotViewport;
  PlotUniforms_as_PlotViewport_into_function_function(&_i3a4, typeplot_shared_u_18);
  let _i3_size = _i3a4.appearance.w;
  let _i3_rough = (((span * _i3_size) * 4.0) / max(pixels, 1.0));
  let _lc0 = (span * 0.5);
  let _i3_width = max(numberWidth((center - _lc0), _i3_rough, _i3_size), numberWidth((center + _lc0), _i3_rough, _i3_size));
  let _i3_gap = select((_i3_size * 2.6), max((_i3_size * 3.5), (_i3_width + (_i3_size * 1.3))), horizontal);
  let _i3ret = tickLevels(((span * _i3_gap) / max((pixels * _i3a4.labelStyle.x), 1.0)));
  return _i3ret;
}

fn spatialLevels_value(axis: vec3<f32>, typeplot_shared_u_18: PlotUniforms) -> vec3<f32> {
  let center = axisParameter_value((max(typeplot_shared_u_18.resolution, vec2<f32>(1.0)) * 0.5), axis, typeplot_shared_u_18);
  let span = max(typeplot_shared_u_18.plotSpan.x, typeplot_shared_u_18.plotSpan.y);
  let h = (span * 0.001);
  let tangent = ((project_value((axis * (center + h)), typeplot_shared_u_18) - project_value((axis * (center - h)), typeplot_shared_u_18)) / (2.0 * h));
  let pixels = max((length(tangent) * span), 1.0);
  let horizontal = (abs(tangent.x) >= (abs(tangent.y) * 0.7));
  var _i3a4: PlotViewport;
  PlotUniforms_as_PlotViewport_into_function_value(&_i3a4, typeplot_shared_u_18);
  let _i3_size = _i3a4.appearance.w;
  let _i3_rough = (((span * _i3_size) * 4.0) / max(pixels, 1.0));
  let _lc0 = (span * 0.5);
  let _i3_width = max(numberWidth((center - _lc0), _i3_rough, _i3_size), numberWidth((center + _lc0), _i3_rough, _i3_size));
  let _i3_gap = select((_i3_size * 2.6), max((_i3_size * 3.5), (_i3_width + (_i3_size * 1.3))), horizontal);
  let _i3ret = tickLevels(((span * _i3_gap) / max((pixels * _i3a4.labelStyle.x), 1.0)));
  return _i3ret;
}

fn spatialTicks_function(pixel: vec2<f32>, axis: vec3<f32>, levels: vec3<f32>, priority: f32, typeplot_shared_u_19: ptr<function, PlotUniforms>) -> vec4<f32> {
  let _licm0 = levels.x;
  let _licm1 = levels.y;
  let _licm2 = ((*typeplot_shared_u_19).appearance.x > 0.0);
  let _licm3 = (*typeplot_shared_u_19).appearance.x;
  let _licm4 = font.pixelRatio;
  let _licm5 = (levels.x * 0.001);
  let _licm6 = select(0.0, 1.0, (axis.x > 0.0));
  let _licm7 = (*typeplot_shared_u_19).labelStyle.y;
  let _licm8 = (*typeplot_shared_u_19).labelStyle.z;
  let _licm9 = (*typeplot_shared_u_19).decorationOpacity.y;
  let size = max((*typeplot_shared_u_19).resolution, vec2<f32>(1.0));
  let fontSize = (*typeplot_shared_u_19).appearance.w;
  let _cse0 = vec3<f32>(0.0);
  let originH = _spec2_homogeneous_function(_cse0, typeplot_shared_u_19);
  let directionH = _spec3_homogeneous_function(axis, typeplot_shared_u_19);
  let axisLine = cross(originH, directionH);
  let magnitude = length(axisLine.xy);
  if (((magnitude <= 1e-12) || ((abs(dot(axisLine, vec3<f32>(pixel, 1.0))) / magnitude) > ((fontSize * 6.0) + 12.0)))) {
    return vec4<f32>(0.0);
  }
  let normal = (axisLine.xy / magnitude);
  let tangent = vec2<f32>(normal.y, (-normal.x));
  let sign_ = select(select(1.0, -1.0, (normal.y > 0.0)), select(1.0, -1.0, (normal.x > 0.0)), (axis.y > 0.0));
  let outward = (normal * sign_);
  let value = axisParameter_function(pixel, axis, typeplot_shared_u_19);
  var labels: vec3<f32> = _cse0;
  var ticks: f32 = 0.0;
  let _cse1 = (((*typeplot_shared_u_19).decorations & 2u) != 0u);
  for (var index: i32 = 0; (index < 6); index = (index + 1)) {
    let _gv0 = (index < 3);
    let stride = select(_licm1, _licm0, _gv0);
    let nearest = (floor(((value / stride) + 0.5)) * stride);
    let t = (nearest + (f32(((index % 3) - 1)) * stride));
    let world = (axis * t);
    if (inFront_function(world, typeplot_shared_u_19)) {
      let at = project_function(world, typeplot_shared_u_19);
      let anchor = _flow352_shared(at, outward, fontSize);
      let delta = (pixel - anchor);
      let nearLabel = (((_cse1 && (abs(delta.x) <= (fontSize * 9.0))) && (delta.y >= (((-fontSize) * 1.5) - 3.0))) && (delta.y <= 3.0));
      let nearTick = (_licm2 && _flow357_shared(pixel, at, _licm3, _licm4));
      if (((nearLabel == false) && (nearTick == false))) {
        continue;
      }
      let before = project_function((axis * (t - stride)), typeplot_shared_u_19);
      let after = project_function((axis * (t + stride)), typeplot_shared_u_19);
      let width = numberWidth(t, _licm0, fontSize);
      let room = _flow364_shared(anchor.x, width, size.x, anchor.y, fontSize, size.y);
      let separation = min(abs((at - before)), abs((after - at)));
      let _gv1 = (width + fontSize);
      let _gv2 = ((fontSize * 1.8) + 6.0);
      let fit = smoothstep(0.85, 1.15, max((separation.x / _gv1), (separation.y / _gv2)));
      var _sel3: f32;
      if (_gv0) {
        _sel3 = tickOpacity(t, levels);
      } else {
        _sel3 = coarseTickOpacity(t, levels);
      }
      let visibility = (_sel3 * fit);
      ticks = max(ticks, (tickMark(pixel, at, tangent, 3.0, _licm3) * visibility));
      let zero = (abs(t) <= _licm5);
      let originDistance = length((at - project_function(_cse0, typeplot_shared_u_19)));
      let crossing = select(_smoothstep_f32((fontSize * 2.0), (fontSize * 4.0), originDistance), _licm6, zero);
      if (_cse1) {
        labels = max(labels, (((((numberAt(pixel, anchor, t, _licm0, 0.5, fontSize, _licm7, _licm8) * _licm9) * visibility) * smoothstep(0.0, 6.0, room)) * crossing) * priority));
      }
    }
  }
  return vec4<f32>(ticks, labels);
}

fn spatialTicks_value(pixel: vec2<f32>, axis: vec3<f32>, levels: vec3<f32>, priority: f32, typeplot_shared_u_19: PlotUniforms) -> vec4<f32> {
  let _licm0 = levels.x;
  let _licm1 = levels.y;
  let _licm2 = (typeplot_shared_u_19.appearance.x > 0.0);
  let _licm3 = typeplot_shared_u_19.appearance.x;
  let _licm4 = font.pixelRatio;
  let _licm5 = (levels.x * 0.001);
  let _licm6 = select(0.0, 1.0, (axis.x > 0.0));
  let _licm7 = typeplot_shared_u_19.labelStyle.y;
  let _licm8 = typeplot_shared_u_19.labelStyle.z;
  let _licm9 = typeplot_shared_u_19.decorationOpacity.y;
  let size = max(typeplot_shared_u_19.resolution, vec2<f32>(1.0));
  let fontSize = typeplot_shared_u_19.appearance.w;
  let _cse0 = vec3<f32>(0.0);
  let originH = _spec2_homogeneous_value(_cse0, typeplot_shared_u_19);
  let directionH = _spec3_homogeneous_value(axis, typeplot_shared_u_19);
  let axisLine = cross(originH, directionH);
  let magnitude = length(axisLine.xy);
  if (((magnitude <= 1e-12) || ((abs(dot(axisLine, vec3<f32>(pixel, 1.0))) / magnitude) > ((fontSize * 6.0) + 12.0)))) {
    return vec4<f32>(0.0);
  }
  let normal = (axisLine.xy / magnitude);
  let tangent = vec2<f32>(normal.y, (-normal.x));
  let sign_ = select(select(1.0, -1.0, (normal.y > 0.0)), select(1.0, -1.0, (normal.x > 0.0)), (axis.y > 0.0));
  let outward = (normal * sign_);
  let value = axisParameter_value(pixel, axis, typeplot_shared_u_19);
  var labels: vec3<f32> = _cse0;
  var ticks: f32 = 0.0;
  let _cse1 = ((typeplot_shared_u_19.decorations & 2u) != 0u);
  for (var index: i32 = 0; (index < 6); index = (index + 1)) {
    let _gv0 = (index < 3);
    let stride = select(_licm1, _licm0, _gv0);
    let nearest = (floor(((value / stride) + 0.5)) * stride);
    let t = (nearest + (f32(((index % 3) - 1)) * stride));
    let world = (axis * t);
    if (inFront_value(world, typeplot_shared_u_19)) {
      let at = project_value(world, typeplot_shared_u_19);
      let anchor = _flow352_shared(at, outward, fontSize);
      let delta = (pixel - anchor);
      let nearLabel = (((_cse1 && (abs(delta.x) <= (fontSize * 9.0))) && (delta.y >= (((-fontSize) * 1.5) - 3.0))) && (delta.y <= 3.0));
      let nearTick = (_licm2 && _flow357_shared(pixel, at, _licm3, _licm4));
      if (((nearLabel == false) && (nearTick == false))) {
        continue;
      }
      let before = project_value((axis * (t - stride)), typeplot_shared_u_19);
      let after = project_value((axis * (t + stride)), typeplot_shared_u_19);
      let width = numberWidth(t, _licm0, fontSize);
      let room = _flow364_shared(anchor.x, width, size.x, anchor.y, fontSize, size.y);
      let separation = min(abs((at - before)), abs((after - at)));
      let _gv1 = (width + fontSize);
      let _gv2 = ((fontSize * 1.8) + 6.0);
      let fit = smoothstep(0.85, 1.15, max((separation.x / _gv1), (separation.y / _gv2)));
      var _sel3: f32;
      if (_gv0) {
        _sel3 = tickOpacity(t, levels);
      } else {
        _sel3 = coarseTickOpacity(t, levels);
      }
      let visibility = (_sel3 * fit);
      ticks = max(ticks, (tickMark(pixel, at, tangent, 3.0, _licm3) * visibility));
      let zero = (abs(t) <= _licm5);
      let originDistance = length((at - project_value(_cse0, typeplot_shared_u_19)));
      let crossing = select(_smoothstep_f32((fontSize * 2.0), (fontSize * 4.0), originDistance), _licm6, zero);
      if (_cse1) {
        labels = max(labels, (((((numberAt(pixel, anchor, t, _licm0, 0.5, fontSize, _licm7, _licm8) * _licm9) * visibility) * smoothstep(0.0, 6.0, room)) * crossing) * priority));
      }
    }
  }
  return vec4<f32>(ticks, labels);
}

fn spatialBackground_into(_dst: ptr<function, SpatialDecor>, uv: vec2<f32>, typeplot_shared_u_20: PlotUniforms) {
  let _licm0 = vec2<f32>(10.0, 18.0);
  let _licm1 = typeplot_shared_u_20.decorationOpacity.z;
  let size = max(typeplot_shared_u_20.resolution, vec2<f32>(1.0));
  let pixel = (uv * size);
  let _cse0 = vec3<f32>(1.0, 0.0, 0.0);
  let xLevels = spatialLevels_value(_cse0, typeplot_shared_u_20);
  let _cse1 = vec3<f32>(0.0, 1.0, 0.0);
  let yLevels = spatialLevels_value(_cse1, typeplot_shared_u_20);
  let _cse2 = vec3<f32>(0.0, 0.0, 1.0);
  let zLevels = spatialLevels_value(_cse2, typeplot_shared_u_20);
  var ray: ViewRay;
  viewRay_into_function_value(&ray, uv, typeplot_shared_u_20);
  let grid = groundField_function_value(&ray, typeplot_shared_u_20, xLevels, zLevels);
  let xTicks = spatialTicks_value(pixel, _cse0, xLevels, 1.0, typeplot_shared_u_20);
  let yTicks = spatialTicks_value(pixel, _cse1, yLevels, 1.0, typeplot_shared_u_20);
  let origin = project_value(vec3<f32>(0.0), typeplot_shared_u_20);
  let xDirection = _spec3_homogeneous_value(_cse0, typeplot_shared_u_20);
  let zDirection = _spec3_homogeneous_value(_cse2, typeplot_shared_u_20);
  let _cse3 = vec2<f32>(1e-12);
  let xTangent = normalize(((xDirection.xy - (origin * xDirection.z)) + _cse3));
  let zTangent = normalize(((zDirection.xy - (origin * zDirection.z)) + _cse3));
  let angle = abs(((xTangent.x * zTangent.y) - (xTangent.y * zTangent.x)));
  let zTicks = spatialTicks_value(pixel, _cse2, zLevels, smoothstep(0.08, 0.25, angle), typeplot_shared_u_20);
  var labels: vec3<f32> = max(max(xTicks.yzw, yTicks.yzw), zTicks.yzw);
  let _cse4 = vec3<f32>(0.965, 0.973, 0.985);
  var color: vec3<f32> = mix(_cse4, vec3<f32>(0.8, 0.82, 0.85), (grid * 0.65));
  color = mix(color, vec3<f32>(0.67, 0.28, 0.25), axisField_function_value(pixel, _cse0, &ray, typeplot_shared_u_20));
  color = mix(color, vec3<f32>(0.23, 0.47, 0.3), axisField_function_value(pixel, _cse1, &ray, typeplot_shared_u_20));
  color = mix(color, vec3<f32>(0.4, 0.35, 0.62), axisField_function_value(pixel, _cse2, &ray, typeplot_shared_u_20));
  color = mix(color, vec3<f32>(0.25, 0.29, 0.35), max(max(xTicks.x, yTicks.x), zTicks.x));
  if (((typeplot_shared_u_20.decorations & 4u) != 0u)) {
    let _cse5 = vec2<f32>(18.0);
    for (var index: i32 = 0; (index < 3); index = (index + 1)) {
      let axis = select(select(_cse2, _cse1, (index == 1)), _cse0, (index == 0));
      let edge = select(vec2<f32>((size.x - 30.0), (size.y * 0.5)), vec2<f32>((size.x * 0.5), (size.y - 30.0)), (index == 1));
      let world = (axis * axisParameter_value(edge, axis, typeplot_shared_u_20));
      if (inFront_value(world, typeplot_shared_u_20)) {
        let at = clamp((project_value(world, typeplot_shared_u_20) + _licm0), _cse5, (size - _cse5));
        labels = max(labels, (_flow10_fused(pixel, at, (120 + index), typeplot_shared_u_20) * _licm1));
      }
    }
  }
  (*_dst) = SpatialDecor(mix(_cse4, color, typeplot_shared_u_20.sceneOpacity.x), (labels * typeplot_shared_u_20.sceneOpacity.x));
}

fn cachedSpatialTicks_function(pixel: vec2<f32>, axis: vec3<f32>, index: i32, typeplot_shared_u_22: ptr<function, PlotUniforms>) -> vec4<f32> {
  let _licm0 = (index * 12);
  let _licm1 = (((*typeplot_shared_u_22).decorations & 2u) != 0u);
  let _licm2 = ((*typeplot_shared_u_22).appearance.x > 0.0);
  let _licm3 = (*typeplot_shared_u_22).appearance.x;
  let _licm4 = font.pixelRatio;
  let _licm5 = (*typeplot_shared_u_22).labelStyle.y;
  let _licm6 = (*typeplot_shared_u_22).labelStyle.z;
  let _licm7 = (*typeplot_shared_u_22).decorationOpacity.y;
  let size = max((*typeplot_shared_u_22).resolution, vec2<f32>(1.0));
  let fontSize = (*typeplot_shared_u_22).appearance.w;
  let _cse0 = vec3<f32>(0.0);
  let axisLine = cross(_spec2_homogeneous_function(_cse0, typeplot_shared_u_22), _spec3_homogeneous_function(axis, typeplot_shared_u_22));
  let magnitude = length(axisLine.xy);
  let _cse1 = (1.0 / max(_licm4, 0.0001));
  if (((magnitude <= 1e-12) || ((abs(dot(axisLine, vec3<f32>(pixel, 1.0))) / magnitude) > (((fontSize * 6.0) + 12.0) + _cse1)))) {
    return vec4<f32>(0.0);
  }
  let normal = (axisLine.xy / magnitude);
  let _gv0 = (-normal.x);
  let tangent = vec2<f32>(normal.y, _gv0);
  let low = (min(0.0, (normal.y * size.x)) + min(0.0, (_gv0 * size.y)));
  let coordinate = ((dot(pixel, tangent) - low) / max(dot(abs(tangent), size), 1e-20));
  let column = clamp(i32(floor((coordinate * f32((*typeplot_shared_u_22).curveTiles.w)))), 0, (i32((*typeplot_shared_u_22).curveTiles.w) - 1));
  var labels: vec3<f32> = _cse0;
  var ticks: f32 = 0.0;
  for (var candidate: i32 = 0; (candidate < 6); candidate = (candidate + 1)) {
    let row = (_licm0 + (candidate * 2));
    let location = bitcast<vec4<f32>>(textureLoad(spatialLabels, vec2<i32>(column, row), 0u));
    let at = location.xy;
    let outward = location.zw;
    let anchor = _flow352_shared(at, outward, fontSize);
    let delta = (pixel - anchor);
    let nearLabel = (((_licm1 && (abs(delta.x) <= (fontSize * 9.0))) && (delta.y >= ((((-fontSize) * 1.5) - 3.0) - _cse1))) && (delta.y <= (3.0 + _cse1)));
    let nearTick = (_licm2 && _flow357_shared(pixel, at, _licm3, _licm4));
    if (((nearLabel == false) && (nearTick == false))) {
      continue;
    }
    let style = bitcast<vec4<f32>>(textureLoad(spatialLabels, vec2<i32>(column, (row + 1)), 0u));
    if ((nearTick && (style.z > 0.0))) {
      ticks = max(ticks, (tickMark(pixel, at, tangent, 3.0, _licm3) * style.z));
    }
    if ((nearLabel && (style.w > 0.0))) {
      labels = max(labels, ((numberAt(pixel, anchor, style.x, style.y, 0.5, fontSize, _licm5, _licm6) * style.w) * _licm7));
    }
  }
  return vec4<f32>(ticks, labels);
}

fn cachedSpatialTicks_value(pixel: vec2<f32>, axis: vec3<f32>, index: i32, typeplot_shared_u_22: PlotUniforms) -> vec4<f32> {
  let _licm0 = (index * 12);
  let _licm1 = ((typeplot_shared_u_22.decorations & 2u) != 0u);
  let _licm2 = (typeplot_shared_u_22.appearance.x > 0.0);
  let _licm3 = typeplot_shared_u_22.appearance.x;
  let _licm4 = font.pixelRatio;
  let _licm5 = typeplot_shared_u_22.labelStyle.y;
  let _licm6 = typeplot_shared_u_22.labelStyle.z;
  let _licm7 = typeplot_shared_u_22.decorationOpacity.y;
  let size = max(typeplot_shared_u_22.resolution, vec2<f32>(1.0));
  let fontSize = typeplot_shared_u_22.appearance.w;
  let _cse0 = vec3<f32>(0.0);
  let axisLine = cross(_spec2_homogeneous_value(_cse0, typeplot_shared_u_22), _spec3_homogeneous_value(axis, typeplot_shared_u_22));
  let magnitude = length(axisLine.xy);
  let _cse1 = (1.0 / max(_licm4, 0.0001));
  if (((magnitude <= 1e-12) || ((abs(dot(axisLine, vec3<f32>(pixel, 1.0))) / magnitude) > (((fontSize * 6.0) + 12.0) + _cse1)))) {
    return vec4<f32>(0.0);
  }
  let normal = (axisLine.xy / magnitude);
  let _gv0 = (-normal.x);
  let tangent = vec2<f32>(normal.y, _gv0);
  let low = (min(0.0, (normal.y * size.x)) + min(0.0, (_gv0 * size.y)));
  let coordinate = ((dot(pixel, tangent) - low) / max(dot(abs(tangent), size), 1e-20));
  let column = clamp(i32(floor((coordinate * f32(typeplot_shared_u_22.curveTiles.w)))), 0, (i32(typeplot_shared_u_22.curveTiles.w) - 1));
  var labels: vec3<f32> = _cse0;
  var ticks: f32 = 0.0;
  for (var candidate: i32 = 0; (candidate < 6); candidate = (candidate + 1)) {
    let row = (_licm0 + (candidate * 2));
    let location = bitcast<vec4<f32>>(textureLoad(spatialLabels, vec2<i32>(column, row), 0u));
    let at = location.xy;
    let outward = location.zw;
    let anchor = _flow352_shared(at, outward, fontSize);
    let delta = (pixel - anchor);
    let nearLabel = (((_licm1 && (abs(delta.x) <= (fontSize * 9.0))) && (delta.y >= ((((-fontSize) * 1.5) - 3.0) - _cse1))) && (delta.y <= (3.0 + _cse1)));
    let nearTick = (_licm2 && _flow357_shared(pixel, at, _licm3, _licm4));
    if (((nearLabel == false) && (nearTick == false))) {
      continue;
    }
    let style = bitcast<vec4<f32>>(textureLoad(spatialLabels, vec2<i32>(column, (row + 1)), 0u));
    if ((nearTick && (style.z > 0.0))) {
      ticks = max(ticks, (tickMark(pixel, at, tangent, 3.0, _licm3) * style.z));
    }
    if ((nearLabel && (style.w > 0.0))) {
      labels = max(labels, ((numberAt(pixel, anchor, style.x, style.y, 0.5, fontSize, _licm5, _licm6) * style.w) * _licm7));
    }
  }
  return vec4<f32>(ticks, labels);
}

fn cachedSpatialBackground_into(_dst: ptr<function, SpatialDecor>, uv: vec2<f32>, typeplot_shared_u_23: PlotUniforms) {
  let _licm0 = typeplot_shared_u_23.decorationOpacity.z;
  let size = max(typeplot_shared_u_23.resolution, vec2<f32>(1.0));
  let pixel = (uv * size);
  var ray: ViewRay;
  viewRay_into_function_value(&ray, uv, typeplot_shared_u_23);
  let xLevels = bitcast<vec4<f32>>(textureLoad(spatialLabels, vec2<i32>(0, 37), 0u)).xyz;
  let zLevels = bitcast<vec4<f32>>(textureLoad(spatialLabels, vec2<i32>(2, 37), 0u)).xyz;
  let grid = groundField_function_value(&ray, typeplot_shared_u_23, xLevels, zLevels);
  let _cse0 = vec3<f32>(1.0, 0.0, 0.0);
  let xTicks = cachedSpatialTicks_value(pixel, _cse0, 0, typeplot_shared_u_23);
  let _cse1 = vec3<f32>(0.0, 1.0, 0.0);
  let yTicks = cachedSpatialTicks_value(pixel, _cse1, 1, typeplot_shared_u_23);
  let _cse2 = vec3<f32>(0.0, 0.0, 1.0);
  let zTicks = cachedSpatialTicks_value(pixel, _cse2, 2, typeplot_shared_u_23);
  var labels: vec3<f32> = max(max(xTicks.yzw, yTicks.yzw), zTicks.yzw);
  let _cse3 = vec3<f32>(0.965, 0.973, 0.985);
  var color: vec3<f32> = mix(_cse3, vec3<f32>(0.8, 0.82, 0.85), (grid * 0.65));
  color = mix(color, vec3<f32>(0.67, 0.28, 0.25), axisField_function_value(pixel, _cse0, &ray, typeplot_shared_u_23));
  color = mix(color, vec3<f32>(0.23, 0.47, 0.3), axisField_function_value(pixel, _cse1, &ray, typeplot_shared_u_23));
  color = mix(color, vec3<f32>(0.4, 0.35, 0.62), axisField_function_value(pixel, _cse2, &ray, typeplot_shared_u_23));
  color = mix(color, vec3<f32>(0.25, 0.29, 0.35), max(max(xTicks.x, yTicks.x), zTicks.x));
  if (((typeplot_shared_u_23.decorations & 4u) != 0u)) {
    for (var index: i32 = 0; (index < 3); index = (index + 1)) {
      let name = bitcast<vec4<f32>>(textureLoad(spatialLabels, vec2<i32>(index, 36), 0u));
      if ((name.w > 0.0)) {
        labels = max(labels, (_flow10_fused(pixel, name.xy, i32(name.z), typeplot_shared_u_23) * _licm0));
      }
    }
  }
  (*_dst) = SpatialDecor(mix(_cse3, color, typeplot_shared_u_23.sceneOpacity.x), (labels * typeplot_shared_u_23.sceneOpacity.x));
}

fn surfaceInside_function(p: vec2<f32>, typeplot_shared_u_24: ptr<function, PlotUniforms>) -> bool {
  return (((((((*typeplot_shared_u_24).surfaceDomainMode & 1u) == 0u) || (p.x >= (*typeplot_shared_u_24).surfaceBounds.x)) && ((((*typeplot_shared_u_24).surfaceDomainMode & 2u) == 0u) || (p.x <= (*typeplot_shared_u_24).surfaceBounds.z))) && ((((*typeplot_shared_u_24).surfaceDomainMode & 4u) == 0u) || (p.y >= (*typeplot_shared_u_24).surfaceBounds.y))) && ((((*typeplot_shared_u_24).surfaceDomainMode & 8u) == 0u) || (p.y <= (*typeplot_shared_u_24).surfaceBounds.w)));
}

fn surfaceInside_value(p: vec2<f32>, typeplot_shared_u_24: PlotUniforms) -> bool {
  return ((((((typeplot_shared_u_24.surfaceDomainMode & 1u) == 0u) || (p.x >= typeplot_shared_u_24.surfaceBounds.x)) && (((typeplot_shared_u_24.surfaceDomainMode & 2u) == 0u) || (p.x <= typeplot_shared_u_24.surfaceBounds.z))) && (((typeplot_shared_u_24.surfaceDomainMode & 4u) == 0u) || (p.y >= typeplot_shared_u_24.surfaceBounds.y))) && (((typeplot_shared_u_24.surfaceDomainMode & 8u) == 0u) || (p.y <= typeplot_shared_u_24.surfaceBounds.w)));
}

fn surfaceColorBar_function(color: vec3<f32>, uv: vec2<f32>, typeplot_shared_u_26: ptr<function, PlotUniforms>) -> vec3<f32> {
  let _licm0 = (*typeplot_shared_u_26).surfaceRange.x;
  let _licm1 = (*typeplot_shared_u_26).surfaceRange.y;
  let _licm2 = ((*typeplot_shared_u_26).appearance.w * 0.7);
  let _licm3 = (((*typeplot_shared_u_26).surfaceRange.y - (*typeplot_shared_u_26).surfaceRange.x) * 0.5);
  let _licm4 = (*typeplot_shared_u_26).appearance.w;
  let _licm5 = (*typeplot_shared_u_26).labelStyle.y;
  if ((((*typeplot_shared_u_26).surfaceFlags & 8u) == 0u)) {
    return color;
  }
  let size = max((*typeplot_shared_u_26).resolution, vec2<f32>(1.0));
  let pixel = (uv * size);
  let height = min(160.0, (size.y * 0.36));
  let _gv0 = (size.x - 25.0);
  let _gv1 = ((size.y - 70.0) - height);
  let lower = vec2<f32>(_gv0, _gv1);
  let upper = (lower + vec2<f32>(10.0, height));
  let q = max((lower - pixel), (pixel - upper));
  let distance_ = max(q.x, q.y);
  let coverage = distanceCoverage(max(0.0, distance_), 1.2);
  let t = clamp(((pixel.y - _gv1) / height), 0.0, 1.0);
  var result: vec3<f32> = mix(color, colorMap(t, u32((*typeplot_shared_u_26).surfaceRender.x)), coverage);
  let border = max(stroke(pixel, lower, vec2<f32>(_gv0, upper.y), 0.7), stroke(pixel, upper, vec2<f32>(upper.x, _gv1), 0.7));
  result = mix(result, vec3<f32>(0.3), border);
  var labels: vec3<f32> = vec3<f32>(0.0);
  let _licm6 = (_gv0 - 5.0);
  for (var index: i32 = 0; (index < 3); index = (index + 1)) {
    let fraction = (f32(index) * 0.5);
    let value = mix(_licm0, _licm1, fraction);
    let at = vec2<f32>(_licm6, (mix(_gv1, upper.y, fraction) + _licm2));
    labels = max(labels, numberAt(pixel, at, value, _licm3, 1.0, _licm4, _licm5, 0.0));
  }
  return labelColor(result, labels);
}

fn surfaceColorBar_value(color: vec3<f32>, uv: vec2<f32>, typeplot_shared_u_26: PlotUniforms) -> vec3<f32> {
  let _licm0 = typeplot_shared_u_26.surfaceRange.x;
  let _licm1 = typeplot_shared_u_26.surfaceRange.y;
  let _licm2 = (typeplot_shared_u_26.appearance.w * 0.7);
  let _licm3 = ((typeplot_shared_u_26.surfaceRange.y - typeplot_shared_u_26.surfaceRange.x) * 0.5);
  let _licm4 = typeplot_shared_u_26.appearance.w;
  let _licm5 = typeplot_shared_u_26.labelStyle.y;
  if (((typeplot_shared_u_26.surfaceFlags & 8u) == 0u)) {
    return color;
  }
  let size = max(typeplot_shared_u_26.resolution, vec2<f32>(1.0));
  let pixel = (uv * size);
  let height = min(160.0, (size.y * 0.36));
  let _gv0 = (size.x - 25.0);
  let _gv1 = ((size.y - 70.0) - height);
  let lower = vec2<f32>(_gv0, _gv1);
  let upper = (lower + vec2<f32>(10.0, height));
  let q = max((lower - pixel), (pixel - upper));
  let distance_ = max(q.x, q.y);
  let coverage = distanceCoverage(max(0.0, distance_), 1.2);
  let t = clamp(((pixel.y - _gv1) / height), 0.0, 1.0);
  var result: vec3<f32> = mix(color, colorMap(t, u32(typeplot_shared_u_26.surfaceRender.x)), coverage);
  let border = max(stroke(pixel, lower, vec2<f32>(_gv0, upper.y), 0.7), stroke(pixel, upper, vec2<f32>(upper.x, _gv1), 0.7));
  result = mix(result, vec3<f32>(0.3), border);
  var labels: vec3<f32> = vec3<f32>(0.0);
  let _licm6 = (_gv0 - 5.0);
  for (var index: i32 = 0; (index < 3); index = (index + 1)) {
    let fraction = (f32(index) * 0.5);
    let value = mix(_licm0, _licm1, fraction);
    let at = vec2<f32>(_licm6, (mix(_gv1, upper.y, fraction) + _licm2));
    labels = max(labels, numberAt(pixel, at, value, _licm3, 1.0, _licm4, _licm5, 0.0));
  }
  return labelColor(result, labels);
}

fn sceneLayer(color: vec4<f32>, depth: f32) -> SceneLayer {
  let _i5a0 = (depth + sceneMaterial.bias);
  let _i5_bits = bitcast<u32>(_i5a0);
  let _i5ret = (vec4<f32>(f32((_i5_bits & 255u)), f32(((_i5_bits >> 8u) & 255u)), f32(((_i5_bits >> 16u) & 255u)), f32((_i5_bits >> 24u))) / 255.0);
  return SceneLayer(color, _i5ret);
}

fn sceneBackdrop(uv: vec2<f32>, typeplot_shared_u_31: PlotUniforms) -> vec4<f32> {
  return vec4<f32>(_flow56_fused(uv, typeplot_shared_u_31).color, 1.0);
}

fn sceneBackdropReference(uv: vec2<f32>, typeplot_shared_u_32: PlotUniforms) -> vec4<f32> {
  return vec4<f32>(_flow91_fused(uv, typeplot_shared_u_32).color, 1.0);
}

fn heightField(x: f32, z: f32) -> f32 {
  let _i0a2 = u.gridXMin;
  let _i0a3 = u.gridXMax;
  let _i0a4 = u.gridZMin;
  let _i0a5 = u.gridZMax;
  let _i0a6 = u.gridRows;
  let _i0a7 = u.gridColumns;
  let _i0a8 = u.gridCount;
  let _i0a9 = u.heightScale;
  let _i0a10 = u.heightOffset;
  var _i0ret: f32;
  if ((((((((_i0a7 >= 2.0) && (_i0a7 <= 4194304.0)) && (_i0a6 >= 2.0)) && (_i0a6 <= 4194304.0)) && (_i0a8 >= 4.0)) && (_i0a8 <= 4194304.0)) == false)) {
    _i0ret = 100000000000000000000.0;
  } else {
    let _i0_columns = u32(_i0a7);
    let _i0_rows = u32(_i0a6);
    if (((((((_i0_columns < 2u) || (_i0_rows < 2u)) || (_i0_columns > 4194304u)) || (_i0_rows > 4194304u)) || (_i0_columns > (u32(_i0a8) / _i0_rows))) || (((_i0a3 > _i0a2) && (_i0a5 > _i0a4)) == false))) {
      _i0ret = 100000000000000000000.0;
    } else {
      let _i0_fraction = vec2<f32>(((x - _i0a2) / (_i0a3 - _i0a2)), ((z - _i0a4) / (_i0a5 - _i0a4)));
      if ((any((_i0_fraction < vec2<f32>(0.0))) || any((_i0_fraction > vec2<f32>(1.0))))) {
        _i0ret = 100000000000000000000.0;
      } else {
        let _gv0 = (_i0_columns - 1u);
        let _gv1 = (_i0_rows - 1u);
        let _i0_coordinate = (_i0_fraction * vec2<f32>(f32(_gv0), f32(_gv1)));
        let _i0_low = vec2<u32>(floor(_i0_coordinate));
        let _i0_high = min((_i0_low + vec2<u32>(1u)), vec2<u32>(_gv0, _gv1));
        let _i0_t = fract(_i0_coordinate);
        let _gv2 = (_i0_low.y * _i0_columns);
        let _i0_a = heights[(_gv2 + _i0_low.x)];
        let _i0_b = heights[(_gv2 + _i0_high.x)];
        let _gv3 = (_i0_high.y * _i0_columns);
        let _i0_c = heights[(_gv3 + _i0_low.x)];
        let _i0_d = heights[(_gv3 + _i0_high.x)];
        if ((((((abs(_i0_a) < 1000000000000000000.0) && (abs(_i0_b) < 1000000000000000000.0)) && (abs(_i0_c) < 1000000000000000000.0)) && (abs(_i0_d) < 1000000000000000000.0)) == false)) {
          _i0ret = 100000000000000000000.0;
        } else {
          _i0ret = ((mix(mix(_i0_a, _i0_b, _i0_t.x), mix(_i0_c, _i0_d, _i0_t.x), _i0_t.y) * _i0a9) + _i0a10);
        }
      }
    }
  }
  return _i0ret;
}

@vertex
fn fullscreen(@builtin(vertex_index) i: u32) -> VertexOutput {
  let x = select(-1.0, 3.0, (i == 1u));
  let y = select(-1.0, 3.0, (i == 2u));
  return VertexOutput(vec4<f32>(x, y, 0.0, 1.0), vec2<f32>(((x * 0.5) + 0.5), ((y * 0.5) + 0.5)));
}

fn surfaceHit_heightField_function(uv: vec2<f32>, typeplot_shared_u_25: ptr<function, PlotUniforms>) -> SurfaceHit {
  let _licm0 = (*typeplot_shared_u_25).surfaceBounds.x;
  let _licm1 = (*typeplot_shared_u_25).surfaceBounds.y;
  let _licm2 = (*typeplot_shared_u_25).surfaceBounds.z;
  let _licm3 = (*typeplot_shared_u_25).surfaceBounds.w;
  let _licm4 = (*typeplot_shared_u_25).surfaceDomainMode;
  var ray: ViewRay;
  viewRay_into_function_function(&ray, uv, typeplot_shared_u_25);
  var near: f32 = (*typeplot_shared_u_25).surfaceDepth.x;
  var far: f32 = (*typeplot_shared_u_25).surfaceDepth.y;
  var _cse0: SurfaceHit = SurfaceHit(vec3<f32>(0.0), 0.0, false);
  for (var axis: i32 = 0; (axis < 2); axis = (axis + 1)) {
    let _gv0 = (axis == 0);
    let origin = select(ray.origin.z, ray.origin.x, _gv0);
    let direction = select(ray.direction.z, ray.direction.x, _gv0);
    let lower = select(_licm1, _licm0, _gv0);
    let upper = select(_licm3, _licm2, _gv0);
    let lowerFlag = select(4u, 1u, _gv0);
    let upperFlag = (lowerFlag * 2u);
    if ((abs(direction) < 1e-20)) {
      if (((((_licm4 & lowerFlag) != 0u) && (origin < lower)) || (((_licm4 & upperFlag) != 0u) && (origin > upper)))) {
        return _cse0;
      }
    } else {
      if (((_licm4 & lowerFlag) != 0u)) {
        let at = ((lower - origin) / direction);
        let _ifc0 = (direction > 0.0);
        near = select(near, max(near, at), _ifc0);
        far = select(min(far, at), far, _ifc0);
      }
      if (((_licm4 & upperFlag) != 0u)) {
        let at_1 = ((upper - origin) / direction);
        let _ifc1 = (direction > 0.0);
        far = select(far, min(far, at_1), _ifc1);
        near = select(max(near, at_1), near, _ifc1);
      }
    }
  }
  if ((far < near)) {
    return _cse0;
  }
  let fullSpan = max((far - near), 0.000001);
  if ((((*typeplot_shared_u_25).surfaceFlags & 96u) != 0u)) {
    let lower_1 = ((*typeplot_shared_u_25).surfaceHeight.x - max(1e-7, (abs((*typeplot_shared_u_25).surfaceHeight.x) * 0.000001)));
    let upper_1 = ((*typeplot_shared_u_25).surfaceHeight.y + max(1e-7, (abs((*typeplot_shared_u_25).surfaceHeight.y) * 0.000001)));
    let _cse1 = (((*typeplot_shared_u_25).surfaceFlags & 32u) != 0u);
    let _cse2 = (((*typeplot_shared_u_25).surfaceFlags & 64u) != 0u);
    if ((abs(ray.direction.y) < 1e-20)) {
      if (((_cse1 && (ray.origin.y < lower_1)) || (_cse2 && (ray.origin.y > upper_1)))) {
        return _cse0;
      }
    } else {
      if (_cse1) {
        let at_2 = ((lower_1 - ray.origin.y) / ray.direction.y);
        let _ifc2 = (ray.direction.y > 0.0);
        near = select(near, max(near, at_2), _ifc2);
        far = select(min(far, at_2), far, _ifc2);
      }
      if (_cse2) {
        let at_3 = ((upper_1 - ray.origin.y) / ray.direction.y);
        let _ifc3 = (ray.direction.y > 0.0);
        far = select(far, min(far, at_3), _ifc3);
        near = select(max(near, at_3), near, _ifc3);
      }
    }
  }
  if ((far < near)) {
    return _cse0;
  }
  var previous: f32 = near;
  let first = (ray.origin + (ray.direction * near));
  var before: f32 = (first.y - heightField(first.x, first.z));
  let _cse3 = max((*typeplot_shared_u_25).resolution.x, (*typeplot_shared_u_25).resolution.y);
  let automatic = clamp(ceil((_cse3 * 0.125)), 32.0, 256.0);
  let count = max(1u, u32(ceil(((f32(max(u32(automatic), (*typeplot_shared_u_25).curveQuality.x)) * (far - near)) / fullSpan))));
  let tolerance = max(0.000001, ((min((*typeplot_shared_u_25).plotSpan.x, (*typeplot_shared_u_25).plotSpan.y) / _cse3) * 0.01));
  let _cse4 = (uv * max((*typeplot_shared_u_25).resolution, vec2<f32>(1.0)));
  for (var i: u32 = 1u; (i <= count); i = (i + 1u)) {
    let at_4 = mix(near, far, (f32(i) / f32(count)));
    let p = (ray.origin + (ray.direction * at_4));
    let value = (p.y - heightField(p.x, p.z));
    var bracketEnd: f32 = at_4;
    var bracketValue: f32 = value;
    if ((((abs(value) < 1000000000000000000.0) && (abs(before) < 1000000000000000000.0)) && ((value >= 0.0) == (before >= 0.0)))) {
      let middle = ((previous + at_4) * 0.5);
      let point = (ray.origin + (ray.direction * middle));
      let midValue = (point.y - heightField(point.x, point.z));
      if ((abs(midValue) < 1000000000000000000.0)) {
        let _gv1 = (before >= 0.0);
        if ((((midValue >= 0.0) != _gv1) || (midValue == 0.0))) {
          bracketEnd = middle;
          bracketValue = midValue;
        } else {
          let curvature = ((before + value) - (2.0 * midValue));
          let fraction = (0.5 + (((before - value) / max(abs((4.0 * curvature)), 1e-20)) * select(1.0, -1.0, (curvature < 0.0))));
          if (((((curvature * before) > 0.0) && (fraction > 0.0)) && (fraction < 1.0))) {
            let candidate = mix(previous, at_4, fraction);
            let q = (ray.origin + (ray.direction * candidate));
            let typeplot_shared_sample = (q.y - heightField(q.x, q.z));
            let _ifc4 = ((abs(typeplot_shared_sample) < 1000000000000000000.0) && (((typeplot_shared_sample >= 0.0) != _gv1) || (typeplot_shared_sample == 0.0)));
            bracketEnd = select(bracketEnd, candidate, _ifc4);
            bracketValue = select(bracketValue, typeplot_shared_sample, _ifc4);
          }
        }
      }
    }
    if ((((abs(bracketValue) < 1000000000000000000.0) && (abs(before) < 1000000000000000000.0)) && ((((bracketValue >= 0.0) != (before >= 0.0)) || (bracketValue == 0.0)) || (before == 0.0)))) {
      var low: f32 = previous;
      var high: f32 = bracketEnd;
      var residual: f32 = before;
      var rightResidual: f32 = bracketValue;
      for (var iteration: u32 = 0u; (iteration < 40u); iteration = (iteration + 1u)) {
        let fraction_1 = select(clamp((residual / (residual - rightResidual)), 0.25, 0.75), 0.5, ((iteration % 3u) == 2u));
        let middle_1 = mix(low, high, fraction_1);
        let point_1 = (ray.origin + (ray.direction * middle_1));
        let typeplot_shared_sample_2 = (point_1.y - heightField(point_1.x, point_1.z));
        let _gv2 = abs(typeplot_shared_sample_2);
        if (((_gv2 < 1000000000000000000.0) == false)) {
          break;
        }
        if (((_gv2 <= tolerance) && (length((project_function(vec3<f32>(point_1.x, (point_1.y - typeplot_shared_sample_2), point_1.z), typeplot_shared_u_25) - _cse4)) <= 0.02))) {
          low = middle_1;
          high = middle_1;
          break;
        }
        let _ifc5 = ((typeplot_shared_sample_2 >= 0.0) == (residual >= 0.0));
        low = select(low, middle_1, _ifc5);
        residual = select(residual, typeplot_shared_sample_2, _ifc5);
        high = select(middle_1, high, _ifc5);
        rightResidual = select(typeplot_shared_sample_2, rightResidual, _ifc5);
      }
      let depth = ((low + high) * 0.5);
      let point_2 = (ray.origin + (ray.direction * depth));
      let typeplot_shared_sample_3 = heightField(point_2.x, point_2.z);
      if (((((abs(typeplot_shared_sample_3) < 1000000000000000000.0) && (abs((point_2.y - typeplot_shared_sample_3)) <= tolerance)) && (length((project_function(vec3<f32>(point_2.x, typeplot_shared_sample_3, point_2.z), typeplot_shared_u_25) - _cse4)) <= 0.04)) && surfaceInside_function(point_2.xz, typeplot_shared_u_25))) {
        return SurfaceHit(vec3<f32>(point_2.x, typeplot_shared_sample_3, point_2.z), depth, true);
      }
    }
    before = value;
    previous = at_4;
  }
  return _cse0;
}

fn surfaceHit_heightField_value(uv: vec2<f32>, typeplot_shared_u_25: PlotUniforms) -> SurfaceHit {
  let _licm0 = typeplot_shared_u_25.surfaceBounds.x;
  let _licm1 = typeplot_shared_u_25.surfaceBounds.y;
  let _licm2 = typeplot_shared_u_25.surfaceBounds.z;
  let _licm3 = typeplot_shared_u_25.surfaceBounds.w;
  let _licm4 = typeplot_shared_u_25.surfaceDomainMode;
  var ray: ViewRay;
  viewRay_into_function_value(&ray, uv, typeplot_shared_u_25);
  var near: f32 = typeplot_shared_u_25.surfaceDepth.x;
  var far: f32 = typeplot_shared_u_25.surfaceDepth.y;
  var _cse0: SurfaceHit = SurfaceHit(vec3<f32>(0.0), 0.0, false);
  for (var axis: i32 = 0; (axis < 2); axis = (axis + 1)) {
    let _gv0 = (axis == 0);
    let origin = select(ray.origin.z, ray.origin.x, _gv0);
    let direction = select(ray.direction.z, ray.direction.x, _gv0);
    let lower = select(_licm1, _licm0, _gv0);
    let upper = select(_licm3, _licm2, _gv0);
    let lowerFlag = select(4u, 1u, _gv0);
    let upperFlag = (lowerFlag * 2u);
    if ((abs(direction) < 1e-20)) {
      if (((((_licm4 & lowerFlag) != 0u) && (origin < lower)) || (((_licm4 & upperFlag) != 0u) && (origin > upper)))) {
        return _cse0;
      }
    } else {
      if (((_licm4 & lowerFlag) != 0u)) {
        let at = ((lower - origin) / direction);
        let _ifc0 = (direction > 0.0);
        near = select(near, max(near, at), _ifc0);
        far = select(min(far, at), far, _ifc0);
      }
      if (((_licm4 & upperFlag) != 0u)) {
        let at_1 = ((upper - origin) / direction);
        let _ifc1 = (direction > 0.0);
        far = select(far, min(far, at_1), _ifc1);
        near = select(max(near, at_1), near, _ifc1);
      }
    }
  }
  if ((far < near)) {
    return _cse0;
  }
  let fullSpan = max((far - near), 0.000001);
  if (((typeplot_shared_u_25.surfaceFlags & 96u) != 0u)) {
    let lower_1 = (typeplot_shared_u_25.surfaceHeight.x - max(1e-7, (abs(typeplot_shared_u_25.surfaceHeight.x) * 0.000001)));
    let upper_1 = (typeplot_shared_u_25.surfaceHeight.y + max(1e-7, (abs(typeplot_shared_u_25.surfaceHeight.y) * 0.000001)));
    let _cse1 = ((typeplot_shared_u_25.surfaceFlags & 32u) != 0u);
    let _cse2 = ((typeplot_shared_u_25.surfaceFlags & 64u) != 0u);
    if ((abs(ray.direction.y) < 1e-20)) {
      if (((_cse1 && (ray.origin.y < lower_1)) || (_cse2 && (ray.origin.y > upper_1)))) {
        return _cse0;
      }
    } else {
      if (_cse1) {
        let at_2 = ((lower_1 - ray.origin.y) / ray.direction.y);
        let _ifc2 = (ray.direction.y > 0.0);
        near = select(near, max(near, at_2), _ifc2);
        far = select(min(far, at_2), far, _ifc2);
      }
      if (_cse2) {
        let at_3 = ((upper_1 - ray.origin.y) / ray.direction.y);
        let _ifc3 = (ray.direction.y > 0.0);
        far = select(far, min(far, at_3), _ifc3);
        near = select(max(near, at_3), near, _ifc3);
      }
    }
  }
  if ((far < near)) {
    return _cse0;
  }
  var previous: f32 = near;
  let first = (ray.origin + (ray.direction * near));
  var before: f32 = (first.y - heightField(first.x, first.z));
  let _cse3 = max(typeplot_shared_u_25.resolution.x, typeplot_shared_u_25.resolution.y);
  let automatic = clamp(ceil((_cse3 * 0.125)), 32.0, 256.0);
  let count = max(1u, u32(ceil(((f32(max(u32(automatic), typeplot_shared_u_25.curveQuality.x)) * (far - near)) / fullSpan))));
  let tolerance = max(0.000001, ((min(typeplot_shared_u_25.plotSpan.x, typeplot_shared_u_25.plotSpan.y) / _cse3) * 0.01));
  let _cse4 = (uv * max(typeplot_shared_u_25.resolution, vec2<f32>(1.0)));
  for (var i: u32 = 1u; (i <= count); i = (i + 1u)) {
    let at_4 = mix(near, far, (f32(i) / f32(count)));
    let p = (ray.origin + (ray.direction * at_4));
    let value = (p.y - heightField(p.x, p.z));
    var bracketEnd: f32 = at_4;
    var bracketValue: f32 = value;
    if ((((abs(value) < 1000000000000000000.0) && (abs(before) < 1000000000000000000.0)) && ((value >= 0.0) == (before >= 0.0)))) {
      let middle = ((previous + at_4) * 0.5);
      let point = (ray.origin + (ray.direction * middle));
      let midValue = (point.y - heightField(point.x, point.z));
      if ((abs(midValue) < 1000000000000000000.0)) {
        let _gv1 = (before >= 0.0);
        if ((((midValue >= 0.0) != _gv1) || (midValue == 0.0))) {
          bracketEnd = middle;
          bracketValue = midValue;
        } else {
          let curvature = ((before + value) - (2.0 * midValue));
          let fraction = (0.5 + (((before - value) / max(abs((4.0 * curvature)), 1e-20)) * select(1.0, -1.0, (curvature < 0.0))));
          if (((((curvature * before) > 0.0) && (fraction > 0.0)) && (fraction < 1.0))) {
            let candidate = mix(previous, at_4, fraction);
            let q = (ray.origin + (ray.direction * candidate));
            let typeplot_shared_sample = (q.y - heightField(q.x, q.z));
            let _ifc4 = ((abs(typeplot_shared_sample) < 1000000000000000000.0) && (((typeplot_shared_sample >= 0.0) != _gv1) || (typeplot_shared_sample == 0.0)));
            bracketEnd = select(bracketEnd, candidate, _ifc4);
            bracketValue = select(bracketValue, typeplot_shared_sample, _ifc4);
          }
        }
      }
    }
    if ((((abs(bracketValue) < 1000000000000000000.0) && (abs(before) < 1000000000000000000.0)) && ((((bracketValue >= 0.0) != (before >= 0.0)) || (bracketValue == 0.0)) || (before == 0.0)))) {
      var low: f32 = previous;
      var high: f32 = bracketEnd;
      var residual: f32 = before;
      var rightResidual: f32 = bracketValue;
      for (var iteration: u32 = 0u; (iteration < 40u); iteration = (iteration + 1u)) {
        let fraction_1 = select(clamp((residual / (residual - rightResidual)), 0.25, 0.75), 0.5, ((iteration % 3u) == 2u));
        let middle_1 = mix(low, high, fraction_1);
        let point_1 = (ray.origin + (ray.direction * middle_1));
        let typeplot_shared_sample_2 = (point_1.y - heightField(point_1.x, point_1.z));
        let _gv2 = abs(typeplot_shared_sample_2);
        if (((_gv2 < 1000000000000000000.0) == false)) {
          break;
        }
        if (((_gv2 <= tolerance) && (length((project_value(vec3<f32>(point_1.x, (point_1.y - typeplot_shared_sample_2), point_1.z), typeplot_shared_u_25) - _cse4)) <= 0.02))) {
          low = middle_1;
          high = middle_1;
          break;
        }
        let _ifc5 = ((typeplot_shared_sample_2 >= 0.0) == (residual >= 0.0));
        low = select(low, middle_1, _ifc5);
        residual = select(residual, typeplot_shared_sample_2, _ifc5);
        high = select(middle_1, high, _ifc5);
        rightResidual = select(typeplot_shared_sample_2, rightResidual, _ifc5);
      }
      let depth = ((low + high) * 0.5);
      let point_2 = (ray.origin + (ray.direction * depth));
      let typeplot_shared_sample_3 = heightField(point_2.x, point_2.z);
      if (((((abs(typeplot_shared_sample_3) < 1000000000000000000.0) && (abs((point_2.y - typeplot_shared_sample_3)) <= tolerance)) && (length((project_value(vec3<f32>(point_2.x, typeplot_shared_sample_3, point_2.z), typeplot_shared_u_25) - _cse4)) <= 0.04)) && surfaceInside_value(point_2.xz, typeplot_shared_u_25))) {
        return SurfaceHit(vec3<f32>(point_2.x, typeplot_shared_sample_3, point_2.z), depth, true);
      }
    }
    before = value;
    previous = at_4;
  }
  return _cse0;
}

fn surfaceMaterial_heightField_function_value(hit: ptr<function, SurfaceHit>, typeplot_shared_u_27: PlotUniforms) -> vec4<f32> {
  let footprint = _flow348_shared((*hit).point.x, (*hit).point.z);
  let valueRate = max(length(vec2<f32>(dpdx((*hit).point.y), dpdy((*hit).point.y))), 1e-20);
  let _guard0 = (*hit).valid;
  var spacing: vec2<f32>;
  if (_guard0) {
    spacing = vec2<f32>(_flow111_fused_value(typeplot_shared_u_27.plotCenter.x, typeplot_shared_u_27.plotSpan.x, typeplot_shared_u_27.resolution.x, typeplot_shared_u_27).x, _flow147_fused_value(0.0, max(typeplot_shared_u_27.plotSpan.x, typeplot_shared_u_27.plotSpan.y), typeplot_shared_u_27.resolution.y, typeplot_shared_u_27).x);
  }
  let _cse0 = vec2<f32>(0.5);
  let _cse1 = (1.0 / max(font.pixelRatio, 0.0001));
  var wireDistance: vec2<f32>;
  if (_guard0) {
    wireDistance = (((abs((fract((((*hit).point.xz / spacing) + _cse0)) - _cse0)) * spacing) / footprint) * _cse1);
  }
  var separation: vec2<f32>;
  if (_guard0) {
    separation = ((spacing / footprint) * _cse1);
  }
  var wire: f32;
  if (_guard0) {
    wire = max((distanceCoverage(wireDistance.x, typeplot_shared_u_27.appearance.z) * smoothstep(2.0, 6.0, separation.x)), (distanceCoverage(wireDistance.y, typeplot_shared_u_27.appearance.z) * smoothstep(2.0, 6.0, separation.y)));
  }
  let contourDistance = (((abs((fract((((*hit).point.y / typeplot_shared_u_27.surfaceRender.z) + 0.5)) - 0.5)) * typeplot_shared_u_27.surfaceRender.z) / valueRate) * _cse1);
  var contours: f32;
  if (_guard0) {
    contours = (distanceCoverage(contourDistance, typeplot_shared_u_27.appearance.z) * smoothstep(2.0, 6.0, ((typeplot_shared_u_27.surfaceRender.z / valueRate) * _cse1)));
  }
  var result: vec4<f32> = vec4<f32>(0.0);
  if ((*hit).valid) {
    let t = (((*hit).point.y - typeplot_shared_u_27.surfaceRange.x) / (typeplot_shared_u_27.surfaceRange.y - typeplot_shared_u_27.surfaceRange.x));
    var ink: vec3<f32> = colorMap(t, u32(typeplot_shared_u_27.surfaceRender.x));
    if (((typeplot_shared_u_27.view3d != 0u) && ((typeplot_shared_u_27.surfaceFlags & 1u) != 0u))) {
      let h = max(0.00001, (max(footprint.x, footprint.y) * 0.25));
      let left = heightField(((*hit).point.x - h), (*hit).point.z);
      let right = heightField(((*hit).point.x + h), (*hit).point.z);
      let before = heightField((*hit).point.x, ((*hit).point.z - h));
      let after = heightField((*hit).point.x, ((*hit).point.z + h));
      var _sel4: f32;
      let _gv0 = (abs(left) < 1000000000000000000.0);
      if ((_gv0 && (abs(right) < 1000000000000000000.0))) {
        _sel4 = ((right - left) / (2.0 * h));
      } else {
        _sel4 = select(select(0.0, (((*hit).point.y - left) / h), _gv0), ((right - (*hit).point.y) / h), (abs(right) < 1000000000000000000.0));
      }
      let dx = _sel4;
      var _sel5: f32;
      let _gv1 = (abs(before) < 1000000000000000000.0);
      if ((_gv1 && (abs(after) < 1000000000000000000.0))) {
        _sel5 = ((after - before) / (2.0 * h));
      } else {
        _sel5 = select(select(0.0, (((*hit).point.y - before) / h), _gv1), ((after - (*hit).point.y) / h), (abs(after) < 1000000000000000000.0));
      }
      let dz = _sel5;
      let tx = cameraVector_value(vec3<f32>(1.0, dx, 0.0), typeplot_shared_u_27);
      let tz = cameraVector_value(vec3<f32>(0.0, dz, 1.0), typeplot_shared_u_27);
      let crossNormal = cross((tz / max(max(max(abs(tz.x), abs(tz.y)), abs(tz.z)), 1e-20)), (tx / max(max(max(abs(tx.x), abs(tx.y)), abs(tx.z)), 1e-20)));
      let normalLength = length(crossNormal);
      var normal: vec3<f32> = select(vec3<f32>(0.0, 0.0, 1.0), (crossNormal / normalLength), (normalLength > 1e-12));
      normal = select(normal, (-normal), (normal.z < 0.0));
      let diffuse = max(0.0, dot(normal, normalize(vec3<f32>(-0.4, 0.7, 1.0))));
      let specular = (pow(max(0.0, dot(normal, normalize(vec3<f32>(-0.2, 0.35, 1.0)))), 32.0) * 0.16);
      ink = ((ink * (0.4 + (diffuse * 0.6))) + vec3<f32>(specular));
    }
    let lines = max(select(0.0, wire, ((typeplot_shared_u_27.surfaceFlags & 2u) != 0u)), select(0.0, contours, ((typeplot_shared_u_27.surfaceFlags & 4u) != 0u)));
    let filled = ((typeplot_shared_u_27.surfaceFlags & 16u) != 0u);
    ink = select(ink, mix(ink, vec3<f32>(0.12, 0.16, 0.22), (lines * 0.65)), filled);
    result = vec4<f32>(ink, (typeplot_shared_u_27.surfaceRender.y * select(lines, 1.0, filled)));
  }
  return result;
}

fn surfaceMaterial_heightField_value_function(hit: SurfaceHit, typeplot_shared_u_27: ptr<function, PlotUniforms>) -> vec4<f32> {
  let footprint = _flow348_shared(hit.point.x, hit.point.z);
  let valueRate = max(length(vec2<f32>(dpdx(hit.point.y), dpdy(hit.point.y))), 1e-20);
  let _guard0 = hit.valid;
  var spacing: vec2<f32>;
  if (_guard0) {
    spacing = vec2<f32>(_flow111_fused_function((*typeplot_shared_u_27).plotCenter.x, (*typeplot_shared_u_27).plotSpan.x, (*typeplot_shared_u_27).resolution.x, typeplot_shared_u_27).x, _flow147_fused_function(0.0, max((*typeplot_shared_u_27).plotSpan.x, (*typeplot_shared_u_27).plotSpan.y), (*typeplot_shared_u_27).resolution.y, typeplot_shared_u_27).x);
  }
  let _cse0 = vec2<f32>(0.5);
  let _cse1 = (1.0 / max(font.pixelRatio, 0.0001));
  var wireDistance: vec2<f32>;
  if (_guard0) {
    wireDistance = (((abs((fract(((hit.point.xz / spacing) + _cse0)) - _cse0)) * spacing) / footprint) * _cse1);
  }
  var separation: vec2<f32>;
  if (_guard0) {
    separation = ((spacing / footprint) * _cse1);
  }
  var wire: f32;
  if (_guard0) {
    wire = max((distanceCoverage(wireDistance.x, (*typeplot_shared_u_27).appearance.z) * smoothstep(2.0, 6.0, separation.x)), (distanceCoverage(wireDistance.y, (*typeplot_shared_u_27).appearance.z) * smoothstep(2.0, 6.0, separation.y)));
  }
  let contourDistance = (((abs((fract(((hit.point.y / (*typeplot_shared_u_27).surfaceRender.z) + 0.5)) - 0.5)) * (*typeplot_shared_u_27).surfaceRender.z) / valueRate) * _cse1);
  var contours: f32;
  if (_guard0) {
    contours = (distanceCoverage(contourDistance, (*typeplot_shared_u_27).appearance.z) * smoothstep(2.0, 6.0, (((*typeplot_shared_u_27).surfaceRender.z / valueRate) * _cse1)));
  }
  var result: vec4<f32> = vec4<f32>(0.0);
  if (hit.valid) {
    let t = ((hit.point.y - (*typeplot_shared_u_27).surfaceRange.x) / ((*typeplot_shared_u_27).surfaceRange.y - (*typeplot_shared_u_27).surfaceRange.x));
    var ink: vec3<f32> = colorMap(t, u32((*typeplot_shared_u_27).surfaceRender.x));
    if ((((*typeplot_shared_u_27).view3d != 0u) && (((*typeplot_shared_u_27).surfaceFlags & 1u) != 0u))) {
      let h = max(0.00001, (max(footprint.x, footprint.y) * 0.25));
      let left = heightField((hit.point.x - h), hit.point.z);
      let right = heightField((hit.point.x + h), hit.point.z);
      let before = heightField(hit.point.x, (hit.point.z - h));
      let after = heightField(hit.point.x, (hit.point.z + h));
      var _sel4: f32;
      let _gv0 = (abs(left) < 1000000000000000000.0);
      if ((_gv0 && (abs(right) < 1000000000000000000.0))) {
        _sel4 = ((right - left) / (2.0 * h));
      } else {
        _sel4 = select(select(0.0, ((hit.point.y - left) / h), _gv0), ((right - hit.point.y) / h), (abs(right) < 1000000000000000000.0));
      }
      let dx = _sel4;
      var _sel5: f32;
      let _gv1 = (abs(before) < 1000000000000000000.0);
      if ((_gv1 && (abs(after) < 1000000000000000000.0))) {
        _sel5 = ((after - before) / (2.0 * h));
      } else {
        _sel5 = select(select(0.0, ((hit.point.y - before) / h), _gv1), ((after - hit.point.y) / h), (abs(after) < 1000000000000000000.0));
      }
      let dz = _sel5;
      let tx = cameraVector_function(vec3<f32>(1.0, dx, 0.0), typeplot_shared_u_27);
      let tz = cameraVector_function(vec3<f32>(0.0, dz, 1.0), typeplot_shared_u_27);
      let crossNormal = cross((tz / max(max(max(abs(tz.x), abs(tz.y)), abs(tz.z)), 1e-20)), (tx / max(max(max(abs(tx.x), abs(tx.y)), abs(tx.z)), 1e-20)));
      let normalLength = length(crossNormal);
      var normal: vec3<f32> = select(vec3<f32>(0.0, 0.0, 1.0), (crossNormal / normalLength), (normalLength > 1e-12));
      normal = select(normal, (-normal), (normal.z < 0.0));
      let diffuse = max(0.0, dot(normal, normalize(vec3<f32>(-0.4, 0.7, 1.0))));
      let specular = (pow(max(0.0, dot(normal, normalize(vec3<f32>(-0.2, 0.35, 1.0)))), 32.0) * 0.16);
      ink = ((ink * (0.4 + (diffuse * 0.6))) + vec3<f32>(specular));
    }
    let lines = max(select(0.0, wire, (((*typeplot_shared_u_27).surfaceFlags & 2u) != 0u)), select(0.0, contours, (((*typeplot_shared_u_27).surfaceFlags & 4u) != 0u)));
    let filled = (((*typeplot_shared_u_27).surfaceFlags & 16u) != 0u);
    ink = select(ink, mix(ink, vec3<f32>(0.12, 0.16, 0.22), (lines * 0.65)), filled);
    result = vec4<f32>(ink, ((*typeplot_shared_u_27).surfaceRender.y * select(lines, 1.0, filled)));
  }
  return result;
}

fn Uniforms_as_PlotUniforms(value: ptr<uniform, Uniforms>) -> PlotUniforms {
  return PlotUniforms((*value).resolution, (*value).plotCenter, (*value).plotSpan, (*value).plotRotation, (*value).rotationBasis, (*value).plotPan, (*value).plotBlend, (*value).appearance, (*value).decorations, (*value).labelStyle, (*value).decorationOpacity, (*value).model, (*value).inverseModel, (*value).axesModel, (*value).inverseAxesModel, (*value).sceneOpacity, (*value).cameraLens, (*value).plotCenterZ, (*value).probe, (*value).parameterFocusSeed, (*value).view3d, (*value).parameterBounds, (*value).parameterMode, (*value).curveQuality, (*value).curvePattern, (*value).curveTiles, (*value).surfaceBounds, (*value).surfaceDomainMode, (*value).surfaceRange, (*value).surfaceHeight, (*value).surfaceDepth, (*value).surfaceRender, (*value).surfaceFlags);
}

@fragment
fn draw(@location(0) uv: vec2<f32>) -> @location(0) vec4<f32> {
  return _flow183_fused(uv, &u);
}

@fragment
fn drawReference(@location(0) uv: vec2<f32>) -> @location(0) vec4<f32> {
  return _flow217_fused(uv, &u);
}

@fragment
fn buildSpatialLabels(@builtin(position) position: vec4<f32>) -> @location(0) vec4<u32> {
  var _i4a1: PlotUniforms;
  _flow241_fused_into(&_i4a1, &u);
  var _i4ret: vec4<f32>;
  let _i4_row = i32(position.y);
  let _i4_column = i32(position.x);
  let _i4_size = max(_i4a1.resolution, vec2<f32>(1.0));
  let _cse0 = vec4<f32>(0.0);
  let _cse1 = vec3<f32>(1.0, 0.0, 0.0);
  let _cse2 = vec3<f32>(0.0, 1.0, 0.0);
  let _cse3 = vec3<f32>(0.0, 0.0, 1.0);
  if ((_i4_row >= 36)) {
    if ((_i4_column >= 3)) {
      _i4ret = _cse0;
    } else {
      let _i4_axis = select(select(_cse3, _cse2, (_i4_column == 1)), _cse1, (_i4_column == 0));
      if ((_i4_row == 37)) {
        _i4ret = vec4<f32>(spatialLevels_function(_i4_axis, &_i4a1), 1.0);
      } else {
        let _i4_edge = select(vec2<f32>((_i4_size.x - 30.0), (_i4_size.y * 0.5)), vec2<f32>((_i4_size.x * 0.5), (_i4_size.y - 30.0)), (_i4_column == 1));
        let _i4_world = (_i4_axis * axisParameter_function(_i4_edge, _i4_axis, &_i4a1));
        let _cse4 = vec2<f32>(18.0);
        let _i4_at = clamp((project_function(_i4_world, &_i4a1) + vec2<f32>(10.0, 18.0)), _cse4, (_i4_size - _cse4));
        _i4ret = vec4<f32>(_i4_at, f32((120 + _i4_column)), select(0.0, 1.0, inFront_function(_i4_world, &_i4a1)));
      }
    }
  } else {
    let _i4_axisIndex = (_i4_row / 12);
    let _i4_candidate = ((_i4_row / 2) % 6);
    let _i4_axis_1 = select(select(_cse3, _cse2, (_i4_axisIndex == 1)), _cse1, (_i4_axisIndex == 0));
    let _cse5 = vec3<f32>(0.0);
    let _i4_originH = _spec2_homogeneous_function(_cse5, &_i4a1);
    let _i4_axisLine = cross(_i4_originH, _spec3_homogeneous_function(_i4_axis_1, &_i4a1));
    let _i4_magnitude = length(_i4_axisLine.xy);
    if ((_i4_magnitude <= 1e-12)) {
      _i4ret = _cse0;
    } else {
      let _i4_normal = (_i4_axisLine.xy / _i4_magnitude);
      let _gv0 = (-_i4_normal.x);
      let _i4_tangent = vec2<f32>(_i4_normal.y, _gv0);
      let _i4_extent = dot(abs(_i4_tangent), _i4_size);
      let _i4_low = (min(0.0, (_i4_normal.y * _i4_size.x)) + min(0.0, (_gv0 * _i4_size.y)));
      let _i4_along = (_i4_low + ((position.x / f32(_i4a1.curveTiles.w)) * _i4_extent));
      let _i4_foot = ((_i4_tangent * _i4_along) - (_i4_normal * (_i4_axisLine.z / _i4_magnitude)));
      let _i4_levels = spatialLevels_function(_i4_axis_1, &_i4a1);
      let _gv1 = (_i4_candidate < 3);
      let _i4_stride = select(_i4_levels.y, _i4_levels.x, _gv1);
      let _i4_nearest = (floor(((axisParameter_function(_i4_foot, _i4_axis_1, &_i4a1) / _i4_stride) + 0.5)) * _i4_stride);
      let _i4_t = (_i4_nearest + (f32(((_i4_candidate % 3) - 1)) * _i4_stride));
      let _i4_world_1 = (_i4_axis_1 * _i4_t);
      if ((inFront_function(_i4_world_1, &_i4a1) == false)) {
        _i4ret = _cse0;
      } else {
        let _i4_at_1 = project_function(_i4_world_1, &_i4a1);
        let _i4_fontSize = _i4a1.appearance.w;
        let _i4_sign = select(select(1.0, -1.0, (_i4_normal.y > 0.0)), select(1.0, -1.0, (_i4_normal.x > 0.0)), (_i4_axis_1.y > 0.0));
        let _i4_outward = (_i4_normal * _i4_sign);
        if (((_i4_row % 2) == 0)) {
          _i4ret = vec4<f32>(_i4_at_1, _i4_outward);
        } else {
          let _i4_anchor = _flow352_shared(_i4_at_1, _i4_outward, _i4_fontSize);
          let _i4_width = numberWidth(_i4_t, _i4_levels.x, _i4_fontSize);
          let _i4_before = project_function((_i4_axis_1 * (_i4_t - _i4_stride)), &_i4a1);
          let _i4_after = project_function((_i4_axis_1 * (_i4_t + _i4_stride)), &_i4a1);
          let _i4_separation = min(abs((_i4_at_1 - _i4_before)), abs((_i4_after - _i4_at_1)));
          let _gv2 = (_i4_width + _i4_fontSize);
          let _gv3 = ((_i4_fontSize * 1.8) + 6.0);
          let _i4_fit = smoothstep(0.85, 1.15, max((_i4_separation.x / _gv2), (_i4_separation.y / _gv3)));
          var _sel6: f32;
          if (_gv1) {
            _sel6 = tickOpacity(_i4_t, _i4_levels);
          } else {
            _sel6 = coarseTickOpacity(_i4_t, _i4_levels);
          }
          let _i4_visibility = (_sel6 * _i4_fit);
          let _i4_room = _flow364_shared(_i4_anchor.x, _i4_width, _i4_size.x, _i4_anchor.y, _i4_fontSize, _i4_size.y);
          let _i4_zero = (abs(_i4_t) <= (_i4_levels.x * 0.001));
          var _sel7: f32;
          if (_i4_zero) {
            _sel7 = select(0.0, 1.0, (_i4_axis_1.x > 0.0));
          } else {
            _sel7 = _smoothstep_f32((_i4_fontSize * 2.0), (_i4_fontSize * 4.0), length((_i4_at_1 - project_function(_cse5, &_i4a1))));
          }
          let _i4_crossing = _sel7;
          var _i4_priority: f32 = 1.0;
          if ((_i4_axisIndex == 2)) {
            let _i4_origin = project_function(_cse5, &_i4a1);
            let _i4_xDirection = _spec3_homogeneous_function(_cse1, &_i4a1);
            let _i4_zDirection = _spec3_homogeneous_function(_cse3, &_i4a1);
            let _cse6 = vec2<f32>(1e-12);
            let _i4_xTangent = normalize(((_i4_xDirection.xy - (_i4_origin * _i4_xDirection.z)) + _cse6));
            let _i4_zTangent = normalize(((_i4_zDirection.xy - (_i4_origin * _i4_zDirection.z)) + _cse6));
            _i4_priority = smoothstep(0.08, 0.25, abs(((_i4_xTangent.x * _i4_zTangent.y) - (_i4_xTangent.y * _i4_zTangent.x))));
          }
          _i4ret = vec4<f32>(_i4_t, _i4_levels.x, _i4_visibility, (((_i4_visibility * smoothstep(0.0, 6.0, _i4_room)) * _i4_crossing) * _i4_priority));
        }
      }
    }
  }
  return bitcast<vec4<u32>>(_i4ret);
}

fn sceneSurface_heightField(uv: vec2<f32>, typeplot_shared_u_30: PlotUniforms) -> SceneLayer {
  if ((typeplot_shared_u_30.sceneOpacity.y <= 0.0)) {
    return sceneLayer(vec4<f32>(0.0), 0.0);
  }
  var hit: SurfaceHit = surfaceHit_heightField_value(uv, typeplot_shared_u_30);
  let ink = surfaceMaterial_heightField_function_value(&hit, typeplot_shared_u_30);
  var _sel8: f32;
  if (hit.valid) {
    _sel8 = cameraDistance_value(hit.point, typeplot_shared_u_30);
  } else {
    _sel8 = 0.0;
  }
  return sceneLayer(vec4<f32>(ink.xyz, (ink.w * typeplot_shared_u_30.sceneOpacity.y)), _sel8);
}

@fragment
fn drawLayer(@location(0) uv: vec2<f32>) -> SceneLayer {
  return sceneSurface_heightField(uv, Uniforms_as_PlotUniforms(&u));
}

@fragment
fn drawLayerReference(@location(0) uv: vec2<f32>) -> SceneLayer {
  return sceneSurface_heightField(uv, Uniforms_as_PlotUniforms(&u));
}

@fragment
fn drawBackdrop(@location(0) uv: vec2<f32>) -> @location(0) vec4<f32> {
  return sceneBackdrop(uv, Uniforms_as_PlotUniforms(&u));
}

@fragment
fn drawBackdropReference(@location(0) uv: vec2<f32>) -> @location(0) vec4<f32> {
  return sceneBackdropReference(uv, Uniforms_as_PlotUniforms(&u));
}

@fragment
fn drawLabels(@location(0) uv: vec2<f32>) -> @location(0) vec4<f32> {
  return _spec6_sceneLabels(uv, Uniforms_as_PlotUniforms(&u));
}

@fragment
fn drawLabelsReference(@location(0) uv: vec2<f32>) -> @location(0) vec4<f32> {
  return _spec7_sceneLabelsReference(uv, Uniforms_as_PlotUniforms(&u));
}

fn pickSurface_heightField(position: vec4<f32>, typeplot_shared_u_29: PlotUniforms) -> vec4<u32> {
  let uv = (query.pixel / max(typeplot_shared_u_29.resolution, vec2<f32>(1.0)));
  let p = (typeplot_shared_u_29.plotCenter + ((uv - vec2<f32>(0.5)) * typeplot_shared_u_29.plotSpan));
  var hit: SurfaceHit = SurfaceHit(vec3<f32>(p.x, heightField(p.x, p.y), p.y), 0.0, false);
  if ((typeplot_shared_u_29.view3d != 0u)) {
    hit = surfaceHit_heightField_value(uv, typeplot_shared_u_29);
  } else {
    hit.valid = ((abs(hit.point.y) < 1000000000000000000.0) && surfaceInside_value(p, typeplot_shared_u_29));
  }
  if ((hit.valid == false)) {
    return vec4<u32>(0u);
  }
  return select(vec4<u32>(bitcast<u32>(hit.point.y), 0u, 0u, 1u), vec4<u32>(bitcast<vec3<u32>>(hit.point), 1u), (position.x < 1.0));
}

@fragment
fn queryLayer(@builtin(position) position: vec4<f32>) -> @location(0) vec4<u32> {
  return pickSurface_heightField(position, Uniforms_as_PlotUniforms(&u));
}

@fragment
fn queryLayerReference(@builtin(position) position: vec4<f32>) -> @location(0) vec4<u32> {
  return pickSurface_heightField(position, Uniforms_as_PlotUniforms(&u));
}

@fragment
fn pick(@builtin(position) position: vec4<f32>) -> @location(0) vec4<u32> {
  return pickSurface_heightField(position, Uniforms_as_PlotUniforms(&u));
}

fn _spec0_axisLevels(center: f32, span: f32, pixels: f32, typeplot_shared_u_3: PlotViewport) -> vec3<f32> {
  let size = typeplot_shared_u_3.appearance.w;
  let rough = (((span * size) * 4.0) / max(pixels, 1.0));
  let _cse0 = (span * 0.5);
  let width = max(numberWidth((center - _cse0), rough, size), numberWidth((center + _cse0), rough, size));
  let gap = max((size * 3.5), (width + (size * 1.3)));
  return tickLevels(((span * gap) / max((pixels * typeplot_shared_u_3.labelStyle.x), 1.0)));
}

fn _spec1_axisLevels(center: f32, span: f32, pixels: f32, typeplot_shared_u_3: PlotViewport) -> vec3<f32> {
  let size = typeplot_shared_u_3.appearance.w;
  let gap = (size * 2.6);
  return tickLevels(((span * gap) / max((pixels * typeplot_shared_u_3.labelStyle.x), 1.0)));
}

fn _spec2_homogeneous_function(p: vec3<f32>, typeplot_shared_u_10: ptr<function, PlotUniforms>) -> vec3<f32> {
  let size = max((*typeplot_shared_u_10).resolution, vec2<f32>(1.0));
  let _sel9 = cameraPoint_function(p, typeplot_shared_u_10);
  let w = select((*typeplot_shared_u_10).cameraLens.y, ((*typeplot_shared_u_10).cameraLens.y - _sel9.z), ((*typeplot_shared_u_10).view3d == 2u));
  let focal = (1.0 / (*typeplot_shared_u_10).cameraLens.x);
  return vec3<f32>((((vec2<f32>((_sel9.x / (size.x / size.y)), _sel9.y) * focal) + ((vec2<f32>(0.5) + (*typeplot_shared_u_10).plotPan) * w)) * size), w);
}

fn _spec2_homogeneous_value(p: vec3<f32>, typeplot_shared_u_10: PlotUniforms) -> vec3<f32> {
  let size = max(typeplot_shared_u_10.resolution, vec2<f32>(1.0));
  let _sel9 = cameraPoint_value(p, typeplot_shared_u_10);
  let w = select(typeplot_shared_u_10.cameraLens.y, (typeplot_shared_u_10.cameraLens.y - _sel9.z), (typeplot_shared_u_10.view3d == 2u));
  let focal = (1.0 / typeplot_shared_u_10.cameraLens.x);
  return vec3<f32>((((vec2<f32>((_sel9.x / (size.x / size.y)), _sel9.y) * focal) + ((vec2<f32>(0.5) + typeplot_shared_u_10.plotPan) * w)) * size), w);
}

fn _spec3_homogeneous_function(p: vec3<f32>, typeplot_shared_u_10: ptr<function, PlotUniforms>) -> vec3<f32> {
  let size = max((*typeplot_shared_u_10).resolution, vec2<f32>(1.0));
  let _sel10 = cameraVector_function(p, typeplot_shared_u_10);
  let w = select(0.0, (-_sel10.z), ((*typeplot_shared_u_10).view3d == 2u));
  let focal = (1.0 / (*typeplot_shared_u_10).cameraLens.x);
  return vec3<f32>((((vec2<f32>((_sel10.x / (size.x / size.y)), _sel10.y) * focal) + ((vec2<f32>(0.5) + (*typeplot_shared_u_10).plotPan) * w)) * size), w);
}

fn _spec3_homogeneous_value(p: vec3<f32>, typeplot_shared_u_10: PlotUniforms) -> vec3<f32> {
  let size = max(typeplot_shared_u_10.resolution, vec2<f32>(1.0));
  let _sel10 = cameraVector_value(p, typeplot_shared_u_10);
  let w = select(0.0, (-_sel10.z), (typeplot_shared_u_10.view3d == 2u));
  let focal = (1.0 / typeplot_shared_u_10.cameraLens.x);
  return vec3<f32>((((vec2<f32>((_sel10.x / (size.x / size.y)), _sel10.y) * focal) + ((vec2<f32>(0.5) + typeplot_shared_u_10.plotPan) * w)) * size), w);
}

fn _spec6_sceneLabels(uv: vec2<f32>, typeplot_shared_u_34: PlotUniforms) -> vec4<f32> {
  return _spec8_sceneDecorLabels(uv, typeplot_shared_u_34, _flow56_fused(uv, typeplot_shared_u_34));
}

fn _spec7_sceneLabelsReference(uv: vec2<f32>, typeplot_shared_u_35: PlotUniforms) -> vec4<f32> {
  return _spec8_sceneDecorLabels(uv, typeplot_shared_u_35, _flow91_fused(uv, typeplot_shared_u_35));
}

fn _spec8_sceneDecorLabels(uv: vec2<f32>, typeplot_shared_u_33: PlotUniforms, decor: SpatialDecor) -> vec4<f32> {
  let _cse0 = vec3<f32>(0.0);
  var black: vec3<f32> = labelColor(_cse0, decor.labels);
  var white: vec3<f32> = labelColor(vec3<f32>(1.0), decor.labels);
  black = mix(black, surfaceColorBar_value(black, uv, typeplot_shared_u_33), typeplot_shared_u_33.sceneOpacity.y);
  white = mix(white, surfaceColorBar_value(white, uv, typeplot_shared_u_33), typeplot_shared_u_33.sceneOpacity.y);
  let alpha = clamp((1.0 - (white.x - black.x)), 0.0, 1.0);
  return vec4<f32>(select(_cse0, (black / alpha), (alpha > 0.0)), alpha);
}

fn _flow10_fused(_flow0_input: vec2<f32>, _flow1_input: vec2<f32>, _flow2_input: i32, _flow3_input: PlotUniforms) -> vec3<f32> {
  let _flow18_part = _flow3_input.appearance;
  let _flow20_part = _flow3_input.labelStyle;
  if (_flow345_shared(_flow0_input, _flow1_input, _flow18_part.w, font.pixelRatio)) {
    return vec3<f32>(0.0);
  }
  let _flow5_local = vec2<f32>((_flow0_input.x - _flow1_input.x), ((_flow1_input.y - _flow0_input.y) + (_flow18_part.w * 0.75)));
  return vec3<f32>(glyphLayers((_flow5_local + vec2<f32>((_flow18_part.w * 0.42), 0.0)), _flow2_input, _flow18_part.w, _flow20_part.y), (numberPlate(_flow5_local, 0.0, 1.0, 0.5, _flow18_part.w) * _flow20_part.z));
}

fn _flow56_fused(_flow38_input: vec2<f32>, _flow39_input: PlotUniforms) -> SpatialDecor {
  let _licm0 = _flow39_input.decorationOpacity.z;
  var _flow55_arg: PlotUniforms = PlotUniforms(_flow39_input.resolution, _flow39_input.plotCenter, _flow39_input.plotSpan, _flow39_input.plotRotation, _flow39_input.rotationBasis, _flow39_input.plotPan, _flow39_input.plotBlend, _flow39_input.appearance, _flow39_input.decorations, _flow39_input.labelStyle, _flow39_input.decorationOpacity, _flow39_input.axesModel, _flow39_input.inverseAxesModel, _flow39_input.axesModel, _flow39_input.inverseAxesModel, _flow39_input.sceneOpacity, _flow39_input.cameraLens, _flow39_input.plotCenterZ, _flow39_input.probe, _flow39_input.parameterFocusSeed, _flow39_input.view3d, _flow39_input.parameterBounds, _flow39_input.parameterMode, _flow39_input.curveQuality, _flow39_input.curvePattern, _flow39_input.curveTiles, _flow39_input.surfaceBounds, _flow39_input.surfaceDomainMode, _flow39_input.surfaceRange, _flow39_input.surfaceHeight, _flow39_input.surfaceDepth, _flow39_input.surfaceRender, _flow39_input.surfaceFlags);
  let _flow41_local = max(_flow39_input.resolution, vec2<f32>(1.0));
  let _flow42_local = (_flow38_input * _flow41_local);
  var _flow59_whole: ViewRay;
  viewRay_into_function_function(&_flow59_whole, _flow38_input, &_flow55_arg);
  let _flow57_part = _flow59_whole.origin;
  let _flow58_part = _flow59_whole.direction;
  let _flow44_local = bitcast<vec4<f32>>(textureLoad(spatialLabels, vec2<i32>(0, 37), 0u)).xyz;
  let _flow45_local = bitcast<vec4<f32>>(textureLoad(spatialLabels, vec2<i32>(2, 37), 0u)).xyz;
  var _gv0: ViewRay = ViewRay(_flow57_part, _flow58_part);
  let _flow46_local = groundField_function_function(&_gv0, &_flow55_arg, _flow44_local, _flow45_local);
  let _cse0 = vec3<f32>(1.0, 0.0, 0.0);
  let _flow47_local = cachedSpatialTicks_function(_flow42_local, _cse0, 0, &_flow55_arg);
  let _cse1 = vec3<f32>(0.0, 1.0, 0.0);
  let _flow48_local = cachedSpatialTicks_function(_flow42_local, _cse1, 1, &_flow55_arg);
  let _cse2 = vec3<f32>(0.0, 0.0, 1.0);
  let _flow49_local = cachedSpatialTicks_function(_flow42_local, _cse2, 2, &_flow55_arg);
  var _flow50_local: vec3<f32> = max(max(_flow47_local.yzw, _flow48_local.yzw), _flow49_local.yzw);
  let _cse3 = vec3<f32>(0.965, 0.973, 0.985);
  var _flow51_local: vec3<f32> = mix(_cse3, vec3<f32>(0.8, 0.82, 0.85), (_flow46_local * 0.65));
  _flow51_local = mix(_flow51_local, vec3<f32>(0.67, 0.28, 0.25), axisField_function_function(_flow42_local, _cse0, &_gv0, &_flow55_arg));
  _flow51_local = mix(_flow51_local, vec3<f32>(0.23, 0.47, 0.3), axisField_function_function(_flow42_local, _cse1, &_gv0, &_flow55_arg));
  _flow51_local = mix(_flow51_local, vec3<f32>(0.4, 0.35, 0.62), axisField_function_function(_flow42_local, _cse2, &_gv0, &_flow55_arg));
  _flow51_local = mix(_flow51_local, vec3<f32>(0.25, 0.29, 0.35), max(max(_flow47_local.x, _flow48_local.x), _flow49_local.x));
  if (((_flow39_input.decorations & 4u) != 0u)) {
    for (var _flow52_local: i32 = 0; (_flow52_local < 3); _flow52_local = (_flow52_local + 1)) {
      let _flow53_local = bitcast<vec4<f32>>(textureLoad(spatialLabels, vec2<i32>(_flow52_local, 36), 0u));
      if ((_flow53_local.w > 0.0)) {
        _flow50_local = max(_flow50_local, (axisLabel(_flow42_local, _flow53_local.xy, i32(_flow53_local.z), PlotUniforms_as_PlotViewport(&_flow55_arg)) * _licm0));
      }
    }
  }
  return SpatialDecor(mix(_cse3, _flow51_local, _flow39_input.sceneOpacity.x), (_flow50_local * _flow39_input.sceneOpacity.x));
}

fn _flow91_fused(_flow63_input: vec2<f32>, _flow64_input: PlotUniforms) -> SpatialDecor {
  let _licm0 = vec2<f32>(10.0, 18.0);
  let _licm1 = _flow64_input.decorationOpacity.z;
  var _flow90_arg: PlotUniforms = PlotUniforms(_flow64_input.resolution, _flow64_input.plotCenter, _flow64_input.plotSpan, _flow64_input.plotRotation, _flow64_input.rotationBasis, _flow64_input.plotPan, _flow64_input.plotBlend, _flow64_input.appearance, _flow64_input.decorations, _flow64_input.labelStyle, _flow64_input.decorationOpacity, _flow64_input.axesModel, _flow64_input.inverseAxesModel, _flow64_input.axesModel, _flow64_input.inverseAxesModel, _flow64_input.sceneOpacity, _flow64_input.cameraLens, _flow64_input.plotCenterZ, _flow64_input.probe, _flow64_input.parameterFocusSeed, _flow64_input.view3d, _flow64_input.parameterBounds, _flow64_input.parameterMode, _flow64_input.curveQuality, _flow64_input.curvePattern, _flow64_input.curveTiles, _flow64_input.surfaceBounds, _flow64_input.surfaceDomainMode, _flow64_input.surfaceRange, _flow64_input.surfaceHeight, _flow64_input.surfaceDepth, _flow64_input.surfaceRender, _flow64_input.surfaceFlags);
  let _flow66_local = max(_flow64_input.resolution, vec2<f32>(1.0));
  let _flow67_local = (_flow63_input * _flow66_local);
  let _cse0 = vec3<f32>(1.0, 0.0, 0.0);
  let _flow68_local = spatialLevels_function(_cse0, &_flow90_arg);
  let _cse1 = vec3<f32>(0.0, 1.0, 0.0);
  let _flow69_local = spatialLevels_function(_cse1, &_flow90_arg);
  let _cse2 = vec3<f32>(0.0, 0.0, 1.0);
  let _flow70_local = spatialLevels_function(_cse2, &_flow90_arg);
  var _flow94_whole: ViewRay;
  viewRay_into_function_function(&_flow94_whole, _flow63_input, &_flow90_arg);
  let _flow92_part = _flow94_whole.origin;
  let _flow93_part = _flow94_whole.direction;
  var _gv0: ViewRay = ViewRay(_flow92_part, _flow93_part);
  let _flow72_local = groundField_function_function(&_gv0, &_flow90_arg, _flow68_local, _flow70_local);
  let _flow73_local = spatialTicks_function(_flow67_local, _cse0, _flow68_local, 1.0, &_flow90_arg);
  let _flow74_local = spatialTicks_function(_flow67_local, _cse1, _flow69_local, 1.0, &_flow90_arg);
  let _flow75_local = project_function(vec3<f32>(0.0), &_flow90_arg);
  let _flow76_local = _spec3_homogeneous_function(_cse0, &_flow90_arg);
  let _flow77_local = _spec3_homogeneous_function(_cse2, &_flow90_arg);
  let _cse3 = vec2<f32>(1e-12);
  let _flow78_local = normalize(((_flow76_local.xy - (_flow75_local * _flow76_local.z)) + _cse3));
  let _flow79_local = normalize(((_flow77_local.xy - (_flow75_local * _flow77_local.z)) + _cse3));
  let _flow80_local = abs(((_flow78_local.x * _flow79_local.y) - (_flow78_local.y * _flow79_local.x)));
  let _flow81_local = spatialTicks_function(_flow67_local, _cse2, _flow70_local, smoothstep(0.08, 0.25, _flow80_local), &_flow90_arg);
  var _flow82_local: vec3<f32> = max(max(_flow73_local.yzw, _flow74_local.yzw), _flow81_local.yzw);
  let _cse4 = vec3<f32>(0.965, 0.973, 0.985);
  var _flow83_local: vec3<f32> = mix(_cse4, vec3<f32>(0.8, 0.82, 0.85), (_flow72_local * 0.65));
  _flow83_local = mix(_flow83_local, vec3<f32>(0.67, 0.28, 0.25), axisField_function_function(_flow67_local, _cse0, &_gv0, &_flow90_arg));
  _flow83_local = mix(_flow83_local, vec3<f32>(0.23, 0.47, 0.3), axisField_function_function(_flow67_local, _cse1, &_gv0, &_flow90_arg));
  _flow83_local = mix(_flow83_local, vec3<f32>(0.4, 0.35, 0.62), axisField_function_function(_flow67_local, _cse2, &_gv0, &_flow90_arg));
  _flow83_local = mix(_flow83_local, vec3<f32>(0.25, 0.29, 0.35), max(max(_flow73_local.x, _flow74_local.x), _flow81_local.x));
  if (((_flow64_input.decorations & 4u) != 0u)) {
    let _cse5 = vec2<f32>(18.0);
    for (var _flow84_local: i32 = 0; (_flow84_local < 3); _flow84_local = (_flow84_local + 1)) {
      let _flow85_local = select(select(_cse2, _cse1, (_flow84_local == 1)), _cse0, (_flow84_local == 0));
      let _flow86_local = select(vec2<f32>((_flow66_local.x - 30.0), (_flow66_local.y * 0.5)), vec2<f32>((_flow66_local.x * 0.5), (_flow66_local.y - 30.0)), (_flow84_local == 1));
      let _flow87_local = (_flow85_local * axisParameter_function(_flow86_local, _flow85_local, &_flow90_arg));
      if (inFront_function(_flow87_local, &_flow90_arg)) {
        let _flow88_local = clamp((project_function(_flow87_local, &_flow90_arg) + _licm0), _cse5, (_flow66_local - _cse5));
        _flow82_local = max(_flow82_local, (axisLabel(_flow67_local, _flow88_local, (120 + _flow84_local), PlotUniforms_as_PlotViewport(&_flow90_arg)) * _licm1));
      }
    }
  }
  return SpatialDecor(mix(_cse4, _flow83_local, _flow64_input.sceneOpacity.x), (_flow82_local * _flow64_input.sceneOpacity.x));
}

fn _flow111_fused_function(_flow98_input: f32, _flow99_input: f32, _flow100_input: f32, _flow101_input: ptr<function, PlotUniforms>) -> vec3<f32> {
  let _flow119_part = (*_flow101_input).appearance;
  let _flow121_part = (*_flow101_input).labelStyle;
  let _flow103_local = _flow119_part.w;
  let _flow104_local = (((_flow99_input * _flow103_local) * 4.0) / max(_flow100_input, 1.0));
  let _cse0 = (_flow99_input * 0.5);
  let _flow105_local = max(numberWidth((_flow98_input - _cse0), _flow104_local, _flow103_local), numberWidth((_flow98_input + _cse0), _flow104_local, _flow103_local));
  let _flow106_local = max((_flow103_local * 3.5), (_flow105_local + (_flow103_local * 1.3)));
  return tickLevels(((_flow99_input * _flow106_local) / max((_flow100_input * _flow121_part.x), 1.0)));
}

fn _flow111_fused_value(_flow98_input: f32, _flow99_input: f32, _flow100_input: f32, _flow101_input: PlotUniforms) -> vec3<f32> {
  let _flow119_part = _flow101_input.appearance;
  let _flow121_part = _flow101_input.labelStyle;
  let _flow103_local = _flow119_part.w;
  let _flow104_local = (((_flow99_input * _flow103_local) * 4.0) / max(_flow100_input, 1.0));
  let _cse0 = (_flow99_input * 0.5);
  let _flow105_local = max(numberWidth((_flow98_input - _cse0), _flow104_local, _flow103_local), numberWidth((_flow98_input + _cse0), _flow104_local, _flow103_local));
  let _flow106_local = max((_flow103_local * 3.5), (_flow105_local + (_flow103_local * 1.3)));
  return tickLevels(((_flow99_input * _flow106_local) / max((_flow100_input * _flow121_part.x), 1.0)));
}

fn _flow147_fused_function(_flow134_input: f32, _flow135_input: f32, _flow136_input: f32, _flow137_input: ptr<function, PlotUniforms>) -> vec3<f32> {
  let _flow155_part = (*_flow137_input).appearance;
  let _flow157_part = (*_flow137_input).labelStyle;
  let _flow139_local = _flow155_part.w;
  let _flow142_local = (_flow139_local * 2.6);
  return tickLevels(((_flow135_input * _flow142_local) / max((_flow136_input * _flow157_part.x), 1.0)));
}

fn _flow147_fused_value(_flow134_input: f32, _flow135_input: f32, _flow136_input: f32, _flow137_input: PlotUniforms) -> vec3<f32> {
  let _flow155_part = _flow137_input.appearance;
  let _flow157_part = _flow137_input.labelStyle;
  let _flow139_local = _flow155_part.w;
  let _flow142_local = (_flow139_local * 2.6);
  return tickLevels(((_flow135_input * _flow142_local) / max((_flow136_input * _flow157_part.x), 1.0)));
}

fn _flow183_fused(_flow170_input: vec2<f32>, _flow171_input: ptr<uniform, Uniforms>) -> vec4<f32> {
  var _flow182_arg: PlotUniforms = PlotUniforms((*_flow171_input).resolution, (*_flow171_input).plotCenter, (*_flow171_input).plotSpan, (*_flow171_input).plotRotation, (*_flow171_input).rotationBasis, (*_flow171_input).plotPan, (*_flow171_input).plotBlend, (*_flow171_input).appearance, (*_flow171_input).decorations, (*_flow171_input).labelStyle, (*_flow171_input).decorationOpacity, (*_flow171_input).model, (*_flow171_input).inverseModel, (*_flow171_input).axesModel, (*_flow171_input).inverseAxesModel, (*_flow171_input).sceneOpacity, (*_flow171_input).cameraLens, (*_flow171_input).plotCenterZ, (*_flow171_input).probe, (*_flow171_input).parameterFocusSeed, (*_flow171_input).view3d, (*_flow171_input).parameterBounds, (*_flow171_input).parameterMode, (*_flow171_input).curveQuality, (*_flow171_input).curvePattern, (*_flow171_input).curveTiles, (*_flow171_input).surfaceBounds, (*_flow171_input).surfaceDomainMode, (*_flow171_input).surfaceRange, (*_flow171_input).surfaceHeight, (*_flow171_input).surfaceDepth, (*_flow171_input).surfaceRender, (*_flow171_input).surfaceFlags);
  let _flow173_local = ((*_flow171_input).plotCenter + ((_flow170_input - vec2<f32>(0.5)) * (*_flow171_input).plotSpan));
  var _flow184_part: vec3<f32> = vec3<f32>(_flow173_local.x, heightField(_flow173_local.x, _flow173_local.y), _flow173_local.y);
  var _flow185_part: f32 = 0.0;
  var _flow186_part: bool = false;
  let _gv0 = ((*_flow171_input).view3d != 0u);
  if (_gv0) {
    var _flow189_whole: SurfaceHit = surfaceHit_heightField_function(_flow170_input, &_flow182_arg);
    let _flow190_copy = _flow189_whole.point;
    let _flow191_copy = _flow189_whole.depth;
    let _flow192_copy = _flow189_whole.valid;
    _flow184_part = _flow190_copy;
    _flow185_part = _flow191_copy;
    _flow186_part = _flow192_copy;
  } else {
    _flow186_part = ((abs(_flow184_part.y) < 1000000000000000000.0) && surfaceInside_function(_flow173_local, &_flow182_arg));
  }
  let _flow175_local = surfaceMaterial_heightField_value_function(SurfaceHit(_flow184_part, _flow185_part, _flow186_part), &_flow182_arg);
  var _flow176_local: vec3<f32> = vec3<f32>(0.965, 0.973, 0.985);
  var _flow177_local: vec3<f32> = vec3<f32>(0.0);
  var _flow178_local: vec4<f32> = vec4<f32>(0.0);
  if (_gv0) {
    var _sel11: SpatialDecor;
    cachedSpatialBackground_into(&_sel11, _flow170_input, axesUniforms(&_flow182_arg));
    let _flow187_part = _sel11.color;
    let _flow188_part = _sel11.labels;
    _flow176_local = _flow187_part;
    _flow177_local = _flow188_part;
  } else {
    _flow178_local = (axes2D(_flow170_input, PlotUniforms_as_PlotViewport(&_flow182_arg), 122) * (*_flow171_input).sceneOpacity.x);
  }
  _flow176_local = mix(_flow176_local, _flow175_local.xyz, (_flow175_local.w * (*_flow171_input).sceneOpacity.y));
  let _ifc0 = ((*_flow171_input).view3d == 0u);
  _flow176_local = select(_flow176_local, mix(_flow176_local, vec3<f32>(0.39, 0.43, 0.49), _flow178_local.x), _ifc0);
  _flow177_local = select(_flow177_local, _flow178_local.yzw, _ifc0);
  let _flow180_local = labelColor(_flow176_local, _flow177_local);
  return vec4<f32>(mix(_flow180_local, surfaceColorBar_function(_flow180_local, _flow170_input, &_flow182_arg), (*_flow171_input).sceneOpacity.y), 1.0);
}

fn _flow217_fused(_flow204_input: vec2<f32>, _flow205_input: ptr<uniform, Uniforms>) -> vec4<f32> {
  var _flow216_arg: PlotUniforms = PlotUniforms((*_flow205_input).resolution, (*_flow205_input).plotCenter, (*_flow205_input).plotSpan, (*_flow205_input).plotRotation, (*_flow205_input).rotationBasis, (*_flow205_input).plotPan, (*_flow205_input).plotBlend, (*_flow205_input).appearance, (*_flow205_input).decorations, (*_flow205_input).labelStyle, (*_flow205_input).decorationOpacity, (*_flow205_input).model, (*_flow205_input).inverseModel, (*_flow205_input).axesModel, (*_flow205_input).inverseAxesModel, (*_flow205_input).sceneOpacity, (*_flow205_input).cameraLens, (*_flow205_input).plotCenterZ, (*_flow205_input).probe, (*_flow205_input).parameterFocusSeed, (*_flow205_input).view3d, (*_flow205_input).parameterBounds, (*_flow205_input).parameterMode, (*_flow205_input).curveQuality, (*_flow205_input).curvePattern, (*_flow205_input).curveTiles, (*_flow205_input).surfaceBounds, (*_flow205_input).surfaceDomainMode, (*_flow205_input).surfaceRange, (*_flow205_input).surfaceHeight, (*_flow205_input).surfaceDepth, (*_flow205_input).surfaceRender, (*_flow205_input).surfaceFlags);
  let _flow207_local = ((*_flow205_input).plotCenter + ((_flow204_input - vec2<f32>(0.5)) * (*_flow205_input).plotSpan));
  var _flow218_part: vec3<f32> = vec3<f32>(_flow207_local.x, heightField(_flow207_local.x, _flow207_local.y), _flow207_local.y);
  var _flow219_part: f32 = 0.0;
  var _flow220_part: bool = false;
  let _gv0 = ((*_flow205_input).view3d != 0u);
  if (_gv0) {
    var _flow223_whole: SurfaceHit = surfaceHit_heightField_function(_flow204_input, &_flow216_arg);
    let _flow224_copy = _flow223_whole.point;
    let _flow225_copy = _flow223_whole.depth;
    let _flow226_copy = _flow223_whole.valid;
    _flow218_part = _flow224_copy;
    _flow219_part = _flow225_copy;
    _flow220_part = _flow226_copy;
  } else {
    _flow220_part = ((abs(_flow218_part.y) < 1000000000000000000.0) && surfaceInside_function(_flow207_local, &_flow216_arg));
  }
  let _flow209_local = surfaceMaterial_heightField_value_function(SurfaceHit(_flow218_part, _flow219_part, _flow220_part), &_flow216_arg);
  var _flow210_local: vec3<f32> = vec3<f32>(0.965, 0.973, 0.985);
  var _flow211_local: vec3<f32> = vec3<f32>(0.0);
  var _flow212_local: vec4<f32> = vec4<f32>(0.0);
  if (_gv0) {
    var _sel12: SpatialDecor;
    spatialBackground_into(&_sel12, _flow204_input, axesUniforms(&_flow216_arg));
    let _flow221_part = _sel12.color;
    let _flow222_part = _sel12.labels;
    _flow210_local = _flow221_part;
    _flow211_local = _flow222_part;
  } else {
    _flow212_local = (axes2D(_flow204_input, PlotUniforms_as_PlotViewport(&_flow216_arg), 122) * (*_flow205_input).sceneOpacity.x);
  }
  _flow210_local = mix(_flow210_local, _flow209_local.xyz, (_flow209_local.w * (*_flow205_input).sceneOpacity.y));
  let _ifc0 = ((*_flow205_input).view3d == 0u);
  _flow210_local = select(_flow210_local, mix(_flow210_local, vec3<f32>(0.39, 0.43, 0.49), _flow212_local.x), _ifc0);
  _flow211_local = select(_flow211_local, _flow212_local.yzw, _ifc0);
  let _flow214_local = labelColor(_flow210_local, _flow211_local);
  return vec4<f32>(mix(_flow214_local, surfaceColorBar_function(_flow214_local, _flow204_input, &_flow216_arg), (*_flow205_input).sceneOpacity.y), 1.0);
}

fn _flow241_fused_into(_dst: ptr<function, PlotUniforms>, _flow238_input: ptr<uniform, Uniforms>) {
  (*_dst) = PlotUniforms((*_flow238_input).resolution, (*_flow238_input).plotCenter, (*_flow238_input).plotSpan, (*_flow238_input).plotRotation, (*_flow238_input).rotationBasis, (*_flow238_input).plotPan, (*_flow238_input).plotBlend, (*_flow238_input).appearance, (*_flow238_input).decorations, (*_flow238_input).labelStyle, (*_flow238_input).decorationOpacity, (*_flow238_input).axesModel, (*_flow238_input).inverseAxesModel, (*_flow238_input).axesModel, (*_flow238_input).inverseAxesModel, (*_flow238_input).sceneOpacity, (*_flow238_input).cameraLens, (*_flow238_input).plotCenterZ, (*_flow238_input).probe, (*_flow238_input).parameterFocusSeed, (*_flow238_input).view3d, (*_flow238_input).parameterBounds, (*_flow238_input).parameterMode, (*_flow238_input).curveQuality, (*_flow238_input).curvePattern, (*_flow238_input).curveTiles, (*_flow238_input).surfaceBounds, (*_flow238_input).surfaceDomainMode, (*_flow238_input).surfaceRange, (*_flow238_input).surfaceHeight, (*_flow238_input).surfaceDepth, (*_flow238_input).surfaceRender, (*_flow238_input).surfaceFlags);
}

fn _flow345_shared(_flow341_input: vec2<f32>, _flow342_input: vec2<f32>, _flow343_input: f32, _flow344_input: f32) -> bool {
  return any((abs((_flow341_input - _flow342_input)) > vec2<f32>((((_flow343_input * 1.5) + 4.0) + (1.0 / max(_flow344_input, 0.0001))))));
}

fn _flow348_shared(_flow346_input: f32, _flow347_input: f32) -> vec2<f32> {
  return max(vec2<f32>(length(vec2<f32>(dpdx(_flow346_input), dpdy(_flow346_input))), length(vec2<f32>(dpdx(_flow347_input), dpdy(_flow347_input)))), vec2<f32>(1e-20));
}

fn _flow352_shared(_flow349_input: vec2<f32>, _flow350_input: vec2<f32>, _flow351_input: f32) -> vec2<f32> {
  return ((_flow349_input + (_flow350_input * ((_flow351_input * 0.95) + 6.0))) + vec2<f32>(0.0, (_flow351_input * 0.65)));
}

fn _flow357_shared(_flow353_input: vec2<f32>, _flow354_input: vec2<f32>, _flow355_input: f32, _flow356_input: f32) -> bool {
  return all((abs((_flow353_input - _flow354_input)) <= vec2<f32>((((_flow355_input * 0.5) + 4.0) + (1.0 / max(_flow356_input, 0.0001))))));
}

fn _flow364_shared(_flow358_input: f32, _flow359_input: f32, _flow360_input: f32, _flow361_input: f32, _flow362_input: f32, _flow363_input: f32) -> f32 {
  let _cse0 = (_flow359_input * 0.5);
  return min(min(((_flow358_input - _cse0) - 3.0), (((_flow360_input - _flow358_input) - _cse0) - 3.0)), min((_flow361_input - (_flow362_input * 1.5)), (_flow363_input - _flow361_input)));
}
`,bindings:[{name:"u",emitted:"u",emittedGlsl:"u",space:"uniform",group:0,binding:0,type:"struct:Uniforms",resource:{resourceKind:"uniform-buffer",glslBlock:"u_block_",structName:"Uniforms",structEmitted:"Uniforms"},stages:["fragment"],rule:"std140",layout:{kind:"struct",size:592,fields:[{name:"resolution",offset:0,layout:{kind:"vector",size:2,type:"f32"}},{name:"plotCenter",offset:8,layout:{kind:"vector",size:2,type:"f32"}},{name:"plotSpan",offset:16,layout:{kind:"vector",size:2,type:"f32"}},{name:"plotRotation",offset:24,layout:{kind:"vector",size:2,type:"f32"}},{name:"rotationBasis",offset:32,layout:{kind:"vector",size:4,type:"f32"}},{name:"plotPan",offset:48,layout:{kind:"vector",size:2,type:"f32"}},{name:"plotBlend",offset:56,layout:{kind:"scalar",type:"f32"}},{name:"appearance",offset:64,layout:{kind:"vector",size:4,type:"f32"}},{name:"decorations",offset:80,layout:{kind:"scalar",type:"u32"}},{name:"labelStyle",offset:96,layout:{kind:"vector",size:4,type:"f32"}},{name:"decorationOpacity",offset:112,layout:{kind:"vector",size:3,type:"f32"}},{name:"model",offset:128,layout:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"inverseModel",offset:192,layout:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"axesModel",offset:256,layout:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"inverseAxesModel",offset:320,layout:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"sceneOpacity",offset:384,layout:{kind:"vector",size:2,type:"f32"}},{name:"cameraLens",offset:392,layout:{kind:"vector",size:2,type:"f32"}},{name:"plotCenterZ",offset:400,layout:{kind:"scalar",type:"f32"}},{name:"probe",offset:404,layout:{kind:"scalar",type:"f32"}},{name:"parameterFocusSeed",offset:408,layout:{kind:"scalar",type:"f32"}},{name:"view3d",offset:412,layout:{kind:"scalar",type:"u32"}},{name:"parameterBounds",offset:416,layout:{kind:"vector",size:2,type:"f32"}},{name:"parameterMode",offset:424,layout:{kind:"scalar",type:"u32"}},{name:"curveQuality",offset:432,layout:{kind:"vector",size:2,type:"u32"}},{name:"curvePattern",offset:448,layout:{kind:"vector",size:4,type:"f32"}},{name:"curveTiles",offset:464,layout:{kind:"vector",size:4,type:"u32"}},{name:"surfaceBounds",offset:480,layout:{kind:"vector",size:4,type:"f32"}},{name:"surfaceDomainMode",offset:496,layout:{kind:"scalar",type:"u32"}},{name:"surfaceRange",offset:504,layout:{kind:"vector",size:2,type:"f32"}},{name:"surfaceHeight",offset:512,layout:{kind:"vector",size:2,type:"f32"}},{name:"surfaceDepth",offset:520,layout:{kind:"vector",size:2,type:"f32"}},{name:"surfaceRender",offset:528,layout:{kind:"vector",size:4,type:"f32"}},{name:"surfaceFlags",offset:544,layout:{kind:"scalar",type:"u32"}},{name:"gridXMin",offset:548,layout:{kind:"scalar",type:"f32"}},{name:"gridXMax",offset:552,layout:{kind:"scalar",type:"f32"}},{name:"gridZMin",offset:556,layout:{kind:"scalar",type:"f32"}},{name:"gridZMax",offset:560,layout:{kind:"scalar",type:"f32"}},{name:"gridRows",offset:564,layout:{kind:"scalar",type:"f32"}},{name:"gridColumns",offset:568,layout:{kind:"scalar",type:"f32"}},{name:"gridCount",offset:572,layout:{kind:"scalar",type:"f32"}},{name:"heightScale",offset:576,layout:{kind:"scalar",type:"f32"}},{name:"heightOffset",offset:580,layout:{kind:"scalar",type:"f32"}}]}},{name:"heights",emitted:"heights",emittedGlsl:"heights",space:"storage",group:0,binding:1,access:"read",type:"array<f32>",resource:{resourceKind:"storage-buffer",glslDataTexture:"r32f"},stages:["fragment"],rule:"std430",layout:{kind:"array",length:null,stride:4,element:{kind:"scalar",type:"f32"}},dataTexture:{format:"r32float",lanes:1}},{name:"spatialLabels",emitted:"spatialLabels",emittedGlsl:"spatialLabels",space:"uniform",group:0,binding:6,type:"texture_2d<u32>",resource:{resourceKind:"texture",textureDim:"2d",textureElem:"u32",sampleType:"uint"},stages:["fragment"]},{name:"query",emitted:"query",emittedGlsl:"query",space:"uniform",group:0,binding:7,type:"struct:PickUniforms",resource:{resourceKind:"uniform-buffer",glslBlock:"query_block_",structName:"PickUniforms",structEmitted:"PickUniforms"},stages:["fragment"],rule:"std140",layout:{kind:"struct",size:16,fields:[{name:"pixel",offset:0,layout:{kind:"vector",size:2,type:"f32"}},{name:"radius",offset:8,layout:{kind:"scalar",type:"f32"}}]}},{name:"sceneMaterial",emitted:"sceneMaterial",emittedGlsl:"sceneMaterial",space:"uniform",group:0,binding:8,type:"struct:SceneMaterial",resource:{resourceKind:"uniform-buffer",glslBlock:"sceneMaterial_block_",structName:"SceneMaterial",structEmitted:"SceneMaterial"},stages:["fragment"],rule:"std140",layout:{kind:"struct",size:32,fields:[{name:"ink",offset:0,layout:{kind:"vector",size:4,type:"f32"}},{name:"bias",offset:16,layout:{kind:"scalar",type:"f32"}}]}},{name:"glyphAtlas",emitted:"glyphAtlas",emittedGlsl:"glyphAtlas",space:"uniform",group:0,binding:9,type:"texture_2d<f32>",resource:{resourceKind:"texture",textureDim:"2d",textureElem:"f32",sampleType:"unfilterable-float"},stages:["fragment"]},{name:"font",emitted:"font",emittedGlsl:"font",space:"uniform",group:0,binding:10,type:"struct:FontUniforms",resource:{resourceKind:"uniform-buffer",glslBlock:"font_block_",structName:"FontUniforms",structEmitted:"FontUniforms"},stages:["fragment"],rule:"std140",layout:{kind:"struct",size:16,fields:[{name:"pixelRatio",offset:0,layout:{kind:"scalar",type:"f32"}}]}}],entries:[{name:"fullscreen",emitted:"fullscreen",stage:"vertex",inputs:[{name:"i",emitted:"i",type:"u32",builtin:"vertex_index"}],outputs:[{name:"position",emitted:"position",type:"vec4<f32>",builtin:"position"},{name:"uv",emitted:"uv",type:"vec2<f32>",location:0,interpolate:["perspective","center"],emittedGlsl:"uv"}],bindings:[],line:{file:"__typeplot-entry.shade.ts",line:8}},{name:"draw",emitted:"draw",stage:"fragment",inputs:[{name:"uv",emitted:"uv",type:"vec2<f32>",location:0,interpolate:["perspective","center"],emittedGlsl:"uv"}],outputs:[{name:"_ret",emitted:"_ret",type:"vec4<f32>",location:0}],bindings:[{name:"u",writes:!1},{name:"heights",writes:!1},{name:"spatialLabels",writes:!1},{name:"glyphAtlas",writes:!1},{name:"font",writes:!1}],line:{file:"__typeplot-entry.shade.ts",line:12}},{name:"drawReference",emitted:"drawReference",stage:"fragment",inputs:[{name:"uv",emitted:"uv",type:"vec2<f32>",location:0,interpolate:["perspective","center"],emittedGlsl:"uv"}],outputs:[{name:"_ret",emitted:"_ret",type:"vec4<f32>",location:0}],bindings:[{name:"u",writes:!1},{name:"heights",writes:!1},{name:"glyphAtlas",writes:!1},{name:"font",writes:!1}],line:{file:"__typeplot-entry.shade.ts",line:16}},{name:"buildSpatialLabels",emitted:"buildSpatialLabels",stage:"fragment",inputs:[{name:"position",emitted:"position",type:"vec4<f32>",builtin:"position"}],outputs:[{name:"_ret",emitted:"_ret",type:"vec4<u32>",location:0}],bindings:[{name:"u",writes:!1}],line:{file:"__typeplot-entry.shade.ts",line:19}},{name:"drawLayer",emitted:"drawLayer",stage:"fragment",inputs:[{name:"uv",emitted:"uv",type:"vec2<f32>",location:0,interpolate:["perspective","center"],emittedGlsl:"uv"}],outputs:[{name:"color",emitted:"color",type:"vec4<f32>",location:0},{name:"depth",emitted:"depth",type:"vec4<f32>",location:1}],bindings:[{name:"u",writes:!1},{name:"heights",writes:!1},{name:"sceneMaterial",writes:!1},{name:"font",writes:!1}],line:{file:"__typeplot-entry.shade.ts",line:24}},{name:"drawLayerReference",emitted:"drawLayerReference",stage:"fragment",inputs:[{name:"uv",emitted:"uv",type:"vec2<f32>",location:0,interpolate:["perspective","center"],emittedGlsl:"uv"}],outputs:[{name:"color",emitted:"color",type:"vec4<f32>",location:0},{name:"depth",emitted:"depth",type:"vec4<f32>",location:1}],bindings:[{name:"u",writes:!1},{name:"heights",writes:!1},{name:"sceneMaterial",writes:!1},{name:"font",writes:!1}],line:{file:"__typeplot-entry.shade.ts",line:27}},{name:"drawBackdrop",emitted:"drawBackdrop",stage:"fragment",inputs:[{name:"uv",emitted:"uv",type:"vec2<f32>",location:0,interpolate:["perspective","center"],emittedGlsl:"uv"}],outputs:[{name:"_ret",emitted:"_ret",type:"vec4<f32>",location:0}],bindings:[{name:"u",writes:!1},{name:"spatialLabels",writes:!1},{name:"glyphAtlas",writes:!1},{name:"font",writes:!1}],line:{file:"__typeplot-entry.shade.ts",line:30}},{name:"drawBackdropReference",emitted:"drawBackdropReference",stage:"fragment",inputs:[{name:"uv",emitted:"uv",type:"vec2<f32>",location:0,interpolate:["perspective","center"],emittedGlsl:"uv"}],outputs:[{name:"_ret",emitted:"_ret",type:"vec4<f32>",location:0}],bindings:[{name:"u",writes:!1},{name:"glyphAtlas",writes:!1},{name:"font",writes:!1}],line:{file:"__typeplot-entry.shade.ts",line:31}},{name:"drawLabels",emitted:"drawLabels",stage:"fragment",inputs:[{name:"uv",emitted:"uv",type:"vec2<f32>",location:0,interpolate:["perspective","center"],emittedGlsl:"uv"}],outputs:[{name:"_ret",emitted:"_ret",type:"vec4<f32>",location:0}],bindings:[{name:"u",writes:!1},{name:"spatialLabels",writes:!1},{name:"glyphAtlas",writes:!1},{name:"font",writes:!1}],line:{file:"__typeplot-entry.shade.ts",line:32}},{name:"drawLabelsReference",emitted:"drawLabelsReference",stage:"fragment",inputs:[{name:"uv",emitted:"uv",type:"vec2<f32>",location:0,interpolate:["perspective","center"],emittedGlsl:"uv"}],outputs:[{name:"_ret",emitted:"_ret",type:"vec4<f32>",location:0}],bindings:[{name:"u",writes:!1},{name:"glyphAtlas",writes:!1},{name:"font",writes:!1}],line:{file:"__typeplot-entry.shade.ts",line:33}},{name:"queryLayer",emitted:"queryLayer",stage:"fragment",inputs:[{name:"position",emitted:"position",type:"vec4<f32>",builtin:"position"}],outputs:[{name:"_ret",emitted:"_ret",type:"vec4<u32>",location:0}],bindings:[{name:"u",writes:!1},{name:"heights",writes:!1},{name:"query",writes:!1}],line:{file:"__typeplot-entry.shade.ts",line:34}},{name:"queryLayerReference",emitted:"queryLayerReference",stage:"fragment",inputs:[{name:"position",emitted:"position",type:"vec4<f32>",builtin:"position"}],outputs:[{name:"_ret",emitted:"_ret",type:"vec4<u32>",location:0}],bindings:[{name:"u",writes:!1},{name:"heights",writes:!1},{name:"query",writes:!1}],line:{file:"__typeplot-entry.shade.ts",line:37}},{name:"pick",emitted:"pick",stage:"fragment",inputs:[{name:"position",emitted:"position",type:"vec4<f32>",builtin:"position"}],outputs:[{name:"_ret",emitted:"_ret",type:"vec4<u32>",location:0}],bindings:[{name:"u",writes:!1},{name:"heights",writes:!1},{name:"query",writes:!1}],line:{file:"__typeplot-entry.shade.ts",line:42}}],structs:[{name:"FontUniforms",emitted:"FontUniforms",fields:[{name:"pixelRatio",emitted:"pixelRatio",type:"f32"}],uniform:{name:"FontUniforms",emitted:"FontUniforms",size:16,align:16,fields:[{name:"pixelRatio",emitted:"pixelRatio",type:"f32",offset:0,align:4,size:4,shape:{kind:"scalar",type:"f32"}}]},storage:{name:"FontUniforms",emitted:"FontUniforms",size:4,align:4,fields:[{name:"pixelRatio",emitted:"pixelRatio",type:"f32",offset:0,align:4,size:4,shape:{kind:"scalar",type:"f32"}}]}},{name:"NumberFormat",emitted:"NumberFormat",fields:[{name:"value",emitted:"value",type:"f32"},{name:"negative",emitted:"negative",type:"bool"},{name:"scientific",emitted:"scientific",type:"bool"},{name:"decimals",emitted:"decimals",type:"i32"},{name:"digits",emitted:"digits",type:"i32"},{name:"exponent",emitted:"exponent",type:"i32"},{name:"length",emitted:"length",type:"i32"}]},{name:"PlotViewport",emitted:"PlotViewport",fields:[{name:"resolution",emitted:"resolution",type:"vec2<f32>"},{name:"plotCenter",emitted:"plotCenter",type:"vec2<f32>"},{name:"plotSpan",emitted:"plotSpan",type:"vec2<f32>"},{name:"plotRotation",emitted:"plotRotation",type:"vec2<f32>"},{name:"rotationBasis",emitted:"rotationBasis",type:"vec4<f32>"},{name:"plotPan",emitted:"plotPan",type:"vec2<f32>"},{name:"plotBlend",emitted:"plotBlend",type:"f32"},{name:"appearance",emitted:"appearance",type:"vec4<f32>"},{name:"decorations",emitted:"decorations",type:"u32"},{name:"labelStyle",emitted:"labelStyle",type:"vec4<f32>"},{name:"decorationOpacity",emitted:"decorationOpacity",type:"vec3<f32>"}],uniform:{name:"PlotViewport",emitted:"PlotViewport",size:128,align:16,fields:[{name:"resolution",emitted:"resolution",type:"vec2<f32>",offset:0,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"plotCenter",emitted:"plotCenter",type:"vec2<f32>",offset:8,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"plotSpan",emitted:"plotSpan",type:"vec2<f32>",offset:16,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"plotRotation",emitted:"plotRotation",type:"vec2<f32>",offset:24,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"rotationBasis",emitted:"rotationBasis",type:"vec4<f32>",offset:32,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"plotPan",emitted:"plotPan",type:"vec2<f32>",offset:48,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"plotBlend",emitted:"plotBlend",type:"f32",offset:56,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"appearance",emitted:"appearance",type:"vec4<f32>",offset:64,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"decorations",emitted:"decorations",type:"u32",offset:80,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"labelStyle",emitted:"labelStyle",type:"vec4<f32>",offset:96,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"decorationOpacity",emitted:"decorationOpacity",type:"vec3<f32>",offset:112,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}}]},storage:{name:"PlotViewport",emitted:"PlotViewport",size:128,align:16,fields:[{name:"resolution",emitted:"resolution",type:"vec2<f32>",offset:0,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"plotCenter",emitted:"plotCenter",type:"vec2<f32>",offset:8,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"plotSpan",emitted:"plotSpan",type:"vec2<f32>",offset:16,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"plotRotation",emitted:"plotRotation",type:"vec2<f32>",offset:24,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"rotationBasis",emitted:"rotationBasis",type:"vec4<f32>",offset:32,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"plotPan",emitted:"plotPan",type:"vec2<f32>",offset:48,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"plotBlend",emitted:"plotBlend",type:"f32",offset:56,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"appearance",emitted:"appearance",type:"vec4<f32>",offset:64,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"decorations",emitted:"decorations",type:"u32",offset:80,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"labelStyle",emitted:"labelStyle",type:"vec4<f32>",offset:96,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"decorationOpacity",emitted:"decorationOpacity",type:"vec3<f32>",offset:112,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}}]}},{name:"PlotUniforms",emitted:"PlotUniforms",fields:[{name:"resolution",emitted:"resolution",type:"vec2<f32>"},{name:"plotCenter",emitted:"plotCenter",type:"vec2<f32>"},{name:"plotSpan",emitted:"plotSpan",type:"vec2<f32>"},{name:"plotRotation",emitted:"plotRotation",type:"vec2<f32>"},{name:"rotationBasis",emitted:"rotationBasis",type:"vec4<f32>"},{name:"plotPan",emitted:"plotPan",type:"vec2<f32>"},{name:"plotBlend",emitted:"plotBlend",type:"f32"},{name:"appearance",emitted:"appearance",type:"vec4<f32>"},{name:"decorations",emitted:"decorations",type:"u32"},{name:"labelStyle",emitted:"labelStyle",type:"vec4<f32>"},{name:"decorationOpacity",emitted:"decorationOpacity",type:"vec3<f32>"},{name:"model",emitted:"model",type:"mat4x4<f32>"},{name:"inverseModel",emitted:"inverseModel",type:"mat4x4<f32>"},{name:"axesModel",emitted:"axesModel",type:"mat4x4<f32>"},{name:"inverseAxesModel",emitted:"inverseAxesModel",type:"mat4x4<f32>"},{name:"sceneOpacity",emitted:"sceneOpacity",type:"vec2<f32>"},{name:"cameraLens",emitted:"cameraLens",type:"vec2<f32>"},{name:"plotCenterZ",emitted:"plotCenterZ",type:"f32"},{name:"probe",emitted:"probe",type:"f32"},{name:"parameterFocusSeed",emitted:"parameterFocusSeed",type:"f32"},{name:"view3d",emitted:"view3d",type:"u32"},{name:"parameterBounds",emitted:"parameterBounds",type:"vec2<f32>"},{name:"parameterMode",emitted:"parameterMode",type:"u32"},{name:"curveQuality",emitted:"curveQuality",type:"vec2<u32>"},{name:"curvePattern",emitted:"curvePattern",type:"vec4<f32>"},{name:"curveTiles",emitted:"curveTiles",type:"vec4<u32>"},{name:"surfaceBounds",emitted:"surfaceBounds",type:"vec4<f32>"},{name:"surfaceDomainMode",emitted:"surfaceDomainMode",type:"u32"},{name:"surfaceRange",emitted:"surfaceRange",type:"vec2<f32>"},{name:"surfaceHeight",emitted:"surfaceHeight",type:"vec2<f32>"},{name:"surfaceDepth",emitted:"surfaceDepth",type:"vec2<f32>"},{name:"surfaceRender",emitted:"surfaceRender",type:"vec4<f32>"},{name:"surfaceFlags",emitted:"surfaceFlags",type:"u32"}],uniform:{name:"PlotUniforms",emitted:"PlotUniforms",size:560,align:16,fields:[{name:"resolution",emitted:"resolution",type:"vec2<f32>",offset:0,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"plotCenter",emitted:"plotCenter",type:"vec2<f32>",offset:8,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"plotSpan",emitted:"plotSpan",type:"vec2<f32>",offset:16,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"plotRotation",emitted:"plotRotation",type:"vec2<f32>",offset:24,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"rotationBasis",emitted:"rotationBasis",type:"vec4<f32>",offset:32,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"plotPan",emitted:"plotPan",type:"vec2<f32>",offset:48,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"plotBlend",emitted:"plotBlend",type:"f32",offset:56,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"appearance",emitted:"appearance",type:"vec4<f32>",offset:64,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"decorations",emitted:"decorations",type:"u32",offset:80,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"labelStyle",emitted:"labelStyle",type:"vec4<f32>",offset:96,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"decorationOpacity",emitted:"decorationOpacity",type:"vec3<f32>",offset:112,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"model",emitted:"model",type:"mat4x4<f32>",offset:128,align:16,size:64,shape:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"inverseModel",emitted:"inverseModel",type:"mat4x4<f32>",offset:192,align:16,size:64,shape:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"axesModel",emitted:"axesModel",type:"mat4x4<f32>",offset:256,align:16,size:64,shape:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"inverseAxesModel",emitted:"inverseAxesModel",type:"mat4x4<f32>",offset:320,align:16,size:64,shape:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"sceneOpacity",emitted:"sceneOpacity",type:"vec2<f32>",offset:384,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"cameraLens",emitted:"cameraLens",type:"vec2<f32>",offset:392,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"plotCenterZ",emitted:"plotCenterZ",type:"f32",offset:400,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"probe",emitted:"probe",type:"f32",offset:404,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"parameterFocusSeed",emitted:"parameterFocusSeed",type:"f32",offset:408,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"view3d",emitted:"view3d",type:"u32",offset:412,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"parameterBounds",emitted:"parameterBounds",type:"vec2<f32>",offset:416,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"parameterMode",emitted:"parameterMode",type:"u32",offset:424,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"curveQuality",emitted:"curveQuality",type:"vec2<u32>",offset:432,align:8,size:8,shape:{kind:"vector",type:"u32",size:2}},{name:"curvePattern",emitted:"curvePattern",type:"vec4<f32>",offset:448,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"curveTiles",emitted:"curveTiles",type:"vec4<u32>",offset:464,align:16,size:16,shape:{kind:"vector",type:"u32",size:4}},{name:"surfaceBounds",emitted:"surfaceBounds",type:"vec4<f32>",offset:480,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"surfaceDomainMode",emitted:"surfaceDomainMode",type:"u32",offset:496,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"surfaceRange",emitted:"surfaceRange",type:"vec2<f32>",offset:504,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"surfaceHeight",emitted:"surfaceHeight",type:"vec2<f32>",offset:512,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"surfaceDepth",emitted:"surfaceDepth",type:"vec2<f32>",offset:520,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"surfaceRender",emitted:"surfaceRender",type:"vec4<f32>",offset:528,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"surfaceFlags",emitted:"surfaceFlags",type:"u32",offset:544,align:4,size:4,shape:{kind:"scalar",type:"u32"}}]},storage:{name:"PlotUniforms",emitted:"PlotUniforms",size:560,align:16,fields:[{name:"resolution",emitted:"resolution",type:"vec2<f32>",offset:0,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"plotCenter",emitted:"plotCenter",type:"vec2<f32>",offset:8,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"plotSpan",emitted:"plotSpan",type:"vec2<f32>",offset:16,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"plotRotation",emitted:"plotRotation",type:"vec2<f32>",offset:24,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"rotationBasis",emitted:"rotationBasis",type:"vec4<f32>",offset:32,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"plotPan",emitted:"plotPan",type:"vec2<f32>",offset:48,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"plotBlend",emitted:"plotBlend",type:"f32",offset:56,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"appearance",emitted:"appearance",type:"vec4<f32>",offset:64,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"decorations",emitted:"decorations",type:"u32",offset:80,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"labelStyle",emitted:"labelStyle",type:"vec4<f32>",offset:96,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"decorationOpacity",emitted:"decorationOpacity",type:"vec3<f32>",offset:112,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"model",emitted:"model",type:"mat4x4<f32>",offset:128,align:16,size:64,shape:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"inverseModel",emitted:"inverseModel",type:"mat4x4<f32>",offset:192,align:16,size:64,shape:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"axesModel",emitted:"axesModel",type:"mat4x4<f32>",offset:256,align:16,size:64,shape:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"inverseAxesModel",emitted:"inverseAxesModel",type:"mat4x4<f32>",offset:320,align:16,size:64,shape:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"sceneOpacity",emitted:"sceneOpacity",type:"vec2<f32>",offset:384,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"cameraLens",emitted:"cameraLens",type:"vec2<f32>",offset:392,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"plotCenterZ",emitted:"plotCenterZ",type:"f32",offset:400,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"probe",emitted:"probe",type:"f32",offset:404,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"parameterFocusSeed",emitted:"parameterFocusSeed",type:"f32",offset:408,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"view3d",emitted:"view3d",type:"u32",offset:412,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"parameterBounds",emitted:"parameterBounds",type:"vec2<f32>",offset:416,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"parameterMode",emitted:"parameterMode",type:"u32",offset:424,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"curveQuality",emitted:"curveQuality",type:"vec2<u32>",offset:432,align:8,size:8,shape:{kind:"vector",type:"u32",size:2}},{name:"curvePattern",emitted:"curvePattern",type:"vec4<f32>",offset:448,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"curveTiles",emitted:"curveTiles",type:"vec4<u32>",offset:464,align:16,size:16,shape:{kind:"vector",type:"u32",size:4}},{name:"surfaceBounds",emitted:"surfaceBounds",type:"vec4<f32>",offset:480,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"surfaceDomainMode",emitted:"surfaceDomainMode",type:"u32",offset:496,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"surfaceRange",emitted:"surfaceRange",type:"vec2<f32>",offset:504,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"surfaceHeight",emitted:"surfaceHeight",type:"vec2<f32>",offset:512,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"surfaceDepth",emitted:"surfaceDepth",type:"vec2<f32>",offset:520,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"surfaceRender",emitted:"surfaceRender",type:"vec4<f32>",offset:528,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"surfaceFlags",emitted:"surfaceFlags",type:"u32",offset:544,align:4,size:4,shape:{kind:"scalar",type:"u32"}}]}},{name:"PickUniforms",emitted:"PickUniforms",fields:[{name:"pixel",emitted:"pixel",type:"vec2<f32>"},{name:"radius",emitted:"radius",type:"f32"}],uniform:{name:"PickUniforms",emitted:"PickUniforms",size:16,align:16,fields:[{name:"pixel",emitted:"pixel",type:"vec2<f32>",offset:0,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"radius",emitted:"radius",type:"f32",offset:8,align:4,size:4,shape:{kind:"scalar",type:"f32"}}]},storage:{name:"PickUniforms",emitted:"PickUniforms",size:16,align:8,fields:[{name:"pixel",emitted:"pixel",type:"vec2<f32>",offset:0,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"radius",emitted:"radius",type:"f32",offset:8,align:4,size:4,shape:{kind:"scalar",type:"f32"}}]}},{name:"ViewRay",emitted:"ViewRay",fields:[{name:"origin",emitted:"origin",type:"vec3<f32>"},{name:"direction",emitted:"direction",type:"vec3<f32>"}],uniform:{name:"ViewRay",emitted:"ViewRay",size:32,align:16,fields:[{name:"origin",emitted:"origin",type:"vec3<f32>",offset:0,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"direction",emitted:"direction",type:"vec3<f32>",offset:16,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}}]},storage:{name:"ViewRay",emitted:"ViewRay",size:32,align:16,fields:[{name:"origin",emitted:"origin",type:"vec3<f32>",offset:0,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"direction",emitted:"direction",type:"vec3<f32>",offset:16,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}}]}},{name:"SpatialDecor",emitted:"SpatialDecor",fields:[{name:"color",emitted:"color",type:"vec3<f32>"},{name:"labels",emitted:"labels",type:"vec3<f32>"}],uniform:{name:"SpatialDecor",emitted:"SpatialDecor",size:32,align:16,fields:[{name:"color",emitted:"color",type:"vec3<f32>",offset:0,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"labels",emitted:"labels",type:"vec3<f32>",offset:16,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}}]},storage:{name:"SpatialDecor",emitted:"SpatialDecor",size:32,align:16,fields:[{name:"color",emitted:"color",type:"vec3<f32>",offset:0,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"labels",emitted:"labels",type:"vec3<f32>",offset:16,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}}]}},{name:"SurfaceHit",emitted:"SurfaceHit",fields:[{name:"point",emitted:"point",type:"vec3<f32>"},{name:"depth",emitted:"depth",type:"f32"},{name:"valid",emitted:"valid",type:"bool"}]},{name:"SceneLayer",emitted:"SceneLayer",fields:[{name:"color",emitted:"color",type:"vec4<f32>"},{name:"depth",emitted:"depth",type:"vec4<f32>"}]},{name:"SceneMaterial",emitted:"SceneMaterial",fields:[{name:"ink",emitted:"ink",type:"vec4<f32>"},{name:"bias",emitted:"bias",type:"f32"}],uniform:{name:"SceneMaterial",emitted:"SceneMaterial",size:32,align:16,fields:[{name:"ink",emitted:"ink",type:"vec4<f32>",offset:0,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"bias",emitted:"bias",type:"f32",offset:16,align:4,size:4,shape:{kind:"scalar",type:"f32"}}]},storage:{name:"SceneMaterial",emitted:"SceneMaterial",size:32,align:16,fields:[{name:"ink",emitted:"ink",type:"vec4<f32>",offset:0,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"bias",emitted:"bias",type:"f32",offset:16,align:4,size:4,shape:{kind:"scalar",type:"f32"}}]}},{name:"Uniforms",emitted:"Uniforms",fields:[{name:"resolution",emitted:"resolution",type:"vec2<f32>"},{name:"plotCenter",emitted:"plotCenter",type:"vec2<f32>"},{name:"plotSpan",emitted:"plotSpan",type:"vec2<f32>"},{name:"plotRotation",emitted:"plotRotation",type:"vec2<f32>"},{name:"rotationBasis",emitted:"rotationBasis",type:"vec4<f32>"},{name:"plotPan",emitted:"plotPan",type:"vec2<f32>"},{name:"plotBlend",emitted:"plotBlend",type:"f32"},{name:"appearance",emitted:"appearance",type:"vec4<f32>"},{name:"decorations",emitted:"decorations",type:"u32"},{name:"labelStyle",emitted:"labelStyle",type:"vec4<f32>"},{name:"decorationOpacity",emitted:"decorationOpacity",type:"vec3<f32>"},{name:"model",emitted:"model",type:"mat4x4<f32>"},{name:"inverseModel",emitted:"inverseModel",type:"mat4x4<f32>"},{name:"axesModel",emitted:"axesModel",type:"mat4x4<f32>"},{name:"inverseAxesModel",emitted:"inverseAxesModel",type:"mat4x4<f32>"},{name:"sceneOpacity",emitted:"sceneOpacity",type:"vec2<f32>"},{name:"cameraLens",emitted:"cameraLens",type:"vec2<f32>"},{name:"plotCenterZ",emitted:"plotCenterZ",type:"f32"},{name:"probe",emitted:"probe",type:"f32"},{name:"parameterFocusSeed",emitted:"parameterFocusSeed",type:"f32"},{name:"view3d",emitted:"view3d",type:"u32"},{name:"parameterBounds",emitted:"parameterBounds",type:"vec2<f32>"},{name:"parameterMode",emitted:"parameterMode",type:"u32"},{name:"curveQuality",emitted:"curveQuality",type:"vec2<u32>"},{name:"curvePattern",emitted:"curvePattern",type:"vec4<f32>"},{name:"curveTiles",emitted:"curveTiles",type:"vec4<u32>"},{name:"surfaceBounds",emitted:"surfaceBounds",type:"vec4<f32>"},{name:"surfaceDomainMode",emitted:"surfaceDomainMode",type:"u32"},{name:"surfaceRange",emitted:"surfaceRange",type:"vec2<f32>"},{name:"surfaceHeight",emitted:"surfaceHeight",type:"vec2<f32>"},{name:"surfaceDepth",emitted:"surfaceDepth",type:"vec2<f32>"},{name:"surfaceRender",emitted:"surfaceRender",type:"vec4<f32>"},{name:"surfaceFlags",emitted:"surfaceFlags",type:"u32"},{name:"gridXMin",emitted:"gridXMin",type:"f32"},{name:"gridXMax",emitted:"gridXMax",type:"f32"},{name:"gridZMin",emitted:"gridZMin",type:"f32"},{name:"gridZMax",emitted:"gridZMax",type:"f32"},{name:"gridRows",emitted:"gridRows",type:"f32"},{name:"gridColumns",emitted:"gridColumns",type:"f32"},{name:"gridCount",emitted:"gridCount",type:"f32"},{name:"heightScale",emitted:"heightScale",type:"f32"},{name:"heightOffset",emitted:"heightOffset",type:"f32"}],uniform:{name:"Uniforms",emitted:"Uniforms",size:592,align:16,fields:[{name:"resolution",emitted:"resolution",type:"vec2<f32>",offset:0,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"plotCenter",emitted:"plotCenter",type:"vec2<f32>",offset:8,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"plotSpan",emitted:"plotSpan",type:"vec2<f32>",offset:16,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"plotRotation",emitted:"plotRotation",type:"vec2<f32>",offset:24,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"rotationBasis",emitted:"rotationBasis",type:"vec4<f32>",offset:32,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"plotPan",emitted:"plotPan",type:"vec2<f32>",offset:48,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"plotBlend",emitted:"plotBlend",type:"f32",offset:56,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"appearance",emitted:"appearance",type:"vec4<f32>",offset:64,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"decorations",emitted:"decorations",type:"u32",offset:80,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"labelStyle",emitted:"labelStyle",type:"vec4<f32>",offset:96,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"decorationOpacity",emitted:"decorationOpacity",type:"vec3<f32>",offset:112,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"model",emitted:"model",type:"mat4x4<f32>",offset:128,align:16,size:64,shape:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"inverseModel",emitted:"inverseModel",type:"mat4x4<f32>",offset:192,align:16,size:64,shape:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"axesModel",emitted:"axesModel",type:"mat4x4<f32>",offset:256,align:16,size:64,shape:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"inverseAxesModel",emitted:"inverseAxesModel",type:"mat4x4<f32>",offset:320,align:16,size:64,shape:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"sceneOpacity",emitted:"sceneOpacity",type:"vec2<f32>",offset:384,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"cameraLens",emitted:"cameraLens",type:"vec2<f32>",offset:392,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"plotCenterZ",emitted:"plotCenterZ",type:"f32",offset:400,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"probe",emitted:"probe",type:"f32",offset:404,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"parameterFocusSeed",emitted:"parameterFocusSeed",type:"f32",offset:408,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"view3d",emitted:"view3d",type:"u32",offset:412,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"parameterBounds",emitted:"parameterBounds",type:"vec2<f32>",offset:416,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"parameterMode",emitted:"parameterMode",type:"u32",offset:424,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"curveQuality",emitted:"curveQuality",type:"vec2<u32>",offset:432,align:8,size:8,shape:{kind:"vector",type:"u32",size:2}},{name:"curvePattern",emitted:"curvePattern",type:"vec4<f32>",offset:448,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"curveTiles",emitted:"curveTiles",type:"vec4<u32>",offset:464,align:16,size:16,shape:{kind:"vector",type:"u32",size:4}},{name:"surfaceBounds",emitted:"surfaceBounds",type:"vec4<f32>",offset:480,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"surfaceDomainMode",emitted:"surfaceDomainMode",type:"u32",offset:496,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"surfaceRange",emitted:"surfaceRange",type:"vec2<f32>",offset:504,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"surfaceHeight",emitted:"surfaceHeight",type:"vec2<f32>",offset:512,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"surfaceDepth",emitted:"surfaceDepth",type:"vec2<f32>",offset:520,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"surfaceRender",emitted:"surfaceRender",type:"vec4<f32>",offset:528,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"surfaceFlags",emitted:"surfaceFlags",type:"u32",offset:544,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"gridXMin",emitted:"gridXMin",type:"f32",offset:548,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"gridXMax",emitted:"gridXMax",type:"f32",offset:552,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"gridZMin",emitted:"gridZMin",type:"f32",offset:556,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"gridZMax",emitted:"gridZMax",type:"f32",offset:560,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"gridRows",emitted:"gridRows",type:"f32",offset:564,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"gridColumns",emitted:"gridColumns",type:"f32",offset:568,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"gridCount",emitted:"gridCount",type:"f32",offset:572,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"heightScale",emitted:"heightScale",type:"f32",offset:576,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"heightOffset",emitted:"heightOffset",type:"f32",offset:580,align:4,size:4,shape:{kind:"scalar",type:"f32"}}]},storage:{name:"Uniforms",emitted:"Uniforms",size:592,align:16,fields:[{name:"resolution",emitted:"resolution",type:"vec2<f32>",offset:0,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"plotCenter",emitted:"plotCenter",type:"vec2<f32>",offset:8,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"plotSpan",emitted:"plotSpan",type:"vec2<f32>",offset:16,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"plotRotation",emitted:"plotRotation",type:"vec2<f32>",offset:24,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"rotationBasis",emitted:"rotationBasis",type:"vec4<f32>",offset:32,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"plotPan",emitted:"plotPan",type:"vec2<f32>",offset:48,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"plotBlend",emitted:"plotBlend",type:"f32",offset:56,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"appearance",emitted:"appearance",type:"vec4<f32>",offset:64,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"decorations",emitted:"decorations",type:"u32",offset:80,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"labelStyle",emitted:"labelStyle",type:"vec4<f32>",offset:96,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"decorationOpacity",emitted:"decorationOpacity",type:"vec3<f32>",offset:112,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"model",emitted:"model",type:"mat4x4<f32>",offset:128,align:16,size:64,shape:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"inverseModel",emitted:"inverseModel",type:"mat4x4<f32>",offset:192,align:16,size:64,shape:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"axesModel",emitted:"axesModel",type:"mat4x4<f32>",offset:256,align:16,size:64,shape:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"inverseAxesModel",emitted:"inverseAxesModel",type:"mat4x4<f32>",offset:320,align:16,size:64,shape:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"sceneOpacity",emitted:"sceneOpacity",type:"vec2<f32>",offset:384,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"cameraLens",emitted:"cameraLens",type:"vec2<f32>",offset:392,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"plotCenterZ",emitted:"plotCenterZ",type:"f32",offset:400,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"probe",emitted:"probe",type:"f32",offset:404,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"parameterFocusSeed",emitted:"parameterFocusSeed",type:"f32",offset:408,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"view3d",emitted:"view3d",type:"u32",offset:412,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"parameterBounds",emitted:"parameterBounds",type:"vec2<f32>",offset:416,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"parameterMode",emitted:"parameterMode",type:"u32",offset:424,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"curveQuality",emitted:"curveQuality",type:"vec2<u32>",offset:432,align:8,size:8,shape:{kind:"vector",type:"u32",size:2}},{name:"curvePattern",emitted:"curvePattern",type:"vec4<f32>",offset:448,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"curveTiles",emitted:"curveTiles",type:"vec4<u32>",offset:464,align:16,size:16,shape:{kind:"vector",type:"u32",size:4}},{name:"surfaceBounds",emitted:"surfaceBounds",type:"vec4<f32>",offset:480,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"surfaceDomainMode",emitted:"surfaceDomainMode",type:"u32",offset:496,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"surfaceRange",emitted:"surfaceRange",type:"vec2<f32>",offset:504,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"surfaceHeight",emitted:"surfaceHeight",type:"vec2<f32>",offset:512,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"surfaceDepth",emitted:"surfaceDepth",type:"vec2<f32>",offset:520,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"surfaceRender",emitted:"surfaceRender",type:"vec4<f32>",offset:528,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"surfaceFlags",emitted:"surfaceFlags",type:"u32",offset:544,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"gridXMin",emitted:"gridXMin",type:"f32",offset:548,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"gridXMax",emitted:"gridXMax",type:"f32",offset:552,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"gridZMin",emitted:"gridZMin",type:"f32",offset:556,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"gridZMax",emitted:"gridZMax",type:"f32",offset:560,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"gridRows",emitted:"gridRows",type:"f32",offset:564,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"gridColumns",emitted:"gridColumns",type:"f32",offset:568,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"gridCount",emitted:"gridCount",type:"f32",offset:572,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"heightScale",emitted:"heightScale",type:"f32",offset:576,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"heightOffset",emitted:"heightOffset",type:"f32",offset:580,align:4,size:4,shape:{kind:"scalar",type:"f32"}}]}},{name:"VertexOutput",emitted:"VertexOutput",fields:[{name:"position",emitted:"position",type:"vec4<f32>"},{name:"uv",emitted:"uv",type:"vec2<f32>"}]}],overrides:[],features:[],gl:{vertices:{fullscreen:{vertex:`#version 300 es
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
`,blocks:{},samplers:{}}},draws:{draw:{fragment:`#version 300 es
precision highp float;
precision highp int;
precision highp usampler2D;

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

struct PlotViewport {
  vec2 resolution;
  vec2 plotCenter;
  vec2 plotSpan;
  vec2 plotRotation;
  vec4 rotationBasis;
  vec2 plotPan;
  float plotBlend;
  vec4 appearance;
  uint decorations;
  vec4 labelStyle;
  vec3 decorationOpacity;
};

struct PlotUniforms {
  vec2 resolution;
  vec2 plotCenter;
  vec2 plotSpan;
  vec2 plotRotation;
  vec4 rotationBasis;
  vec2 plotPan;
  float plotBlend;
  vec4 appearance;
  uint decorations;
  vec4 labelStyle;
  vec3 decorationOpacity;
  mat4 model;
  mat4 inverseModel;
  mat4 axesModel;
  mat4 inverseAxesModel;
  vec2 sceneOpacity;
  vec2 cameraLens;
  float plotCenterZ;
  float probe;
  float parameterFocusSeed;
  uint view3d;
  vec2 parameterBounds;
  uint parameterMode;
  uvec2 curveQuality;
  vec4 curvePattern;
  uvec4 curveTiles;
  vec4 surfaceBounds;
  uint surfaceDomainMode;
  vec2 surfaceRange;
  vec2 surfaceHeight;
  vec2 surfaceDepth;
  vec4 surfaceRender;
  uint surfaceFlags;
};

struct ViewRay {
  vec3 origin;
  vec3 direction;
};

struct SpatialDecor {
  vec3 color;
  vec3 labels;
};

struct SurfaceHit {
  vec3 point;
  float depth;
  bool valid;
};

struct Uniforms {
  vec2 resolution;
  vec2 plotCenter;
  vec2 plotSpan;
  vec2 plotRotation;
  vec4 rotationBasis;
  vec2 plotPan;
  float plotBlend;
  vec4 appearance;
  uint decorations;
  vec4 labelStyle;
  vec3 decorationOpacity;
  mat4 model;
  mat4 inverseModel;
  mat4 axesModel;
  mat4 inverseAxesModel;
  vec2 sceneOpacity;
  vec2 cameraLens;
  float plotCenterZ;
  float probe;
  float parameterFocusSeed;
  uint view3d;
  vec2 parameterBounds;
  uint parameterMode;
  uvec2 curveQuality;
  vec4 curvePattern;
  uvec4 curveTiles;
  vec4 surfaceBounds;
  uint surfaceDomainMode;
  vec2 surfaceRange;
  vec2 surfaceHeight;
  vec2 surfaceDepth;
  vec4 surfaceRender;
  uint surfaceFlags;
  float gridXMin;
  float gridXMax;
  float gridZMin;
  float gridZMax;
  float gridRows;
  float gridColumns;
  float gridCount;
  float heightScale;
  float heightOffset;
};
ViewRay cachedSpatialBackground_ray;
PlotUniforms _flow181_fused_flow180_arg;
layout(std140) uniform u_block_ {
  Uniforms u;
};

uniform highp sampler2D heights;

uniform usampler2D spatialLabels;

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

uint _udiv(uint a, uint b) {
  return a / max(b, 1u);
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

vec2 _smoothstep_vec2(vec2 lo, vec2 hi, vec2 x) {
  return mix(smoothstep(lo, hi, x), vec2(greaterThan(x, lo)), equal(lo, hi));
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
  int _i1ret = 0;
  bool _cse0 = (code >= 32);
  int _cse1 = (code - 32);
  if ((_cse0 && (code < 256))) {
    _i1ret = _cse1;
  } else {
    if (((code >= 880) && (code < 1024))) {
      _i1ret = ((224 + code) - 880);
    } else {
      if (((code >= 12592) && (code < 12688))) {
        _i1ret = ((368 + code) - 12592);
      } else {
        _i1ret = (((code >= 44032) && (code <= 55203)) ? ((464 + code) - 44032) : (((code >= 8192) && (code < 8960)) ? ((11636 + code) - 8192) : 12404));
      }
    }
  }
  int index = _i1ret;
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
      int _i2ret = 0;
      int _i2_i = index;
      if ((n.negative && (_i2_i == 0))) {
        _i2ret = 45;
      } else {
        _i2_i = (_i2_i - (n.negative ? 1 : 0));
        if (n.scientific) {
          bool _gv0 = (n.decimals > 0);
          int _i2_mantissaLength = (1 + (_gv0 ? (1 + n.decimals) : 0));
          if ((_i2_i < _i2_mantissaLength)) {
            if ((_gv0 && (_i2_i == 1))) {
              _i2ret = 46;
            } else {
              int _i2_digit = (_i2_i - ((_i2_i > 1) ? 1 : 0));
              _i2ret = (48 + _irem(_f2i(floor((n.value / pow(10.0, float((n.decimals - _i2_digit)))))), 10));
            }
          } else {
            int _i2_suffix = (_i2_i - _i2_mantissaLength);
            if ((_i2_suffix == 0)) {
              _i2ret = 101;
            } else {
              if ((_i2_suffix == 1)) {
                _i2ret = ((n.exponent < 0) ? 45 : 43);
              } else {
                _i2ret = ((_i2_suffix == 2) ? (48 + (abs(n.exponent) / 10)) : (48 + _irem(abs(n.exponent), 10)));
              }
            }
          }
        } else {
          if (((n.decimals > 0) && (_i2_i == n.digits))) {
            _i2ret = 46;
          } else {
            int _i2_digit_1 = (_i2_i - ((_i2_i > n.digits) ? 1 : 0));
            _i2ret = (48 + _irem(_f2i(floor((n.value / pow(10.0, float((((n.digits + n.decimals) - _i2_digit_1) - 1)))))), 10));
          }
        }
      }
      coverage = max(coverage, glyphLayers(local, _i2ret, fontSize, halo));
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

float numberPlate(vec2 p, float value, float spacing, float align, float size) {
  float width = numberWidth(value, spacing, size);
  vec2 center = vec2((width * (0.5 - align)), (size * 0.76));
  vec2 half_ = vec2(((width * 0.5) + 3.5), ((size * 0.55) + 2.0));
  vec2 q = ((abs((p - center)) - half_) + vec2(3.0));
  float distance_ = ((length(max(q, vec2(0.0))) + min(max(q.x, q.y), 0.0)) - 3.0);
  float _cse0 = (1.0 / max(font.pixelRatio, 0.0001));
  return (1.0 - _smoothstep_f32(((-_cse0) * 0.5), (_cse0 * 0.5), distance_));
}

float coarseTickOpacity(float value, vec3 levels) {
  float multiple = (value / levels.x);
  return mix((1.0 - levels.z), 1.0, (abs((multiple - floor((multiple + 0.5)))) < 0.001));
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

PlotUniforms axesUniforms_flow181_fused_flow180_arg() {
  return PlotUniforms(_flow181_fused_flow180_arg.resolution, _flow181_fused_flow180_arg.plotCenter, _flow181_fused_flow180_arg.plotSpan, _flow181_fused_flow180_arg.plotRotation, _flow181_fused_flow180_arg.rotationBasis, _flow181_fused_flow180_arg.plotPan, _flow181_fused_flow180_arg.plotBlend, _flow181_fused_flow180_arg.appearance, _flow181_fused_flow180_arg.decorations, _flow181_fused_flow180_arg.labelStyle, _flow181_fused_flow180_arg.decorationOpacity, _flow181_fused_flow180_arg.axesModel, _flow181_fused_flow180_arg.inverseAxesModel, _flow181_fused_flow180_arg.axesModel, _flow181_fused_flow180_arg.inverseAxesModel, _flow181_fused_flow180_arg.sceneOpacity, _flow181_fused_flow180_arg.cameraLens, _flow181_fused_flow180_arg.plotCenterZ, _flow181_fused_flow180_arg.probe, _flow181_fused_flow180_arg.parameterFocusSeed, _flow181_fused_flow180_arg.view3d, _flow181_fused_flow180_arg.parameterBounds, _flow181_fused_flow180_arg.parameterMode, _flow181_fused_flow180_arg.curveQuality, _flow181_fused_flow180_arg.curvePattern, _flow181_fused_flow180_arg.curveTiles, _flow181_fused_flow180_arg.surfaceBounds, _flow181_fused_flow180_arg.surfaceDomainMode, _flow181_fused_flow180_arg.surfaceRange, _flow181_fused_flow180_arg.surfaceHeight, _flow181_fused_flow180_arg.surfaceDepth, _flow181_fused_flow180_arg.surfaceRender, _flow181_fused_flow180_arg.surfaceFlags);
}

bool _flow321_shared(vec2 _flow317_input, vec2 _flow318_input, float _flow319_input, float _flow320_input) {
  return any(greaterThan(abs((_flow317_input - _flow318_input)), vec2((((_flow319_input * 1.5) + 4.0) + (1.0 / max(_flow320_input, 0.0001))))));
}

vec3 axisLabel(vec2 pixel, vec2 at, int code, PlotViewport typeplot_shared_u_2) {
  if (_flow321_shared(pixel, at, typeplot_shared_u_2.appearance.w, font.pixelRatio)) {
    return vec3(0.0);
  }
  vec2 local = vec2((pixel.x - at.x), ((at.y - pixel.y) + (typeplot_shared_u_2.appearance.w * 0.75)));
  return vec3(glyphLayers((local + vec2((typeplot_shared_u_2.appearance.w * 0.42), 0.0)), code, typeplot_shared_u_2.appearance.w, typeplot_shared_u_2.labelStyle.y), (numberPlate(local, 0.0, 1.0, 0.5, typeplot_shared_u_2.appearance.w) * typeplot_shared_u_2.labelStyle.z));
}

float distanceCoverage(float distance_, float width) {
  if ((width <= 0.0)) {
    return 0.0;
  }
  float aa = ((1.0 / max(font.pixelRatio, 0.0001)) * 0.5);
  float _cse0 = (width * 0.5);
  return (1.0 - _smoothstep_f32(max(0.0, (_cse0 - aa)), (_cse0 + aa), distance_));
}

float stroke(vec2 p, vec2 a, vec2 b, float width) {
  float radius = (width * 0.5);
  if ((((width <= 0.0) || any(lessThan(p, (min(a, b) - vec2((radius + 1.0)))))) || any(greaterThan(p, (max(a, b) + vec2((radius + 1.0))))))) {
    return 0.0;
  }
  vec2 ab = (b - a);
  vec2 _cse0 = (p - a);
  float t = clamp((dot(_cse0, ab) / max(dot(ab, ab), 0.0001)), 0.0, 1.0);
  return distanceCoverage(length((_cse0 - (ab * t))), width);
}

vec3 numberAt(vec2 pixel, vec2 anchor, float value, float spacing, float align, float size, float halo, float plate) {
  float _cse0 = (pixel.x - anchor.x);
  float _cse1 = (anchor.y - pixel.y);
  vec2 delta = vec2(_cse0, _cse1);
  if ((((_cse1 < 0.0) || (_cse1 > (size * 1.5))) || (abs(_cse0) > (size * 16.0)))) {
    return vec3(0.0);
  }
  return vec3(tickNumberLayers(delta, value, spacing, align, size, halo), (numberPlate(delta, value, spacing, align, size) * plate));
}

vec3 labelColor(vec3 color, vec3 labels) {
  vec3 plated = mix(color, vec3(0.995), (labels.z * 0.94));
  return mix(mix(plated, vec3(0.965, 0.973, 0.985), labels.y), vec3(0.25, 0.29, 0.35), labels.x);
}

vec3 _spec0_axisLevels(float center, float span, float pixels, PlotViewport typeplot_shared_u_3) {
  float size = typeplot_shared_u_3.appearance.w;
  float rough = (((span * size) * 4.0) / max(pixels, 1.0));
  float _cse0 = (span * 0.5);
  float width = max(numberWidth((center - _cse0), rough, size), numberWidth((center + _cse0), rough, size));
  float gap = max((size * 3.5), (width + (size * 1.3)));
  return tickLevels(((span * gap) / max((pixels * typeplot_shared_u_3.labelStyle.x), 1.0)));
}

vec3 _spec1_axisLevels(float center, float span, float pixels, PlotViewport typeplot_shared_u_3) {
  float size = typeplot_shared_u_3.appearance.w;
  float gap = (size * 2.6);
  return tickLevels(((span * gap) / max((pixels * typeplot_shared_u_3.labelStyle.x), 1.0)));
}

vec4 axes2D(vec2 uv, PlotViewport typeplot_shared_u_4, int vertical) {
  vec2 _licm0 = vec2(1.0, 0.0);
  float _licm1 = typeplot_shared_u_4.appearance.x;
  vec2 _licm2 = vec2(0.0, 1.0);
  float _licm3 = typeplot_shared_u_4.appearance.y;
  float _licm4 = typeplot_shared_u_4.appearance.w;
  float _licm5 = (typeplot_shared_u_4.appearance.w * 1.6);
  float _licm6 = (typeplot_shared_u_4.appearance.w * 2.2);
  float _licm7 = (typeplot_shared_u_4.appearance.w * 0.65);
  float _licm8 = typeplot_shared_u_4.labelStyle.y;
  float _licm9 = typeplot_shared_u_4.labelStyle.z;
  float _licm10 = (typeplot_shared_u_4.appearance.w * 0.75);
  vec2 size = max(typeplot_shared_u_4.resolution, vec2(1.0));
  vec2 span = max(typeplot_shared_u_4.plotSpan, vec2(0.00001));
  vec2 lo = (typeplot_shared_u_4.plotCenter - (span * 0.5));
  vec2 p = (lo + (uv * span));
  vec2 pixel = (uv * size);
  vec2 _cse0 = vec2(14.0);
  vec2 origin = clamp((((-lo) / span) * size), _cse0, (size - _cse0));
  float _gv0 = (size.x - 12.0);
  float axes = max(stroke(pixel, vec2(12.0, origin.y), vec2(_gv0, origin.y), _licm1), stroke(pixel, vec2(origin.x, 12.0), vec2(origin.x, (size.y - 12.0)), _licm1));
  vec3 xLevels = _spec0_axisLevels(typeplot_shared_u_4.plotCenter.x, span.x, size.x, typeplot_shared_u_4);
  vec3 yLevels = _spec1_axisLevels(typeplot_shared_u_4.plotCenter.y, span.y, size.y, typeplot_shared_u_4);
  vec3 labels = vec3(0.0);
  float backgroundGrid = 0.0;
  bool _cse1 = ((typeplot_shared_u_4.decorations & 2u) != 0u);
  float _cse2 = (_licm4 * 2.0);
  float _cse3 = (_licm4 * 6.0);
  for (int level = 0; (level < 2); level = (level + 1)) {
    bool _gv1 = (level == 0);
    vec2 tickStep = mix(vec2(xLevels.y, yLevels.y), vec2(xLevels.x, yLevels.x), bvec2(_gv1));
    vec2 nearest = (floor(((p / tickStep) + 0.5)) * tickStep);
    vec2 _sel0;
    if (_gv1) {
      _sel0 = vec2(tickOpacity(nearest.x, xLevels), tickOpacity(nearest.y, yLevels));
    } else {
      _sel0 = vec2(coarseTickOpacity(nearest.x, xLevels), coarseTickOpacity(nearest.y, yLevels));
    }
    vec2 weights = _sel0;
    vec2 grid = ((abs((p - nearest)) / span) * size);
    vec2 at = (((nearest - lo) / span) * size);
    axes = max(axes, max((tickMark(pixel, vec2(at.x, origin.y), _licm0, 4.0, _licm1) * weights.x), (tickMark(pixel, vec2(origin.x, at.y), _licm2, 4.0, _licm1) * weights.y)));
    backgroundGrid = max(backgroundGrid, max((distanceCoverage(grid.x, _licm3) * weights.x), (distanceCoverage(grid.y, _licm3) * weights.y)));
    float width = numberWidth(nearest.x, xLevels.x, _licm4);
    float xFit = _smoothstep_f32((width + 6.0), (width + 14.0), ((tickStep.x / span.x) * size.x));
    float yFit = _smoothstep_f32(_licm5, _licm6, ((tickStep.y / span.y) * size.y));
    if (((_cse1 && (at.x > ((width * 0.5) + 6.0))) && (at.x < ((size.x - (width * 0.5)) - 6.0)))) {
      labels = max(labels, ((numberAt(pixel, vec2(at.x, mix((origin.y - _licm7), (origin.y + _cse2), (origin.y < _cse2))), nearest.x, xLevels.x, 0.5, _licm4, _licm8, _licm9) * weights.x) * xFit));
    }
    if ((((_cse1 && (at.y > 25.0)) && (at.y < (size.y - 25.0))) && (abs(nearest.y) > (yLevels.x * 0.001)))) {
      bool _lc0 = (origin.x < _cse3);
      labels = max(labels, ((numberAt(pixel, vec2(mix((origin.x - 8.0), (origin.x + 8.0), _lc0), (at.y + _licm10)), nearest.y, yLevels.x, mix(1.0, 0.0, _lc0), _licm4, _licm8, _licm9) * weights.y) * yFit));
    }
  }
  labels *= typeplot_shared_u_4.decorationOpacity.y;
  bool _cse4 = ((typeplot_shared_u_4.decorations & 4u) != 0u);
  if (_cse4) {
    labels = max(labels, (axisLabel(pixel, vec2(_gv0, clamp((origin.y + 30.0), 40.0, (size.y - 40.0))), 120, typeplot_shared_u_4) * typeplot_shared_u_4.decorationOpacity.z));
  }
  if (_cse4) {
    labels = max(labels, (axisLabel(pixel, vec2(clamp((origin.x + 14.0), 28.0, (size.x - 28.0)), (size.y - 40.0)), vertical, typeplot_shared_u_4) * typeplot_shared_u_4.decorationOpacity.z));
  }
  return vec4(max(axes, mix(0.0, ((backgroundGrid * 0.2) * typeplot_shared_u_4.decorationOpacity.x), ((typeplot_shared_u_4.decorations & 1u) != 0u))), labels);
}

vec3 basisVector(vec3 p, PlotUniforms typeplot_shared_u_5) {
  vec2 span = max(typeplot_shared_u_5.plotSpan, vec2(0.00001));
  vec3 q = (p / vec3(span, max(span.x, span.y)));
  vec4 basis = typeplot_shared_u_5.rotationBasis;
  float horizontal = ((q.x * basis.y) + (q.z * basis.x));
  float depth = (((-q.x) * basis.x) + (q.z * basis.y));
  return vec3(horizontal, ((q.y * basis.w) - (depth * basis.z)), ((q.y * basis.z) + (depth * basis.w)));
}

vec3 basisVector_flow181_fused_flow180_arg(vec3 p) {
  vec2 span = max(_flow181_fused_flow180_arg.plotSpan, vec2(0.00001));
  vec3 q = (p / vec3(span, max(span.x, span.y)));
  vec4 basis = _flow181_fused_flow180_arg.rotationBasis;
  float horizontal = ((q.x * basis.y) + (q.z * basis.x));
  float depth = (((-q.x) * basis.x) + (q.z * basis.y));
  return vec3(horizontal, ((q.y * basis.w) - (depth * basis.z)), ((q.y * basis.z) + (depth * basis.w)));
}

vec3 cameraPoint(vec3 p, PlotUniforms typeplot_shared_u_6) {
  return basisVector(((typeplot_shared_u_6.model * vec4(p, 1.0)).xyz - vec3(typeplot_shared_u_6.plotCenter, typeplot_shared_u_6.plotCenterZ)), typeplot_shared_u_6);
}

vec3 cameraPoint_flow181_fused_flow180_arg(vec3 p) {
  return basisVector_flow181_fused_flow180_arg(((_flow181_fused_flow180_arg.model * vec4(p, 1.0)).xyz - vec3(_flow181_fused_flow180_arg.plotCenter, _flow181_fused_flow180_arg.plotCenterZ)));
}

vec3 cameraVector(vec3 p, PlotUniforms typeplot_shared_u_7) {
  return basisVector((typeplot_shared_u_7.model * vec4(p, 0.0)).xyz, typeplot_shared_u_7);
}

vec3 cameraVector_flow181_fused_flow180_arg(vec3 p) {
  return basisVector_flow181_fused_flow180_arg((_flow181_fused_flow180_arg.model * vec4(p, 0.0)).xyz);
}

vec3 inverseCamera(vec3 p, PlotUniforms typeplot_shared_u_9) {
  vec4 basis = typeplot_shared_u_9.rotationBasis;
  float y = ((p.y * basis.w) + (p.z * basis.z));
  float depth = (((-p.y) * basis.z) + (p.z * basis.w));
  vec3 q = vec3(((p.x * basis.y) - (depth * basis.x)), y, ((p.x * basis.x) + (depth * basis.y)));
  return (typeplot_shared_u_9.inverseModel * vec4((q * vec3(typeplot_shared_u_9.plotSpan, max(typeplot_shared_u_9.plotSpan.x, typeplot_shared_u_9.plotSpan.y))), 0.0)).xyz;
}

vec3 inverseCamera_flow181_fused_flow180_arg(vec3 p) {
  vec4 basis = _flow181_fused_flow180_arg.rotationBasis;
  float y = ((p.y * basis.w) + (p.z * basis.z));
  float depth = (((-p.y) * basis.z) + (p.z * basis.w));
  vec3 q = vec3(((p.x * basis.y) - (depth * basis.x)), y, ((p.x * basis.x) + (depth * basis.y)));
  return (_flow181_fused_flow180_arg.inverseModel * vec4((q * vec3(_flow181_fused_flow180_arg.plotSpan, max(_flow181_fused_flow180_arg.plotSpan.x, _flow181_fused_flow180_arg.plotSpan.y))), 0.0)).xyz;
}

vec3 _spec2_homogeneous(vec3 p, PlotUniforms typeplot_shared_u_10) {
  vec2 size = max(typeplot_shared_u_10.resolution, vec2(1.0));
  vec3 _sel9 = cameraPoint(p, typeplot_shared_u_10);
  float w = mix(typeplot_shared_u_10.cameraLens.y, (typeplot_shared_u_10.cameraLens.y - _sel9.z), (typeplot_shared_u_10.view3d == 2u));
  float focal = (1.0 / typeplot_shared_u_10.cameraLens.x);
  return vec3((((vec2((_sel9.x / (size.x / size.y)), _sel9.y) * focal) + ((vec2(0.5) + typeplot_shared_u_10.plotPan) * w)) * size), w);
}

vec2 project(vec3 p, PlotUniforms typeplot_shared_u_11) {
  vec3 h = _spec2_homogeneous(p, typeplot_shared_u_11);
  return (h.xy / max(h.z, 0.101));
}

vec3 _spec2_homogeneous_flow181_fused_flow180_arg(vec3 p) {
  vec2 size = max(_flow181_fused_flow180_arg.resolution, vec2(1.0));
  vec3 _sel9 = cameraPoint_flow181_fused_flow180_arg(p);
  float w = mix(_flow181_fused_flow180_arg.cameraLens.y, (_flow181_fused_flow180_arg.cameraLens.y - _sel9.z), (_flow181_fused_flow180_arg.view3d == 2u));
  float focal = (1.0 / _flow181_fused_flow180_arg.cameraLens.x);
  return vec3((((vec2((_sel9.x / (size.x / size.y)), _sel9.y) * focal) + ((vec2(0.5) + _flow181_fused_flow180_arg.plotPan) * w)) * size), w);
}

vec2 project_flow181_fused_flow180_arg(vec3 p) {
  vec3 h = _spec2_homogeneous_flow181_fused_flow180_arg(p);
  return (h.xy / max(h.z, 0.101));
}

ViewRay viewRay(vec2 uv, PlotUniforms typeplot_shared_u_14) {
  vec2 screen = ((uv - vec2(0.5)) - typeplot_shared_u_14.plotPan);
  vec2 size = max(typeplot_shared_u_14.resolution, vec2(1.0));
  vec2 cameraXY = (vec2((screen.x * (size.x / size.y)), screen.y) * typeplot_shared_u_14.cameraLens.x);
  bool _cse0 = (typeplot_shared_u_14.view3d == 2u);
  vec3 origin = mix(vec3((cameraXY * typeplot_shared_u_14.cameraLens.y), typeplot_shared_u_14.cameraLens.y), vec3(0.0, 0.0, typeplot_shared_u_14.cameraLens.y), bvec3(_cse0));
  vec3 direction = mix(vec3(0.0, 0.0, -1.0), vec3(cameraXY, -1.0), bvec3(_cse0));
  return ViewRay((inverseCamera(origin, typeplot_shared_u_14) + (typeplot_shared_u_14.inverseModel * vec4(typeplot_shared_u_14.plotCenter, typeplot_shared_u_14.plotCenterZ, 1.0)).xyz), inverseCamera(direction, typeplot_shared_u_14));
}

ViewRay viewRay_flow181_fused_flow180_arg(vec2 uv) {
  vec2 screen = ((uv - vec2(0.5)) - _flow181_fused_flow180_arg.plotPan);
  vec2 size = max(_flow181_fused_flow180_arg.resolution, vec2(1.0));
  vec2 cameraXY = (vec2((screen.x * (size.x / size.y)), screen.y) * _flow181_fused_flow180_arg.cameraLens.x);
  bool _cse0 = (_flow181_fused_flow180_arg.view3d == 2u);
  vec3 origin = mix(vec3((cameraXY * _flow181_fused_flow180_arg.cameraLens.y), _flow181_fused_flow180_arg.cameraLens.y), vec3(0.0, 0.0, _flow181_fused_flow180_arg.cameraLens.y), bvec3(_cse0));
  vec3 direction = mix(vec3(0.0, 0.0, -1.0), vec3(cameraXY, -1.0), bvec3(_cse0));
  return ViewRay((inverseCamera_flow181_fused_flow180_arg(origin) + (_flow181_fused_flow180_arg.inverseModel * vec4(_flow181_fused_flow180_arg.plotCenter, _flow181_fused_flow180_arg.plotCenterZ, 1.0)).xyz), inverseCamera_flow181_fused_flow180_arg(direction));
}

vec3 _spec3_homogeneous(vec3 p, PlotUniforms typeplot_shared_u_10) {
  vec2 size = max(typeplot_shared_u_10.resolution, vec2(1.0));
  vec3 _sel10 = cameraVector(p, typeplot_shared_u_10);
  float w = mix(0.0, (-_sel10.z), (typeplot_shared_u_10.view3d == 2u));
  float focal = (1.0 / typeplot_shared_u_10.cameraLens.x);
  return vec3((((vec2((_sel10.x / (size.x / size.y)), _sel10.y) * focal) + ((vec2(0.5) + typeplot_shared_u_10.plotPan) * w)) * size), w);
}

float axisField_cachedSpatialBackground_ray(vec2 pixel, vec3 axis, PlotUniforms typeplot_shared_u_15) {
  vec3 _cse0 = vec3(0.0);
  vec3 origin = _spec2_homogeneous(_cse0, typeplot_shared_u_15);
  vec3 direction = _spec3_homogeneous(axis, typeplot_shared_u_15);
  vec3 coefficients = cross(origin, direction);
  float magnitude = length(coefficients.xy);
  float distance_ = length((pixel - project(_cse0, typeplot_shared_u_15)));
  distance_ = mix(distance_, (abs(dot(coefficients, vec3(pixel, 1.0))) / magnitude), (magnitude > 1e-12));
  vec3 transverse = (vec3(1.0) - axis);
  vec3 a = (cachedSpatialBackground_ray.origin * transverse);
  vec3 b = (cachedSpatialBackground_ray.direction * transverse);
  float depth = ((-dot(a, b)) / max(dot(b, b), 1e-20));
  float _sel1;
  if (((typeplot_shared_u_15.view3d != 2u) || (depth >= 0.101))) {
    _sel1 = distanceCoverage(distance_, typeplot_shared_u_15.appearance.x);
  } else {
    _sel1 = 0.0;
  }
  return _sel1;
}

vec2 _flow324_shared(float _flow322_input, float _flow323_input) {
  return max(vec2(length(vec2(dFdx(_flow322_input), dFdy(_flow322_input))), length(vec2(dFdx(_flow323_input), dFdy(_flow323_input)))), vec2(1e-20));
}

float groundField_cachedSpatialBackground_ray(PlotUniforms typeplot_shared_u_16, vec3 xLevels, vec3 zLevels) {
  vec2 _licm0 = vec2(xLevels.x, zLevels.x);
  vec2 _licm1 = vec2(xLevels.y, zLevels.y);
  float _licm2 = clamp(typeplot_shared_u_16.labelStyle.x, 0.5, 2.0);
  float _licm3 = typeplot_shared_u_16.appearance.y;
  float _cse0 = abs(cachedSpatialBackground_ray.direction.y);
  float denominator = mix(cachedSpatialBackground_ray.direction.y, mix(1e-8, -1e-8, (cachedSpatialBackground_ray.direction.y < 0.0)), (_cse0 < 1e-8));
  float depth = ((-cachedSpatialBackground_ray.origin.y) / denominator);
  vec2 ground = (cachedSpatialBackground_ray.origin + (cachedSpatialBackground_ray.direction * depth)).xz;
  vec2 gradient = _flow324_shared(ground.x, ground.y);
  float field = 0.0;
  float _cse1 = (1.0 / max(font.pixelRatio, 0.0001));
  vec2 _licm4 = vec2((12.0 / _licm2));
  vec2 _licm5 = vec2((28.0 / _licm2));
  for (int level = 0; (level < 2); level = (level + 1)) {
    bool _gv0 = (level == 0);
    vec2 spacing = mix(_licm1, _licm0, bvec2(_gv0));
    vec2 _gv1 = ((ground / spacing) + 0.5);
    vec2 distance_ = (((abs((fract(_gv1) - 0.5)) * spacing) / gradient) * _cse1);
    vec2 separation = ((spacing / gradient) * _cse1);
    vec2 fade = _smoothstep_vec2(_licm4, _licm5, separation);
    vec2 nearest = (floor(_gv1) * spacing);
    vec2 _sel2;
    if (_gv0) {
      _sel2 = vec2(tickOpacity(nearest.x, xLevels), tickOpacity(nearest.y, zLevels));
    } else {
      _sel2 = vec2(coarseTickOpacity(nearest.x, xLevels), coarseTickOpacity(nearest.y, zLevels));
    }
    vec2 weights = _sel2;
    field = max(field, max(((distanceCoverage(distance_.x, _licm3) * fade.x) * weights.x), ((distanceCoverage(distance_.y, _licm3) * fade.y) * weights.y)));
  }
  return mix(0.0, (field * typeplot_shared_u_16.decorationOpacity.x), ((((typeplot_shared_u_16.view3d != 2u) || (depth >= 0.101)) && (_cse0 >= 1e-8)) && ((typeplot_shared_u_16.decorations & 1u) != 0u)));
}

PlotViewport PlotUniforms_as_PlotViewport_flow181_fused_flow180_arg() {
  return PlotViewport(_flow181_fused_flow180_arg.resolution, _flow181_fused_flow180_arg.plotCenter, _flow181_fused_flow180_arg.plotSpan, _flow181_fused_flow180_arg.plotRotation, _flow181_fused_flow180_arg.rotationBasis, _flow181_fused_flow180_arg.plotPan, _flow181_fused_flow180_arg.plotBlend, _flow181_fused_flow180_arg.appearance, _flow181_fused_flow180_arg.decorations, _flow181_fused_flow180_arg.labelStyle, _flow181_fused_flow180_arg.decorationOpacity);
}

vec2 _flow328_shared(vec2 _flow325_input, vec2 _flow326_input, float _flow327_input) {
  return ((_flow325_input + (_flow326_input * ((_flow327_input * 0.95) + 6.0))) + vec2(0.0, (_flow327_input * 0.65)));
}

bool _flow333_shared(vec2 _flow329_input, vec2 _flow330_input, float _flow331_input, float _flow332_input) {
  return all(lessThanEqual(abs((_flow329_input - _flow330_input)), vec2((((_flow331_input * 0.5) + 4.0) + (1.0 / max(_flow332_input, 0.0001))))));
}

vec4 cachedSpatialTicks(vec2 pixel, vec3 axis, int index, PlotUniforms typeplot_shared_u_22) {
  int _licm0 = (index * 12);
  bool _licm1 = ((typeplot_shared_u_22.decorations & 2u) != 0u);
  bool _licm2 = (typeplot_shared_u_22.appearance.x > 0.0);
  float _licm3 = typeplot_shared_u_22.appearance.x;
  float _licm4 = font.pixelRatio;
  float _licm5 = typeplot_shared_u_22.labelStyle.y;
  float _licm6 = typeplot_shared_u_22.labelStyle.z;
  float _licm7 = typeplot_shared_u_22.decorationOpacity.y;
  vec2 size = max(typeplot_shared_u_22.resolution, vec2(1.0));
  float fontSize = typeplot_shared_u_22.appearance.w;
  vec3 _cse0 = vec3(0.0);
  vec3 axisLine = cross(_spec2_homogeneous(_cse0, typeplot_shared_u_22), _spec3_homogeneous(axis, typeplot_shared_u_22));
  float magnitude = length(axisLine.xy);
  float _cse1 = (1.0 / max(_licm4, 0.0001));
  if (((magnitude <= 1e-12) || ((abs(dot(axisLine, vec3(pixel, 1.0))) / magnitude) > (((fontSize * 6.0) + 12.0) + _cse1)))) {
    return vec4(0.0);
  }
  vec2 normal = (axisLine.xy / magnitude);
  float _gv0 = (-normal.x);
  vec2 tangent = vec2(normal.y, _gv0);
  float low = (min(0.0, (normal.y * size.x)) + min(0.0, (_gv0 * size.y)));
  float coordinate = ((dot(pixel, tangent) - low) / max(dot(abs(tangent), size), 1e-20));
  int column = clamp(_f2i(floor((coordinate * float(typeplot_shared_u_22.curveTiles.w)))), 0, (int(typeplot_shared_u_22.curveTiles.w) - 1));
  vec3 labels = _cse0;
  float ticks = 0.0;
  for (int candidate = 0; (candidate < 6); candidate = (candidate + 1)) {
    int row = (_licm0 + (candidate * 2));
    vec4 location = uintBitsToFloat(texelFetch(spatialLabels, ivec2(column, row), int(0u)));
    vec2 at = location.xy;
    vec2 outward = location.zw;
    vec2 anchor = _flow328_shared(at, outward, fontSize);
    vec2 delta = (pixel - anchor);
    bool nearLabel = (((_licm1 && (abs(delta.x) <= (fontSize * 9.0))) && (delta.y >= ((((-fontSize) * 1.5) - 3.0) - _cse1))) && (delta.y <= (3.0 + _cse1)));
    bool nearTick = (_licm2 && _flow333_shared(pixel, at, _licm3, _licm4));
    if (((nearLabel == false) && (nearTick == false))) {
      continue;
    }
    vec4 style = uintBitsToFloat(texelFetch(spatialLabels, ivec2(column, (row + 1)), int(0u)));
    if ((nearTick && (style.z > 0.0))) {
      ticks = max(ticks, (tickMark(pixel, at, tangent, 3.0, _licm3) * style.z));
    }
    if ((nearLabel && (style.w > 0.0))) {
      labels = max(labels, ((numberAt(pixel, anchor, style.x, style.y, 0.5, fontSize, _licm5, _licm6) * style.w) * _licm7));
    }
  }
  return vec4(ticks, labels);
}

vec3 _flow10_fused(vec2 _flow0_input, vec2 _flow1_input, int _flow2_input, PlotUniforms _flow3_input) {
  vec4 _flow18_part = _flow3_input.appearance;
  vec4 _flow20_part = _flow3_input.labelStyle;
  if (_flow321_shared(_flow0_input, _flow1_input, _flow18_part.w, font.pixelRatio)) {
    return vec3(0.0);
  }
  vec2 _flow5_local = vec2((_flow0_input.x - _flow1_input.x), ((_flow1_input.y - _flow0_input.y) + (_flow18_part.w * 0.75)));
  return vec3(glyphLayers((_flow5_local + vec2((_flow18_part.w * 0.42), 0.0)), _flow2_input, _flow18_part.w, _flow20_part.y), (numberPlate(_flow5_local, 0.0, 1.0, 0.5, _flow18_part.w) * _flow20_part.z));
}

SpatialDecor cachedSpatialBackground(vec2 uv, PlotUniforms typeplot_shared_u_23) {
  float _licm0 = typeplot_shared_u_23.decorationOpacity.z;
  vec2 size = max(typeplot_shared_u_23.resolution, vec2(1.0));
  vec2 pixel = (uv * size);
  cachedSpatialBackground_ray = viewRay(uv, typeplot_shared_u_23);
  vec3 xLevels = uintBitsToFloat(texelFetch(spatialLabels, ivec2(0, 37), int(0u))).xyz;
  vec3 zLevels = uintBitsToFloat(texelFetch(spatialLabels, ivec2(2, 37), int(0u))).xyz;
  float grid = groundField_cachedSpatialBackground_ray(typeplot_shared_u_23, xLevels, zLevels);
  vec3 _cse0 = vec3(1.0, 0.0, 0.0);
  vec4 xTicks = cachedSpatialTicks(pixel, _cse0, 0, typeplot_shared_u_23);
  vec3 _cse1 = vec3(0.0, 1.0, 0.0);
  vec4 yTicks = cachedSpatialTicks(pixel, _cse1, 1, typeplot_shared_u_23);
  vec3 _cse2 = vec3(0.0, 0.0, 1.0);
  vec4 zTicks = cachedSpatialTicks(pixel, _cse2, 2, typeplot_shared_u_23);
  vec3 labels = max(max(xTicks.yzw, yTicks.yzw), zTicks.yzw);
  vec3 _cse3 = vec3(0.965, 0.973, 0.985);
  vec3 color = mix(_cse3, vec3(0.8, 0.82, 0.85), (grid * 0.65));
  color = mix(color, vec3(0.67, 0.28, 0.25), axisField_cachedSpatialBackground_ray(pixel, _cse0, typeplot_shared_u_23));
  color = mix(color, vec3(0.23, 0.47, 0.3), axisField_cachedSpatialBackground_ray(pixel, _cse1, typeplot_shared_u_23));
  color = mix(color, vec3(0.4, 0.35, 0.62), axisField_cachedSpatialBackground_ray(pixel, _cse2, typeplot_shared_u_23));
  color = mix(color, vec3(0.25, 0.29, 0.35), max(max(xTicks.x, yTicks.x), zTicks.x));
  if (((typeplot_shared_u_23.decorations & 4u) != 0u)) {
    for (int index = 0; (index < 3); index = (index + 1)) {
      vec4 name = uintBitsToFloat(texelFetch(spatialLabels, ivec2(index, 36), int(0u)));
      if ((name.w > 0.0)) {
        labels = max(labels, (_flow10_fused(pixel, name.xy, _f2i(name.z), typeplot_shared_u_23) * _licm0));
      }
    }
  }
  return SpatialDecor(mix(_cse3, color, typeplot_shared_u_23.sceneOpacity.x), (labels * typeplot_shared_u_23.sceneOpacity.x));
}

bool surfaceInside_flow181_fused_flow180_arg(vec2 p) {
  return ((((((_flow181_fused_flow180_arg.surfaceDomainMode & 1u) == 0u) || (p.x >= _flow181_fused_flow180_arg.surfaceBounds.x)) && (((_flow181_fused_flow180_arg.surfaceDomainMode & 2u) == 0u) || (p.x <= _flow181_fused_flow180_arg.surfaceBounds.z))) && (((_flow181_fused_flow180_arg.surfaceDomainMode & 4u) == 0u) || (p.y >= _flow181_fused_flow180_arg.surfaceBounds.y))) && (((_flow181_fused_flow180_arg.surfaceDomainMode & 8u) == 0u) || (p.y <= _flow181_fused_flow180_arg.surfaceBounds.w)));
}

vec3 surfaceColorBar_flow181_fused_flow180_arg(vec3 color, vec2 uv) {
  float _licm0 = _flow181_fused_flow180_arg.surfaceRange.x;
  float _licm1 = _flow181_fused_flow180_arg.surfaceRange.y;
  float _licm2 = (_flow181_fused_flow180_arg.appearance.w * 0.7);
  float _licm3 = ((_flow181_fused_flow180_arg.surfaceRange.y - _flow181_fused_flow180_arg.surfaceRange.x) * 0.5);
  float _licm4 = _flow181_fused_flow180_arg.appearance.w;
  float _licm5 = _flow181_fused_flow180_arg.labelStyle.y;
  if (((_flow181_fused_flow180_arg.surfaceFlags & 8u) == 0u)) {
    return color;
  }
  vec2 size = max(_flow181_fused_flow180_arg.resolution, vec2(1.0));
  vec2 pixel = (uv * size);
  float height = min(160.0, (size.y * 0.36));
  float _gv0 = (size.x - 25.0);
  float _gv1 = ((size.y - 70.0) - height);
  vec2 lower = vec2(_gv0, _gv1);
  vec2 upper = (lower + vec2(10.0, height));
  vec2 q = max((lower - pixel), (pixel - upper));
  float distance_ = max(q.x, q.y);
  float coverage = distanceCoverage(max(0.0, distance_), 1.2);
  float t = clamp(((pixel.y - _gv1) / height), 0.0, 1.0);
  vec3 result = mix(color, colorMap(t, _f2u(_flow181_fused_flow180_arg.surfaceRender.x)), coverage);
  float border = max(stroke(pixel, lower, vec2(_gv0, upper.y), 0.7), stroke(pixel, upper, vec2(upper.x, _gv1), 0.7));
  result = mix(result, vec3(0.3), border);
  vec3 labels = vec3(0.0);
  float _licm6 = (_gv0 - 5.0);
  for (int index = 0; (index < 3); index = (index + 1)) {
    float fraction = (float(index) * 0.5);
    float value = mix(_licm0, _licm1, fraction);
    vec2 at = vec2(_licm6, (mix(_gv1, upper.y, fraction) + _licm2));
    labels = max(labels, numberAt(pixel, at, value, _licm3, 1.0, _licm4, _licm5, 0.0));
  }
  return labelColor(result, labels);
}

float heightField(float x, float z) {
  float _i0a2 = u.gridXMin;
  float _i0a3 = u.gridXMax;
  float _i0a4 = u.gridZMin;
  float _i0a5 = u.gridZMax;
  float _i0a6 = u.gridRows;
  float _i0a7 = u.gridColumns;
  float _i0a8 = u.gridCount;
  float _i0a9 = u.heightScale;
  float _i0a10 = u.heightOffset;
  float _i0ret = 0.0;
  if ((((((((_i0a7 >= 2.0) && (_i0a7 <= 4194304.0)) && (_i0a6 >= 2.0)) && (_i0a6 <= 4194304.0)) && (_i0a8 >= 4.0)) && (_i0a8 <= 4194304.0)) == false)) {
    _i0ret = 100000000000000000000.0;
  } else {
    uint _i0_columns = _f2u(_i0a7);
    uint _i0_rows = _f2u(_i0a6);
    if (((((((_i0_columns < 2u) || (_i0_rows < 2u)) || (_i0_columns > 4194304u)) || (_i0_rows > 4194304u)) || (_i0_columns > _udiv(_f2u(_i0a8), _i0_rows))) || (((_i0a3 > _i0a2) && (_i0a5 > _i0a4)) == false))) {
      _i0ret = 100000000000000000000.0;
    } else {
      vec2 _i0_fraction = vec2(((x - _i0a2) / (_i0a3 - _i0a2)), ((z - _i0a4) / (_i0a5 - _i0a4)));
      if ((any(lessThan(_i0_fraction, vec2(0.0))) || any(greaterThan(_i0_fraction, vec2(1.0))))) {
        _i0ret = 100000000000000000000.0;
      } else {
        uint _gv0 = (_i0_columns - 1u);
        uint _gv1 = (_i0_rows - 1u);
        vec2 _i0_coordinate = (_i0_fraction * vec2(float(_gv0), float(_gv1)));
        uvec2 _i0_low = _f2u(floor(_i0_coordinate));
        uvec2 _i0_high = min((_i0_low + uvec2(1u)), uvec2(_gv0, _gv1));
        vec2 _i0_t = fract(_i0_coordinate);
        uint _gv2 = (_i0_low.y * _i0_columns);
        float _i0_a = _sfetch(heights, int((_gv2 + _i0_low.x)));
        float _i0_b = _sfetch(heights, int((_gv2 + _i0_high.x)));
        uint _gv3 = (_i0_high.y * _i0_columns);
        float _i0_c = _sfetch(heights, int((_gv3 + _i0_low.x)));
        float _i0_d = _sfetch(heights, int((_gv3 + _i0_high.x)));
        if ((((((abs(_i0_a) < 1000000000000000000.0) && (abs(_i0_b) < 1000000000000000000.0)) && (abs(_i0_c) < 1000000000000000000.0)) && (abs(_i0_d) < 1000000000000000000.0)) == false)) {
          _i0ret = 100000000000000000000.0;
        } else {
          _i0ret = ((mix(mix(_i0_a, _i0_b, _i0_t.x), mix(_i0_c, _i0_d, _i0_t.x), _i0_t.y) * _i0a9) + _i0a10);
        }
      }
    }
  }
  return _i0ret;
}

SurfaceHit surfaceHit_heightField_flow181_fused_flow180_arg(vec2 uv) {
  float _licm0 = _flow181_fused_flow180_arg.surfaceBounds.x;
  float _licm1 = _flow181_fused_flow180_arg.surfaceBounds.y;
  float _licm2 = _flow181_fused_flow180_arg.surfaceBounds.z;
  float _licm3 = _flow181_fused_flow180_arg.surfaceBounds.w;
  uint _licm4 = _flow181_fused_flow180_arg.surfaceDomainMode;
  ViewRay ray = viewRay_flow181_fused_flow180_arg(uv);
  float near = _flow181_fused_flow180_arg.surfaceDepth.x;
  float far = _flow181_fused_flow180_arg.surfaceDepth.y;
  SurfaceHit _cse0 = SurfaceHit(vec3(0.0), 0.0, false);
  for (int axis = 0; (axis < 2); axis = (axis + 1)) {
    bool _gv0 = (axis == 0);
    float origin = mix(ray.origin.z, ray.origin.x, _gv0);
    float direction = mix(ray.direction.z, ray.direction.x, _gv0);
    float lower = mix(_licm1, _licm0, _gv0);
    float upper = mix(_licm3, _licm2, _gv0);
    uint lowerFlag = (_gv0 ? 1u : 4u);
    uint upperFlag = (lowerFlag * 2u);
    if ((abs(direction) < 1e-20)) {
      if (((((_licm4 & lowerFlag) != 0u) && (origin < lower)) || (((_licm4 & upperFlag) != 0u) && (origin > upper)))) {
        return _cse0;
      }
    } else {
      if (((_licm4 & lowerFlag) != 0u)) {
        float at = ((lower - origin) / direction);
        bool _ifc0 = (direction > 0.0);
        near = mix(near, max(near, at), _ifc0);
        far = mix(min(far, at), far, _ifc0);
      }
      if (((_licm4 & upperFlag) != 0u)) {
        float at_1 = ((upper - origin) / direction);
        bool _ifc1 = (direction > 0.0);
        far = mix(far, min(far, at_1), _ifc1);
        near = mix(max(near, at_1), near, _ifc1);
      }
    }
  }
  if ((far < near)) {
    return _cse0;
  }
  float fullSpan = max((far - near), 0.000001);
  if (((_flow181_fused_flow180_arg.surfaceFlags & 96u) != 0u)) {
    float lower_1 = (_flow181_fused_flow180_arg.surfaceHeight.x - max(1e-7, (abs(_flow181_fused_flow180_arg.surfaceHeight.x) * 0.000001)));
    float upper_1 = (_flow181_fused_flow180_arg.surfaceHeight.y + max(1e-7, (abs(_flow181_fused_flow180_arg.surfaceHeight.y) * 0.000001)));
    bool _cse1 = ((_flow181_fused_flow180_arg.surfaceFlags & 32u) != 0u);
    bool _cse2 = ((_flow181_fused_flow180_arg.surfaceFlags & 64u) != 0u);
    if ((abs(ray.direction.y) < 1e-20)) {
      if (((_cse1 && (ray.origin.y < lower_1)) || (_cse2 && (ray.origin.y > upper_1)))) {
        return _cse0;
      }
    } else {
      if (_cse1) {
        float at_2 = ((lower_1 - ray.origin.y) / ray.direction.y);
        bool _ifc2 = (ray.direction.y > 0.0);
        near = mix(near, max(near, at_2), _ifc2);
        far = mix(min(far, at_2), far, _ifc2);
      }
      if (_cse2) {
        float at_3 = ((upper_1 - ray.origin.y) / ray.direction.y);
        bool _ifc3 = (ray.direction.y > 0.0);
        far = mix(far, min(far, at_3), _ifc3);
        near = mix(max(near, at_3), near, _ifc3);
      }
    }
  }
  if ((far < near)) {
    return _cse0;
  }
  float previous = near;
  vec3 first = (ray.origin + (ray.direction * near));
  float before = (first.y - heightField(first.x, first.z));
  float _cse3 = max(_flow181_fused_flow180_arg.resolution.x, _flow181_fused_flow180_arg.resolution.y);
  float automatic = clamp(ceil((_cse3 * 0.125)), 32.0, 256.0);
  uint count = max(1u, _f2u(ceil(((float(max(_f2u(automatic), _flow181_fused_flow180_arg.curveQuality.x)) * (far - near)) / fullSpan))));
  float tolerance = max(0.000001, ((min(_flow181_fused_flow180_arg.plotSpan.x, _flow181_fused_flow180_arg.plotSpan.y) / _cse3) * 0.01));
  vec2 _cse4 = (uv * max(_flow181_fused_flow180_arg.resolution, vec2(1.0)));
  for (uint i = 1u; (i <= count); i = (i + 1u)) {
    float at_4 = mix(near, far, (float(i) / float(count)));
    vec3 p = (ray.origin + (ray.direction * at_4));
    float value = (p.y - heightField(p.x, p.z));
    float bracketEnd = at_4;
    float bracketValue = value;
    if ((((abs(value) < 1000000000000000000.0) && (abs(before) < 1000000000000000000.0)) && ((value >= 0.0) == (before >= 0.0)))) {
      float middle = ((previous + at_4) * 0.5);
      vec3 point = (ray.origin + (ray.direction * middle));
      float midValue = (point.y - heightField(point.x, point.z));
      if ((abs(midValue) < 1000000000000000000.0)) {
        bool _gv1 = (before >= 0.0);
        if ((((midValue >= 0.0) != _gv1) || (midValue == 0.0))) {
          bracketEnd = middle;
          bracketValue = midValue;
        } else {
          float curvature = ((before + value) - (2.0 * midValue));
          float fraction = (0.5 + (((before - value) / max(abs((4.0 * curvature)), 1e-20)) * mix(1.0, -1.0, (curvature < 0.0))));
          if (((((curvature * before) > 0.0) && (fraction > 0.0)) && (fraction < 1.0))) {
            float candidate = mix(previous, at_4, fraction);
            vec3 q = (ray.origin + (ray.direction * candidate));
            float typeplot_shared_sample = (q.y - heightField(q.x, q.z));
            bool _ifc4 = ((abs(typeplot_shared_sample) < 1000000000000000000.0) && (((typeplot_shared_sample >= 0.0) != _gv1) || (typeplot_shared_sample == 0.0)));
            bracketEnd = mix(bracketEnd, candidate, _ifc4);
            bracketValue = mix(bracketValue, typeplot_shared_sample, _ifc4);
          }
        }
      }
    }
    if ((((abs(bracketValue) < 1000000000000000000.0) && (abs(before) < 1000000000000000000.0)) && ((((bracketValue >= 0.0) != (before >= 0.0)) || (bracketValue == 0.0)) || (before == 0.0)))) {
      float low = previous;
      float high = bracketEnd;
      float residual = before;
      float rightResidual = bracketValue;
      for (uint iteration = 0u; (iteration < 40u); iteration = (iteration + 1u)) {
        float fraction_1 = mix(clamp((residual / (residual - rightResidual)), 0.25, 0.75), 0.5, ((iteration % 3u) == 2u));
        float middle_1 = mix(low, high, fraction_1);
        vec3 point_1 = (ray.origin + (ray.direction * middle_1));
        float typeplot_shared_sample_2 = (point_1.y - heightField(point_1.x, point_1.z));
        float _gv2 = abs(typeplot_shared_sample_2);
        if (((_gv2 < 1000000000000000000.0) == false)) {
          break;
        }
        if (((_gv2 <= tolerance) && (length((project_flow181_fused_flow180_arg(vec3(point_1.x, (point_1.y - typeplot_shared_sample_2), point_1.z)) - _cse4)) <= 0.02))) {
          low = middle_1;
          high = middle_1;
          break;
        }
        bool _ifc5 = ((typeplot_shared_sample_2 >= 0.0) == (residual >= 0.0));
        low = mix(low, middle_1, _ifc5);
        residual = mix(residual, typeplot_shared_sample_2, _ifc5);
        high = mix(middle_1, high, _ifc5);
        rightResidual = mix(typeplot_shared_sample_2, rightResidual, _ifc5);
      }
      float depth = ((low + high) * 0.5);
      vec3 point_2 = (ray.origin + (ray.direction * depth));
      float typeplot_shared_sample_3 = heightField(point_2.x, point_2.z);
      if (((((abs(typeplot_shared_sample_3) < 1000000000000000000.0) && (abs((point_2.y - typeplot_shared_sample_3)) <= tolerance)) && (length((project_flow181_fused_flow180_arg(vec3(point_2.x, typeplot_shared_sample_3, point_2.z)) - _cse4)) <= 0.04)) && surfaceInside_flow181_fused_flow180_arg(point_2.xz))) {
        return SurfaceHit(vec3(point_2.x, typeplot_shared_sample_3, point_2.z), depth, true);
      }
    }
    before = value;
    previous = at_4;
  }
  return _cse0;
}

vec3 _flow111_fused_flow181_fused_flow180_arg(float _flow98_input, float _flow99_input, float _flow100_input) {
  vec4 _flow119_part = _flow181_fused_flow180_arg.appearance;
  vec4 _flow121_part = _flow181_fused_flow180_arg.labelStyle;
  float _flow103_local = _flow119_part.w;
  float _flow104_local = (((_flow99_input * _flow103_local) * 4.0) / max(_flow100_input, 1.0));
  float _cse0 = (_flow99_input * 0.5);
  float _flow105_local = max(numberWidth((_flow98_input - _cse0), _flow104_local, _flow103_local), numberWidth((_flow98_input + _cse0), _flow104_local, _flow103_local));
  float _flow106_local = max((_flow103_local * 3.5), (_flow105_local + (_flow103_local * 1.3)));
  return tickLevels(((_flow99_input * _flow106_local) / max((_flow100_input * _flow121_part.x), 1.0)));
}

vec3 _flow147_fused_flow181_fused_flow180_arg(float _flow134_input, float _flow135_input, float _flow136_input) {
  vec4 _flow155_part = _flow181_fused_flow180_arg.appearance;
  vec4 _flow157_part = _flow181_fused_flow180_arg.labelStyle;
  float _flow139_local = _flow155_part.w;
  float _flow142_local = (_flow139_local * 2.6);
  return tickLevels(((_flow135_input * _flow142_local) / max((_flow136_input * _flow157_part.x), 1.0)));
}

vec4 surfaceMaterial_heightField_flow181_fused_flow180_arg(SurfaceHit hit) {
  vec2 footprint = _flow324_shared(hit.point.x, hit.point.z);
  float valueRate = max(length(vec2(dFdx(hit.point.y), dFdy(hit.point.y))), 1e-20);
  bool _guard0 = hit.valid;
  vec2 spacing = vec2(0.0);
  if (_guard0) {
    spacing = vec2(_flow111_fused_flow181_fused_flow180_arg(_flow181_fused_flow180_arg.plotCenter.x, _flow181_fused_flow180_arg.plotSpan.x, _flow181_fused_flow180_arg.resolution.x).x, _flow147_fused_flow181_fused_flow180_arg(0.0, max(_flow181_fused_flow180_arg.plotSpan.x, _flow181_fused_flow180_arg.plotSpan.y), _flow181_fused_flow180_arg.resolution.y).x);
  }
  vec2 _cse0 = vec2(0.5);
  float _cse1 = (1.0 / max(font.pixelRatio, 0.0001));
  vec2 wireDistance = vec2(0.0);
  if (_guard0) {
    wireDistance = (((abs((fract(((hit.point.xz / spacing) + _cse0)) - _cse0)) * spacing) / footprint) * _cse1);
  }
  vec2 separation = vec2(0.0);
  if (_guard0) {
    separation = ((spacing / footprint) * _cse1);
  }
  float wire = 0.0;
  if (_guard0) {
    wire = max((distanceCoverage(wireDistance.x, _flow181_fused_flow180_arg.appearance.z) * smoothstep(2.0, 6.0, separation.x)), (distanceCoverage(wireDistance.y, _flow181_fused_flow180_arg.appearance.z) * smoothstep(2.0, 6.0, separation.y)));
  }
  float contourDistance = (((abs((fract(((hit.point.y / _flow181_fused_flow180_arg.surfaceRender.z) + 0.5)) - 0.5)) * _flow181_fused_flow180_arg.surfaceRender.z) / valueRate) * _cse1);
  float contours = 0.0;
  if (_guard0) {
    contours = (distanceCoverage(contourDistance, _flow181_fused_flow180_arg.appearance.z) * smoothstep(2.0, 6.0, ((_flow181_fused_flow180_arg.surfaceRender.z / valueRate) * _cse1)));
  }
  vec4 result = vec4(0.0);
  if (hit.valid) {
    float t = ((hit.point.y - _flow181_fused_flow180_arg.surfaceRange.x) / (_flow181_fused_flow180_arg.surfaceRange.y - _flow181_fused_flow180_arg.surfaceRange.x));
    vec3 ink = colorMap(t, _f2u(_flow181_fused_flow180_arg.surfaceRender.x));
    if (((_flow181_fused_flow180_arg.view3d != 0u) && ((_flow181_fused_flow180_arg.surfaceFlags & 1u) != 0u))) {
      float h = max(0.00001, (max(footprint.x, footprint.y) * 0.25));
      float left = heightField((hit.point.x - h), hit.point.z);
      float right = heightField((hit.point.x + h), hit.point.z);
      float before = heightField(hit.point.x, (hit.point.z - h));
      float after = heightField(hit.point.x, (hit.point.z + h));
      float _sel4 = 0.0;
      bool _gv0 = (abs(left) < 1000000000000000000.0);
      if ((_gv0 && (abs(right) < 1000000000000000000.0))) {
        _sel4 = ((right - left) / (2.0 * h));
      } else {
        _sel4 = mix(mix(0.0, ((hit.point.y - left) / h), _gv0), ((right - hit.point.y) / h), (abs(right) < 1000000000000000000.0));
      }
      float dx = _sel4;
      float _sel5 = 0.0;
      bool _gv1 = (abs(before) < 1000000000000000000.0);
      if ((_gv1 && (abs(after) < 1000000000000000000.0))) {
        _sel5 = ((after - before) / (2.0 * h));
      } else {
        _sel5 = mix(mix(0.0, ((hit.point.y - before) / h), _gv1), ((after - hit.point.y) / h), (abs(after) < 1000000000000000000.0));
      }
      float dz = _sel5;
      vec3 tx = cameraVector_flow181_fused_flow180_arg(vec3(1.0, dx, 0.0));
      vec3 tz = cameraVector_flow181_fused_flow180_arg(vec3(0.0, dz, 1.0));
      vec3 crossNormal = cross((tz / max(max(max(abs(tz.x), abs(tz.y)), abs(tz.z)), 1e-20)), (tx / max(max(max(abs(tx.x), abs(tx.y)), abs(tx.z)), 1e-20)));
      float normalLength = length(crossNormal);
      vec3 normal = mix(vec3(0.0, 0.0, 1.0), (crossNormal / normalLength), bvec3((normalLength > 1e-12)));
      normal = mix(normal, (-normal), bvec3((normal.z < 0.0)));
      float diffuse = max(0.0, dot(normal, normalize(vec3(-0.4, 0.7, 1.0))));
      float specular = (pow(max(0.0, dot(normal, normalize(vec3(-0.2, 0.35, 1.0)))), 32.0) * 0.16);
      ink = ((ink * (0.4 + (diffuse * 0.6))) + vec3(specular));
    }
    float lines = max(mix(0.0, wire, ((_flow181_fused_flow180_arg.surfaceFlags & 2u) != 0u)), mix(0.0, contours, ((_flow181_fused_flow180_arg.surfaceFlags & 4u) != 0u)));
    bool filled = ((_flow181_fused_flow180_arg.surfaceFlags & 16u) != 0u);
    ink = mix(ink, mix(ink, vec3(0.12, 0.16, 0.22), (lines * 0.65)), bvec3(filled));
    result = vec4(ink, (_flow181_fused_flow180_arg.surfaceRender.y * mix(lines, 1.0, filled)));
  }
  return result;
}

vec4 _flow181_fused(vec2 _flow170_input) {
  _flow181_fused_flow180_arg = PlotUniforms(u.resolution, u.plotCenter, u.plotSpan, u.plotRotation, u.rotationBasis, u.plotPan, u.plotBlend, u.appearance, u.decorations, u.labelStyle, u.decorationOpacity, u.model, u.inverseModel, u.axesModel, u.inverseAxesModel, u.sceneOpacity, u.cameraLens, u.plotCenterZ, u.probe, u.parameterFocusSeed, u.view3d, u.parameterBounds, u.parameterMode, u.curveQuality, u.curvePattern, u.curveTiles, u.surfaceBounds, u.surfaceDomainMode, u.surfaceRange, u.surfaceHeight, u.surfaceDepth, u.surfaceRender, u.surfaceFlags);
  vec2 _flow171_local = (u.plotCenter + ((_flow170_input - vec2(0.5)) * u.plotSpan));
  vec3 _flow182_part = vec3(_flow171_local.x, heightField(_flow171_local.x, _flow171_local.y), _flow171_local.y);
  float _flow183_part = 0.0;
  bool _flow184_part = false;
  bool _gv0 = (u.view3d != 0u);
  if (_gv0) {
    SurfaceHit _flow187_whole = surfaceHit_heightField_flow181_fused_flow180_arg(_flow170_input);
    vec3 _flow188_copy = _flow187_whole.point;
    float _flow189_copy = _flow187_whole.depth;
    bool _flow190_copy = _flow187_whole.valid;
    _flow182_part = _flow188_copy;
    _flow183_part = _flow189_copy;
    _flow184_part = _flow190_copy;
  } else {
    _flow184_part = ((abs(_flow182_part.y) < 1000000000000000000.0) && surfaceInside_flow181_fused_flow180_arg(_flow171_local));
  }
  vec4 _flow173_local = surfaceMaterial_heightField_flow181_fused_flow180_arg(SurfaceHit(_flow182_part, _flow183_part, _flow184_part));
  vec3 _flow174_local = vec3(0.965, 0.973, 0.985);
  vec3 _flow175_local = vec3(0.0);
  vec4 _flow176_local = vec4(0.0);
  if (_gv0) {
    SpatialDecor _sel11 = cachedSpatialBackground(_flow170_input, axesUniforms_flow181_fused_flow180_arg());
    vec3 _flow185_part = _sel11.color;
    vec3 _flow186_part = _sel11.labels;
    _flow174_local = _flow185_part;
    _flow175_local = _flow186_part;
  } else {
    _flow176_local = (axes2D(_flow170_input, PlotUniforms_as_PlotViewport_flow181_fused_flow180_arg(), 122) * u.sceneOpacity.x);
  }
  _flow174_local = mix(_flow174_local, _flow173_local.xyz, (_flow173_local.w * u.sceneOpacity.y));
  bool _ifc0 = (u.view3d == 0u);
  _flow174_local = mix(_flow174_local, mix(_flow174_local, vec3(0.39, 0.43, 0.49), _flow176_local.x), bvec3(_ifc0));
  _flow175_local = mix(_flow175_local, _flow176_local.yzw, bvec3(_ifc0));
  vec3 _flow178_local = labelColor(_flow174_local, _flow175_local);
  return vec4(mix(_flow178_local, surfaceColorBar_flow181_fused_flow180_arg(_flow178_local, _flow170_input), u.sceneOpacity.y), 1.0);
}
in vec2 uv;
layout(location = 0) out vec4 _ret;

void main() {
  _ret = _flow181_fused(uv);
}
`,blocks:{u:"u_block_",font:"font_block_"},samplers:{spatialLabels:null,glyphAtlas:null},data:["heights"]},drawReference:{fragment:`#version 300 es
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

struct PlotViewport {
  vec2 resolution;
  vec2 plotCenter;
  vec2 plotSpan;
  vec2 plotRotation;
  vec4 rotationBasis;
  vec2 plotPan;
  float plotBlend;
  vec4 appearance;
  uint decorations;
  vec4 labelStyle;
  vec3 decorationOpacity;
};

struct PlotUniforms {
  vec2 resolution;
  vec2 plotCenter;
  vec2 plotSpan;
  vec2 plotRotation;
  vec4 rotationBasis;
  vec2 plotPan;
  float plotBlend;
  vec4 appearance;
  uint decorations;
  vec4 labelStyle;
  vec3 decorationOpacity;
  mat4 model;
  mat4 inverseModel;
  mat4 axesModel;
  mat4 inverseAxesModel;
  vec2 sceneOpacity;
  vec2 cameraLens;
  float plotCenterZ;
  float probe;
  float parameterFocusSeed;
  uint view3d;
  vec2 parameterBounds;
  uint parameterMode;
  uvec2 curveQuality;
  vec4 curvePattern;
  uvec4 curveTiles;
  vec4 surfaceBounds;
  uint surfaceDomainMode;
  vec2 surfaceRange;
  vec2 surfaceHeight;
  vec2 surfaceDepth;
  vec4 surfaceRender;
  uint surfaceFlags;
};

struct ViewRay {
  vec3 origin;
  vec3 direction;
};

struct SpatialDecor {
  vec3 color;
  vec3 labels;
};

struct SurfaceHit {
  vec3 point;
  float depth;
  bool valid;
};

struct Uniforms {
  vec2 resolution;
  vec2 plotCenter;
  vec2 plotSpan;
  vec2 plotRotation;
  vec4 rotationBasis;
  vec2 plotPan;
  float plotBlend;
  vec4 appearance;
  uint decorations;
  vec4 labelStyle;
  vec3 decorationOpacity;
  mat4 model;
  mat4 inverseModel;
  mat4 axesModel;
  mat4 inverseAxesModel;
  vec2 sceneOpacity;
  vec2 cameraLens;
  float plotCenterZ;
  float probe;
  float parameterFocusSeed;
  uint view3d;
  vec2 parameterBounds;
  uint parameterMode;
  uvec2 curveQuality;
  vec4 curvePattern;
  uvec4 curveTiles;
  vec4 surfaceBounds;
  uint surfaceDomainMode;
  vec2 surfaceRange;
  vec2 surfaceHeight;
  vec2 surfaceDepth;
  vec4 surfaceRender;
  uint surfaceFlags;
  float gridXMin;
  float gridXMax;
  float gridZMin;
  float gridZMax;
  float gridRows;
  float gridColumns;
  float gridCount;
  float heightScale;
  float heightOffset;
};
ViewRay spatialBackground_ray;
PlotUniforms _flow213_fused_flow212_arg;
layout(std140) uniform u_block_ {
  Uniforms u;
};

uniform highp sampler2D heights;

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

uint _udiv(uint a, uint b) {
  return a / max(b, 1u);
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

vec2 _smoothstep_vec2(vec2 lo, vec2 hi, vec2 x) {
  return mix(smoothstep(lo, hi, x), vec2(greaterThan(x, lo)), equal(lo, hi));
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
  int _i1ret = 0;
  bool _cse0 = (code >= 32);
  int _cse1 = (code - 32);
  if ((_cse0 && (code < 256))) {
    _i1ret = _cse1;
  } else {
    if (((code >= 880) && (code < 1024))) {
      _i1ret = ((224 + code) - 880);
    } else {
      if (((code >= 12592) && (code < 12688))) {
        _i1ret = ((368 + code) - 12592);
      } else {
        _i1ret = (((code >= 44032) && (code <= 55203)) ? ((464 + code) - 44032) : (((code >= 8192) && (code < 8960)) ? ((11636 + code) - 8192) : 12404));
      }
    }
  }
  int index = _i1ret;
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
      int _i2ret = 0;
      int _i2_i = index;
      if ((n.negative && (_i2_i == 0))) {
        _i2ret = 45;
      } else {
        _i2_i = (_i2_i - (n.negative ? 1 : 0));
        if (n.scientific) {
          bool _gv0 = (n.decimals > 0);
          int _i2_mantissaLength = (1 + (_gv0 ? (1 + n.decimals) : 0));
          if ((_i2_i < _i2_mantissaLength)) {
            if ((_gv0 && (_i2_i == 1))) {
              _i2ret = 46;
            } else {
              int _i2_digit = (_i2_i - ((_i2_i > 1) ? 1 : 0));
              _i2ret = (48 + _irem(_f2i(floor((n.value / pow(10.0, float((n.decimals - _i2_digit)))))), 10));
            }
          } else {
            int _i2_suffix = (_i2_i - _i2_mantissaLength);
            if ((_i2_suffix == 0)) {
              _i2ret = 101;
            } else {
              if ((_i2_suffix == 1)) {
                _i2ret = ((n.exponent < 0) ? 45 : 43);
              } else {
                _i2ret = ((_i2_suffix == 2) ? (48 + (abs(n.exponent) / 10)) : (48 + _irem(abs(n.exponent), 10)));
              }
            }
          }
        } else {
          if (((n.decimals > 0) && (_i2_i == n.digits))) {
            _i2ret = 46;
          } else {
            int _i2_digit_1 = (_i2_i - ((_i2_i > n.digits) ? 1 : 0));
            _i2ret = (48 + _irem(_f2i(floor((n.value / pow(10.0, float((((n.digits + n.decimals) - _i2_digit_1) - 1)))))), 10));
          }
        }
      }
      coverage = max(coverage, glyphLayers(local, _i2ret, fontSize, halo));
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

float numberPlate(vec2 p, float value, float spacing, float align, float size) {
  float width = numberWidth(value, spacing, size);
  vec2 center = vec2((width * (0.5 - align)), (size * 0.76));
  vec2 half_ = vec2(((width * 0.5) + 3.5), ((size * 0.55) + 2.0));
  vec2 q = ((abs((p - center)) - half_) + vec2(3.0));
  float distance_ = ((length(max(q, vec2(0.0))) + min(max(q.x, q.y), 0.0)) - 3.0);
  float _cse0 = (1.0 / max(font.pixelRatio, 0.0001));
  return (1.0 - _smoothstep_f32(((-_cse0) * 0.5), (_cse0 * 0.5), distance_));
}

float coarseTickOpacity(float value, vec3 levels) {
  float multiple = (value / levels.x);
  return mix((1.0 - levels.z), 1.0, (abs((multiple - floor((multiple + 0.5)))) < 0.001));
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

PlotUniforms axesUniforms_flow213_fused_flow212_arg() {
  return PlotUniforms(_flow213_fused_flow212_arg.resolution, _flow213_fused_flow212_arg.plotCenter, _flow213_fused_flow212_arg.plotSpan, _flow213_fused_flow212_arg.plotRotation, _flow213_fused_flow212_arg.rotationBasis, _flow213_fused_flow212_arg.plotPan, _flow213_fused_flow212_arg.plotBlend, _flow213_fused_flow212_arg.appearance, _flow213_fused_flow212_arg.decorations, _flow213_fused_flow212_arg.labelStyle, _flow213_fused_flow212_arg.decorationOpacity, _flow213_fused_flow212_arg.axesModel, _flow213_fused_flow212_arg.inverseAxesModel, _flow213_fused_flow212_arg.axesModel, _flow213_fused_flow212_arg.inverseAxesModel, _flow213_fused_flow212_arg.sceneOpacity, _flow213_fused_flow212_arg.cameraLens, _flow213_fused_flow212_arg.plotCenterZ, _flow213_fused_flow212_arg.probe, _flow213_fused_flow212_arg.parameterFocusSeed, _flow213_fused_flow212_arg.view3d, _flow213_fused_flow212_arg.parameterBounds, _flow213_fused_flow212_arg.parameterMode, _flow213_fused_flow212_arg.curveQuality, _flow213_fused_flow212_arg.curvePattern, _flow213_fused_flow212_arg.curveTiles, _flow213_fused_flow212_arg.surfaceBounds, _flow213_fused_flow212_arg.surfaceDomainMode, _flow213_fused_flow212_arg.surfaceRange, _flow213_fused_flow212_arg.surfaceHeight, _flow213_fused_flow212_arg.surfaceDepth, _flow213_fused_flow212_arg.surfaceRender, _flow213_fused_flow212_arg.surfaceFlags);
}

bool _flow321_shared(vec2 _flow317_input, vec2 _flow318_input, float _flow319_input, float _flow320_input) {
  return any(greaterThan(abs((_flow317_input - _flow318_input)), vec2((((_flow319_input * 1.5) + 4.0) + (1.0 / max(_flow320_input, 0.0001))))));
}

vec3 axisLabel(vec2 pixel, vec2 at, int code, PlotViewport typeplot_shared_u_2) {
  if (_flow321_shared(pixel, at, typeplot_shared_u_2.appearance.w, font.pixelRatio)) {
    return vec3(0.0);
  }
  vec2 local = vec2((pixel.x - at.x), ((at.y - pixel.y) + (typeplot_shared_u_2.appearance.w * 0.75)));
  return vec3(glyphLayers((local + vec2((typeplot_shared_u_2.appearance.w * 0.42), 0.0)), code, typeplot_shared_u_2.appearance.w, typeplot_shared_u_2.labelStyle.y), (numberPlate(local, 0.0, 1.0, 0.5, typeplot_shared_u_2.appearance.w) * typeplot_shared_u_2.labelStyle.z));
}

float distanceCoverage(float distance_, float width) {
  if ((width <= 0.0)) {
    return 0.0;
  }
  float aa = ((1.0 / max(font.pixelRatio, 0.0001)) * 0.5);
  float _cse0 = (width * 0.5);
  return (1.0 - _smoothstep_f32(max(0.0, (_cse0 - aa)), (_cse0 + aa), distance_));
}

float stroke(vec2 p, vec2 a, vec2 b, float width) {
  float radius = (width * 0.5);
  if ((((width <= 0.0) || any(lessThan(p, (min(a, b) - vec2((radius + 1.0)))))) || any(greaterThan(p, (max(a, b) + vec2((radius + 1.0))))))) {
    return 0.0;
  }
  vec2 ab = (b - a);
  vec2 _cse0 = (p - a);
  float t = clamp((dot(_cse0, ab) / max(dot(ab, ab), 0.0001)), 0.0, 1.0);
  return distanceCoverage(length((_cse0 - (ab * t))), width);
}

vec3 numberAt(vec2 pixel, vec2 anchor, float value, float spacing, float align, float size, float halo, float plate) {
  float _cse0 = (pixel.x - anchor.x);
  float _cse1 = (anchor.y - pixel.y);
  vec2 delta = vec2(_cse0, _cse1);
  if ((((_cse1 < 0.0) || (_cse1 > (size * 1.5))) || (abs(_cse0) > (size * 16.0)))) {
    return vec3(0.0);
  }
  return vec3(tickNumberLayers(delta, value, spacing, align, size, halo), (numberPlate(delta, value, spacing, align, size) * plate));
}

vec3 labelColor(vec3 color, vec3 labels) {
  vec3 plated = mix(color, vec3(0.995), (labels.z * 0.94));
  return mix(mix(plated, vec3(0.965, 0.973, 0.985), labels.y), vec3(0.25, 0.29, 0.35), labels.x);
}

vec3 _spec0_axisLevels(float center, float span, float pixels, PlotViewport typeplot_shared_u_3) {
  float size = typeplot_shared_u_3.appearance.w;
  float rough = (((span * size) * 4.0) / max(pixels, 1.0));
  float _cse0 = (span * 0.5);
  float width = max(numberWidth((center - _cse0), rough, size), numberWidth((center + _cse0), rough, size));
  float gap = max((size * 3.5), (width + (size * 1.3)));
  return tickLevels(((span * gap) / max((pixels * typeplot_shared_u_3.labelStyle.x), 1.0)));
}

vec3 _spec1_axisLevels(float center, float span, float pixels, PlotViewport typeplot_shared_u_3) {
  float size = typeplot_shared_u_3.appearance.w;
  float gap = (size * 2.6);
  return tickLevels(((span * gap) / max((pixels * typeplot_shared_u_3.labelStyle.x), 1.0)));
}

vec4 axes2D(vec2 uv, PlotViewport typeplot_shared_u_4, int vertical) {
  vec2 _licm0 = vec2(1.0, 0.0);
  float _licm1 = typeplot_shared_u_4.appearance.x;
  vec2 _licm2 = vec2(0.0, 1.0);
  float _licm3 = typeplot_shared_u_4.appearance.y;
  float _licm4 = typeplot_shared_u_4.appearance.w;
  float _licm5 = (typeplot_shared_u_4.appearance.w * 1.6);
  float _licm6 = (typeplot_shared_u_4.appearance.w * 2.2);
  float _licm7 = (typeplot_shared_u_4.appearance.w * 0.65);
  float _licm8 = typeplot_shared_u_4.labelStyle.y;
  float _licm9 = typeplot_shared_u_4.labelStyle.z;
  float _licm10 = (typeplot_shared_u_4.appearance.w * 0.75);
  vec2 size = max(typeplot_shared_u_4.resolution, vec2(1.0));
  vec2 span = max(typeplot_shared_u_4.plotSpan, vec2(0.00001));
  vec2 lo = (typeplot_shared_u_4.plotCenter - (span * 0.5));
  vec2 p = (lo + (uv * span));
  vec2 pixel = (uv * size);
  vec2 _cse0 = vec2(14.0);
  vec2 origin = clamp((((-lo) / span) * size), _cse0, (size - _cse0));
  float _gv0 = (size.x - 12.0);
  float axes = max(stroke(pixel, vec2(12.0, origin.y), vec2(_gv0, origin.y), _licm1), stroke(pixel, vec2(origin.x, 12.0), vec2(origin.x, (size.y - 12.0)), _licm1));
  vec3 xLevels = _spec0_axisLevels(typeplot_shared_u_4.plotCenter.x, span.x, size.x, typeplot_shared_u_4);
  vec3 yLevels = _spec1_axisLevels(typeplot_shared_u_4.plotCenter.y, span.y, size.y, typeplot_shared_u_4);
  vec3 labels = vec3(0.0);
  float backgroundGrid = 0.0;
  bool _cse1 = ((typeplot_shared_u_4.decorations & 2u) != 0u);
  float _cse2 = (_licm4 * 2.0);
  float _cse3 = (_licm4 * 6.0);
  for (int level = 0; (level < 2); level = (level + 1)) {
    bool _gv1 = (level == 0);
    vec2 tickStep = mix(vec2(xLevels.y, yLevels.y), vec2(xLevels.x, yLevels.x), bvec2(_gv1));
    vec2 nearest = (floor(((p / tickStep) + 0.5)) * tickStep);
    vec2 _sel0;
    if (_gv1) {
      _sel0 = vec2(tickOpacity(nearest.x, xLevels), tickOpacity(nearest.y, yLevels));
    } else {
      _sel0 = vec2(coarseTickOpacity(nearest.x, xLevels), coarseTickOpacity(nearest.y, yLevels));
    }
    vec2 weights = _sel0;
    vec2 grid = ((abs((p - nearest)) / span) * size);
    vec2 at = (((nearest - lo) / span) * size);
    axes = max(axes, max((tickMark(pixel, vec2(at.x, origin.y), _licm0, 4.0, _licm1) * weights.x), (tickMark(pixel, vec2(origin.x, at.y), _licm2, 4.0, _licm1) * weights.y)));
    backgroundGrid = max(backgroundGrid, max((distanceCoverage(grid.x, _licm3) * weights.x), (distanceCoverage(grid.y, _licm3) * weights.y)));
    float width = numberWidth(nearest.x, xLevels.x, _licm4);
    float xFit = _smoothstep_f32((width + 6.0), (width + 14.0), ((tickStep.x / span.x) * size.x));
    float yFit = _smoothstep_f32(_licm5, _licm6, ((tickStep.y / span.y) * size.y));
    if (((_cse1 && (at.x > ((width * 0.5) + 6.0))) && (at.x < ((size.x - (width * 0.5)) - 6.0)))) {
      labels = max(labels, ((numberAt(pixel, vec2(at.x, mix((origin.y - _licm7), (origin.y + _cse2), (origin.y < _cse2))), nearest.x, xLevels.x, 0.5, _licm4, _licm8, _licm9) * weights.x) * xFit));
    }
    if ((((_cse1 && (at.y > 25.0)) && (at.y < (size.y - 25.0))) && (abs(nearest.y) > (yLevels.x * 0.001)))) {
      bool _lc0 = (origin.x < _cse3);
      labels = max(labels, ((numberAt(pixel, vec2(mix((origin.x - 8.0), (origin.x + 8.0), _lc0), (at.y + _licm10)), nearest.y, yLevels.x, mix(1.0, 0.0, _lc0), _licm4, _licm8, _licm9) * weights.y) * yFit));
    }
  }
  labels *= typeplot_shared_u_4.decorationOpacity.y;
  bool _cse4 = ((typeplot_shared_u_4.decorations & 4u) != 0u);
  if (_cse4) {
    labels = max(labels, (axisLabel(pixel, vec2(_gv0, clamp((origin.y + 30.0), 40.0, (size.y - 40.0))), 120, typeplot_shared_u_4) * typeplot_shared_u_4.decorationOpacity.z));
  }
  if (_cse4) {
    labels = max(labels, (axisLabel(pixel, vec2(clamp((origin.x + 14.0), 28.0, (size.x - 28.0)), (size.y - 40.0)), vertical, typeplot_shared_u_4) * typeplot_shared_u_4.decorationOpacity.z));
  }
  return vec4(max(axes, mix(0.0, ((backgroundGrid * 0.2) * typeplot_shared_u_4.decorationOpacity.x), ((typeplot_shared_u_4.decorations & 1u) != 0u))), labels);
}

vec3 basisVector(vec3 p, PlotUniforms typeplot_shared_u_5) {
  vec2 span = max(typeplot_shared_u_5.plotSpan, vec2(0.00001));
  vec3 q = (p / vec3(span, max(span.x, span.y)));
  vec4 basis = typeplot_shared_u_5.rotationBasis;
  float horizontal = ((q.x * basis.y) + (q.z * basis.x));
  float depth = (((-q.x) * basis.x) + (q.z * basis.y));
  return vec3(horizontal, ((q.y * basis.w) - (depth * basis.z)), ((q.y * basis.z) + (depth * basis.w)));
}

vec3 basisVector_flow213_fused_flow212_arg(vec3 p) {
  vec2 span = max(_flow213_fused_flow212_arg.plotSpan, vec2(0.00001));
  vec3 q = (p / vec3(span, max(span.x, span.y)));
  vec4 basis = _flow213_fused_flow212_arg.rotationBasis;
  float horizontal = ((q.x * basis.y) + (q.z * basis.x));
  float depth = (((-q.x) * basis.x) + (q.z * basis.y));
  return vec3(horizontal, ((q.y * basis.w) - (depth * basis.z)), ((q.y * basis.z) + (depth * basis.w)));
}

vec3 cameraPoint(vec3 p, PlotUniforms typeplot_shared_u_6) {
  return basisVector(((typeplot_shared_u_6.model * vec4(p, 1.0)).xyz - vec3(typeplot_shared_u_6.plotCenter, typeplot_shared_u_6.plotCenterZ)), typeplot_shared_u_6);
}

vec3 cameraPoint_flow213_fused_flow212_arg(vec3 p) {
  return basisVector_flow213_fused_flow212_arg(((_flow213_fused_flow212_arg.model * vec4(p, 1.0)).xyz - vec3(_flow213_fused_flow212_arg.plotCenter, _flow213_fused_flow212_arg.plotCenterZ)));
}

vec3 cameraVector(vec3 p, PlotUniforms typeplot_shared_u_7) {
  return basisVector((typeplot_shared_u_7.model * vec4(p, 0.0)).xyz, typeplot_shared_u_7);
}

vec3 cameraVector_flow213_fused_flow212_arg(vec3 p) {
  return basisVector_flow213_fused_flow212_arg((_flow213_fused_flow212_arg.model * vec4(p, 0.0)).xyz);
}

vec3 inverseCamera(vec3 p, PlotUniforms typeplot_shared_u_9) {
  vec4 basis = typeplot_shared_u_9.rotationBasis;
  float y = ((p.y * basis.w) + (p.z * basis.z));
  float depth = (((-p.y) * basis.z) + (p.z * basis.w));
  vec3 q = vec3(((p.x * basis.y) - (depth * basis.x)), y, ((p.x * basis.x) + (depth * basis.y)));
  return (typeplot_shared_u_9.inverseModel * vec4((q * vec3(typeplot_shared_u_9.plotSpan, max(typeplot_shared_u_9.plotSpan.x, typeplot_shared_u_9.plotSpan.y))), 0.0)).xyz;
}

vec3 inverseCamera_flow213_fused_flow212_arg(vec3 p) {
  vec4 basis = _flow213_fused_flow212_arg.rotationBasis;
  float y = ((p.y * basis.w) + (p.z * basis.z));
  float depth = (((-p.y) * basis.z) + (p.z * basis.w));
  vec3 q = vec3(((p.x * basis.y) - (depth * basis.x)), y, ((p.x * basis.x) + (depth * basis.y)));
  return (_flow213_fused_flow212_arg.inverseModel * vec4((q * vec3(_flow213_fused_flow212_arg.plotSpan, max(_flow213_fused_flow212_arg.plotSpan.x, _flow213_fused_flow212_arg.plotSpan.y))), 0.0)).xyz;
}

vec3 _spec2_homogeneous(vec3 p, PlotUniforms typeplot_shared_u_10) {
  vec2 size = max(typeplot_shared_u_10.resolution, vec2(1.0));
  vec3 _sel9 = cameraPoint(p, typeplot_shared_u_10);
  float w = mix(typeplot_shared_u_10.cameraLens.y, (typeplot_shared_u_10.cameraLens.y - _sel9.z), (typeplot_shared_u_10.view3d == 2u));
  float focal = (1.0 / typeplot_shared_u_10.cameraLens.x);
  return vec3((((vec2((_sel9.x / (size.x / size.y)), _sel9.y) * focal) + ((vec2(0.5) + typeplot_shared_u_10.plotPan) * w)) * size), w);
}

vec2 project(vec3 p, PlotUniforms typeplot_shared_u_11) {
  vec3 h = _spec2_homogeneous(p, typeplot_shared_u_11);
  return (h.xy / max(h.z, 0.101));
}

vec3 _spec2_homogeneous_flow213_fused_flow212_arg(vec3 p) {
  vec2 size = max(_flow213_fused_flow212_arg.resolution, vec2(1.0));
  vec3 _sel9 = cameraPoint_flow213_fused_flow212_arg(p);
  float w = mix(_flow213_fused_flow212_arg.cameraLens.y, (_flow213_fused_flow212_arg.cameraLens.y - _sel9.z), (_flow213_fused_flow212_arg.view3d == 2u));
  float focal = (1.0 / _flow213_fused_flow212_arg.cameraLens.x);
  return vec3((((vec2((_sel9.x / (size.x / size.y)), _sel9.y) * focal) + ((vec2(0.5) + _flow213_fused_flow212_arg.plotPan) * w)) * size), w);
}

vec2 project_flow213_fused_flow212_arg(vec3 p) {
  vec3 h = _spec2_homogeneous_flow213_fused_flow212_arg(p);
  return (h.xy / max(h.z, 0.101));
}

float cameraDistance(vec3 p, PlotUniforms typeplot_shared_u_12) {
  return (typeplot_shared_u_12.cameraLens.y - cameraPoint(p, typeplot_shared_u_12).z);
}

bool inFront(vec3 p, PlotUniforms typeplot_shared_u_13) {
  return ((typeplot_shared_u_13.view3d != 2u) || (cameraDistance(p, typeplot_shared_u_13) >= 0.101));
}

ViewRay viewRay(vec2 uv, PlotUniforms typeplot_shared_u_14) {
  vec2 screen = ((uv - vec2(0.5)) - typeplot_shared_u_14.plotPan);
  vec2 size = max(typeplot_shared_u_14.resolution, vec2(1.0));
  vec2 cameraXY = (vec2((screen.x * (size.x / size.y)), screen.y) * typeplot_shared_u_14.cameraLens.x);
  bool _cse0 = (typeplot_shared_u_14.view3d == 2u);
  vec3 origin = mix(vec3((cameraXY * typeplot_shared_u_14.cameraLens.y), typeplot_shared_u_14.cameraLens.y), vec3(0.0, 0.0, typeplot_shared_u_14.cameraLens.y), bvec3(_cse0));
  vec3 direction = mix(vec3(0.0, 0.0, -1.0), vec3(cameraXY, -1.0), bvec3(_cse0));
  return ViewRay((inverseCamera(origin, typeplot_shared_u_14) + (typeplot_shared_u_14.inverseModel * vec4(typeplot_shared_u_14.plotCenter, typeplot_shared_u_14.plotCenterZ, 1.0)).xyz), inverseCamera(direction, typeplot_shared_u_14));
}

ViewRay viewRay_flow213_fused_flow212_arg(vec2 uv) {
  vec2 screen = ((uv - vec2(0.5)) - _flow213_fused_flow212_arg.plotPan);
  vec2 size = max(_flow213_fused_flow212_arg.resolution, vec2(1.0));
  vec2 cameraXY = (vec2((screen.x * (size.x / size.y)), screen.y) * _flow213_fused_flow212_arg.cameraLens.x);
  bool _cse0 = (_flow213_fused_flow212_arg.view3d == 2u);
  vec3 origin = mix(vec3((cameraXY * _flow213_fused_flow212_arg.cameraLens.y), _flow213_fused_flow212_arg.cameraLens.y), vec3(0.0, 0.0, _flow213_fused_flow212_arg.cameraLens.y), bvec3(_cse0));
  vec3 direction = mix(vec3(0.0, 0.0, -1.0), vec3(cameraXY, -1.0), bvec3(_cse0));
  return ViewRay((inverseCamera_flow213_fused_flow212_arg(origin) + (_flow213_fused_flow212_arg.inverseModel * vec4(_flow213_fused_flow212_arg.plotCenter, _flow213_fused_flow212_arg.plotCenterZ, 1.0)).xyz), inverseCamera_flow213_fused_flow212_arg(direction));
}

vec3 _spec3_homogeneous(vec3 p, PlotUniforms typeplot_shared_u_10) {
  vec2 size = max(typeplot_shared_u_10.resolution, vec2(1.0));
  vec3 _sel10 = cameraVector(p, typeplot_shared_u_10);
  float w = mix(0.0, (-_sel10.z), (typeplot_shared_u_10.view3d == 2u));
  float focal = (1.0 / typeplot_shared_u_10.cameraLens.x);
  return vec3((((vec2((_sel10.x / (size.x / size.y)), _sel10.y) * focal) + ((vec2(0.5) + typeplot_shared_u_10.plotPan) * w)) * size), w);
}

float axisField_spatialBackground_ray(vec2 pixel, vec3 axis, PlotUniforms typeplot_shared_u_15) {
  vec3 _cse0 = vec3(0.0);
  vec3 origin = _spec2_homogeneous(_cse0, typeplot_shared_u_15);
  vec3 direction = _spec3_homogeneous(axis, typeplot_shared_u_15);
  vec3 coefficients = cross(origin, direction);
  float magnitude = length(coefficients.xy);
  float distance_ = length((pixel - project(_cse0, typeplot_shared_u_15)));
  distance_ = mix(distance_, (abs(dot(coefficients, vec3(pixel, 1.0))) / magnitude), (magnitude > 1e-12));
  vec3 transverse = (vec3(1.0) - axis);
  vec3 a = (spatialBackground_ray.origin * transverse);
  vec3 b = (spatialBackground_ray.direction * transverse);
  float depth = ((-dot(a, b)) / max(dot(b, b), 1e-20));
  float _sel1;
  if (((typeplot_shared_u_15.view3d != 2u) || (depth >= 0.101))) {
    _sel1 = distanceCoverage(distance_, typeplot_shared_u_15.appearance.x);
  } else {
    _sel1 = 0.0;
  }
  return _sel1;
}

vec2 _flow324_shared(float _flow322_input, float _flow323_input) {
  return max(vec2(length(vec2(dFdx(_flow322_input), dFdy(_flow322_input))), length(vec2(dFdx(_flow323_input), dFdy(_flow323_input)))), vec2(1e-20));
}

float groundField_spatialBackground_ray(PlotUniforms typeplot_shared_u_16, vec3 xLevels, vec3 zLevels) {
  vec2 _licm0 = vec2(xLevels.x, zLevels.x);
  vec2 _licm1 = vec2(xLevels.y, zLevels.y);
  float _licm2 = clamp(typeplot_shared_u_16.labelStyle.x, 0.5, 2.0);
  float _licm3 = typeplot_shared_u_16.appearance.y;
  float _cse0 = abs(spatialBackground_ray.direction.y);
  float denominator = mix(spatialBackground_ray.direction.y, mix(1e-8, -1e-8, (spatialBackground_ray.direction.y < 0.0)), (_cse0 < 1e-8));
  float depth = ((-spatialBackground_ray.origin.y) / denominator);
  vec2 ground = (spatialBackground_ray.origin + (spatialBackground_ray.direction * depth)).xz;
  vec2 gradient = _flow324_shared(ground.x, ground.y);
  float field = 0.0;
  float _cse1 = (1.0 / max(font.pixelRatio, 0.0001));
  vec2 _licm4 = vec2((12.0 / _licm2));
  vec2 _licm5 = vec2((28.0 / _licm2));
  for (int level = 0; (level < 2); level = (level + 1)) {
    bool _gv0 = (level == 0);
    vec2 spacing = mix(_licm1, _licm0, bvec2(_gv0));
    vec2 _gv1 = ((ground / spacing) + 0.5);
    vec2 distance_ = (((abs((fract(_gv1) - 0.5)) * spacing) / gradient) * _cse1);
    vec2 separation = ((spacing / gradient) * _cse1);
    vec2 fade = _smoothstep_vec2(_licm4, _licm5, separation);
    vec2 nearest = (floor(_gv1) * spacing);
    vec2 _sel2;
    if (_gv0) {
      _sel2 = vec2(tickOpacity(nearest.x, xLevels), tickOpacity(nearest.y, zLevels));
    } else {
      _sel2 = vec2(coarseTickOpacity(nearest.x, xLevels), coarseTickOpacity(nearest.y, zLevels));
    }
    vec2 weights = _sel2;
    field = max(field, max(((distanceCoverage(distance_.x, _licm3) * fade.x) * weights.x), ((distanceCoverage(distance_.y, _licm3) * fade.y) * weights.y)));
  }
  return mix(0.0, (field * typeplot_shared_u_16.decorationOpacity.x), ((((typeplot_shared_u_16.view3d != 2u) || (depth >= 0.101)) && (_cse0 >= 1e-8)) && ((typeplot_shared_u_16.decorations & 1u) != 0u)));
}

float axisParameter(vec2 pixel, vec3 axis, PlotUniforms typeplot_shared_u_17) {
  vec3 origin = _spec2_homogeneous(vec3(0.0), typeplot_shared_u_17);
  vec3 direction = _spec3_homogeneous(axis, typeplot_shared_u_17);
  vec3 line = cross(origin, direction);
  vec2 foot = (pixel - ((line.xy * dot(line, vec3(pixel, 1.0))) / max(dot(line.xy, line.xy), 1e-20)));
  vec2 slope = (direction.xy - (foot * direction.z));
  return (dot(((foot * origin.z) - origin.xy), slope) / max(dot(slope, slope), 1e-20));
}

PlotViewport PlotUniforms_as_PlotViewport(PlotUniforms value) {
  return PlotViewport(value.resolution, value.plotCenter, value.plotSpan, value.plotRotation, value.rotationBasis, value.plotPan, value.plotBlend, value.appearance, value.decorations, value.labelStyle, value.decorationOpacity);
}

PlotViewport PlotUniforms_as_PlotViewport_flow213_fused_flow212_arg() {
  return PlotViewport(_flow213_fused_flow212_arg.resolution, _flow213_fused_flow212_arg.plotCenter, _flow213_fused_flow212_arg.plotSpan, _flow213_fused_flow212_arg.plotRotation, _flow213_fused_flow212_arg.rotationBasis, _flow213_fused_flow212_arg.plotPan, _flow213_fused_flow212_arg.plotBlend, _flow213_fused_flow212_arg.appearance, _flow213_fused_flow212_arg.decorations, _flow213_fused_flow212_arg.labelStyle, _flow213_fused_flow212_arg.decorationOpacity);
}

vec3 spatialLevels(vec3 axis, PlotUniforms typeplot_shared_u_18) {
  float center = axisParameter((max(typeplot_shared_u_18.resolution, vec2(1.0)) * 0.5), axis, typeplot_shared_u_18);
  float span = max(typeplot_shared_u_18.plotSpan.x, typeplot_shared_u_18.plotSpan.y);
  float h = (span * 0.001);
  vec2 tangent = ((project((axis * (center + h)), typeplot_shared_u_18) - project((axis * (center - h)), typeplot_shared_u_18)) / (2.0 * h));
  float pixels = max((length(tangent) * span), 1.0);
  bool horizontal = (abs(tangent.x) >= (abs(tangent.y) * 0.7));
  PlotViewport _i3a4 = PlotUniforms_as_PlotViewport(typeplot_shared_u_18);
  float _i3_size = _i3a4.appearance.w;
  float _i3_rough = (((span * _i3_size) * 4.0) / max(pixels, 1.0));
  float _lc0 = (span * 0.5);
  float _i3_width = max(numberWidth((center - _lc0), _i3_rough, _i3_size), numberWidth((center + _lc0), _i3_rough, _i3_size));
  float _i3_gap = mix((_i3_size * 2.6), max((_i3_size * 3.5), (_i3_width + (_i3_size * 1.3))), horizontal);
  vec3 _i3ret = tickLevels(((span * _i3_gap) / max((pixels * _i3a4.labelStyle.x), 1.0)));
  return _i3ret;
}

vec2 _flow328_shared(vec2 _flow325_input, vec2 _flow326_input, float _flow327_input) {
  return ((_flow325_input + (_flow326_input * ((_flow327_input * 0.95) + 6.0))) + vec2(0.0, (_flow327_input * 0.65)));
}

bool _flow333_shared(vec2 _flow329_input, vec2 _flow330_input, float _flow331_input, float _flow332_input) {
  return all(lessThanEqual(abs((_flow329_input - _flow330_input)), vec2((((_flow331_input * 0.5) + 4.0) + (1.0 / max(_flow332_input, 0.0001))))));
}

float _flow340_shared(float _flow334_input, float _flow335_input, float _flow336_input, float _flow337_input, float _flow338_input, float _flow339_input) {
  float _cse0 = (_flow335_input * 0.5);
  return min(min(((_flow334_input - _cse0) - 3.0), (((_flow336_input - _flow334_input) - _cse0) - 3.0)), min((_flow337_input - (_flow338_input * 1.5)), (_flow339_input - _flow337_input)));
}

vec4 spatialTicks(vec2 pixel, vec3 axis, vec3 levels, float priority, PlotUniforms typeplot_shared_u_19) {
  float _licm0 = levels.x;
  float _licm1 = levels.y;
  bool _licm2 = (typeplot_shared_u_19.appearance.x > 0.0);
  float _licm3 = typeplot_shared_u_19.appearance.x;
  float _licm4 = font.pixelRatio;
  float _licm5 = (levels.x * 0.001);
  float _licm6 = mix(0.0, 1.0, (axis.x > 0.0));
  float _licm7 = typeplot_shared_u_19.labelStyle.y;
  float _licm8 = typeplot_shared_u_19.labelStyle.z;
  float _licm9 = typeplot_shared_u_19.decorationOpacity.y;
  vec2 size = max(typeplot_shared_u_19.resolution, vec2(1.0));
  float fontSize = typeplot_shared_u_19.appearance.w;
  vec3 _cse0 = vec3(0.0);
  vec3 originH = _spec2_homogeneous(_cse0, typeplot_shared_u_19);
  vec3 directionH = _spec3_homogeneous(axis, typeplot_shared_u_19);
  vec3 axisLine = cross(originH, directionH);
  float magnitude = length(axisLine.xy);
  if (((magnitude <= 1e-12) || ((abs(dot(axisLine, vec3(pixel, 1.0))) / magnitude) > ((fontSize * 6.0) + 12.0)))) {
    return vec4(0.0);
  }
  vec2 normal = (axisLine.xy / magnitude);
  vec2 tangent = vec2(normal.y, (-normal.x));
  float sign_ = mix(mix(1.0, -1.0, (normal.y > 0.0)), mix(1.0, -1.0, (normal.x > 0.0)), (axis.y > 0.0));
  vec2 outward = (normal * sign_);
  float value = axisParameter(pixel, axis, typeplot_shared_u_19);
  vec3 labels = _cse0;
  float ticks = 0.0;
  bool _cse1 = ((typeplot_shared_u_19.decorations & 2u) != 0u);
  for (int index = 0; (index < 6); index = (index + 1)) {
    bool _gv0 = (index < 3);
    float stride = mix(_licm1, _licm0, _gv0);
    float nearest = (floor(((value / stride) + 0.5)) * stride);
    float t = (nearest + (float(((index % 3) - 1)) * stride));
    vec3 world = (axis * t);
    if (inFront(world, typeplot_shared_u_19)) {
      vec2 at = project(world, typeplot_shared_u_19);
      vec2 anchor = _flow328_shared(at, outward, fontSize);
      vec2 delta = (pixel - anchor);
      bool nearLabel = (((_cse1 && (abs(delta.x) <= (fontSize * 9.0))) && (delta.y >= (((-fontSize) * 1.5) - 3.0))) && (delta.y <= 3.0));
      bool nearTick = (_licm2 && _flow333_shared(pixel, at, _licm3, _licm4));
      if (((nearLabel == false) && (nearTick == false))) {
        continue;
      }
      vec2 before = project((axis * (t - stride)), typeplot_shared_u_19);
      vec2 after = project((axis * (t + stride)), typeplot_shared_u_19);
      float width = numberWidth(t, _licm0, fontSize);
      float room = _flow340_shared(anchor.x, width, size.x, anchor.y, fontSize, size.y);
      vec2 separation = min(abs((at - before)), abs((after - at)));
      float _gv1 = (width + fontSize);
      float _gv2 = ((fontSize * 1.8) + 6.0);
      float fit = smoothstep(0.85, 1.15, max((separation.x / _gv1), (separation.y / _gv2)));
      float _sel3;
      if (_gv0) {
        _sel3 = tickOpacity(t, levels);
      } else {
        _sel3 = coarseTickOpacity(t, levels);
      }
      float visibility = (_sel3 * fit);
      ticks = max(ticks, (tickMark(pixel, at, tangent, 3.0, _licm3) * visibility));
      bool zero = (abs(t) <= _licm5);
      float originDistance = length((at - project(_cse0, typeplot_shared_u_19)));
      float crossing = mix(_smoothstep_f32((fontSize * 2.0), (fontSize * 4.0), originDistance), _licm6, zero);
      if (_cse1) {
        labels = max(labels, (((((numberAt(pixel, anchor, t, _licm0, 0.5, fontSize, _licm7, _licm8) * _licm9) * visibility) * smoothstep(0.0, 6.0, room)) * crossing) * priority));
      }
    }
  }
  return vec4(ticks, labels);
}

vec3 _flow10_fused(vec2 _flow0_input, vec2 _flow1_input, int _flow2_input, PlotUniforms _flow3_input) {
  vec4 _flow18_part = _flow3_input.appearance;
  vec4 _flow20_part = _flow3_input.labelStyle;
  if (_flow321_shared(_flow0_input, _flow1_input, _flow18_part.w, font.pixelRatio)) {
    return vec3(0.0);
  }
  vec2 _flow5_local = vec2((_flow0_input.x - _flow1_input.x), ((_flow1_input.y - _flow0_input.y) + (_flow18_part.w * 0.75)));
  return vec3(glyphLayers((_flow5_local + vec2((_flow18_part.w * 0.42), 0.0)), _flow2_input, _flow18_part.w, _flow20_part.y), (numberPlate(_flow5_local, 0.0, 1.0, 0.5, _flow18_part.w) * _flow20_part.z));
}

SpatialDecor spatialBackground(vec2 uv, PlotUniforms typeplot_shared_u_20) {
  vec2 _licm0 = vec2(10.0, 18.0);
  float _licm1 = typeplot_shared_u_20.decorationOpacity.z;
  vec2 size = max(typeplot_shared_u_20.resolution, vec2(1.0));
  vec2 pixel = (uv * size);
  vec3 _cse0 = vec3(1.0, 0.0, 0.0);
  vec3 xLevels = spatialLevels(_cse0, typeplot_shared_u_20);
  vec3 _cse1 = vec3(0.0, 1.0, 0.0);
  vec3 yLevels = spatialLevels(_cse1, typeplot_shared_u_20);
  vec3 _cse2 = vec3(0.0, 0.0, 1.0);
  vec3 zLevels = spatialLevels(_cse2, typeplot_shared_u_20);
  spatialBackground_ray = viewRay(uv, typeplot_shared_u_20);
  float grid = groundField_spatialBackground_ray(typeplot_shared_u_20, xLevels, zLevels);
  vec4 xTicks = spatialTicks(pixel, _cse0, xLevels, 1.0, typeplot_shared_u_20);
  vec4 yTicks = spatialTicks(pixel, _cse1, yLevels, 1.0, typeplot_shared_u_20);
  vec2 origin = project(vec3(0.0), typeplot_shared_u_20);
  vec3 xDirection = _spec3_homogeneous(_cse0, typeplot_shared_u_20);
  vec3 zDirection = _spec3_homogeneous(_cse2, typeplot_shared_u_20);
  vec2 _cse3 = vec2(1e-12);
  vec2 xTangent = normalize(((xDirection.xy - (origin * xDirection.z)) + _cse3));
  vec2 zTangent = normalize(((zDirection.xy - (origin * zDirection.z)) + _cse3));
  float angle = abs(((xTangent.x * zTangent.y) - (xTangent.y * zTangent.x)));
  vec4 zTicks = spatialTicks(pixel, _cse2, zLevels, smoothstep(0.08, 0.25, angle), typeplot_shared_u_20);
  vec3 labels = max(max(xTicks.yzw, yTicks.yzw), zTicks.yzw);
  vec3 _cse4 = vec3(0.965, 0.973, 0.985);
  vec3 color = mix(_cse4, vec3(0.8, 0.82, 0.85), (grid * 0.65));
  color = mix(color, vec3(0.67, 0.28, 0.25), axisField_spatialBackground_ray(pixel, _cse0, typeplot_shared_u_20));
  color = mix(color, vec3(0.23, 0.47, 0.3), axisField_spatialBackground_ray(pixel, _cse1, typeplot_shared_u_20));
  color = mix(color, vec3(0.4, 0.35, 0.62), axisField_spatialBackground_ray(pixel, _cse2, typeplot_shared_u_20));
  color = mix(color, vec3(0.25, 0.29, 0.35), max(max(xTicks.x, yTicks.x), zTicks.x));
  if (((typeplot_shared_u_20.decorations & 4u) != 0u)) {
    vec2 _cse5 = vec2(18.0);
    for (int index = 0; (index < 3); index = (index + 1)) {
      vec3 axis = mix(mix(_cse2, _cse1, bvec3((index == 1))), _cse0, bvec3((index == 0)));
      vec2 edge = mix(vec2((size.x - 30.0), (size.y * 0.5)), vec2((size.x * 0.5), (size.y - 30.0)), bvec2((index == 1)));
      vec3 world = (axis * axisParameter(edge, axis, typeplot_shared_u_20));
      if (inFront(world, typeplot_shared_u_20)) {
        vec2 at = clamp((project(world, typeplot_shared_u_20) + _licm0), _cse5, (size - _cse5));
        labels = max(labels, (_flow10_fused(pixel, at, (120 + index), typeplot_shared_u_20) * _licm1));
      }
    }
  }
  return SpatialDecor(mix(_cse4, color, typeplot_shared_u_20.sceneOpacity.x), (labels * typeplot_shared_u_20.sceneOpacity.x));
}

bool surfaceInside_flow213_fused_flow212_arg(vec2 p) {
  return ((((((_flow213_fused_flow212_arg.surfaceDomainMode & 1u) == 0u) || (p.x >= _flow213_fused_flow212_arg.surfaceBounds.x)) && (((_flow213_fused_flow212_arg.surfaceDomainMode & 2u) == 0u) || (p.x <= _flow213_fused_flow212_arg.surfaceBounds.z))) && (((_flow213_fused_flow212_arg.surfaceDomainMode & 4u) == 0u) || (p.y >= _flow213_fused_flow212_arg.surfaceBounds.y))) && (((_flow213_fused_flow212_arg.surfaceDomainMode & 8u) == 0u) || (p.y <= _flow213_fused_flow212_arg.surfaceBounds.w)));
}

vec3 surfaceColorBar_flow213_fused_flow212_arg(vec3 color, vec2 uv) {
  float _licm0 = _flow213_fused_flow212_arg.surfaceRange.x;
  float _licm1 = _flow213_fused_flow212_arg.surfaceRange.y;
  float _licm2 = (_flow213_fused_flow212_arg.appearance.w * 0.7);
  float _licm3 = ((_flow213_fused_flow212_arg.surfaceRange.y - _flow213_fused_flow212_arg.surfaceRange.x) * 0.5);
  float _licm4 = _flow213_fused_flow212_arg.appearance.w;
  float _licm5 = _flow213_fused_flow212_arg.labelStyle.y;
  if (((_flow213_fused_flow212_arg.surfaceFlags & 8u) == 0u)) {
    return color;
  }
  vec2 size = max(_flow213_fused_flow212_arg.resolution, vec2(1.0));
  vec2 pixel = (uv * size);
  float height = min(160.0, (size.y * 0.36));
  float _gv0 = (size.x - 25.0);
  float _gv1 = ((size.y - 70.0) - height);
  vec2 lower = vec2(_gv0, _gv1);
  vec2 upper = (lower + vec2(10.0, height));
  vec2 q = max((lower - pixel), (pixel - upper));
  float distance_ = max(q.x, q.y);
  float coverage = distanceCoverage(max(0.0, distance_), 1.2);
  float t = clamp(((pixel.y - _gv1) / height), 0.0, 1.0);
  vec3 result = mix(color, colorMap(t, _f2u(_flow213_fused_flow212_arg.surfaceRender.x)), coverage);
  float border = max(stroke(pixel, lower, vec2(_gv0, upper.y), 0.7), stroke(pixel, upper, vec2(upper.x, _gv1), 0.7));
  result = mix(result, vec3(0.3), border);
  vec3 labels = vec3(0.0);
  float _licm6 = (_gv0 - 5.0);
  for (int index = 0; (index < 3); index = (index + 1)) {
    float fraction = (float(index) * 0.5);
    float value = mix(_licm0, _licm1, fraction);
    vec2 at = vec2(_licm6, (mix(_gv1, upper.y, fraction) + _licm2));
    labels = max(labels, numberAt(pixel, at, value, _licm3, 1.0, _licm4, _licm5, 0.0));
  }
  return labelColor(result, labels);
}

float heightField(float x, float z) {
  float _i0a2 = u.gridXMin;
  float _i0a3 = u.gridXMax;
  float _i0a4 = u.gridZMin;
  float _i0a5 = u.gridZMax;
  float _i0a6 = u.gridRows;
  float _i0a7 = u.gridColumns;
  float _i0a8 = u.gridCount;
  float _i0a9 = u.heightScale;
  float _i0a10 = u.heightOffset;
  float _i0ret = 0.0;
  if ((((((((_i0a7 >= 2.0) && (_i0a7 <= 4194304.0)) && (_i0a6 >= 2.0)) && (_i0a6 <= 4194304.0)) && (_i0a8 >= 4.0)) && (_i0a8 <= 4194304.0)) == false)) {
    _i0ret = 100000000000000000000.0;
  } else {
    uint _i0_columns = _f2u(_i0a7);
    uint _i0_rows = _f2u(_i0a6);
    if (((((((_i0_columns < 2u) || (_i0_rows < 2u)) || (_i0_columns > 4194304u)) || (_i0_rows > 4194304u)) || (_i0_columns > _udiv(_f2u(_i0a8), _i0_rows))) || (((_i0a3 > _i0a2) && (_i0a5 > _i0a4)) == false))) {
      _i0ret = 100000000000000000000.0;
    } else {
      vec2 _i0_fraction = vec2(((x - _i0a2) / (_i0a3 - _i0a2)), ((z - _i0a4) / (_i0a5 - _i0a4)));
      if ((any(lessThan(_i0_fraction, vec2(0.0))) || any(greaterThan(_i0_fraction, vec2(1.0))))) {
        _i0ret = 100000000000000000000.0;
      } else {
        uint _gv0 = (_i0_columns - 1u);
        uint _gv1 = (_i0_rows - 1u);
        vec2 _i0_coordinate = (_i0_fraction * vec2(float(_gv0), float(_gv1)));
        uvec2 _i0_low = _f2u(floor(_i0_coordinate));
        uvec2 _i0_high = min((_i0_low + uvec2(1u)), uvec2(_gv0, _gv1));
        vec2 _i0_t = fract(_i0_coordinate);
        uint _gv2 = (_i0_low.y * _i0_columns);
        float _i0_a = _sfetch(heights, int((_gv2 + _i0_low.x)));
        float _i0_b = _sfetch(heights, int((_gv2 + _i0_high.x)));
        uint _gv3 = (_i0_high.y * _i0_columns);
        float _i0_c = _sfetch(heights, int((_gv3 + _i0_low.x)));
        float _i0_d = _sfetch(heights, int((_gv3 + _i0_high.x)));
        if ((((((abs(_i0_a) < 1000000000000000000.0) && (abs(_i0_b) < 1000000000000000000.0)) && (abs(_i0_c) < 1000000000000000000.0)) && (abs(_i0_d) < 1000000000000000000.0)) == false)) {
          _i0ret = 100000000000000000000.0;
        } else {
          _i0ret = ((mix(mix(_i0_a, _i0_b, _i0_t.x), mix(_i0_c, _i0_d, _i0_t.x), _i0_t.y) * _i0a9) + _i0a10);
        }
      }
    }
  }
  return _i0ret;
}

SurfaceHit surfaceHit_heightField_flow213_fused_flow212_arg(vec2 uv) {
  float _licm0 = _flow213_fused_flow212_arg.surfaceBounds.x;
  float _licm1 = _flow213_fused_flow212_arg.surfaceBounds.y;
  float _licm2 = _flow213_fused_flow212_arg.surfaceBounds.z;
  float _licm3 = _flow213_fused_flow212_arg.surfaceBounds.w;
  uint _licm4 = _flow213_fused_flow212_arg.surfaceDomainMode;
  ViewRay ray = viewRay_flow213_fused_flow212_arg(uv);
  float near = _flow213_fused_flow212_arg.surfaceDepth.x;
  float far = _flow213_fused_flow212_arg.surfaceDepth.y;
  SurfaceHit _cse0 = SurfaceHit(vec3(0.0), 0.0, false);
  for (int axis = 0; (axis < 2); axis = (axis + 1)) {
    bool _gv0 = (axis == 0);
    float origin = mix(ray.origin.z, ray.origin.x, _gv0);
    float direction = mix(ray.direction.z, ray.direction.x, _gv0);
    float lower = mix(_licm1, _licm0, _gv0);
    float upper = mix(_licm3, _licm2, _gv0);
    uint lowerFlag = (_gv0 ? 1u : 4u);
    uint upperFlag = (lowerFlag * 2u);
    if ((abs(direction) < 1e-20)) {
      if (((((_licm4 & lowerFlag) != 0u) && (origin < lower)) || (((_licm4 & upperFlag) != 0u) && (origin > upper)))) {
        return _cse0;
      }
    } else {
      if (((_licm4 & lowerFlag) != 0u)) {
        float at = ((lower - origin) / direction);
        bool _ifc0 = (direction > 0.0);
        near = mix(near, max(near, at), _ifc0);
        far = mix(min(far, at), far, _ifc0);
      }
      if (((_licm4 & upperFlag) != 0u)) {
        float at_1 = ((upper - origin) / direction);
        bool _ifc1 = (direction > 0.0);
        far = mix(far, min(far, at_1), _ifc1);
        near = mix(max(near, at_1), near, _ifc1);
      }
    }
  }
  if ((far < near)) {
    return _cse0;
  }
  float fullSpan = max((far - near), 0.000001);
  if (((_flow213_fused_flow212_arg.surfaceFlags & 96u) != 0u)) {
    float lower_1 = (_flow213_fused_flow212_arg.surfaceHeight.x - max(1e-7, (abs(_flow213_fused_flow212_arg.surfaceHeight.x) * 0.000001)));
    float upper_1 = (_flow213_fused_flow212_arg.surfaceHeight.y + max(1e-7, (abs(_flow213_fused_flow212_arg.surfaceHeight.y) * 0.000001)));
    bool _cse1 = ((_flow213_fused_flow212_arg.surfaceFlags & 32u) != 0u);
    bool _cse2 = ((_flow213_fused_flow212_arg.surfaceFlags & 64u) != 0u);
    if ((abs(ray.direction.y) < 1e-20)) {
      if (((_cse1 && (ray.origin.y < lower_1)) || (_cse2 && (ray.origin.y > upper_1)))) {
        return _cse0;
      }
    } else {
      if (_cse1) {
        float at_2 = ((lower_1 - ray.origin.y) / ray.direction.y);
        bool _ifc2 = (ray.direction.y > 0.0);
        near = mix(near, max(near, at_2), _ifc2);
        far = mix(min(far, at_2), far, _ifc2);
      }
      if (_cse2) {
        float at_3 = ((upper_1 - ray.origin.y) / ray.direction.y);
        bool _ifc3 = (ray.direction.y > 0.0);
        far = mix(far, min(far, at_3), _ifc3);
        near = mix(max(near, at_3), near, _ifc3);
      }
    }
  }
  if ((far < near)) {
    return _cse0;
  }
  float previous = near;
  vec3 first = (ray.origin + (ray.direction * near));
  float before = (first.y - heightField(first.x, first.z));
  float _cse3 = max(_flow213_fused_flow212_arg.resolution.x, _flow213_fused_flow212_arg.resolution.y);
  float automatic = clamp(ceil((_cse3 * 0.125)), 32.0, 256.0);
  uint count = max(1u, _f2u(ceil(((float(max(_f2u(automatic), _flow213_fused_flow212_arg.curveQuality.x)) * (far - near)) / fullSpan))));
  float tolerance = max(0.000001, ((min(_flow213_fused_flow212_arg.plotSpan.x, _flow213_fused_flow212_arg.plotSpan.y) / _cse3) * 0.01));
  vec2 _cse4 = (uv * max(_flow213_fused_flow212_arg.resolution, vec2(1.0)));
  for (uint i = 1u; (i <= count); i = (i + 1u)) {
    float at_4 = mix(near, far, (float(i) / float(count)));
    vec3 p = (ray.origin + (ray.direction * at_4));
    float value = (p.y - heightField(p.x, p.z));
    float bracketEnd = at_4;
    float bracketValue = value;
    if ((((abs(value) < 1000000000000000000.0) && (abs(before) < 1000000000000000000.0)) && ((value >= 0.0) == (before >= 0.0)))) {
      float middle = ((previous + at_4) * 0.5);
      vec3 point = (ray.origin + (ray.direction * middle));
      float midValue = (point.y - heightField(point.x, point.z));
      if ((abs(midValue) < 1000000000000000000.0)) {
        bool _gv1 = (before >= 0.0);
        if ((((midValue >= 0.0) != _gv1) || (midValue == 0.0))) {
          bracketEnd = middle;
          bracketValue = midValue;
        } else {
          float curvature = ((before + value) - (2.0 * midValue));
          float fraction = (0.5 + (((before - value) / max(abs((4.0 * curvature)), 1e-20)) * mix(1.0, -1.0, (curvature < 0.0))));
          if (((((curvature * before) > 0.0) && (fraction > 0.0)) && (fraction < 1.0))) {
            float candidate = mix(previous, at_4, fraction);
            vec3 q = (ray.origin + (ray.direction * candidate));
            float typeplot_shared_sample = (q.y - heightField(q.x, q.z));
            bool _ifc4 = ((abs(typeplot_shared_sample) < 1000000000000000000.0) && (((typeplot_shared_sample >= 0.0) != _gv1) || (typeplot_shared_sample == 0.0)));
            bracketEnd = mix(bracketEnd, candidate, _ifc4);
            bracketValue = mix(bracketValue, typeplot_shared_sample, _ifc4);
          }
        }
      }
    }
    if ((((abs(bracketValue) < 1000000000000000000.0) && (abs(before) < 1000000000000000000.0)) && ((((bracketValue >= 0.0) != (before >= 0.0)) || (bracketValue == 0.0)) || (before == 0.0)))) {
      float low = previous;
      float high = bracketEnd;
      float residual = before;
      float rightResidual = bracketValue;
      for (uint iteration = 0u; (iteration < 40u); iteration = (iteration + 1u)) {
        float fraction_1 = mix(clamp((residual / (residual - rightResidual)), 0.25, 0.75), 0.5, ((iteration % 3u) == 2u));
        float middle_1 = mix(low, high, fraction_1);
        vec3 point_1 = (ray.origin + (ray.direction * middle_1));
        float typeplot_shared_sample_2 = (point_1.y - heightField(point_1.x, point_1.z));
        float _gv2 = abs(typeplot_shared_sample_2);
        if (((_gv2 < 1000000000000000000.0) == false)) {
          break;
        }
        if (((_gv2 <= tolerance) && (length((project_flow213_fused_flow212_arg(vec3(point_1.x, (point_1.y - typeplot_shared_sample_2), point_1.z)) - _cse4)) <= 0.02))) {
          low = middle_1;
          high = middle_1;
          break;
        }
        bool _ifc5 = ((typeplot_shared_sample_2 >= 0.0) == (residual >= 0.0));
        low = mix(low, middle_1, _ifc5);
        residual = mix(residual, typeplot_shared_sample_2, _ifc5);
        high = mix(middle_1, high, _ifc5);
        rightResidual = mix(typeplot_shared_sample_2, rightResidual, _ifc5);
      }
      float depth = ((low + high) * 0.5);
      vec3 point_2 = (ray.origin + (ray.direction * depth));
      float typeplot_shared_sample_3 = heightField(point_2.x, point_2.z);
      if (((((abs(typeplot_shared_sample_3) < 1000000000000000000.0) && (abs((point_2.y - typeplot_shared_sample_3)) <= tolerance)) && (length((project_flow213_fused_flow212_arg(vec3(point_2.x, typeplot_shared_sample_3, point_2.z)) - _cse4)) <= 0.04)) && surfaceInside_flow213_fused_flow212_arg(point_2.xz))) {
        return SurfaceHit(vec3(point_2.x, typeplot_shared_sample_3, point_2.z), depth, true);
      }
    }
    before = value;
    previous = at_4;
  }
  return _cse0;
}

vec3 _flow111_fused_flow213_fused_flow212_arg(float _flow98_input, float _flow99_input, float _flow100_input) {
  vec4 _flow119_part = _flow213_fused_flow212_arg.appearance;
  vec4 _flow121_part = _flow213_fused_flow212_arg.labelStyle;
  float _flow103_local = _flow119_part.w;
  float _flow104_local = (((_flow99_input * _flow103_local) * 4.0) / max(_flow100_input, 1.0));
  float _cse0 = (_flow99_input * 0.5);
  float _flow105_local = max(numberWidth((_flow98_input - _cse0), _flow104_local, _flow103_local), numberWidth((_flow98_input + _cse0), _flow104_local, _flow103_local));
  float _flow106_local = max((_flow103_local * 3.5), (_flow105_local + (_flow103_local * 1.3)));
  return tickLevels(((_flow99_input * _flow106_local) / max((_flow100_input * _flow121_part.x), 1.0)));
}

vec3 _flow147_fused_flow213_fused_flow212_arg(float _flow134_input, float _flow135_input, float _flow136_input) {
  vec4 _flow155_part = _flow213_fused_flow212_arg.appearance;
  vec4 _flow157_part = _flow213_fused_flow212_arg.labelStyle;
  float _flow139_local = _flow155_part.w;
  float _flow142_local = (_flow139_local * 2.6);
  return tickLevels(((_flow135_input * _flow142_local) / max((_flow136_input * _flow157_part.x), 1.0)));
}

vec4 surfaceMaterial_heightField_flow213_fused_flow212_arg(SurfaceHit hit) {
  vec2 footprint = _flow324_shared(hit.point.x, hit.point.z);
  float valueRate = max(length(vec2(dFdx(hit.point.y), dFdy(hit.point.y))), 1e-20);
  bool _guard0 = hit.valid;
  vec2 spacing = vec2(0.0);
  if (_guard0) {
    spacing = vec2(_flow111_fused_flow213_fused_flow212_arg(_flow213_fused_flow212_arg.plotCenter.x, _flow213_fused_flow212_arg.plotSpan.x, _flow213_fused_flow212_arg.resolution.x).x, _flow147_fused_flow213_fused_flow212_arg(0.0, max(_flow213_fused_flow212_arg.plotSpan.x, _flow213_fused_flow212_arg.plotSpan.y), _flow213_fused_flow212_arg.resolution.y).x);
  }
  vec2 _cse0 = vec2(0.5);
  float _cse1 = (1.0 / max(font.pixelRatio, 0.0001));
  vec2 wireDistance = vec2(0.0);
  if (_guard0) {
    wireDistance = (((abs((fract(((hit.point.xz / spacing) + _cse0)) - _cse0)) * spacing) / footprint) * _cse1);
  }
  vec2 separation = vec2(0.0);
  if (_guard0) {
    separation = ((spacing / footprint) * _cse1);
  }
  float wire = 0.0;
  if (_guard0) {
    wire = max((distanceCoverage(wireDistance.x, _flow213_fused_flow212_arg.appearance.z) * smoothstep(2.0, 6.0, separation.x)), (distanceCoverage(wireDistance.y, _flow213_fused_flow212_arg.appearance.z) * smoothstep(2.0, 6.0, separation.y)));
  }
  float contourDistance = (((abs((fract(((hit.point.y / _flow213_fused_flow212_arg.surfaceRender.z) + 0.5)) - 0.5)) * _flow213_fused_flow212_arg.surfaceRender.z) / valueRate) * _cse1);
  float contours = 0.0;
  if (_guard0) {
    contours = (distanceCoverage(contourDistance, _flow213_fused_flow212_arg.appearance.z) * smoothstep(2.0, 6.0, ((_flow213_fused_flow212_arg.surfaceRender.z / valueRate) * _cse1)));
  }
  vec4 result = vec4(0.0);
  if (hit.valid) {
    float t = ((hit.point.y - _flow213_fused_flow212_arg.surfaceRange.x) / (_flow213_fused_flow212_arg.surfaceRange.y - _flow213_fused_flow212_arg.surfaceRange.x));
    vec3 ink = colorMap(t, _f2u(_flow213_fused_flow212_arg.surfaceRender.x));
    if (((_flow213_fused_flow212_arg.view3d != 0u) && ((_flow213_fused_flow212_arg.surfaceFlags & 1u) != 0u))) {
      float h = max(0.00001, (max(footprint.x, footprint.y) * 0.25));
      float left = heightField((hit.point.x - h), hit.point.z);
      float right = heightField((hit.point.x + h), hit.point.z);
      float before = heightField(hit.point.x, (hit.point.z - h));
      float after = heightField(hit.point.x, (hit.point.z + h));
      float _sel4 = 0.0;
      bool _gv0 = (abs(left) < 1000000000000000000.0);
      if ((_gv0 && (abs(right) < 1000000000000000000.0))) {
        _sel4 = ((right - left) / (2.0 * h));
      } else {
        _sel4 = mix(mix(0.0, ((hit.point.y - left) / h), _gv0), ((right - hit.point.y) / h), (abs(right) < 1000000000000000000.0));
      }
      float dx = _sel4;
      float _sel5 = 0.0;
      bool _gv1 = (abs(before) < 1000000000000000000.0);
      if ((_gv1 && (abs(after) < 1000000000000000000.0))) {
        _sel5 = ((after - before) / (2.0 * h));
      } else {
        _sel5 = mix(mix(0.0, ((hit.point.y - before) / h), _gv1), ((after - hit.point.y) / h), (abs(after) < 1000000000000000000.0));
      }
      float dz = _sel5;
      vec3 tx = cameraVector_flow213_fused_flow212_arg(vec3(1.0, dx, 0.0));
      vec3 tz = cameraVector_flow213_fused_flow212_arg(vec3(0.0, dz, 1.0));
      vec3 crossNormal = cross((tz / max(max(max(abs(tz.x), abs(tz.y)), abs(tz.z)), 1e-20)), (tx / max(max(max(abs(tx.x), abs(tx.y)), abs(tx.z)), 1e-20)));
      float normalLength = length(crossNormal);
      vec3 normal = mix(vec3(0.0, 0.0, 1.0), (crossNormal / normalLength), bvec3((normalLength > 1e-12)));
      normal = mix(normal, (-normal), bvec3((normal.z < 0.0)));
      float diffuse = max(0.0, dot(normal, normalize(vec3(-0.4, 0.7, 1.0))));
      float specular = (pow(max(0.0, dot(normal, normalize(vec3(-0.2, 0.35, 1.0)))), 32.0) * 0.16);
      ink = ((ink * (0.4 + (diffuse * 0.6))) + vec3(specular));
    }
    float lines = max(mix(0.0, wire, ((_flow213_fused_flow212_arg.surfaceFlags & 2u) != 0u)), mix(0.0, contours, ((_flow213_fused_flow212_arg.surfaceFlags & 4u) != 0u)));
    bool filled = ((_flow213_fused_flow212_arg.surfaceFlags & 16u) != 0u);
    ink = mix(ink, mix(ink, vec3(0.12, 0.16, 0.22), (lines * 0.65)), bvec3(filled));
    result = vec4(ink, (_flow213_fused_flow212_arg.surfaceRender.y * mix(lines, 1.0, filled)));
  }
  return result;
}

vec4 _flow213_fused(vec2 _flow202_input) {
  _flow213_fused_flow212_arg = PlotUniforms(u.resolution, u.plotCenter, u.plotSpan, u.plotRotation, u.rotationBasis, u.plotPan, u.plotBlend, u.appearance, u.decorations, u.labelStyle, u.decorationOpacity, u.model, u.inverseModel, u.axesModel, u.inverseAxesModel, u.sceneOpacity, u.cameraLens, u.plotCenterZ, u.probe, u.parameterFocusSeed, u.view3d, u.parameterBounds, u.parameterMode, u.curveQuality, u.curvePattern, u.curveTiles, u.surfaceBounds, u.surfaceDomainMode, u.surfaceRange, u.surfaceHeight, u.surfaceDepth, u.surfaceRender, u.surfaceFlags);
  vec2 _flow203_local = (u.plotCenter + ((_flow202_input - vec2(0.5)) * u.plotSpan));
  vec3 _flow214_part = vec3(_flow203_local.x, heightField(_flow203_local.x, _flow203_local.y), _flow203_local.y);
  float _flow215_part = 0.0;
  bool _flow216_part = false;
  bool _gv0 = (u.view3d != 0u);
  if (_gv0) {
    SurfaceHit _flow219_whole = surfaceHit_heightField_flow213_fused_flow212_arg(_flow202_input);
    vec3 _flow220_copy = _flow219_whole.point;
    float _flow221_copy = _flow219_whole.depth;
    bool _flow222_copy = _flow219_whole.valid;
    _flow214_part = _flow220_copy;
    _flow215_part = _flow221_copy;
    _flow216_part = _flow222_copy;
  } else {
    _flow216_part = ((abs(_flow214_part.y) < 1000000000000000000.0) && surfaceInside_flow213_fused_flow212_arg(_flow203_local));
  }
  vec4 _flow205_local = surfaceMaterial_heightField_flow213_fused_flow212_arg(SurfaceHit(_flow214_part, _flow215_part, _flow216_part));
  vec3 _flow206_local = vec3(0.965, 0.973, 0.985);
  vec3 _flow207_local = vec3(0.0);
  vec4 _flow208_local = vec4(0.0);
  if (_gv0) {
    SpatialDecor _sel12 = spatialBackground(_flow202_input, axesUniforms_flow213_fused_flow212_arg());
    vec3 _flow217_part = _sel12.color;
    vec3 _flow218_part = _sel12.labels;
    _flow206_local = _flow217_part;
    _flow207_local = _flow218_part;
  } else {
    _flow208_local = (axes2D(_flow202_input, PlotUniforms_as_PlotViewport_flow213_fused_flow212_arg(), 122) * u.sceneOpacity.x);
  }
  _flow206_local = mix(_flow206_local, _flow205_local.xyz, (_flow205_local.w * u.sceneOpacity.y));
  bool _ifc0 = (u.view3d == 0u);
  _flow206_local = mix(_flow206_local, mix(_flow206_local, vec3(0.39, 0.43, 0.49), _flow208_local.x), bvec3(_ifc0));
  _flow207_local = mix(_flow207_local, _flow208_local.yzw, bvec3(_ifc0));
  vec3 _flow210_local = labelColor(_flow206_local, _flow207_local);
  return vec4(mix(_flow210_local, surfaceColorBar_flow213_fused_flow212_arg(_flow210_local, _flow202_input), u.sceneOpacity.y), 1.0);
}
in vec2 uv;
layout(location = 0) out vec4 _ret;

void main() {
  _ret = _flow213_fused(uv);
}
`,blocks:{u:"u_block_",font:"font_block_"},samplers:{glyphAtlas:null},data:["heights"]},buildSpatialLabels:{fragment:`#version 300 es
precision highp float;
precision highp int;

struct NumberFormat {
  float value;
  bool negative;
  bool scientific;
  int decimals;
  int digits;
  int exponent;
  int length;
};

struct PlotViewport {
  vec2 resolution;
  vec2 plotCenter;
  vec2 plotSpan;
  vec2 plotRotation;
  vec4 rotationBasis;
  vec2 plotPan;
  float plotBlend;
  vec4 appearance;
  uint decorations;
  vec4 labelStyle;
  vec3 decorationOpacity;
};

struct PlotUniforms {
  vec2 resolution;
  vec2 plotCenter;
  vec2 plotSpan;
  vec2 plotRotation;
  vec4 rotationBasis;
  vec2 plotPan;
  float plotBlend;
  vec4 appearance;
  uint decorations;
  vec4 labelStyle;
  vec3 decorationOpacity;
  mat4 model;
  mat4 inverseModel;
  mat4 axesModel;
  mat4 inverseAxesModel;
  vec2 sceneOpacity;
  vec2 cameraLens;
  float plotCenterZ;
  float probe;
  float parameterFocusSeed;
  uint view3d;
  vec2 parameterBounds;
  uint parameterMode;
  uvec2 curveQuality;
  vec4 curvePattern;
  uvec4 curveTiles;
  vec4 surfaceBounds;
  uint surfaceDomainMode;
  vec2 surfaceRange;
  vec2 surfaceHeight;
  vec2 surfaceDepth;
  vec4 surfaceRender;
  uint surfaceFlags;
};

struct Uniforms {
  vec2 resolution;
  vec2 plotCenter;
  vec2 plotSpan;
  vec2 plotRotation;
  vec4 rotationBasis;
  vec2 plotPan;
  float plotBlend;
  vec4 appearance;
  uint decorations;
  vec4 labelStyle;
  vec3 decorationOpacity;
  mat4 model;
  mat4 inverseModel;
  mat4 axesModel;
  mat4 inverseAxesModel;
  vec2 sceneOpacity;
  vec2 cameraLens;
  float plotCenterZ;
  float probe;
  float parameterFocusSeed;
  uint view3d;
  vec2 parameterBounds;
  uint parameterMode;
  uvec2 curveQuality;
  vec4 curvePattern;
  uvec4 curveTiles;
  vec4 surfaceBounds;
  uint surfaceDomainMode;
  vec2 surfaceRange;
  vec2 surfaceHeight;
  vec2 surfaceDepth;
  vec4 surfaceRender;
  uint surfaceFlags;
  float gridXMin;
  float gridXMax;
  float gridZMin;
  float gridZMax;
  float gridRows;
  float gridColumns;
  float gridCount;
  float heightScale;
  float heightOffset;
};
PlotUniforms buildSpatialLabels_i4a1;
layout(std140) uniform u_block_ {
  Uniforms u;
};
int _irem(int a, int b) {
  int d = (b == 0 || (a == int(0x80000000u) && b == -1)) ? 1 : b;
  return a - (a / d) * d;
}

int _f2i(float x) {
  return int(mix(clamp(x, -2147483648.0, 2147483520.0), 0.0, isnan(x)));
}
float _smoothstep_f32(float lo, float hi, float x) {
  return ((lo == hi) ? float((x > lo)) : smoothstep(lo, hi, x));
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

float coarseTickOpacity(float value, vec3 levels) {
  float multiple = (value / levels.x);
  return mix((1.0 - levels.z), 1.0, (abs((multiple - floor((multiple + 0.5)))) < 0.001));
}

vec3 basisVector_buildSpatialLabels_i4a1(vec3 p) {
  vec2 span = max(buildSpatialLabels_i4a1.plotSpan, vec2(0.00001));
  vec3 q = (p / vec3(span, max(span.x, span.y)));
  vec4 basis = buildSpatialLabels_i4a1.rotationBasis;
  float horizontal = ((q.x * basis.y) + (q.z * basis.x));
  float depth = (((-q.x) * basis.x) + (q.z * basis.y));
  return vec3(horizontal, ((q.y * basis.w) - (depth * basis.z)), ((q.y * basis.z) + (depth * basis.w)));
}

vec3 cameraPoint_buildSpatialLabels_i4a1(vec3 p) {
  return basisVector_buildSpatialLabels_i4a1(((buildSpatialLabels_i4a1.model * vec4(p, 1.0)).xyz - vec3(buildSpatialLabels_i4a1.plotCenter, buildSpatialLabels_i4a1.plotCenterZ)));
}

vec3 cameraVector_buildSpatialLabels_i4a1(vec3 p) {
  return basisVector_buildSpatialLabels_i4a1((buildSpatialLabels_i4a1.model * vec4(p, 0.0)).xyz);
}

vec3 _spec2_homogeneous_buildSpatialLabels_i4a1(vec3 p) {
  vec2 size = max(buildSpatialLabels_i4a1.resolution, vec2(1.0));
  vec3 _sel9 = cameraPoint_buildSpatialLabels_i4a1(p);
  float w = mix(buildSpatialLabels_i4a1.cameraLens.y, (buildSpatialLabels_i4a1.cameraLens.y - _sel9.z), (buildSpatialLabels_i4a1.view3d == 2u));
  float focal = (1.0 / buildSpatialLabels_i4a1.cameraLens.x);
  return vec3((((vec2((_sel9.x / (size.x / size.y)), _sel9.y) * focal) + ((vec2(0.5) + buildSpatialLabels_i4a1.plotPan) * w)) * size), w);
}

vec2 project_buildSpatialLabels_i4a1(vec3 p) {
  vec3 h = _spec2_homogeneous_buildSpatialLabels_i4a1(p);
  return (h.xy / max(h.z, 0.101));
}

float cameraDistance_buildSpatialLabels_i4a1(vec3 p) {
  return (buildSpatialLabels_i4a1.cameraLens.y - cameraPoint_buildSpatialLabels_i4a1(p).z);
}

bool inFront_buildSpatialLabels_i4a1(vec3 p) {
  return ((buildSpatialLabels_i4a1.view3d != 2u) || (cameraDistance_buildSpatialLabels_i4a1(p) >= 0.101));
}

vec3 _spec3_homogeneous_buildSpatialLabels_i4a1(vec3 p) {
  vec2 size = max(buildSpatialLabels_i4a1.resolution, vec2(1.0));
  vec3 _sel10 = cameraVector_buildSpatialLabels_i4a1(p);
  float w = mix(0.0, (-_sel10.z), (buildSpatialLabels_i4a1.view3d == 2u));
  float focal = (1.0 / buildSpatialLabels_i4a1.cameraLens.x);
  return vec3((((vec2((_sel10.x / (size.x / size.y)), _sel10.y) * focal) + ((vec2(0.5) + buildSpatialLabels_i4a1.plotPan) * w)) * size), w);
}

float axisParameter_buildSpatialLabels_i4a1(vec2 pixel, vec3 axis) {
  vec3 origin = _spec2_homogeneous_buildSpatialLabels_i4a1(vec3(0.0));
  vec3 direction = _spec3_homogeneous_buildSpatialLabels_i4a1(axis);
  vec3 line = cross(origin, direction);
  vec2 foot = (pixel - ((line.xy * dot(line, vec3(pixel, 1.0))) / max(dot(line.xy, line.xy), 1e-20)));
  vec2 slope = (direction.xy - (foot * direction.z));
  return (dot(((foot * origin.z) - origin.xy), slope) / max(dot(slope, slope), 1e-20));
}

PlotViewport PlotUniforms_as_PlotViewport_buildSpatialLabels_i4a1() {
  return PlotViewport(buildSpatialLabels_i4a1.resolution, buildSpatialLabels_i4a1.plotCenter, buildSpatialLabels_i4a1.plotSpan, buildSpatialLabels_i4a1.plotRotation, buildSpatialLabels_i4a1.rotationBasis, buildSpatialLabels_i4a1.plotPan, buildSpatialLabels_i4a1.plotBlend, buildSpatialLabels_i4a1.appearance, buildSpatialLabels_i4a1.decorations, buildSpatialLabels_i4a1.labelStyle, buildSpatialLabels_i4a1.decorationOpacity);
}

vec3 spatialLevels_buildSpatialLabels_i4a1(vec3 axis) {
  float center = axisParameter_buildSpatialLabels_i4a1((max(buildSpatialLabels_i4a1.resolution, vec2(1.0)) * 0.5), axis);
  float span = max(buildSpatialLabels_i4a1.plotSpan.x, buildSpatialLabels_i4a1.plotSpan.y);
  float h = (span * 0.001);
  vec2 tangent = ((project_buildSpatialLabels_i4a1((axis * (center + h))) - project_buildSpatialLabels_i4a1((axis * (center - h)))) / (2.0 * h));
  float pixels = max((length(tangent) * span), 1.0);
  bool horizontal = (abs(tangent.x) >= (abs(tangent.y) * 0.7));
  PlotViewport _i3a4 = PlotUniforms_as_PlotViewport_buildSpatialLabels_i4a1();
  float _i3_size = _i3a4.appearance.w;
  float _i3_rough = (((span * _i3_size) * 4.0) / max(pixels, 1.0));
  float _lc0 = (span * 0.5);
  float _i3_width = max(numberWidth((center - _lc0), _i3_rough, _i3_size), numberWidth((center + _lc0), _i3_rough, _i3_size));
  float _i3_gap = mix((_i3_size * 2.6), max((_i3_size * 3.5), (_i3_width + (_i3_size * 1.3))), horizontal);
  vec3 _i3ret = tickLevels(((span * _i3_gap) / max((pixels * _i3a4.labelStyle.x), 1.0)));
  return _i3ret;
}

PlotUniforms _flow235_fused() {
  return PlotUniforms(u.resolution, u.plotCenter, u.plotSpan, u.plotRotation, u.rotationBasis, u.plotPan, u.plotBlend, u.appearance, u.decorations, u.labelStyle, u.decorationOpacity, u.axesModel, u.inverseAxesModel, u.axesModel, u.inverseAxesModel, u.sceneOpacity, u.cameraLens, u.plotCenterZ, u.probe, u.parameterFocusSeed, u.view3d, u.parameterBounds, u.parameterMode, u.curveQuality, u.curvePattern, u.curveTiles, u.surfaceBounds, u.surfaceDomainMode, u.surfaceRange, u.surfaceHeight, u.surfaceDepth, u.surfaceRender, u.surfaceFlags);
}

vec2 _flow328_shared(vec2 _flow325_input, vec2 _flow326_input, float _flow327_input) {
  return ((_flow325_input + (_flow326_input * ((_flow327_input * 0.95) + 6.0))) + vec2(0.0, (_flow327_input * 0.65)));
}

float _flow340_shared(float _flow334_input, float _flow335_input, float _flow336_input, float _flow337_input, float _flow338_input, float _flow339_input) {
  float _cse0 = (_flow335_input * 0.5);
  return min(min(((_flow334_input - _cse0) - 3.0), (((_flow336_input - _flow334_input) - _cse0) - 3.0)), min((_flow337_input - (_flow338_input * 1.5)), (_flow339_input - _flow337_input)));
}
layout(location = 0) out uvec4 _ret;

void main() {
  vec4 position = gl_FragCoord;
  buildSpatialLabels_i4a1 = _flow235_fused();
  vec4 _i4ret = vec4(0.0);
  int _i4_row = _f2i(position.y);
  int _i4_column = _f2i(position.x);
  vec2 _i4_size = max(buildSpatialLabels_i4a1.resolution, vec2(1.0));
  vec4 _cse0 = vec4(0.0);
  vec3 _cse1 = vec3(1.0, 0.0, 0.0);
  vec3 _cse2 = vec3(0.0, 1.0, 0.0);
  vec3 _cse3 = vec3(0.0, 0.0, 1.0);
  if ((_i4_row >= 36)) {
    if ((_i4_column >= 3)) {
      _i4ret = _cse0;
    } else {
      vec3 _i4_axis = mix(mix(_cse3, _cse2, bvec3((_i4_column == 1))), _cse1, bvec3((_i4_column == 0)));
      if ((_i4_row == 37)) {
        _i4ret = vec4(spatialLevels_buildSpatialLabels_i4a1(_i4_axis), 1.0);
      } else {
        vec2 _i4_edge = mix(vec2((_i4_size.x - 30.0), (_i4_size.y * 0.5)), vec2((_i4_size.x * 0.5), (_i4_size.y - 30.0)), bvec2((_i4_column == 1)));
        vec3 _i4_world = (_i4_axis * axisParameter_buildSpatialLabels_i4a1(_i4_edge, _i4_axis));
        vec2 _cse4 = vec2(18.0);
        vec2 _i4_at = clamp((project_buildSpatialLabels_i4a1(_i4_world) + vec2(10.0, 18.0)), _cse4, (_i4_size - _cse4));
        _i4ret = vec4(_i4_at, float((120 + _i4_column)), mix(0.0, 1.0, inFront_buildSpatialLabels_i4a1(_i4_world)));
      }
    }
  } else {
    int _i4_axisIndex = (_i4_row / 12);
    int _i4_candidate = _irem((_i4_row / 2), 6);
    vec3 _i4_axis_1 = mix(mix(_cse3, _cse2, bvec3((_i4_axisIndex == 1))), _cse1, bvec3((_i4_axisIndex == 0)));
    vec3 _cse5 = vec3(0.0);
    vec3 _i4_originH = _spec2_homogeneous_buildSpatialLabels_i4a1(_cse5);
    vec3 _i4_axisLine = cross(_i4_originH, _spec3_homogeneous_buildSpatialLabels_i4a1(_i4_axis_1));
    float _i4_magnitude = length(_i4_axisLine.xy);
    if ((_i4_magnitude <= 1e-12)) {
      _i4ret = _cse0;
    } else {
      vec2 _i4_normal = (_i4_axisLine.xy / _i4_magnitude);
      float _gv0 = (-_i4_normal.x);
      vec2 _i4_tangent = vec2(_i4_normal.y, _gv0);
      float _i4_extent = dot(abs(_i4_tangent), _i4_size);
      float _i4_low = (min(0.0, (_i4_normal.y * _i4_size.x)) + min(0.0, (_gv0 * _i4_size.y)));
      float _i4_along = (_i4_low + ((position.x / float(buildSpatialLabels_i4a1.curveTiles.w)) * _i4_extent));
      vec2 _i4_foot = ((_i4_tangent * _i4_along) - (_i4_normal * (_i4_axisLine.z / _i4_magnitude)));
      vec3 _i4_levels = spatialLevels_buildSpatialLabels_i4a1(_i4_axis_1);
      bool _gv1 = (_i4_candidate < 3);
      float _i4_stride = mix(_i4_levels.y, _i4_levels.x, _gv1);
      float _i4_nearest = (floor(((axisParameter_buildSpatialLabels_i4a1(_i4_foot, _i4_axis_1) / _i4_stride) + 0.5)) * _i4_stride);
      float _i4_t = (_i4_nearest + (float((_irem(_i4_candidate, 3) - 1)) * _i4_stride));
      vec3 _i4_world_1 = (_i4_axis_1 * _i4_t);
      if ((inFront_buildSpatialLabels_i4a1(_i4_world_1) == false)) {
        _i4ret = _cse0;
      } else {
        vec2 _i4_at_1 = project_buildSpatialLabels_i4a1(_i4_world_1);
        float _i4_fontSize = buildSpatialLabels_i4a1.appearance.w;
        float _i4_sign = mix(mix(1.0, -1.0, (_i4_normal.y > 0.0)), mix(1.0, -1.0, (_i4_normal.x > 0.0)), (_i4_axis_1.y > 0.0));
        vec2 _i4_outward = (_i4_normal * _i4_sign);
        if ((_irem(_i4_row, 2) == 0)) {
          _i4ret = vec4(_i4_at_1, _i4_outward);
        } else {
          vec2 _i4_anchor = _flow328_shared(_i4_at_1, _i4_outward, _i4_fontSize);
          float _i4_width = numberWidth(_i4_t, _i4_levels.x, _i4_fontSize);
          vec2 _i4_before = project_buildSpatialLabels_i4a1((_i4_axis_1 * (_i4_t - _i4_stride)));
          vec2 _i4_after = project_buildSpatialLabels_i4a1((_i4_axis_1 * (_i4_t + _i4_stride)));
          vec2 _i4_separation = min(abs((_i4_at_1 - _i4_before)), abs((_i4_after - _i4_at_1)));
          float _gv2 = (_i4_width + _i4_fontSize);
          float _gv3 = ((_i4_fontSize * 1.8) + 6.0);
          float _i4_fit = smoothstep(0.85, 1.15, max((_i4_separation.x / _gv2), (_i4_separation.y / _gv3)));
          float _sel6;
          if (_gv1) {
            _sel6 = tickOpacity(_i4_t, _i4_levels);
          } else {
            _sel6 = coarseTickOpacity(_i4_t, _i4_levels);
          }
          float _i4_visibility = (_sel6 * _i4_fit);
          float _i4_room = _flow340_shared(_i4_anchor.x, _i4_width, _i4_size.x, _i4_anchor.y, _i4_fontSize, _i4_size.y);
          bool _i4_zero = (abs(_i4_t) <= (_i4_levels.x * 0.001));
          float _sel7;
          if (_i4_zero) {
            _sel7 = mix(0.0, 1.0, (_i4_axis_1.x > 0.0));
          } else {
            _sel7 = _smoothstep_f32((_i4_fontSize * 2.0), (_i4_fontSize * 4.0), length((_i4_at_1 - project_buildSpatialLabels_i4a1(_cse5))));
          }
          float _i4_crossing = _sel7;
          float _i4_priority = 1.0;
          if ((_i4_axisIndex == 2)) {
            vec2 _i4_origin = project_buildSpatialLabels_i4a1(_cse5);
            vec3 _i4_xDirection = _spec3_homogeneous_buildSpatialLabels_i4a1(_cse1);
            vec3 _i4_zDirection = _spec3_homogeneous_buildSpatialLabels_i4a1(_cse3);
            vec2 _cse6 = vec2(1e-12);
            vec2 _i4_xTangent = normalize(((_i4_xDirection.xy - (_i4_origin * _i4_xDirection.z)) + _cse6));
            vec2 _i4_zTangent = normalize(((_i4_zDirection.xy - (_i4_origin * _i4_zDirection.z)) + _cse6));
            _i4_priority = smoothstep(0.08, 0.25, abs(((_i4_xTangent.x * _i4_zTangent.y) - (_i4_xTangent.y * _i4_zTangent.x))));
          }
          _i4ret = vec4(_i4_t, _i4_levels.x, _i4_visibility, (((_i4_visibility * smoothstep(0.0, 6.0, _i4_room)) * _i4_crossing) * _i4_priority));
        }
      }
    }
  }
  _ret = floatBitsToUint(_i4ret);
}
`,blocks:{u:"u_block_"},samplers:{}},drawLayer:{fragment:`#version 300 es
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

struct PlotUniforms {
  vec2 resolution;
  vec2 plotCenter;
  vec2 plotSpan;
  vec2 plotRotation;
  vec4 rotationBasis;
  vec2 plotPan;
  float plotBlend;
  vec4 appearance;
  uint decorations;
  vec4 labelStyle;
  vec3 decorationOpacity;
  mat4 model;
  mat4 inverseModel;
  mat4 axesModel;
  mat4 inverseAxesModel;
  vec2 sceneOpacity;
  vec2 cameraLens;
  float plotCenterZ;
  float probe;
  float parameterFocusSeed;
  uint view3d;
  vec2 parameterBounds;
  uint parameterMode;
  uvec2 curveQuality;
  vec4 curvePattern;
  uvec4 curveTiles;
  vec4 surfaceBounds;
  uint surfaceDomainMode;
  vec2 surfaceRange;
  vec2 surfaceHeight;
  vec2 surfaceDepth;
  vec4 surfaceRender;
  uint surfaceFlags;
};

struct ViewRay {
  vec3 origin;
  vec3 direction;
};

struct SurfaceHit {
  vec3 point;
  float depth;
  bool valid;
};

struct SceneLayer {
  vec4 color;
  vec4 depth;
};

struct SceneMaterial {
  vec4 ink;
  float bias;
};

struct Uniforms {
  vec2 resolution;
  vec2 plotCenter;
  vec2 plotSpan;
  vec2 plotRotation;
  vec4 rotationBasis;
  vec2 plotPan;
  float plotBlend;
  vec4 appearance;
  uint decorations;
  vec4 labelStyle;
  vec3 decorationOpacity;
  mat4 model;
  mat4 inverseModel;
  mat4 axesModel;
  mat4 inverseAxesModel;
  vec2 sceneOpacity;
  vec2 cameraLens;
  float plotCenterZ;
  float probe;
  float parameterFocusSeed;
  uint view3d;
  vec2 parameterBounds;
  uint parameterMode;
  uvec2 curveQuality;
  vec4 curvePattern;
  uvec4 curveTiles;
  vec4 surfaceBounds;
  uint surfaceDomainMode;
  vec2 surfaceRange;
  vec2 surfaceHeight;
  vec2 surfaceDepth;
  vec4 surfaceRender;
  uint surfaceFlags;
  float gridXMin;
  float gridXMax;
  float gridZMin;
  float gridZMax;
  float gridRows;
  float gridColumns;
  float gridCount;
  float heightScale;
  float heightOffset;
};
SurfaceHit sceneSurface_heightField_hit;
layout(std140) uniform u_block_ {
  Uniforms u;
};

uniform highp sampler2D heights;

layout(std140) uniform sceneMaterial_block_ {
  SceneMaterial sceneMaterial;
};

layout(std140) uniform font_block_ {
  FontUniforms font;
};
float _sfetch(highp sampler2D t, int i) {
  int w = textureSize(t, 0).x;
  return texelFetch(t, ivec2(i % w, i / w), 0).r;
}
uint _udiv(uint a, uint b) {
  return a / max(b, 1u);
}

int _f2i(float x) {
  return int(mix(clamp(x, -2147483648.0, 2147483520.0), 0.0, isnan(x)));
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

float distanceCoverage(float distance_, float width) {
  if ((width <= 0.0)) {
    return 0.0;
  }
  float aa = ((1.0 / max(font.pixelRatio, 0.0001)) * 0.5);
  float _cse0 = (width * 0.5);
  return (1.0 - _smoothstep_f32(max(0.0, (_cse0 - aa)), (_cse0 + aa), distance_));
}

vec3 basisVector(vec3 p, PlotUniforms typeplot_shared_u_5) {
  vec2 span = max(typeplot_shared_u_5.plotSpan, vec2(0.00001));
  vec3 q = (p / vec3(span, max(span.x, span.y)));
  vec4 basis = typeplot_shared_u_5.rotationBasis;
  float horizontal = ((q.x * basis.y) + (q.z * basis.x));
  float depth = (((-q.x) * basis.x) + (q.z * basis.y));
  return vec3(horizontal, ((q.y * basis.w) - (depth * basis.z)), ((q.y * basis.z) + (depth * basis.w)));
}

vec3 cameraPoint(vec3 p, PlotUniforms typeplot_shared_u_6) {
  return basisVector(((typeplot_shared_u_6.model * vec4(p, 1.0)).xyz - vec3(typeplot_shared_u_6.plotCenter, typeplot_shared_u_6.plotCenterZ)), typeplot_shared_u_6);
}

vec3 cameraVector(vec3 p, PlotUniforms typeplot_shared_u_7) {
  return basisVector((typeplot_shared_u_7.model * vec4(p, 0.0)).xyz, typeplot_shared_u_7);
}

vec3 inverseCamera(vec3 p, PlotUniforms typeplot_shared_u_9) {
  vec4 basis = typeplot_shared_u_9.rotationBasis;
  float y = ((p.y * basis.w) + (p.z * basis.z));
  float depth = (((-p.y) * basis.z) + (p.z * basis.w));
  vec3 q = vec3(((p.x * basis.y) - (depth * basis.x)), y, ((p.x * basis.x) + (depth * basis.y)));
  return (typeplot_shared_u_9.inverseModel * vec4((q * vec3(typeplot_shared_u_9.plotSpan, max(typeplot_shared_u_9.plotSpan.x, typeplot_shared_u_9.plotSpan.y))), 0.0)).xyz;
}

vec3 _spec2_homogeneous(vec3 p, PlotUniforms typeplot_shared_u_10) {
  vec2 size = max(typeplot_shared_u_10.resolution, vec2(1.0));
  vec3 _sel9 = cameraPoint(p, typeplot_shared_u_10);
  float w = mix(typeplot_shared_u_10.cameraLens.y, (typeplot_shared_u_10.cameraLens.y - _sel9.z), (typeplot_shared_u_10.view3d == 2u));
  float focal = (1.0 / typeplot_shared_u_10.cameraLens.x);
  return vec3((((vec2((_sel9.x / (size.x / size.y)), _sel9.y) * focal) + ((vec2(0.5) + typeplot_shared_u_10.plotPan) * w)) * size), w);
}

vec2 project(vec3 p, PlotUniforms typeplot_shared_u_11) {
  vec3 h = _spec2_homogeneous(p, typeplot_shared_u_11);
  return (h.xy / max(h.z, 0.101));
}

float cameraDistance(vec3 p, PlotUniforms typeplot_shared_u_12) {
  return (typeplot_shared_u_12.cameraLens.y - cameraPoint(p, typeplot_shared_u_12).z);
}

ViewRay viewRay(vec2 uv, PlotUniforms typeplot_shared_u_14) {
  vec2 screen = ((uv - vec2(0.5)) - typeplot_shared_u_14.plotPan);
  vec2 size = max(typeplot_shared_u_14.resolution, vec2(1.0));
  vec2 cameraXY = (vec2((screen.x * (size.x / size.y)), screen.y) * typeplot_shared_u_14.cameraLens.x);
  bool _cse0 = (typeplot_shared_u_14.view3d == 2u);
  vec3 origin = mix(vec3((cameraXY * typeplot_shared_u_14.cameraLens.y), typeplot_shared_u_14.cameraLens.y), vec3(0.0, 0.0, typeplot_shared_u_14.cameraLens.y), bvec3(_cse0));
  vec3 direction = mix(vec3(0.0, 0.0, -1.0), vec3(cameraXY, -1.0), bvec3(_cse0));
  return ViewRay((inverseCamera(origin, typeplot_shared_u_14) + (typeplot_shared_u_14.inverseModel * vec4(typeplot_shared_u_14.plotCenter, typeplot_shared_u_14.plotCenterZ, 1.0)).xyz), inverseCamera(direction, typeplot_shared_u_14));
}

bool surfaceInside(vec2 p, PlotUniforms typeplot_shared_u_24) {
  return ((((((typeplot_shared_u_24.surfaceDomainMode & 1u) == 0u) || (p.x >= typeplot_shared_u_24.surfaceBounds.x)) && (((typeplot_shared_u_24.surfaceDomainMode & 2u) == 0u) || (p.x <= typeplot_shared_u_24.surfaceBounds.z))) && (((typeplot_shared_u_24.surfaceDomainMode & 4u) == 0u) || (p.y >= typeplot_shared_u_24.surfaceBounds.y))) && (((typeplot_shared_u_24.surfaceDomainMode & 8u) == 0u) || (p.y <= typeplot_shared_u_24.surfaceBounds.w)));
}

SceneLayer sceneLayer(vec4 color, float depth) {
  float _i5a0 = (depth + sceneMaterial.bias);
  uint _i5_bits = floatBitsToUint(_i5a0);
  vec4 _i5ret = (vec4(float((_i5_bits & 255u)), float(((_i5_bits >> 8u) & 255u)), float(((_i5_bits >> 16u) & 255u)), float((_i5_bits >> 24u))) / 255.0);
  return SceneLayer(color, _i5ret);
}

float heightField(float x, float z) {
  float _i0a2 = u.gridXMin;
  float _i0a3 = u.gridXMax;
  float _i0a4 = u.gridZMin;
  float _i0a5 = u.gridZMax;
  float _i0a6 = u.gridRows;
  float _i0a7 = u.gridColumns;
  float _i0a8 = u.gridCount;
  float _i0a9 = u.heightScale;
  float _i0a10 = u.heightOffset;
  float _i0ret = 0.0;
  if ((((((((_i0a7 >= 2.0) && (_i0a7 <= 4194304.0)) && (_i0a6 >= 2.0)) && (_i0a6 <= 4194304.0)) && (_i0a8 >= 4.0)) && (_i0a8 <= 4194304.0)) == false)) {
    _i0ret = 100000000000000000000.0;
  } else {
    uint _i0_columns = _f2u(_i0a7);
    uint _i0_rows = _f2u(_i0a6);
    if (((((((_i0_columns < 2u) || (_i0_rows < 2u)) || (_i0_columns > 4194304u)) || (_i0_rows > 4194304u)) || (_i0_columns > _udiv(_f2u(_i0a8), _i0_rows))) || (((_i0a3 > _i0a2) && (_i0a5 > _i0a4)) == false))) {
      _i0ret = 100000000000000000000.0;
    } else {
      vec2 _i0_fraction = vec2(((x - _i0a2) / (_i0a3 - _i0a2)), ((z - _i0a4) / (_i0a5 - _i0a4)));
      if ((any(lessThan(_i0_fraction, vec2(0.0))) || any(greaterThan(_i0_fraction, vec2(1.0))))) {
        _i0ret = 100000000000000000000.0;
      } else {
        uint _gv0 = (_i0_columns - 1u);
        uint _gv1 = (_i0_rows - 1u);
        vec2 _i0_coordinate = (_i0_fraction * vec2(float(_gv0), float(_gv1)));
        uvec2 _i0_low = _f2u(floor(_i0_coordinate));
        uvec2 _i0_high = min((_i0_low + uvec2(1u)), uvec2(_gv0, _gv1));
        vec2 _i0_t = fract(_i0_coordinate);
        uint _gv2 = (_i0_low.y * _i0_columns);
        float _i0_a = _sfetch(heights, int((_gv2 + _i0_low.x)));
        float _i0_b = _sfetch(heights, int((_gv2 + _i0_high.x)));
        uint _gv3 = (_i0_high.y * _i0_columns);
        float _i0_c = _sfetch(heights, int((_gv3 + _i0_low.x)));
        float _i0_d = _sfetch(heights, int((_gv3 + _i0_high.x)));
        if ((((((abs(_i0_a) < 1000000000000000000.0) && (abs(_i0_b) < 1000000000000000000.0)) && (abs(_i0_c) < 1000000000000000000.0)) && (abs(_i0_d) < 1000000000000000000.0)) == false)) {
          _i0ret = 100000000000000000000.0;
        } else {
          _i0ret = ((mix(mix(_i0_a, _i0_b, _i0_t.x), mix(_i0_c, _i0_d, _i0_t.x), _i0_t.y) * _i0a9) + _i0a10);
        }
      }
    }
  }
  return _i0ret;
}

SurfaceHit surfaceHit_heightField(vec2 uv, PlotUniforms typeplot_shared_u_25) {
  float _licm0 = typeplot_shared_u_25.surfaceBounds.x;
  float _licm1 = typeplot_shared_u_25.surfaceBounds.y;
  float _licm2 = typeplot_shared_u_25.surfaceBounds.z;
  float _licm3 = typeplot_shared_u_25.surfaceBounds.w;
  uint _licm4 = typeplot_shared_u_25.surfaceDomainMode;
  ViewRay ray = viewRay(uv, typeplot_shared_u_25);
  float near = typeplot_shared_u_25.surfaceDepth.x;
  float far = typeplot_shared_u_25.surfaceDepth.y;
  SurfaceHit _cse0 = SurfaceHit(vec3(0.0), 0.0, false);
  for (int axis = 0; (axis < 2); axis = (axis + 1)) {
    bool _gv0 = (axis == 0);
    float origin = mix(ray.origin.z, ray.origin.x, _gv0);
    float direction = mix(ray.direction.z, ray.direction.x, _gv0);
    float lower = mix(_licm1, _licm0, _gv0);
    float upper = mix(_licm3, _licm2, _gv0);
    uint lowerFlag = (_gv0 ? 1u : 4u);
    uint upperFlag = (lowerFlag * 2u);
    if ((abs(direction) < 1e-20)) {
      if (((((_licm4 & lowerFlag) != 0u) && (origin < lower)) || (((_licm4 & upperFlag) != 0u) && (origin > upper)))) {
        return _cse0;
      }
    } else {
      if (((_licm4 & lowerFlag) != 0u)) {
        float at = ((lower - origin) / direction);
        bool _ifc0 = (direction > 0.0);
        near = mix(near, max(near, at), _ifc0);
        far = mix(min(far, at), far, _ifc0);
      }
      if (((_licm4 & upperFlag) != 0u)) {
        float at_1 = ((upper - origin) / direction);
        bool _ifc1 = (direction > 0.0);
        far = mix(far, min(far, at_1), _ifc1);
        near = mix(max(near, at_1), near, _ifc1);
      }
    }
  }
  if ((far < near)) {
    return _cse0;
  }
  float fullSpan = max((far - near), 0.000001);
  if (((typeplot_shared_u_25.surfaceFlags & 96u) != 0u)) {
    float lower_1 = (typeplot_shared_u_25.surfaceHeight.x - max(1e-7, (abs(typeplot_shared_u_25.surfaceHeight.x) * 0.000001)));
    float upper_1 = (typeplot_shared_u_25.surfaceHeight.y + max(1e-7, (abs(typeplot_shared_u_25.surfaceHeight.y) * 0.000001)));
    bool _cse1 = ((typeplot_shared_u_25.surfaceFlags & 32u) != 0u);
    bool _cse2 = ((typeplot_shared_u_25.surfaceFlags & 64u) != 0u);
    if ((abs(ray.direction.y) < 1e-20)) {
      if (((_cse1 && (ray.origin.y < lower_1)) || (_cse2 && (ray.origin.y > upper_1)))) {
        return _cse0;
      }
    } else {
      if (_cse1) {
        float at_2 = ((lower_1 - ray.origin.y) / ray.direction.y);
        bool _ifc2 = (ray.direction.y > 0.0);
        near = mix(near, max(near, at_2), _ifc2);
        far = mix(min(far, at_2), far, _ifc2);
      }
      if (_cse2) {
        float at_3 = ((upper_1 - ray.origin.y) / ray.direction.y);
        bool _ifc3 = (ray.direction.y > 0.0);
        far = mix(far, min(far, at_3), _ifc3);
        near = mix(max(near, at_3), near, _ifc3);
      }
    }
  }
  if ((far < near)) {
    return _cse0;
  }
  float previous = near;
  vec3 first = (ray.origin + (ray.direction * near));
  float before = (first.y - heightField(first.x, first.z));
  float _cse3 = max(typeplot_shared_u_25.resolution.x, typeplot_shared_u_25.resolution.y);
  float automatic = clamp(ceil((_cse3 * 0.125)), 32.0, 256.0);
  uint count = max(1u, _f2u(ceil(((float(max(_f2u(automatic), typeplot_shared_u_25.curveQuality.x)) * (far - near)) / fullSpan))));
  float tolerance = max(0.000001, ((min(typeplot_shared_u_25.plotSpan.x, typeplot_shared_u_25.plotSpan.y) / _cse3) * 0.01));
  vec2 _cse4 = (uv * max(typeplot_shared_u_25.resolution, vec2(1.0)));
  for (uint i = 1u; (i <= count); i = (i + 1u)) {
    float at_4 = mix(near, far, (float(i) / float(count)));
    vec3 p = (ray.origin + (ray.direction * at_4));
    float value = (p.y - heightField(p.x, p.z));
    float bracketEnd = at_4;
    float bracketValue = value;
    if ((((abs(value) < 1000000000000000000.0) && (abs(before) < 1000000000000000000.0)) && ((value >= 0.0) == (before >= 0.0)))) {
      float middle = ((previous + at_4) * 0.5);
      vec3 point = (ray.origin + (ray.direction * middle));
      float midValue = (point.y - heightField(point.x, point.z));
      if ((abs(midValue) < 1000000000000000000.0)) {
        bool _gv1 = (before >= 0.0);
        if ((((midValue >= 0.0) != _gv1) || (midValue == 0.0))) {
          bracketEnd = middle;
          bracketValue = midValue;
        } else {
          float curvature = ((before + value) - (2.0 * midValue));
          float fraction = (0.5 + (((before - value) / max(abs((4.0 * curvature)), 1e-20)) * mix(1.0, -1.0, (curvature < 0.0))));
          if (((((curvature * before) > 0.0) && (fraction > 0.0)) && (fraction < 1.0))) {
            float candidate = mix(previous, at_4, fraction);
            vec3 q = (ray.origin + (ray.direction * candidate));
            float typeplot_shared_sample = (q.y - heightField(q.x, q.z));
            bool _ifc4 = ((abs(typeplot_shared_sample) < 1000000000000000000.0) && (((typeplot_shared_sample >= 0.0) != _gv1) || (typeplot_shared_sample == 0.0)));
            bracketEnd = mix(bracketEnd, candidate, _ifc4);
            bracketValue = mix(bracketValue, typeplot_shared_sample, _ifc4);
          }
        }
      }
    }
    if ((((abs(bracketValue) < 1000000000000000000.0) && (abs(before) < 1000000000000000000.0)) && ((((bracketValue >= 0.0) != (before >= 0.0)) || (bracketValue == 0.0)) || (before == 0.0)))) {
      float low = previous;
      float high = bracketEnd;
      float residual = before;
      float rightResidual = bracketValue;
      for (uint iteration = 0u; (iteration < 40u); iteration = (iteration + 1u)) {
        float fraction_1 = mix(clamp((residual / (residual - rightResidual)), 0.25, 0.75), 0.5, ((iteration % 3u) == 2u));
        float middle_1 = mix(low, high, fraction_1);
        vec3 point_1 = (ray.origin + (ray.direction * middle_1));
        float typeplot_shared_sample_2 = (point_1.y - heightField(point_1.x, point_1.z));
        float _gv2 = abs(typeplot_shared_sample_2);
        if (((_gv2 < 1000000000000000000.0) == false)) {
          break;
        }
        if (((_gv2 <= tolerance) && (length((project(vec3(point_1.x, (point_1.y - typeplot_shared_sample_2), point_1.z), typeplot_shared_u_25) - _cse4)) <= 0.02))) {
          low = middle_1;
          high = middle_1;
          break;
        }
        bool _ifc5 = ((typeplot_shared_sample_2 >= 0.0) == (residual >= 0.0));
        low = mix(low, middle_1, _ifc5);
        residual = mix(residual, typeplot_shared_sample_2, _ifc5);
        high = mix(middle_1, high, _ifc5);
        rightResidual = mix(typeplot_shared_sample_2, rightResidual, _ifc5);
      }
      float depth = ((low + high) * 0.5);
      vec3 point_2 = (ray.origin + (ray.direction * depth));
      float typeplot_shared_sample_3 = heightField(point_2.x, point_2.z);
      if (((((abs(typeplot_shared_sample_3) < 1000000000000000000.0) && (abs((point_2.y - typeplot_shared_sample_3)) <= tolerance)) && (length((project(vec3(point_2.x, typeplot_shared_sample_3, point_2.z), typeplot_shared_u_25) - _cse4)) <= 0.04)) && surfaceInside(point_2.xz, typeplot_shared_u_25))) {
        return SurfaceHit(vec3(point_2.x, typeplot_shared_sample_3, point_2.z), depth, true);
      }
    }
    before = value;
    previous = at_4;
  }
  return _cse0;
}

vec2 _flow324_shared(float _flow322_input, float _flow323_input) {
  return max(vec2(length(vec2(dFdx(_flow322_input), dFdy(_flow322_input))), length(vec2(dFdx(_flow323_input), dFdy(_flow323_input)))), vec2(1e-20));
}

vec3 _flow111_fused(float _flow98_input, float _flow99_input, float _flow100_input, PlotUniforms _flow101_input) {
  vec4 _flow119_part = _flow101_input.appearance;
  vec4 _flow121_part = _flow101_input.labelStyle;
  float _flow103_local = _flow119_part.w;
  float _flow104_local = (((_flow99_input * _flow103_local) * 4.0) / max(_flow100_input, 1.0));
  float _cse0 = (_flow99_input * 0.5);
  float _flow105_local = max(numberWidth((_flow98_input - _cse0), _flow104_local, _flow103_local), numberWidth((_flow98_input + _cse0), _flow104_local, _flow103_local));
  float _flow106_local = max((_flow103_local * 3.5), (_flow105_local + (_flow103_local * 1.3)));
  return tickLevels(((_flow99_input * _flow106_local) / max((_flow100_input * _flow121_part.x), 1.0)));
}

vec3 _flow147_fused(float _flow134_input, float _flow135_input, float _flow136_input, PlotUniforms _flow137_input) {
  vec4 _flow155_part = _flow137_input.appearance;
  vec4 _flow157_part = _flow137_input.labelStyle;
  float _flow139_local = _flow155_part.w;
  float _flow142_local = (_flow139_local * 2.6);
  return tickLevels(((_flow135_input * _flow142_local) / max((_flow136_input * _flow157_part.x), 1.0)));
}

vec4 surfaceMaterial_heightField_sceneSurface_heightField_hit(PlotUniforms typeplot_shared_u_27) {
  vec2 footprint = _flow324_shared(sceneSurface_heightField_hit.point.x, sceneSurface_heightField_hit.point.z);
  float valueRate = max(length(vec2(dFdx(sceneSurface_heightField_hit.point.y), dFdy(sceneSurface_heightField_hit.point.y))), 1e-20);
  bool _guard0 = sceneSurface_heightField_hit.valid;
  vec2 spacing = vec2(0.0);
  if (_guard0) {
    spacing = vec2(_flow111_fused(typeplot_shared_u_27.plotCenter.x, typeplot_shared_u_27.plotSpan.x, typeplot_shared_u_27.resolution.x, typeplot_shared_u_27).x, _flow147_fused(0.0, max(typeplot_shared_u_27.plotSpan.x, typeplot_shared_u_27.plotSpan.y), typeplot_shared_u_27.resolution.y, typeplot_shared_u_27).x);
  }
  vec2 _cse0 = vec2(0.5);
  float _cse1 = (1.0 / max(font.pixelRatio, 0.0001));
  vec2 wireDistance = vec2(0.0);
  if (_guard0) {
    wireDistance = (((abs((fract(((sceneSurface_heightField_hit.point.xz / spacing) + _cse0)) - _cse0)) * spacing) / footprint) * _cse1);
  }
  vec2 separation = vec2(0.0);
  if (_guard0) {
    separation = ((spacing / footprint) * _cse1);
  }
  float wire = 0.0;
  if (_guard0) {
    wire = max((distanceCoverage(wireDistance.x, typeplot_shared_u_27.appearance.z) * smoothstep(2.0, 6.0, separation.x)), (distanceCoverage(wireDistance.y, typeplot_shared_u_27.appearance.z) * smoothstep(2.0, 6.0, separation.y)));
  }
  float contourDistance = (((abs((fract(((sceneSurface_heightField_hit.point.y / typeplot_shared_u_27.surfaceRender.z) + 0.5)) - 0.5)) * typeplot_shared_u_27.surfaceRender.z) / valueRate) * _cse1);
  float contours = 0.0;
  if (_guard0) {
    contours = (distanceCoverage(contourDistance, typeplot_shared_u_27.appearance.z) * smoothstep(2.0, 6.0, ((typeplot_shared_u_27.surfaceRender.z / valueRate) * _cse1)));
  }
  vec4 result = vec4(0.0);
  if (sceneSurface_heightField_hit.valid) {
    float t = ((sceneSurface_heightField_hit.point.y - typeplot_shared_u_27.surfaceRange.x) / (typeplot_shared_u_27.surfaceRange.y - typeplot_shared_u_27.surfaceRange.x));
    vec3 ink = colorMap(t, _f2u(typeplot_shared_u_27.surfaceRender.x));
    if (((typeplot_shared_u_27.view3d != 0u) && ((typeplot_shared_u_27.surfaceFlags & 1u) != 0u))) {
      float h = max(0.00001, (max(footprint.x, footprint.y) * 0.25));
      float left = heightField((sceneSurface_heightField_hit.point.x - h), sceneSurface_heightField_hit.point.z);
      float right = heightField((sceneSurface_heightField_hit.point.x + h), sceneSurface_heightField_hit.point.z);
      float before = heightField(sceneSurface_heightField_hit.point.x, (sceneSurface_heightField_hit.point.z - h));
      float after = heightField(sceneSurface_heightField_hit.point.x, (sceneSurface_heightField_hit.point.z + h));
      float _sel4 = 0.0;
      bool _gv0 = (abs(left) < 1000000000000000000.0);
      if ((_gv0 && (abs(right) < 1000000000000000000.0))) {
        _sel4 = ((right - left) / (2.0 * h));
      } else {
        _sel4 = mix(mix(0.0, ((sceneSurface_heightField_hit.point.y - left) / h), _gv0), ((right - sceneSurface_heightField_hit.point.y) / h), (abs(right) < 1000000000000000000.0));
      }
      float dx = _sel4;
      float _sel5 = 0.0;
      bool _gv1 = (abs(before) < 1000000000000000000.0);
      if ((_gv1 && (abs(after) < 1000000000000000000.0))) {
        _sel5 = ((after - before) / (2.0 * h));
      } else {
        _sel5 = mix(mix(0.0, ((sceneSurface_heightField_hit.point.y - before) / h), _gv1), ((after - sceneSurface_heightField_hit.point.y) / h), (abs(after) < 1000000000000000000.0));
      }
      float dz = _sel5;
      vec3 tx = cameraVector(vec3(1.0, dx, 0.0), typeplot_shared_u_27);
      vec3 tz = cameraVector(vec3(0.0, dz, 1.0), typeplot_shared_u_27);
      vec3 crossNormal = cross((tz / max(max(max(abs(tz.x), abs(tz.y)), abs(tz.z)), 1e-20)), (tx / max(max(max(abs(tx.x), abs(tx.y)), abs(tx.z)), 1e-20)));
      float normalLength = length(crossNormal);
      vec3 normal = mix(vec3(0.0, 0.0, 1.0), (crossNormal / normalLength), bvec3((normalLength > 1e-12)));
      normal = mix(normal, (-normal), bvec3((normal.z < 0.0)));
      float diffuse = max(0.0, dot(normal, normalize(vec3(-0.4, 0.7, 1.0))));
      float specular = (pow(max(0.0, dot(normal, normalize(vec3(-0.2, 0.35, 1.0)))), 32.0) * 0.16);
      ink = ((ink * (0.4 + (diffuse * 0.6))) + vec3(specular));
    }
    float lines = max(mix(0.0, wire, ((typeplot_shared_u_27.surfaceFlags & 2u) != 0u)), mix(0.0, contours, ((typeplot_shared_u_27.surfaceFlags & 4u) != 0u)));
    bool filled = ((typeplot_shared_u_27.surfaceFlags & 16u) != 0u);
    ink = mix(ink, mix(ink, vec3(0.12, 0.16, 0.22), (lines * 0.65)), bvec3(filled));
    result = vec4(ink, (typeplot_shared_u_27.surfaceRender.y * mix(lines, 1.0, filled)));
  }
  return result;
}

PlotUniforms Uniforms_as_PlotUniforms_u() {
  return PlotUniforms(u.resolution, u.plotCenter, u.plotSpan, u.plotRotation, u.rotationBasis, u.plotPan, u.plotBlend, u.appearance, u.decorations, u.labelStyle, u.decorationOpacity, u.model, u.inverseModel, u.axesModel, u.inverseAxesModel, u.sceneOpacity, u.cameraLens, u.plotCenterZ, u.probe, u.parameterFocusSeed, u.view3d, u.parameterBounds, u.parameterMode, u.curveQuality, u.curvePattern, u.curveTiles, u.surfaceBounds, u.surfaceDomainMode, u.surfaceRange, u.surfaceHeight, u.surfaceDepth, u.surfaceRender, u.surfaceFlags);
}

SceneLayer sceneSurface_heightField(vec2 uv, PlotUniforms typeplot_shared_u_30) {
  if ((typeplot_shared_u_30.sceneOpacity.y <= 0.0)) {
    return sceneLayer(vec4(0.0), 0.0);
  }
  sceneSurface_heightField_hit = surfaceHit_heightField(uv, typeplot_shared_u_30);
  vec4 ink = surfaceMaterial_heightField_sceneSurface_heightField_hit(typeplot_shared_u_30);
  float _sel8;
  if (sceneSurface_heightField_hit.valid) {
    _sel8 = cameraDistance(sceneSurface_heightField_hit.point, typeplot_shared_u_30);
  } else {
    _sel8 = 0.0;
  }
  return sceneLayer(vec4(ink.xyz, (ink.w * typeplot_shared_u_30.sceneOpacity.y)), _sel8);
}
in vec2 uv;
layout(location = 0) out vec4 color;
layout(location = 1) out vec4 depth;

void main() {
  SceneLayer _out = sceneSurface_heightField(uv, Uniforms_as_PlotUniforms_u());
  color = _out.color;
  depth = _out.depth;
}
`,blocks:{u:"u_block_",sceneMaterial:"sceneMaterial_block_",font:"font_block_"},samplers:{},data:["heights"]},drawLayerReference:{fragment:`#version 300 es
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

struct PlotUniforms {
  vec2 resolution;
  vec2 plotCenter;
  vec2 plotSpan;
  vec2 plotRotation;
  vec4 rotationBasis;
  vec2 plotPan;
  float plotBlend;
  vec4 appearance;
  uint decorations;
  vec4 labelStyle;
  vec3 decorationOpacity;
  mat4 model;
  mat4 inverseModel;
  mat4 axesModel;
  mat4 inverseAxesModel;
  vec2 sceneOpacity;
  vec2 cameraLens;
  float plotCenterZ;
  float probe;
  float parameterFocusSeed;
  uint view3d;
  vec2 parameterBounds;
  uint parameterMode;
  uvec2 curveQuality;
  vec4 curvePattern;
  uvec4 curveTiles;
  vec4 surfaceBounds;
  uint surfaceDomainMode;
  vec2 surfaceRange;
  vec2 surfaceHeight;
  vec2 surfaceDepth;
  vec4 surfaceRender;
  uint surfaceFlags;
};

struct ViewRay {
  vec3 origin;
  vec3 direction;
};

struct SurfaceHit {
  vec3 point;
  float depth;
  bool valid;
};

struct SceneLayer {
  vec4 color;
  vec4 depth;
};

struct SceneMaterial {
  vec4 ink;
  float bias;
};

struct Uniforms {
  vec2 resolution;
  vec2 plotCenter;
  vec2 plotSpan;
  vec2 plotRotation;
  vec4 rotationBasis;
  vec2 plotPan;
  float plotBlend;
  vec4 appearance;
  uint decorations;
  vec4 labelStyle;
  vec3 decorationOpacity;
  mat4 model;
  mat4 inverseModel;
  mat4 axesModel;
  mat4 inverseAxesModel;
  vec2 sceneOpacity;
  vec2 cameraLens;
  float plotCenterZ;
  float probe;
  float parameterFocusSeed;
  uint view3d;
  vec2 parameterBounds;
  uint parameterMode;
  uvec2 curveQuality;
  vec4 curvePattern;
  uvec4 curveTiles;
  vec4 surfaceBounds;
  uint surfaceDomainMode;
  vec2 surfaceRange;
  vec2 surfaceHeight;
  vec2 surfaceDepth;
  vec4 surfaceRender;
  uint surfaceFlags;
  float gridXMin;
  float gridXMax;
  float gridZMin;
  float gridZMax;
  float gridRows;
  float gridColumns;
  float gridCount;
  float heightScale;
  float heightOffset;
};
SurfaceHit sceneSurface_heightField_hit;
layout(std140) uniform u_block_ {
  Uniforms u;
};

uniform highp sampler2D heights;

layout(std140) uniform sceneMaterial_block_ {
  SceneMaterial sceneMaterial;
};

layout(std140) uniform font_block_ {
  FontUniforms font;
};
float _sfetch(highp sampler2D t, int i) {
  int w = textureSize(t, 0).x;
  return texelFetch(t, ivec2(i % w, i / w), 0).r;
}
uint _udiv(uint a, uint b) {
  return a / max(b, 1u);
}

int _f2i(float x) {
  return int(mix(clamp(x, -2147483648.0, 2147483520.0), 0.0, isnan(x)));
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

float distanceCoverage(float distance_, float width) {
  if ((width <= 0.0)) {
    return 0.0;
  }
  float aa = ((1.0 / max(font.pixelRatio, 0.0001)) * 0.5);
  float _cse0 = (width * 0.5);
  return (1.0 - _smoothstep_f32(max(0.0, (_cse0 - aa)), (_cse0 + aa), distance_));
}

vec3 basisVector(vec3 p, PlotUniforms typeplot_shared_u_5) {
  vec2 span = max(typeplot_shared_u_5.plotSpan, vec2(0.00001));
  vec3 q = (p / vec3(span, max(span.x, span.y)));
  vec4 basis = typeplot_shared_u_5.rotationBasis;
  float horizontal = ((q.x * basis.y) + (q.z * basis.x));
  float depth = (((-q.x) * basis.x) + (q.z * basis.y));
  return vec3(horizontal, ((q.y * basis.w) - (depth * basis.z)), ((q.y * basis.z) + (depth * basis.w)));
}

vec3 cameraPoint(vec3 p, PlotUniforms typeplot_shared_u_6) {
  return basisVector(((typeplot_shared_u_6.model * vec4(p, 1.0)).xyz - vec3(typeplot_shared_u_6.plotCenter, typeplot_shared_u_6.plotCenterZ)), typeplot_shared_u_6);
}

vec3 cameraVector(vec3 p, PlotUniforms typeplot_shared_u_7) {
  return basisVector((typeplot_shared_u_7.model * vec4(p, 0.0)).xyz, typeplot_shared_u_7);
}

vec3 inverseCamera(vec3 p, PlotUniforms typeplot_shared_u_9) {
  vec4 basis = typeplot_shared_u_9.rotationBasis;
  float y = ((p.y * basis.w) + (p.z * basis.z));
  float depth = (((-p.y) * basis.z) + (p.z * basis.w));
  vec3 q = vec3(((p.x * basis.y) - (depth * basis.x)), y, ((p.x * basis.x) + (depth * basis.y)));
  return (typeplot_shared_u_9.inverseModel * vec4((q * vec3(typeplot_shared_u_9.plotSpan, max(typeplot_shared_u_9.plotSpan.x, typeplot_shared_u_9.plotSpan.y))), 0.0)).xyz;
}

vec3 _spec2_homogeneous(vec3 p, PlotUniforms typeplot_shared_u_10) {
  vec2 size = max(typeplot_shared_u_10.resolution, vec2(1.0));
  vec3 _sel9 = cameraPoint(p, typeplot_shared_u_10);
  float w = mix(typeplot_shared_u_10.cameraLens.y, (typeplot_shared_u_10.cameraLens.y - _sel9.z), (typeplot_shared_u_10.view3d == 2u));
  float focal = (1.0 / typeplot_shared_u_10.cameraLens.x);
  return vec3((((vec2((_sel9.x / (size.x / size.y)), _sel9.y) * focal) + ((vec2(0.5) + typeplot_shared_u_10.plotPan) * w)) * size), w);
}

vec2 project(vec3 p, PlotUniforms typeplot_shared_u_11) {
  vec3 h = _spec2_homogeneous(p, typeplot_shared_u_11);
  return (h.xy / max(h.z, 0.101));
}

float cameraDistance(vec3 p, PlotUniforms typeplot_shared_u_12) {
  return (typeplot_shared_u_12.cameraLens.y - cameraPoint(p, typeplot_shared_u_12).z);
}

ViewRay viewRay(vec2 uv, PlotUniforms typeplot_shared_u_14) {
  vec2 screen = ((uv - vec2(0.5)) - typeplot_shared_u_14.plotPan);
  vec2 size = max(typeplot_shared_u_14.resolution, vec2(1.0));
  vec2 cameraXY = (vec2((screen.x * (size.x / size.y)), screen.y) * typeplot_shared_u_14.cameraLens.x);
  bool _cse0 = (typeplot_shared_u_14.view3d == 2u);
  vec3 origin = mix(vec3((cameraXY * typeplot_shared_u_14.cameraLens.y), typeplot_shared_u_14.cameraLens.y), vec3(0.0, 0.0, typeplot_shared_u_14.cameraLens.y), bvec3(_cse0));
  vec3 direction = mix(vec3(0.0, 0.0, -1.0), vec3(cameraXY, -1.0), bvec3(_cse0));
  return ViewRay((inverseCamera(origin, typeplot_shared_u_14) + (typeplot_shared_u_14.inverseModel * vec4(typeplot_shared_u_14.plotCenter, typeplot_shared_u_14.plotCenterZ, 1.0)).xyz), inverseCamera(direction, typeplot_shared_u_14));
}

bool surfaceInside(vec2 p, PlotUniforms typeplot_shared_u_24) {
  return ((((((typeplot_shared_u_24.surfaceDomainMode & 1u) == 0u) || (p.x >= typeplot_shared_u_24.surfaceBounds.x)) && (((typeplot_shared_u_24.surfaceDomainMode & 2u) == 0u) || (p.x <= typeplot_shared_u_24.surfaceBounds.z))) && (((typeplot_shared_u_24.surfaceDomainMode & 4u) == 0u) || (p.y >= typeplot_shared_u_24.surfaceBounds.y))) && (((typeplot_shared_u_24.surfaceDomainMode & 8u) == 0u) || (p.y <= typeplot_shared_u_24.surfaceBounds.w)));
}

SceneLayer sceneLayer(vec4 color, float depth) {
  float _i5a0 = (depth + sceneMaterial.bias);
  uint _i5_bits = floatBitsToUint(_i5a0);
  vec4 _i5ret = (vec4(float((_i5_bits & 255u)), float(((_i5_bits >> 8u) & 255u)), float(((_i5_bits >> 16u) & 255u)), float((_i5_bits >> 24u))) / 255.0);
  return SceneLayer(color, _i5ret);
}

float heightField(float x, float z) {
  float _i0a2 = u.gridXMin;
  float _i0a3 = u.gridXMax;
  float _i0a4 = u.gridZMin;
  float _i0a5 = u.gridZMax;
  float _i0a6 = u.gridRows;
  float _i0a7 = u.gridColumns;
  float _i0a8 = u.gridCount;
  float _i0a9 = u.heightScale;
  float _i0a10 = u.heightOffset;
  float _i0ret = 0.0;
  if ((((((((_i0a7 >= 2.0) && (_i0a7 <= 4194304.0)) && (_i0a6 >= 2.0)) && (_i0a6 <= 4194304.0)) && (_i0a8 >= 4.0)) && (_i0a8 <= 4194304.0)) == false)) {
    _i0ret = 100000000000000000000.0;
  } else {
    uint _i0_columns = _f2u(_i0a7);
    uint _i0_rows = _f2u(_i0a6);
    if (((((((_i0_columns < 2u) || (_i0_rows < 2u)) || (_i0_columns > 4194304u)) || (_i0_rows > 4194304u)) || (_i0_columns > _udiv(_f2u(_i0a8), _i0_rows))) || (((_i0a3 > _i0a2) && (_i0a5 > _i0a4)) == false))) {
      _i0ret = 100000000000000000000.0;
    } else {
      vec2 _i0_fraction = vec2(((x - _i0a2) / (_i0a3 - _i0a2)), ((z - _i0a4) / (_i0a5 - _i0a4)));
      if ((any(lessThan(_i0_fraction, vec2(0.0))) || any(greaterThan(_i0_fraction, vec2(1.0))))) {
        _i0ret = 100000000000000000000.0;
      } else {
        uint _gv0 = (_i0_columns - 1u);
        uint _gv1 = (_i0_rows - 1u);
        vec2 _i0_coordinate = (_i0_fraction * vec2(float(_gv0), float(_gv1)));
        uvec2 _i0_low = _f2u(floor(_i0_coordinate));
        uvec2 _i0_high = min((_i0_low + uvec2(1u)), uvec2(_gv0, _gv1));
        vec2 _i0_t = fract(_i0_coordinate);
        uint _gv2 = (_i0_low.y * _i0_columns);
        float _i0_a = _sfetch(heights, int((_gv2 + _i0_low.x)));
        float _i0_b = _sfetch(heights, int((_gv2 + _i0_high.x)));
        uint _gv3 = (_i0_high.y * _i0_columns);
        float _i0_c = _sfetch(heights, int((_gv3 + _i0_low.x)));
        float _i0_d = _sfetch(heights, int((_gv3 + _i0_high.x)));
        if ((((((abs(_i0_a) < 1000000000000000000.0) && (abs(_i0_b) < 1000000000000000000.0)) && (abs(_i0_c) < 1000000000000000000.0)) && (abs(_i0_d) < 1000000000000000000.0)) == false)) {
          _i0ret = 100000000000000000000.0;
        } else {
          _i0ret = ((mix(mix(_i0_a, _i0_b, _i0_t.x), mix(_i0_c, _i0_d, _i0_t.x), _i0_t.y) * _i0a9) + _i0a10);
        }
      }
    }
  }
  return _i0ret;
}

SurfaceHit surfaceHit_heightField(vec2 uv, PlotUniforms typeplot_shared_u_25) {
  float _licm0 = typeplot_shared_u_25.surfaceBounds.x;
  float _licm1 = typeplot_shared_u_25.surfaceBounds.y;
  float _licm2 = typeplot_shared_u_25.surfaceBounds.z;
  float _licm3 = typeplot_shared_u_25.surfaceBounds.w;
  uint _licm4 = typeplot_shared_u_25.surfaceDomainMode;
  ViewRay ray = viewRay(uv, typeplot_shared_u_25);
  float near = typeplot_shared_u_25.surfaceDepth.x;
  float far = typeplot_shared_u_25.surfaceDepth.y;
  SurfaceHit _cse0 = SurfaceHit(vec3(0.0), 0.0, false);
  for (int axis = 0; (axis < 2); axis = (axis + 1)) {
    bool _gv0 = (axis == 0);
    float origin = mix(ray.origin.z, ray.origin.x, _gv0);
    float direction = mix(ray.direction.z, ray.direction.x, _gv0);
    float lower = mix(_licm1, _licm0, _gv0);
    float upper = mix(_licm3, _licm2, _gv0);
    uint lowerFlag = (_gv0 ? 1u : 4u);
    uint upperFlag = (lowerFlag * 2u);
    if ((abs(direction) < 1e-20)) {
      if (((((_licm4 & lowerFlag) != 0u) && (origin < lower)) || (((_licm4 & upperFlag) != 0u) && (origin > upper)))) {
        return _cse0;
      }
    } else {
      if (((_licm4 & lowerFlag) != 0u)) {
        float at = ((lower - origin) / direction);
        bool _ifc0 = (direction > 0.0);
        near = mix(near, max(near, at), _ifc0);
        far = mix(min(far, at), far, _ifc0);
      }
      if (((_licm4 & upperFlag) != 0u)) {
        float at_1 = ((upper - origin) / direction);
        bool _ifc1 = (direction > 0.0);
        far = mix(far, min(far, at_1), _ifc1);
        near = mix(max(near, at_1), near, _ifc1);
      }
    }
  }
  if ((far < near)) {
    return _cse0;
  }
  float fullSpan = max((far - near), 0.000001);
  if (((typeplot_shared_u_25.surfaceFlags & 96u) != 0u)) {
    float lower_1 = (typeplot_shared_u_25.surfaceHeight.x - max(1e-7, (abs(typeplot_shared_u_25.surfaceHeight.x) * 0.000001)));
    float upper_1 = (typeplot_shared_u_25.surfaceHeight.y + max(1e-7, (abs(typeplot_shared_u_25.surfaceHeight.y) * 0.000001)));
    bool _cse1 = ((typeplot_shared_u_25.surfaceFlags & 32u) != 0u);
    bool _cse2 = ((typeplot_shared_u_25.surfaceFlags & 64u) != 0u);
    if ((abs(ray.direction.y) < 1e-20)) {
      if (((_cse1 && (ray.origin.y < lower_1)) || (_cse2 && (ray.origin.y > upper_1)))) {
        return _cse0;
      }
    } else {
      if (_cse1) {
        float at_2 = ((lower_1 - ray.origin.y) / ray.direction.y);
        bool _ifc2 = (ray.direction.y > 0.0);
        near = mix(near, max(near, at_2), _ifc2);
        far = mix(min(far, at_2), far, _ifc2);
      }
      if (_cse2) {
        float at_3 = ((upper_1 - ray.origin.y) / ray.direction.y);
        bool _ifc3 = (ray.direction.y > 0.0);
        far = mix(far, min(far, at_3), _ifc3);
        near = mix(max(near, at_3), near, _ifc3);
      }
    }
  }
  if ((far < near)) {
    return _cse0;
  }
  float previous = near;
  vec3 first = (ray.origin + (ray.direction * near));
  float before = (first.y - heightField(first.x, first.z));
  float _cse3 = max(typeplot_shared_u_25.resolution.x, typeplot_shared_u_25.resolution.y);
  float automatic = clamp(ceil((_cse3 * 0.125)), 32.0, 256.0);
  uint count = max(1u, _f2u(ceil(((float(max(_f2u(automatic), typeplot_shared_u_25.curveQuality.x)) * (far - near)) / fullSpan))));
  float tolerance = max(0.000001, ((min(typeplot_shared_u_25.plotSpan.x, typeplot_shared_u_25.plotSpan.y) / _cse3) * 0.01));
  vec2 _cse4 = (uv * max(typeplot_shared_u_25.resolution, vec2(1.0)));
  for (uint i = 1u; (i <= count); i = (i + 1u)) {
    float at_4 = mix(near, far, (float(i) / float(count)));
    vec3 p = (ray.origin + (ray.direction * at_4));
    float value = (p.y - heightField(p.x, p.z));
    float bracketEnd = at_4;
    float bracketValue = value;
    if ((((abs(value) < 1000000000000000000.0) && (abs(before) < 1000000000000000000.0)) && ((value >= 0.0) == (before >= 0.0)))) {
      float middle = ((previous + at_4) * 0.5);
      vec3 point = (ray.origin + (ray.direction * middle));
      float midValue = (point.y - heightField(point.x, point.z));
      if ((abs(midValue) < 1000000000000000000.0)) {
        bool _gv1 = (before >= 0.0);
        if ((((midValue >= 0.0) != _gv1) || (midValue == 0.0))) {
          bracketEnd = middle;
          bracketValue = midValue;
        } else {
          float curvature = ((before + value) - (2.0 * midValue));
          float fraction = (0.5 + (((before - value) / max(abs((4.0 * curvature)), 1e-20)) * mix(1.0, -1.0, (curvature < 0.0))));
          if (((((curvature * before) > 0.0) && (fraction > 0.0)) && (fraction < 1.0))) {
            float candidate = mix(previous, at_4, fraction);
            vec3 q = (ray.origin + (ray.direction * candidate));
            float typeplot_shared_sample = (q.y - heightField(q.x, q.z));
            bool _ifc4 = ((abs(typeplot_shared_sample) < 1000000000000000000.0) && (((typeplot_shared_sample >= 0.0) != _gv1) || (typeplot_shared_sample == 0.0)));
            bracketEnd = mix(bracketEnd, candidate, _ifc4);
            bracketValue = mix(bracketValue, typeplot_shared_sample, _ifc4);
          }
        }
      }
    }
    if ((((abs(bracketValue) < 1000000000000000000.0) && (abs(before) < 1000000000000000000.0)) && ((((bracketValue >= 0.0) != (before >= 0.0)) || (bracketValue == 0.0)) || (before == 0.0)))) {
      float low = previous;
      float high = bracketEnd;
      float residual = before;
      float rightResidual = bracketValue;
      for (uint iteration = 0u; (iteration < 40u); iteration = (iteration + 1u)) {
        float fraction_1 = mix(clamp((residual / (residual - rightResidual)), 0.25, 0.75), 0.5, ((iteration % 3u) == 2u));
        float middle_1 = mix(low, high, fraction_1);
        vec3 point_1 = (ray.origin + (ray.direction * middle_1));
        float typeplot_shared_sample_2 = (point_1.y - heightField(point_1.x, point_1.z));
        float _gv2 = abs(typeplot_shared_sample_2);
        if (((_gv2 < 1000000000000000000.0) == false)) {
          break;
        }
        if (((_gv2 <= tolerance) && (length((project(vec3(point_1.x, (point_1.y - typeplot_shared_sample_2), point_1.z), typeplot_shared_u_25) - _cse4)) <= 0.02))) {
          low = middle_1;
          high = middle_1;
          break;
        }
        bool _ifc5 = ((typeplot_shared_sample_2 >= 0.0) == (residual >= 0.0));
        low = mix(low, middle_1, _ifc5);
        residual = mix(residual, typeplot_shared_sample_2, _ifc5);
        high = mix(middle_1, high, _ifc5);
        rightResidual = mix(typeplot_shared_sample_2, rightResidual, _ifc5);
      }
      float depth = ((low + high) * 0.5);
      vec3 point_2 = (ray.origin + (ray.direction * depth));
      float typeplot_shared_sample_3 = heightField(point_2.x, point_2.z);
      if (((((abs(typeplot_shared_sample_3) < 1000000000000000000.0) && (abs((point_2.y - typeplot_shared_sample_3)) <= tolerance)) && (length((project(vec3(point_2.x, typeplot_shared_sample_3, point_2.z), typeplot_shared_u_25) - _cse4)) <= 0.04)) && surfaceInside(point_2.xz, typeplot_shared_u_25))) {
        return SurfaceHit(vec3(point_2.x, typeplot_shared_sample_3, point_2.z), depth, true);
      }
    }
    before = value;
    previous = at_4;
  }
  return _cse0;
}

vec2 _flow324_shared(float _flow322_input, float _flow323_input) {
  return max(vec2(length(vec2(dFdx(_flow322_input), dFdy(_flow322_input))), length(vec2(dFdx(_flow323_input), dFdy(_flow323_input)))), vec2(1e-20));
}

vec3 _flow111_fused(float _flow98_input, float _flow99_input, float _flow100_input, PlotUniforms _flow101_input) {
  vec4 _flow119_part = _flow101_input.appearance;
  vec4 _flow121_part = _flow101_input.labelStyle;
  float _flow103_local = _flow119_part.w;
  float _flow104_local = (((_flow99_input * _flow103_local) * 4.0) / max(_flow100_input, 1.0));
  float _cse0 = (_flow99_input * 0.5);
  float _flow105_local = max(numberWidth((_flow98_input - _cse0), _flow104_local, _flow103_local), numberWidth((_flow98_input + _cse0), _flow104_local, _flow103_local));
  float _flow106_local = max((_flow103_local * 3.5), (_flow105_local + (_flow103_local * 1.3)));
  return tickLevels(((_flow99_input * _flow106_local) / max((_flow100_input * _flow121_part.x), 1.0)));
}

vec3 _flow147_fused(float _flow134_input, float _flow135_input, float _flow136_input, PlotUniforms _flow137_input) {
  vec4 _flow155_part = _flow137_input.appearance;
  vec4 _flow157_part = _flow137_input.labelStyle;
  float _flow139_local = _flow155_part.w;
  float _flow142_local = (_flow139_local * 2.6);
  return tickLevels(((_flow135_input * _flow142_local) / max((_flow136_input * _flow157_part.x), 1.0)));
}

vec4 surfaceMaterial_heightField_sceneSurface_heightField_hit(PlotUniforms typeplot_shared_u_27) {
  vec2 footprint = _flow324_shared(sceneSurface_heightField_hit.point.x, sceneSurface_heightField_hit.point.z);
  float valueRate = max(length(vec2(dFdx(sceneSurface_heightField_hit.point.y), dFdy(sceneSurface_heightField_hit.point.y))), 1e-20);
  bool _guard0 = sceneSurface_heightField_hit.valid;
  vec2 spacing = vec2(0.0);
  if (_guard0) {
    spacing = vec2(_flow111_fused(typeplot_shared_u_27.plotCenter.x, typeplot_shared_u_27.plotSpan.x, typeplot_shared_u_27.resolution.x, typeplot_shared_u_27).x, _flow147_fused(0.0, max(typeplot_shared_u_27.plotSpan.x, typeplot_shared_u_27.plotSpan.y), typeplot_shared_u_27.resolution.y, typeplot_shared_u_27).x);
  }
  vec2 _cse0 = vec2(0.5);
  float _cse1 = (1.0 / max(font.pixelRatio, 0.0001));
  vec2 wireDistance = vec2(0.0);
  if (_guard0) {
    wireDistance = (((abs((fract(((sceneSurface_heightField_hit.point.xz / spacing) + _cse0)) - _cse0)) * spacing) / footprint) * _cse1);
  }
  vec2 separation = vec2(0.0);
  if (_guard0) {
    separation = ((spacing / footprint) * _cse1);
  }
  float wire = 0.0;
  if (_guard0) {
    wire = max((distanceCoverage(wireDistance.x, typeplot_shared_u_27.appearance.z) * smoothstep(2.0, 6.0, separation.x)), (distanceCoverage(wireDistance.y, typeplot_shared_u_27.appearance.z) * smoothstep(2.0, 6.0, separation.y)));
  }
  float contourDistance = (((abs((fract(((sceneSurface_heightField_hit.point.y / typeplot_shared_u_27.surfaceRender.z) + 0.5)) - 0.5)) * typeplot_shared_u_27.surfaceRender.z) / valueRate) * _cse1);
  float contours = 0.0;
  if (_guard0) {
    contours = (distanceCoverage(contourDistance, typeplot_shared_u_27.appearance.z) * smoothstep(2.0, 6.0, ((typeplot_shared_u_27.surfaceRender.z / valueRate) * _cse1)));
  }
  vec4 result = vec4(0.0);
  if (sceneSurface_heightField_hit.valid) {
    float t = ((sceneSurface_heightField_hit.point.y - typeplot_shared_u_27.surfaceRange.x) / (typeplot_shared_u_27.surfaceRange.y - typeplot_shared_u_27.surfaceRange.x));
    vec3 ink = colorMap(t, _f2u(typeplot_shared_u_27.surfaceRender.x));
    if (((typeplot_shared_u_27.view3d != 0u) && ((typeplot_shared_u_27.surfaceFlags & 1u) != 0u))) {
      float h = max(0.00001, (max(footprint.x, footprint.y) * 0.25));
      float left = heightField((sceneSurface_heightField_hit.point.x - h), sceneSurface_heightField_hit.point.z);
      float right = heightField((sceneSurface_heightField_hit.point.x + h), sceneSurface_heightField_hit.point.z);
      float before = heightField(sceneSurface_heightField_hit.point.x, (sceneSurface_heightField_hit.point.z - h));
      float after = heightField(sceneSurface_heightField_hit.point.x, (sceneSurface_heightField_hit.point.z + h));
      float _sel4 = 0.0;
      bool _gv0 = (abs(left) < 1000000000000000000.0);
      if ((_gv0 && (abs(right) < 1000000000000000000.0))) {
        _sel4 = ((right - left) / (2.0 * h));
      } else {
        _sel4 = mix(mix(0.0, ((sceneSurface_heightField_hit.point.y - left) / h), _gv0), ((right - sceneSurface_heightField_hit.point.y) / h), (abs(right) < 1000000000000000000.0));
      }
      float dx = _sel4;
      float _sel5 = 0.0;
      bool _gv1 = (abs(before) < 1000000000000000000.0);
      if ((_gv1 && (abs(after) < 1000000000000000000.0))) {
        _sel5 = ((after - before) / (2.0 * h));
      } else {
        _sel5 = mix(mix(0.0, ((sceneSurface_heightField_hit.point.y - before) / h), _gv1), ((after - sceneSurface_heightField_hit.point.y) / h), (abs(after) < 1000000000000000000.0));
      }
      float dz = _sel5;
      vec3 tx = cameraVector(vec3(1.0, dx, 0.0), typeplot_shared_u_27);
      vec3 tz = cameraVector(vec3(0.0, dz, 1.0), typeplot_shared_u_27);
      vec3 crossNormal = cross((tz / max(max(max(abs(tz.x), abs(tz.y)), abs(tz.z)), 1e-20)), (tx / max(max(max(abs(tx.x), abs(tx.y)), abs(tx.z)), 1e-20)));
      float normalLength = length(crossNormal);
      vec3 normal = mix(vec3(0.0, 0.0, 1.0), (crossNormal / normalLength), bvec3((normalLength > 1e-12)));
      normal = mix(normal, (-normal), bvec3((normal.z < 0.0)));
      float diffuse = max(0.0, dot(normal, normalize(vec3(-0.4, 0.7, 1.0))));
      float specular = (pow(max(0.0, dot(normal, normalize(vec3(-0.2, 0.35, 1.0)))), 32.0) * 0.16);
      ink = ((ink * (0.4 + (diffuse * 0.6))) + vec3(specular));
    }
    float lines = max(mix(0.0, wire, ((typeplot_shared_u_27.surfaceFlags & 2u) != 0u)), mix(0.0, contours, ((typeplot_shared_u_27.surfaceFlags & 4u) != 0u)));
    bool filled = ((typeplot_shared_u_27.surfaceFlags & 16u) != 0u);
    ink = mix(ink, mix(ink, vec3(0.12, 0.16, 0.22), (lines * 0.65)), bvec3(filled));
    result = vec4(ink, (typeplot_shared_u_27.surfaceRender.y * mix(lines, 1.0, filled)));
  }
  return result;
}

PlotUniforms Uniforms_as_PlotUniforms_u() {
  return PlotUniforms(u.resolution, u.plotCenter, u.plotSpan, u.plotRotation, u.rotationBasis, u.plotPan, u.plotBlend, u.appearance, u.decorations, u.labelStyle, u.decorationOpacity, u.model, u.inverseModel, u.axesModel, u.inverseAxesModel, u.sceneOpacity, u.cameraLens, u.plotCenterZ, u.probe, u.parameterFocusSeed, u.view3d, u.parameterBounds, u.parameterMode, u.curveQuality, u.curvePattern, u.curveTiles, u.surfaceBounds, u.surfaceDomainMode, u.surfaceRange, u.surfaceHeight, u.surfaceDepth, u.surfaceRender, u.surfaceFlags);
}

SceneLayer sceneSurface_heightField(vec2 uv, PlotUniforms typeplot_shared_u_30) {
  if ((typeplot_shared_u_30.sceneOpacity.y <= 0.0)) {
    return sceneLayer(vec4(0.0), 0.0);
  }
  sceneSurface_heightField_hit = surfaceHit_heightField(uv, typeplot_shared_u_30);
  vec4 ink = surfaceMaterial_heightField_sceneSurface_heightField_hit(typeplot_shared_u_30);
  float _sel8;
  if (sceneSurface_heightField_hit.valid) {
    _sel8 = cameraDistance(sceneSurface_heightField_hit.point, typeplot_shared_u_30);
  } else {
    _sel8 = 0.0;
  }
  return sceneLayer(vec4(ink.xyz, (ink.w * typeplot_shared_u_30.sceneOpacity.y)), _sel8);
}
in vec2 uv;
layout(location = 0) out vec4 color;
layout(location = 1) out vec4 depth;

void main() {
  SceneLayer _out = sceneSurface_heightField(uv, Uniforms_as_PlotUniforms_u());
  color = _out.color;
  depth = _out.depth;
}
`,blocks:{u:"u_block_",sceneMaterial:"sceneMaterial_block_",font:"font_block_"},samplers:{},data:["heights"]},drawBackdrop:{fragment:`#version 300 es
precision highp float;
precision highp int;
precision highp usampler2D;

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

struct PlotViewport {
  vec2 resolution;
  vec2 plotCenter;
  vec2 plotSpan;
  vec2 plotRotation;
  vec4 rotationBasis;
  vec2 plotPan;
  float plotBlend;
  vec4 appearance;
  uint decorations;
  vec4 labelStyle;
  vec3 decorationOpacity;
};

struct PlotUniforms {
  vec2 resolution;
  vec2 plotCenter;
  vec2 plotSpan;
  vec2 plotRotation;
  vec4 rotationBasis;
  vec2 plotPan;
  float plotBlend;
  vec4 appearance;
  uint decorations;
  vec4 labelStyle;
  vec3 decorationOpacity;
  mat4 model;
  mat4 inverseModel;
  mat4 axesModel;
  mat4 inverseAxesModel;
  vec2 sceneOpacity;
  vec2 cameraLens;
  float plotCenterZ;
  float probe;
  float parameterFocusSeed;
  uint view3d;
  vec2 parameterBounds;
  uint parameterMode;
  uvec2 curveQuality;
  vec4 curvePattern;
  uvec4 curveTiles;
  vec4 surfaceBounds;
  uint surfaceDomainMode;
  vec2 surfaceRange;
  vec2 surfaceHeight;
  vec2 surfaceDepth;
  vec4 surfaceRender;
  uint surfaceFlags;
};

struct ViewRay {
  vec3 origin;
  vec3 direction;
};

struct SpatialDecor {
  vec3 color;
  vec3 labels;
};

struct Uniforms {
  vec2 resolution;
  vec2 plotCenter;
  vec2 plotSpan;
  vec2 plotRotation;
  vec4 rotationBasis;
  vec2 plotPan;
  float plotBlend;
  vec4 appearance;
  uint decorations;
  vec4 labelStyle;
  vec3 decorationOpacity;
  mat4 model;
  mat4 inverseModel;
  mat4 axesModel;
  mat4 inverseAxesModel;
  vec2 sceneOpacity;
  vec2 cameraLens;
  float plotCenterZ;
  float probe;
  float parameterFocusSeed;
  uint view3d;
  vec2 parameterBounds;
  uint parameterMode;
  uvec2 curveQuality;
  vec4 curvePattern;
  uvec4 curveTiles;
  vec4 surfaceBounds;
  uint surfaceDomainMode;
  vec2 surfaceRange;
  vec2 surfaceHeight;
  vec2 surfaceDepth;
  vec4 surfaceRender;
  uint surfaceFlags;
  float gridXMin;
  float gridXMax;
  float gridZMin;
  float gridZMax;
  float gridRows;
  float gridColumns;
  float gridCount;
  float heightScale;
  float heightOffset;
};
PlotUniforms _flow56_fused_flow55_arg;
ViewRay _flow56_fused_gv0;
layout(std140) uniform u_block_ {
  Uniforms u;
};

uniform usampler2D spatialLabels;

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

vec2 _smoothstep_vec2(vec2 lo, vec2 hi, vec2 x) {
  return mix(smoothstep(lo, hi, x), vec2(greaterThan(x, lo)), equal(lo, hi));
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
  int _i1ret = 0;
  bool _cse0 = (code >= 32);
  int _cse1 = (code - 32);
  if ((_cse0 && (code < 256))) {
    _i1ret = _cse1;
  } else {
    if (((code >= 880) && (code < 1024))) {
      _i1ret = ((224 + code) - 880);
    } else {
      if (((code >= 12592) && (code < 12688))) {
        _i1ret = ((368 + code) - 12592);
      } else {
        _i1ret = (((code >= 44032) && (code <= 55203)) ? ((464 + code) - 44032) : (((code >= 8192) && (code < 8960)) ? ((11636 + code) - 8192) : 12404));
      }
    }
  }
  int index = _i1ret;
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
      int _i2ret = 0;
      int _i2_i = index;
      if ((n.negative && (_i2_i == 0))) {
        _i2ret = 45;
      } else {
        _i2_i = (_i2_i - (n.negative ? 1 : 0));
        if (n.scientific) {
          bool _gv0 = (n.decimals > 0);
          int _i2_mantissaLength = (1 + (_gv0 ? (1 + n.decimals) : 0));
          if ((_i2_i < _i2_mantissaLength)) {
            if ((_gv0 && (_i2_i == 1))) {
              _i2ret = 46;
            } else {
              int _i2_digit = (_i2_i - ((_i2_i > 1) ? 1 : 0));
              _i2ret = (48 + _irem(_f2i(floor((n.value / pow(10.0, float((n.decimals - _i2_digit)))))), 10));
            }
          } else {
            int _i2_suffix = (_i2_i - _i2_mantissaLength);
            if ((_i2_suffix == 0)) {
              _i2ret = 101;
            } else {
              if ((_i2_suffix == 1)) {
                _i2ret = ((n.exponent < 0) ? 45 : 43);
              } else {
                _i2ret = ((_i2_suffix == 2) ? (48 + (abs(n.exponent) / 10)) : (48 + _irem(abs(n.exponent), 10)));
              }
            }
          }
        } else {
          if (((n.decimals > 0) && (_i2_i == n.digits))) {
            _i2ret = 46;
          } else {
            int _i2_digit_1 = (_i2_i - ((_i2_i > n.digits) ? 1 : 0));
            _i2ret = (48 + _irem(_f2i(floor((n.value / pow(10.0, float((((n.digits + n.decimals) - _i2_digit_1) - 1)))))), 10));
          }
        }
      }
      coverage = max(coverage, glyphLayers(local, _i2ret, fontSize, halo));
    }
  }
  return coverage;
}

float numberWidth(float value, float spacing, float size) {
  return ((float(numberFormat(value, spacing).length) * size) * 0.625);
}

float tickOpacity(float value, vec3 levels) {
  float multiple = (value / levels.y);
  return mix(levels.z, 1.0, (abs((multiple - floor((multiple + 0.5)))) < 0.001));
}

float numberPlate(vec2 p, float value, float spacing, float align, float size) {
  float width = numberWidth(value, spacing, size);
  vec2 center = vec2((width * (0.5 - align)), (size * 0.76));
  vec2 half_ = vec2(((width * 0.5) + 3.5), ((size * 0.55) + 2.0));
  vec2 q = ((abs((p - center)) - half_) + vec2(3.0));
  float distance_ = ((length(max(q, vec2(0.0))) + min(max(q.x, q.y), 0.0)) - 3.0);
  float _cse0 = (1.0 / max(font.pixelRatio, 0.0001));
  return (1.0 - _smoothstep_f32(((-_cse0) * 0.5), (_cse0 * 0.5), distance_));
}

float coarseTickOpacity(float value, vec3 levels) {
  float multiple = (value / levels.x);
  return mix((1.0 - levels.z), 1.0, (abs((multiple - floor((multiple + 0.5)))) < 0.001));
}

bool _flow321_shared(vec2 _flow317_input, vec2 _flow318_input, float _flow319_input, float _flow320_input) {
  return any(greaterThan(abs((_flow317_input - _flow318_input)), vec2((((_flow319_input * 1.5) + 4.0) + (1.0 / max(_flow320_input, 0.0001))))));
}

vec3 axisLabel(vec2 pixel, vec2 at, int code, PlotViewport typeplot_shared_u_2) {
  if (_flow321_shared(pixel, at, typeplot_shared_u_2.appearance.w, font.pixelRatio)) {
    return vec3(0.0);
  }
  vec2 local = vec2((pixel.x - at.x), ((at.y - pixel.y) + (typeplot_shared_u_2.appearance.w * 0.75)));
  return vec3(glyphLayers((local + vec2((typeplot_shared_u_2.appearance.w * 0.42), 0.0)), code, typeplot_shared_u_2.appearance.w, typeplot_shared_u_2.labelStyle.y), (numberPlate(local, 0.0, 1.0, 0.5, typeplot_shared_u_2.appearance.w) * typeplot_shared_u_2.labelStyle.z));
}

float distanceCoverage(float distance_, float width) {
  if ((width <= 0.0)) {
    return 0.0;
  }
  float aa = ((1.0 / max(font.pixelRatio, 0.0001)) * 0.5);
  float _cse0 = (width * 0.5);
  return (1.0 - _smoothstep_f32(max(0.0, (_cse0 - aa)), (_cse0 + aa), distance_));
}

vec3 numberAt(vec2 pixel, vec2 anchor, float value, float spacing, float align, float size, float halo, float plate) {
  float _cse0 = (pixel.x - anchor.x);
  float _cse1 = (anchor.y - pixel.y);
  vec2 delta = vec2(_cse0, _cse1);
  if ((((_cse1 < 0.0) || (_cse1 > (size * 1.5))) || (abs(_cse0) > (size * 16.0)))) {
    return vec3(0.0);
  }
  return vec3(tickNumberLayers(delta, value, spacing, align, size, halo), (numberPlate(delta, value, spacing, align, size) * plate));
}

vec3 basisVector_flow56_fused_flow55_arg(vec3 p) {
  vec2 span = max(_flow56_fused_flow55_arg.plotSpan, vec2(0.00001));
  vec3 q = (p / vec3(span, max(span.x, span.y)));
  vec4 basis = _flow56_fused_flow55_arg.rotationBasis;
  float horizontal = ((q.x * basis.y) + (q.z * basis.x));
  float depth = (((-q.x) * basis.x) + (q.z * basis.y));
  return vec3(horizontal, ((q.y * basis.w) - (depth * basis.z)), ((q.y * basis.z) + (depth * basis.w)));
}

vec3 cameraPoint_flow56_fused_flow55_arg(vec3 p) {
  return basisVector_flow56_fused_flow55_arg(((_flow56_fused_flow55_arg.model * vec4(p, 1.0)).xyz - vec3(_flow56_fused_flow55_arg.plotCenter, _flow56_fused_flow55_arg.plotCenterZ)));
}

vec3 cameraVector_flow56_fused_flow55_arg(vec3 p) {
  return basisVector_flow56_fused_flow55_arg((_flow56_fused_flow55_arg.model * vec4(p, 0.0)).xyz);
}

vec3 inverseCamera_flow56_fused_flow55_arg(vec3 p) {
  vec4 basis = _flow56_fused_flow55_arg.rotationBasis;
  float y = ((p.y * basis.w) + (p.z * basis.z));
  float depth = (((-p.y) * basis.z) + (p.z * basis.w));
  vec3 q = vec3(((p.x * basis.y) - (depth * basis.x)), y, ((p.x * basis.x) + (depth * basis.y)));
  return (_flow56_fused_flow55_arg.inverseModel * vec4((q * vec3(_flow56_fused_flow55_arg.plotSpan, max(_flow56_fused_flow55_arg.plotSpan.x, _flow56_fused_flow55_arg.plotSpan.y))), 0.0)).xyz;
}

vec3 _spec2_homogeneous_flow56_fused_flow55_arg(vec3 p) {
  vec2 size = max(_flow56_fused_flow55_arg.resolution, vec2(1.0));
  vec3 _sel9 = cameraPoint_flow56_fused_flow55_arg(p);
  float w = mix(_flow56_fused_flow55_arg.cameraLens.y, (_flow56_fused_flow55_arg.cameraLens.y - _sel9.z), (_flow56_fused_flow55_arg.view3d == 2u));
  float focal = (1.0 / _flow56_fused_flow55_arg.cameraLens.x);
  return vec3((((vec2((_sel9.x / (size.x / size.y)), _sel9.y) * focal) + ((vec2(0.5) + _flow56_fused_flow55_arg.plotPan) * w)) * size), w);
}

vec2 project_flow56_fused_flow55_arg(vec3 p) {
  vec3 h = _spec2_homogeneous_flow56_fused_flow55_arg(p);
  return (h.xy / max(h.z, 0.101));
}

ViewRay viewRay_flow56_fused_flow55_arg(vec2 uv) {
  vec2 screen = ((uv - vec2(0.5)) - _flow56_fused_flow55_arg.plotPan);
  vec2 size = max(_flow56_fused_flow55_arg.resolution, vec2(1.0));
  vec2 cameraXY = (vec2((screen.x * (size.x / size.y)), screen.y) * _flow56_fused_flow55_arg.cameraLens.x);
  bool _cse0 = (_flow56_fused_flow55_arg.view3d == 2u);
  vec3 origin = mix(vec3((cameraXY * _flow56_fused_flow55_arg.cameraLens.y), _flow56_fused_flow55_arg.cameraLens.y), vec3(0.0, 0.0, _flow56_fused_flow55_arg.cameraLens.y), bvec3(_cse0));
  vec3 direction = mix(vec3(0.0, 0.0, -1.0), vec3(cameraXY, -1.0), bvec3(_cse0));
  return ViewRay((inverseCamera_flow56_fused_flow55_arg(origin) + (_flow56_fused_flow55_arg.inverseModel * vec4(_flow56_fused_flow55_arg.plotCenter, _flow56_fused_flow55_arg.plotCenterZ, 1.0)).xyz), inverseCamera_flow56_fused_flow55_arg(direction));
}

vec3 _spec3_homogeneous_flow56_fused_flow55_arg(vec3 p) {
  vec2 size = max(_flow56_fused_flow55_arg.resolution, vec2(1.0));
  vec3 _sel10 = cameraVector_flow56_fused_flow55_arg(p);
  float w = mix(0.0, (-_sel10.z), (_flow56_fused_flow55_arg.view3d == 2u));
  float focal = (1.0 / _flow56_fused_flow55_arg.cameraLens.x);
  return vec3((((vec2((_sel10.x / (size.x / size.y)), _sel10.y) * focal) + ((vec2(0.5) + _flow56_fused_flow55_arg.plotPan) * w)) * size), w);
}

float axisField_flow56_fused_gv0_flow56_fused_flow55_arg(vec2 pixel, vec3 axis) {
  vec3 _cse0 = vec3(0.0);
  vec3 origin = _spec2_homogeneous_flow56_fused_flow55_arg(_cse0);
  vec3 direction = _spec3_homogeneous_flow56_fused_flow55_arg(axis);
  vec3 coefficients = cross(origin, direction);
  float magnitude = length(coefficients.xy);
  float distance_ = length((pixel - project_flow56_fused_flow55_arg(_cse0)));
  distance_ = mix(distance_, (abs(dot(coefficients, vec3(pixel, 1.0))) / magnitude), (magnitude > 1e-12));
  vec3 transverse = (vec3(1.0) - axis);
  vec3 a = (_flow56_fused_gv0.origin * transverse);
  vec3 b = (_flow56_fused_gv0.direction * transverse);
  float depth = ((-dot(a, b)) / max(dot(b, b), 1e-20));
  float _sel1;
  if (((_flow56_fused_flow55_arg.view3d != 2u) || (depth >= 0.101))) {
    _sel1 = distanceCoverage(distance_, _flow56_fused_flow55_arg.appearance.x);
  } else {
    _sel1 = 0.0;
  }
  return _sel1;
}

vec2 _flow324_shared(float _flow322_input, float _flow323_input) {
  return max(vec2(length(vec2(dFdx(_flow322_input), dFdy(_flow322_input))), length(vec2(dFdx(_flow323_input), dFdy(_flow323_input)))), vec2(1e-20));
}

float groundField_flow56_fused_gv0_flow56_fused_flow55_arg(vec3 xLevels, vec3 zLevels) {
  vec2 _licm0 = vec2(xLevels.x, zLevels.x);
  vec2 _licm1 = vec2(xLevels.y, zLevels.y);
  float _licm2 = clamp(_flow56_fused_flow55_arg.labelStyle.x, 0.5, 2.0);
  float _licm3 = _flow56_fused_flow55_arg.appearance.y;
  float _cse0 = abs(_flow56_fused_gv0.direction.y);
  float denominator = mix(_flow56_fused_gv0.direction.y, mix(1e-8, -1e-8, (_flow56_fused_gv0.direction.y < 0.0)), (_cse0 < 1e-8));
  float depth = ((-_flow56_fused_gv0.origin.y) / denominator);
  vec2 ground = (_flow56_fused_gv0.origin + (_flow56_fused_gv0.direction * depth)).xz;
  vec2 gradient = _flow324_shared(ground.x, ground.y);
  float field = 0.0;
  float _cse1 = (1.0 / max(font.pixelRatio, 0.0001));
  vec2 _licm4 = vec2((12.0 / _licm2));
  vec2 _licm5 = vec2((28.0 / _licm2));
  for (int level = 0; (level < 2); level = (level + 1)) {
    bool _gv0 = (level == 0);
    vec2 spacing = mix(_licm1, _licm0, bvec2(_gv0));
    vec2 _gv1 = ((ground / spacing) + 0.5);
    vec2 distance_ = (((abs((fract(_gv1) - 0.5)) * spacing) / gradient) * _cse1);
    vec2 separation = ((spacing / gradient) * _cse1);
    vec2 fade = _smoothstep_vec2(_licm4, _licm5, separation);
    vec2 nearest = (floor(_gv1) * spacing);
    vec2 _sel2;
    if (_gv0) {
      _sel2 = vec2(tickOpacity(nearest.x, xLevels), tickOpacity(nearest.y, zLevels));
    } else {
      _sel2 = vec2(coarseTickOpacity(nearest.x, xLevels), coarseTickOpacity(nearest.y, zLevels));
    }
    vec2 weights = _sel2;
    field = max(field, max(((distanceCoverage(distance_.x, _licm3) * fade.x) * weights.x), ((distanceCoverage(distance_.y, _licm3) * fade.y) * weights.y)));
  }
  return mix(0.0, (field * _flow56_fused_flow55_arg.decorationOpacity.x), ((((_flow56_fused_flow55_arg.view3d != 2u) || (depth >= 0.101)) && (_cse0 >= 1e-8)) && ((_flow56_fused_flow55_arg.decorations & 1u) != 0u)));
}

PlotViewport PlotUniforms_as_PlotViewport_flow56_fused_flow55_arg() {
  return PlotViewport(_flow56_fused_flow55_arg.resolution, _flow56_fused_flow55_arg.plotCenter, _flow56_fused_flow55_arg.plotSpan, _flow56_fused_flow55_arg.plotRotation, _flow56_fused_flow55_arg.rotationBasis, _flow56_fused_flow55_arg.plotPan, _flow56_fused_flow55_arg.plotBlend, _flow56_fused_flow55_arg.appearance, _flow56_fused_flow55_arg.decorations, _flow56_fused_flow55_arg.labelStyle, _flow56_fused_flow55_arg.decorationOpacity);
}

vec2 _flow328_shared(vec2 _flow325_input, vec2 _flow326_input, float _flow327_input) {
  return ((_flow325_input + (_flow326_input * ((_flow327_input * 0.95) + 6.0))) + vec2(0.0, (_flow327_input * 0.65)));
}

bool _flow333_shared(vec2 _flow329_input, vec2 _flow330_input, float _flow331_input, float _flow332_input) {
  return all(lessThanEqual(abs((_flow329_input - _flow330_input)), vec2((((_flow331_input * 0.5) + 4.0) + (1.0 / max(_flow332_input, 0.0001))))));
}

vec4 cachedSpatialTicks_flow56_fused_flow55_arg(vec2 pixel, vec3 axis, int index) {
  int _licm0 = (index * 12);
  bool _licm1 = ((_flow56_fused_flow55_arg.decorations & 2u) != 0u);
  bool _licm2 = (_flow56_fused_flow55_arg.appearance.x > 0.0);
  float _licm3 = _flow56_fused_flow55_arg.appearance.x;
  float _licm4 = font.pixelRatio;
  float _licm5 = _flow56_fused_flow55_arg.labelStyle.y;
  float _licm6 = _flow56_fused_flow55_arg.labelStyle.z;
  float _licm7 = _flow56_fused_flow55_arg.decorationOpacity.y;
  vec2 size = max(_flow56_fused_flow55_arg.resolution, vec2(1.0));
  float fontSize = _flow56_fused_flow55_arg.appearance.w;
  vec3 _cse0 = vec3(0.0);
  vec3 axisLine = cross(_spec2_homogeneous_flow56_fused_flow55_arg(_cse0), _spec3_homogeneous_flow56_fused_flow55_arg(axis));
  float magnitude = length(axisLine.xy);
  float _cse1 = (1.0 / max(_licm4, 0.0001));
  if (((magnitude <= 1e-12) || ((abs(dot(axisLine, vec3(pixel, 1.0))) / magnitude) > (((fontSize * 6.0) + 12.0) + _cse1)))) {
    return vec4(0.0);
  }
  vec2 normal = (axisLine.xy / magnitude);
  float _gv0 = (-normal.x);
  vec2 tangent = vec2(normal.y, _gv0);
  float low = (min(0.0, (normal.y * size.x)) + min(0.0, (_gv0 * size.y)));
  float coordinate = ((dot(pixel, tangent) - low) / max(dot(abs(tangent), size), 1e-20));
  int column = clamp(_f2i(floor((coordinate * float(_flow56_fused_flow55_arg.curveTiles.w)))), 0, (int(_flow56_fused_flow55_arg.curveTiles.w) - 1));
  vec3 labels = _cse0;
  float ticks = 0.0;
  for (int candidate = 0; (candidate < 6); candidate = (candidate + 1)) {
    int row = (_licm0 + (candidate * 2));
    vec4 location = uintBitsToFloat(texelFetch(spatialLabels, ivec2(column, row), int(0u)));
    vec2 at = location.xy;
    vec2 outward = location.zw;
    vec2 anchor = _flow328_shared(at, outward, fontSize);
    vec2 delta = (pixel - anchor);
    bool nearLabel = (((_licm1 && (abs(delta.x) <= (fontSize * 9.0))) && (delta.y >= ((((-fontSize) * 1.5) - 3.0) - _cse1))) && (delta.y <= (3.0 + _cse1)));
    bool nearTick = (_licm2 && _flow333_shared(pixel, at, _licm3, _licm4));
    if (((nearLabel == false) && (nearTick == false))) {
      continue;
    }
    vec4 style = uintBitsToFloat(texelFetch(spatialLabels, ivec2(column, (row + 1)), int(0u)));
    if ((nearTick && (style.z > 0.0))) {
      ticks = max(ticks, (tickMark(pixel, at, tangent, 3.0, _licm3) * style.z));
    }
    if ((nearLabel && (style.w > 0.0))) {
      labels = max(labels, ((numberAt(pixel, anchor, style.x, style.y, 0.5, fontSize, _licm5, _licm6) * style.w) * _licm7));
    }
  }
  return vec4(ticks, labels);
}

SpatialDecor _flow56_fused(vec2 _flow38_input, PlotUniforms _flow39_input) {
  float _licm0 = _flow39_input.decorationOpacity.z;
  _flow56_fused_flow55_arg = PlotUniforms(_flow39_input.resolution, _flow39_input.plotCenter, _flow39_input.plotSpan, _flow39_input.plotRotation, _flow39_input.rotationBasis, _flow39_input.plotPan, _flow39_input.plotBlend, _flow39_input.appearance, _flow39_input.decorations, _flow39_input.labelStyle, _flow39_input.decorationOpacity, _flow39_input.axesModel, _flow39_input.inverseAxesModel, _flow39_input.axesModel, _flow39_input.inverseAxesModel, _flow39_input.sceneOpacity, _flow39_input.cameraLens, _flow39_input.plotCenterZ, _flow39_input.probe, _flow39_input.parameterFocusSeed, _flow39_input.view3d, _flow39_input.parameterBounds, _flow39_input.parameterMode, _flow39_input.curveQuality, _flow39_input.curvePattern, _flow39_input.curveTiles, _flow39_input.surfaceBounds, _flow39_input.surfaceDomainMode, _flow39_input.surfaceRange, _flow39_input.surfaceHeight, _flow39_input.surfaceDepth, _flow39_input.surfaceRender, _flow39_input.surfaceFlags);
  vec2 _flow41_local = max(_flow39_input.resolution, vec2(1.0));
  vec2 _flow42_local = (_flow38_input * _flow41_local);
  ViewRay _flow59_whole = viewRay_flow56_fused_flow55_arg(_flow38_input);
  vec3 _flow57_part = _flow59_whole.origin;
  vec3 _flow58_part = _flow59_whole.direction;
  vec3 _flow44_local = uintBitsToFloat(texelFetch(spatialLabels, ivec2(0, 37), int(0u))).xyz;
  vec3 _flow45_local = uintBitsToFloat(texelFetch(spatialLabels, ivec2(2, 37), int(0u))).xyz;
  _flow56_fused_gv0 = ViewRay(_flow57_part, _flow58_part);
  float _flow46_local = groundField_flow56_fused_gv0_flow56_fused_flow55_arg(_flow44_local, _flow45_local);
  vec3 _cse0 = vec3(1.0, 0.0, 0.0);
  vec4 _flow47_local = cachedSpatialTicks_flow56_fused_flow55_arg(_flow42_local, _cse0, 0);
  vec3 _cse1 = vec3(0.0, 1.0, 0.0);
  vec4 _flow48_local = cachedSpatialTicks_flow56_fused_flow55_arg(_flow42_local, _cse1, 1);
  vec3 _cse2 = vec3(0.0, 0.0, 1.0);
  vec4 _flow49_local = cachedSpatialTicks_flow56_fused_flow55_arg(_flow42_local, _cse2, 2);
  vec3 _flow50_local = max(max(_flow47_local.yzw, _flow48_local.yzw), _flow49_local.yzw);
  vec3 _cse3 = vec3(0.965, 0.973, 0.985);
  vec3 _flow51_local = mix(_cse3, vec3(0.8, 0.82, 0.85), (_flow46_local * 0.65));
  _flow51_local = mix(_flow51_local, vec3(0.67, 0.28, 0.25), axisField_flow56_fused_gv0_flow56_fused_flow55_arg(_flow42_local, _cse0));
  _flow51_local = mix(_flow51_local, vec3(0.23, 0.47, 0.3), axisField_flow56_fused_gv0_flow56_fused_flow55_arg(_flow42_local, _cse1));
  _flow51_local = mix(_flow51_local, vec3(0.4, 0.35, 0.62), axisField_flow56_fused_gv0_flow56_fused_flow55_arg(_flow42_local, _cse2));
  _flow51_local = mix(_flow51_local, vec3(0.25, 0.29, 0.35), max(max(_flow47_local.x, _flow48_local.x), _flow49_local.x));
  if (((_flow39_input.decorations & 4u) != 0u)) {
    for (int _flow52_local = 0; (_flow52_local < 3); _flow52_local = (_flow52_local + 1)) {
      vec4 _flow53_local = uintBitsToFloat(texelFetch(spatialLabels, ivec2(_flow52_local, 36), int(0u)));
      if ((_flow53_local.w > 0.0)) {
        _flow50_local = max(_flow50_local, (axisLabel(_flow42_local, _flow53_local.xy, _f2i(_flow53_local.z), PlotUniforms_as_PlotViewport_flow56_fused_flow55_arg()) * _licm0));
      }
    }
  }
  return SpatialDecor(mix(_cse3, _flow51_local, _flow39_input.sceneOpacity.x), (_flow50_local * _flow39_input.sceneOpacity.x));
}

vec4 sceneBackdrop(vec2 uv, PlotUniforms typeplot_shared_u_31) {
  return vec4(_flow56_fused(uv, typeplot_shared_u_31).color, 1.0);
}

PlotUniforms Uniforms_as_PlotUniforms_u() {
  return PlotUniforms(u.resolution, u.plotCenter, u.plotSpan, u.plotRotation, u.rotationBasis, u.plotPan, u.plotBlend, u.appearance, u.decorations, u.labelStyle, u.decorationOpacity, u.model, u.inverseModel, u.axesModel, u.inverseAxesModel, u.sceneOpacity, u.cameraLens, u.plotCenterZ, u.probe, u.parameterFocusSeed, u.view3d, u.parameterBounds, u.parameterMode, u.curveQuality, u.curvePattern, u.curveTiles, u.surfaceBounds, u.surfaceDomainMode, u.surfaceRange, u.surfaceHeight, u.surfaceDepth, u.surfaceRender, u.surfaceFlags);
}
in vec2 uv;
layout(location = 0) out vec4 _ret;

void main() {
  _ret = sceneBackdrop(uv, Uniforms_as_PlotUniforms_u());
}
`,blocks:{u:"u_block_",font:"font_block_"},samplers:{spatialLabels:null,glyphAtlas:null}},drawBackdropReference:{fragment:`#version 300 es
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

struct PlotViewport {
  vec2 resolution;
  vec2 plotCenter;
  vec2 plotSpan;
  vec2 plotRotation;
  vec4 rotationBasis;
  vec2 plotPan;
  float plotBlend;
  vec4 appearance;
  uint decorations;
  vec4 labelStyle;
  vec3 decorationOpacity;
};

struct PlotUniforms {
  vec2 resolution;
  vec2 plotCenter;
  vec2 plotSpan;
  vec2 plotRotation;
  vec4 rotationBasis;
  vec2 plotPan;
  float plotBlend;
  vec4 appearance;
  uint decorations;
  vec4 labelStyle;
  vec3 decorationOpacity;
  mat4 model;
  mat4 inverseModel;
  mat4 axesModel;
  mat4 inverseAxesModel;
  vec2 sceneOpacity;
  vec2 cameraLens;
  float plotCenterZ;
  float probe;
  float parameterFocusSeed;
  uint view3d;
  vec2 parameterBounds;
  uint parameterMode;
  uvec2 curveQuality;
  vec4 curvePattern;
  uvec4 curveTiles;
  vec4 surfaceBounds;
  uint surfaceDomainMode;
  vec2 surfaceRange;
  vec2 surfaceHeight;
  vec2 surfaceDepth;
  vec4 surfaceRender;
  uint surfaceFlags;
};

struct ViewRay {
  vec3 origin;
  vec3 direction;
};

struct SpatialDecor {
  vec3 color;
  vec3 labels;
};

struct Uniforms {
  vec2 resolution;
  vec2 plotCenter;
  vec2 plotSpan;
  vec2 plotRotation;
  vec4 rotationBasis;
  vec2 plotPan;
  float plotBlend;
  vec4 appearance;
  uint decorations;
  vec4 labelStyle;
  vec3 decorationOpacity;
  mat4 model;
  mat4 inverseModel;
  mat4 axesModel;
  mat4 inverseAxesModel;
  vec2 sceneOpacity;
  vec2 cameraLens;
  float plotCenterZ;
  float probe;
  float parameterFocusSeed;
  uint view3d;
  vec2 parameterBounds;
  uint parameterMode;
  uvec2 curveQuality;
  vec4 curvePattern;
  uvec4 curveTiles;
  vec4 surfaceBounds;
  uint surfaceDomainMode;
  vec2 surfaceRange;
  vec2 surfaceHeight;
  vec2 surfaceDepth;
  vec4 surfaceRender;
  uint surfaceFlags;
  float gridXMin;
  float gridXMax;
  float gridZMin;
  float gridZMax;
  float gridRows;
  float gridColumns;
  float gridCount;
  float heightScale;
  float heightOffset;
};
PlotUniforms _flow91_fused_flow90_arg;
ViewRay _flow91_fused_gv0;
layout(std140) uniform u_block_ {
  Uniforms u;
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

vec2 _smoothstep_vec2(vec2 lo, vec2 hi, vec2 x) {
  return mix(smoothstep(lo, hi, x), vec2(greaterThan(x, lo)), equal(lo, hi));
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
  int _i1ret = 0;
  bool _cse0 = (code >= 32);
  int _cse1 = (code - 32);
  if ((_cse0 && (code < 256))) {
    _i1ret = _cse1;
  } else {
    if (((code >= 880) && (code < 1024))) {
      _i1ret = ((224 + code) - 880);
    } else {
      if (((code >= 12592) && (code < 12688))) {
        _i1ret = ((368 + code) - 12592);
      } else {
        _i1ret = (((code >= 44032) && (code <= 55203)) ? ((464 + code) - 44032) : (((code >= 8192) && (code < 8960)) ? ((11636 + code) - 8192) : 12404));
      }
    }
  }
  int index = _i1ret;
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
      int _i2ret = 0;
      int _i2_i = index;
      if ((n.negative && (_i2_i == 0))) {
        _i2ret = 45;
      } else {
        _i2_i = (_i2_i - (n.negative ? 1 : 0));
        if (n.scientific) {
          bool _gv0 = (n.decimals > 0);
          int _i2_mantissaLength = (1 + (_gv0 ? (1 + n.decimals) : 0));
          if ((_i2_i < _i2_mantissaLength)) {
            if ((_gv0 && (_i2_i == 1))) {
              _i2ret = 46;
            } else {
              int _i2_digit = (_i2_i - ((_i2_i > 1) ? 1 : 0));
              _i2ret = (48 + _irem(_f2i(floor((n.value / pow(10.0, float((n.decimals - _i2_digit)))))), 10));
            }
          } else {
            int _i2_suffix = (_i2_i - _i2_mantissaLength);
            if ((_i2_suffix == 0)) {
              _i2ret = 101;
            } else {
              if ((_i2_suffix == 1)) {
                _i2ret = ((n.exponent < 0) ? 45 : 43);
              } else {
                _i2ret = ((_i2_suffix == 2) ? (48 + (abs(n.exponent) / 10)) : (48 + _irem(abs(n.exponent), 10)));
              }
            }
          }
        } else {
          if (((n.decimals > 0) && (_i2_i == n.digits))) {
            _i2ret = 46;
          } else {
            int _i2_digit_1 = (_i2_i - ((_i2_i > n.digits) ? 1 : 0));
            _i2ret = (48 + _irem(_f2i(floor((n.value / pow(10.0, float((((n.digits + n.decimals) - _i2_digit_1) - 1)))))), 10));
          }
        }
      }
      coverage = max(coverage, glyphLayers(local, _i2ret, fontSize, halo));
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

float numberPlate(vec2 p, float value, float spacing, float align, float size) {
  float width = numberWidth(value, spacing, size);
  vec2 center = vec2((width * (0.5 - align)), (size * 0.76));
  vec2 half_ = vec2(((width * 0.5) + 3.5), ((size * 0.55) + 2.0));
  vec2 q = ((abs((p - center)) - half_) + vec2(3.0));
  float distance_ = ((length(max(q, vec2(0.0))) + min(max(q.x, q.y), 0.0)) - 3.0);
  float _cse0 = (1.0 / max(font.pixelRatio, 0.0001));
  return (1.0 - _smoothstep_f32(((-_cse0) * 0.5), (_cse0 * 0.5), distance_));
}

float coarseTickOpacity(float value, vec3 levels) {
  float multiple = (value / levels.x);
  return mix((1.0 - levels.z), 1.0, (abs((multiple - floor((multiple + 0.5)))) < 0.001));
}

bool _flow321_shared(vec2 _flow317_input, vec2 _flow318_input, float _flow319_input, float _flow320_input) {
  return any(greaterThan(abs((_flow317_input - _flow318_input)), vec2((((_flow319_input * 1.5) + 4.0) + (1.0 / max(_flow320_input, 0.0001))))));
}

vec3 axisLabel(vec2 pixel, vec2 at, int code, PlotViewport typeplot_shared_u_2) {
  if (_flow321_shared(pixel, at, typeplot_shared_u_2.appearance.w, font.pixelRatio)) {
    return vec3(0.0);
  }
  vec2 local = vec2((pixel.x - at.x), ((at.y - pixel.y) + (typeplot_shared_u_2.appearance.w * 0.75)));
  return vec3(glyphLayers((local + vec2((typeplot_shared_u_2.appearance.w * 0.42), 0.0)), code, typeplot_shared_u_2.appearance.w, typeplot_shared_u_2.labelStyle.y), (numberPlate(local, 0.0, 1.0, 0.5, typeplot_shared_u_2.appearance.w) * typeplot_shared_u_2.labelStyle.z));
}

float distanceCoverage(float distance_, float width) {
  if ((width <= 0.0)) {
    return 0.0;
  }
  float aa = ((1.0 / max(font.pixelRatio, 0.0001)) * 0.5);
  float _cse0 = (width * 0.5);
  return (1.0 - _smoothstep_f32(max(0.0, (_cse0 - aa)), (_cse0 + aa), distance_));
}

vec3 numberAt(vec2 pixel, vec2 anchor, float value, float spacing, float align, float size, float halo, float plate) {
  float _cse0 = (pixel.x - anchor.x);
  float _cse1 = (anchor.y - pixel.y);
  vec2 delta = vec2(_cse0, _cse1);
  if ((((_cse1 < 0.0) || (_cse1 > (size * 1.5))) || (abs(_cse0) > (size * 16.0)))) {
    return vec3(0.0);
  }
  return vec3(tickNumberLayers(delta, value, spacing, align, size, halo), (numberPlate(delta, value, spacing, align, size) * plate));
}

vec3 basisVector_flow91_fused_flow90_arg(vec3 p) {
  vec2 span = max(_flow91_fused_flow90_arg.plotSpan, vec2(0.00001));
  vec3 q = (p / vec3(span, max(span.x, span.y)));
  vec4 basis = _flow91_fused_flow90_arg.rotationBasis;
  float horizontal = ((q.x * basis.y) + (q.z * basis.x));
  float depth = (((-q.x) * basis.x) + (q.z * basis.y));
  return vec3(horizontal, ((q.y * basis.w) - (depth * basis.z)), ((q.y * basis.z) + (depth * basis.w)));
}

vec3 cameraPoint_flow91_fused_flow90_arg(vec3 p) {
  return basisVector_flow91_fused_flow90_arg(((_flow91_fused_flow90_arg.model * vec4(p, 1.0)).xyz - vec3(_flow91_fused_flow90_arg.plotCenter, _flow91_fused_flow90_arg.plotCenterZ)));
}

vec3 cameraVector_flow91_fused_flow90_arg(vec3 p) {
  return basisVector_flow91_fused_flow90_arg((_flow91_fused_flow90_arg.model * vec4(p, 0.0)).xyz);
}

vec3 inverseCamera_flow91_fused_flow90_arg(vec3 p) {
  vec4 basis = _flow91_fused_flow90_arg.rotationBasis;
  float y = ((p.y * basis.w) + (p.z * basis.z));
  float depth = (((-p.y) * basis.z) + (p.z * basis.w));
  vec3 q = vec3(((p.x * basis.y) - (depth * basis.x)), y, ((p.x * basis.x) + (depth * basis.y)));
  return (_flow91_fused_flow90_arg.inverseModel * vec4((q * vec3(_flow91_fused_flow90_arg.plotSpan, max(_flow91_fused_flow90_arg.plotSpan.x, _flow91_fused_flow90_arg.plotSpan.y))), 0.0)).xyz;
}

vec3 _spec2_homogeneous_flow91_fused_flow90_arg(vec3 p) {
  vec2 size = max(_flow91_fused_flow90_arg.resolution, vec2(1.0));
  vec3 _sel9 = cameraPoint_flow91_fused_flow90_arg(p);
  float w = mix(_flow91_fused_flow90_arg.cameraLens.y, (_flow91_fused_flow90_arg.cameraLens.y - _sel9.z), (_flow91_fused_flow90_arg.view3d == 2u));
  float focal = (1.0 / _flow91_fused_flow90_arg.cameraLens.x);
  return vec3((((vec2((_sel9.x / (size.x / size.y)), _sel9.y) * focal) + ((vec2(0.5) + _flow91_fused_flow90_arg.plotPan) * w)) * size), w);
}

vec2 project_flow91_fused_flow90_arg(vec3 p) {
  vec3 h = _spec2_homogeneous_flow91_fused_flow90_arg(p);
  return (h.xy / max(h.z, 0.101));
}

float cameraDistance_flow91_fused_flow90_arg(vec3 p) {
  return (_flow91_fused_flow90_arg.cameraLens.y - cameraPoint_flow91_fused_flow90_arg(p).z);
}

bool inFront_flow91_fused_flow90_arg(vec3 p) {
  return ((_flow91_fused_flow90_arg.view3d != 2u) || (cameraDistance_flow91_fused_flow90_arg(p) >= 0.101));
}

ViewRay viewRay_flow91_fused_flow90_arg(vec2 uv) {
  vec2 screen = ((uv - vec2(0.5)) - _flow91_fused_flow90_arg.plotPan);
  vec2 size = max(_flow91_fused_flow90_arg.resolution, vec2(1.0));
  vec2 cameraXY = (vec2((screen.x * (size.x / size.y)), screen.y) * _flow91_fused_flow90_arg.cameraLens.x);
  bool _cse0 = (_flow91_fused_flow90_arg.view3d == 2u);
  vec3 origin = mix(vec3((cameraXY * _flow91_fused_flow90_arg.cameraLens.y), _flow91_fused_flow90_arg.cameraLens.y), vec3(0.0, 0.0, _flow91_fused_flow90_arg.cameraLens.y), bvec3(_cse0));
  vec3 direction = mix(vec3(0.0, 0.0, -1.0), vec3(cameraXY, -1.0), bvec3(_cse0));
  return ViewRay((inverseCamera_flow91_fused_flow90_arg(origin) + (_flow91_fused_flow90_arg.inverseModel * vec4(_flow91_fused_flow90_arg.plotCenter, _flow91_fused_flow90_arg.plotCenterZ, 1.0)).xyz), inverseCamera_flow91_fused_flow90_arg(direction));
}

vec3 _spec3_homogeneous_flow91_fused_flow90_arg(vec3 p) {
  vec2 size = max(_flow91_fused_flow90_arg.resolution, vec2(1.0));
  vec3 _sel10 = cameraVector_flow91_fused_flow90_arg(p);
  float w = mix(0.0, (-_sel10.z), (_flow91_fused_flow90_arg.view3d == 2u));
  float focal = (1.0 / _flow91_fused_flow90_arg.cameraLens.x);
  return vec3((((vec2((_sel10.x / (size.x / size.y)), _sel10.y) * focal) + ((vec2(0.5) + _flow91_fused_flow90_arg.plotPan) * w)) * size), w);
}

float axisField_flow91_fused_gv0_flow91_fused_flow90_arg(vec2 pixel, vec3 axis) {
  vec3 _cse0 = vec3(0.0);
  vec3 origin = _spec2_homogeneous_flow91_fused_flow90_arg(_cse0);
  vec3 direction = _spec3_homogeneous_flow91_fused_flow90_arg(axis);
  vec3 coefficients = cross(origin, direction);
  float magnitude = length(coefficients.xy);
  float distance_ = length((pixel - project_flow91_fused_flow90_arg(_cse0)));
  distance_ = mix(distance_, (abs(dot(coefficients, vec3(pixel, 1.0))) / magnitude), (magnitude > 1e-12));
  vec3 transverse = (vec3(1.0) - axis);
  vec3 a = (_flow91_fused_gv0.origin * transverse);
  vec3 b = (_flow91_fused_gv0.direction * transverse);
  float depth = ((-dot(a, b)) / max(dot(b, b), 1e-20));
  float _sel1;
  if (((_flow91_fused_flow90_arg.view3d != 2u) || (depth >= 0.101))) {
    _sel1 = distanceCoverage(distance_, _flow91_fused_flow90_arg.appearance.x);
  } else {
    _sel1 = 0.0;
  }
  return _sel1;
}

vec2 _flow324_shared(float _flow322_input, float _flow323_input) {
  return max(vec2(length(vec2(dFdx(_flow322_input), dFdy(_flow322_input))), length(vec2(dFdx(_flow323_input), dFdy(_flow323_input)))), vec2(1e-20));
}

float groundField_flow91_fused_gv0_flow91_fused_flow90_arg(vec3 xLevels, vec3 zLevels) {
  vec2 _licm0 = vec2(xLevels.x, zLevels.x);
  vec2 _licm1 = vec2(xLevels.y, zLevels.y);
  float _licm2 = clamp(_flow91_fused_flow90_arg.labelStyle.x, 0.5, 2.0);
  float _licm3 = _flow91_fused_flow90_arg.appearance.y;
  float _cse0 = abs(_flow91_fused_gv0.direction.y);
  float denominator = mix(_flow91_fused_gv0.direction.y, mix(1e-8, -1e-8, (_flow91_fused_gv0.direction.y < 0.0)), (_cse0 < 1e-8));
  float depth = ((-_flow91_fused_gv0.origin.y) / denominator);
  vec2 ground = (_flow91_fused_gv0.origin + (_flow91_fused_gv0.direction * depth)).xz;
  vec2 gradient = _flow324_shared(ground.x, ground.y);
  float field = 0.0;
  float _cse1 = (1.0 / max(font.pixelRatio, 0.0001));
  vec2 _licm4 = vec2((12.0 / _licm2));
  vec2 _licm5 = vec2((28.0 / _licm2));
  for (int level = 0; (level < 2); level = (level + 1)) {
    bool _gv0 = (level == 0);
    vec2 spacing = mix(_licm1, _licm0, bvec2(_gv0));
    vec2 _gv1 = ((ground / spacing) + 0.5);
    vec2 distance_ = (((abs((fract(_gv1) - 0.5)) * spacing) / gradient) * _cse1);
    vec2 separation = ((spacing / gradient) * _cse1);
    vec2 fade = _smoothstep_vec2(_licm4, _licm5, separation);
    vec2 nearest = (floor(_gv1) * spacing);
    vec2 _sel2;
    if (_gv0) {
      _sel2 = vec2(tickOpacity(nearest.x, xLevels), tickOpacity(nearest.y, zLevels));
    } else {
      _sel2 = vec2(coarseTickOpacity(nearest.x, xLevels), coarseTickOpacity(nearest.y, zLevels));
    }
    vec2 weights = _sel2;
    field = max(field, max(((distanceCoverage(distance_.x, _licm3) * fade.x) * weights.x), ((distanceCoverage(distance_.y, _licm3) * fade.y) * weights.y)));
  }
  return mix(0.0, (field * _flow91_fused_flow90_arg.decorationOpacity.x), ((((_flow91_fused_flow90_arg.view3d != 2u) || (depth >= 0.101)) && (_cse0 >= 1e-8)) && ((_flow91_fused_flow90_arg.decorations & 1u) != 0u)));
}

float axisParameter_flow91_fused_flow90_arg(vec2 pixel, vec3 axis) {
  vec3 origin = _spec2_homogeneous_flow91_fused_flow90_arg(vec3(0.0));
  vec3 direction = _spec3_homogeneous_flow91_fused_flow90_arg(axis);
  vec3 line = cross(origin, direction);
  vec2 foot = (pixel - ((line.xy * dot(line, vec3(pixel, 1.0))) / max(dot(line.xy, line.xy), 1e-20)));
  vec2 slope = (direction.xy - (foot * direction.z));
  return (dot(((foot * origin.z) - origin.xy), slope) / max(dot(slope, slope), 1e-20));
}

PlotViewport PlotUniforms_as_PlotViewport_flow91_fused_flow90_arg() {
  return PlotViewport(_flow91_fused_flow90_arg.resolution, _flow91_fused_flow90_arg.plotCenter, _flow91_fused_flow90_arg.plotSpan, _flow91_fused_flow90_arg.plotRotation, _flow91_fused_flow90_arg.rotationBasis, _flow91_fused_flow90_arg.plotPan, _flow91_fused_flow90_arg.plotBlend, _flow91_fused_flow90_arg.appearance, _flow91_fused_flow90_arg.decorations, _flow91_fused_flow90_arg.labelStyle, _flow91_fused_flow90_arg.decorationOpacity);
}

vec3 spatialLevels_flow91_fused_flow90_arg(vec3 axis) {
  float center = axisParameter_flow91_fused_flow90_arg((max(_flow91_fused_flow90_arg.resolution, vec2(1.0)) * 0.5), axis);
  float span = max(_flow91_fused_flow90_arg.plotSpan.x, _flow91_fused_flow90_arg.plotSpan.y);
  float h = (span * 0.001);
  vec2 tangent = ((project_flow91_fused_flow90_arg((axis * (center + h))) - project_flow91_fused_flow90_arg((axis * (center - h)))) / (2.0 * h));
  float pixels = max((length(tangent) * span), 1.0);
  bool horizontal = (abs(tangent.x) >= (abs(tangent.y) * 0.7));
  PlotViewport _i3a4 = PlotUniforms_as_PlotViewport_flow91_fused_flow90_arg();
  float _i3_size = _i3a4.appearance.w;
  float _i3_rough = (((span * _i3_size) * 4.0) / max(pixels, 1.0));
  float _lc0 = (span * 0.5);
  float _i3_width = max(numberWidth((center - _lc0), _i3_rough, _i3_size), numberWidth((center + _lc0), _i3_rough, _i3_size));
  float _i3_gap = mix((_i3_size * 2.6), max((_i3_size * 3.5), (_i3_width + (_i3_size * 1.3))), horizontal);
  vec3 _i3ret = tickLevels(((span * _i3_gap) / max((pixels * _i3a4.labelStyle.x), 1.0)));
  return _i3ret;
}

vec2 _flow328_shared(vec2 _flow325_input, vec2 _flow326_input, float _flow327_input) {
  return ((_flow325_input + (_flow326_input * ((_flow327_input * 0.95) + 6.0))) + vec2(0.0, (_flow327_input * 0.65)));
}

bool _flow333_shared(vec2 _flow329_input, vec2 _flow330_input, float _flow331_input, float _flow332_input) {
  return all(lessThanEqual(abs((_flow329_input - _flow330_input)), vec2((((_flow331_input * 0.5) + 4.0) + (1.0 / max(_flow332_input, 0.0001))))));
}

float _flow340_shared(float _flow334_input, float _flow335_input, float _flow336_input, float _flow337_input, float _flow338_input, float _flow339_input) {
  float _cse0 = (_flow335_input * 0.5);
  return min(min(((_flow334_input - _cse0) - 3.0), (((_flow336_input - _flow334_input) - _cse0) - 3.0)), min((_flow337_input - (_flow338_input * 1.5)), (_flow339_input - _flow337_input)));
}

vec4 spatialTicks_flow91_fused_flow90_arg(vec2 pixel, vec3 axis, vec3 levels, float priority) {
  float _licm0 = levels.x;
  float _licm1 = levels.y;
  bool _licm2 = (_flow91_fused_flow90_arg.appearance.x > 0.0);
  float _licm3 = _flow91_fused_flow90_arg.appearance.x;
  float _licm4 = font.pixelRatio;
  float _licm5 = (levels.x * 0.001);
  float _licm6 = mix(0.0, 1.0, (axis.x > 0.0));
  float _licm7 = _flow91_fused_flow90_arg.labelStyle.y;
  float _licm8 = _flow91_fused_flow90_arg.labelStyle.z;
  float _licm9 = _flow91_fused_flow90_arg.decorationOpacity.y;
  vec2 size = max(_flow91_fused_flow90_arg.resolution, vec2(1.0));
  float fontSize = _flow91_fused_flow90_arg.appearance.w;
  vec3 _cse0 = vec3(0.0);
  vec3 originH = _spec2_homogeneous_flow91_fused_flow90_arg(_cse0);
  vec3 directionH = _spec3_homogeneous_flow91_fused_flow90_arg(axis);
  vec3 axisLine = cross(originH, directionH);
  float magnitude = length(axisLine.xy);
  if (((magnitude <= 1e-12) || ((abs(dot(axisLine, vec3(pixel, 1.0))) / magnitude) > ((fontSize * 6.0) + 12.0)))) {
    return vec4(0.0);
  }
  vec2 normal = (axisLine.xy / magnitude);
  vec2 tangent = vec2(normal.y, (-normal.x));
  float sign_ = mix(mix(1.0, -1.0, (normal.y > 0.0)), mix(1.0, -1.0, (normal.x > 0.0)), (axis.y > 0.0));
  vec2 outward = (normal * sign_);
  float value = axisParameter_flow91_fused_flow90_arg(pixel, axis);
  vec3 labels = _cse0;
  float ticks = 0.0;
  bool _cse1 = ((_flow91_fused_flow90_arg.decorations & 2u) != 0u);
  for (int index = 0; (index < 6); index = (index + 1)) {
    bool _gv0 = (index < 3);
    float stride = mix(_licm1, _licm0, _gv0);
    float nearest = (floor(((value / stride) + 0.5)) * stride);
    float t = (nearest + (float(((index % 3) - 1)) * stride));
    vec3 world = (axis * t);
    if (inFront_flow91_fused_flow90_arg(world)) {
      vec2 at = project_flow91_fused_flow90_arg(world);
      vec2 anchor = _flow328_shared(at, outward, fontSize);
      vec2 delta = (pixel - anchor);
      bool nearLabel = (((_cse1 && (abs(delta.x) <= (fontSize * 9.0))) && (delta.y >= (((-fontSize) * 1.5) - 3.0))) && (delta.y <= 3.0));
      bool nearTick = (_licm2 && _flow333_shared(pixel, at, _licm3, _licm4));
      if (((nearLabel == false) && (nearTick == false))) {
        continue;
      }
      vec2 before = project_flow91_fused_flow90_arg((axis * (t - stride)));
      vec2 after = project_flow91_fused_flow90_arg((axis * (t + stride)));
      float width = numberWidth(t, _licm0, fontSize);
      float room = _flow340_shared(anchor.x, width, size.x, anchor.y, fontSize, size.y);
      vec2 separation = min(abs((at - before)), abs((after - at)));
      float _gv1 = (width + fontSize);
      float _gv2 = ((fontSize * 1.8) + 6.0);
      float fit = smoothstep(0.85, 1.15, max((separation.x / _gv1), (separation.y / _gv2)));
      float _sel3;
      if (_gv0) {
        _sel3 = tickOpacity(t, levels);
      } else {
        _sel3 = coarseTickOpacity(t, levels);
      }
      float visibility = (_sel3 * fit);
      ticks = max(ticks, (tickMark(pixel, at, tangent, 3.0, _licm3) * visibility));
      bool zero = (abs(t) <= _licm5);
      float originDistance = length((at - project_flow91_fused_flow90_arg(_cse0)));
      float crossing = mix(_smoothstep_f32((fontSize * 2.0), (fontSize * 4.0), originDistance), _licm6, zero);
      if (_cse1) {
        labels = max(labels, (((((numberAt(pixel, anchor, t, _licm0, 0.5, fontSize, _licm7, _licm8) * _licm9) * visibility) * smoothstep(0.0, 6.0, room)) * crossing) * priority));
      }
    }
  }
  return vec4(ticks, labels);
}

SpatialDecor _flow91_fused(vec2 _flow63_input, PlotUniforms _flow64_input) {
  vec2 _licm0 = vec2(10.0, 18.0);
  float _licm1 = _flow64_input.decorationOpacity.z;
  _flow91_fused_flow90_arg = PlotUniforms(_flow64_input.resolution, _flow64_input.plotCenter, _flow64_input.plotSpan, _flow64_input.plotRotation, _flow64_input.rotationBasis, _flow64_input.plotPan, _flow64_input.plotBlend, _flow64_input.appearance, _flow64_input.decorations, _flow64_input.labelStyle, _flow64_input.decorationOpacity, _flow64_input.axesModel, _flow64_input.inverseAxesModel, _flow64_input.axesModel, _flow64_input.inverseAxesModel, _flow64_input.sceneOpacity, _flow64_input.cameraLens, _flow64_input.plotCenterZ, _flow64_input.probe, _flow64_input.parameterFocusSeed, _flow64_input.view3d, _flow64_input.parameterBounds, _flow64_input.parameterMode, _flow64_input.curveQuality, _flow64_input.curvePattern, _flow64_input.curveTiles, _flow64_input.surfaceBounds, _flow64_input.surfaceDomainMode, _flow64_input.surfaceRange, _flow64_input.surfaceHeight, _flow64_input.surfaceDepth, _flow64_input.surfaceRender, _flow64_input.surfaceFlags);
  vec2 _flow66_local = max(_flow64_input.resolution, vec2(1.0));
  vec2 _flow67_local = (_flow63_input * _flow66_local);
  vec3 _cse0 = vec3(1.0, 0.0, 0.0);
  vec3 _flow68_local = spatialLevels_flow91_fused_flow90_arg(_cse0);
  vec3 _cse1 = vec3(0.0, 1.0, 0.0);
  vec3 _flow69_local = spatialLevels_flow91_fused_flow90_arg(_cse1);
  vec3 _cse2 = vec3(0.0, 0.0, 1.0);
  vec3 _flow70_local = spatialLevels_flow91_fused_flow90_arg(_cse2);
  ViewRay _flow94_whole = viewRay_flow91_fused_flow90_arg(_flow63_input);
  vec3 _flow92_part = _flow94_whole.origin;
  vec3 _flow93_part = _flow94_whole.direction;
  _flow91_fused_gv0 = ViewRay(_flow92_part, _flow93_part);
  float _flow72_local = groundField_flow91_fused_gv0_flow91_fused_flow90_arg(_flow68_local, _flow70_local);
  vec4 _flow73_local = spatialTicks_flow91_fused_flow90_arg(_flow67_local, _cse0, _flow68_local, 1.0);
  vec4 _flow74_local = spatialTicks_flow91_fused_flow90_arg(_flow67_local, _cse1, _flow69_local, 1.0);
  vec2 _flow75_local = project_flow91_fused_flow90_arg(vec3(0.0));
  vec3 _flow76_local = _spec3_homogeneous_flow91_fused_flow90_arg(_cse0);
  vec3 _flow77_local = _spec3_homogeneous_flow91_fused_flow90_arg(_cse2);
  vec2 _cse3 = vec2(1e-12);
  vec2 _flow78_local = normalize(((_flow76_local.xy - (_flow75_local * _flow76_local.z)) + _cse3));
  vec2 _flow79_local = normalize(((_flow77_local.xy - (_flow75_local * _flow77_local.z)) + _cse3));
  float _flow80_local = abs(((_flow78_local.x * _flow79_local.y) - (_flow78_local.y * _flow79_local.x)));
  vec4 _flow81_local = spatialTicks_flow91_fused_flow90_arg(_flow67_local, _cse2, _flow70_local, smoothstep(0.08, 0.25, _flow80_local));
  vec3 _flow82_local = max(max(_flow73_local.yzw, _flow74_local.yzw), _flow81_local.yzw);
  vec3 _cse4 = vec3(0.965, 0.973, 0.985);
  vec3 _flow83_local = mix(_cse4, vec3(0.8, 0.82, 0.85), (_flow72_local * 0.65));
  _flow83_local = mix(_flow83_local, vec3(0.67, 0.28, 0.25), axisField_flow91_fused_gv0_flow91_fused_flow90_arg(_flow67_local, _cse0));
  _flow83_local = mix(_flow83_local, vec3(0.23, 0.47, 0.3), axisField_flow91_fused_gv0_flow91_fused_flow90_arg(_flow67_local, _cse1));
  _flow83_local = mix(_flow83_local, vec3(0.4, 0.35, 0.62), axisField_flow91_fused_gv0_flow91_fused_flow90_arg(_flow67_local, _cse2));
  _flow83_local = mix(_flow83_local, vec3(0.25, 0.29, 0.35), max(max(_flow73_local.x, _flow74_local.x), _flow81_local.x));
  if (((_flow64_input.decorations & 4u) != 0u)) {
    vec2 _cse5 = vec2(18.0);
    for (int _flow84_local = 0; (_flow84_local < 3); _flow84_local = (_flow84_local + 1)) {
      vec3 _flow85_local = mix(mix(_cse2, _cse1, bvec3((_flow84_local == 1))), _cse0, bvec3((_flow84_local == 0)));
      vec2 _flow86_local = mix(vec2((_flow66_local.x - 30.0), (_flow66_local.y * 0.5)), vec2((_flow66_local.x * 0.5), (_flow66_local.y - 30.0)), bvec2((_flow84_local == 1)));
      vec3 _flow87_local = (_flow85_local * axisParameter_flow91_fused_flow90_arg(_flow86_local, _flow85_local));
      if (inFront_flow91_fused_flow90_arg(_flow87_local)) {
        vec2 _flow88_local = clamp((project_flow91_fused_flow90_arg(_flow87_local) + _licm0), _cse5, (_flow66_local - _cse5));
        _flow82_local = max(_flow82_local, (axisLabel(_flow67_local, _flow88_local, (120 + _flow84_local), PlotUniforms_as_PlotViewport_flow91_fused_flow90_arg()) * _licm1));
      }
    }
  }
  return SpatialDecor(mix(_cse4, _flow83_local, _flow64_input.sceneOpacity.x), (_flow82_local * _flow64_input.sceneOpacity.x));
}

vec4 sceneBackdropReference(vec2 uv, PlotUniforms typeplot_shared_u_32) {
  return vec4(_flow91_fused(uv, typeplot_shared_u_32).color, 1.0);
}

PlotUniforms Uniforms_as_PlotUniforms_u() {
  return PlotUniforms(u.resolution, u.plotCenter, u.plotSpan, u.plotRotation, u.rotationBasis, u.plotPan, u.plotBlend, u.appearance, u.decorations, u.labelStyle, u.decorationOpacity, u.model, u.inverseModel, u.axesModel, u.inverseAxesModel, u.sceneOpacity, u.cameraLens, u.plotCenterZ, u.probe, u.parameterFocusSeed, u.view3d, u.parameterBounds, u.parameterMode, u.curveQuality, u.curvePattern, u.curveTiles, u.surfaceBounds, u.surfaceDomainMode, u.surfaceRange, u.surfaceHeight, u.surfaceDepth, u.surfaceRender, u.surfaceFlags);
}
in vec2 uv;
layout(location = 0) out vec4 _ret;

void main() {
  _ret = sceneBackdropReference(uv, Uniforms_as_PlotUniforms_u());
}
`,blocks:{u:"u_block_",font:"font_block_"},samplers:{glyphAtlas:null}},drawLabels:{fragment:`#version 300 es
precision highp float;
precision highp int;
precision highp usampler2D;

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

struct PlotViewport {
  vec2 resolution;
  vec2 plotCenter;
  vec2 plotSpan;
  vec2 plotRotation;
  vec4 rotationBasis;
  vec2 plotPan;
  float plotBlend;
  vec4 appearance;
  uint decorations;
  vec4 labelStyle;
  vec3 decorationOpacity;
};

struct PlotUniforms {
  vec2 resolution;
  vec2 plotCenter;
  vec2 plotSpan;
  vec2 plotRotation;
  vec4 rotationBasis;
  vec2 plotPan;
  float plotBlend;
  vec4 appearance;
  uint decorations;
  vec4 labelStyle;
  vec3 decorationOpacity;
  mat4 model;
  mat4 inverseModel;
  mat4 axesModel;
  mat4 inverseAxesModel;
  vec2 sceneOpacity;
  vec2 cameraLens;
  float plotCenterZ;
  float probe;
  float parameterFocusSeed;
  uint view3d;
  vec2 parameterBounds;
  uint parameterMode;
  uvec2 curveQuality;
  vec4 curvePattern;
  uvec4 curveTiles;
  vec4 surfaceBounds;
  uint surfaceDomainMode;
  vec2 surfaceRange;
  vec2 surfaceHeight;
  vec2 surfaceDepth;
  vec4 surfaceRender;
  uint surfaceFlags;
};

struct ViewRay {
  vec3 origin;
  vec3 direction;
};

struct SpatialDecor {
  vec3 color;
  vec3 labels;
};

struct Uniforms {
  vec2 resolution;
  vec2 plotCenter;
  vec2 plotSpan;
  vec2 plotRotation;
  vec4 rotationBasis;
  vec2 plotPan;
  float plotBlend;
  vec4 appearance;
  uint decorations;
  vec4 labelStyle;
  vec3 decorationOpacity;
  mat4 model;
  mat4 inverseModel;
  mat4 axesModel;
  mat4 inverseAxesModel;
  vec2 sceneOpacity;
  vec2 cameraLens;
  float plotCenterZ;
  float probe;
  float parameterFocusSeed;
  uint view3d;
  vec2 parameterBounds;
  uint parameterMode;
  uvec2 curveQuality;
  vec4 curvePattern;
  uvec4 curveTiles;
  vec4 surfaceBounds;
  uint surfaceDomainMode;
  vec2 surfaceRange;
  vec2 surfaceHeight;
  vec2 surfaceDepth;
  vec4 surfaceRender;
  uint surfaceFlags;
  float gridXMin;
  float gridXMax;
  float gridZMin;
  float gridZMax;
  float gridRows;
  float gridColumns;
  float gridCount;
  float heightScale;
  float heightOffset;
};
PlotUniforms _flow56_fused_flow55_arg;
ViewRay _flow56_fused_gv0;
layout(std140) uniform u_block_ {
  Uniforms u;
};

uniform usampler2D spatialLabels;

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

uint _f2u(float x) {
  return uint(mix(clamp(x, 0.0, 4294967040.0), 0.0, isnan(x)));
}
float _smoothstep_f32(float lo, float hi, float x) {
  return ((lo == hi) ? float((x > lo)) : smoothstep(lo, hi, x));
}

vec2 _smoothstep_vec2(vec2 lo, vec2 hi, vec2 x) {
  return mix(smoothstep(lo, hi, x), vec2(greaterThan(x, lo)), equal(lo, hi));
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
  int _i1ret = 0;
  bool _cse0 = (code >= 32);
  int _cse1 = (code - 32);
  if ((_cse0 && (code < 256))) {
    _i1ret = _cse1;
  } else {
    if (((code >= 880) && (code < 1024))) {
      _i1ret = ((224 + code) - 880);
    } else {
      if (((code >= 12592) && (code < 12688))) {
        _i1ret = ((368 + code) - 12592);
      } else {
        _i1ret = (((code >= 44032) && (code <= 55203)) ? ((464 + code) - 44032) : (((code >= 8192) && (code < 8960)) ? ((11636 + code) - 8192) : 12404));
      }
    }
  }
  int index = _i1ret;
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
      int _i2ret = 0;
      int _i2_i = index;
      if ((n.negative && (_i2_i == 0))) {
        _i2ret = 45;
      } else {
        _i2_i = (_i2_i - (n.negative ? 1 : 0));
        if (n.scientific) {
          bool _gv0 = (n.decimals > 0);
          int _i2_mantissaLength = (1 + (_gv0 ? (1 + n.decimals) : 0));
          if ((_i2_i < _i2_mantissaLength)) {
            if ((_gv0 && (_i2_i == 1))) {
              _i2ret = 46;
            } else {
              int _i2_digit = (_i2_i - ((_i2_i > 1) ? 1 : 0));
              _i2ret = (48 + _irem(_f2i(floor((n.value / pow(10.0, float((n.decimals - _i2_digit)))))), 10));
            }
          } else {
            int _i2_suffix = (_i2_i - _i2_mantissaLength);
            if ((_i2_suffix == 0)) {
              _i2ret = 101;
            } else {
              if ((_i2_suffix == 1)) {
                _i2ret = ((n.exponent < 0) ? 45 : 43);
              } else {
                _i2ret = ((_i2_suffix == 2) ? (48 + (abs(n.exponent) / 10)) : (48 + _irem(abs(n.exponent), 10)));
              }
            }
          }
        } else {
          if (((n.decimals > 0) && (_i2_i == n.digits))) {
            _i2ret = 46;
          } else {
            int _i2_digit_1 = (_i2_i - ((_i2_i > n.digits) ? 1 : 0));
            _i2ret = (48 + _irem(_f2i(floor((n.value / pow(10.0, float((((n.digits + n.decimals) - _i2_digit_1) - 1)))))), 10));
          }
        }
      }
      coverage = max(coverage, glyphLayers(local, _i2ret, fontSize, halo));
    }
  }
  return coverage;
}

float numberWidth(float value, float spacing, float size) {
  return ((float(numberFormat(value, spacing).length) * size) * 0.625);
}

float tickOpacity(float value, vec3 levels) {
  float multiple = (value / levels.y);
  return mix(levels.z, 1.0, (abs((multiple - floor((multiple + 0.5)))) < 0.001));
}

float numberPlate(vec2 p, float value, float spacing, float align, float size) {
  float width = numberWidth(value, spacing, size);
  vec2 center = vec2((width * (0.5 - align)), (size * 0.76));
  vec2 half_ = vec2(((width * 0.5) + 3.5), ((size * 0.55) + 2.0));
  vec2 q = ((abs((p - center)) - half_) + vec2(3.0));
  float distance_ = ((length(max(q, vec2(0.0))) + min(max(q.x, q.y), 0.0)) - 3.0);
  float _cse0 = (1.0 / max(font.pixelRatio, 0.0001));
  return (1.0 - _smoothstep_f32(((-_cse0) * 0.5), (_cse0 * 0.5), distance_));
}

float coarseTickOpacity(float value, vec3 levels) {
  float multiple = (value / levels.x);
  return mix((1.0 - levels.z), 1.0, (abs((multiple - floor((multiple + 0.5)))) < 0.001));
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

bool _flow321_shared(vec2 _flow317_input, vec2 _flow318_input, float _flow319_input, float _flow320_input) {
  return any(greaterThan(abs((_flow317_input - _flow318_input)), vec2((((_flow319_input * 1.5) + 4.0) + (1.0 / max(_flow320_input, 0.0001))))));
}

vec3 axisLabel(vec2 pixel, vec2 at, int code, PlotViewport typeplot_shared_u_2) {
  if (_flow321_shared(pixel, at, typeplot_shared_u_2.appearance.w, font.pixelRatio)) {
    return vec3(0.0);
  }
  vec2 local = vec2((pixel.x - at.x), ((at.y - pixel.y) + (typeplot_shared_u_2.appearance.w * 0.75)));
  return vec3(glyphLayers((local + vec2((typeplot_shared_u_2.appearance.w * 0.42), 0.0)), code, typeplot_shared_u_2.appearance.w, typeplot_shared_u_2.labelStyle.y), (numberPlate(local, 0.0, 1.0, 0.5, typeplot_shared_u_2.appearance.w) * typeplot_shared_u_2.labelStyle.z));
}

float distanceCoverage(float distance_, float width) {
  if ((width <= 0.0)) {
    return 0.0;
  }
  float aa = ((1.0 / max(font.pixelRatio, 0.0001)) * 0.5);
  float _cse0 = (width * 0.5);
  return (1.0 - _smoothstep_f32(max(0.0, (_cse0 - aa)), (_cse0 + aa), distance_));
}

float stroke(vec2 p, vec2 a, vec2 b, float width) {
  float radius = (width * 0.5);
  if ((((width <= 0.0) || any(lessThan(p, (min(a, b) - vec2((radius + 1.0)))))) || any(greaterThan(p, (max(a, b) + vec2((radius + 1.0))))))) {
    return 0.0;
  }
  vec2 ab = (b - a);
  vec2 _cse0 = (p - a);
  float t = clamp((dot(_cse0, ab) / max(dot(ab, ab), 0.0001)), 0.0, 1.0);
  return distanceCoverage(length((_cse0 - (ab * t))), width);
}

vec3 numberAt(vec2 pixel, vec2 anchor, float value, float spacing, float align, float size, float halo, float plate) {
  float _cse0 = (pixel.x - anchor.x);
  float _cse1 = (anchor.y - pixel.y);
  vec2 delta = vec2(_cse0, _cse1);
  if ((((_cse1 < 0.0) || (_cse1 > (size * 1.5))) || (abs(_cse0) > (size * 16.0)))) {
    return vec3(0.0);
  }
  return vec3(tickNumberLayers(delta, value, spacing, align, size, halo), (numberPlate(delta, value, spacing, align, size) * plate));
}

vec3 labelColor(vec3 color, vec3 labels) {
  vec3 plated = mix(color, vec3(0.995), (labels.z * 0.94));
  return mix(mix(plated, vec3(0.965, 0.973, 0.985), labels.y), vec3(0.25, 0.29, 0.35), labels.x);
}

vec3 basisVector_flow56_fused_flow55_arg(vec3 p) {
  vec2 span = max(_flow56_fused_flow55_arg.plotSpan, vec2(0.00001));
  vec3 q = (p / vec3(span, max(span.x, span.y)));
  vec4 basis = _flow56_fused_flow55_arg.rotationBasis;
  float horizontal = ((q.x * basis.y) + (q.z * basis.x));
  float depth = (((-q.x) * basis.x) + (q.z * basis.y));
  return vec3(horizontal, ((q.y * basis.w) - (depth * basis.z)), ((q.y * basis.z) + (depth * basis.w)));
}

vec3 cameraPoint_flow56_fused_flow55_arg(vec3 p) {
  return basisVector_flow56_fused_flow55_arg(((_flow56_fused_flow55_arg.model * vec4(p, 1.0)).xyz - vec3(_flow56_fused_flow55_arg.plotCenter, _flow56_fused_flow55_arg.plotCenterZ)));
}

vec3 cameraVector_flow56_fused_flow55_arg(vec3 p) {
  return basisVector_flow56_fused_flow55_arg((_flow56_fused_flow55_arg.model * vec4(p, 0.0)).xyz);
}

vec3 inverseCamera_flow56_fused_flow55_arg(vec3 p) {
  vec4 basis = _flow56_fused_flow55_arg.rotationBasis;
  float y = ((p.y * basis.w) + (p.z * basis.z));
  float depth = (((-p.y) * basis.z) + (p.z * basis.w));
  vec3 q = vec3(((p.x * basis.y) - (depth * basis.x)), y, ((p.x * basis.x) + (depth * basis.y)));
  return (_flow56_fused_flow55_arg.inverseModel * vec4((q * vec3(_flow56_fused_flow55_arg.plotSpan, max(_flow56_fused_flow55_arg.plotSpan.x, _flow56_fused_flow55_arg.plotSpan.y))), 0.0)).xyz;
}

vec3 _spec2_homogeneous_flow56_fused_flow55_arg(vec3 p) {
  vec2 size = max(_flow56_fused_flow55_arg.resolution, vec2(1.0));
  vec3 _sel9 = cameraPoint_flow56_fused_flow55_arg(p);
  float w = mix(_flow56_fused_flow55_arg.cameraLens.y, (_flow56_fused_flow55_arg.cameraLens.y - _sel9.z), (_flow56_fused_flow55_arg.view3d == 2u));
  float focal = (1.0 / _flow56_fused_flow55_arg.cameraLens.x);
  return vec3((((vec2((_sel9.x / (size.x / size.y)), _sel9.y) * focal) + ((vec2(0.5) + _flow56_fused_flow55_arg.plotPan) * w)) * size), w);
}

vec2 project_flow56_fused_flow55_arg(vec3 p) {
  vec3 h = _spec2_homogeneous_flow56_fused_flow55_arg(p);
  return (h.xy / max(h.z, 0.101));
}

ViewRay viewRay_flow56_fused_flow55_arg(vec2 uv) {
  vec2 screen = ((uv - vec2(0.5)) - _flow56_fused_flow55_arg.plotPan);
  vec2 size = max(_flow56_fused_flow55_arg.resolution, vec2(1.0));
  vec2 cameraXY = (vec2((screen.x * (size.x / size.y)), screen.y) * _flow56_fused_flow55_arg.cameraLens.x);
  bool _cse0 = (_flow56_fused_flow55_arg.view3d == 2u);
  vec3 origin = mix(vec3((cameraXY * _flow56_fused_flow55_arg.cameraLens.y), _flow56_fused_flow55_arg.cameraLens.y), vec3(0.0, 0.0, _flow56_fused_flow55_arg.cameraLens.y), bvec3(_cse0));
  vec3 direction = mix(vec3(0.0, 0.0, -1.0), vec3(cameraXY, -1.0), bvec3(_cse0));
  return ViewRay((inverseCamera_flow56_fused_flow55_arg(origin) + (_flow56_fused_flow55_arg.inverseModel * vec4(_flow56_fused_flow55_arg.plotCenter, _flow56_fused_flow55_arg.plotCenterZ, 1.0)).xyz), inverseCamera_flow56_fused_flow55_arg(direction));
}

vec3 _spec3_homogeneous_flow56_fused_flow55_arg(vec3 p) {
  vec2 size = max(_flow56_fused_flow55_arg.resolution, vec2(1.0));
  vec3 _sel10 = cameraVector_flow56_fused_flow55_arg(p);
  float w = mix(0.0, (-_sel10.z), (_flow56_fused_flow55_arg.view3d == 2u));
  float focal = (1.0 / _flow56_fused_flow55_arg.cameraLens.x);
  return vec3((((vec2((_sel10.x / (size.x / size.y)), _sel10.y) * focal) + ((vec2(0.5) + _flow56_fused_flow55_arg.plotPan) * w)) * size), w);
}

float axisField_flow56_fused_gv0_flow56_fused_flow55_arg(vec2 pixel, vec3 axis) {
  vec3 _cse0 = vec3(0.0);
  vec3 origin = _spec2_homogeneous_flow56_fused_flow55_arg(_cse0);
  vec3 direction = _spec3_homogeneous_flow56_fused_flow55_arg(axis);
  vec3 coefficients = cross(origin, direction);
  float magnitude = length(coefficients.xy);
  float distance_ = length((pixel - project_flow56_fused_flow55_arg(_cse0)));
  distance_ = mix(distance_, (abs(dot(coefficients, vec3(pixel, 1.0))) / magnitude), (magnitude > 1e-12));
  vec3 transverse = (vec3(1.0) - axis);
  vec3 a = (_flow56_fused_gv0.origin * transverse);
  vec3 b = (_flow56_fused_gv0.direction * transverse);
  float depth = ((-dot(a, b)) / max(dot(b, b), 1e-20));
  float _sel1;
  if (((_flow56_fused_flow55_arg.view3d != 2u) || (depth >= 0.101))) {
    _sel1 = distanceCoverage(distance_, _flow56_fused_flow55_arg.appearance.x);
  } else {
    _sel1 = 0.0;
  }
  return _sel1;
}

vec2 _flow324_shared(float _flow322_input, float _flow323_input) {
  return max(vec2(length(vec2(dFdx(_flow322_input), dFdy(_flow322_input))), length(vec2(dFdx(_flow323_input), dFdy(_flow323_input)))), vec2(1e-20));
}

float groundField_flow56_fused_gv0_flow56_fused_flow55_arg(vec3 xLevels, vec3 zLevels) {
  vec2 _licm0 = vec2(xLevels.x, zLevels.x);
  vec2 _licm1 = vec2(xLevels.y, zLevels.y);
  float _licm2 = clamp(_flow56_fused_flow55_arg.labelStyle.x, 0.5, 2.0);
  float _licm3 = _flow56_fused_flow55_arg.appearance.y;
  float _cse0 = abs(_flow56_fused_gv0.direction.y);
  float denominator = mix(_flow56_fused_gv0.direction.y, mix(1e-8, -1e-8, (_flow56_fused_gv0.direction.y < 0.0)), (_cse0 < 1e-8));
  float depth = ((-_flow56_fused_gv0.origin.y) / denominator);
  vec2 ground = (_flow56_fused_gv0.origin + (_flow56_fused_gv0.direction * depth)).xz;
  vec2 gradient = _flow324_shared(ground.x, ground.y);
  float field = 0.0;
  float _cse1 = (1.0 / max(font.pixelRatio, 0.0001));
  vec2 _licm4 = vec2((12.0 / _licm2));
  vec2 _licm5 = vec2((28.0 / _licm2));
  for (int level = 0; (level < 2); level = (level + 1)) {
    bool _gv0 = (level == 0);
    vec2 spacing = mix(_licm1, _licm0, bvec2(_gv0));
    vec2 _gv1 = ((ground / spacing) + 0.5);
    vec2 distance_ = (((abs((fract(_gv1) - 0.5)) * spacing) / gradient) * _cse1);
    vec2 separation = ((spacing / gradient) * _cse1);
    vec2 fade = _smoothstep_vec2(_licm4, _licm5, separation);
    vec2 nearest = (floor(_gv1) * spacing);
    vec2 _sel2;
    if (_gv0) {
      _sel2 = vec2(tickOpacity(nearest.x, xLevels), tickOpacity(nearest.y, zLevels));
    } else {
      _sel2 = vec2(coarseTickOpacity(nearest.x, xLevels), coarseTickOpacity(nearest.y, zLevels));
    }
    vec2 weights = _sel2;
    field = max(field, max(((distanceCoverage(distance_.x, _licm3) * fade.x) * weights.x), ((distanceCoverage(distance_.y, _licm3) * fade.y) * weights.y)));
  }
  return mix(0.0, (field * _flow56_fused_flow55_arg.decorationOpacity.x), ((((_flow56_fused_flow55_arg.view3d != 2u) || (depth >= 0.101)) && (_cse0 >= 1e-8)) && ((_flow56_fused_flow55_arg.decorations & 1u) != 0u)));
}

PlotViewport PlotUniforms_as_PlotViewport_flow56_fused_flow55_arg() {
  return PlotViewport(_flow56_fused_flow55_arg.resolution, _flow56_fused_flow55_arg.plotCenter, _flow56_fused_flow55_arg.plotSpan, _flow56_fused_flow55_arg.plotRotation, _flow56_fused_flow55_arg.rotationBasis, _flow56_fused_flow55_arg.plotPan, _flow56_fused_flow55_arg.plotBlend, _flow56_fused_flow55_arg.appearance, _flow56_fused_flow55_arg.decorations, _flow56_fused_flow55_arg.labelStyle, _flow56_fused_flow55_arg.decorationOpacity);
}

vec2 _flow328_shared(vec2 _flow325_input, vec2 _flow326_input, float _flow327_input) {
  return ((_flow325_input + (_flow326_input * ((_flow327_input * 0.95) + 6.0))) + vec2(0.0, (_flow327_input * 0.65)));
}

bool _flow333_shared(vec2 _flow329_input, vec2 _flow330_input, float _flow331_input, float _flow332_input) {
  return all(lessThanEqual(abs((_flow329_input - _flow330_input)), vec2((((_flow331_input * 0.5) + 4.0) + (1.0 / max(_flow332_input, 0.0001))))));
}

vec4 cachedSpatialTicks_flow56_fused_flow55_arg(vec2 pixel, vec3 axis, int index) {
  int _licm0 = (index * 12);
  bool _licm1 = ((_flow56_fused_flow55_arg.decorations & 2u) != 0u);
  bool _licm2 = (_flow56_fused_flow55_arg.appearance.x > 0.0);
  float _licm3 = _flow56_fused_flow55_arg.appearance.x;
  float _licm4 = font.pixelRatio;
  float _licm5 = _flow56_fused_flow55_arg.labelStyle.y;
  float _licm6 = _flow56_fused_flow55_arg.labelStyle.z;
  float _licm7 = _flow56_fused_flow55_arg.decorationOpacity.y;
  vec2 size = max(_flow56_fused_flow55_arg.resolution, vec2(1.0));
  float fontSize = _flow56_fused_flow55_arg.appearance.w;
  vec3 _cse0 = vec3(0.0);
  vec3 axisLine = cross(_spec2_homogeneous_flow56_fused_flow55_arg(_cse0), _spec3_homogeneous_flow56_fused_flow55_arg(axis));
  float magnitude = length(axisLine.xy);
  float _cse1 = (1.0 / max(_licm4, 0.0001));
  if (((magnitude <= 1e-12) || ((abs(dot(axisLine, vec3(pixel, 1.0))) / magnitude) > (((fontSize * 6.0) + 12.0) + _cse1)))) {
    return vec4(0.0);
  }
  vec2 normal = (axisLine.xy / magnitude);
  float _gv0 = (-normal.x);
  vec2 tangent = vec2(normal.y, _gv0);
  float low = (min(0.0, (normal.y * size.x)) + min(0.0, (_gv0 * size.y)));
  float coordinate = ((dot(pixel, tangent) - low) / max(dot(abs(tangent), size), 1e-20));
  int column = clamp(_f2i(floor((coordinate * float(_flow56_fused_flow55_arg.curveTiles.w)))), 0, (int(_flow56_fused_flow55_arg.curveTiles.w) - 1));
  vec3 labels = _cse0;
  float ticks = 0.0;
  for (int candidate = 0; (candidate < 6); candidate = (candidate + 1)) {
    int row = (_licm0 + (candidate * 2));
    vec4 location = uintBitsToFloat(texelFetch(spatialLabels, ivec2(column, row), int(0u)));
    vec2 at = location.xy;
    vec2 outward = location.zw;
    vec2 anchor = _flow328_shared(at, outward, fontSize);
    vec2 delta = (pixel - anchor);
    bool nearLabel = (((_licm1 && (abs(delta.x) <= (fontSize * 9.0))) && (delta.y >= ((((-fontSize) * 1.5) - 3.0) - _cse1))) && (delta.y <= (3.0 + _cse1)));
    bool nearTick = (_licm2 && _flow333_shared(pixel, at, _licm3, _licm4));
    if (((nearLabel == false) && (nearTick == false))) {
      continue;
    }
    vec4 style = uintBitsToFloat(texelFetch(spatialLabels, ivec2(column, (row + 1)), int(0u)));
    if ((nearTick && (style.z > 0.0))) {
      ticks = max(ticks, (tickMark(pixel, at, tangent, 3.0, _licm3) * style.z));
    }
    if ((nearLabel && (style.w > 0.0))) {
      labels = max(labels, ((numberAt(pixel, anchor, style.x, style.y, 0.5, fontSize, _licm5, _licm6) * style.w) * _licm7));
    }
  }
  return vec4(ticks, labels);
}

vec3 surfaceColorBar(vec3 color, vec2 uv, PlotUniforms typeplot_shared_u_26) {
  float _licm0 = typeplot_shared_u_26.surfaceRange.x;
  float _licm1 = typeplot_shared_u_26.surfaceRange.y;
  float _licm2 = (typeplot_shared_u_26.appearance.w * 0.7);
  float _licm3 = ((typeplot_shared_u_26.surfaceRange.y - typeplot_shared_u_26.surfaceRange.x) * 0.5);
  float _licm4 = typeplot_shared_u_26.appearance.w;
  float _licm5 = typeplot_shared_u_26.labelStyle.y;
  if (((typeplot_shared_u_26.surfaceFlags & 8u) == 0u)) {
    return color;
  }
  vec2 size = max(typeplot_shared_u_26.resolution, vec2(1.0));
  vec2 pixel = (uv * size);
  float height = min(160.0, (size.y * 0.36));
  float _gv0 = (size.x - 25.0);
  float _gv1 = ((size.y - 70.0) - height);
  vec2 lower = vec2(_gv0, _gv1);
  vec2 upper = (lower + vec2(10.0, height));
  vec2 q = max((lower - pixel), (pixel - upper));
  float distance_ = max(q.x, q.y);
  float coverage = distanceCoverage(max(0.0, distance_), 1.2);
  float t = clamp(((pixel.y - _gv1) / height), 0.0, 1.0);
  vec3 result = mix(color, colorMap(t, _f2u(typeplot_shared_u_26.surfaceRender.x)), coverage);
  float border = max(stroke(pixel, lower, vec2(_gv0, upper.y), 0.7), stroke(pixel, upper, vec2(upper.x, _gv1), 0.7));
  result = mix(result, vec3(0.3), border);
  vec3 labels = vec3(0.0);
  float _licm6 = (_gv0 - 5.0);
  for (int index = 0; (index < 3); index = (index + 1)) {
    float fraction = (float(index) * 0.5);
    float value = mix(_licm0, _licm1, fraction);
    vec2 at = vec2(_licm6, (mix(_gv1, upper.y, fraction) + _licm2));
    labels = max(labels, numberAt(pixel, at, value, _licm3, 1.0, _licm4, _licm5, 0.0));
  }
  return labelColor(result, labels);
}

PlotUniforms Uniforms_as_PlotUniforms_u() {
  return PlotUniforms(u.resolution, u.plotCenter, u.plotSpan, u.plotRotation, u.rotationBasis, u.plotPan, u.plotBlend, u.appearance, u.decorations, u.labelStyle, u.decorationOpacity, u.model, u.inverseModel, u.axesModel, u.inverseAxesModel, u.sceneOpacity, u.cameraLens, u.plotCenterZ, u.probe, u.parameterFocusSeed, u.view3d, u.parameterBounds, u.parameterMode, u.curveQuality, u.curvePattern, u.curveTiles, u.surfaceBounds, u.surfaceDomainMode, u.surfaceRange, u.surfaceHeight, u.surfaceDepth, u.surfaceRender, u.surfaceFlags);
}

vec4 _spec8_sceneDecorLabels(vec2 uv, PlotUniforms typeplot_shared_u_33, SpatialDecor decor) {
  vec3 _cse0 = vec3(0.0);
  vec3 black = labelColor(_cse0, decor.labels);
  vec3 white = labelColor(vec3(1.0), decor.labels);
  black = mix(black, surfaceColorBar(black, uv, typeplot_shared_u_33), typeplot_shared_u_33.sceneOpacity.y);
  white = mix(white, surfaceColorBar(white, uv, typeplot_shared_u_33), typeplot_shared_u_33.sceneOpacity.y);
  float alpha = clamp((1.0 - (white.x - black.x)), 0.0, 1.0);
  return vec4(mix(_cse0, (black / alpha), bvec3((alpha > 0.0))), alpha);
}

SpatialDecor _flow56_fused(vec2 _flow38_input, PlotUniforms _flow39_input) {
  float _licm0 = _flow39_input.decorationOpacity.z;
  _flow56_fused_flow55_arg = PlotUniforms(_flow39_input.resolution, _flow39_input.plotCenter, _flow39_input.plotSpan, _flow39_input.plotRotation, _flow39_input.rotationBasis, _flow39_input.plotPan, _flow39_input.plotBlend, _flow39_input.appearance, _flow39_input.decorations, _flow39_input.labelStyle, _flow39_input.decorationOpacity, _flow39_input.axesModel, _flow39_input.inverseAxesModel, _flow39_input.axesModel, _flow39_input.inverseAxesModel, _flow39_input.sceneOpacity, _flow39_input.cameraLens, _flow39_input.plotCenterZ, _flow39_input.probe, _flow39_input.parameterFocusSeed, _flow39_input.view3d, _flow39_input.parameterBounds, _flow39_input.parameterMode, _flow39_input.curveQuality, _flow39_input.curvePattern, _flow39_input.curveTiles, _flow39_input.surfaceBounds, _flow39_input.surfaceDomainMode, _flow39_input.surfaceRange, _flow39_input.surfaceHeight, _flow39_input.surfaceDepth, _flow39_input.surfaceRender, _flow39_input.surfaceFlags);
  vec2 _flow41_local = max(_flow39_input.resolution, vec2(1.0));
  vec2 _flow42_local = (_flow38_input * _flow41_local);
  ViewRay _flow59_whole = viewRay_flow56_fused_flow55_arg(_flow38_input);
  vec3 _flow57_part = _flow59_whole.origin;
  vec3 _flow58_part = _flow59_whole.direction;
  vec3 _flow44_local = uintBitsToFloat(texelFetch(spatialLabels, ivec2(0, 37), int(0u))).xyz;
  vec3 _flow45_local = uintBitsToFloat(texelFetch(spatialLabels, ivec2(2, 37), int(0u))).xyz;
  _flow56_fused_gv0 = ViewRay(_flow57_part, _flow58_part);
  float _flow46_local = groundField_flow56_fused_gv0_flow56_fused_flow55_arg(_flow44_local, _flow45_local);
  vec3 _cse0 = vec3(1.0, 0.0, 0.0);
  vec4 _flow47_local = cachedSpatialTicks_flow56_fused_flow55_arg(_flow42_local, _cse0, 0);
  vec3 _cse1 = vec3(0.0, 1.0, 0.0);
  vec4 _flow48_local = cachedSpatialTicks_flow56_fused_flow55_arg(_flow42_local, _cse1, 1);
  vec3 _cse2 = vec3(0.0, 0.0, 1.0);
  vec4 _flow49_local = cachedSpatialTicks_flow56_fused_flow55_arg(_flow42_local, _cse2, 2);
  vec3 _flow50_local = max(max(_flow47_local.yzw, _flow48_local.yzw), _flow49_local.yzw);
  vec3 _cse3 = vec3(0.965, 0.973, 0.985);
  vec3 _flow51_local = mix(_cse3, vec3(0.8, 0.82, 0.85), (_flow46_local * 0.65));
  _flow51_local = mix(_flow51_local, vec3(0.67, 0.28, 0.25), axisField_flow56_fused_gv0_flow56_fused_flow55_arg(_flow42_local, _cse0));
  _flow51_local = mix(_flow51_local, vec3(0.23, 0.47, 0.3), axisField_flow56_fused_gv0_flow56_fused_flow55_arg(_flow42_local, _cse1));
  _flow51_local = mix(_flow51_local, vec3(0.4, 0.35, 0.62), axisField_flow56_fused_gv0_flow56_fused_flow55_arg(_flow42_local, _cse2));
  _flow51_local = mix(_flow51_local, vec3(0.25, 0.29, 0.35), max(max(_flow47_local.x, _flow48_local.x), _flow49_local.x));
  if (((_flow39_input.decorations & 4u) != 0u)) {
    for (int _flow52_local = 0; (_flow52_local < 3); _flow52_local = (_flow52_local + 1)) {
      vec4 _flow53_local = uintBitsToFloat(texelFetch(spatialLabels, ivec2(_flow52_local, 36), int(0u)));
      if ((_flow53_local.w > 0.0)) {
        _flow50_local = max(_flow50_local, (axisLabel(_flow42_local, _flow53_local.xy, _f2i(_flow53_local.z), PlotUniforms_as_PlotViewport_flow56_fused_flow55_arg()) * _licm0));
      }
    }
  }
  return SpatialDecor(mix(_cse3, _flow51_local, _flow39_input.sceneOpacity.x), (_flow50_local * _flow39_input.sceneOpacity.x));
}

vec4 _spec6_sceneLabels(vec2 uv, PlotUniforms typeplot_shared_u_34) {
  return _spec8_sceneDecorLabels(uv, typeplot_shared_u_34, _flow56_fused(uv, typeplot_shared_u_34));
}
in vec2 uv;
layout(location = 0) out vec4 _ret;

void main() {
  _ret = _spec6_sceneLabels(uv, Uniforms_as_PlotUniforms_u());
}
`,blocks:{u:"u_block_",font:"font_block_"},samplers:{spatialLabels:null,glyphAtlas:null}},drawLabelsReference:{fragment:`#version 300 es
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

struct PlotViewport {
  vec2 resolution;
  vec2 plotCenter;
  vec2 plotSpan;
  vec2 plotRotation;
  vec4 rotationBasis;
  vec2 plotPan;
  float plotBlend;
  vec4 appearance;
  uint decorations;
  vec4 labelStyle;
  vec3 decorationOpacity;
};

struct PlotUniforms {
  vec2 resolution;
  vec2 plotCenter;
  vec2 plotSpan;
  vec2 plotRotation;
  vec4 rotationBasis;
  vec2 plotPan;
  float plotBlend;
  vec4 appearance;
  uint decorations;
  vec4 labelStyle;
  vec3 decorationOpacity;
  mat4 model;
  mat4 inverseModel;
  mat4 axesModel;
  mat4 inverseAxesModel;
  vec2 sceneOpacity;
  vec2 cameraLens;
  float plotCenterZ;
  float probe;
  float parameterFocusSeed;
  uint view3d;
  vec2 parameterBounds;
  uint parameterMode;
  uvec2 curveQuality;
  vec4 curvePattern;
  uvec4 curveTiles;
  vec4 surfaceBounds;
  uint surfaceDomainMode;
  vec2 surfaceRange;
  vec2 surfaceHeight;
  vec2 surfaceDepth;
  vec4 surfaceRender;
  uint surfaceFlags;
};

struct ViewRay {
  vec3 origin;
  vec3 direction;
};

struct SpatialDecor {
  vec3 color;
  vec3 labels;
};

struct Uniforms {
  vec2 resolution;
  vec2 plotCenter;
  vec2 plotSpan;
  vec2 plotRotation;
  vec4 rotationBasis;
  vec2 plotPan;
  float plotBlend;
  vec4 appearance;
  uint decorations;
  vec4 labelStyle;
  vec3 decorationOpacity;
  mat4 model;
  mat4 inverseModel;
  mat4 axesModel;
  mat4 inverseAxesModel;
  vec2 sceneOpacity;
  vec2 cameraLens;
  float plotCenterZ;
  float probe;
  float parameterFocusSeed;
  uint view3d;
  vec2 parameterBounds;
  uint parameterMode;
  uvec2 curveQuality;
  vec4 curvePattern;
  uvec4 curveTiles;
  vec4 surfaceBounds;
  uint surfaceDomainMode;
  vec2 surfaceRange;
  vec2 surfaceHeight;
  vec2 surfaceDepth;
  vec4 surfaceRender;
  uint surfaceFlags;
  float gridXMin;
  float gridXMax;
  float gridZMin;
  float gridZMax;
  float gridRows;
  float gridColumns;
  float gridCount;
  float heightScale;
  float heightOffset;
};
PlotUniforms _flow91_fused_flow90_arg;
ViewRay _flow91_fused_gv0;
layout(std140) uniform u_block_ {
  Uniforms u;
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

uint _f2u(float x) {
  return uint(mix(clamp(x, 0.0, 4294967040.0), 0.0, isnan(x)));
}
float _smoothstep_f32(float lo, float hi, float x) {
  return ((lo == hi) ? float((x > lo)) : smoothstep(lo, hi, x));
}

vec2 _smoothstep_vec2(vec2 lo, vec2 hi, vec2 x) {
  return mix(smoothstep(lo, hi, x), vec2(greaterThan(x, lo)), equal(lo, hi));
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
  int _i1ret = 0;
  bool _cse0 = (code >= 32);
  int _cse1 = (code - 32);
  if ((_cse0 && (code < 256))) {
    _i1ret = _cse1;
  } else {
    if (((code >= 880) && (code < 1024))) {
      _i1ret = ((224 + code) - 880);
    } else {
      if (((code >= 12592) && (code < 12688))) {
        _i1ret = ((368 + code) - 12592);
      } else {
        _i1ret = (((code >= 44032) && (code <= 55203)) ? ((464 + code) - 44032) : (((code >= 8192) && (code < 8960)) ? ((11636 + code) - 8192) : 12404));
      }
    }
  }
  int index = _i1ret;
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
      int _i2ret = 0;
      int _i2_i = index;
      if ((n.negative && (_i2_i == 0))) {
        _i2ret = 45;
      } else {
        _i2_i = (_i2_i - (n.negative ? 1 : 0));
        if (n.scientific) {
          bool _gv0 = (n.decimals > 0);
          int _i2_mantissaLength = (1 + (_gv0 ? (1 + n.decimals) : 0));
          if ((_i2_i < _i2_mantissaLength)) {
            if ((_gv0 && (_i2_i == 1))) {
              _i2ret = 46;
            } else {
              int _i2_digit = (_i2_i - ((_i2_i > 1) ? 1 : 0));
              _i2ret = (48 + _irem(_f2i(floor((n.value / pow(10.0, float((n.decimals - _i2_digit)))))), 10));
            }
          } else {
            int _i2_suffix = (_i2_i - _i2_mantissaLength);
            if ((_i2_suffix == 0)) {
              _i2ret = 101;
            } else {
              if ((_i2_suffix == 1)) {
                _i2ret = ((n.exponent < 0) ? 45 : 43);
              } else {
                _i2ret = ((_i2_suffix == 2) ? (48 + (abs(n.exponent) / 10)) : (48 + _irem(abs(n.exponent), 10)));
              }
            }
          }
        } else {
          if (((n.decimals > 0) && (_i2_i == n.digits))) {
            _i2ret = 46;
          } else {
            int _i2_digit_1 = (_i2_i - ((_i2_i > n.digits) ? 1 : 0));
            _i2ret = (48 + _irem(_f2i(floor((n.value / pow(10.0, float((((n.digits + n.decimals) - _i2_digit_1) - 1)))))), 10));
          }
        }
      }
      coverage = max(coverage, glyphLayers(local, _i2ret, fontSize, halo));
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

float numberPlate(vec2 p, float value, float spacing, float align, float size) {
  float width = numberWidth(value, spacing, size);
  vec2 center = vec2((width * (0.5 - align)), (size * 0.76));
  vec2 half_ = vec2(((width * 0.5) + 3.5), ((size * 0.55) + 2.0));
  vec2 q = ((abs((p - center)) - half_) + vec2(3.0));
  float distance_ = ((length(max(q, vec2(0.0))) + min(max(q.x, q.y), 0.0)) - 3.0);
  float _cse0 = (1.0 / max(font.pixelRatio, 0.0001));
  return (1.0 - _smoothstep_f32(((-_cse0) * 0.5), (_cse0 * 0.5), distance_));
}

float coarseTickOpacity(float value, vec3 levels) {
  float multiple = (value / levels.x);
  return mix((1.0 - levels.z), 1.0, (abs((multiple - floor((multiple + 0.5)))) < 0.001));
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

bool _flow321_shared(vec2 _flow317_input, vec2 _flow318_input, float _flow319_input, float _flow320_input) {
  return any(greaterThan(abs((_flow317_input - _flow318_input)), vec2((((_flow319_input * 1.5) + 4.0) + (1.0 / max(_flow320_input, 0.0001))))));
}

vec3 axisLabel(vec2 pixel, vec2 at, int code, PlotViewport typeplot_shared_u_2) {
  if (_flow321_shared(pixel, at, typeplot_shared_u_2.appearance.w, font.pixelRatio)) {
    return vec3(0.0);
  }
  vec2 local = vec2((pixel.x - at.x), ((at.y - pixel.y) + (typeplot_shared_u_2.appearance.w * 0.75)));
  return vec3(glyphLayers((local + vec2((typeplot_shared_u_2.appearance.w * 0.42), 0.0)), code, typeplot_shared_u_2.appearance.w, typeplot_shared_u_2.labelStyle.y), (numberPlate(local, 0.0, 1.0, 0.5, typeplot_shared_u_2.appearance.w) * typeplot_shared_u_2.labelStyle.z));
}

float distanceCoverage(float distance_, float width) {
  if ((width <= 0.0)) {
    return 0.0;
  }
  float aa = ((1.0 / max(font.pixelRatio, 0.0001)) * 0.5);
  float _cse0 = (width * 0.5);
  return (1.0 - _smoothstep_f32(max(0.0, (_cse0 - aa)), (_cse0 + aa), distance_));
}

float stroke(vec2 p, vec2 a, vec2 b, float width) {
  float radius = (width * 0.5);
  if ((((width <= 0.0) || any(lessThan(p, (min(a, b) - vec2((radius + 1.0)))))) || any(greaterThan(p, (max(a, b) + vec2((radius + 1.0))))))) {
    return 0.0;
  }
  vec2 ab = (b - a);
  vec2 _cse0 = (p - a);
  float t = clamp((dot(_cse0, ab) / max(dot(ab, ab), 0.0001)), 0.0, 1.0);
  return distanceCoverage(length((_cse0 - (ab * t))), width);
}

vec3 numberAt(vec2 pixel, vec2 anchor, float value, float spacing, float align, float size, float halo, float plate) {
  float _cse0 = (pixel.x - anchor.x);
  float _cse1 = (anchor.y - pixel.y);
  vec2 delta = vec2(_cse0, _cse1);
  if ((((_cse1 < 0.0) || (_cse1 > (size * 1.5))) || (abs(_cse0) > (size * 16.0)))) {
    return vec3(0.0);
  }
  return vec3(tickNumberLayers(delta, value, spacing, align, size, halo), (numberPlate(delta, value, spacing, align, size) * plate));
}

vec3 labelColor(vec3 color, vec3 labels) {
  vec3 plated = mix(color, vec3(0.995), (labels.z * 0.94));
  return mix(mix(plated, vec3(0.965, 0.973, 0.985), labels.y), vec3(0.25, 0.29, 0.35), labels.x);
}

vec3 basisVector_flow91_fused_flow90_arg(vec3 p) {
  vec2 span = max(_flow91_fused_flow90_arg.plotSpan, vec2(0.00001));
  vec3 q = (p / vec3(span, max(span.x, span.y)));
  vec4 basis = _flow91_fused_flow90_arg.rotationBasis;
  float horizontal = ((q.x * basis.y) + (q.z * basis.x));
  float depth = (((-q.x) * basis.x) + (q.z * basis.y));
  return vec3(horizontal, ((q.y * basis.w) - (depth * basis.z)), ((q.y * basis.z) + (depth * basis.w)));
}

vec3 cameraPoint_flow91_fused_flow90_arg(vec3 p) {
  return basisVector_flow91_fused_flow90_arg(((_flow91_fused_flow90_arg.model * vec4(p, 1.0)).xyz - vec3(_flow91_fused_flow90_arg.plotCenter, _flow91_fused_flow90_arg.plotCenterZ)));
}

vec3 cameraVector_flow91_fused_flow90_arg(vec3 p) {
  return basisVector_flow91_fused_flow90_arg((_flow91_fused_flow90_arg.model * vec4(p, 0.0)).xyz);
}

vec3 inverseCamera_flow91_fused_flow90_arg(vec3 p) {
  vec4 basis = _flow91_fused_flow90_arg.rotationBasis;
  float y = ((p.y * basis.w) + (p.z * basis.z));
  float depth = (((-p.y) * basis.z) + (p.z * basis.w));
  vec3 q = vec3(((p.x * basis.y) - (depth * basis.x)), y, ((p.x * basis.x) + (depth * basis.y)));
  return (_flow91_fused_flow90_arg.inverseModel * vec4((q * vec3(_flow91_fused_flow90_arg.plotSpan, max(_flow91_fused_flow90_arg.plotSpan.x, _flow91_fused_flow90_arg.plotSpan.y))), 0.0)).xyz;
}

vec3 _spec2_homogeneous_flow91_fused_flow90_arg(vec3 p) {
  vec2 size = max(_flow91_fused_flow90_arg.resolution, vec2(1.0));
  vec3 _sel9 = cameraPoint_flow91_fused_flow90_arg(p);
  float w = mix(_flow91_fused_flow90_arg.cameraLens.y, (_flow91_fused_flow90_arg.cameraLens.y - _sel9.z), (_flow91_fused_flow90_arg.view3d == 2u));
  float focal = (1.0 / _flow91_fused_flow90_arg.cameraLens.x);
  return vec3((((vec2((_sel9.x / (size.x / size.y)), _sel9.y) * focal) + ((vec2(0.5) + _flow91_fused_flow90_arg.plotPan) * w)) * size), w);
}

vec2 project_flow91_fused_flow90_arg(vec3 p) {
  vec3 h = _spec2_homogeneous_flow91_fused_flow90_arg(p);
  return (h.xy / max(h.z, 0.101));
}

float cameraDistance_flow91_fused_flow90_arg(vec3 p) {
  return (_flow91_fused_flow90_arg.cameraLens.y - cameraPoint_flow91_fused_flow90_arg(p).z);
}

bool inFront_flow91_fused_flow90_arg(vec3 p) {
  return ((_flow91_fused_flow90_arg.view3d != 2u) || (cameraDistance_flow91_fused_flow90_arg(p) >= 0.101));
}

ViewRay viewRay_flow91_fused_flow90_arg(vec2 uv) {
  vec2 screen = ((uv - vec2(0.5)) - _flow91_fused_flow90_arg.plotPan);
  vec2 size = max(_flow91_fused_flow90_arg.resolution, vec2(1.0));
  vec2 cameraXY = (vec2((screen.x * (size.x / size.y)), screen.y) * _flow91_fused_flow90_arg.cameraLens.x);
  bool _cse0 = (_flow91_fused_flow90_arg.view3d == 2u);
  vec3 origin = mix(vec3((cameraXY * _flow91_fused_flow90_arg.cameraLens.y), _flow91_fused_flow90_arg.cameraLens.y), vec3(0.0, 0.0, _flow91_fused_flow90_arg.cameraLens.y), bvec3(_cse0));
  vec3 direction = mix(vec3(0.0, 0.0, -1.0), vec3(cameraXY, -1.0), bvec3(_cse0));
  return ViewRay((inverseCamera_flow91_fused_flow90_arg(origin) + (_flow91_fused_flow90_arg.inverseModel * vec4(_flow91_fused_flow90_arg.plotCenter, _flow91_fused_flow90_arg.plotCenterZ, 1.0)).xyz), inverseCamera_flow91_fused_flow90_arg(direction));
}

vec3 _spec3_homogeneous_flow91_fused_flow90_arg(vec3 p) {
  vec2 size = max(_flow91_fused_flow90_arg.resolution, vec2(1.0));
  vec3 _sel10 = cameraVector_flow91_fused_flow90_arg(p);
  float w = mix(0.0, (-_sel10.z), (_flow91_fused_flow90_arg.view3d == 2u));
  float focal = (1.0 / _flow91_fused_flow90_arg.cameraLens.x);
  return vec3((((vec2((_sel10.x / (size.x / size.y)), _sel10.y) * focal) + ((vec2(0.5) + _flow91_fused_flow90_arg.plotPan) * w)) * size), w);
}

float axisField_flow91_fused_gv0_flow91_fused_flow90_arg(vec2 pixel, vec3 axis) {
  vec3 _cse0 = vec3(0.0);
  vec3 origin = _spec2_homogeneous_flow91_fused_flow90_arg(_cse0);
  vec3 direction = _spec3_homogeneous_flow91_fused_flow90_arg(axis);
  vec3 coefficients = cross(origin, direction);
  float magnitude = length(coefficients.xy);
  float distance_ = length((pixel - project_flow91_fused_flow90_arg(_cse0)));
  distance_ = mix(distance_, (abs(dot(coefficients, vec3(pixel, 1.0))) / magnitude), (magnitude > 1e-12));
  vec3 transverse = (vec3(1.0) - axis);
  vec3 a = (_flow91_fused_gv0.origin * transverse);
  vec3 b = (_flow91_fused_gv0.direction * transverse);
  float depth = ((-dot(a, b)) / max(dot(b, b), 1e-20));
  float _sel1;
  if (((_flow91_fused_flow90_arg.view3d != 2u) || (depth >= 0.101))) {
    _sel1 = distanceCoverage(distance_, _flow91_fused_flow90_arg.appearance.x);
  } else {
    _sel1 = 0.0;
  }
  return _sel1;
}

vec2 _flow324_shared(float _flow322_input, float _flow323_input) {
  return max(vec2(length(vec2(dFdx(_flow322_input), dFdy(_flow322_input))), length(vec2(dFdx(_flow323_input), dFdy(_flow323_input)))), vec2(1e-20));
}

float groundField_flow91_fused_gv0_flow91_fused_flow90_arg(vec3 xLevels, vec3 zLevels) {
  vec2 _licm0 = vec2(xLevels.x, zLevels.x);
  vec2 _licm1 = vec2(xLevels.y, zLevels.y);
  float _licm2 = clamp(_flow91_fused_flow90_arg.labelStyle.x, 0.5, 2.0);
  float _licm3 = _flow91_fused_flow90_arg.appearance.y;
  float _cse0 = abs(_flow91_fused_gv0.direction.y);
  float denominator = mix(_flow91_fused_gv0.direction.y, mix(1e-8, -1e-8, (_flow91_fused_gv0.direction.y < 0.0)), (_cse0 < 1e-8));
  float depth = ((-_flow91_fused_gv0.origin.y) / denominator);
  vec2 ground = (_flow91_fused_gv0.origin + (_flow91_fused_gv0.direction * depth)).xz;
  vec2 gradient = _flow324_shared(ground.x, ground.y);
  float field = 0.0;
  float _cse1 = (1.0 / max(font.pixelRatio, 0.0001));
  vec2 _licm4 = vec2((12.0 / _licm2));
  vec2 _licm5 = vec2((28.0 / _licm2));
  for (int level = 0; (level < 2); level = (level + 1)) {
    bool _gv0 = (level == 0);
    vec2 spacing = mix(_licm1, _licm0, bvec2(_gv0));
    vec2 _gv1 = ((ground / spacing) + 0.5);
    vec2 distance_ = (((abs((fract(_gv1) - 0.5)) * spacing) / gradient) * _cse1);
    vec2 separation = ((spacing / gradient) * _cse1);
    vec2 fade = _smoothstep_vec2(_licm4, _licm5, separation);
    vec2 nearest = (floor(_gv1) * spacing);
    vec2 _sel2;
    if (_gv0) {
      _sel2 = vec2(tickOpacity(nearest.x, xLevels), tickOpacity(nearest.y, zLevels));
    } else {
      _sel2 = vec2(coarseTickOpacity(nearest.x, xLevels), coarseTickOpacity(nearest.y, zLevels));
    }
    vec2 weights = _sel2;
    field = max(field, max(((distanceCoverage(distance_.x, _licm3) * fade.x) * weights.x), ((distanceCoverage(distance_.y, _licm3) * fade.y) * weights.y)));
  }
  return mix(0.0, (field * _flow91_fused_flow90_arg.decorationOpacity.x), ((((_flow91_fused_flow90_arg.view3d != 2u) || (depth >= 0.101)) && (_cse0 >= 1e-8)) && ((_flow91_fused_flow90_arg.decorations & 1u) != 0u)));
}

float axisParameter_flow91_fused_flow90_arg(vec2 pixel, vec3 axis) {
  vec3 origin = _spec2_homogeneous_flow91_fused_flow90_arg(vec3(0.0));
  vec3 direction = _spec3_homogeneous_flow91_fused_flow90_arg(axis);
  vec3 line = cross(origin, direction);
  vec2 foot = (pixel - ((line.xy * dot(line, vec3(pixel, 1.0))) / max(dot(line.xy, line.xy), 1e-20)));
  vec2 slope = (direction.xy - (foot * direction.z));
  return (dot(((foot * origin.z) - origin.xy), slope) / max(dot(slope, slope), 1e-20));
}

PlotViewport PlotUniforms_as_PlotViewport_flow91_fused_flow90_arg() {
  return PlotViewport(_flow91_fused_flow90_arg.resolution, _flow91_fused_flow90_arg.plotCenter, _flow91_fused_flow90_arg.plotSpan, _flow91_fused_flow90_arg.plotRotation, _flow91_fused_flow90_arg.rotationBasis, _flow91_fused_flow90_arg.plotPan, _flow91_fused_flow90_arg.plotBlend, _flow91_fused_flow90_arg.appearance, _flow91_fused_flow90_arg.decorations, _flow91_fused_flow90_arg.labelStyle, _flow91_fused_flow90_arg.decorationOpacity);
}

vec3 spatialLevels_flow91_fused_flow90_arg(vec3 axis) {
  float center = axisParameter_flow91_fused_flow90_arg((max(_flow91_fused_flow90_arg.resolution, vec2(1.0)) * 0.5), axis);
  float span = max(_flow91_fused_flow90_arg.plotSpan.x, _flow91_fused_flow90_arg.plotSpan.y);
  float h = (span * 0.001);
  vec2 tangent = ((project_flow91_fused_flow90_arg((axis * (center + h))) - project_flow91_fused_flow90_arg((axis * (center - h)))) / (2.0 * h));
  float pixels = max((length(tangent) * span), 1.0);
  bool horizontal = (abs(tangent.x) >= (abs(tangent.y) * 0.7));
  PlotViewport _i3a4 = PlotUniforms_as_PlotViewport_flow91_fused_flow90_arg();
  float _i3_size = _i3a4.appearance.w;
  float _i3_rough = (((span * _i3_size) * 4.0) / max(pixels, 1.0));
  float _lc0 = (span * 0.5);
  float _i3_width = max(numberWidth((center - _lc0), _i3_rough, _i3_size), numberWidth((center + _lc0), _i3_rough, _i3_size));
  float _i3_gap = mix((_i3_size * 2.6), max((_i3_size * 3.5), (_i3_width + (_i3_size * 1.3))), horizontal);
  vec3 _i3ret = tickLevels(((span * _i3_gap) / max((pixels * _i3a4.labelStyle.x), 1.0)));
  return _i3ret;
}

vec2 _flow328_shared(vec2 _flow325_input, vec2 _flow326_input, float _flow327_input) {
  return ((_flow325_input + (_flow326_input * ((_flow327_input * 0.95) + 6.0))) + vec2(0.0, (_flow327_input * 0.65)));
}

bool _flow333_shared(vec2 _flow329_input, vec2 _flow330_input, float _flow331_input, float _flow332_input) {
  return all(lessThanEqual(abs((_flow329_input - _flow330_input)), vec2((((_flow331_input * 0.5) + 4.0) + (1.0 / max(_flow332_input, 0.0001))))));
}

float _flow340_shared(float _flow334_input, float _flow335_input, float _flow336_input, float _flow337_input, float _flow338_input, float _flow339_input) {
  float _cse0 = (_flow335_input * 0.5);
  return min(min(((_flow334_input - _cse0) - 3.0), (((_flow336_input - _flow334_input) - _cse0) - 3.0)), min((_flow337_input - (_flow338_input * 1.5)), (_flow339_input - _flow337_input)));
}

vec4 spatialTicks_flow91_fused_flow90_arg(vec2 pixel, vec3 axis, vec3 levels, float priority) {
  float _licm0 = levels.x;
  float _licm1 = levels.y;
  bool _licm2 = (_flow91_fused_flow90_arg.appearance.x > 0.0);
  float _licm3 = _flow91_fused_flow90_arg.appearance.x;
  float _licm4 = font.pixelRatio;
  float _licm5 = (levels.x * 0.001);
  float _licm6 = mix(0.0, 1.0, (axis.x > 0.0));
  float _licm7 = _flow91_fused_flow90_arg.labelStyle.y;
  float _licm8 = _flow91_fused_flow90_arg.labelStyle.z;
  float _licm9 = _flow91_fused_flow90_arg.decorationOpacity.y;
  vec2 size = max(_flow91_fused_flow90_arg.resolution, vec2(1.0));
  float fontSize = _flow91_fused_flow90_arg.appearance.w;
  vec3 _cse0 = vec3(0.0);
  vec3 originH = _spec2_homogeneous_flow91_fused_flow90_arg(_cse0);
  vec3 directionH = _spec3_homogeneous_flow91_fused_flow90_arg(axis);
  vec3 axisLine = cross(originH, directionH);
  float magnitude = length(axisLine.xy);
  if (((magnitude <= 1e-12) || ((abs(dot(axisLine, vec3(pixel, 1.0))) / magnitude) > ((fontSize * 6.0) + 12.0)))) {
    return vec4(0.0);
  }
  vec2 normal = (axisLine.xy / magnitude);
  vec2 tangent = vec2(normal.y, (-normal.x));
  float sign_ = mix(mix(1.0, -1.0, (normal.y > 0.0)), mix(1.0, -1.0, (normal.x > 0.0)), (axis.y > 0.0));
  vec2 outward = (normal * sign_);
  float value = axisParameter_flow91_fused_flow90_arg(pixel, axis);
  vec3 labels = _cse0;
  float ticks = 0.0;
  bool _cse1 = ((_flow91_fused_flow90_arg.decorations & 2u) != 0u);
  for (int index = 0; (index < 6); index = (index + 1)) {
    bool _gv0 = (index < 3);
    float stride = mix(_licm1, _licm0, _gv0);
    float nearest = (floor(((value / stride) + 0.5)) * stride);
    float t = (nearest + (float(((index % 3) - 1)) * stride));
    vec3 world = (axis * t);
    if (inFront_flow91_fused_flow90_arg(world)) {
      vec2 at = project_flow91_fused_flow90_arg(world);
      vec2 anchor = _flow328_shared(at, outward, fontSize);
      vec2 delta = (pixel - anchor);
      bool nearLabel = (((_cse1 && (abs(delta.x) <= (fontSize * 9.0))) && (delta.y >= (((-fontSize) * 1.5) - 3.0))) && (delta.y <= 3.0));
      bool nearTick = (_licm2 && _flow333_shared(pixel, at, _licm3, _licm4));
      if (((nearLabel == false) && (nearTick == false))) {
        continue;
      }
      vec2 before = project_flow91_fused_flow90_arg((axis * (t - stride)));
      vec2 after = project_flow91_fused_flow90_arg((axis * (t + stride)));
      float width = numberWidth(t, _licm0, fontSize);
      float room = _flow340_shared(anchor.x, width, size.x, anchor.y, fontSize, size.y);
      vec2 separation = min(abs((at - before)), abs((after - at)));
      float _gv1 = (width + fontSize);
      float _gv2 = ((fontSize * 1.8) + 6.0);
      float fit = smoothstep(0.85, 1.15, max((separation.x / _gv1), (separation.y / _gv2)));
      float _sel3;
      if (_gv0) {
        _sel3 = tickOpacity(t, levels);
      } else {
        _sel3 = coarseTickOpacity(t, levels);
      }
      float visibility = (_sel3 * fit);
      ticks = max(ticks, (tickMark(pixel, at, tangent, 3.0, _licm3) * visibility));
      bool zero = (abs(t) <= _licm5);
      float originDistance = length((at - project_flow91_fused_flow90_arg(_cse0)));
      float crossing = mix(_smoothstep_f32((fontSize * 2.0), (fontSize * 4.0), originDistance), _licm6, zero);
      if (_cse1) {
        labels = max(labels, (((((numberAt(pixel, anchor, t, _licm0, 0.5, fontSize, _licm7, _licm8) * _licm9) * visibility) * smoothstep(0.0, 6.0, room)) * crossing) * priority));
      }
    }
  }
  return vec4(ticks, labels);
}

vec3 surfaceColorBar(vec3 color, vec2 uv, PlotUniforms typeplot_shared_u_26) {
  float _licm0 = typeplot_shared_u_26.surfaceRange.x;
  float _licm1 = typeplot_shared_u_26.surfaceRange.y;
  float _licm2 = (typeplot_shared_u_26.appearance.w * 0.7);
  float _licm3 = ((typeplot_shared_u_26.surfaceRange.y - typeplot_shared_u_26.surfaceRange.x) * 0.5);
  float _licm4 = typeplot_shared_u_26.appearance.w;
  float _licm5 = typeplot_shared_u_26.labelStyle.y;
  if (((typeplot_shared_u_26.surfaceFlags & 8u) == 0u)) {
    return color;
  }
  vec2 size = max(typeplot_shared_u_26.resolution, vec2(1.0));
  vec2 pixel = (uv * size);
  float height = min(160.0, (size.y * 0.36));
  float _gv0 = (size.x - 25.0);
  float _gv1 = ((size.y - 70.0) - height);
  vec2 lower = vec2(_gv0, _gv1);
  vec2 upper = (lower + vec2(10.0, height));
  vec2 q = max((lower - pixel), (pixel - upper));
  float distance_ = max(q.x, q.y);
  float coverage = distanceCoverage(max(0.0, distance_), 1.2);
  float t = clamp(((pixel.y - _gv1) / height), 0.0, 1.0);
  vec3 result = mix(color, colorMap(t, _f2u(typeplot_shared_u_26.surfaceRender.x)), coverage);
  float border = max(stroke(pixel, lower, vec2(_gv0, upper.y), 0.7), stroke(pixel, upper, vec2(upper.x, _gv1), 0.7));
  result = mix(result, vec3(0.3), border);
  vec3 labels = vec3(0.0);
  float _licm6 = (_gv0 - 5.0);
  for (int index = 0; (index < 3); index = (index + 1)) {
    float fraction = (float(index) * 0.5);
    float value = mix(_licm0, _licm1, fraction);
    vec2 at = vec2(_licm6, (mix(_gv1, upper.y, fraction) + _licm2));
    labels = max(labels, numberAt(pixel, at, value, _licm3, 1.0, _licm4, _licm5, 0.0));
  }
  return labelColor(result, labels);
}

PlotUniforms Uniforms_as_PlotUniforms_u() {
  return PlotUniforms(u.resolution, u.plotCenter, u.plotSpan, u.plotRotation, u.rotationBasis, u.plotPan, u.plotBlend, u.appearance, u.decorations, u.labelStyle, u.decorationOpacity, u.model, u.inverseModel, u.axesModel, u.inverseAxesModel, u.sceneOpacity, u.cameraLens, u.plotCenterZ, u.probe, u.parameterFocusSeed, u.view3d, u.parameterBounds, u.parameterMode, u.curveQuality, u.curvePattern, u.curveTiles, u.surfaceBounds, u.surfaceDomainMode, u.surfaceRange, u.surfaceHeight, u.surfaceDepth, u.surfaceRender, u.surfaceFlags);
}

vec4 _spec8_sceneDecorLabels(vec2 uv, PlotUniforms typeplot_shared_u_33, SpatialDecor decor) {
  vec3 _cse0 = vec3(0.0);
  vec3 black = labelColor(_cse0, decor.labels);
  vec3 white = labelColor(vec3(1.0), decor.labels);
  black = mix(black, surfaceColorBar(black, uv, typeplot_shared_u_33), typeplot_shared_u_33.sceneOpacity.y);
  white = mix(white, surfaceColorBar(white, uv, typeplot_shared_u_33), typeplot_shared_u_33.sceneOpacity.y);
  float alpha = clamp((1.0 - (white.x - black.x)), 0.0, 1.0);
  return vec4(mix(_cse0, (black / alpha), bvec3((alpha > 0.0))), alpha);
}

SpatialDecor _flow91_fused(vec2 _flow63_input, PlotUniforms _flow64_input) {
  vec2 _licm0 = vec2(10.0, 18.0);
  float _licm1 = _flow64_input.decorationOpacity.z;
  _flow91_fused_flow90_arg = PlotUniforms(_flow64_input.resolution, _flow64_input.plotCenter, _flow64_input.plotSpan, _flow64_input.plotRotation, _flow64_input.rotationBasis, _flow64_input.plotPan, _flow64_input.plotBlend, _flow64_input.appearance, _flow64_input.decorations, _flow64_input.labelStyle, _flow64_input.decorationOpacity, _flow64_input.axesModel, _flow64_input.inverseAxesModel, _flow64_input.axesModel, _flow64_input.inverseAxesModel, _flow64_input.sceneOpacity, _flow64_input.cameraLens, _flow64_input.plotCenterZ, _flow64_input.probe, _flow64_input.parameterFocusSeed, _flow64_input.view3d, _flow64_input.parameterBounds, _flow64_input.parameterMode, _flow64_input.curveQuality, _flow64_input.curvePattern, _flow64_input.curveTiles, _flow64_input.surfaceBounds, _flow64_input.surfaceDomainMode, _flow64_input.surfaceRange, _flow64_input.surfaceHeight, _flow64_input.surfaceDepth, _flow64_input.surfaceRender, _flow64_input.surfaceFlags);
  vec2 _flow66_local = max(_flow64_input.resolution, vec2(1.0));
  vec2 _flow67_local = (_flow63_input * _flow66_local);
  vec3 _cse0 = vec3(1.0, 0.0, 0.0);
  vec3 _flow68_local = spatialLevels_flow91_fused_flow90_arg(_cse0);
  vec3 _cse1 = vec3(0.0, 1.0, 0.0);
  vec3 _flow69_local = spatialLevels_flow91_fused_flow90_arg(_cse1);
  vec3 _cse2 = vec3(0.0, 0.0, 1.0);
  vec3 _flow70_local = spatialLevels_flow91_fused_flow90_arg(_cse2);
  ViewRay _flow94_whole = viewRay_flow91_fused_flow90_arg(_flow63_input);
  vec3 _flow92_part = _flow94_whole.origin;
  vec3 _flow93_part = _flow94_whole.direction;
  _flow91_fused_gv0 = ViewRay(_flow92_part, _flow93_part);
  float _flow72_local = groundField_flow91_fused_gv0_flow91_fused_flow90_arg(_flow68_local, _flow70_local);
  vec4 _flow73_local = spatialTicks_flow91_fused_flow90_arg(_flow67_local, _cse0, _flow68_local, 1.0);
  vec4 _flow74_local = spatialTicks_flow91_fused_flow90_arg(_flow67_local, _cse1, _flow69_local, 1.0);
  vec2 _flow75_local = project_flow91_fused_flow90_arg(vec3(0.0));
  vec3 _flow76_local = _spec3_homogeneous_flow91_fused_flow90_arg(_cse0);
  vec3 _flow77_local = _spec3_homogeneous_flow91_fused_flow90_arg(_cse2);
  vec2 _cse3 = vec2(1e-12);
  vec2 _flow78_local = normalize(((_flow76_local.xy - (_flow75_local * _flow76_local.z)) + _cse3));
  vec2 _flow79_local = normalize(((_flow77_local.xy - (_flow75_local * _flow77_local.z)) + _cse3));
  float _flow80_local = abs(((_flow78_local.x * _flow79_local.y) - (_flow78_local.y * _flow79_local.x)));
  vec4 _flow81_local = spatialTicks_flow91_fused_flow90_arg(_flow67_local, _cse2, _flow70_local, smoothstep(0.08, 0.25, _flow80_local));
  vec3 _flow82_local = max(max(_flow73_local.yzw, _flow74_local.yzw), _flow81_local.yzw);
  vec3 _cse4 = vec3(0.965, 0.973, 0.985);
  vec3 _flow83_local = mix(_cse4, vec3(0.8, 0.82, 0.85), (_flow72_local * 0.65));
  _flow83_local = mix(_flow83_local, vec3(0.67, 0.28, 0.25), axisField_flow91_fused_gv0_flow91_fused_flow90_arg(_flow67_local, _cse0));
  _flow83_local = mix(_flow83_local, vec3(0.23, 0.47, 0.3), axisField_flow91_fused_gv0_flow91_fused_flow90_arg(_flow67_local, _cse1));
  _flow83_local = mix(_flow83_local, vec3(0.4, 0.35, 0.62), axisField_flow91_fused_gv0_flow91_fused_flow90_arg(_flow67_local, _cse2));
  _flow83_local = mix(_flow83_local, vec3(0.25, 0.29, 0.35), max(max(_flow73_local.x, _flow74_local.x), _flow81_local.x));
  if (((_flow64_input.decorations & 4u) != 0u)) {
    vec2 _cse5 = vec2(18.0);
    for (int _flow84_local = 0; (_flow84_local < 3); _flow84_local = (_flow84_local + 1)) {
      vec3 _flow85_local = mix(mix(_cse2, _cse1, bvec3((_flow84_local == 1))), _cse0, bvec3((_flow84_local == 0)));
      vec2 _flow86_local = mix(vec2((_flow66_local.x - 30.0), (_flow66_local.y * 0.5)), vec2((_flow66_local.x * 0.5), (_flow66_local.y - 30.0)), bvec2((_flow84_local == 1)));
      vec3 _flow87_local = (_flow85_local * axisParameter_flow91_fused_flow90_arg(_flow86_local, _flow85_local));
      if (inFront_flow91_fused_flow90_arg(_flow87_local)) {
        vec2 _flow88_local = clamp((project_flow91_fused_flow90_arg(_flow87_local) + _licm0), _cse5, (_flow66_local - _cse5));
        _flow82_local = max(_flow82_local, (axisLabel(_flow67_local, _flow88_local, (120 + _flow84_local), PlotUniforms_as_PlotViewport_flow91_fused_flow90_arg()) * _licm1));
      }
    }
  }
  return SpatialDecor(mix(_cse4, _flow83_local, _flow64_input.sceneOpacity.x), (_flow82_local * _flow64_input.sceneOpacity.x));
}

vec4 _spec7_sceneLabelsReference(vec2 uv, PlotUniforms typeplot_shared_u_35) {
  return _spec8_sceneDecorLabels(uv, typeplot_shared_u_35, _flow91_fused(uv, typeplot_shared_u_35));
}
in vec2 uv;
layout(location = 0) out vec4 _ret;

void main() {
  _ret = _spec7_sceneLabelsReference(uv, Uniforms_as_PlotUniforms_u());
}
`,blocks:{u:"u_block_",font:"font_block_"},samplers:{glyphAtlas:null}},queryLayer:{fragment:`#version 300 es
precision highp float;
precision highp int;

struct PlotUniforms {
  vec2 resolution;
  vec2 plotCenter;
  vec2 plotSpan;
  vec2 plotRotation;
  vec4 rotationBasis;
  vec2 plotPan;
  float plotBlend;
  vec4 appearance;
  uint decorations;
  vec4 labelStyle;
  vec3 decorationOpacity;
  mat4 model;
  mat4 inverseModel;
  mat4 axesModel;
  mat4 inverseAxesModel;
  vec2 sceneOpacity;
  vec2 cameraLens;
  float plotCenterZ;
  float probe;
  float parameterFocusSeed;
  uint view3d;
  vec2 parameterBounds;
  uint parameterMode;
  uvec2 curveQuality;
  vec4 curvePattern;
  uvec4 curveTiles;
  vec4 surfaceBounds;
  uint surfaceDomainMode;
  vec2 surfaceRange;
  vec2 surfaceHeight;
  vec2 surfaceDepth;
  vec4 surfaceRender;
  uint surfaceFlags;
};

struct PickUniforms {
  vec2 pixel;
  float radius;
};

struct ViewRay {
  vec3 origin;
  vec3 direction;
};

struct SurfaceHit {
  vec3 point;
  float depth;
  bool valid;
};

struct Uniforms {
  vec2 resolution;
  vec2 plotCenter;
  vec2 plotSpan;
  vec2 plotRotation;
  vec4 rotationBasis;
  vec2 plotPan;
  float plotBlend;
  vec4 appearance;
  uint decorations;
  vec4 labelStyle;
  vec3 decorationOpacity;
  mat4 model;
  mat4 inverseModel;
  mat4 axesModel;
  mat4 inverseAxesModel;
  vec2 sceneOpacity;
  vec2 cameraLens;
  float plotCenterZ;
  float probe;
  float parameterFocusSeed;
  uint view3d;
  vec2 parameterBounds;
  uint parameterMode;
  uvec2 curveQuality;
  vec4 curvePattern;
  uvec4 curveTiles;
  vec4 surfaceBounds;
  uint surfaceDomainMode;
  vec2 surfaceRange;
  vec2 surfaceHeight;
  vec2 surfaceDepth;
  vec4 surfaceRender;
  uint surfaceFlags;
  float gridXMin;
  float gridXMax;
  float gridZMin;
  float gridZMax;
  float gridRows;
  float gridColumns;
  float gridCount;
  float heightScale;
  float heightOffset;
};
layout(std140) uniform u_block_ {
  Uniforms u;
};

uniform highp sampler2D heights;

layout(std140) uniform query_block_ {
  PickUniforms query;
};
float _sfetch(highp sampler2D t, int i) {
  int w = textureSize(t, 0).x;
  return texelFetch(t, ivec2(i % w, i / w), 0).r;
}
uint _udiv(uint a, uint b) {
  return a / max(b, 1u);
}

uint _f2u(float x) {
  return uint(mix(clamp(x, 0.0, 4294967040.0), 0.0, isnan(x)));
}

uvec2 _f2u(vec2 x) {
  return uvec2(_f2u(x.x), _f2u(x.y));
}
vec3 basisVector(vec3 p, PlotUniforms typeplot_shared_u_5) {
  vec2 span = max(typeplot_shared_u_5.plotSpan, vec2(0.00001));
  vec3 q = (p / vec3(span, max(span.x, span.y)));
  vec4 basis = typeplot_shared_u_5.rotationBasis;
  float horizontal = ((q.x * basis.y) + (q.z * basis.x));
  float depth = (((-q.x) * basis.x) + (q.z * basis.y));
  return vec3(horizontal, ((q.y * basis.w) - (depth * basis.z)), ((q.y * basis.z) + (depth * basis.w)));
}

vec3 cameraPoint(vec3 p, PlotUniforms typeplot_shared_u_6) {
  return basisVector(((typeplot_shared_u_6.model * vec4(p, 1.0)).xyz - vec3(typeplot_shared_u_6.plotCenter, typeplot_shared_u_6.plotCenterZ)), typeplot_shared_u_6);
}

vec3 inverseCamera(vec3 p, PlotUniforms typeplot_shared_u_9) {
  vec4 basis = typeplot_shared_u_9.rotationBasis;
  float y = ((p.y * basis.w) + (p.z * basis.z));
  float depth = (((-p.y) * basis.z) + (p.z * basis.w));
  vec3 q = vec3(((p.x * basis.y) - (depth * basis.x)), y, ((p.x * basis.x) + (depth * basis.y)));
  return (typeplot_shared_u_9.inverseModel * vec4((q * vec3(typeplot_shared_u_9.plotSpan, max(typeplot_shared_u_9.plotSpan.x, typeplot_shared_u_9.plotSpan.y))), 0.0)).xyz;
}

vec3 _spec2_homogeneous(vec3 p, PlotUniforms typeplot_shared_u_10) {
  vec2 size = max(typeplot_shared_u_10.resolution, vec2(1.0));
  vec3 _sel9 = cameraPoint(p, typeplot_shared_u_10);
  float w = mix(typeplot_shared_u_10.cameraLens.y, (typeplot_shared_u_10.cameraLens.y - _sel9.z), (typeplot_shared_u_10.view3d == 2u));
  float focal = (1.0 / typeplot_shared_u_10.cameraLens.x);
  return vec3((((vec2((_sel9.x / (size.x / size.y)), _sel9.y) * focal) + ((vec2(0.5) + typeplot_shared_u_10.plotPan) * w)) * size), w);
}

vec2 project(vec3 p, PlotUniforms typeplot_shared_u_11) {
  vec3 h = _spec2_homogeneous(p, typeplot_shared_u_11);
  return (h.xy / max(h.z, 0.101));
}

ViewRay viewRay(vec2 uv, PlotUniforms typeplot_shared_u_14) {
  vec2 screen = ((uv - vec2(0.5)) - typeplot_shared_u_14.plotPan);
  vec2 size = max(typeplot_shared_u_14.resolution, vec2(1.0));
  vec2 cameraXY = (vec2((screen.x * (size.x / size.y)), screen.y) * typeplot_shared_u_14.cameraLens.x);
  bool _cse0 = (typeplot_shared_u_14.view3d == 2u);
  vec3 origin = mix(vec3((cameraXY * typeplot_shared_u_14.cameraLens.y), typeplot_shared_u_14.cameraLens.y), vec3(0.0, 0.0, typeplot_shared_u_14.cameraLens.y), bvec3(_cse0));
  vec3 direction = mix(vec3(0.0, 0.0, -1.0), vec3(cameraXY, -1.0), bvec3(_cse0));
  return ViewRay((inverseCamera(origin, typeplot_shared_u_14) + (typeplot_shared_u_14.inverseModel * vec4(typeplot_shared_u_14.plotCenter, typeplot_shared_u_14.plotCenterZ, 1.0)).xyz), inverseCamera(direction, typeplot_shared_u_14));
}

bool surfaceInside(vec2 p, PlotUniforms typeplot_shared_u_24) {
  return ((((((typeplot_shared_u_24.surfaceDomainMode & 1u) == 0u) || (p.x >= typeplot_shared_u_24.surfaceBounds.x)) && (((typeplot_shared_u_24.surfaceDomainMode & 2u) == 0u) || (p.x <= typeplot_shared_u_24.surfaceBounds.z))) && (((typeplot_shared_u_24.surfaceDomainMode & 4u) == 0u) || (p.y >= typeplot_shared_u_24.surfaceBounds.y))) && (((typeplot_shared_u_24.surfaceDomainMode & 8u) == 0u) || (p.y <= typeplot_shared_u_24.surfaceBounds.w)));
}

float heightField(float x, float z) {
  float _i0a2 = u.gridXMin;
  float _i0a3 = u.gridXMax;
  float _i0a4 = u.gridZMin;
  float _i0a5 = u.gridZMax;
  float _i0a6 = u.gridRows;
  float _i0a7 = u.gridColumns;
  float _i0a8 = u.gridCount;
  float _i0a9 = u.heightScale;
  float _i0a10 = u.heightOffset;
  float _i0ret = 0.0;
  if ((((((((_i0a7 >= 2.0) && (_i0a7 <= 4194304.0)) && (_i0a6 >= 2.0)) && (_i0a6 <= 4194304.0)) && (_i0a8 >= 4.0)) && (_i0a8 <= 4194304.0)) == false)) {
    _i0ret = 100000000000000000000.0;
  } else {
    uint _i0_columns = _f2u(_i0a7);
    uint _i0_rows = _f2u(_i0a6);
    if (((((((_i0_columns < 2u) || (_i0_rows < 2u)) || (_i0_columns > 4194304u)) || (_i0_rows > 4194304u)) || (_i0_columns > _udiv(_f2u(_i0a8), _i0_rows))) || (((_i0a3 > _i0a2) && (_i0a5 > _i0a4)) == false))) {
      _i0ret = 100000000000000000000.0;
    } else {
      vec2 _i0_fraction = vec2(((x - _i0a2) / (_i0a3 - _i0a2)), ((z - _i0a4) / (_i0a5 - _i0a4)));
      if ((any(lessThan(_i0_fraction, vec2(0.0))) || any(greaterThan(_i0_fraction, vec2(1.0))))) {
        _i0ret = 100000000000000000000.0;
      } else {
        uint _gv0 = (_i0_columns - 1u);
        uint _gv1 = (_i0_rows - 1u);
        vec2 _i0_coordinate = (_i0_fraction * vec2(float(_gv0), float(_gv1)));
        uvec2 _i0_low = _f2u(floor(_i0_coordinate));
        uvec2 _i0_high = min((_i0_low + uvec2(1u)), uvec2(_gv0, _gv1));
        vec2 _i0_t = fract(_i0_coordinate);
        uint _gv2 = (_i0_low.y * _i0_columns);
        float _i0_a = _sfetch(heights, int((_gv2 + _i0_low.x)));
        float _i0_b = _sfetch(heights, int((_gv2 + _i0_high.x)));
        uint _gv3 = (_i0_high.y * _i0_columns);
        float _i0_c = _sfetch(heights, int((_gv3 + _i0_low.x)));
        float _i0_d = _sfetch(heights, int((_gv3 + _i0_high.x)));
        if ((((((abs(_i0_a) < 1000000000000000000.0) && (abs(_i0_b) < 1000000000000000000.0)) && (abs(_i0_c) < 1000000000000000000.0)) && (abs(_i0_d) < 1000000000000000000.0)) == false)) {
          _i0ret = 100000000000000000000.0;
        } else {
          _i0ret = ((mix(mix(_i0_a, _i0_b, _i0_t.x), mix(_i0_c, _i0_d, _i0_t.x), _i0_t.y) * _i0a9) + _i0a10);
        }
      }
    }
  }
  return _i0ret;
}

SurfaceHit surfaceHit_heightField(vec2 uv, PlotUniforms typeplot_shared_u_25) {
  float _licm0 = typeplot_shared_u_25.surfaceBounds.x;
  float _licm1 = typeplot_shared_u_25.surfaceBounds.y;
  float _licm2 = typeplot_shared_u_25.surfaceBounds.z;
  float _licm3 = typeplot_shared_u_25.surfaceBounds.w;
  uint _licm4 = typeplot_shared_u_25.surfaceDomainMode;
  ViewRay ray = viewRay(uv, typeplot_shared_u_25);
  float near = typeplot_shared_u_25.surfaceDepth.x;
  float far = typeplot_shared_u_25.surfaceDepth.y;
  SurfaceHit _cse0 = SurfaceHit(vec3(0.0), 0.0, false);
  for (int axis = 0; (axis < 2); axis = (axis + 1)) {
    bool _gv0 = (axis == 0);
    float origin = mix(ray.origin.z, ray.origin.x, _gv0);
    float direction = mix(ray.direction.z, ray.direction.x, _gv0);
    float lower = mix(_licm1, _licm0, _gv0);
    float upper = mix(_licm3, _licm2, _gv0);
    uint lowerFlag = (_gv0 ? 1u : 4u);
    uint upperFlag = (lowerFlag * 2u);
    if ((abs(direction) < 1e-20)) {
      if (((((_licm4 & lowerFlag) != 0u) && (origin < lower)) || (((_licm4 & upperFlag) != 0u) && (origin > upper)))) {
        return _cse0;
      }
    } else {
      if (((_licm4 & lowerFlag) != 0u)) {
        float at = ((lower - origin) / direction);
        bool _ifc0 = (direction > 0.0);
        near = mix(near, max(near, at), _ifc0);
        far = mix(min(far, at), far, _ifc0);
      }
      if (((_licm4 & upperFlag) != 0u)) {
        float at_1 = ((upper - origin) / direction);
        bool _ifc1 = (direction > 0.0);
        far = mix(far, min(far, at_1), _ifc1);
        near = mix(max(near, at_1), near, _ifc1);
      }
    }
  }
  if ((far < near)) {
    return _cse0;
  }
  float fullSpan = max((far - near), 0.000001);
  if (((typeplot_shared_u_25.surfaceFlags & 96u) != 0u)) {
    float lower_1 = (typeplot_shared_u_25.surfaceHeight.x - max(1e-7, (abs(typeplot_shared_u_25.surfaceHeight.x) * 0.000001)));
    float upper_1 = (typeplot_shared_u_25.surfaceHeight.y + max(1e-7, (abs(typeplot_shared_u_25.surfaceHeight.y) * 0.000001)));
    bool _cse1 = ((typeplot_shared_u_25.surfaceFlags & 32u) != 0u);
    bool _cse2 = ((typeplot_shared_u_25.surfaceFlags & 64u) != 0u);
    if ((abs(ray.direction.y) < 1e-20)) {
      if (((_cse1 && (ray.origin.y < lower_1)) || (_cse2 && (ray.origin.y > upper_1)))) {
        return _cse0;
      }
    } else {
      if (_cse1) {
        float at_2 = ((lower_1 - ray.origin.y) / ray.direction.y);
        bool _ifc2 = (ray.direction.y > 0.0);
        near = mix(near, max(near, at_2), _ifc2);
        far = mix(min(far, at_2), far, _ifc2);
      }
      if (_cse2) {
        float at_3 = ((upper_1 - ray.origin.y) / ray.direction.y);
        bool _ifc3 = (ray.direction.y > 0.0);
        far = mix(far, min(far, at_3), _ifc3);
        near = mix(max(near, at_3), near, _ifc3);
      }
    }
  }
  if ((far < near)) {
    return _cse0;
  }
  float previous = near;
  vec3 first = (ray.origin + (ray.direction * near));
  float before = (first.y - heightField(first.x, first.z));
  float _cse3 = max(typeplot_shared_u_25.resolution.x, typeplot_shared_u_25.resolution.y);
  float automatic = clamp(ceil((_cse3 * 0.125)), 32.0, 256.0);
  uint count = max(1u, _f2u(ceil(((float(max(_f2u(automatic), typeplot_shared_u_25.curveQuality.x)) * (far - near)) / fullSpan))));
  float tolerance = max(0.000001, ((min(typeplot_shared_u_25.plotSpan.x, typeplot_shared_u_25.plotSpan.y) / _cse3) * 0.01));
  vec2 _cse4 = (uv * max(typeplot_shared_u_25.resolution, vec2(1.0)));
  for (uint i = 1u; (i <= count); i = (i + 1u)) {
    float at_4 = mix(near, far, (float(i) / float(count)));
    vec3 p = (ray.origin + (ray.direction * at_4));
    float value = (p.y - heightField(p.x, p.z));
    float bracketEnd = at_4;
    float bracketValue = value;
    if ((((abs(value) < 1000000000000000000.0) && (abs(before) < 1000000000000000000.0)) && ((value >= 0.0) == (before >= 0.0)))) {
      float middle = ((previous + at_4) * 0.5);
      vec3 point = (ray.origin + (ray.direction * middle));
      float midValue = (point.y - heightField(point.x, point.z));
      if ((abs(midValue) < 1000000000000000000.0)) {
        bool _gv1 = (before >= 0.0);
        if ((((midValue >= 0.0) != _gv1) || (midValue == 0.0))) {
          bracketEnd = middle;
          bracketValue = midValue;
        } else {
          float curvature = ((before + value) - (2.0 * midValue));
          float fraction = (0.5 + (((before - value) / max(abs((4.0 * curvature)), 1e-20)) * mix(1.0, -1.0, (curvature < 0.0))));
          if (((((curvature * before) > 0.0) && (fraction > 0.0)) && (fraction < 1.0))) {
            float candidate = mix(previous, at_4, fraction);
            vec3 q = (ray.origin + (ray.direction * candidate));
            float typeplot_shared_sample = (q.y - heightField(q.x, q.z));
            bool _ifc4 = ((abs(typeplot_shared_sample) < 1000000000000000000.0) && (((typeplot_shared_sample >= 0.0) != _gv1) || (typeplot_shared_sample == 0.0)));
            bracketEnd = mix(bracketEnd, candidate, _ifc4);
            bracketValue = mix(bracketValue, typeplot_shared_sample, _ifc4);
          }
        }
      }
    }
    if ((((abs(bracketValue) < 1000000000000000000.0) && (abs(before) < 1000000000000000000.0)) && ((((bracketValue >= 0.0) != (before >= 0.0)) || (bracketValue == 0.0)) || (before == 0.0)))) {
      float low = previous;
      float high = bracketEnd;
      float residual = before;
      float rightResidual = bracketValue;
      for (uint iteration = 0u; (iteration < 40u); iteration = (iteration + 1u)) {
        float fraction_1 = mix(clamp((residual / (residual - rightResidual)), 0.25, 0.75), 0.5, ((iteration % 3u) == 2u));
        float middle_1 = mix(low, high, fraction_1);
        vec3 point_1 = (ray.origin + (ray.direction * middle_1));
        float typeplot_shared_sample_2 = (point_1.y - heightField(point_1.x, point_1.z));
        float _gv2 = abs(typeplot_shared_sample_2);
        if (((_gv2 < 1000000000000000000.0) == false)) {
          break;
        }
        if (((_gv2 <= tolerance) && (length((project(vec3(point_1.x, (point_1.y - typeplot_shared_sample_2), point_1.z), typeplot_shared_u_25) - _cse4)) <= 0.02))) {
          low = middle_1;
          high = middle_1;
          break;
        }
        bool _ifc5 = ((typeplot_shared_sample_2 >= 0.0) == (residual >= 0.0));
        low = mix(low, middle_1, _ifc5);
        residual = mix(residual, typeplot_shared_sample_2, _ifc5);
        high = mix(middle_1, high, _ifc5);
        rightResidual = mix(typeplot_shared_sample_2, rightResidual, _ifc5);
      }
      float depth = ((low + high) * 0.5);
      vec3 point_2 = (ray.origin + (ray.direction * depth));
      float typeplot_shared_sample_3 = heightField(point_2.x, point_2.z);
      if (((((abs(typeplot_shared_sample_3) < 1000000000000000000.0) && (abs((point_2.y - typeplot_shared_sample_3)) <= tolerance)) && (length((project(vec3(point_2.x, typeplot_shared_sample_3, point_2.z), typeplot_shared_u_25) - _cse4)) <= 0.04)) && surfaceInside(point_2.xz, typeplot_shared_u_25))) {
        return SurfaceHit(vec3(point_2.x, typeplot_shared_sample_3, point_2.z), depth, true);
      }
    }
    before = value;
    previous = at_4;
  }
  return _cse0;
}

PlotUniforms Uniforms_as_PlotUniforms_u() {
  return PlotUniforms(u.resolution, u.plotCenter, u.plotSpan, u.plotRotation, u.rotationBasis, u.plotPan, u.plotBlend, u.appearance, u.decorations, u.labelStyle, u.decorationOpacity, u.model, u.inverseModel, u.axesModel, u.inverseAxesModel, u.sceneOpacity, u.cameraLens, u.plotCenterZ, u.probe, u.parameterFocusSeed, u.view3d, u.parameterBounds, u.parameterMode, u.curveQuality, u.curvePattern, u.curveTiles, u.surfaceBounds, u.surfaceDomainMode, u.surfaceRange, u.surfaceHeight, u.surfaceDepth, u.surfaceRender, u.surfaceFlags);
}

uvec4 pickSurface_heightField(vec4 position, PlotUniforms typeplot_shared_u_29) {
  vec2 uv = (query.pixel / max(typeplot_shared_u_29.resolution, vec2(1.0)));
  vec2 p = (typeplot_shared_u_29.plotCenter + ((uv - vec2(0.5)) * typeplot_shared_u_29.plotSpan));
  SurfaceHit hit = SurfaceHit(vec3(p.x, heightField(p.x, p.y), p.y), 0.0, false);
  if ((typeplot_shared_u_29.view3d != 0u)) {
    hit = surfaceHit_heightField(uv, typeplot_shared_u_29);
  } else {
    hit.valid = ((abs(hit.point.y) < 1000000000000000000.0) && surfaceInside(p, typeplot_shared_u_29));
  }
  if ((hit.valid == false)) {
    return uvec4(0u);
  }
  return ((position.x < 1.0) ? uvec4(floatBitsToUint(hit.point), 1u) : uvec4(floatBitsToUint(hit.point.y), 0u, 0u, 1u));
}
layout(location = 0) out uvec4 _ret;

void main() {
  vec4 position = gl_FragCoord;
  _ret = pickSurface_heightField(position, Uniforms_as_PlotUniforms_u());
}
`,blocks:{u:"u_block_",query:"query_block_"},samplers:{},data:["heights"]},queryLayerReference:{fragment:`#version 300 es
precision highp float;
precision highp int;

struct PlotUniforms {
  vec2 resolution;
  vec2 plotCenter;
  vec2 plotSpan;
  vec2 plotRotation;
  vec4 rotationBasis;
  vec2 plotPan;
  float plotBlend;
  vec4 appearance;
  uint decorations;
  vec4 labelStyle;
  vec3 decorationOpacity;
  mat4 model;
  mat4 inverseModel;
  mat4 axesModel;
  mat4 inverseAxesModel;
  vec2 sceneOpacity;
  vec2 cameraLens;
  float plotCenterZ;
  float probe;
  float parameterFocusSeed;
  uint view3d;
  vec2 parameterBounds;
  uint parameterMode;
  uvec2 curveQuality;
  vec4 curvePattern;
  uvec4 curveTiles;
  vec4 surfaceBounds;
  uint surfaceDomainMode;
  vec2 surfaceRange;
  vec2 surfaceHeight;
  vec2 surfaceDepth;
  vec4 surfaceRender;
  uint surfaceFlags;
};

struct PickUniforms {
  vec2 pixel;
  float radius;
};

struct ViewRay {
  vec3 origin;
  vec3 direction;
};

struct SurfaceHit {
  vec3 point;
  float depth;
  bool valid;
};

struct Uniforms {
  vec2 resolution;
  vec2 plotCenter;
  vec2 plotSpan;
  vec2 plotRotation;
  vec4 rotationBasis;
  vec2 plotPan;
  float plotBlend;
  vec4 appearance;
  uint decorations;
  vec4 labelStyle;
  vec3 decorationOpacity;
  mat4 model;
  mat4 inverseModel;
  mat4 axesModel;
  mat4 inverseAxesModel;
  vec2 sceneOpacity;
  vec2 cameraLens;
  float plotCenterZ;
  float probe;
  float parameterFocusSeed;
  uint view3d;
  vec2 parameterBounds;
  uint parameterMode;
  uvec2 curveQuality;
  vec4 curvePattern;
  uvec4 curveTiles;
  vec4 surfaceBounds;
  uint surfaceDomainMode;
  vec2 surfaceRange;
  vec2 surfaceHeight;
  vec2 surfaceDepth;
  vec4 surfaceRender;
  uint surfaceFlags;
  float gridXMin;
  float gridXMax;
  float gridZMin;
  float gridZMax;
  float gridRows;
  float gridColumns;
  float gridCount;
  float heightScale;
  float heightOffset;
};
layout(std140) uniform u_block_ {
  Uniforms u;
};

uniform highp sampler2D heights;

layout(std140) uniform query_block_ {
  PickUniforms query;
};
float _sfetch(highp sampler2D t, int i) {
  int w = textureSize(t, 0).x;
  return texelFetch(t, ivec2(i % w, i / w), 0).r;
}
uint _udiv(uint a, uint b) {
  return a / max(b, 1u);
}

uint _f2u(float x) {
  return uint(mix(clamp(x, 0.0, 4294967040.0), 0.0, isnan(x)));
}

uvec2 _f2u(vec2 x) {
  return uvec2(_f2u(x.x), _f2u(x.y));
}
vec3 basisVector(vec3 p, PlotUniforms typeplot_shared_u_5) {
  vec2 span = max(typeplot_shared_u_5.plotSpan, vec2(0.00001));
  vec3 q = (p / vec3(span, max(span.x, span.y)));
  vec4 basis = typeplot_shared_u_5.rotationBasis;
  float horizontal = ((q.x * basis.y) + (q.z * basis.x));
  float depth = (((-q.x) * basis.x) + (q.z * basis.y));
  return vec3(horizontal, ((q.y * basis.w) - (depth * basis.z)), ((q.y * basis.z) + (depth * basis.w)));
}

vec3 cameraPoint(vec3 p, PlotUniforms typeplot_shared_u_6) {
  return basisVector(((typeplot_shared_u_6.model * vec4(p, 1.0)).xyz - vec3(typeplot_shared_u_6.plotCenter, typeplot_shared_u_6.plotCenterZ)), typeplot_shared_u_6);
}

vec3 inverseCamera(vec3 p, PlotUniforms typeplot_shared_u_9) {
  vec4 basis = typeplot_shared_u_9.rotationBasis;
  float y = ((p.y * basis.w) + (p.z * basis.z));
  float depth = (((-p.y) * basis.z) + (p.z * basis.w));
  vec3 q = vec3(((p.x * basis.y) - (depth * basis.x)), y, ((p.x * basis.x) + (depth * basis.y)));
  return (typeplot_shared_u_9.inverseModel * vec4((q * vec3(typeplot_shared_u_9.plotSpan, max(typeplot_shared_u_9.plotSpan.x, typeplot_shared_u_9.plotSpan.y))), 0.0)).xyz;
}

vec3 _spec2_homogeneous(vec3 p, PlotUniforms typeplot_shared_u_10) {
  vec2 size = max(typeplot_shared_u_10.resolution, vec2(1.0));
  vec3 _sel9 = cameraPoint(p, typeplot_shared_u_10);
  float w = mix(typeplot_shared_u_10.cameraLens.y, (typeplot_shared_u_10.cameraLens.y - _sel9.z), (typeplot_shared_u_10.view3d == 2u));
  float focal = (1.0 / typeplot_shared_u_10.cameraLens.x);
  return vec3((((vec2((_sel9.x / (size.x / size.y)), _sel9.y) * focal) + ((vec2(0.5) + typeplot_shared_u_10.plotPan) * w)) * size), w);
}

vec2 project(vec3 p, PlotUniforms typeplot_shared_u_11) {
  vec3 h = _spec2_homogeneous(p, typeplot_shared_u_11);
  return (h.xy / max(h.z, 0.101));
}

ViewRay viewRay(vec2 uv, PlotUniforms typeplot_shared_u_14) {
  vec2 screen = ((uv - vec2(0.5)) - typeplot_shared_u_14.plotPan);
  vec2 size = max(typeplot_shared_u_14.resolution, vec2(1.0));
  vec2 cameraXY = (vec2((screen.x * (size.x / size.y)), screen.y) * typeplot_shared_u_14.cameraLens.x);
  bool _cse0 = (typeplot_shared_u_14.view3d == 2u);
  vec3 origin = mix(vec3((cameraXY * typeplot_shared_u_14.cameraLens.y), typeplot_shared_u_14.cameraLens.y), vec3(0.0, 0.0, typeplot_shared_u_14.cameraLens.y), bvec3(_cse0));
  vec3 direction = mix(vec3(0.0, 0.0, -1.0), vec3(cameraXY, -1.0), bvec3(_cse0));
  return ViewRay((inverseCamera(origin, typeplot_shared_u_14) + (typeplot_shared_u_14.inverseModel * vec4(typeplot_shared_u_14.plotCenter, typeplot_shared_u_14.plotCenterZ, 1.0)).xyz), inverseCamera(direction, typeplot_shared_u_14));
}

bool surfaceInside(vec2 p, PlotUniforms typeplot_shared_u_24) {
  return ((((((typeplot_shared_u_24.surfaceDomainMode & 1u) == 0u) || (p.x >= typeplot_shared_u_24.surfaceBounds.x)) && (((typeplot_shared_u_24.surfaceDomainMode & 2u) == 0u) || (p.x <= typeplot_shared_u_24.surfaceBounds.z))) && (((typeplot_shared_u_24.surfaceDomainMode & 4u) == 0u) || (p.y >= typeplot_shared_u_24.surfaceBounds.y))) && (((typeplot_shared_u_24.surfaceDomainMode & 8u) == 0u) || (p.y <= typeplot_shared_u_24.surfaceBounds.w)));
}

float heightField(float x, float z) {
  float _i0a2 = u.gridXMin;
  float _i0a3 = u.gridXMax;
  float _i0a4 = u.gridZMin;
  float _i0a5 = u.gridZMax;
  float _i0a6 = u.gridRows;
  float _i0a7 = u.gridColumns;
  float _i0a8 = u.gridCount;
  float _i0a9 = u.heightScale;
  float _i0a10 = u.heightOffset;
  float _i0ret = 0.0;
  if ((((((((_i0a7 >= 2.0) && (_i0a7 <= 4194304.0)) && (_i0a6 >= 2.0)) && (_i0a6 <= 4194304.0)) && (_i0a8 >= 4.0)) && (_i0a8 <= 4194304.0)) == false)) {
    _i0ret = 100000000000000000000.0;
  } else {
    uint _i0_columns = _f2u(_i0a7);
    uint _i0_rows = _f2u(_i0a6);
    if (((((((_i0_columns < 2u) || (_i0_rows < 2u)) || (_i0_columns > 4194304u)) || (_i0_rows > 4194304u)) || (_i0_columns > _udiv(_f2u(_i0a8), _i0_rows))) || (((_i0a3 > _i0a2) && (_i0a5 > _i0a4)) == false))) {
      _i0ret = 100000000000000000000.0;
    } else {
      vec2 _i0_fraction = vec2(((x - _i0a2) / (_i0a3 - _i0a2)), ((z - _i0a4) / (_i0a5 - _i0a4)));
      if ((any(lessThan(_i0_fraction, vec2(0.0))) || any(greaterThan(_i0_fraction, vec2(1.0))))) {
        _i0ret = 100000000000000000000.0;
      } else {
        uint _gv0 = (_i0_columns - 1u);
        uint _gv1 = (_i0_rows - 1u);
        vec2 _i0_coordinate = (_i0_fraction * vec2(float(_gv0), float(_gv1)));
        uvec2 _i0_low = _f2u(floor(_i0_coordinate));
        uvec2 _i0_high = min((_i0_low + uvec2(1u)), uvec2(_gv0, _gv1));
        vec2 _i0_t = fract(_i0_coordinate);
        uint _gv2 = (_i0_low.y * _i0_columns);
        float _i0_a = _sfetch(heights, int((_gv2 + _i0_low.x)));
        float _i0_b = _sfetch(heights, int((_gv2 + _i0_high.x)));
        uint _gv3 = (_i0_high.y * _i0_columns);
        float _i0_c = _sfetch(heights, int((_gv3 + _i0_low.x)));
        float _i0_d = _sfetch(heights, int((_gv3 + _i0_high.x)));
        if ((((((abs(_i0_a) < 1000000000000000000.0) && (abs(_i0_b) < 1000000000000000000.0)) && (abs(_i0_c) < 1000000000000000000.0)) && (abs(_i0_d) < 1000000000000000000.0)) == false)) {
          _i0ret = 100000000000000000000.0;
        } else {
          _i0ret = ((mix(mix(_i0_a, _i0_b, _i0_t.x), mix(_i0_c, _i0_d, _i0_t.x), _i0_t.y) * _i0a9) + _i0a10);
        }
      }
    }
  }
  return _i0ret;
}

SurfaceHit surfaceHit_heightField(vec2 uv, PlotUniforms typeplot_shared_u_25) {
  float _licm0 = typeplot_shared_u_25.surfaceBounds.x;
  float _licm1 = typeplot_shared_u_25.surfaceBounds.y;
  float _licm2 = typeplot_shared_u_25.surfaceBounds.z;
  float _licm3 = typeplot_shared_u_25.surfaceBounds.w;
  uint _licm4 = typeplot_shared_u_25.surfaceDomainMode;
  ViewRay ray = viewRay(uv, typeplot_shared_u_25);
  float near = typeplot_shared_u_25.surfaceDepth.x;
  float far = typeplot_shared_u_25.surfaceDepth.y;
  SurfaceHit _cse0 = SurfaceHit(vec3(0.0), 0.0, false);
  for (int axis = 0; (axis < 2); axis = (axis + 1)) {
    bool _gv0 = (axis == 0);
    float origin = mix(ray.origin.z, ray.origin.x, _gv0);
    float direction = mix(ray.direction.z, ray.direction.x, _gv0);
    float lower = mix(_licm1, _licm0, _gv0);
    float upper = mix(_licm3, _licm2, _gv0);
    uint lowerFlag = (_gv0 ? 1u : 4u);
    uint upperFlag = (lowerFlag * 2u);
    if ((abs(direction) < 1e-20)) {
      if (((((_licm4 & lowerFlag) != 0u) && (origin < lower)) || (((_licm4 & upperFlag) != 0u) && (origin > upper)))) {
        return _cse0;
      }
    } else {
      if (((_licm4 & lowerFlag) != 0u)) {
        float at = ((lower - origin) / direction);
        bool _ifc0 = (direction > 0.0);
        near = mix(near, max(near, at), _ifc0);
        far = mix(min(far, at), far, _ifc0);
      }
      if (((_licm4 & upperFlag) != 0u)) {
        float at_1 = ((upper - origin) / direction);
        bool _ifc1 = (direction > 0.0);
        far = mix(far, min(far, at_1), _ifc1);
        near = mix(max(near, at_1), near, _ifc1);
      }
    }
  }
  if ((far < near)) {
    return _cse0;
  }
  float fullSpan = max((far - near), 0.000001);
  if (((typeplot_shared_u_25.surfaceFlags & 96u) != 0u)) {
    float lower_1 = (typeplot_shared_u_25.surfaceHeight.x - max(1e-7, (abs(typeplot_shared_u_25.surfaceHeight.x) * 0.000001)));
    float upper_1 = (typeplot_shared_u_25.surfaceHeight.y + max(1e-7, (abs(typeplot_shared_u_25.surfaceHeight.y) * 0.000001)));
    bool _cse1 = ((typeplot_shared_u_25.surfaceFlags & 32u) != 0u);
    bool _cse2 = ((typeplot_shared_u_25.surfaceFlags & 64u) != 0u);
    if ((abs(ray.direction.y) < 1e-20)) {
      if (((_cse1 && (ray.origin.y < lower_1)) || (_cse2 && (ray.origin.y > upper_1)))) {
        return _cse0;
      }
    } else {
      if (_cse1) {
        float at_2 = ((lower_1 - ray.origin.y) / ray.direction.y);
        bool _ifc2 = (ray.direction.y > 0.0);
        near = mix(near, max(near, at_2), _ifc2);
        far = mix(min(far, at_2), far, _ifc2);
      }
      if (_cse2) {
        float at_3 = ((upper_1 - ray.origin.y) / ray.direction.y);
        bool _ifc3 = (ray.direction.y > 0.0);
        far = mix(far, min(far, at_3), _ifc3);
        near = mix(max(near, at_3), near, _ifc3);
      }
    }
  }
  if ((far < near)) {
    return _cse0;
  }
  float previous = near;
  vec3 first = (ray.origin + (ray.direction * near));
  float before = (first.y - heightField(first.x, first.z));
  float _cse3 = max(typeplot_shared_u_25.resolution.x, typeplot_shared_u_25.resolution.y);
  float automatic = clamp(ceil((_cse3 * 0.125)), 32.0, 256.0);
  uint count = max(1u, _f2u(ceil(((float(max(_f2u(automatic), typeplot_shared_u_25.curveQuality.x)) * (far - near)) / fullSpan))));
  float tolerance = max(0.000001, ((min(typeplot_shared_u_25.plotSpan.x, typeplot_shared_u_25.plotSpan.y) / _cse3) * 0.01));
  vec2 _cse4 = (uv * max(typeplot_shared_u_25.resolution, vec2(1.0)));
  for (uint i = 1u; (i <= count); i = (i + 1u)) {
    float at_4 = mix(near, far, (float(i) / float(count)));
    vec3 p = (ray.origin + (ray.direction * at_4));
    float value = (p.y - heightField(p.x, p.z));
    float bracketEnd = at_4;
    float bracketValue = value;
    if ((((abs(value) < 1000000000000000000.0) && (abs(before) < 1000000000000000000.0)) && ((value >= 0.0) == (before >= 0.0)))) {
      float middle = ((previous + at_4) * 0.5);
      vec3 point = (ray.origin + (ray.direction * middle));
      float midValue = (point.y - heightField(point.x, point.z));
      if ((abs(midValue) < 1000000000000000000.0)) {
        bool _gv1 = (before >= 0.0);
        if ((((midValue >= 0.0) != _gv1) || (midValue == 0.0))) {
          bracketEnd = middle;
          bracketValue = midValue;
        } else {
          float curvature = ((before + value) - (2.0 * midValue));
          float fraction = (0.5 + (((before - value) / max(abs((4.0 * curvature)), 1e-20)) * mix(1.0, -1.0, (curvature < 0.0))));
          if (((((curvature * before) > 0.0) && (fraction > 0.0)) && (fraction < 1.0))) {
            float candidate = mix(previous, at_4, fraction);
            vec3 q = (ray.origin + (ray.direction * candidate));
            float typeplot_shared_sample = (q.y - heightField(q.x, q.z));
            bool _ifc4 = ((abs(typeplot_shared_sample) < 1000000000000000000.0) && (((typeplot_shared_sample >= 0.0) != _gv1) || (typeplot_shared_sample == 0.0)));
            bracketEnd = mix(bracketEnd, candidate, _ifc4);
            bracketValue = mix(bracketValue, typeplot_shared_sample, _ifc4);
          }
        }
      }
    }
    if ((((abs(bracketValue) < 1000000000000000000.0) && (abs(before) < 1000000000000000000.0)) && ((((bracketValue >= 0.0) != (before >= 0.0)) || (bracketValue == 0.0)) || (before == 0.0)))) {
      float low = previous;
      float high = bracketEnd;
      float residual = before;
      float rightResidual = bracketValue;
      for (uint iteration = 0u; (iteration < 40u); iteration = (iteration + 1u)) {
        float fraction_1 = mix(clamp((residual / (residual - rightResidual)), 0.25, 0.75), 0.5, ((iteration % 3u) == 2u));
        float middle_1 = mix(low, high, fraction_1);
        vec3 point_1 = (ray.origin + (ray.direction * middle_1));
        float typeplot_shared_sample_2 = (point_1.y - heightField(point_1.x, point_1.z));
        float _gv2 = abs(typeplot_shared_sample_2);
        if (((_gv2 < 1000000000000000000.0) == false)) {
          break;
        }
        if (((_gv2 <= tolerance) && (length((project(vec3(point_1.x, (point_1.y - typeplot_shared_sample_2), point_1.z), typeplot_shared_u_25) - _cse4)) <= 0.02))) {
          low = middle_1;
          high = middle_1;
          break;
        }
        bool _ifc5 = ((typeplot_shared_sample_2 >= 0.0) == (residual >= 0.0));
        low = mix(low, middle_1, _ifc5);
        residual = mix(residual, typeplot_shared_sample_2, _ifc5);
        high = mix(middle_1, high, _ifc5);
        rightResidual = mix(typeplot_shared_sample_2, rightResidual, _ifc5);
      }
      float depth = ((low + high) * 0.5);
      vec3 point_2 = (ray.origin + (ray.direction * depth));
      float typeplot_shared_sample_3 = heightField(point_2.x, point_2.z);
      if (((((abs(typeplot_shared_sample_3) < 1000000000000000000.0) && (abs((point_2.y - typeplot_shared_sample_3)) <= tolerance)) && (length((project(vec3(point_2.x, typeplot_shared_sample_3, point_2.z), typeplot_shared_u_25) - _cse4)) <= 0.04)) && surfaceInside(point_2.xz, typeplot_shared_u_25))) {
        return SurfaceHit(vec3(point_2.x, typeplot_shared_sample_3, point_2.z), depth, true);
      }
    }
    before = value;
    previous = at_4;
  }
  return _cse0;
}

PlotUniforms Uniforms_as_PlotUniforms_u() {
  return PlotUniforms(u.resolution, u.plotCenter, u.plotSpan, u.plotRotation, u.rotationBasis, u.plotPan, u.plotBlend, u.appearance, u.decorations, u.labelStyle, u.decorationOpacity, u.model, u.inverseModel, u.axesModel, u.inverseAxesModel, u.sceneOpacity, u.cameraLens, u.plotCenterZ, u.probe, u.parameterFocusSeed, u.view3d, u.parameterBounds, u.parameterMode, u.curveQuality, u.curvePattern, u.curveTiles, u.surfaceBounds, u.surfaceDomainMode, u.surfaceRange, u.surfaceHeight, u.surfaceDepth, u.surfaceRender, u.surfaceFlags);
}

uvec4 pickSurface_heightField(vec4 position, PlotUniforms typeplot_shared_u_29) {
  vec2 uv = (query.pixel / max(typeplot_shared_u_29.resolution, vec2(1.0)));
  vec2 p = (typeplot_shared_u_29.plotCenter + ((uv - vec2(0.5)) * typeplot_shared_u_29.plotSpan));
  SurfaceHit hit = SurfaceHit(vec3(p.x, heightField(p.x, p.y), p.y), 0.0, false);
  if ((typeplot_shared_u_29.view3d != 0u)) {
    hit = surfaceHit_heightField(uv, typeplot_shared_u_29);
  } else {
    hit.valid = ((abs(hit.point.y) < 1000000000000000000.0) && surfaceInside(p, typeplot_shared_u_29));
  }
  if ((hit.valid == false)) {
    return uvec4(0u);
  }
  return ((position.x < 1.0) ? uvec4(floatBitsToUint(hit.point), 1u) : uvec4(floatBitsToUint(hit.point.y), 0u, 0u, 1u));
}
layout(location = 0) out uvec4 _ret;

void main() {
  vec4 position = gl_FragCoord;
  _ret = pickSurface_heightField(position, Uniforms_as_PlotUniforms_u());
}
`,blocks:{u:"u_block_",query:"query_block_"},samplers:{},data:["heights"]},pick:{fragment:`#version 300 es
precision highp float;
precision highp int;

struct PlotUniforms {
  vec2 resolution;
  vec2 plotCenter;
  vec2 plotSpan;
  vec2 plotRotation;
  vec4 rotationBasis;
  vec2 plotPan;
  float plotBlend;
  vec4 appearance;
  uint decorations;
  vec4 labelStyle;
  vec3 decorationOpacity;
  mat4 model;
  mat4 inverseModel;
  mat4 axesModel;
  mat4 inverseAxesModel;
  vec2 sceneOpacity;
  vec2 cameraLens;
  float plotCenterZ;
  float probe;
  float parameterFocusSeed;
  uint view3d;
  vec2 parameterBounds;
  uint parameterMode;
  uvec2 curveQuality;
  vec4 curvePattern;
  uvec4 curveTiles;
  vec4 surfaceBounds;
  uint surfaceDomainMode;
  vec2 surfaceRange;
  vec2 surfaceHeight;
  vec2 surfaceDepth;
  vec4 surfaceRender;
  uint surfaceFlags;
};

struct PickUniforms {
  vec2 pixel;
  float radius;
};

struct ViewRay {
  vec3 origin;
  vec3 direction;
};

struct SurfaceHit {
  vec3 point;
  float depth;
  bool valid;
};

struct Uniforms {
  vec2 resolution;
  vec2 plotCenter;
  vec2 plotSpan;
  vec2 plotRotation;
  vec4 rotationBasis;
  vec2 plotPan;
  float plotBlend;
  vec4 appearance;
  uint decorations;
  vec4 labelStyle;
  vec3 decorationOpacity;
  mat4 model;
  mat4 inverseModel;
  mat4 axesModel;
  mat4 inverseAxesModel;
  vec2 sceneOpacity;
  vec2 cameraLens;
  float plotCenterZ;
  float probe;
  float parameterFocusSeed;
  uint view3d;
  vec2 parameterBounds;
  uint parameterMode;
  uvec2 curveQuality;
  vec4 curvePattern;
  uvec4 curveTiles;
  vec4 surfaceBounds;
  uint surfaceDomainMode;
  vec2 surfaceRange;
  vec2 surfaceHeight;
  vec2 surfaceDepth;
  vec4 surfaceRender;
  uint surfaceFlags;
  float gridXMin;
  float gridXMax;
  float gridZMin;
  float gridZMax;
  float gridRows;
  float gridColumns;
  float gridCount;
  float heightScale;
  float heightOffset;
};
layout(std140) uniform u_block_ {
  Uniforms u;
};

uniform highp sampler2D heights;

layout(std140) uniform query_block_ {
  PickUniforms query;
};
float _sfetch(highp sampler2D t, int i) {
  int w = textureSize(t, 0).x;
  return texelFetch(t, ivec2(i % w, i / w), 0).r;
}
uint _udiv(uint a, uint b) {
  return a / max(b, 1u);
}

uint _f2u(float x) {
  return uint(mix(clamp(x, 0.0, 4294967040.0), 0.0, isnan(x)));
}

uvec2 _f2u(vec2 x) {
  return uvec2(_f2u(x.x), _f2u(x.y));
}
vec3 basisVector(vec3 p, PlotUniforms typeplot_shared_u_5) {
  vec2 span = max(typeplot_shared_u_5.plotSpan, vec2(0.00001));
  vec3 q = (p / vec3(span, max(span.x, span.y)));
  vec4 basis = typeplot_shared_u_5.rotationBasis;
  float horizontal = ((q.x * basis.y) + (q.z * basis.x));
  float depth = (((-q.x) * basis.x) + (q.z * basis.y));
  return vec3(horizontal, ((q.y * basis.w) - (depth * basis.z)), ((q.y * basis.z) + (depth * basis.w)));
}

vec3 cameraPoint(vec3 p, PlotUniforms typeplot_shared_u_6) {
  return basisVector(((typeplot_shared_u_6.model * vec4(p, 1.0)).xyz - vec3(typeplot_shared_u_6.plotCenter, typeplot_shared_u_6.plotCenterZ)), typeplot_shared_u_6);
}

vec3 inverseCamera(vec3 p, PlotUniforms typeplot_shared_u_9) {
  vec4 basis = typeplot_shared_u_9.rotationBasis;
  float y = ((p.y * basis.w) + (p.z * basis.z));
  float depth = (((-p.y) * basis.z) + (p.z * basis.w));
  vec3 q = vec3(((p.x * basis.y) - (depth * basis.x)), y, ((p.x * basis.x) + (depth * basis.y)));
  return (typeplot_shared_u_9.inverseModel * vec4((q * vec3(typeplot_shared_u_9.plotSpan, max(typeplot_shared_u_9.plotSpan.x, typeplot_shared_u_9.plotSpan.y))), 0.0)).xyz;
}

vec3 _spec2_homogeneous(vec3 p, PlotUniforms typeplot_shared_u_10) {
  vec2 size = max(typeplot_shared_u_10.resolution, vec2(1.0));
  vec3 _sel9 = cameraPoint(p, typeplot_shared_u_10);
  float w = mix(typeplot_shared_u_10.cameraLens.y, (typeplot_shared_u_10.cameraLens.y - _sel9.z), (typeplot_shared_u_10.view3d == 2u));
  float focal = (1.0 / typeplot_shared_u_10.cameraLens.x);
  return vec3((((vec2((_sel9.x / (size.x / size.y)), _sel9.y) * focal) + ((vec2(0.5) + typeplot_shared_u_10.plotPan) * w)) * size), w);
}

vec2 project(vec3 p, PlotUniforms typeplot_shared_u_11) {
  vec3 h = _spec2_homogeneous(p, typeplot_shared_u_11);
  return (h.xy / max(h.z, 0.101));
}

ViewRay viewRay(vec2 uv, PlotUniforms typeplot_shared_u_14) {
  vec2 screen = ((uv - vec2(0.5)) - typeplot_shared_u_14.plotPan);
  vec2 size = max(typeplot_shared_u_14.resolution, vec2(1.0));
  vec2 cameraXY = (vec2((screen.x * (size.x / size.y)), screen.y) * typeplot_shared_u_14.cameraLens.x);
  bool _cse0 = (typeplot_shared_u_14.view3d == 2u);
  vec3 origin = mix(vec3((cameraXY * typeplot_shared_u_14.cameraLens.y), typeplot_shared_u_14.cameraLens.y), vec3(0.0, 0.0, typeplot_shared_u_14.cameraLens.y), bvec3(_cse0));
  vec3 direction = mix(vec3(0.0, 0.0, -1.0), vec3(cameraXY, -1.0), bvec3(_cse0));
  return ViewRay((inverseCamera(origin, typeplot_shared_u_14) + (typeplot_shared_u_14.inverseModel * vec4(typeplot_shared_u_14.plotCenter, typeplot_shared_u_14.plotCenterZ, 1.0)).xyz), inverseCamera(direction, typeplot_shared_u_14));
}

bool surfaceInside(vec2 p, PlotUniforms typeplot_shared_u_24) {
  return ((((((typeplot_shared_u_24.surfaceDomainMode & 1u) == 0u) || (p.x >= typeplot_shared_u_24.surfaceBounds.x)) && (((typeplot_shared_u_24.surfaceDomainMode & 2u) == 0u) || (p.x <= typeplot_shared_u_24.surfaceBounds.z))) && (((typeplot_shared_u_24.surfaceDomainMode & 4u) == 0u) || (p.y >= typeplot_shared_u_24.surfaceBounds.y))) && (((typeplot_shared_u_24.surfaceDomainMode & 8u) == 0u) || (p.y <= typeplot_shared_u_24.surfaceBounds.w)));
}

float heightField(float x, float z) {
  float _i0a2 = u.gridXMin;
  float _i0a3 = u.gridXMax;
  float _i0a4 = u.gridZMin;
  float _i0a5 = u.gridZMax;
  float _i0a6 = u.gridRows;
  float _i0a7 = u.gridColumns;
  float _i0a8 = u.gridCount;
  float _i0a9 = u.heightScale;
  float _i0a10 = u.heightOffset;
  float _i0ret = 0.0;
  if ((((((((_i0a7 >= 2.0) && (_i0a7 <= 4194304.0)) && (_i0a6 >= 2.0)) && (_i0a6 <= 4194304.0)) && (_i0a8 >= 4.0)) && (_i0a8 <= 4194304.0)) == false)) {
    _i0ret = 100000000000000000000.0;
  } else {
    uint _i0_columns = _f2u(_i0a7);
    uint _i0_rows = _f2u(_i0a6);
    if (((((((_i0_columns < 2u) || (_i0_rows < 2u)) || (_i0_columns > 4194304u)) || (_i0_rows > 4194304u)) || (_i0_columns > _udiv(_f2u(_i0a8), _i0_rows))) || (((_i0a3 > _i0a2) && (_i0a5 > _i0a4)) == false))) {
      _i0ret = 100000000000000000000.0;
    } else {
      vec2 _i0_fraction = vec2(((x - _i0a2) / (_i0a3 - _i0a2)), ((z - _i0a4) / (_i0a5 - _i0a4)));
      if ((any(lessThan(_i0_fraction, vec2(0.0))) || any(greaterThan(_i0_fraction, vec2(1.0))))) {
        _i0ret = 100000000000000000000.0;
      } else {
        uint _gv0 = (_i0_columns - 1u);
        uint _gv1 = (_i0_rows - 1u);
        vec2 _i0_coordinate = (_i0_fraction * vec2(float(_gv0), float(_gv1)));
        uvec2 _i0_low = _f2u(floor(_i0_coordinate));
        uvec2 _i0_high = min((_i0_low + uvec2(1u)), uvec2(_gv0, _gv1));
        vec2 _i0_t = fract(_i0_coordinate);
        uint _gv2 = (_i0_low.y * _i0_columns);
        float _i0_a = _sfetch(heights, int((_gv2 + _i0_low.x)));
        float _i0_b = _sfetch(heights, int((_gv2 + _i0_high.x)));
        uint _gv3 = (_i0_high.y * _i0_columns);
        float _i0_c = _sfetch(heights, int((_gv3 + _i0_low.x)));
        float _i0_d = _sfetch(heights, int((_gv3 + _i0_high.x)));
        if ((((((abs(_i0_a) < 1000000000000000000.0) && (abs(_i0_b) < 1000000000000000000.0)) && (abs(_i0_c) < 1000000000000000000.0)) && (abs(_i0_d) < 1000000000000000000.0)) == false)) {
          _i0ret = 100000000000000000000.0;
        } else {
          _i0ret = ((mix(mix(_i0_a, _i0_b, _i0_t.x), mix(_i0_c, _i0_d, _i0_t.x), _i0_t.y) * _i0a9) + _i0a10);
        }
      }
    }
  }
  return _i0ret;
}

SurfaceHit surfaceHit_heightField(vec2 uv, PlotUniforms typeplot_shared_u_25) {
  float _licm0 = typeplot_shared_u_25.surfaceBounds.x;
  float _licm1 = typeplot_shared_u_25.surfaceBounds.y;
  float _licm2 = typeplot_shared_u_25.surfaceBounds.z;
  float _licm3 = typeplot_shared_u_25.surfaceBounds.w;
  uint _licm4 = typeplot_shared_u_25.surfaceDomainMode;
  ViewRay ray = viewRay(uv, typeplot_shared_u_25);
  float near = typeplot_shared_u_25.surfaceDepth.x;
  float far = typeplot_shared_u_25.surfaceDepth.y;
  SurfaceHit _cse0 = SurfaceHit(vec3(0.0), 0.0, false);
  for (int axis = 0; (axis < 2); axis = (axis + 1)) {
    bool _gv0 = (axis == 0);
    float origin = mix(ray.origin.z, ray.origin.x, _gv0);
    float direction = mix(ray.direction.z, ray.direction.x, _gv0);
    float lower = mix(_licm1, _licm0, _gv0);
    float upper = mix(_licm3, _licm2, _gv0);
    uint lowerFlag = (_gv0 ? 1u : 4u);
    uint upperFlag = (lowerFlag * 2u);
    if ((abs(direction) < 1e-20)) {
      if (((((_licm4 & lowerFlag) != 0u) && (origin < lower)) || (((_licm4 & upperFlag) != 0u) && (origin > upper)))) {
        return _cse0;
      }
    } else {
      if (((_licm4 & lowerFlag) != 0u)) {
        float at = ((lower - origin) / direction);
        bool _ifc0 = (direction > 0.0);
        near = mix(near, max(near, at), _ifc0);
        far = mix(min(far, at), far, _ifc0);
      }
      if (((_licm4 & upperFlag) != 0u)) {
        float at_1 = ((upper - origin) / direction);
        bool _ifc1 = (direction > 0.0);
        far = mix(far, min(far, at_1), _ifc1);
        near = mix(max(near, at_1), near, _ifc1);
      }
    }
  }
  if ((far < near)) {
    return _cse0;
  }
  float fullSpan = max((far - near), 0.000001);
  if (((typeplot_shared_u_25.surfaceFlags & 96u) != 0u)) {
    float lower_1 = (typeplot_shared_u_25.surfaceHeight.x - max(1e-7, (abs(typeplot_shared_u_25.surfaceHeight.x) * 0.000001)));
    float upper_1 = (typeplot_shared_u_25.surfaceHeight.y + max(1e-7, (abs(typeplot_shared_u_25.surfaceHeight.y) * 0.000001)));
    bool _cse1 = ((typeplot_shared_u_25.surfaceFlags & 32u) != 0u);
    bool _cse2 = ((typeplot_shared_u_25.surfaceFlags & 64u) != 0u);
    if ((abs(ray.direction.y) < 1e-20)) {
      if (((_cse1 && (ray.origin.y < lower_1)) || (_cse2 && (ray.origin.y > upper_1)))) {
        return _cse0;
      }
    } else {
      if (_cse1) {
        float at_2 = ((lower_1 - ray.origin.y) / ray.direction.y);
        bool _ifc2 = (ray.direction.y > 0.0);
        near = mix(near, max(near, at_2), _ifc2);
        far = mix(min(far, at_2), far, _ifc2);
      }
      if (_cse2) {
        float at_3 = ((upper_1 - ray.origin.y) / ray.direction.y);
        bool _ifc3 = (ray.direction.y > 0.0);
        far = mix(far, min(far, at_3), _ifc3);
        near = mix(max(near, at_3), near, _ifc3);
      }
    }
  }
  if ((far < near)) {
    return _cse0;
  }
  float previous = near;
  vec3 first = (ray.origin + (ray.direction * near));
  float before = (first.y - heightField(first.x, first.z));
  float _cse3 = max(typeplot_shared_u_25.resolution.x, typeplot_shared_u_25.resolution.y);
  float automatic = clamp(ceil((_cse3 * 0.125)), 32.0, 256.0);
  uint count = max(1u, _f2u(ceil(((float(max(_f2u(automatic), typeplot_shared_u_25.curveQuality.x)) * (far - near)) / fullSpan))));
  float tolerance = max(0.000001, ((min(typeplot_shared_u_25.plotSpan.x, typeplot_shared_u_25.plotSpan.y) / _cse3) * 0.01));
  vec2 _cse4 = (uv * max(typeplot_shared_u_25.resolution, vec2(1.0)));
  for (uint i = 1u; (i <= count); i = (i + 1u)) {
    float at_4 = mix(near, far, (float(i) / float(count)));
    vec3 p = (ray.origin + (ray.direction * at_4));
    float value = (p.y - heightField(p.x, p.z));
    float bracketEnd = at_4;
    float bracketValue = value;
    if ((((abs(value) < 1000000000000000000.0) && (abs(before) < 1000000000000000000.0)) && ((value >= 0.0) == (before >= 0.0)))) {
      float middle = ((previous + at_4) * 0.5);
      vec3 point = (ray.origin + (ray.direction * middle));
      float midValue = (point.y - heightField(point.x, point.z));
      if ((abs(midValue) < 1000000000000000000.0)) {
        bool _gv1 = (before >= 0.0);
        if ((((midValue >= 0.0) != _gv1) || (midValue == 0.0))) {
          bracketEnd = middle;
          bracketValue = midValue;
        } else {
          float curvature = ((before + value) - (2.0 * midValue));
          float fraction = (0.5 + (((before - value) / max(abs((4.0 * curvature)), 1e-20)) * mix(1.0, -1.0, (curvature < 0.0))));
          if (((((curvature * before) > 0.0) && (fraction > 0.0)) && (fraction < 1.0))) {
            float candidate = mix(previous, at_4, fraction);
            vec3 q = (ray.origin + (ray.direction * candidate));
            float typeplot_shared_sample = (q.y - heightField(q.x, q.z));
            bool _ifc4 = ((abs(typeplot_shared_sample) < 1000000000000000000.0) && (((typeplot_shared_sample >= 0.0) != _gv1) || (typeplot_shared_sample == 0.0)));
            bracketEnd = mix(bracketEnd, candidate, _ifc4);
            bracketValue = mix(bracketValue, typeplot_shared_sample, _ifc4);
          }
        }
      }
    }
    if ((((abs(bracketValue) < 1000000000000000000.0) && (abs(before) < 1000000000000000000.0)) && ((((bracketValue >= 0.0) != (before >= 0.0)) || (bracketValue == 0.0)) || (before == 0.0)))) {
      float low = previous;
      float high = bracketEnd;
      float residual = before;
      float rightResidual = bracketValue;
      for (uint iteration = 0u; (iteration < 40u); iteration = (iteration + 1u)) {
        float fraction_1 = mix(clamp((residual / (residual - rightResidual)), 0.25, 0.75), 0.5, ((iteration % 3u) == 2u));
        float middle_1 = mix(low, high, fraction_1);
        vec3 point_1 = (ray.origin + (ray.direction * middle_1));
        float typeplot_shared_sample_2 = (point_1.y - heightField(point_1.x, point_1.z));
        float _gv2 = abs(typeplot_shared_sample_2);
        if (((_gv2 < 1000000000000000000.0) == false)) {
          break;
        }
        if (((_gv2 <= tolerance) && (length((project(vec3(point_1.x, (point_1.y - typeplot_shared_sample_2), point_1.z), typeplot_shared_u_25) - _cse4)) <= 0.02))) {
          low = middle_1;
          high = middle_1;
          break;
        }
        bool _ifc5 = ((typeplot_shared_sample_2 >= 0.0) == (residual >= 0.0));
        low = mix(low, middle_1, _ifc5);
        residual = mix(residual, typeplot_shared_sample_2, _ifc5);
        high = mix(middle_1, high, _ifc5);
        rightResidual = mix(typeplot_shared_sample_2, rightResidual, _ifc5);
      }
      float depth = ((low + high) * 0.5);
      vec3 point_2 = (ray.origin + (ray.direction * depth));
      float typeplot_shared_sample_3 = heightField(point_2.x, point_2.z);
      if (((((abs(typeplot_shared_sample_3) < 1000000000000000000.0) && (abs((point_2.y - typeplot_shared_sample_3)) <= tolerance)) && (length((project(vec3(point_2.x, typeplot_shared_sample_3, point_2.z), typeplot_shared_u_25) - _cse4)) <= 0.04)) && surfaceInside(point_2.xz, typeplot_shared_u_25))) {
        return SurfaceHit(vec3(point_2.x, typeplot_shared_sample_3, point_2.z), depth, true);
      }
    }
    before = value;
    previous = at_4;
  }
  return _cse0;
}

PlotUniforms Uniforms_as_PlotUniforms_u() {
  return PlotUniforms(u.resolution, u.plotCenter, u.plotSpan, u.plotRotation, u.rotationBasis, u.plotPan, u.plotBlend, u.appearance, u.decorations, u.labelStyle, u.decorationOpacity, u.model, u.inverseModel, u.axesModel, u.inverseAxesModel, u.sceneOpacity, u.cameraLens, u.plotCenterZ, u.probe, u.parameterFocusSeed, u.view3d, u.parameterBounds, u.parameterMode, u.curveQuality, u.curvePattern, u.curveTiles, u.surfaceBounds, u.surfaceDomainMode, u.surfaceRange, u.surfaceHeight, u.surfaceDepth, u.surfaceRender, u.surfaceFlags);
}

uvec4 pickSurface_heightField(vec4 position, PlotUniforms typeplot_shared_u_29) {
  vec2 uv = (query.pixel / max(typeplot_shared_u_29.resolution, vec2(1.0)));
  vec2 p = (typeplot_shared_u_29.plotCenter + ((uv - vec2(0.5)) * typeplot_shared_u_29.plotSpan));
  SurfaceHit hit = SurfaceHit(vec3(p.x, heightField(p.x, p.y), p.y), 0.0, false);
  if ((typeplot_shared_u_29.view3d != 0u)) {
    hit = surfaceHit_heightField(uv, typeplot_shared_u_29);
  } else {
    hit.valid = ((abs(hit.point.y) < 1000000000000000000.0) && surfaceInside(p, typeplot_shared_u_29));
  }
  if ((hit.valid == false)) {
    return uvec4(0u);
  }
  return ((position.x < 1.0) ? uvec4(floatBitsToUint(hit.point), 1u) : uvec4(floatBitsToUint(hit.point.y), 0u, 0u, 1u));
}
layout(location = 0) out uvec4 _ret;

void main() {
  vec4 position = gl_FragCoord;
  _ret = pickSurface_heightField(position, Uniforms_as_PlotUniforms_u());
}
`,blocks:{u:"u_block_",query:"query_block_"},samplers:{},data:["heights"]}}}},i={gridXMin:0,gridXMax:1,gridZMin:0,gridZMax:1,gridRows:2,gridColumns:2,gridCount:4,heightScale:1,heightOffset:0},o="projective",_="transform-v1",s="layers-v1",r="uint-v1",c="surface-v1",f="point-v1",p={version:t,kind:a,manifest:l,parameters:i,camera:o,scene:_,composition:s,cacheFormat:r,acceleration:c,picking:f};export{c as acceleration,r as cacheFormat,o as camera,s as composition,p as default,a as kind,l as manifest,i as parameters,f as picking,_ as scene,t as version};
