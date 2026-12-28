var u={schema:5,compiler:"0.1.0",wgsl:`struct FontUniforms {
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

struct ViewRay {
  origin: vec3<f32>,
  direction: vec3<f32>,
}

struct WideNumberFormat {
  value: vec2<f32>,
  negative: bool,
  scientific: bool,
  decimals: i32,
  digits: i32,
  exponent: i32,
  length: i32,
}

struct CoordinateUniforms {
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
  axesOrigin: DF64Vec3,
}

struct SpatialDecor {
  color: vec3<f32>,
  labels: vec3<f32>,
}

struct VertexOutput {
  @builtin(position) position: vec4<f32>,
  @location(0) uv: vec2<f32>,
}

struct _spec7_result {
  labels: vec3<f32>,
}

struct DF64Vec3 {
  hi: vec3<f32>,
  lo: vec3<f32>,
}

@group(0) @binding(0) var<uniform> u: CoordinateUniforms;
@group(0) @binding(1) var spatialLabels: texture_2d<u32>;
@group(0) @binding(2) var glyphAtlas: texture_2d<f32>;
@group(0) @binding(3) var<uniform> font: FontUniforms;
@group(0) @binding(4) var _fp64: texture_2d<f32>;

fn _smoothstep_f32(lo: f32, hi: f32, x: f32) -> f32 {
  return select(smoothstep(lo, hi, x), f32((x > lo)), (lo == hi));
}

fn _smoothstep_vec2(lo: vec2<f32>, hi: vec2<f32>, x: vec2<f32>) -> vec2<f32> {
  return select(smoothstep(lo, hi, x), vec2<f32>((x > lo)), (lo == hi));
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

fn tickOpacity(value: f32, levels: vec3<f32>) -> f32 {
  let multiple = (value / levels.y);
  return select(levels.z, 1.0, (abs((multiple - floor((multiple + 0.5)))) < 0.001));
}

fn numberPlate(p: vec2<f32>, value: f32, spacing: f32, align: f32, size: f32) -> f32 {
  let width = numberWidth(value, spacing, size);
  let center = vec2<f32>((width * (0.5 - align)), (size * 0.76));
  let half = vec2<f32>(((width * 0.5) + 3.5), ((size * 0.55) + 2.0));
  let q = ((abs((p - center)) - half) + vec2<f32>(3.0));
  let distance_ = _flow163_shared(q, q.x, q.y);
  let _cse0 = (1.0 / max(font.pixelRatio, 0.0001));
  return (1.0 - _smoothstep_f32(((-_cse0) * 0.5), (_cse0 * 0.5), distance_));
}

fn coarseTickOpacity(value: f32, levels: vec3<f32>) -> f32 {
  let multiple = (value / levels.x);
  return select((1.0 - levels.z), 1.0, (abs((multiple - floor((multiple + 0.5)))) < 0.001));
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

fn basisVector(p: vec3<f32>, plot_u_2: ptr<function, PlotUniforms>) -> vec3<f32> {
  let span = max((*plot_u_2).plotSpan, vec2<f32>(0.00001));
  let q = (p / vec3<f32>(span, max(span.x, span.y)));
  let basis = (*plot_u_2).rotationBasis;
  let horizontal = ((q.x * basis.y) + (q.z * basis.x));
  let depth = (((-q.x) * basis.x) + (q.z * basis.y));
  return vec3<f32>(horizontal, ((q.y * basis.w) - (depth * basis.z)), ((q.y * basis.z) + (depth * basis.w)));
}

fn cameraPoint(p: vec3<f32>, plot_u_3: ptr<function, PlotUniforms>) -> vec3<f32> {
  return basisVector((((*plot_u_3).model * vec4<f32>(p, 1.0)).xyz - vec3<f32>((*plot_u_3).plotCenter, (*plot_u_3).plotCenterZ)), plot_u_3);
}

fn cameraVector(p: vec3<f32>, plot_u_4: ptr<function, PlotUniforms>) -> vec3<f32> {
  return basisVector(((*plot_u_4).model * vec4<f32>(p, 0.0)).xyz, plot_u_4);
}

fn inverseCamera(p: vec3<f32>, plot_u_6: ptr<function, PlotUniforms>) -> vec3<f32> {
  let basis = (*plot_u_6).rotationBasis;
  let y = ((p.y * basis.w) + (p.z * basis.z));
  let depth = (((-p.y) * basis.z) + (p.z * basis.w));
  let q = vec3<f32>(((p.x * basis.y) - (depth * basis.x)), y, ((p.x * basis.x) + (depth * basis.y)));
  return ((*plot_u_6).inverseModel * vec4<f32>((q * vec3<f32>((*plot_u_6).plotSpan, max((*plot_u_6).plotSpan.x, (*plot_u_6).plotSpan.y))), 0.0)).xyz;
}

fn widePower(exponent: i32) -> vec2<f32> {
  let _fp64_g = textureLoad(_fp64, vec2<i32>(0, 0), 0).x;
  let _licm0 = min(abs(exponent), 32);
  let _licm1 = vec2<f32>(10.0, 0.0);
  let _cse0 = vec2<f32>(1.0, 0.0);
  var value: vec2<f32> = _cse0;
  for (var i: i32 = 0; (i < _licm0); i = (i + 1)) {
    value = df64_mul(value, _licm1, _fp64_g);
  }
  var _sel0: vec2<f32>;
  if ((exponent < 0)) {
    _sel0 = df64_div(_cse0, value, _fp64_g);
  } else {
    _sel0 = value;
  }
  return _sel0;
}

fn wideGridSpacing(step_: f32) -> vec2<f32> {
  let _fp64_g = textureLoad(_fp64, vec2<i32>(0, 0), 0).x;
  let exponent = i32(floor((log2(max(step_, 1e-30)) / 3.321928094887362)));
  let multiplier = round((step_ / pow(10.0, f32(exponent))));
  return df64_mul(vec2<f32>(multiplier, 0.0), widePower(exponent), _fp64_g);
}

fn wideDigit(value: vec2<f32>, exponent: i32) -> i32 {
  let _fp64_g = textureLoad(_fp64, vec2<i32>(0, 0), 0).x;
  let _cse0 = vec2<f32>(0.25, 0.0);
  let integer = df64_floor(df64_div(df64_add(value, _cse0, _fp64_g), df64_settle(widePower(exponent), _fp64_g), _fp64_g), _fp64_g);
  let _cse1 = vec2<f32>(10.0, 0.0);
  return i32(df64_narrow(df64_difference(integer, df64_product(df64_floor(df64_div(df64_add(integer, _cse0, _fp64_g), _cse1, _fp64_g), _fp64_g), _cse1, _fp64_g), _fp64_g)));
}

fn wideNumberFormat(input: vec2<f32>, spacing: f32) -> WideNumberFormat {
  let _fp64_g = textureLoad(_fp64, vec2<i32>(0, 0), 0).x;
  let _licm0 = vec2<f32>(0.009999999776482582, 2.2351741291171123e-10);
  let _cse4 = abs(spacing);
  let value = select(input, vec2<f32>(0.0, 0.0), df64_lt(df64_abs(input), vec2<f32>((_cse4 * 0.0001), 0.0)));
  var magnitude: vec2<f32> = df64_settle(df64_abs(value), _fp64_g);
  var exponent: i32 = i32(floor((log2(max(df64_narrow(magnitude), 1e-30)) / 3.321928094887362)));
  let _gv0 = (magnitude.x > 0.0);
  let _ifc0 = (_gv0 && df64_lt(magnitude, widePower(exponent)));
  exponent = select(exponent, (exponent - 1), _ifc0);
  let _ifc1 = df64_ge(magnitude, widePower((exponent + 1)));
  exponent = select(exponent, (exponent + 1), _ifc1);
  let scientific = (_gv0 && ((exponent >= 12) || (exponent < -3)));
  let _cse0 = log2(max(_cse4, 1e-30));
  var decimals: i32 = i32(clamp(ceil(((-_cse0) / 3.321928094887362)), 0.0, 12.0));
  decimals = select(decimals, min(decimals, max(0, (12 - exponent))), (scientific == false));
  var digits: i32 = 1;
  let _cse1 = vec2<f32>(0.5, 0.0);
  let _cse2 = vec2<f32>(10.0, 0.0);
  let _cse3 = vec2<f32>(0.25, 0.0);
  if (scientific) {
    decimals = i32(clamp(ceil((f32(exponent) - (_cse0 / 3.321928094887362))), 0.0, 12.0));
    let scale = widePower(decimals);
    magnitude = df64_floor(df64_sum(df64_product(df64_div(magnitude, df64_settle(widePower(exponent), _fp64_g), _fp64_g), scale, _fp64_g), _cse1, _fp64_g), _fp64_g);
    if (df64_ge(magnitude, df64_mul(_cse2, scale, _fp64_g))) {
      magnitude = df64_settle(scale, _fp64_g);
      exponent = (exponent + 1);
    }
  } else {
    let _gv1 = widePower(decimals);
    magnitude = df64_floor(df64_sum(df64_product(magnitude, _gv1, _fp64_g), _cse1, _fp64_g), _fp64_g);
    let integral = df64_floor(df64_div(df64_add(magnitude, _cse3, _fp64_g), df64_settle(_gv1, _fp64_g), _fp64_g), _fp64_g);
    digits = max(1, (exponent + 1));
    let _ifc2 = df64_ge(integral, widePower(digits));
    digits = select(digits, (digits + 1), _ifc2);
    let _ifc3 = ((digits > 1) && df64_lt(integral, widePower((digits - 1))));
    digits = select(digits, (digits - 1), _ifc3);
  }
  for (var i: i32 = 0; (i < 13); i = (i + 1)) {
    if (((decimals > 0) && df64_lt(df64_abs(df64_difference(magnitude, df64_product(df64_floor(df64_div(df64_add(magnitude, _cse3, _fp64_g), _cse2, _fp64_g), _fp64_g), _cse2, _fp64_g), _fp64_g)), _licm0))) {
      magnitude = df64_floor(df64_div(df64_add(magnitude, _cse3, _fp64_g), _cse2, _fp64_g), _fp64_g);
      decimals -= 1;
    }
  }
  let negative = (value.x < 0.0);
  let length_ = select(((digits + select(0, (1 + decimals), (decimals > 0))) + select(0, 1, negative)), ((5 + select(0, (1 + decimals), (decimals > 0))) + select(0, 1, negative)), scientific);
  return WideNumberFormat(magnitude, negative, scientific, decimals, digits, exponent, length_);
}

fn wideNumberFormat_into(_dst: ptr<function, WideNumberFormat>, input: vec2<f32>, spacing: f32) {
  let _fp64_g = textureLoad(_fp64, vec2<i32>(0, 0), 0).x;
  let _licm0 = vec2<f32>(0.009999999776482582, 2.2351741291171123e-10);
  let _cse4 = abs(spacing);
  let value = select(input, vec2<f32>(0.0, 0.0), df64_lt(df64_abs(input), vec2<f32>((_cse4 * 0.0001), 0.0)));
  var magnitude: vec2<f32> = df64_settle(df64_abs(value), _fp64_g);
  var exponent: i32 = i32(floor((log2(max(df64_narrow(magnitude), 1e-30)) / 3.321928094887362)));
  let _gv0 = (magnitude.x > 0.0);
  let _ifc0 = (_gv0 && df64_lt(magnitude, widePower(exponent)));
  exponent = select(exponent, (exponent - 1), _ifc0);
  let _ifc1 = df64_ge(magnitude, widePower((exponent + 1)));
  exponent = select(exponent, (exponent + 1), _ifc1);
  let scientific = (_gv0 && ((exponent >= 12) || (exponent < -3)));
  let _cse0 = log2(max(_cse4, 1e-30));
  var decimals: i32 = i32(clamp(ceil(((-_cse0) / 3.321928094887362)), 0.0, 12.0));
  decimals = select(decimals, min(decimals, max(0, (12 - exponent))), (scientific == false));
  var digits: i32 = 1;
  let _cse1 = vec2<f32>(0.5, 0.0);
  let _cse2 = vec2<f32>(10.0, 0.0);
  let _cse3 = vec2<f32>(0.25, 0.0);
  if (scientific) {
    decimals = i32(clamp(ceil((f32(exponent) - (_cse0 / 3.321928094887362))), 0.0, 12.0));
    let scale = widePower(decimals);
    magnitude = df64_floor(df64_sum(df64_product(df64_div(magnitude, df64_settle(widePower(exponent), _fp64_g), _fp64_g), scale, _fp64_g), _cse1, _fp64_g), _fp64_g);
    if (df64_ge(magnitude, df64_mul(_cse2, scale, _fp64_g))) {
      magnitude = df64_settle(scale, _fp64_g);
      exponent = (exponent + 1);
    }
  } else {
    let _gv1 = widePower(decimals);
    magnitude = df64_floor(df64_sum(df64_product(magnitude, _gv1, _fp64_g), _cse1, _fp64_g), _fp64_g);
    let integral = df64_floor(df64_div(df64_add(magnitude, _cse3, _fp64_g), df64_settle(_gv1, _fp64_g), _fp64_g), _fp64_g);
    digits = max(1, (exponent + 1));
    let _ifc2 = df64_ge(integral, widePower(digits));
    digits = select(digits, (digits + 1), _ifc2);
    let _ifc3 = ((digits > 1) && df64_lt(integral, widePower((digits - 1))));
    digits = select(digits, (digits - 1), _ifc3);
  }
  for (var i: i32 = 0; (i < 13); i = (i + 1)) {
    if (((decimals > 0) && df64_lt(df64_abs(df64_difference(magnitude, df64_product(df64_floor(df64_div(df64_add(magnitude, _cse3, _fp64_g), _cse2, _fp64_g), _fp64_g), _cse2, _fp64_g), _fp64_g)), _licm0))) {
      magnitude = df64_floor(df64_div(df64_add(magnitude, _cse3, _fp64_g), _cse2, _fp64_g), _fp64_g);
      decimals -= 1;
    }
  }
  let negative = (value.x < 0.0);
  let length_ = select(((digits + select(0, (1 + decimals), (decimals > 0))) + select(0, 1, negative)), ((5 + select(0, (1 + decimals), (decimals > 0))) + select(0, 1, negative)), scientific);
  (*_dst) = WideNumberFormat(magnitude, negative, scientific, decimals, digits, exponent, length_);
}

fn wideTickNumberLayers(p: vec2<f32>, value: vec2<f32>, spacing: f32, align: f32, fontSize: f32, halo: f32) -> vec2<f32> {
  let _cse0 = df64_abs(value);
  if ((df64_lt(_cse0, vec2<f32>((abs(spacing) * 1024.0), 0.0)) && df64_lt(_cse0, vec2<f32>(100000.0, 0.0)))) {
    return tickNumberLayers(p, df64_narrow(value), spacing, align, fontSize, halo);
  }
  var n: WideNumberFormat;
  wideNumberFormat_into(&n, value, spacing);
  let advance = (fontSize * 0.625);
  let offset = (p + vec2<f32>(((f32(n.length) * advance) * align), 0.0));
  let _cse1 = vec2<f32>(0.0);
  if (((offset.y < 0.0) || (offset.y > (fontSize * 1.5)))) {
    return _cse1;
  }
  let column = i32(floor((offset.x / advance)));
  let atlasBearing = (fontSize * 0.125);
  var coverage: vec2<f32> = _cse1;
  for (var neighbor: i32 = -1; (neighbor <= 1); neighbor = (neighbor + 1)) {
    let index = (column + neighbor);
    if (((index >= 0) && (index < n.length))) {
      let local = vec2<f32>(((offset.x - (f32(index) * advance)) + atlasBearing), offset.y);
      var _i7ret: i32;
      var _i7_i: i32 = index;
      if ((n.negative && (_i7_i == 0))) {
        _i7ret = 45;
      } else {
        _i7_i = (_i7_i - select(0, 1, n.negative));
        if (n.scientific) {
          let _gv0 = (n.decimals > 0);
          let _i7_mantissaLength = (1 + select(0, (1 + n.decimals), _gv0));
          if ((_i7_i < _i7_mantissaLength)) {
            if ((_gv0 && (_i7_i == 1))) {
              _i7ret = 46;
            } else {
              let _i7_digit = (_i7_i - select(0, 1, (_i7_i > 1)));
              _i7ret = (48 + wideDigit(n.value, (n.decimals - _i7_digit)));
            }
          } else {
            let _i7_suffix = (_i7_i - _i7_mantissaLength);
            if ((_i7_suffix == 0)) {
              _i7ret = 101;
            } else {
              if ((_i7_suffix == 1)) {
                _i7ret = select(43, 45, (n.exponent < 0));
              } else {
                _i7ret = select((48 + (abs(n.exponent) % 10)), (48 + (abs(n.exponent) / 10)), (_i7_suffix == 2));
              }
            }
          }
        } else {
          if (((n.decimals > 0) && (_i7_i == n.digits))) {
            _i7ret = 46;
          } else {
            let _i7_digit_1 = (_i7_i - select(0, 1, (_i7_i > n.digits)));
            _i7ret = (48 + wideDigit(n.value, (((n.digits + n.decimals) - _i7_digit_1) - 1)));
          }
        }
      }
      coverage = max(coverage, glyphLayers(local, _i7ret, fontSize, halo));
    }
  }
  return coverage;
}

fn wideNumberWidth(value: vec2<f32>, spacing: f32, size: f32) -> f32 {
  let _cse0 = df64_abs(value);
  if ((df64_lt(_cse0, vec2<f32>((abs(spacing) * 1024.0), 0.0)) && df64_lt(_cse0, vec2<f32>(100000.0, 0.0)))) {
    return numberWidth(df64_narrow(value), spacing, size);
  }
  return ((f32(wideNumberFormat(value, spacing).length) * size) * 0.625);
}

fn axisBase(axis: vec3<f32>, u: ptr<uniform, CoordinateUniforms>) -> vec2<f32> {
  let _fp64_g = textureLoad(_fp64, vec2<i32>(0, 0), 0).x;
  return df64_sum(df64_sum(df64_product(vec2<f32>((*u).axesOrigin.hi.x, (*u).axesOrigin.lo.x), vec2<f32>(axis.x, 0.0), _fp64_g), df64_product(vec2<f32>((*u).axesOrigin.hi.y, (*u).axesOrigin.lo.y), vec2<f32>(axis.y, 0.0), _fp64_g), _fp64_g), df64_product(vec2<f32>((*u).axesOrigin.hi.z, (*u).axesOrigin.lo.z), vec2<f32>(axis.z, 0.0), _fp64_g), _fp64_g);
}

fn CoordinateUniforms_as_PlotUniforms(value: CoordinateUniforms) -> PlotUniforms {
  return PlotUniforms(value.resolution, value.plotCenter, value.plotSpan, value.plotRotation, value.rotationBasis, value.plotPan, value.plotBlend, value.appearance, value.decorations, value.labelStyle, value.decorationOpacity, value.model, value.inverseModel, value.axesModel, value.inverseAxesModel, value.sceneOpacity, value.cameraLens, value.plotCenterZ, value.probe, value.parameterFocusSeed, value.view3d, value.parameterBounds, value.parameterMode, value.curveQuality, value.curvePattern, value.curveTiles, value.surfaceBounds, value.surfaceDomainMode, value.surfaceRange, value.surfaceHeight, value.surfaceDepth, value.surfaceRender, value.surfaceFlags);
}

fn axisOriginH(axis: vec3<f32>, u: ptr<uniform, CoordinateUniforms>) -> vec3<f32> {
  let local = vec3<f32>((df64_narrow((-vec2<f32>((*u).axesOrigin.hi.x, (*u).axesOrigin.lo.x))) * (1.0 - axis.x)), (df64_narrow((-vec2<f32>((*u).axesOrigin.hi.y, (*u).axesOrigin.lo.y))) * (1.0 - axis.y)), (df64_narrow((-vec2<f32>((*u).axesOrigin.hi.z, (*u).axesOrigin.lo.z))) * (1.0 - axis.z)));
  let camera = _flow5_fused(local, u);
  let size = max((*u).resolution, vec2<f32>(1.0));
  let w = select((*u).cameraLens.y, ((*u).cameraLens.y - camera.z), ((*u).view3d == 2u));
  return vec3<f32>((((vec2<f32>((camera.x / (size.x / size.y)), camera.y) / (*u).cameraLens.x) + ((vec2<f32>(0.5) + (*u).plotPan) * w)) * size), w);
}

fn axisH(value: f32, axis: vec3<f32>, u: ptr<uniform, CoordinateUniforms>) -> vec3<f32> {
  return (axisOriginH(axis, u) + (_flow15_fused(axis, u) * value));
}

fn projectAxis(value: f32, axis: vec3<f32>, u: ptr<uniform, CoordinateUniforms>) -> vec2<f32> {
  let at = axisH(value, axis, u);
  return (at.xy / max(at.z, 0.101));
}

fn axisVisible(value: f32, axis: vec3<f32>, u: ptr<uniform, CoordinateUniforms>) -> bool {
  return (((*u).view3d != 2u) || (axisH(value, axis, u).z >= 0.101));
}

fn wideWeight(value: vec2<f32>, levels: vec3<f32>, coarse: bool) -> f32 {
  let _fp64_g = textureLoad(_fp64, vec2<i32>(0, 0), 0).x;
  let multiple = df64_div(df64_settle(value, _fp64_g), df64_settle(wideGridSpacing(select(levels.y, levels.x, coarse)), _fp64_g), _fp64_g);
  let shared_ = df64_lt(df64_abs(df64_sub(multiple, df64_floor(df64_add(multiple, vec2<f32>(0.5, 0.0), _fp64_g), _fp64_g), _fp64_g)), vec2<f32>(0.0010000000474974513, -4.7497450417210985e-11));
  return select(select(levels.z, (1.0 - levels.z), coarse), 1.0, shared_);
}

fn axisField(pixel: vec2<f32>, axis: vec3<f32>, ray: ptr<function, ViewRay>, u: ptr<uniform, CoordinateUniforms>) -> f32 {
  let origin = axisOriginH(axis, u);
  let coefficients = cross(origin, _flow15_fused(axis, u));
  let magnitude = length(coefficients.xy);
  var distance_: f32 = length((pixel - _flow30_fused(vec3<f32>(0.0), u)));
  distance_ = select(distance_, (abs(dot(coefficients, vec3<f32>(pixel, 1.0))) / magnitude), (magnitude > 1e-12));
  var _sel1: f32;
  if (axisVisible(axisParameter(pixel, axis, u), axis, u)) {
    _sel1 = distanceCoverage(distance_, (*u).appearance.x);
  } else {
    _sel1 = 0.0;
  }
  return _sel1;
}

fn groundFieldNarrow(ray: ptr<function, ViewRay>, u: ptr<uniform, CoordinateUniforms>, xLevels: vec3<f32>, zLevels: vec3<f32>) -> f32 {
  let _licm0 = vec2<f32>(xLevels.x, zLevels.x);
  let _licm1 = vec2<f32>(xLevels.y, zLevels.y);
  let _licm2 = clamp((*u).labelStyle.x, 0.5, 2.0);
  let _licm3 = (*u).appearance.y;
  let _cse0 = abs((*ray).direction.y);
  let denominator = select((*ray).direction.y, select(1e-8, -1e-8, ((*ray).direction.y < 0.0)), (_cse0 < 1e-8));
  let depth = ((-(*ray).origin.y) / denominator);
  let ground = ((*ray).origin + ((*ray).direction * depth)).xz;
  let gradient = max(vec2<f32>(length(vec2<f32>(dpdx(ground.x), dpdy(ground.x))), length(vec2<f32>(dpdx(ground.y), dpdy(ground.y)))), vec2<f32>(1e-20));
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
  return select(0.0, (field * (*u).decorationOpacity.x), (((((*u).view3d != 2u) || (depth >= 0.101)) && (_cse0 >= 1e-8)) && (((*u).decorations & 1u) != 0u)));
}

fn groundField(uv: vec2<f32>, ray: ptr<function, ViewRay>, u: ptr<uniform, CoordinateUniforms>, xLevels: vec3<f32>, zLevels: vec3<f32>) -> f32 {
  let _fp64_g = textureLoad(_fp64, vec2<i32>(0, 0), 0).x;
  let _licm0 = vec2<f32>(xLevels.x, zLevels.x);
  let _licm1 = vec2<f32>(xLevels.y, zLevels.y);
  let _licm2 = clamp((*u).labelStyle.x, 0.5, 2.0);
  let _licm3 = (*u).appearance.y;
  let _cse0 = vec2<f32>((*u).axesOrigin.hi.x, (*u).axesOrigin.lo.x);
  let _cse1 = vec2<f32>((*u).axesOrigin.hi.y, (*u).axesOrigin.lo.y);
  let _cse2 = vec2<f32>((*u).axesOrigin.hi.z, (*u).axesOrigin.lo.z);
  if (df64_lt(df64_max(df64_max(df64_abs(_cse0), df64_abs(_cse1)), df64_abs(_cse2)), vec2<f32>((min(xLevels.x, zLevels.x) * 1024.0), 0.0))) {
    return groundFieldNarrow(ray, u, xLevels, zLevels);
  }
  let screen = ((uv - vec2<f32>(0.5)) - (*u).plotPan);
  let size = max((*u).resolution, vec2<f32>(1.0));
  let xy = (vec2<f32>((screen.x * (size.x / size.y)), screen.y) * (*u).cameraLens.x);
  let eye = select(vec3<f32>((xy * (*u).cameraLens.y), (*u).cameraLens.y), vec3<f32>(0.0, 0.0, (*u).cameraLens.y), ((*u).view3d == 2u));
  let offset = _flow40_fused(eye, u);
  let _cse3 = abs((*ray).direction.y);
  let denominator = select((*ray).direction.y, select(1e-8, -1e-8, ((*ray).direction.y < 0.0)), (_cse3 < 1e-8));
  let depth = df64_div((-df64_add(_cse1, vec2<f32>(offset.y, 0.0), _fp64_g)), vec2<f32>(denominator, 0.0), _fp64_g);
  let gx = df64_sum(df64_add(_cse0, vec2<f32>(offset.x, 0.0), _fp64_g), df64_product(vec2<f32>((*ray).direction.x, 0.0), depth, _fp64_g), _fp64_g);
  let gz = df64_sum(df64_add(_cse2, vec2<f32>(offset.z, 0.0), _fp64_g), df64_product(vec2<f32>((*ray).direction.z, 0.0), depth, _fp64_g), _fp64_g);
  let high = vec2<f32>(df64_narrow(gx), df64_narrow(gz));
  let low = vec2<f32>(df64_narrow(df64_sub(gx, vec2<f32>(high.x, 0.0), _fp64_g)), df64_narrow(df64_sub(gz, vec2<f32>(high.y, 0.0), _fp64_g)));
  let dx = (dpdx(high) + dpdx(low));
  let dy = (dpdy(high) + dpdy(low));
  let gradient = max(vec2<f32>(length(vec2<f32>(dx.x, dy.x)), length(vec2<f32>(dx.y, dy.y))), vec2<f32>(1e-20));
  var field: f32 = 0.0;
  let _cse4 = vec2<f32>(0.5, 0.0);
  let _cse5 = (1.0 / max(font.pixelRatio, 0.0001));
  let _licm4 = vec2<f32>((12.0 / _licm2));
  let _licm5 = vec2<f32>((28.0 / _licm2));
  for (var level: i32 = 0; (level < 2); level = (level + 1)) {
    let spacing = select(_licm1, _licm0, (level == 0));
    let sx = wideGridSpacing(spacing.x);
    let sz = wideGridSpacing(spacing.y);
    let _gv0 = df64_add(df64_div(gx, df64_settle(sx, _fp64_g), _fp64_g), _cse4, _fp64_g);
    let _gv1 = df64_add(df64_div(gz, df64_settle(sz, _fp64_g), _fp64_g), _cse4, _fp64_g);
    let phase = (vec2<f32>(df64_narrow(df64_fract(_gv0, _fp64_g)), df64_narrow(df64_fract(_gv1, _fp64_g))) - 0.5);
    let distance_ = (((abs(phase) * spacing) / gradient) * _cse5);
    let separation = ((spacing / gradient) * _cse5);
    let fade = _smoothstep_vec2(_licm4, _licm5, separation);
    let nx = df64_mul(df64_floor(_gv0, _fp64_g), sx, _fp64_g);
    let nz = df64_mul(df64_floor(_gv1, _fp64_g), sz, _fp64_g);
    let _lc0 = (level != 0);
    let weights = vec2<f32>(wideWeight(nx, xLevels, _lc0), wideWeight(nz, zLevels, _lc0));
    field = max(field, max(((distanceCoverage(distance_.x, _licm3) * fade.x) * weights.x), ((distanceCoverage(distance_.y, _licm3) * fade.y) * weights.y)));
  }
  return select(0.0, (field * (*u).decorationOpacity.x), (((((*u).view3d != 2u) || df64_ge(depth, vec2<f32>(0.10100000351667404, -3.516674063064329e-9))) && (_cse3 >= 1e-8)) && (((*u).decorations & 1u) != 0u)));
}

fn axisParameter(pixel: vec2<f32>, axis: vec3<f32>, u: ptr<uniform, CoordinateUniforms>) -> f32 {
  let origin = axisOriginH(axis, u);
  let direction = _flow15_fused(axis, u);
  let line = cross(origin, direction);
  let foot = (pixel - ((line.xy * dot(line, vec3<f32>(pixel, 1.0))) / max(dot(line.xy, line.xy), 1e-20)));
  let slope = (direction.xy - (foot * direction.z));
  return (dot(((foot * origin.z) - origin.xy), slope) / max(dot(slope, slope), 1e-20));
}

fn spatialLevels(axis: vec3<f32>, u: ptr<uniform, CoordinateUniforms>) -> vec3<f32> {
  let _fp64_g = textureLoad(_fp64, vec2<i32>(0, 0), 0).x;
  let center = axisParameter((max((*u).resolution, vec2<f32>(1.0)) * 0.5), axis, u);
  let span = max((*u).plotSpan.x, (*u).plotSpan.y);
  let at = axisH(center, axis, u);
  let direction = _flow15_fused(axis, u);
  let tangent = (((direction.xy * at.z) - (at.xy * direction.z)) / max((at.z * at.z), 1e-20));
  let pixels = max((length(tangent) * span), 1.0);
  let horizontal = (abs(tangent.x) >= (abs(tangent.y) * 0.7));
  let absolute = df64_add(axisBase(axis, u), vec2<f32>(center, 0.0), _fp64_g);
  let rough = (((span * (*u).appearance.w) * 4.0) / pixels);
  let _lc0 = vec2<f32>((span * 0.5), 0.0);
  let width = max(wideNumberWidth(df64_sub(absolute, _lc0, _fp64_g), rough, (*u).appearance.w), wideNumberWidth(df64_add(absolute, _lc0, _fp64_g), rough, (*u).appearance.w));
  let gap = select(((*u).appearance.w * 2.6), max(((*u).appearance.w * 3.5), (width + ((*u).appearance.w * 1.3))), horizontal);
  let _i3a0 = ((span * gap) / max((pixels * (*u).labelStyle.x), 1.0));
  let _i3_safe = max(_i3a0, 1e-25);
  let _i3_unit = pow(10.0, floor((log2(_i3_safe) / 3.321928094887362)));
  let _gv0 = (_i3_safe < (_i3_unit * 2.0));
  let _i3_fine = select(select((_i3_unit * 5.0), (_i3_unit * 2.0), (_i3_safe < (_i3_unit * 5.0))), _i3_unit, _gv0);
  let _i3_coarse = select(select((_i3_unit * 10.0), (_i3_unit * 5.0), (_i3_safe < (_i3_unit * 5.0))), (_i3_unit * 2.0), _gv0);
  let _i3_phase = (log2((_i3_safe / _i3_fine)) / log2((_i3_coarse / _i3_fine)));
  let _i3ret = vec3<f32>(_i3_fine, _i3_coarse, (1.0 - smoothstep(0.0, 1.0, _i3_phase)));
  return _i3ret;
}

fn cachedSpatialTicks(pixel: vec2<f32>, axis: vec3<f32>, index: i32, u: ptr<uniform, CoordinateUniforms>) -> vec4<f32> {
  let _fp64_g = textureLoad(_fp64, vec2<i32>(0, 0), 0).x;
  let _licm0 = (index * 12);
  let _licm1 = (((*u).decorations & 2u) != 0u);
  let _cse2 = (1.0 / max(font.pixelRatio, 0.0001));
  let _licm3 = (3.0 + _cse2);
  let _licm4 = ((*u).appearance.x > 0.0);
  let _licm5 = vec2<f32>(((((*u).appearance.x * 0.5) + 4.0) + _cse2));
  let _licm6 = (*u).appearance.x;
  let _licm7 = vec2<f32>(0.0);
  let _licm8 = axisBase(axis, u);
  let _licm9 = (*u).labelStyle.y;
  let _licm10 = (*u).labelStyle.z;
  let _licm11 = pixel.x;
  let _licm12 = pixel.y;
  let _licm13 = vec2<f32>(100000.0, 0.0);
  let _licm14 = vec2<f32>(3.0);
  let _licm15 = (*u).decorationOpacity.y;
  let size = max((*u).resolution, vec2<f32>(1.0));
  let fontSize = (*u).appearance.w;
  let axisLine = cross(axisOriginH(axis, u), _flow15_fused(axis, u));
  let magnitude = length(axisLine.xy);
  if (((magnitude <= 1e-12) || ((abs(dot(axisLine, vec3<f32>(pixel, 1.0))) / magnitude) > (((fontSize * 6.0) + 12.0) + _cse2)))) {
    return vec4<f32>(0.0);
  }
  let normal = (axisLine.xy / magnitude);
  let _gv0 = (-normal.x);
  let tangent = vec2<f32>(normal.y, _gv0);
  let low = (min(0.0, (normal.y * size.x)) + min(0.0, (_gv0 * size.y)));
  let coordinate = ((dot(pixel, tangent) - low) / max(dot(abs(tangent), size), 1e-20));
  let column = clamp(i32(floor((coordinate * f32((*u).curveTiles.w)))), 0, (i32((*u).curveTiles.w) - 1));
  let _cse0 = vec3<f32>(0.0);
  var labels: vec3<f32> = _cse0;
  var ticks: f32 = 0.0;
  let _cse1 = (_cse2 * 0.5);
  for (var candidate: i32 = 0; (candidate < 6); candidate = (candidate + 1)) {
    let row = (_licm0 + (candidate * 2));
    let location = bitcast<vec4<f32>>(textureLoad(spatialLabels, vec2<i32>(column, row), 0u));
    let at = location.xy;
    let outward = location.zw;
    let anchor = _flow167_shared(at, outward, fontSize);
    let delta = (pixel - anchor);
    let nearLabel = (((_licm1 && (abs(delta.x) <= (fontSize * 9.0))) && (delta.y >= ((((-fontSize) * 1.5) - 3.0) - _cse2))) && (delta.y <= _licm3));
    let nearTick = (_licm4 && all((abs((pixel - at)) <= _licm5)));
    if (((nearLabel == false) && (nearTick == false))) {
      continue;
    }
    let style = bitcast<vec4<f32>>(textureLoad(spatialLabels, vec2<i32>(column, (row + 1)), 0u));
    if ((nearTick && (style.z > 0.0))) {
      var _i0ret: f32;
      if (((_licm6 <= 0.0) || false)) {
        _i0ret = 0.0;
      } else {
        let _i0_delta = (pixel - at);
        let _i0_normal = vec2<f32>((-_gv0), normal.y);
        let _i0_q = (abs(vec2<f32>(dot(_i0_delta, tangent), dot(_i0_delta, _i0_normal))) - vec2<f32>((_licm6 * 0.5), 3.0));
        let _i0_distance = (length(max(_i0_q, _licm7)) + min(max(_i0_q.x, _i0_q.y), 0.0));
        _i0ret = (1.0 - _smoothstep_f32((-_cse1), _cse1, _i0_distance));
      }
      ticks = max(ticks, (_i0ret * style.z));
    }
    if ((nearLabel && (style.w > 0.0))) {
      let _i9a2 = df64_add(_licm8, vec2<f32>(style.x, 0.0), _fp64_g);
      let _i9a3 = style.y;
      var _i9ret: vec3<f32>;
      let _i9_delta = vec2<f32>((_licm11 - anchor.x), (anchor.y - _licm12));
      if (((((anchor.y - _licm12) < 0.0) || ((anchor.y - _licm12) > (fontSize * 1.5))) || (abs((_licm11 - anchor.x)) > (fontSize * 16.0)))) {
        _i9ret = _cse0;
      } else {
        var _i9_ret: f32;
        if ((df64_lt(df64_abs(_i9a2), vec2<f32>((abs(_i9a3) * 1024.0), 0.0)) && df64_lt(df64_abs(_i9a2), _licm13))) {
          _i9_ret = numberPlate(_i9_delta, df64_narrow(_i9a2), _i9a3, 0.5, fontSize);
        } else {
          let _i9_width = wideNumberWidth(_i9a2, _i9a3, fontSize);
          let _i9_center = vec2<f32>((_i9_width * 0.0), (fontSize * 0.76));
          let _i9_half = vec2<f32>(((_i9_width * 0.5) + 3.5), ((fontSize * 0.55) + 2.0));
          let _i9_q = ((abs((_i9_delta - _i9_center)) - _i9_half) + _licm14);
          let _i9_distance = _flow163_shared(_i9_q, _i9_q.x, _i9_q.y);
          _i9_ret = (1.0 - _smoothstep_f32((-_cse1), _cse1, _i9_distance));
        }
        _i9ret = vec3<f32>(wideTickNumberLayers(_i9_delta, _i9a2, _i9a3, 0.5, fontSize, _licm9), (_i9_ret * _licm10));
      }
      labels = max(labels, ((_i9ret * style.w) * _licm15));
    }
  }
  return vec4<f32>(ticks, labels);
}

fn CoordinateUniforms_as_PlotViewport(value: CoordinateUniforms) -> PlotViewport {
  return PlotViewport(value.resolution, value.plotCenter, value.plotSpan, value.plotRotation, value.rotationBasis, value.plotPan, value.plotBlend, value.appearance, value.decorations, value.labelStyle, value.decorationOpacity);
}

fn cachedSpatialBackground(uv: vec2<f32>, u: ptr<uniform, CoordinateUniforms>) -> SpatialDecor {
  let _licm0 = (*u).decorationOpacity.z;
  let size = max((*u).resolution, vec2<f32>(1.0));
  let pixel = (uv * size);
  var ray: ViewRay;
  _flow60_fused_into(&ray, uv, u);
  let xLevels = bitcast<vec4<f32>>(textureLoad(spatialLabels, vec2<i32>(0, 37), 0u)).xyz;
  let zLevels = bitcast<vec4<f32>>(textureLoad(spatialLabels, vec2<i32>(2, 37), 0u)).xyz;
  let grid = groundField(uv, &ray, u, xLevels, zLevels);
  let _cse0 = vec3<f32>(1.0, 0.0, 0.0);
  let xTicks = cachedSpatialTicks(pixel, _cse0, 0, u);
  let _cse1 = vec3<f32>(0.0, 1.0, 0.0);
  let yTicks = cachedSpatialTicks(pixel, _cse1, 1, u);
  let _cse2 = vec3<f32>(0.0, 0.0, 1.0);
  let zTicks = cachedSpatialTicks(pixel, _cse2, 2, u);
  var labels: vec3<f32> = max(max(xTicks.yzw, yTicks.yzw), zTicks.yzw);
  var color: vec3<f32> = _flow169_shared(grid);
  color = mix(color, vec3<f32>(0.67, 0.28, 0.25), axisField(pixel, _cse0, &ray, u));
  color = mix(color, vec3<f32>(0.23, 0.47, 0.3), axisField(pixel, _cse1, &ray, u));
  color = mix(color, vec3<f32>(0.4, 0.35, 0.62), axisField(pixel, _cse2, &ray, u));
  color = mix(color, vec3<f32>(0.25, 0.29, 0.35), max(max(xTicks.x, yTicks.x), zTicks.x));
  if ((((*u).decorations & 4u) != 0u)) {
    for (var index: i32 = 0; (index < 3); index = (index + 1)) {
      let name = bitcast<vec4<f32>>(textureLoad(spatialLabels, vec2<i32>(index, 36), 0u));
      if ((name.w > 0.0)) {
        labels = max(labels, (_flow71_fused(pixel, name.xy, i32(name.z), u) * _licm0));
      }
    }
  }
  return SpatialDecor(mix(vec3<f32>(0.965, 0.973, 0.985), color, (*u).sceneOpacity.x), (labels * (*u).sceneOpacity.x));
}

@vertex
fn fullscreen(@builtin(vertex_index) i: u32) -> VertexOutput {
  let x = select(-1.0, 3.0, (i == 1u));
  let y = select(-1.0, 3.0, (i == 2u));
  return VertexOutput(vec4<f32>(x, y, 0.0, 1.0), vec2<f32>(((x * 0.5) + 0.5), ((y * 0.5) + 0.5)));
}

@fragment
fn buildSpatialLabels(@builtin(position) position: vec4<f32>) -> @location(0) vec4<u32> {
  let _fp64_g = textureLoad(_fp64, vec2<i32>(0, 0), 0).x;
  var _i10ret: vec4<f32>;
  let _i10_row = i32(position.y);
  let _i10_column = i32(position.x);
  let _i10_size = max(u.resolution, vec2<f32>(1.0));
  let _cse0 = vec4<f32>(0.0);
  let _cse1 = vec3<f32>(1.0, 0.0, 0.0);
  let _cse2 = vec3<f32>(0.0, 1.0, 0.0);
  let _cse3 = vec3<f32>(0.0, 0.0, 1.0);
  if ((_i10_row >= 36)) {
    if ((_i10_column >= 3)) {
      _i10ret = _cse0;
    } else {
      let _i10_axis = select(select(_cse3, _cse2, (_i10_column == 1)), _cse1, (_i10_column == 0));
      if ((_i10_row == 37)) {
        _i10ret = vec4<f32>(spatialLevels(_i10_axis, &u), 1.0);
      } else {
        let _i10_edge = select(vec2<f32>((_i10_size.x - 30.0), (_i10_size.y * 0.5)), vec2<f32>((_i10_size.x * 0.5), (_i10_size.y - 30.0)), (_i10_column == 1));
        let _i10_t = axisParameter(_i10_edge, _i10_axis, &u);
        let _cse4 = vec2<f32>(18.0);
        let _i10_at = clamp((projectAxis(_i10_t, _i10_axis, &u) + vec2<f32>(10.0, 18.0)), _cse4, (_i10_size - _cse4));
        _i10ret = vec4<f32>(_i10_at, f32((120 + _i10_column)), select(0.0, 1.0, axisVisible(_i10_t, _i10_axis, &u)));
      }
    }
  } else {
    let _i10_axisIndex = (_i10_row / 12);
    let _i10_candidate = ((_i10_row / 2) % 6);
    let _i10_axis_1 = select(select(_cse3, _cse2, (_i10_axisIndex == 1)), _cse1, (_i10_axisIndex == 0));
    let _i10_originH = axisOriginH(_i10_axis_1, &u);
    let _i10_axisLine = cross(_i10_originH, _flow15_fused(_i10_axis_1, &u));
    let _i10_magnitude = length(_i10_axisLine.xy);
    if ((_i10_magnitude <= 1e-12)) {
      _i10ret = _cse0;
    } else {
      let _i10_normal = (_i10_axisLine.xy / _i10_magnitude);
      let _gv0 = (-_i10_normal.x);
      let _i10_tangent = vec2<f32>(_i10_normal.y, _gv0);
      let _i10_extent = dot(abs(_i10_tangent), _i10_size);
      let _i10_low = (min(0.0, (_i10_normal.y * _i10_size.x)) + min(0.0, (_gv0 * _i10_size.y)));
      let _i10_along = (_i10_low + ((position.x / f32(u.curveTiles.w)) * _i10_extent));
      let _i10_foot = ((_i10_tangent * _i10_along) - (_i10_normal * (_i10_axisLine.z / _i10_magnitude)));
      let _i10_levels = spatialLevels(_i10_axis_1, &u);
      let _gv1 = (_i10_candidate < 3);
      let _i10_stride = select(_i10_levels.y, _i10_levels.x, _gv1);
      let _gv2 = axisBase(_i10_axis_1, &u);
      let _i10_absolute = df64_add(_gv2, vec2<f32>(axisParameter(_i10_foot, _i10_axis_1, &u), 0.0), _fp64_g);
      let _lc0 = wideGridSpacing(_i10_stride);
      let _i10_number = df64_mul(df64_add(df64_floor(df64_add(df64_div(_i10_absolute, df64_settle(_lc0, _fp64_g), _fp64_g), vec2<f32>(0.5, 0.0), _fp64_g), _fp64_g), vec2<f32>(f32(((_i10_candidate % 3) - 1)), 0.0), _fp64_g), _lc0, _fp64_g);
      let _i10_t_1 = df64_narrow(df64_sub(_i10_number, df64_settle(_gv2, _fp64_g), _fp64_g));
      if ((axisVisible(_i10_t_1, _i10_axis_1, &u) == false)) {
        _i10ret = _cse0;
      } else {
        let _i10_at_1 = projectAxis(_i10_t_1, _i10_axis_1, &u);
        let _i10_fontSize = u.appearance.w;
        let _i10_sign = select(select(1.0, -1.0, (_i10_normal.y > 0.0)), select(1.0, -1.0, (_i10_normal.x > 0.0)), (_i10_axis_1.y > 0.0));
        let _i10_outward = (_i10_normal * _i10_sign);
        if (((_i10_row % 2) == 0)) {
          _i10ret = vec4<f32>(_i10_at_1, _i10_outward);
        } else {
          let _i10_anchor = _flow167_shared(_i10_at_1, _i10_outward, _i10_fontSize);
          let _i10_width = wideNumberWidth(_i10_number, _i10_levels.x, _i10_fontSize);
          let _i10_before = projectAxis((_i10_t_1 - _i10_stride), _i10_axis_1, &u);
          let _i10_after = projectAxis((_i10_t_1 + _i10_stride), _i10_axis_1, &u);
          let _i10_separation = min(abs((_i10_at_1 - _i10_before)), abs((_i10_after - _i10_at_1)));
          let _gv3 = (_i10_width + _i10_fontSize);
          let _gv4 = ((_i10_fontSize * 1.8) + 6.0);
          let _i10_fit = smoothstep(0.85, 1.15, max((_i10_separation.x / _gv3), (_i10_separation.y / _gv4)));
          var _sel3: f32;
          if (_gv1) {
            _sel3 = _spec2_wideWeight(_i10_number, _i10_levels);
          } else {
            _sel3 = _spec3_wideWeight(_i10_number, _i10_levels);
          }
          let _i10_visibility = (_sel3 * _i10_fit);
          let _lc1 = (_i10_width * 0.5);
          let _i10_room = min(min(((_i10_anchor.x - _lc1) - 3.0), (((_i10_size.x - _i10_anchor.x) - _lc1) - 3.0)), min((_i10_anchor.y - (_i10_fontSize * 1.5)), (_i10_size.y - _i10_anchor.y)));
          let _i10_zero = df64_le(df64_abs(_i10_number), vec2<f32>((_i10_levels.x * 0.001), 0.0));
          let _cse5 = _flow30_fused(vec3<f32>(0.0), &u);
          let _sel4 = select(_smoothstep_f32((_i10_fontSize * 2.0), (_i10_fontSize * 4.0), length((_i10_at_1 - _cse5))), select(0.0, 1.0, (_i10_axis_1.x > 0.0)), _i10_zero);
          var _i10_priority: f32 = 1.0;
          if ((_i10_axisIndex == 2)) {
            let _i10_xDirection = _flow15_fused(_cse1, &u);
            let _i10_zDirection = _flow15_fused(_cse3, &u);
            let _cse6 = vec2<f32>(1e-12);
            let _i10_xTangent = normalize(((_i10_xDirection.xy - (_cse5 * _i10_xDirection.z)) + _cse6));
            let _i10_zTangent = normalize(((_i10_zDirection.xy - (_cse5 * _i10_zDirection.z)) + _cse6));
            _i10_priority = smoothstep(0.08, 0.25, abs(((_i10_xTangent.x * _i10_zTangent.y) - (_i10_xTangent.y * _i10_zTangent.x))));
          }
          _i10ret = vec4<f32>(_i10_t_1, _i10_levels.x, _i10_visibility, (((_i10_visibility * smoothstep(0.0, 6.0, _i10_room)) * _sel4) * _i10_priority));
        }
      }
    }
  }
  return bitcast<vec4<u32>>(_i10ret);
}

@fragment
fn drawBackdrop(@location(0) uv: vec2<f32>) -> @location(0) vec4<f32> {
  return vec4<f32>(cachedSpatialBackground(uv, &u).color, 1.0);
}

fn labelColorWide(color: vec3<f32>, layers: vec3<f32>) -> vec3<f32> {
  let plated = mix(color, vec3<f32>(0.995), (layers.z * 0.94));
  return _flow173_shared(plated, layers.y, layers.x);
}

@fragment
fn drawLabels(@location(0) uv: vec2<f32>) -> @location(0) vec4<f32> {
  return _spec4_labels(uv);
}

@fragment
fn drawSurfaceLabels(@location(0) uv: vec2<f32>) -> @location(0) vec4<f32> {
  return _spec5_labels(uv);
}

fn _spec2_wideWeight(value: vec2<f32>, levels: vec3<f32>) -> f32 {
  let _fp64_g = textureLoad(_fp64, vec2<i32>(0, 0), 0).x;
  let multiple = df64_div(df64_settle(value, _fp64_g), df64_settle(wideGridSpacing(levels.y), _fp64_g), _fp64_g);
  let shared_ = df64_lt(df64_abs(df64_sub(multiple, df64_floor(df64_add(multiple, vec2<f32>(0.5, 0.0), _fp64_g), _fp64_g), _fp64_g)), vec2<f32>(0.0010000000474974513, -4.7497450417210985e-11));
  return select(levels.z, 1.0, shared_);
}

fn _spec3_wideWeight(value: vec2<f32>, levels: vec3<f32>) -> f32 {
  let _fp64_g = textureLoad(_fp64, vec2<i32>(0, 0), 0).x;
  let multiple = df64_div(df64_settle(value, _fp64_g), df64_settle(wideGridSpacing(levels.x), _fp64_g), _fp64_g);
  let shared_ = df64_lt(df64_abs(df64_sub(multiple, df64_floor(df64_add(multiple, vec2<f32>(0.5, 0.0), _fp64_g), _fp64_g), _fp64_g)), vec2<f32>(0.0010000000474974513, -4.7497450417210985e-11));
  return select((1.0 - levels.z), 1.0, shared_);
}

fn _spec4_labels(uv: vec2<f32>) -> vec4<f32> {
  var decor: _spec7_result;
  _spec6_cachedSpatialBackground_into(&decor, uv, &u);
  let _cse0 = vec3<f32>(0.0);
  let black = labelColorWide(_cse0, decor.labels);
  let white = labelColorWide(vec3<f32>(1.0), decor.labels);
  let alpha = clamp((1.0 - (white.x - black.x)), 0.0, 1.0);
  return vec4<f32>(select(_cse0, (black / alpha), (alpha > 0.0)), alpha);
}

fn _spec5_labels(uv: vec2<f32>) -> vec4<f32> {
  var decor: _spec7_result;
  _spec6_cachedSpatialBackground_into(&decor, uv, &u);
  let _cse0 = vec3<f32>(0.0);
  var black: vec3<f32> = labelColorWide(_cse0, decor.labels);
  var white: vec3<f32> = labelColorWide(vec3<f32>(1.0), decor.labels);
  black = mix(black, _flow147_fused(black, uv, &u), u.sceneOpacity.y);
  white = mix(white, _flow147_fused(white, uv, &u), u.sceneOpacity.y);
  let alpha = clamp((1.0 - (white.x - black.x)), 0.0, 1.0);
  return vec4<f32>(select(_cse0, (black / alpha), (alpha > 0.0)), alpha);
}

fn _spec6_cachedSpatialBackground_into(_dst: ptr<function, _spec7_result>, uv: vec2<f32>, u: ptr<uniform, CoordinateUniforms>) {
  let _licm0 = (*u).decorationOpacity.z;
  let size = max((*u).resolution, vec2<f32>(1.0));
  let pixel = (uv * size);
  var ray: ViewRay;
  _flow60_fused_into(&ray, uv, u);
  let xLevels = bitcast<vec4<f32>>(textureLoad(spatialLabels, vec2<i32>(0, 37), 0u)).xyz;
  let zLevels = bitcast<vec4<f32>>(textureLoad(spatialLabels, vec2<i32>(2, 37), 0u)).xyz;
  let grid = groundField(uv, &ray, u, xLevels, zLevels);
  let _cse0 = vec3<f32>(1.0, 0.0, 0.0);
  let xTicks = cachedSpatialTicks(pixel, _cse0, 0, u);
  let _cse1 = vec3<f32>(0.0, 1.0, 0.0);
  let yTicks = cachedSpatialTicks(pixel, _cse1, 1, u);
  let _cse2 = vec3<f32>(0.0, 0.0, 1.0);
  let zTicks = cachedSpatialTicks(pixel, _cse2, 2, u);
  var labels: vec3<f32> = max(max(xTicks.yzw, yTicks.yzw), zTicks.yzw);
  var color: vec3<f32> = _flow169_shared(grid);
  color = mix(color, vec3<f32>(0.67, 0.28, 0.25), axisField(pixel, _cse0, &ray, u));
  color = mix(color, vec3<f32>(0.23, 0.47, 0.3), axisField(pixel, _cse1, &ray, u));
  color = mix(color, vec3<f32>(0.4, 0.35, 0.62), axisField(pixel, _cse2, &ray, u));
  color = mix(color, vec3<f32>(0.25, 0.29, 0.35), max(max(xTicks.x, yTicks.x), zTicks.x));
  if ((((*u).decorations & 4u) != 0u)) {
    for (var index: i32 = 0; (index < 3); index = (index + 1)) {
      let name = bitcast<vec4<f32>>(textureLoad(spatialLabels, vec2<i32>(index, 36), 0u));
      if ((name.w > 0.0)) {
        labels = max(labels, (_flow71_fused(pixel, name.xy, i32(name.z), u) * _licm0));
      }
    }
  }
  let _spec10_field = (labels * (*u).sceneOpacity.x);
  (*_dst) = _spec7_result(_spec10_field);
}

fn _flow5_fused(_flow0_input: vec3<f32>, _flow1_input: ptr<uniform, CoordinateUniforms>) -> vec3<f32> {
  var _flow4_arg: PlotUniforms = PlotUniforms((*_flow1_input).resolution, (*_flow1_input).plotCenter, (*_flow1_input).plotSpan, (*_flow1_input).plotRotation, (*_flow1_input).rotationBasis, (*_flow1_input).plotPan, (*_flow1_input).plotBlend, (*_flow1_input).appearance, (*_flow1_input).decorations, (*_flow1_input).labelStyle, (*_flow1_input).decorationOpacity, (*_flow1_input).model, (*_flow1_input).inverseModel, (*_flow1_input).axesModel, (*_flow1_input).inverseAxesModel, (*_flow1_input).sceneOpacity, (*_flow1_input).cameraLens, (*_flow1_input).plotCenterZ, (*_flow1_input).probe, (*_flow1_input).parameterFocusSeed, (*_flow1_input).view3d, (*_flow1_input).parameterBounds, (*_flow1_input).parameterMode, (*_flow1_input).curveQuality, (*_flow1_input).curvePattern, (*_flow1_input).curveTiles, (*_flow1_input).surfaceBounds, (*_flow1_input).surfaceDomainMode, (*_flow1_input).surfaceRange, (*_flow1_input).surfaceHeight, (*_flow1_input).surfaceDepth, (*_flow1_input).surfaceRender, (*_flow1_input).surfaceFlags);
  return basisVector(((*_flow1_input).model * vec4<f32>(_flow0_input, 0.0)).xyz, &_flow4_arg);
}

fn _flow15_fused(_flow6_input: vec3<f32>, _flow7_input: ptr<uniform, CoordinateUniforms>) -> vec3<f32> {
  var _flow14_arg: PlotUniforms = PlotUniforms((*_flow7_input).resolution, (*_flow7_input).plotCenter, (*_flow7_input).plotSpan, (*_flow7_input).plotRotation, (*_flow7_input).rotationBasis, (*_flow7_input).plotPan, (*_flow7_input).plotBlend, (*_flow7_input).appearance, (*_flow7_input).decorations, (*_flow7_input).labelStyle, (*_flow7_input).decorationOpacity, (*_flow7_input).model, (*_flow7_input).inverseModel, (*_flow7_input).axesModel, (*_flow7_input).inverseAxesModel, (*_flow7_input).sceneOpacity, (*_flow7_input).cameraLens, (*_flow7_input).plotCenterZ, (*_flow7_input).probe, (*_flow7_input).parameterFocusSeed, (*_flow7_input).view3d, (*_flow7_input).parameterBounds, (*_flow7_input).parameterMode, (*_flow7_input).curveQuality, (*_flow7_input).curvePattern, (*_flow7_input).curveTiles, (*_flow7_input).surfaceBounds, (*_flow7_input).surfaceDomainMode, (*_flow7_input).surfaceRange, (*_flow7_input).surfaceHeight, (*_flow7_input).surfaceDepth, (*_flow7_input).surfaceRender, (*_flow7_input).surfaceFlags);
  let _flow9_local = max((*_flow7_input).resolution, vec2<f32>(1.0));
  let _sel5 = cameraVector(_flow6_input, &_flow14_arg);
  let _flow11_local = select(0.0, (-_sel5.z), ((*_flow7_input).view3d == 2u));
  let _flow12_local = (1.0 / (*_flow7_input).cameraLens.x);
  return vec3<f32>((((vec2<f32>((_sel5.x / (_flow9_local.x / _flow9_local.y)), _sel5.y) * _flow12_local) + ((vec2<f32>(0.5) + (*_flow7_input).plotPan) * _flow11_local)) * _flow9_local), _flow11_local);
}

fn _flow30_fused(_flow19_input: vec3<f32>, _flow20_input: ptr<uniform, CoordinateUniforms>) -> vec2<f32> {
  var _flow29_arg: PlotUniforms = PlotUniforms((*_flow20_input).resolution, (*_flow20_input).plotCenter, (*_flow20_input).plotSpan, (*_flow20_input).plotRotation, (*_flow20_input).rotationBasis, (*_flow20_input).plotPan, (*_flow20_input).plotBlend, (*_flow20_input).appearance, (*_flow20_input).decorations, (*_flow20_input).labelStyle, (*_flow20_input).decorationOpacity, (*_flow20_input).model, (*_flow20_input).inverseModel, (*_flow20_input).axesModel, (*_flow20_input).inverseAxesModel, (*_flow20_input).sceneOpacity, (*_flow20_input).cameraLens, (*_flow20_input).plotCenterZ, (*_flow20_input).probe, (*_flow20_input).parameterFocusSeed, (*_flow20_input).view3d, (*_flow20_input).parameterBounds, (*_flow20_input).parameterMode, (*_flow20_input).curveQuality, (*_flow20_input).curvePattern, (*_flow20_input).curveTiles, (*_flow20_input).surfaceBounds, (*_flow20_input).surfaceDomainMode, (*_flow20_input).surfaceRange, (*_flow20_input).surfaceHeight, (*_flow20_input).surfaceDepth, (*_flow20_input).surfaceRender, (*_flow20_input).surfaceFlags);
  let _flow22_local = max((*_flow20_input).resolution, vec2<f32>(1.0));
  let _sel6 = cameraPoint(_flow19_input, &_flow29_arg);
  let _flow24_local = select((*_flow20_input).cameraLens.y, ((*_flow20_input).cameraLens.y - _sel6.z), ((*_flow20_input).view3d == 2u));
  let _flow25_local = (1.0 / (*_flow20_input).cameraLens.x);
  let _flow26_local = vec3<f32>((((vec2<f32>((_sel6.x / (_flow22_local.x / _flow22_local.y)), _sel6.y) * _flow25_local) + ((vec2<f32>(0.5) + (*_flow20_input).plotPan) * _flow24_local)) * _flow22_local), _flow24_local);
  return (_flow26_local.xy / max(_flow26_local.z, 0.101));
}

fn _flow40_fused(_flow31_input: vec3<f32>, _flow32_input: ptr<uniform, CoordinateUniforms>) -> vec3<f32> {
  let _flow34_local = (*_flow32_input).rotationBasis;
  let _flow35_local = ((_flow31_input.y * _flow34_local.w) + (_flow31_input.z * _flow34_local.z));
  let _flow36_local = (((-_flow31_input.y) * _flow34_local.z) + (_flow31_input.z * _flow34_local.w));
  let _flow37_local = vec3<f32>(((_flow31_input.x * _flow34_local.y) - (_flow36_local * _flow34_local.x)), _flow35_local, ((_flow31_input.x * _flow34_local.x) + (_flow36_local * _flow34_local.y)));
  return ((*_flow32_input).inverseModel * vec4<f32>((_flow37_local * vec3<f32>((*_flow32_input).plotSpan, max((*_flow32_input).plotSpan.x, (*_flow32_input).plotSpan.y))), 0.0)).xyz;
}

fn _flow60_fused_into(_dst: ptr<function, ViewRay>, _flow50_input: vec2<f32>, _flow51_input: ptr<uniform, CoordinateUniforms>) {
  var _flow59_arg: PlotUniforms = PlotUniforms((*_flow51_input).resolution, (*_flow51_input).plotCenter, (*_flow51_input).plotSpan, (*_flow51_input).plotRotation, (*_flow51_input).rotationBasis, (*_flow51_input).plotPan, (*_flow51_input).plotBlend, (*_flow51_input).appearance, (*_flow51_input).decorations, (*_flow51_input).labelStyle, (*_flow51_input).decorationOpacity, (*_flow51_input).model, (*_flow51_input).inverseModel, (*_flow51_input).axesModel, (*_flow51_input).inverseAxesModel, (*_flow51_input).sceneOpacity, (*_flow51_input).cameraLens, (*_flow51_input).plotCenterZ, (*_flow51_input).probe, (*_flow51_input).parameterFocusSeed, (*_flow51_input).view3d, (*_flow51_input).parameterBounds, (*_flow51_input).parameterMode, (*_flow51_input).curveQuality, (*_flow51_input).curvePattern, (*_flow51_input).curveTiles, (*_flow51_input).surfaceBounds, (*_flow51_input).surfaceDomainMode, (*_flow51_input).surfaceRange, (*_flow51_input).surfaceHeight, (*_flow51_input).surfaceDepth, (*_flow51_input).surfaceRender, (*_flow51_input).surfaceFlags);
  let _flow53_local = ((_flow50_input - vec2<f32>(0.5)) - (*_flow51_input).plotPan);
  let _flow54_local = max((*_flow51_input).resolution, vec2<f32>(1.0));
  let _flow55_local = (vec2<f32>((_flow53_local.x * (_flow54_local.x / _flow54_local.y)), _flow53_local.y) * (*_flow51_input).cameraLens.x);
  let _gv0 = ((*_flow51_input).view3d == 2u);
  let _flow56_local = select(vec3<f32>((_flow55_local * (*_flow51_input).cameraLens.y), (*_flow51_input).cameraLens.y), vec3<f32>(0.0, 0.0, (*_flow51_input).cameraLens.y), _gv0);
  let _flow57_local = select(vec3<f32>(0.0, 0.0, -1.0), vec3<f32>(_flow55_local, -1.0), _gv0);
  (*_dst) = ViewRay((inverseCamera(_flow56_local, &_flow59_arg) + ((*_flow51_input).inverseModel * vec4<f32>((*_flow51_input).plotCenter, (*_flow51_input).plotCenterZ, 1.0)).xyz), inverseCamera(_flow57_local, &_flow59_arg));
}

fn _flow71_fused(_flow61_input: vec2<f32>, _flow62_input: vec2<f32>, _flow63_input: i32, _flow64_input: ptr<uniform, CoordinateUniforms>) -> vec3<f32> {
  let _flow79_part = (*_flow64_input).appearance;
  let _flow81_part = (*_flow64_input).labelStyle;
  if (any((abs((_flow61_input - _flow62_input)) > vec2<f32>((((_flow79_part.w * 1.5) + 4.0) + (1.0 / max(font.pixelRatio, 0.0001))))))) {
    return vec3<f32>(0.0);
  }
  let _flow66_local = vec2<f32>((_flow61_input.x - _flow62_input.x), ((_flow62_input.y - _flow61_input.y) + (_flow79_part.w * 0.75)));
  return vec3<f32>(glyphLayers((_flow66_local + vec2<f32>((_flow79_part.w * 0.42), 0.0)), _flow63_input, _flow79_part.w, _flow81_part.y), (numberPlate(_flow66_local, 0.0, 1.0, 0.5, _flow79_part.w) * _flow81_part.z));
}

fn _flow147_fused(_flow109_input: vec3<f32>, _flow110_input: vec2<f32>, _flow111_input: ptr<uniform, CoordinateUniforms>) -> vec3<f32> {
  let _licm0 = (*_flow111_input).surfaceRange.x;
  let _licm1 = (*_flow111_input).surfaceRange.y;
  let _licm2 = ((*_flow111_input).appearance.w * 0.7);
  let _licm3 = (((*_flow111_input).surfaceRange.y - (*_flow111_input).surfaceRange.x) * 0.5);
  let _licm4 = (*_flow111_input).appearance.w;
  let _licm5 = (*_flow111_input).labelStyle.y;
  if ((((*_flow111_input).surfaceFlags & 8u) == 0u)) {
    return _flow109_input;
  }
  let _flow113_local = max((*_flow111_input).resolution, vec2<f32>(1.0));
  let _flow114_local = (_flow110_input * _flow113_local);
  let _flow115_local = min(160.0, (_flow113_local.y * 0.36));
  let _gv0 = (_flow113_local.x - 25.0);
  let _gv1 = ((_flow113_local.y - 70.0) - _flow115_local);
  let _flow116_local = vec2<f32>(_gv0, _gv1);
  let _flow117_local = (_flow116_local + vec2<f32>(10.0, _flow115_local));
  let _flow118_local = max((_flow116_local - _flow114_local), (_flow114_local - _flow117_local));
  let _flow119_local = max(_flow118_local.x, _flow118_local.y);
  let _flow120_local = distanceCoverage(max(0.0, _flow119_local), 1.2);
  let _flow121_local = clamp(((_flow114_local.y - _gv1) / _flow115_local), 0.0, 1.0);
  let _flow122_local = u32((*_flow111_input).surfaceRender.x);
  var _flow123_local: vec3<f32>;
  let _flow124_local = clamp(_flow121_local, 0.0, 1.0);
  if ((_flow122_local == 3u)) {
    _flow123_local = vec3<f32>(_flow124_local);
  } else {
    if ((_flow122_local == 2u)) {
      let _cse0 = vec3<f32>(0.87);
      _flow123_local = select(mix(_cse0, vec3<f32>(0.71, 0.02, 0.15), ((_flow124_local * 2.0) - 1.0)), mix(vec3<f32>(0.23, 0.3, 0.75), _cse0, (_flow124_local * 2.0)), (_flow124_local < 0.5));
    } else {
      var _flow125_local: vec3<f32> = vec3<f32>(0.267, 0.005, 0.329);
      var _flow126_local: vec3<f32> = vec3<f32>(0.23, 0.322, 0.546);
      var _flow127_local: vec3<f32> = vec3<f32>(0.128, 0.567, 0.551);
      var _flow128_local: vec3<f32> = vec3<f32>(0.369, 0.789, 0.383);
      var _flow129_local: vec3<f32> = vec3<f32>(0.993, 0.906, 0.144);
      if ((_flow122_local == 1u)) {
        _flow125_local = vec3<f32>(0.05, 0.03, 0.528);
        _flow126_local = vec3<f32>(0.495, 0.012, 0.658);
        _flow127_local = vec3<f32>(0.798, 0.28, 0.47);
        _flow128_local = vec3<f32>(0.973, 0.586, 0.252);
        _flow129_local = vec3<f32>(0.94, 0.975, 0.131);
      }
      if ((_flow124_local < 0.25)) {
        _flow123_local = mix(_flow125_local, _flow126_local, (_flow124_local * 4.0));
      } else {
        if ((_flow124_local < 0.5)) {
          _flow123_local = mix(_flow126_local, _flow127_local, ((_flow124_local * 4.0) - 1.0));
        } else {
          _flow123_local = select(mix(_flow128_local, _flow129_local, ((_flow124_local * 4.0) - 3.0)), mix(_flow127_local, _flow128_local, ((_flow124_local * 4.0) - 2.0)), (_flow124_local < 0.75));
        }
      }
    }
  }
  var _flow130_local: vec3<f32> = mix(_flow109_input, _flow123_local, _flow120_local);
  let _flow131_local = max(stroke(_flow114_local, _flow116_local, vec2<f32>(_gv0, _flow117_local.y), 0.7), stroke(_flow114_local, _flow117_local, vec2<f32>(_flow117_local.x, _gv1), 0.7));
  _flow130_local = mix(_flow130_local, vec3<f32>(0.3), _flow131_local);
  let _cse1 = vec3<f32>(0.0);
  var _flow132_local: vec3<f32> = _cse1;
  let _gv2 = (_flow114_local.x - (_gv0 - 5.0));
  for (var _flow133_local: i32 = 0; (_flow133_local < 3); _flow133_local = (_flow133_local + 1)) {
    let _flow134_local = (f32(_flow133_local) * 0.5);
    let _flow135_local = mix(_licm0, _licm1, _flow134_local);
    let _flow136_local = vec2<f32>(0.0, (mix(_gv1, _flow117_local.y, _flow134_local) + _licm2));
    var _flow140_local: vec3<f32>;
    let _flow141_local = vec2<f32>(_gv2, (_flow136_local.y - _flow114_local.y));
    if (((((_flow136_local.y - _flow114_local.y) < 0.0) || ((_flow136_local.y - _flow114_local.y) > (_licm4 * 1.5))) || (abs(_gv2) > (_licm4 * 16.0)))) {
      _flow140_local = _cse1;
    } else {
      _flow140_local = vec3<f32>(tickNumberLayers(_flow141_local, _flow135_local, _licm3, 1.0, _licm4, _licm5), (numberPlate(_flow141_local, _flow135_local, _licm3, 1.0, _licm4) * 0.0));
    }
    _flow132_local = max(_flow132_local, _flow140_local);
  }
  let _flow142_local = mix(_flow130_local, vec3<f32>(0.995), (_flow132_local.z * 0.94));
  let _flow143_local = _flow173_shared(_flow142_local, _flow132_local.y, _flow132_local.x);
  return _flow143_local;
}

fn _flow163_shared(_flow160_input: vec2<f32>, _flow161_input: f32, _flow162_input: f32) -> f32 {
  return ((length(max(_flow160_input, vec2<f32>(0.0))) + min(max(_flow161_input, _flow162_input), 0.0)) - 3.0);
}

fn _flow167_shared(_flow164_input: vec2<f32>, _flow165_input: vec2<f32>, _flow166_input: f32) -> vec2<f32> {
  return ((_flow164_input + (_flow165_input * ((_flow166_input * 0.95) + 6.0))) + vec2<f32>(0.0, (_flow166_input * 0.65)));
}

fn _flow169_shared(_flow168_input: f32) -> vec3<f32> {
  return mix(vec3<f32>(0.965, 0.973, 0.985), vec3<f32>(0.8, 0.82, 0.85), (_flow168_input * 0.65));
}

fn _flow173_shared(_flow170_input: vec3<f32>, _flow171_input: f32, _flow172_input: f32) -> vec3<f32> {
  return mix(mix(_flow170_input, vec3<f32>(0.965, 0.973, 0.985), _flow171_input), vec3<f32>(0.25, 0.29, 0.35), _flow172_input);
}

fn df64_abs(a: vec2<f32>) -> vec2<f32> {
  return vec2<f32>(abs(a.x), select(a.y, (-a.y), (a.x < 0.0)));
}

fn df64_twoSum(a: f32, b: f32, _fp64_g: f32) -> vec2<f32> {
  let _v0 = (a + b);
  let _v1 = (((_v0 * _fp64_g) - a) * _fp64_g);
  let _v2 = (((a - ((_v0 - _v1) * _fp64_g)) * _fp64_g) + (b - _v1));
  return vec2<f32>(_v0, _v2);
}

fn df64_quickTwoSum(a: f32, b: f32, _fp64_g: f32) -> vec2<f32> {
  let _v0 = ((a + b) * _fp64_g);
  let _v1 = (b - ((_v0 - a) * _fp64_g));
  return vec2<f32>(_v0, _v1);
}

fn df64_addInRange(a: vec2<f32>, b: vec2<f32>, _fp64_g: f32) -> vec2<f32> {
  let _v0 = df64_twoSum(a.x, b.x, _fp64_g);
  let _v1 = df64_twoSum(a.y, b.y, _fp64_g);
  let _v2 = df64_quickTwoSum(_v0.x, (_v0.y + _v1.x), _fp64_g);
  return df64_quickTwoSum(_v2.x, (_v2.y + _v1.y), _fp64_g);
}

fn df64_add(a: vec2<f32>, b: vec2<f32>, _fp64_g: f32) -> vec2<f32> {
  let _v0 = df64_addInRange(a, b, _fp64_g);
  return select(vec2<f32>(((a.x + b.x) * 1.0000001192092896), 0.0), _v0, ((bitcast<u32>(_v0.x) & 2147483647u) < 2139095040u));
}

fn df64_sum(a: vec2<f32>, b: vec2<f32>, _fp64_g: f32) -> vec2<f32> {
  let _v0 = df64_twoSum(a.x, b.x, _fp64_g);
  let _v1 = df64_quickTwoSum(_v0.x, (_v0.y + (a.y + b.y)), _fp64_g);
  return select(vec2<f32>((_v0.x * 1.0000001192092896), 0.0), _v1, ((bitcast<u32>(_v1.x) & 2147483647u) < 2139095040u));
}

fn df64_difference(a: vec2<f32>, b: vec2<f32>, _fp64_g: f32) -> vec2<f32> {
  return df64_sum(a, (-b), _fp64_g);
}

fn df64_split(a: f32, _fp64_g: f32) -> vec2<f32> {
  let _v0 = bitcast<f32>((bitcast<u32>(a) & 4294963200u));
  let _v1 = ((a * _fp64_g) - _v0);
  return vec2<f32>(_v0, _v1);
}

fn df64_lessPair(a: f32, b: vec2<f32>, _fp64_g: f32) -> f32 {
  return (((a - b.x) * _fp64_g) - b.y);
}

fn df64_div(a: vec2<f32>, b: vec2<f32>, _fp64_g: f32) -> vec2<f32> {
  let _v0 = max(min((bitcast<u32>(a.x) & 2139095040u), 2122317824u), 8388608u);
  let _v1 = max(min((bitcast<u32>(b.x) & 2139095040u), 2122317824u), 8388608u);
  let _v2 = (2130706432u - _v1);
  let _v3 = (_v0 + _v2);
  let _v4 = ((_v3 >> 1u) & 2139095040u);
  let _v5 = (2130706432u - _v0);
  let _v6 = bitcast<f32>(_v4);
  let _v7 = bitcast<f32>((_v3 - _v4));
  let _v8 = (a * bitcast<f32>(_v5));
  let _v9 = (b * bitcast<f32>(_v2));
  let _v10 = (_fp64_g / _v9.x);
  let _v11 = df64_split(_v9.x, _fp64_g);
  let _v12 = (_v8.x * _v10);
  let _v13 = (_v12 * _v9.x);
  let _v14 = df64_split(_v12, _fp64_g);
  let _v15 = (((((_v14.x * _v11.x) - _v13) + (_v14.x * _v11.y)) + (_v14.y * _v11.x)) + (_v14.y * _v11.y));
  let _v17 = df64_twoSum(((_v8.x - _v13) * _fp64_g), (-_v15), _fp64_g);
  let _v18 = ((_v12 + ((_v17.x + (_v8.y - (_v12 * _v9.y))) * _v10)) * _fp64_g);
  let _v19 = ((_v18 - _v12) * _fp64_g);
  let _v20 = df64_twoSum(_v17.x, (_v8.y - (_v18 * _v9.y)), _fp64_g);
  let _v21 = ((((_v20.x - (_v19 * _v11.x)) * _fp64_g) - (_v19 * _v11.y)) * _fp64_g);
  let _v22 = (_v17.y + _v20.y);
  let _v23 = ((_v21 + _v22) * _v10);
  let _v24 = (_v23 * _v9.x);
  let _v25 = df64_split(_v23, _fp64_g);
  let _v26 = (((((_v25.x * _v11.x) - _v24) + (_v25.x * _v11.y)) + (_v25.y * _v11.x)) + (_v25.y * _v11.y));
  let _v27 = ((df64_quickTwoSum(_v18, (_v23 + (((df64_lessPair(_v21, vec2<f32>(_v24, _v26), _fp64_g) + _v22) - (_v23 * _v9.y)) * _v10)), _fp64_g) * _v6) * _v7);
  return select(vec2<f32>((((_v12 * 2.0) * _v6) * _v7), 0.0), _v27, ((bitcast<u32>(_v27.x) & 2147483647u) < 2139095040u));
}

fn df64_floor(a: vec2<f32>, _fp64_g: f32) -> vec2<f32> {
  let _v0 = floor(a.x);
  var _sel7: vec2<f32>;
  if (((_v0 == a.x) && ((bitcast<u32>(_v0) & 2147483647u) < 2139095040u))) {
    _sel7 = df64_quickTwoSum(_v0, floor(a.y), _fp64_g);
  } else {
    _sel7 = vec2<f32>(_v0, 0.0);
  }
  return _sel7;
}

fn df64_fract(a: vec2<f32>, _fp64_g: f32) -> vec2<f32> {
  let _v0 = floor(a.x);
  let _v1 = (_v0 == a.x);
  let _v2 = select(a.x, a.y, _v1);
  let _v3 = select(_v0, floor(a.y), _v1);
  let _v4 = df64_quickTwoSum((-_v3), _v2, _fp64_g);
  return df64_quickTwoSum(_v4.x, (_v4.y + select(a.y, (a.x - _v0), _v1)), _fp64_g);
}

fn df64_ge(a: vec2<f32>, b: vec2<f32>) -> bool {
  return ((a.x > b.x) || ((a.x == b.x) && (a.y >= b.y)));
}

fn df64_le(a: vec2<f32>, b: vec2<f32>) -> bool {
  return ((a.x < b.x) || ((a.x == b.x) && (a.y <= b.y)));
}

fn df64_lt(a: vec2<f32>, b: vec2<f32>) -> bool {
  return ((a.x < b.x) || ((a.x == b.x) && (a.y < b.y)));
}

fn df64_gt(a: vec2<f32>, b: vec2<f32>) -> bool {
  return ((a.x > b.x) || ((a.x == b.x) && (a.y > b.y)));
}

fn df64_max(a: vec2<f32>, b: vec2<f32>) -> vec2<f32> {
  return select(b, a, df64_gt(a, b));
}

fn df64_twoProd(a: f32, b: f32, _fp64_g: f32) -> vec2<f32> {
  let _v0 = max(min((bitcast<u32>(a) & 2139095040u), 2122317824u), 8388608u);
  let _v1 = (2130706432u - _v0);
  let _v2 = bitcast<f32>(_v1);
  let _v3 = bitcast<f32>(_v0);
  let _v4 = (a * _v2);
  let _v5 = (b * _v3);
  let _v6 = df64_split(_v5, _fp64_g).y;
  let _v7 = (_v4 * _v5);
  let _v8 = df64_split(_v4, _fp64_g);
  let _v9 = (_v5 - _v6);
  let _v10 = (((((_v8.x * _v9) - _v7) + (_v8.x * _v6)) + (_v8.y * _v9)) + (_v8.y * _v6));
  return vec2<f32>(_v7, _v10);
}

fn df64_mul(a: vec2<f32>, b: vec2<f32>, _fp64_g: f32) -> vec2<f32> {
  let _v0 = df64_twoProd(a.x, b.x, _fp64_g);
  let _v1 = df64_quickTwoSum(_v0.x, (_v0.y + (a.x * b.y)), _fp64_g);
  let _v2 = df64_quickTwoSum(_v1.x, (_v1.y + (a.y * b.x)), _fp64_g);
  return select(vec2<f32>((_v0.x * 2.0), 0.0), _v2, ((bitcast<u32>(_v2.x) & 2147483647u) < 2139095040u));
}

fn df64_narrow(a: vec2<f32>) -> f32 {
  return (a.x + a.y);
}

fn df64_product(a: vec2<f32>, b: vec2<f32>, _fp64_g: f32) -> vec2<f32> {
  let _v0 = df64_twoProd(a.x, b.x, _fp64_g);
  return vec2<f32>(_v0.x, ((_v0.y + (((a.x * b.y) + (a.y * b.x)) * _fp64_g)) * _fp64_g));
}

fn df64_settle(a: vec2<f32>, _fp64_g: f32) -> vec2<f32> {
  let _cse0 = bitcast<f32>(bitcast<u32>(0.0));
  let _v0 = df64_addInRange(a, vec2<f32>(_cse0, _cse0), _fp64_g);
  return select(vec2<f32>(a.x, 0.0), _v0, ((bitcast<u32>(_v0.x) & 2147483647u) < 2139095040u));
}

fn df64_sub(a: vec2<f32>, b: vec2<f32>, _fp64_g: f32) -> vec2<f32> {
  return df64_add(a, (-b), _fp64_g);
}
`,bindings:[{name:"u",emitted:"u",emittedGlsl:"u",space:"uniform",group:0,binding:0,type:"struct:CoordinateUniforms",resource:{resourceKind:"uniform-buffer",glslBlock:"u_block_",structName:"CoordinateUniforms",structEmitted:"CoordinateUniforms"},stages:["fragment"],rule:"std140",layout:{kind:"struct",size:592,fields:[{name:"resolution",offset:0,layout:{kind:"vector",size:2,type:"f32"}},{name:"plotCenter",offset:8,layout:{kind:"vector",size:2,type:"f32"}},{name:"plotSpan",offset:16,layout:{kind:"vector",size:2,type:"f32"}},{name:"plotRotation",offset:24,layout:{kind:"vector",size:2,type:"f32"}},{name:"rotationBasis",offset:32,layout:{kind:"vector",size:4,type:"f32"}},{name:"plotPan",offset:48,layout:{kind:"vector",size:2,type:"f32"}},{name:"plotBlend",offset:56,layout:{kind:"scalar",type:"f32"}},{name:"appearance",offset:64,layout:{kind:"vector",size:4,type:"f32"}},{name:"decorations",offset:80,layout:{kind:"scalar",type:"u32"}},{name:"labelStyle",offset:96,layout:{kind:"vector",size:4,type:"f32"}},{name:"decorationOpacity",offset:112,layout:{kind:"vector",size:3,type:"f32"}},{name:"model",offset:128,layout:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"inverseModel",offset:192,layout:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"axesModel",offset:256,layout:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"inverseAxesModel",offset:320,layout:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"sceneOpacity",offset:384,layout:{kind:"vector",size:2,type:"f32"}},{name:"cameraLens",offset:392,layout:{kind:"vector",size:2,type:"f32"}},{name:"plotCenterZ",offset:400,layout:{kind:"scalar",type:"f32"}},{name:"probe",offset:404,layout:{kind:"scalar",type:"f32"}},{name:"parameterFocusSeed",offset:408,layout:{kind:"scalar",type:"f32"}},{name:"view3d",offset:412,layout:{kind:"scalar",type:"u32"}},{name:"parameterBounds",offset:416,layout:{kind:"vector",size:2,type:"f32"}},{name:"parameterMode",offset:424,layout:{kind:"scalar",type:"u32"}},{name:"curveQuality",offset:432,layout:{kind:"vector",size:2,type:"u32"}},{name:"curvePattern",offset:448,layout:{kind:"vector",size:4,type:"f32"}},{name:"curveTiles",offset:464,layout:{kind:"vector",size:4,type:"u32"}},{name:"surfaceBounds",offset:480,layout:{kind:"vector",size:4,type:"f32"}},{name:"surfaceDomainMode",offset:496,layout:{kind:"scalar",type:"u32"}},{name:"surfaceRange",offset:504,layout:{kind:"vector",size:2,type:"f32"}},{name:"surfaceHeight",offset:512,layout:{kind:"vector",size:2,type:"f32"}},{name:"surfaceDepth",offset:520,layout:{kind:"vector",size:2,type:"f32"}},{name:"surfaceRender",offset:528,layout:{kind:"vector",size:4,type:"f32"}},{name:"surfaceFlags",offset:544,layout:{kind:"scalar",type:"u32"}},{name:"axesOrigin",offset:560,layout:{kind:"vector",size:3,type:"f64",lo:16}}]}},{name:"spatialLabels",emitted:"spatialLabels",emittedGlsl:"spatialLabels",space:"uniform",group:0,binding:1,type:"texture_2d<u32>",resource:{resourceKind:"texture",textureDim:"2d",textureElem:"u32",sampleType:"uint"},stages:["fragment"]},{name:"glyphAtlas",emitted:"glyphAtlas",emittedGlsl:"glyphAtlas",space:"uniform",group:0,binding:2,type:"texture_2d<f32>",resource:{resourceKind:"texture",textureDim:"2d",textureElem:"f32",sampleType:"unfilterable-float"},stages:["fragment"]},{name:"font",emitted:"font",emittedGlsl:"font",space:"uniform",group:0,binding:3,type:"struct:FontUniforms",resource:{resourceKind:"uniform-buffer",glslBlock:"font_block_",structName:"FontUniforms",structEmitted:"FontUniforms"},stages:["fragment"],rule:"std140",layout:{kind:"struct",size:16,fields:[{name:"pixelRatio",offset:0,layout:{kind:"scalar",type:"f32"}}]}},{name:"_fp64",emitted:"_fp64",emittedGlsl:"_fp64",space:"uniform",group:0,binding:4,type:"texture_2d<f32>",resource:{resourceKind:"texture",textureDim:"2d",textureElem:"f32",sampleType:"unfilterable-float"},stages:["fragment"],injected:!0}],entries:[{name:"fullscreen",emitted:"fullscreen",stage:"vertex",inputs:[{name:"i",emitted:"i",type:"u32",builtin:"vertex_index"}],outputs:[{name:"position",emitted:"position",type:"vec4<f32>",builtin:"position"},{name:"uv",emitted:"uv",type:"vec2<f32>",location:0,interpolate:["perspective","center"],emittedGlsl:"uv"}],bindings:[{name:"_fp64",writes:!1}],line:{file:"shaders/coordinates.shade.ts",line:235}},{name:"buildSpatialLabels",emitted:"buildSpatialLabels",stage:"fragment",inputs:[{name:"position",emitted:"position",type:"vec4<f32>",builtin:"position"}],outputs:[{name:"_ret",emitted:"_ret",type:"vec4<u32>",location:0}],bindings:[{name:"u",writes:!1},{name:"_fp64",writes:!1}],line:{file:"shaders/coordinates.shade.ts",line:238}},{name:"drawBackdrop",emitted:"drawBackdrop",stage:"fragment",inputs:[{name:"uv",emitted:"uv",type:"vec2<f32>",location:0,interpolate:["perspective","center"],emittedGlsl:"uv"}],outputs:[{name:"_ret",emitted:"_ret",type:"vec4<f32>",location:0}],bindings:[{name:"u",writes:!1},{name:"spatialLabels",writes:!1},{name:"glyphAtlas",writes:!1},{name:"font",writes:!1},{name:"_fp64",writes:!1}],line:{file:"shaders/coordinates.shade.ts",line:239}},{name:"drawLabels",emitted:"drawLabels",stage:"fragment",inputs:[{name:"uv",emitted:"uv",type:"vec2<f32>",location:0,interpolate:["perspective","center"],emittedGlsl:"uv"}],outputs:[{name:"_ret",emitted:"_ret",type:"vec4<f32>",location:0}],bindings:[{name:"u",writes:!1},{name:"spatialLabels",writes:!1},{name:"glyphAtlas",writes:!1},{name:"font",writes:!1},{name:"_fp64",writes:!1}],line:{file:"shaders/coordinates.shade.ts",line:249}},{name:"drawSurfaceLabels",emitted:"drawSurfaceLabels",stage:"fragment",inputs:[{name:"uv",emitted:"uv",type:"vec2<f32>",location:0,interpolate:["perspective","center"],emittedGlsl:"uv"}],outputs:[{name:"_ret",emitted:"_ret",type:"vec4<f32>",location:0}],bindings:[{name:"u",writes:!1},{name:"spatialLabels",writes:!1},{name:"glyphAtlas",writes:!1},{name:"font",writes:!1},{name:"_fp64",writes:!1}],line:{file:"shaders/coordinates.shade.ts",line:250}}],structs:[{name:"FontUniforms",emitted:"FontUniforms",fields:[{name:"pixelRatio",emitted:"pixelRatio",type:"f32"}],uniform:{name:"FontUniforms",emitted:"FontUniforms",size:16,align:16,fields:[{name:"pixelRatio",emitted:"pixelRatio",type:"f32",offset:0,align:4,size:4,shape:{kind:"scalar",type:"f32"}}]},storage:{name:"FontUniforms",emitted:"FontUniforms",size:4,align:4,fields:[{name:"pixelRatio",emitted:"pixelRatio",type:"f32",offset:0,align:4,size:4,shape:{kind:"scalar",type:"f32"}}]}},{name:"NumberFormat",emitted:"NumberFormat",fields:[{name:"value",emitted:"value",type:"f32"},{name:"negative",emitted:"negative",type:"bool"},{name:"scientific",emitted:"scientific",type:"bool"},{name:"decimals",emitted:"decimals",type:"i32"},{name:"digits",emitted:"digits",type:"i32"},{name:"exponent",emitted:"exponent",type:"i32"},{name:"length",emitted:"length",type:"i32"}]},{name:"PlotViewport",emitted:"PlotViewport",fields:[{name:"resolution",emitted:"resolution",type:"vec2<f32>"},{name:"plotCenter",emitted:"plotCenter",type:"vec2<f32>"},{name:"plotSpan",emitted:"plotSpan",type:"vec2<f32>"},{name:"plotRotation",emitted:"plotRotation",type:"vec2<f32>"},{name:"rotationBasis",emitted:"rotationBasis",type:"vec4<f32>"},{name:"plotPan",emitted:"plotPan",type:"vec2<f32>"},{name:"plotBlend",emitted:"plotBlend",type:"f32"},{name:"appearance",emitted:"appearance",type:"vec4<f32>"},{name:"decorations",emitted:"decorations",type:"u32"},{name:"labelStyle",emitted:"labelStyle",type:"vec4<f32>"},{name:"decorationOpacity",emitted:"decorationOpacity",type:"vec3<f32>"}],uniform:{name:"PlotViewport",emitted:"PlotViewport",size:128,align:16,fields:[{name:"resolution",emitted:"resolution",type:"vec2<f32>",offset:0,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"plotCenter",emitted:"plotCenter",type:"vec2<f32>",offset:8,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"plotSpan",emitted:"plotSpan",type:"vec2<f32>",offset:16,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"plotRotation",emitted:"plotRotation",type:"vec2<f32>",offset:24,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"rotationBasis",emitted:"rotationBasis",type:"vec4<f32>",offset:32,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"plotPan",emitted:"plotPan",type:"vec2<f32>",offset:48,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"plotBlend",emitted:"plotBlend",type:"f32",offset:56,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"appearance",emitted:"appearance",type:"vec4<f32>",offset:64,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"decorations",emitted:"decorations",type:"u32",offset:80,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"labelStyle",emitted:"labelStyle",type:"vec4<f32>",offset:96,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"decorationOpacity",emitted:"decorationOpacity",type:"vec3<f32>",offset:112,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}}]},storage:{name:"PlotViewport",emitted:"PlotViewport",size:128,align:16,fields:[{name:"resolution",emitted:"resolution",type:"vec2<f32>",offset:0,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"plotCenter",emitted:"plotCenter",type:"vec2<f32>",offset:8,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"plotSpan",emitted:"plotSpan",type:"vec2<f32>",offset:16,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"plotRotation",emitted:"plotRotation",type:"vec2<f32>",offset:24,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"rotationBasis",emitted:"rotationBasis",type:"vec4<f32>",offset:32,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"plotPan",emitted:"plotPan",type:"vec2<f32>",offset:48,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"plotBlend",emitted:"plotBlend",type:"f32",offset:56,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"appearance",emitted:"appearance",type:"vec4<f32>",offset:64,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"decorations",emitted:"decorations",type:"u32",offset:80,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"labelStyle",emitted:"labelStyle",type:"vec4<f32>",offset:96,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"decorationOpacity",emitted:"decorationOpacity",type:"vec3<f32>",offset:112,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}}]}},{name:"PlotUniforms",emitted:"PlotUniforms",fields:[{name:"resolution",emitted:"resolution",type:"vec2<f32>"},{name:"plotCenter",emitted:"plotCenter",type:"vec2<f32>"},{name:"plotSpan",emitted:"plotSpan",type:"vec2<f32>"},{name:"plotRotation",emitted:"plotRotation",type:"vec2<f32>"},{name:"rotationBasis",emitted:"rotationBasis",type:"vec4<f32>"},{name:"plotPan",emitted:"plotPan",type:"vec2<f32>"},{name:"plotBlend",emitted:"plotBlend",type:"f32"},{name:"appearance",emitted:"appearance",type:"vec4<f32>"},{name:"decorations",emitted:"decorations",type:"u32"},{name:"labelStyle",emitted:"labelStyle",type:"vec4<f32>"},{name:"decorationOpacity",emitted:"decorationOpacity",type:"vec3<f32>"},{name:"model",emitted:"model",type:"mat4x4<f32>"},{name:"inverseModel",emitted:"inverseModel",type:"mat4x4<f32>"},{name:"axesModel",emitted:"axesModel",type:"mat4x4<f32>"},{name:"inverseAxesModel",emitted:"inverseAxesModel",type:"mat4x4<f32>"},{name:"sceneOpacity",emitted:"sceneOpacity",type:"vec2<f32>"},{name:"cameraLens",emitted:"cameraLens",type:"vec2<f32>"},{name:"plotCenterZ",emitted:"plotCenterZ",type:"f32"},{name:"probe",emitted:"probe",type:"f32"},{name:"parameterFocusSeed",emitted:"parameterFocusSeed",type:"f32"},{name:"view3d",emitted:"view3d",type:"u32"},{name:"parameterBounds",emitted:"parameterBounds",type:"vec2<f32>"},{name:"parameterMode",emitted:"parameterMode",type:"u32"},{name:"curveQuality",emitted:"curveQuality",type:"vec2<u32>"},{name:"curvePattern",emitted:"curvePattern",type:"vec4<f32>"},{name:"curveTiles",emitted:"curveTiles",type:"vec4<u32>"},{name:"surfaceBounds",emitted:"surfaceBounds",type:"vec4<f32>"},{name:"surfaceDomainMode",emitted:"surfaceDomainMode",type:"u32"},{name:"surfaceRange",emitted:"surfaceRange",type:"vec2<f32>"},{name:"surfaceHeight",emitted:"surfaceHeight",type:"vec2<f32>"},{name:"surfaceDepth",emitted:"surfaceDepth",type:"vec2<f32>"},{name:"surfaceRender",emitted:"surfaceRender",type:"vec4<f32>"},{name:"surfaceFlags",emitted:"surfaceFlags",type:"u32"}],uniform:{name:"PlotUniforms",emitted:"PlotUniforms",size:560,align:16,fields:[{name:"resolution",emitted:"resolution",type:"vec2<f32>",offset:0,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"plotCenter",emitted:"plotCenter",type:"vec2<f32>",offset:8,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"plotSpan",emitted:"plotSpan",type:"vec2<f32>",offset:16,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"plotRotation",emitted:"plotRotation",type:"vec2<f32>",offset:24,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"rotationBasis",emitted:"rotationBasis",type:"vec4<f32>",offset:32,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"plotPan",emitted:"plotPan",type:"vec2<f32>",offset:48,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"plotBlend",emitted:"plotBlend",type:"f32",offset:56,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"appearance",emitted:"appearance",type:"vec4<f32>",offset:64,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"decorations",emitted:"decorations",type:"u32",offset:80,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"labelStyle",emitted:"labelStyle",type:"vec4<f32>",offset:96,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"decorationOpacity",emitted:"decorationOpacity",type:"vec3<f32>",offset:112,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"model",emitted:"model",type:"mat4x4<f32>",offset:128,align:16,size:64,shape:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"inverseModel",emitted:"inverseModel",type:"mat4x4<f32>",offset:192,align:16,size:64,shape:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"axesModel",emitted:"axesModel",type:"mat4x4<f32>",offset:256,align:16,size:64,shape:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"inverseAxesModel",emitted:"inverseAxesModel",type:"mat4x4<f32>",offset:320,align:16,size:64,shape:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"sceneOpacity",emitted:"sceneOpacity",type:"vec2<f32>",offset:384,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"cameraLens",emitted:"cameraLens",type:"vec2<f32>",offset:392,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"plotCenterZ",emitted:"plotCenterZ",type:"f32",offset:400,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"probe",emitted:"probe",type:"f32",offset:404,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"parameterFocusSeed",emitted:"parameterFocusSeed",type:"f32",offset:408,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"view3d",emitted:"view3d",type:"u32",offset:412,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"parameterBounds",emitted:"parameterBounds",type:"vec2<f32>",offset:416,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"parameterMode",emitted:"parameterMode",type:"u32",offset:424,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"curveQuality",emitted:"curveQuality",type:"vec2<u32>",offset:432,align:8,size:8,shape:{kind:"vector",type:"u32",size:2}},{name:"curvePattern",emitted:"curvePattern",type:"vec4<f32>",offset:448,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"curveTiles",emitted:"curveTiles",type:"vec4<u32>",offset:464,align:16,size:16,shape:{kind:"vector",type:"u32",size:4}},{name:"surfaceBounds",emitted:"surfaceBounds",type:"vec4<f32>",offset:480,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"surfaceDomainMode",emitted:"surfaceDomainMode",type:"u32",offset:496,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"surfaceRange",emitted:"surfaceRange",type:"vec2<f32>",offset:504,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"surfaceHeight",emitted:"surfaceHeight",type:"vec2<f32>",offset:512,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"surfaceDepth",emitted:"surfaceDepth",type:"vec2<f32>",offset:520,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"surfaceRender",emitted:"surfaceRender",type:"vec4<f32>",offset:528,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"surfaceFlags",emitted:"surfaceFlags",type:"u32",offset:544,align:4,size:4,shape:{kind:"scalar",type:"u32"}}]},storage:{name:"PlotUniforms",emitted:"PlotUniforms",size:560,align:16,fields:[{name:"resolution",emitted:"resolution",type:"vec2<f32>",offset:0,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"plotCenter",emitted:"plotCenter",type:"vec2<f32>",offset:8,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"plotSpan",emitted:"plotSpan",type:"vec2<f32>",offset:16,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"plotRotation",emitted:"plotRotation",type:"vec2<f32>",offset:24,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"rotationBasis",emitted:"rotationBasis",type:"vec4<f32>",offset:32,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"plotPan",emitted:"plotPan",type:"vec2<f32>",offset:48,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"plotBlend",emitted:"plotBlend",type:"f32",offset:56,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"appearance",emitted:"appearance",type:"vec4<f32>",offset:64,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"decorations",emitted:"decorations",type:"u32",offset:80,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"labelStyle",emitted:"labelStyle",type:"vec4<f32>",offset:96,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"decorationOpacity",emitted:"decorationOpacity",type:"vec3<f32>",offset:112,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"model",emitted:"model",type:"mat4x4<f32>",offset:128,align:16,size:64,shape:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"inverseModel",emitted:"inverseModel",type:"mat4x4<f32>",offset:192,align:16,size:64,shape:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"axesModel",emitted:"axesModel",type:"mat4x4<f32>",offset:256,align:16,size:64,shape:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"inverseAxesModel",emitted:"inverseAxesModel",type:"mat4x4<f32>",offset:320,align:16,size:64,shape:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"sceneOpacity",emitted:"sceneOpacity",type:"vec2<f32>",offset:384,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"cameraLens",emitted:"cameraLens",type:"vec2<f32>",offset:392,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"plotCenterZ",emitted:"plotCenterZ",type:"f32",offset:400,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"probe",emitted:"probe",type:"f32",offset:404,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"parameterFocusSeed",emitted:"parameterFocusSeed",type:"f32",offset:408,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"view3d",emitted:"view3d",type:"u32",offset:412,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"parameterBounds",emitted:"parameterBounds",type:"vec2<f32>",offset:416,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"parameterMode",emitted:"parameterMode",type:"u32",offset:424,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"curveQuality",emitted:"curveQuality",type:"vec2<u32>",offset:432,align:8,size:8,shape:{kind:"vector",type:"u32",size:2}},{name:"curvePattern",emitted:"curvePattern",type:"vec4<f32>",offset:448,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"curveTiles",emitted:"curveTiles",type:"vec4<u32>",offset:464,align:16,size:16,shape:{kind:"vector",type:"u32",size:4}},{name:"surfaceBounds",emitted:"surfaceBounds",type:"vec4<f32>",offset:480,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"surfaceDomainMode",emitted:"surfaceDomainMode",type:"u32",offset:496,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"surfaceRange",emitted:"surfaceRange",type:"vec2<f32>",offset:504,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"surfaceHeight",emitted:"surfaceHeight",type:"vec2<f32>",offset:512,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"surfaceDepth",emitted:"surfaceDepth",type:"vec2<f32>",offset:520,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"surfaceRender",emitted:"surfaceRender",type:"vec4<f32>",offset:528,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"surfaceFlags",emitted:"surfaceFlags",type:"u32",offset:544,align:4,size:4,shape:{kind:"scalar",type:"u32"}}]}},{name:"ViewRay",emitted:"ViewRay",fields:[{name:"origin",emitted:"origin",type:"vec3<f32>"},{name:"direction",emitted:"direction",type:"vec3<f32>"}],uniform:{name:"ViewRay",emitted:"ViewRay",size:32,align:16,fields:[{name:"origin",emitted:"origin",type:"vec3<f32>",offset:0,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"direction",emitted:"direction",type:"vec3<f32>",offset:16,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}}]},storage:{name:"ViewRay",emitted:"ViewRay",size:32,align:16,fields:[{name:"origin",emitted:"origin",type:"vec3<f32>",offset:0,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"direction",emitted:"direction",type:"vec3<f32>",offset:16,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}}]}},{name:"WideNumberFormat",emitted:"WideNumberFormat",fields:[{name:"value",emitted:"value",type:"f64"},{name:"negative",emitted:"negative",type:"bool"},{name:"scientific",emitted:"scientific",type:"bool"},{name:"decimals",emitted:"decimals",type:"i32"},{name:"digits",emitted:"digits",type:"i32"},{name:"exponent",emitted:"exponent",type:"i32"},{name:"length",emitted:"length",type:"i32"}]},{name:"CoordinateUniforms",emitted:"CoordinateUniforms",fields:[{name:"resolution",emitted:"resolution",type:"vec2<f32>"},{name:"plotCenter",emitted:"plotCenter",type:"vec2<f32>"},{name:"plotSpan",emitted:"plotSpan",type:"vec2<f32>"},{name:"plotRotation",emitted:"plotRotation",type:"vec2<f32>"},{name:"rotationBasis",emitted:"rotationBasis",type:"vec4<f32>"},{name:"plotPan",emitted:"plotPan",type:"vec2<f32>"},{name:"plotBlend",emitted:"plotBlend",type:"f32"},{name:"appearance",emitted:"appearance",type:"vec4<f32>"},{name:"decorations",emitted:"decorations",type:"u32"},{name:"labelStyle",emitted:"labelStyle",type:"vec4<f32>"},{name:"decorationOpacity",emitted:"decorationOpacity",type:"vec3<f32>"},{name:"model",emitted:"model",type:"mat4x4<f32>"},{name:"inverseModel",emitted:"inverseModel",type:"mat4x4<f32>"},{name:"axesModel",emitted:"axesModel",type:"mat4x4<f32>"},{name:"inverseAxesModel",emitted:"inverseAxesModel",type:"mat4x4<f32>"},{name:"sceneOpacity",emitted:"sceneOpacity",type:"vec2<f32>"},{name:"cameraLens",emitted:"cameraLens",type:"vec2<f32>"},{name:"plotCenterZ",emitted:"plotCenterZ",type:"f32"},{name:"probe",emitted:"probe",type:"f32"},{name:"parameterFocusSeed",emitted:"parameterFocusSeed",type:"f32"},{name:"view3d",emitted:"view3d",type:"u32"},{name:"parameterBounds",emitted:"parameterBounds",type:"vec2<f32>"},{name:"parameterMode",emitted:"parameterMode",type:"u32"},{name:"curveQuality",emitted:"curveQuality",type:"vec2<u32>"},{name:"curvePattern",emitted:"curvePattern",type:"vec4<f32>"},{name:"curveTiles",emitted:"curveTiles",type:"vec4<u32>"},{name:"surfaceBounds",emitted:"surfaceBounds",type:"vec4<f32>"},{name:"surfaceDomainMode",emitted:"surfaceDomainMode",type:"u32"},{name:"surfaceRange",emitted:"surfaceRange",type:"vec2<f32>"},{name:"surfaceHeight",emitted:"surfaceHeight",type:"vec2<f32>"},{name:"surfaceDepth",emitted:"surfaceDepth",type:"vec2<f32>"},{name:"surfaceRender",emitted:"surfaceRender",type:"vec4<f32>"},{name:"surfaceFlags",emitted:"surfaceFlags",type:"u32"},{name:"axesOrigin",emitted:"axesOrigin",type:"vec3<f64>"}],uniform:{name:"CoordinateUniforms",emitted:"CoordinateUniforms",size:592,align:16,fields:[{name:"resolution",emitted:"resolution",type:"vec2<f32>",offset:0,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"plotCenter",emitted:"plotCenter",type:"vec2<f32>",offset:8,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"plotSpan",emitted:"plotSpan",type:"vec2<f32>",offset:16,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"plotRotation",emitted:"plotRotation",type:"vec2<f32>",offset:24,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"rotationBasis",emitted:"rotationBasis",type:"vec4<f32>",offset:32,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"plotPan",emitted:"plotPan",type:"vec2<f32>",offset:48,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"plotBlend",emitted:"plotBlend",type:"f32",offset:56,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"appearance",emitted:"appearance",type:"vec4<f32>",offset:64,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"decorations",emitted:"decorations",type:"u32",offset:80,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"labelStyle",emitted:"labelStyle",type:"vec4<f32>",offset:96,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"decorationOpacity",emitted:"decorationOpacity",type:"vec3<f32>",offset:112,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"model",emitted:"model",type:"mat4x4<f32>",offset:128,align:16,size:64,shape:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"inverseModel",emitted:"inverseModel",type:"mat4x4<f32>",offset:192,align:16,size:64,shape:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"axesModel",emitted:"axesModel",type:"mat4x4<f32>",offset:256,align:16,size:64,shape:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"inverseAxesModel",emitted:"inverseAxesModel",type:"mat4x4<f32>",offset:320,align:16,size:64,shape:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"sceneOpacity",emitted:"sceneOpacity",type:"vec2<f32>",offset:384,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"cameraLens",emitted:"cameraLens",type:"vec2<f32>",offset:392,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"plotCenterZ",emitted:"plotCenterZ",type:"f32",offset:400,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"probe",emitted:"probe",type:"f32",offset:404,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"parameterFocusSeed",emitted:"parameterFocusSeed",type:"f32",offset:408,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"view3d",emitted:"view3d",type:"u32",offset:412,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"parameterBounds",emitted:"parameterBounds",type:"vec2<f32>",offset:416,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"parameterMode",emitted:"parameterMode",type:"u32",offset:424,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"curveQuality",emitted:"curveQuality",type:"vec2<u32>",offset:432,align:8,size:8,shape:{kind:"vector",type:"u32",size:2}},{name:"curvePattern",emitted:"curvePattern",type:"vec4<f32>",offset:448,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"curveTiles",emitted:"curveTiles",type:"vec4<u32>",offset:464,align:16,size:16,shape:{kind:"vector",type:"u32",size:4}},{name:"surfaceBounds",emitted:"surfaceBounds",type:"vec4<f32>",offset:480,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"surfaceDomainMode",emitted:"surfaceDomainMode",type:"u32",offset:496,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"surfaceRange",emitted:"surfaceRange",type:"vec2<f32>",offset:504,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"surfaceHeight",emitted:"surfaceHeight",type:"vec2<f32>",offset:512,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"surfaceDepth",emitted:"surfaceDepth",type:"vec2<f32>",offset:520,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"surfaceRender",emitted:"surfaceRender",type:"vec4<f32>",offset:528,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"surfaceFlags",emitted:"surfaceFlags",type:"u32",offset:544,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"axesOrigin",emitted:"axesOrigin",type:"vec3<f64>",offset:560,align:16,size:32}]},storage:{name:"CoordinateUniforms",emitted:"CoordinateUniforms",size:592,align:16,fields:[{name:"resolution",emitted:"resolution",type:"vec2<f32>",offset:0,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"plotCenter",emitted:"plotCenter",type:"vec2<f32>",offset:8,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"plotSpan",emitted:"plotSpan",type:"vec2<f32>",offset:16,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"plotRotation",emitted:"plotRotation",type:"vec2<f32>",offset:24,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"rotationBasis",emitted:"rotationBasis",type:"vec4<f32>",offset:32,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"plotPan",emitted:"plotPan",type:"vec2<f32>",offset:48,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"plotBlend",emitted:"plotBlend",type:"f32",offset:56,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"appearance",emitted:"appearance",type:"vec4<f32>",offset:64,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"decorations",emitted:"decorations",type:"u32",offset:80,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"labelStyle",emitted:"labelStyle",type:"vec4<f32>",offset:96,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"decorationOpacity",emitted:"decorationOpacity",type:"vec3<f32>",offset:112,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"model",emitted:"model",type:"mat4x4<f32>",offset:128,align:16,size:64,shape:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"inverseModel",emitted:"inverseModel",type:"mat4x4<f32>",offset:192,align:16,size:64,shape:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"axesModel",emitted:"axesModel",type:"mat4x4<f32>",offset:256,align:16,size:64,shape:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"inverseAxesModel",emitted:"inverseAxesModel",type:"mat4x4<f32>",offset:320,align:16,size:64,shape:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"sceneOpacity",emitted:"sceneOpacity",type:"vec2<f32>",offset:384,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"cameraLens",emitted:"cameraLens",type:"vec2<f32>",offset:392,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"plotCenterZ",emitted:"plotCenterZ",type:"f32",offset:400,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"probe",emitted:"probe",type:"f32",offset:404,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"parameterFocusSeed",emitted:"parameterFocusSeed",type:"f32",offset:408,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"view3d",emitted:"view3d",type:"u32",offset:412,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"parameterBounds",emitted:"parameterBounds",type:"vec2<f32>",offset:416,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"parameterMode",emitted:"parameterMode",type:"u32",offset:424,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"curveQuality",emitted:"curveQuality",type:"vec2<u32>",offset:432,align:8,size:8,shape:{kind:"vector",type:"u32",size:2}},{name:"curvePattern",emitted:"curvePattern",type:"vec4<f32>",offset:448,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"curveTiles",emitted:"curveTiles",type:"vec4<u32>",offset:464,align:16,size:16,shape:{kind:"vector",type:"u32",size:4}},{name:"surfaceBounds",emitted:"surfaceBounds",type:"vec4<f32>",offset:480,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"surfaceDomainMode",emitted:"surfaceDomainMode",type:"u32",offset:496,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"surfaceRange",emitted:"surfaceRange",type:"vec2<f32>",offset:504,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"surfaceHeight",emitted:"surfaceHeight",type:"vec2<f32>",offset:512,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"surfaceDepth",emitted:"surfaceDepth",type:"vec2<f32>",offset:520,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"surfaceRender",emitted:"surfaceRender",type:"vec4<f32>",offset:528,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"surfaceFlags",emitted:"surfaceFlags",type:"u32",offset:544,align:4,size:4,shape:{kind:"scalar",type:"u32"}},{name:"axesOrigin",emitted:"axesOrigin",type:"vec3<f64>",offset:560,align:16,size:32}]}},{name:"SpatialDecor",emitted:"SpatialDecor",fields:[{name:"color",emitted:"color",type:"vec3<f32>"},{name:"labels",emitted:"labels",type:"vec3<f32>"}],uniform:{name:"SpatialDecor",emitted:"SpatialDecor",size:32,align:16,fields:[{name:"color",emitted:"color",type:"vec3<f32>",offset:0,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"labels",emitted:"labels",type:"vec3<f32>",offset:16,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}}]},storage:{name:"SpatialDecor",emitted:"SpatialDecor",size:32,align:16,fields:[{name:"color",emitted:"color",type:"vec3<f32>",offset:0,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"labels",emitted:"labels",type:"vec3<f32>",offset:16,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}}]}},{name:"VertexOutput",emitted:"VertexOutput",fields:[{name:"position",emitted:"position",type:"vec4<f32>"},{name:"uv",emitted:"uv",type:"vec2<f32>"}]}],overrides:[],features:[],gl:{vertices:{fullscreen:{vertex:`#version 300 es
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
`,blocks:{},samplers:{}}},draws:{buildSpatialLabels:{fragment:`#version 300 es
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

struct WideNumberFormat {
  vec2 value;
  bool negative;
  bool scientific;
  int decimals;
  int digits;
  int exponent;
  int length;
};

struct DF64Vec3 {
  vec3 hi;
  vec3 lo;
};

struct CoordinateUniforms {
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
  DF64Vec3 axesOrigin;
};
PlotUniforms _flow9_fused_flow8_arg;
PlotUniforms _flow27_fused_flow26_arg;
PlotUniforms _flow53_fused_flow52_arg;
layout(std140) uniform u_block_ {
  CoordinateUniforms u;
};

uniform highp sampler2D _fp64;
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

vec3 basisVector_flow27_fused_flow26_arg(vec3 p) {
  vec2 span = max(_flow27_fused_flow26_arg.plotSpan, vec2(0.00001));
  vec3 q = (p / vec3(span, max(span.x, span.y)));
  vec4 basis = _flow27_fused_flow26_arg.rotationBasis;
  float horizontal = ((q.x * basis.y) + (q.z * basis.x));
  float depth = (((-q.x) * basis.x) + (q.z * basis.y));
  return vec3(horizontal, ((q.y * basis.w) - (depth * basis.z)), ((q.y * basis.z) + (depth * basis.w)));
}

vec3 basisVector_flow53_fused_flow52_arg(vec3 p) {
  vec2 span = max(_flow53_fused_flow52_arg.plotSpan, vec2(0.00001));
  vec3 q = (p / vec3(span, max(span.x, span.y)));
  vec4 basis = _flow53_fused_flow52_arg.rotationBasis;
  float horizontal = ((q.x * basis.y) + (q.z * basis.x));
  float depth = (((-q.x) * basis.x) + (q.z * basis.y));
  return vec3(horizontal, ((q.y * basis.w) - (depth * basis.z)), ((q.y * basis.z) + (depth * basis.w)));
}

vec3 basisVector_flow9_fused_flow8_arg(vec3 p) {
  vec2 span = max(_flow9_fused_flow8_arg.plotSpan, vec2(0.00001));
  vec3 q = (p / vec3(span, max(span.x, span.y)));
  vec4 basis = _flow9_fused_flow8_arg.rotationBasis;
  float horizontal = ((q.x * basis.y) + (q.z * basis.x));
  float depth = (((-q.x) * basis.x) + (q.z * basis.y));
  return vec3(horizontal, ((q.y * basis.w) - (depth * basis.z)), ((q.y * basis.z) + (depth * basis.w)));
}

vec3 cameraPoint_flow53_fused_flow52_arg(vec3 p) {
  return basisVector_flow53_fused_flow52_arg(((_flow53_fused_flow52_arg.model * vec4(p, 1.0)).xyz - vec3(_flow53_fused_flow52_arg.plotCenter, _flow53_fused_flow52_arg.plotCenterZ)));
}

vec3 cameraVector_flow27_fused_flow26_arg(vec3 p) {
  return basisVector_flow27_fused_flow26_arg((_flow27_fused_flow26_arg.model * vec4(p, 0.0)).xyz);
}

vec2 df64_split(float a, float _fp64_g) {
  float _v0 = uintBitsToFloat((floatBitsToUint(a) & 4294963200u));
  float _v1 = ((a * _fp64_g) - _v0);
  return vec2(_v0, _v1);
}

vec2 df64_twoProd(float a, float b, float _fp64_g) {
  uint _v0 = max(min((floatBitsToUint(a) & 2139095040u), 2122317824u), 8388608u);
  uint _v1 = (2130706432u - _v0);
  float _v2 = uintBitsToFloat(_v1);
  float _v3 = uintBitsToFloat(_v0);
  float _v4 = (a * _v2);
  float _v5 = (b * _v3);
  float _v6 = df64_split(_v5, _fp64_g).y;
  float _v7 = (_v4 * _v5);
  vec2 _v8 = df64_split(_v4, _fp64_g);
  float _v9 = (_v5 - _v6);
  float _v10 = (((((_v8.x * _v9) - _v7) + (_v8.x * _v6)) + (_v8.y * _v9)) + (_v8.y * _v6));
  return vec2(_v7, _v10);
}

vec2 df64_quickTwoSum(float a, float b, float _fp64_g) {
  float _v0 = ((a + b) * _fp64_g);
  float _v1 = (b - ((_v0 - a) * _fp64_g));
  return vec2(_v0, _v1);
}

vec2 df64_mul(vec2 a, vec2 b, float _fp64_g) {
  vec2 _v0 = df64_twoProd(a.x, b.x, _fp64_g);
  vec2 _v1 = df64_quickTwoSum(_v0.x, (_v0.y + (a.x * b.y)), _fp64_g);
  vec2 _v2 = df64_quickTwoSum(_v1.x, (_v1.y + (a.y * b.x)), _fp64_g);
  return mix(vec2((_v0.x * 2.0), 0.0), _v2, bvec2(((floatBitsToUint(_v2.x) & 2147483647u) < 2139095040u)));
}

vec2 df64_twoSum(float a, float b, float _fp64_g) {
  float _v0 = (a + b);
  float _v1 = (((_v0 * _fp64_g) - a) * _fp64_g);
  float _v2 = (((a - ((_v0 - _v1) * _fp64_g)) * _fp64_g) + (b - _v1));
  return vec2(_v0, _v2);
}

float df64_lessPair(float a, vec2 b, float _fp64_g) {
  return (((a - b.x) * _fp64_g) - b.y);
}

vec2 df64_div(vec2 a, vec2 b, float _fp64_g) {
  uint _v0 = max(min((floatBitsToUint(a.x) & 2139095040u), 2122317824u), 8388608u);
  uint _v1 = max(min((floatBitsToUint(b.x) & 2139095040u), 2122317824u), 8388608u);
  uint _v2 = (2130706432u - _v1);
  uint _v3 = (_v0 + _v2);
  uint _v4 = ((_v3 >> 1u) & 2139095040u);
  uint _v5 = (2130706432u - _v0);
  float _v6 = uintBitsToFloat(_v4);
  float _v7 = uintBitsToFloat((_v3 - _v4));
  vec2 _v8 = (a * uintBitsToFloat(_v5));
  vec2 _v9 = (b * uintBitsToFloat(_v2));
  float _v10 = (_fp64_g / _v9.x);
  vec2 _v11 = df64_split(_v9.x, _fp64_g);
  float _v12 = (_v8.x * _v10);
  float _v13 = (_v12 * _v9.x);
  vec2 _v14 = df64_split(_v12, _fp64_g);
  float _v15 = (((((_v14.x * _v11.x) - _v13) + (_v14.x * _v11.y)) + (_v14.y * _v11.x)) + (_v14.y * _v11.y));
  vec2 _v17 = df64_twoSum(((_v8.x - _v13) * _fp64_g), (-_v15), _fp64_g);
  float _v18 = ((_v12 + ((_v17.x + (_v8.y - (_v12 * _v9.y))) * _v10)) * _fp64_g);
  float _v19 = ((_v18 - _v12) * _fp64_g);
  vec2 _v20 = df64_twoSum(_v17.x, (_v8.y - (_v18 * _v9.y)), _fp64_g);
  float _v21 = ((((_v20.x - (_v19 * _v11.x)) * _fp64_g) - (_v19 * _v11.y)) * _fp64_g);
  float _v22 = (_v17.y + _v20.y);
  float _v23 = ((_v21 + _v22) * _v10);
  float _v24 = (_v23 * _v9.x);
  vec2 _v25 = df64_split(_v23, _fp64_g);
  float _v26 = (((((_v25.x * _v11.x) - _v24) + (_v25.x * _v11.y)) + (_v25.y * _v11.x)) + (_v25.y * _v11.y));
  vec2 _v27 = ((df64_quickTwoSum(_v18, (_v23 + (((df64_lessPair(_v21, vec2(_v24, _v26), _fp64_g) + _v22) - (_v23 * _v9.y)) * _v10)), _fp64_g) * _v6) * _v7);
  return mix(vec2((((_v12 * 2.0) * _v6) * _v7), 0.0), _v27, bvec2(((floatBitsToUint(_v27.x) & 2147483647u) < 2139095040u)));
}

vec2 widePower(int exponent) {
  float _fp64_g = texelFetch(_fp64, ivec2(0, 0), 0).x;
  int _licm0 = min(abs(exponent), 32);
  vec2 _licm1 = vec2(10.0, 0.0);
  vec2 _cse0 = vec2(1.0, 0.0);
  vec2 value = _cse0;
  for (int i = 0; (i < _licm0); i = (i + 1)) {
    value = df64_mul(value, _licm1, _fp64_g);
  }
  vec2 _sel0;
  if ((exponent < 0)) {
    _sel0 = df64_div(_cse0, value, _fp64_g);
  } else {
    _sel0 = value;
  }
  return _sel0;
}

vec2 wideGridSpacing(float step_) {
  float _fp64_g = texelFetch(_fp64, ivec2(0, 0), 0).x;
  int exponent = _f2i(floor((log2(max(step_, 1e-30)) / 3.321928094887362)));
  float multiplier = roundEven((step_ / pow(10.0, float(exponent))));
  return df64_mul(vec2(multiplier, 0.0), widePower(exponent), _fp64_g);
}

bool df64_lt(vec2 a, vec2 b) {
  return ((a.x < b.x) || ((a.x == b.x) && (a.y < b.y)));
}

vec2 df64_abs(vec2 a) {
  return vec2(abs(a.x), mix(a.y, (-a.y), (a.x < 0.0)));
}

vec2 df64_addInRange(vec2 a, vec2 b, float _fp64_g) {
  vec2 _v0 = df64_twoSum(a.x, b.x, _fp64_g);
  vec2 _v1 = df64_twoSum(a.y, b.y, _fp64_g);
  vec2 _v2 = df64_quickTwoSum(_v0.x, (_v0.y + _v1.x), _fp64_g);
  return df64_quickTwoSum(_v2.x, (_v2.y + _v1.y), _fp64_g);
}

vec2 df64_settle(vec2 a, float _fp64_g) {
  float _cse0 = uintBitsToFloat(floatBitsToUint(0.0));
  vec2 _v0 = df64_addInRange(a, vec2(_cse0, _cse0), _fp64_g);
  return mix(vec2(a.x, 0.0), _v0, bvec2(((floatBitsToUint(_v0.x) & 2147483647u) < 2139095040u)));
}

float df64_narrow(vec2 a) {
  return (a.x + a.y);
}

bool df64_ge(vec2 a, vec2 b) {
  return ((a.x > b.x) || ((a.x == b.x) && (a.y >= b.y)));
}

vec2 df64_floor(vec2 a, float _fp64_g) {
  float _v0 = floor(a.x);
  vec2 _sel13;
  if (((_v0 == a.x) && ((floatBitsToUint(_v0) & 2147483647u) < 2139095040u))) {
    _sel13 = df64_quickTwoSum(_v0, floor(a.y), _fp64_g);
  } else {
    _sel13 = vec2(_v0, 0.0);
  }
  return _sel13;
}

vec2 df64_sum(vec2 a, vec2 b, float _fp64_g) {
  vec2 _v0 = df64_twoSum(a.x, b.x, _fp64_g);
  vec2 _v1 = df64_quickTwoSum(_v0.x, (_v0.y + (a.y + b.y)), _fp64_g);
  return mix(vec2((_v0.x * 1.0000001192092896), 0.0), _v1, bvec2(((floatBitsToUint(_v1.x) & 2147483647u) < 2139095040u)));
}

vec2 df64_product(vec2 a, vec2 b, float _fp64_g) {
  vec2 _v0 = df64_twoProd(a.x, b.x, _fp64_g);
  return vec2(_v0.x, ((_v0.y + (((a.x * b.y) + (a.y * b.x)) * _fp64_g)) * _fp64_g));
}

vec2 df64_add(vec2 a, vec2 b, float _fp64_g) {
  vec2 _v0 = df64_addInRange(a, b, _fp64_g);
  return mix(vec2(((a.x + b.x) * 1.0000001192092896), 0.0), _v0, bvec2(((floatBitsToUint(_v0.x) & 2147483647u) < 2139095040u)));
}

vec2 df64_difference(vec2 a, vec2 b, float _fp64_g) {
  return df64_sum(a, (-b), _fp64_g);
}

WideNumberFormat wideNumberFormat(vec2 input_, float spacing) {
  float _fp64_g = texelFetch(_fp64, ivec2(0, 0), 0).x;
  vec2 _licm0 = vec2(0.009999999776482582, 2.2351741291171123e-10);
  float _cse4 = abs(spacing);
  vec2 value = mix(input_, vec2(0.0, 0.0), bvec2(df64_lt(df64_abs(input_), vec2((_cse4 * 0.0001), 0.0))));
  vec2 magnitude = df64_settle(df64_abs(value), _fp64_g);
  int exponent = _f2i(floor((log2(max(df64_narrow(magnitude), 1e-30)) / 3.321928094887362)));
  bool _gv0 = (magnitude.x > 0.0);
  bool _ifc0 = (_gv0 && df64_lt(magnitude, widePower(exponent)));
  exponent = (_ifc0 ? (exponent - 1) : exponent);
  bool _ifc1 = df64_ge(magnitude, widePower((exponent + 1)));
  exponent = (_ifc1 ? (exponent + 1) : exponent);
  bool scientific = (_gv0 && ((exponent >= 12) || (exponent < -3)));
  float _cse0 = log2(max(_cse4, 1e-30));
  int decimals = _f2i(clamp(ceil(((-_cse0) / 3.321928094887362)), 0.0, 12.0));
  decimals = ((scientific == false) ? min(decimals, max(0, (12 - exponent))) : decimals);
  int digits = 1;
  vec2 _cse1 = vec2(0.5, 0.0);
  vec2 _cse2 = vec2(10.0, 0.0);
  vec2 _cse3 = vec2(0.25, 0.0);
  if (scientific) {
    decimals = _f2i(clamp(ceil((float(exponent) - (_cse0 / 3.321928094887362))), 0.0, 12.0));
    vec2 scale = widePower(decimals);
    magnitude = df64_floor(df64_sum(df64_product(df64_div(magnitude, df64_settle(widePower(exponent), _fp64_g), _fp64_g), scale, _fp64_g), _cse1, _fp64_g), _fp64_g);
    if (df64_ge(magnitude, df64_mul(_cse2, scale, _fp64_g))) {
      magnitude = df64_settle(scale, _fp64_g);
      exponent = (exponent + 1);
    }
  } else {
    vec2 _gv1 = widePower(decimals);
    magnitude = df64_floor(df64_sum(df64_product(magnitude, _gv1, _fp64_g), _cse1, _fp64_g), _fp64_g);
    vec2 integral = df64_floor(df64_div(df64_add(magnitude, _cse3, _fp64_g), df64_settle(_gv1, _fp64_g), _fp64_g), _fp64_g);
    digits = max(1, (exponent + 1));
    bool _ifc2 = df64_ge(integral, widePower(digits));
    digits = (_ifc2 ? (digits + 1) : digits);
    bool _ifc3 = ((digits > 1) && df64_lt(integral, widePower((digits - 1))));
    digits = (_ifc3 ? (digits - 1) : digits);
  }
  for (int i = 0; (i < 13); i = (i + 1)) {
    if (((decimals > 0) && df64_lt(df64_abs(df64_difference(magnitude, df64_product(df64_floor(df64_div(df64_add(magnitude, _cse3, _fp64_g), _cse2, _fp64_g), _fp64_g), _cse2, _fp64_g), _fp64_g)), _licm0))) {
      magnitude = df64_floor(df64_div(df64_add(magnitude, _cse3, _fp64_g), _cse2, _fp64_g), _fp64_g);
      decimals -= 1;
    }
  }
  bool negative = (value.x < 0.0);
  int length_ = (scientific ? ((5 + ((decimals > 0) ? (1 + decimals) : 0)) + (negative ? 1 : 0)) : ((digits + ((decimals > 0) ? (1 + decimals) : 0)) + (negative ? 1 : 0)));
  return WideNumberFormat(magnitude, negative, scientific, decimals, digits, exponent, length_);
}

float wideNumberWidth(vec2 value, float spacing, float size) {
  vec2 _cse0 = df64_abs(value);
  if ((df64_lt(_cse0, vec2((abs(spacing) * 1024.0), 0.0)) && df64_lt(_cse0, vec2(100000.0, 0.0)))) {
    return numberWidth(df64_narrow(value), spacing, size);
  }
  return ((float(wideNumberFormat(value, spacing).length) * size) * 0.625);
}

vec2 axisBase_u(vec3 axis) {
  float _fp64_g = texelFetch(_fp64, ivec2(0, 0), 0).x;
  return df64_sum(df64_sum(df64_product(vec2(u.axesOrigin.hi.x, u.axesOrigin.lo.x), vec2(axis.x, 0.0), _fp64_g), df64_product(vec2(u.axesOrigin.hi.y, u.axesOrigin.lo.y), vec2(axis.y, 0.0), _fp64_g), _fp64_g), df64_product(vec2(u.axesOrigin.hi.z, u.axesOrigin.lo.z), vec2(axis.z, 0.0), _fp64_g), _fp64_g);
}

vec3 _flow125_shared(vec2 _flow119_input, float _flow120_input, vec2 _flow121_input, float _flow122_input, vec2 _flow123_input, float _flow124_input) {
  return vec3((df64_narrow((-_flow119_input)) * (1.0 - _flow120_input)), (df64_narrow((-_flow121_input)) * (1.0 - _flow122_input)), (df64_narrow((-_flow123_input)) * (1.0 - _flow124_input)));
}

vec3 _flow9_fused(vec3 _flow6_input) {
  _flow9_fused_flow8_arg = PlotUniforms(u.resolution, u.plotCenter, u.plotSpan, u.plotRotation, u.rotationBasis, u.plotPan, u.plotBlend, u.appearance, u.decorations, u.labelStyle, u.decorationOpacity, u.model, u.inverseModel, u.axesModel, u.inverseAxesModel, u.sceneOpacity, u.cameraLens, u.plotCenterZ, u.probe, u.parameterFocusSeed, u.view3d, u.parameterBounds, u.parameterMode, u.curveQuality, u.curvePattern, u.curveTiles, u.surfaceBounds, u.surfaceDomainMode, u.surfaceRange, u.surfaceHeight, u.surfaceDepth, u.surfaceRender, u.surfaceFlags);
  return basisVector_flow9_fused_flow8_arg((u.model * vec4(_flow6_input, 0.0)).xyz);
}

vec3 axisOriginH_u(vec3 axis) {
  vec3 local = _flow125_shared(vec2(u.axesOrigin.hi.x, u.axesOrigin.lo.x), axis.x, vec2(u.axesOrigin.hi.y, u.axesOrigin.lo.y), axis.y, vec2(u.axesOrigin.hi.z, u.axesOrigin.lo.z), axis.z);
  vec3 camera = _flow9_fused(local);
  vec2 size = max(u.resolution, vec2(1.0));
  float w = mix(u.cameraLens.y, (u.cameraLens.y - camera.z), (u.view3d == 2u));
  return vec3((((vec2((camera.x / (size.x / size.y)), camera.y) / u.cameraLens.x) + ((vec2(0.5) + u.plotPan) * w)) * size), w);
}

vec3 _flow162_shared(float _flow154_input, float _flow155_input, float _flow156_input, float _flow157_input, float _flow158_input, vec2 _flow159_input, float _flow160_input, vec2 _flow161_input) {
  return vec3((((vec2((_flow154_input / (_flow155_input / _flow156_input)), _flow157_input) * _flow158_input) + ((vec2(0.5) + _flow159_input) * _flow160_input)) * _flow161_input), _flow160_input);
}

vec3 _flow27_fused(vec3 _flow20_input) {
  _flow27_fused_flow26_arg = PlotUniforms(u.resolution, u.plotCenter, u.plotSpan, u.plotRotation, u.rotationBasis, u.plotPan, u.plotBlend, u.appearance, u.decorations, u.labelStyle, u.decorationOpacity, u.model, u.inverseModel, u.axesModel, u.inverseAxesModel, u.sceneOpacity, u.cameraLens, u.plotCenterZ, u.probe, u.parameterFocusSeed, u.view3d, u.parameterBounds, u.parameterMode, u.curveQuality, u.curvePattern, u.curveTiles, u.surfaceBounds, u.surfaceDomainMode, u.surfaceRange, u.surfaceHeight, u.surfaceDepth, u.surfaceRender, u.surfaceFlags);
  vec2 _flow21_local = max(u.resolution, vec2(1.0));
  vec3 _sel10 = cameraVector_flow27_fused_flow26_arg(_flow20_input);
  float _flow23_local = mix(0.0, (-_sel10.z), (u.view3d == 2u));
  float _flow24_local = (1.0 / u.cameraLens.x);
  return _flow162_shared(_sel10.x, _flow21_local.x, _flow21_local.y, _sel10.y, _flow24_local, u.plotPan, _flow23_local, _flow21_local);
}

vec3 axisH_u(float value, vec3 axis) {
  return (axisOriginH_u(axis) + (_flow27_fused(axis) * value));
}

vec2 projectAxis_u(float value, vec3 axis) {
  vec3 at = axisH_u(value, axis);
  return (at.xy / max(at.z, 0.101));
}

bool axisVisible_u(float value, vec3 axis) {
  return ((u.view3d != 2u) || (axisH_u(value, axis).z >= 0.101));
}

float axisParameter_u(vec2 pixel, vec3 axis) {
  vec3 origin = axisOriginH_u(axis);
  vec3 direction = _flow27_fused(axis);
  vec3 line = cross(origin, direction);
  vec2 foot = (pixel - ((line.xy * dot(line, vec3(pixel, 1.0))) / max(dot(line.xy, line.xy), 1e-20)));
  vec2 slope = (direction.xy - (foot * direction.z));
  return (dot(((foot * origin.z) - origin.xy), slope) / max(dot(slope, slope), 1e-20));
}

vec2 df64_sub(vec2 a, vec2 b, float _fp64_g) {
  return df64_add(a, (-b), _fp64_g);
}

vec3 spatialLevels_u(vec3 axis) {
  float _fp64_g = texelFetch(_fp64, ivec2(0, 0), 0).x;
  float center = axisParameter_u((max(u.resolution, vec2(1.0)) * 0.5), axis);
  float span = max(u.plotSpan.x, u.plotSpan.y);
  vec3 at = axisH_u(center, axis);
  vec3 direction = _flow27_fused(axis);
  vec2 tangent = (((direction.xy * at.z) - (at.xy * direction.z)) / max((at.z * at.z), 1e-20));
  float pixels = max((length(tangent) * span), 1.0);
  bool horizontal = (abs(tangent.x) >= (abs(tangent.y) * 0.7));
  vec2 absolute = df64_add(axisBase_u(axis), vec2(center, 0.0), _fp64_g);
  float rough = (((span * u.appearance.w) * 4.0) / pixels);
  vec2 _lc0 = vec2((span * 0.5), 0.0);
  float width = max(wideNumberWidth(df64_sub(absolute, _lc0, _fp64_g), rough, u.appearance.w), wideNumberWidth(df64_add(absolute, _lc0, _fp64_g), rough, u.appearance.w));
  float gap = mix((u.appearance.w * 2.6), max((u.appearance.w * 3.5), (width + (u.appearance.w * 1.3))), horizontal);
  return tickLevels(((span * gap) / max((pixels * u.labelStyle.x), 1.0)));
}

float _spec2_wideWeight(vec2 value, vec3 levels) {
  float _fp64_g = texelFetch(_fp64, ivec2(0, 0), 0).x;
  vec2 multiple = df64_div(df64_settle(value, _fp64_g), df64_settle(wideGridSpacing(levels.y), _fp64_g), _fp64_g);
  bool shared_ = df64_lt(df64_abs(df64_sub(multiple, df64_floor(df64_add(multiple, vec2(0.5, 0.0), _fp64_g), _fp64_g), _fp64_g)), vec2(0.0010000000474974513, -4.7497450417210985e-11));
  return mix(levels.z, 1.0, shared_);
}

float _spec3_wideWeight(vec2 value, vec3 levels) {
  float _fp64_g = texelFetch(_fp64, ivec2(0, 0), 0).x;
  vec2 multiple = df64_div(df64_settle(value, _fp64_g), df64_settle(wideGridSpacing(levels.x), _fp64_g), _fp64_g);
  bool shared_ = df64_lt(df64_abs(df64_sub(multiple, df64_floor(df64_add(multiple, vec2(0.5, 0.0), _fp64_g), _fp64_g), _fp64_g)), vec2(0.0010000000474974513, -4.7497450417210985e-11));
  return mix((1.0 - levels.z), 1.0, shared_);
}

vec2 _flow53_fused(vec3 _flow44_input) {
  _flow53_fused_flow52_arg = PlotUniforms(u.resolution, u.plotCenter, u.plotSpan, u.plotRotation, u.rotationBasis, u.plotPan, u.plotBlend, u.appearance, u.decorations, u.labelStyle, u.decorationOpacity, u.model, u.inverseModel, u.axesModel, u.inverseAxesModel, u.sceneOpacity, u.cameraLens, u.plotCenterZ, u.probe, u.parameterFocusSeed, u.view3d, u.parameterBounds, u.parameterMode, u.curveQuality, u.curvePattern, u.curveTiles, u.surfaceBounds, u.surfaceDomainMode, u.surfaceRange, u.surfaceHeight, u.surfaceDepth, u.surfaceRender, u.surfaceFlags);
  vec2 _flow45_local = max(u.resolution, vec2(1.0));
  vec3 _sel12 = cameraPoint_flow53_fused_flow52_arg(_flow44_input);
  float _flow47_local = mix(u.cameraLens.y, (u.cameraLens.y - _sel12.z), (u.view3d == 2u));
  float _flow48_local = (1.0 / u.cameraLens.x);
  vec3 _flow49_local = _flow162_shared(_sel12.x, _flow45_local.x, _flow45_local.y, _sel12.y, _flow48_local, u.plotPan, _flow47_local, _flow45_local);
  return (_flow49_local.xy / max(_flow49_local.z, 0.101));
}

float _flow142_shared(float _flow136_input, float _flow137_input, float _flow138_input, float _flow139_input, float _flow140_input, float _flow141_input) {
  float _cse0 = (_flow137_input * 0.5);
  return min(min(((_flow136_input - _cse0) - 3.0), (((_flow138_input - _flow136_input) - _cse0) - 3.0)), min((_flow139_input - (_flow140_input * 1.5)), (_flow141_input - _flow139_input)));
}

bool df64_le(vec2 a, vec2 b) {
  return ((a.x < b.x) || ((a.x == b.x) && (a.y <= b.y)));
}
layout(location = 0) out uvec4 _ret;

void main() {
  vec4 position = gl_FragCoord;
  float _fp64_g = texelFetch(_fp64, ivec2(0, 0), 0).x;
  vec4 _i7ret = vec4(0.0);
  int _i7_row = _f2i(position.y);
  int _i7_column = _f2i(position.x);
  vec2 _i7_size = max(u.resolution, vec2(1.0));
  vec4 _cse0 = vec4(0.0);
  vec3 _cse1 = vec3(1.0, 0.0, 0.0);
  vec3 _cse2 = vec3(0.0, 1.0, 0.0);
  vec3 _cse3 = vec3(0.0, 0.0, 1.0);
  if ((_i7_row >= 36)) {
    if ((_i7_column >= 3)) {
      _i7ret = _cse0;
    } else {
      vec3 _i7_axis = mix(mix(_cse3, _cse2, bvec3((_i7_column == 1))), _cse1, bvec3((_i7_column == 0)));
      if ((_i7_row == 37)) {
        _i7ret = vec4(spatialLevels_u(_i7_axis), 1.0);
      } else {
        vec2 _i7_edge = mix(vec2((_i7_size.x - 30.0), (_i7_size.y * 0.5)), vec2((_i7_size.x * 0.5), (_i7_size.y - 30.0)), bvec2((_i7_column == 1)));
        float _i7_t = axisParameter_u(_i7_edge, _i7_axis);
        vec2 _cse4 = vec2(18.0);
        vec2 _i7_at = clamp((projectAxis_u(_i7_t, _i7_axis) + vec2(10.0, 18.0)), _cse4, (_i7_size - _cse4));
        _i7ret = vec4(_i7_at, float((120 + _i7_column)), mix(0.0, 1.0, axisVisible_u(_i7_t, _i7_axis)));
      }
    }
  } else {
    int _i7_axisIndex = (_i7_row / 12);
    int _i7_candidate = _irem((_i7_row / 2), 6);
    vec3 _i7_axis_1 = mix(mix(_cse3, _cse2, bvec3((_i7_axisIndex == 1))), _cse1, bvec3((_i7_axisIndex == 0)));
    vec3 _i7_originH = axisOriginH_u(_i7_axis_1);
    vec3 _i7_axisLine = cross(_i7_originH, _flow27_fused(_i7_axis_1));
    float _i7_magnitude = length(_i7_axisLine.xy);
    if ((_i7_magnitude <= 1e-12)) {
      _i7ret = _cse0;
    } else {
      vec2 _i7_normal = (_i7_axisLine.xy / _i7_magnitude);
      float _gv0 = (-_i7_normal.x);
      vec2 _i7_tangent = vec2(_i7_normal.y, _gv0);
      float _i7_extent = dot(abs(_i7_tangent), _i7_size);
      float _i7_low = (min(0.0, (_i7_normal.y * _i7_size.x)) + min(0.0, (_gv0 * _i7_size.y)));
      float _i7_along = (_i7_low + ((position.x / float(u.curveTiles.w)) * _i7_extent));
      vec2 _i7_foot = ((_i7_tangent * _i7_along) - (_i7_normal * (_i7_axisLine.z / _i7_magnitude)));
      vec3 _i7_levels = spatialLevels_u(_i7_axis_1);
      bool _gv1 = (_i7_candidate < 3);
      float _i7_stride = mix(_i7_levels.y, _i7_levels.x, _gv1);
      vec2 _gv2 = axisBase_u(_i7_axis_1);
      vec2 _i7_absolute = df64_add(_gv2, vec2(axisParameter_u(_i7_foot, _i7_axis_1), 0.0), _fp64_g);
      vec2 _lc0 = wideGridSpacing(_i7_stride);
      vec2 _i7_number = df64_mul(df64_add(df64_floor(df64_add(df64_div(_i7_absolute, df64_settle(_lc0, _fp64_g), _fp64_g), vec2(0.5, 0.0), _fp64_g), _fp64_g), vec2(float((_irem(_i7_candidate, 3) - 1)), 0.0), _fp64_g), _lc0, _fp64_g);
      float _i7_t_1 = df64_narrow(df64_sub(_i7_number, df64_settle(_gv2, _fp64_g), _fp64_g));
      if ((axisVisible_u(_i7_t_1, _i7_axis_1) == false)) {
        _i7ret = _cse0;
      } else {
        vec2 _i7_at_1 = projectAxis_u(_i7_t_1, _i7_axis_1);
        float _i7_fontSize = u.appearance.w;
        float _i7_sign = mix(mix(1.0, -1.0, (_i7_normal.y > 0.0)), mix(1.0, -1.0, (_i7_normal.x > 0.0)), (_i7_axis_1.y > 0.0));
        vec2 _i7_outward = (_i7_normal * _i7_sign);
        if ((_irem(_i7_row, 2) == 0)) {
          _i7ret = vec4(_i7_at_1, _i7_outward);
        } else {
          vec2 _i7_anchor = ((_i7_at_1 + (_i7_outward * ((_i7_fontSize * 0.95) + 6.0))) + vec2(0.0, (_i7_fontSize * 0.65)));
          float _i7_width = wideNumberWidth(_i7_number, _i7_levels.x, _i7_fontSize);
          vec2 _i7_before = projectAxis_u((_i7_t_1 - _i7_stride), _i7_axis_1);
          vec2 _i7_after = projectAxis_u((_i7_t_1 + _i7_stride), _i7_axis_1);
          vec2 _i7_separation = min(abs((_i7_at_1 - _i7_before)), abs((_i7_after - _i7_at_1)));
          float _gv3 = (_i7_width + _i7_fontSize);
          float _gv4 = ((_i7_fontSize * 1.8) + 6.0);
          float _i7_fit = smoothstep(0.85, 1.15, max((_i7_separation.x / _gv3), (_i7_separation.y / _gv4)));
          float _sel7;
          if (_gv1) {
            _sel7 = _spec2_wideWeight(_i7_number, _i7_levels);
          } else {
            _sel7 = _spec3_wideWeight(_i7_number, _i7_levels);
          }
          float _i7_visibility = (_sel7 * _i7_fit);
          float _i7_room = _flow142_shared(_i7_anchor.x, _i7_width, _i7_size.x, _i7_anchor.y, _i7_fontSize, _i7_size.y);
          bool _i7_zero = df64_le(df64_abs(_i7_number), vec2((_i7_levels.x * 0.001), 0.0));
          vec2 _cse5 = _flow53_fused(vec3(0.0));
          float _sel8 = mix(_smoothstep_f32((_i7_fontSize * 2.0), (_i7_fontSize * 4.0), length((_i7_at_1 - _cse5))), mix(0.0, 1.0, (_i7_axis_1.x > 0.0)), _i7_zero);
          float _i7_priority = 1.0;
          if ((_i7_axisIndex == 2)) {
            vec3 _i7_xDirection = _flow27_fused(_cse1);
            vec3 _i7_zDirection = _flow27_fused(_cse3);
            vec2 _cse6 = vec2(1e-12);
            vec2 _i7_xTangent = normalize(((_i7_xDirection.xy - (_cse5 * _i7_xDirection.z)) + _cse6));
            vec2 _i7_zTangent = normalize(((_i7_zDirection.xy - (_cse5 * _i7_zDirection.z)) + _cse6));
            _i7_priority = smoothstep(0.08, 0.25, abs(((_i7_xTangent.x * _i7_zTangent.y) - (_i7_xTangent.y * _i7_zTangent.x))));
          }
          _i7ret = vec4(_i7_t_1, _i7_levels.x, _i7_visibility, (((_i7_visibility * smoothstep(0.0, 6.0, _i7_room)) * _sel8) * _i7_priority));
        }
      }
    }
  }
  _ret = floatBitsToUint(_i7ret);
}
`,blocks:{u:"u_block_"},samplers:{_fp64:null}},drawBackdrop:{fragment:`#version 300 es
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

struct WideNumberFormat {
  vec2 value;
  bool negative;
  bool scientific;
  int decimals;
  int digits;
  int exponent;
  int length;
};

struct DF64Vec3 {
  vec3 hi;
  vec3 lo;
};

struct CoordinateUniforms {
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
  DF64Vec3 axesOrigin;
};

struct SpatialDecor {
  vec3 color;
  vec3 labels;
};
PlotViewport cachedSpatialBackground_u_licm0;
ViewRay cachedSpatialBackground_u_ray;
PlotUniforms _flow9_fused_flow8_arg;
PlotUniforms _flow27_fused_flow26_arg;
PlotUniforms _flow53_fused_flow52_arg;
layout(std140) uniform u_block_ {
  CoordinateUniforms u;
};

uniform usampler2D spatialLabels;

uniform sampler2D glyphAtlas;

layout(std140) uniform font_block_ {
  FontUniforms font;
};

uniform highp sampler2D _fp64;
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

vec3 axisLabel_cachedSpatialBackground_u_licm0(vec2 pixel, vec2 at, int code) {
  if (any(greaterThan(abs((pixel - at)), vec2((((cachedSpatialBackground_u_licm0.appearance.w * 1.5) + 4.0) + (1.0 / max(font.pixelRatio, 0.0001))))))) {
    return vec3(0.0);
  }
  vec2 local = vec2((pixel.x - at.x), ((at.y - pixel.y) + (cachedSpatialBackground_u_licm0.appearance.w * 0.75)));
  return vec3(glyphLayers((local + vec2((cachedSpatialBackground_u_licm0.appearance.w * 0.42), 0.0)), code, cachedSpatialBackground_u_licm0.appearance.w, cachedSpatialBackground_u_licm0.labelStyle.y), (numberPlate(local, 0.0, 1.0, 0.5, cachedSpatialBackground_u_licm0.appearance.w) * cachedSpatialBackground_u_licm0.labelStyle.z));
}

float distanceCoverage(float distance_, float width) {
  if ((width <= 0.0)) {
    return 0.0;
  }
  float aa = ((1.0 / max(font.pixelRatio, 0.0001)) * 0.5);
  float _cse0 = (width * 0.5);
  return (1.0 - _smoothstep_f32(max(0.0, (_cse0 - aa)), (_cse0 + aa), distance_));
}

vec3 basisVector_flow27_fused_flow26_arg(vec3 p) {
  vec2 span = max(_flow27_fused_flow26_arg.plotSpan, vec2(0.00001));
  vec3 q = (p / vec3(span, max(span.x, span.y)));
  vec4 basis = _flow27_fused_flow26_arg.rotationBasis;
  float horizontal = ((q.x * basis.y) + (q.z * basis.x));
  float depth = (((-q.x) * basis.x) + (q.z * basis.y));
  return vec3(horizontal, ((q.y * basis.w) - (depth * basis.z)), ((q.y * basis.z) + (depth * basis.w)));
}

vec3 basisVector_flow53_fused_flow52_arg(vec3 p) {
  vec2 span = max(_flow53_fused_flow52_arg.plotSpan, vec2(0.00001));
  vec3 q = (p / vec3(span, max(span.x, span.y)));
  vec4 basis = _flow53_fused_flow52_arg.rotationBasis;
  float horizontal = ((q.x * basis.y) + (q.z * basis.x));
  float depth = (((-q.x) * basis.x) + (q.z * basis.y));
  return vec3(horizontal, ((q.y * basis.w) - (depth * basis.z)), ((q.y * basis.z) + (depth * basis.w)));
}

vec3 basisVector_flow9_fused_flow8_arg(vec3 p) {
  vec2 span = max(_flow9_fused_flow8_arg.plotSpan, vec2(0.00001));
  vec3 q = (p / vec3(span, max(span.x, span.y)));
  vec4 basis = _flow9_fused_flow8_arg.rotationBasis;
  float horizontal = ((q.x * basis.y) + (q.z * basis.x));
  float depth = (((-q.x) * basis.x) + (q.z * basis.y));
  return vec3(horizontal, ((q.y * basis.w) - (depth * basis.z)), ((q.y * basis.z) + (depth * basis.w)));
}

vec3 cameraPoint_flow53_fused_flow52_arg(vec3 p) {
  return basisVector_flow53_fused_flow52_arg(((_flow53_fused_flow52_arg.model * vec4(p, 1.0)).xyz - vec3(_flow53_fused_flow52_arg.plotCenter, _flow53_fused_flow52_arg.plotCenterZ)));
}

vec3 cameraVector_flow27_fused_flow26_arg(vec3 p) {
  return basisVector_flow27_fused_flow26_arg((_flow27_fused_flow26_arg.model * vec4(p, 0.0)).xyz);
}

vec3 inverseCamera(vec3 p, PlotUniforms plot_u_6) {
  vec4 basis = plot_u_6.rotationBasis;
  float y = ((p.y * basis.w) + (p.z * basis.z));
  float depth = (((-p.y) * basis.z) + (p.z * basis.w));
  vec3 q = vec3(((p.x * basis.y) - (depth * basis.x)), y, ((p.x * basis.x) + (depth * basis.y)));
  return (plot_u_6.inverseModel * vec4((q * vec3(plot_u_6.plotSpan, max(plot_u_6.plotSpan.x, plot_u_6.plotSpan.y))), 0.0)).xyz;
}

ViewRay viewRay(vec2 uv, PlotUniforms plot_u_9) {
  vec2 screen = ((uv - vec2(0.5)) - plot_u_9.plotPan);
  vec2 size = max(plot_u_9.resolution, vec2(1.0));
  vec2 cameraXY = (vec2((screen.x * (size.x / size.y)), screen.y) * plot_u_9.cameraLens.x);
  bool _cse0 = (plot_u_9.view3d == 2u);
  vec3 origin = mix(vec3((cameraXY * plot_u_9.cameraLens.y), plot_u_9.cameraLens.y), vec3(0.0, 0.0, plot_u_9.cameraLens.y), bvec3(_cse0));
  vec3 direction = mix(vec3(0.0, 0.0, -1.0), vec3(cameraXY, -1.0), bvec3(_cse0));
  return ViewRay((inverseCamera(origin, plot_u_9) + (plot_u_9.inverseModel * vec4(plot_u_9.plotCenter, plot_u_9.plotCenterZ, 1.0)).xyz), inverseCamera(direction, plot_u_9));
}

vec2 df64_split(float a, float _fp64_g) {
  float _v0 = uintBitsToFloat((floatBitsToUint(a) & 4294963200u));
  float _v1 = ((a * _fp64_g) - _v0);
  return vec2(_v0, _v1);
}

vec2 df64_twoProd(float a, float b, float _fp64_g) {
  uint _v0 = max(min((floatBitsToUint(a) & 2139095040u), 2122317824u), 8388608u);
  uint _v1 = (2130706432u - _v0);
  float _v2 = uintBitsToFloat(_v1);
  float _v3 = uintBitsToFloat(_v0);
  float _v4 = (a * _v2);
  float _v5 = (b * _v3);
  float _v6 = df64_split(_v5, _fp64_g).y;
  float _v7 = (_v4 * _v5);
  vec2 _v8 = df64_split(_v4, _fp64_g);
  float _v9 = (_v5 - _v6);
  float _v10 = (((((_v8.x * _v9) - _v7) + (_v8.x * _v6)) + (_v8.y * _v9)) + (_v8.y * _v6));
  return vec2(_v7, _v10);
}

vec2 df64_quickTwoSum(float a, float b, float _fp64_g) {
  float _v0 = ((a + b) * _fp64_g);
  float _v1 = (b - ((_v0 - a) * _fp64_g));
  return vec2(_v0, _v1);
}

vec2 df64_mul(vec2 a, vec2 b, float _fp64_g) {
  vec2 _v0 = df64_twoProd(a.x, b.x, _fp64_g);
  vec2 _v1 = df64_quickTwoSum(_v0.x, (_v0.y + (a.x * b.y)), _fp64_g);
  vec2 _v2 = df64_quickTwoSum(_v1.x, (_v1.y + (a.y * b.x)), _fp64_g);
  return mix(vec2((_v0.x * 2.0), 0.0), _v2, bvec2(((floatBitsToUint(_v2.x) & 2147483647u) < 2139095040u)));
}

vec2 df64_twoSum(float a, float b, float _fp64_g) {
  float _v0 = (a + b);
  float _v1 = (((_v0 * _fp64_g) - a) * _fp64_g);
  float _v2 = (((a - ((_v0 - _v1) * _fp64_g)) * _fp64_g) + (b - _v1));
  return vec2(_v0, _v2);
}

float df64_lessPair(float a, vec2 b, float _fp64_g) {
  return (((a - b.x) * _fp64_g) - b.y);
}

vec2 df64_div(vec2 a, vec2 b, float _fp64_g) {
  uint _v0 = max(min((floatBitsToUint(a.x) & 2139095040u), 2122317824u), 8388608u);
  uint _v1 = max(min((floatBitsToUint(b.x) & 2139095040u), 2122317824u), 8388608u);
  uint _v2 = (2130706432u - _v1);
  uint _v3 = (_v0 + _v2);
  uint _v4 = ((_v3 >> 1u) & 2139095040u);
  uint _v5 = (2130706432u - _v0);
  float _v6 = uintBitsToFloat(_v4);
  float _v7 = uintBitsToFloat((_v3 - _v4));
  vec2 _v8 = (a * uintBitsToFloat(_v5));
  vec2 _v9 = (b * uintBitsToFloat(_v2));
  float _v10 = (_fp64_g / _v9.x);
  vec2 _v11 = df64_split(_v9.x, _fp64_g);
  float _v12 = (_v8.x * _v10);
  float _v13 = (_v12 * _v9.x);
  vec2 _v14 = df64_split(_v12, _fp64_g);
  float _v15 = (((((_v14.x * _v11.x) - _v13) + (_v14.x * _v11.y)) + (_v14.y * _v11.x)) + (_v14.y * _v11.y));
  vec2 _v17 = df64_twoSum(((_v8.x - _v13) * _fp64_g), (-_v15), _fp64_g);
  float _v18 = ((_v12 + ((_v17.x + (_v8.y - (_v12 * _v9.y))) * _v10)) * _fp64_g);
  float _v19 = ((_v18 - _v12) * _fp64_g);
  vec2 _v20 = df64_twoSum(_v17.x, (_v8.y - (_v18 * _v9.y)), _fp64_g);
  float _v21 = ((((_v20.x - (_v19 * _v11.x)) * _fp64_g) - (_v19 * _v11.y)) * _fp64_g);
  float _v22 = (_v17.y + _v20.y);
  float _v23 = ((_v21 + _v22) * _v10);
  float _v24 = (_v23 * _v9.x);
  vec2 _v25 = df64_split(_v23, _fp64_g);
  float _v26 = (((((_v25.x * _v11.x) - _v24) + (_v25.x * _v11.y)) + (_v25.y * _v11.x)) + (_v25.y * _v11.y));
  vec2 _v27 = ((df64_quickTwoSum(_v18, (_v23 + (((df64_lessPair(_v21, vec2(_v24, _v26), _fp64_g) + _v22) - (_v23 * _v9.y)) * _v10)), _fp64_g) * _v6) * _v7);
  return mix(vec2((((_v12 * 2.0) * _v6) * _v7), 0.0), _v27, bvec2(((floatBitsToUint(_v27.x) & 2147483647u) < 2139095040u)));
}

vec2 widePower(int exponent) {
  float _fp64_g = texelFetch(_fp64, ivec2(0, 0), 0).x;
  int _licm0 = min(abs(exponent), 32);
  vec2 _licm1 = vec2(10.0, 0.0);
  vec2 _cse0 = vec2(1.0, 0.0);
  vec2 value = _cse0;
  for (int i = 0; (i < _licm0); i = (i + 1)) {
    value = df64_mul(value, _licm1, _fp64_g);
  }
  vec2 _sel0;
  if ((exponent < 0)) {
    _sel0 = df64_div(_cse0, value, _fp64_g);
  } else {
    _sel0 = value;
  }
  return _sel0;
}

vec2 wideGridSpacing(float step_) {
  float _fp64_g = texelFetch(_fp64, ivec2(0, 0), 0).x;
  int exponent = _f2i(floor((log2(max(step_, 1e-30)) / 3.321928094887362)));
  float multiplier = roundEven((step_ / pow(10.0, float(exponent))));
  return df64_mul(vec2(multiplier, 0.0), widePower(exponent), _fp64_g);
}

vec2 df64_floor(vec2 a, float _fp64_g) {
  float _v0 = floor(a.x);
  vec2 _sel13;
  if (((_v0 == a.x) && ((floatBitsToUint(_v0) & 2147483647u) < 2139095040u))) {
    _sel13 = df64_quickTwoSum(_v0, floor(a.y), _fp64_g);
  } else {
    _sel13 = vec2(_v0, 0.0);
  }
  return _sel13;
}

vec2 df64_addInRange(vec2 a, vec2 b, float _fp64_g) {
  vec2 _v0 = df64_twoSum(a.x, b.x, _fp64_g);
  vec2 _v1 = df64_twoSum(a.y, b.y, _fp64_g);
  vec2 _v2 = df64_quickTwoSum(_v0.x, (_v0.y + _v1.x), _fp64_g);
  return df64_quickTwoSum(_v2.x, (_v2.y + _v1.y), _fp64_g);
}

vec2 df64_add(vec2 a, vec2 b, float _fp64_g) {
  vec2 _v0 = df64_addInRange(a, b, _fp64_g);
  return mix(vec2(((a.x + b.x) * 1.0000001192092896), 0.0), _v0, bvec2(((floatBitsToUint(_v0.x) & 2147483647u) < 2139095040u)));
}

vec2 df64_settle(vec2 a, float _fp64_g) {
  float _cse0 = uintBitsToFloat(floatBitsToUint(0.0));
  vec2 _v0 = df64_addInRange(a, vec2(_cse0, _cse0), _fp64_g);
  return mix(vec2(a.x, 0.0), _v0, bvec2(((floatBitsToUint(_v0.x) & 2147483647u) < 2139095040u)));
}

float df64_narrow(vec2 a) {
  return (a.x + a.y);
}

vec2 df64_sum(vec2 a, vec2 b, float _fp64_g) {
  vec2 _v0 = df64_twoSum(a.x, b.x, _fp64_g);
  vec2 _v1 = df64_quickTwoSum(_v0.x, (_v0.y + (a.y + b.y)), _fp64_g);
  return mix(vec2((_v0.x * 1.0000001192092896), 0.0), _v1, bvec2(((floatBitsToUint(_v1.x) & 2147483647u) < 2139095040u)));
}

vec2 df64_difference(vec2 a, vec2 b, float _fp64_g) {
  return df64_sum(a, (-b), _fp64_g);
}

vec2 df64_product(vec2 a, vec2 b, float _fp64_g) {
  vec2 _v0 = df64_twoProd(a.x, b.x, _fp64_g);
  return vec2(_v0.x, ((_v0.y + (((a.x * b.y) + (a.y * b.x)) * _fp64_g)) * _fp64_g));
}

int wideDigit(vec2 value, int exponent) {
  float _fp64_g = texelFetch(_fp64, ivec2(0, 0), 0).x;
  vec2 _cse0 = vec2(0.25, 0.0);
  vec2 integer = df64_floor(df64_div(df64_add(value, _cse0, _fp64_g), df64_settle(widePower(exponent), _fp64_g), _fp64_g), _fp64_g);
  vec2 _cse1 = vec2(10.0, 0.0);
  return _f2i(df64_narrow(df64_difference(integer, df64_product(df64_floor(df64_div(df64_add(integer, _cse0, _fp64_g), _cse1, _fp64_g), _fp64_g), _cse1, _fp64_g), _fp64_g)));
}

bool df64_lt(vec2 a, vec2 b) {
  return ((a.x < b.x) || ((a.x == b.x) && (a.y < b.y)));
}

vec2 df64_abs(vec2 a) {
  return vec2(abs(a.x), mix(a.y, (-a.y), (a.x < 0.0)));
}

bool df64_ge(vec2 a, vec2 b) {
  return ((a.x > b.x) || ((a.x == b.x) && (a.y >= b.y)));
}

WideNumberFormat wideNumberFormat(vec2 input_, float spacing) {
  float _fp64_g = texelFetch(_fp64, ivec2(0, 0), 0).x;
  vec2 _licm0 = vec2(0.009999999776482582, 2.2351741291171123e-10);
  float _cse4 = abs(spacing);
  vec2 value = mix(input_, vec2(0.0, 0.0), bvec2(df64_lt(df64_abs(input_), vec2((_cse4 * 0.0001), 0.0))));
  vec2 magnitude = df64_settle(df64_abs(value), _fp64_g);
  int exponent = _f2i(floor((log2(max(df64_narrow(magnitude), 1e-30)) / 3.321928094887362)));
  bool _gv0 = (magnitude.x > 0.0);
  bool _ifc0 = (_gv0 && df64_lt(magnitude, widePower(exponent)));
  exponent = (_ifc0 ? (exponent - 1) : exponent);
  bool _ifc1 = df64_ge(magnitude, widePower((exponent + 1)));
  exponent = (_ifc1 ? (exponent + 1) : exponent);
  bool scientific = (_gv0 && ((exponent >= 12) || (exponent < -3)));
  float _cse0 = log2(max(_cse4, 1e-30));
  int decimals = _f2i(clamp(ceil(((-_cse0) / 3.321928094887362)), 0.0, 12.0));
  decimals = ((scientific == false) ? min(decimals, max(0, (12 - exponent))) : decimals);
  int digits = 1;
  vec2 _cse1 = vec2(0.5, 0.0);
  vec2 _cse2 = vec2(10.0, 0.0);
  vec2 _cse3 = vec2(0.25, 0.0);
  if (scientific) {
    decimals = _f2i(clamp(ceil((float(exponent) - (_cse0 / 3.321928094887362))), 0.0, 12.0));
    vec2 scale = widePower(decimals);
    magnitude = df64_floor(df64_sum(df64_product(df64_div(magnitude, df64_settle(widePower(exponent), _fp64_g), _fp64_g), scale, _fp64_g), _cse1, _fp64_g), _fp64_g);
    if (df64_ge(magnitude, df64_mul(_cse2, scale, _fp64_g))) {
      magnitude = df64_settle(scale, _fp64_g);
      exponent = (exponent + 1);
    }
  } else {
    vec2 _gv1 = widePower(decimals);
    magnitude = df64_floor(df64_sum(df64_product(magnitude, _gv1, _fp64_g), _cse1, _fp64_g), _fp64_g);
    vec2 integral = df64_floor(df64_div(df64_add(magnitude, _cse3, _fp64_g), df64_settle(_gv1, _fp64_g), _fp64_g), _fp64_g);
    digits = max(1, (exponent + 1));
    bool _ifc2 = df64_ge(integral, widePower(digits));
    digits = (_ifc2 ? (digits + 1) : digits);
    bool _ifc3 = ((digits > 1) && df64_lt(integral, widePower((digits - 1))));
    digits = (_ifc3 ? (digits - 1) : digits);
  }
  for (int i = 0; (i < 13); i = (i + 1)) {
    if (((decimals > 0) && df64_lt(df64_abs(df64_difference(magnitude, df64_product(df64_floor(df64_div(df64_add(magnitude, _cse3, _fp64_g), _cse2, _fp64_g), _fp64_g), _cse2, _fp64_g), _fp64_g)), _licm0))) {
      magnitude = df64_floor(df64_div(df64_add(magnitude, _cse3, _fp64_g), _cse2, _fp64_g), _fp64_g);
      decimals -= 1;
    }
  }
  bool negative = (value.x < 0.0);
  int length_ = (scientific ? ((5 + ((decimals > 0) ? (1 + decimals) : 0)) + (negative ? 1 : 0)) : ((digits + ((decimals > 0) ? (1 + decimals) : 0)) + (negative ? 1 : 0)));
  return WideNumberFormat(magnitude, negative, scientific, decimals, digits, exponent, length_);
}

vec2 wideTickNumberLayers(vec2 p, vec2 value, float spacing, float align, float fontSize, float halo) {
  vec2 _cse0 = df64_abs(value);
  if ((df64_lt(_cse0, vec2((abs(spacing) * 1024.0), 0.0)) && df64_lt(_cse0, vec2(100000.0, 0.0)))) {
    return tickNumberLayers(p, df64_narrow(value), spacing, align, fontSize, halo);
  }
  WideNumberFormat n = wideNumberFormat(value, spacing);
  float advance = (fontSize * 0.625);
  vec2 offset = (p + vec2(((float(n.length) * advance) * align), 0.0));
  vec2 _cse1 = vec2(0.0);
  if (((offset.y < 0.0) || (offset.y > (fontSize * 1.5)))) {
    return _cse1;
  }
  int column = _f2i(floor((offset.x / advance)));
  float atlasBearing = (fontSize * 0.125);
  vec2 coverage = _cse1;
  for (int neighbor = -1; (neighbor <= 1); neighbor = (neighbor + 1)) {
    int index = (column + neighbor);
    if (((index >= 0) && (index < n.length))) {
      vec2 local = vec2(((offset.x - (float(index) * advance)) + atlasBearing), offset.y);
      int _i5ret = 0;
      int _i5_i = index;
      if ((n.negative && (_i5_i == 0))) {
        _i5ret = 45;
      } else {
        _i5_i = (_i5_i - (n.negative ? 1 : 0));
        if (n.scientific) {
          bool _gv0 = (n.decimals > 0);
          int _i5_mantissaLength = (1 + (_gv0 ? (1 + n.decimals) : 0));
          if ((_i5_i < _i5_mantissaLength)) {
            if ((_gv0 && (_i5_i == 1))) {
              _i5ret = 46;
            } else {
              int _i5_digit = (_i5_i - ((_i5_i > 1) ? 1 : 0));
              _i5ret = (48 + wideDigit(n.value, (n.decimals - _i5_digit)));
            }
          } else {
            int _i5_suffix = (_i5_i - _i5_mantissaLength);
            if ((_i5_suffix == 0)) {
              _i5ret = 101;
            } else {
              if ((_i5_suffix == 1)) {
                _i5ret = ((n.exponent < 0) ? 45 : 43);
              } else {
                _i5ret = ((_i5_suffix == 2) ? (48 + (abs(n.exponent) / 10)) : (48 + _irem(abs(n.exponent), 10)));
              }
            }
          }
        } else {
          if (((n.decimals > 0) && (_i5_i == n.digits))) {
            _i5ret = 46;
          } else {
            int _i5_digit_1 = (_i5_i - ((_i5_i > n.digits) ? 1 : 0));
            _i5ret = (48 + wideDigit(n.value, (((n.digits + n.decimals) - _i5_digit_1) - 1)));
          }
        }
      }
      coverage = max(coverage, glyphLayers(local, _i5ret, fontSize, halo));
    }
  }
  return coverage;
}

float wideNumberWidth(vec2 value, float spacing, float size) {
  vec2 _cse0 = df64_abs(value);
  if ((df64_lt(_cse0, vec2((abs(spacing) * 1024.0), 0.0)) && df64_lt(_cse0, vec2(100000.0, 0.0)))) {
    return numberWidth(df64_narrow(value), spacing, size);
  }
  return ((float(wideNumberFormat(value, spacing).length) * size) * 0.625);
}

vec2 axisBase_u(vec3 axis) {
  float _fp64_g = texelFetch(_fp64, ivec2(0, 0), 0).x;
  return df64_sum(df64_sum(df64_product(vec2(u.axesOrigin.hi.x, u.axesOrigin.lo.x), vec2(axis.x, 0.0), _fp64_g), df64_product(vec2(u.axesOrigin.hi.y, u.axesOrigin.lo.y), vec2(axis.y, 0.0), _fp64_g), _fp64_g), df64_product(vec2(u.axesOrigin.hi.z, u.axesOrigin.lo.z), vec2(axis.z, 0.0), _fp64_g), _fp64_g);
}

PlotUniforms CoordinateUniforms_as_PlotUniforms_u() {
  return PlotUniforms(u.resolution, u.plotCenter, u.plotSpan, u.plotRotation, u.rotationBasis, u.plotPan, u.plotBlend, u.appearance, u.decorations, u.labelStyle, u.decorationOpacity, u.model, u.inverseModel, u.axesModel, u.inverseAxesModel, u.sceneOpacity, u.cameraLens, u.plotCenterZ, u.probe, u.parameterFocusSeed, u.view3d, u.parameterBounds, u.parameterMode, u.curveQuality, u.curvePattern, u.curveTiles, u.surfaceBounds, u.surfaceDomainMode, u.surfaceRange, u.surfaceHeight, u.surfaceDepth, u.surfaceRender, u.surfaceFlags);
}

vec3 _flow125_shared(vec2 _flow119_input, float _flow120_input, vec2 _flow121_input, float _flow122_input, vec2 _flow123_input, float _flow124_input) {
  return vec3((df64_narrow((-_flow119_input)) * (1.0 - _flow120_input)), (df64_narrow((-_flow121_input)) * (1.0 - _flow122_input)), (df64_narrow((-_flow123_input)) * (1.0 - _flow124_input)));
}

vec3 _flow9_fused(vec3 _flow6_input) {
  _flow9_fused_flow8_arg = PlotUniforms(u.resolution, u.plotCenter, u.plotSpan, u.plotRotation, u.rotationBasis, u.plotPan, u.plotBlend, u.appearance, u.decorations, u.labelStyle, u.decorationOpacity, u.model, u.inverseModel, u.axesModel, u.inverseAxesModel, u.sceneOpacity, u.cameraLens, u.plotCenterZ, u.probe, u.parameterFocusSeed, u.view3d, u.parameterBounds, u.parameterMode, u.curveQuality, u.curvePattern, u.curveTiles, u.surfaceBounds, u.surfaceDomainMode, u.surfaceRange, u.surfaceHeight, u.surfaceDepth, u.surfaceRender, u.surfaceFlags);
  return basisVector_flow9_fused_flow8_arg((u.model * vec4(_flow6_input, 0.0)).xyz);
}

vec3 axisOriginH_u(vec3 axis) {
  vec3 local = _flow125_shared(vec2(u.axesOrigin.hi.x, u.axesOrigin.lo.x), axis.x, vec2(u.axesOrigin.hi.y, u.axesOrigin.lo.y), axis.y, vec2(u.axesOrigin.hi.z, u.axesOrigin.lo.z), axis.z);
  vec3 camera = _flow9_fused(local);
  vec2 size = max(u.resolution, vec2(1.0));
  float w = mix(u.cameraLens.y, (u.cameraLens.y - camera.z), (u.view3d == 2u));
  return vec3((((vec2((camera.x / (size.x / size.y)), camera.y) / u.cameraLens.x) + ((vec2(0.5) + u.plotPan) * w)) * size), w);
}

vec3 _flow162_shared(float _flow154_input, float _flow155_input, float _flow156_input, float _flow157_input, float _flow158_input, vec2 _flow159_input, float _flow160_input, vec2 _flow161_input) {
  return vec3((((vec2((_flow154_input / (_flow155_input / _flow156_input)), _flow157_input) * _flow158_input) + ((vec2(0.5) + _flow159_input) * _flow160_input)) * _flow161_input), _flow160_input);
}

vec3 _flow27_fused(vec3 _flow20_input) {
  _flow27_fused_flow26_arg = PlotUniforms(u.resolution, u.plotCenter, u.plotSpan, u.plotRotation, u.rotationBasis, u.plotPan, u.plotBlend, u.appearance, u.decorations, u.labelStyle, u.decorationOpacity, u.model, u.inverseModel, u.axesModel, u.inverseAxesModel, u.sceneOpacity, u.cameraLens, u.plotCenterZ, u.probe, u.parameterFocusSeed, u.view3d, u.parameterBounds, u.parameterMode, u.curveQuality, u.curvePattern, u.curveTiles, u.surfaceBounds, u.surfaceDomainMode, u.surfaceRange, u.surfaceHeight, u.surfaceDepth, u.surfaceRender, u.surfaceFlags);
  vec2 _flow21_local = max(u.resolution, vec2(1.0));
  vec3 _sel10 = cameraVector_flow27_fused_flow26_arg(_flow20_input);
  float _flow23_local = mix(0.0, (-_sel10.z), (u.view3d == 2u));
  float _flow24_local = (1.0 / u.cameraLens.x);
  return _flow162_shared(_sel10.x, _flow21_local.x, _flow21_local.y, _sel10.y, _flow24_local, u.plotPan, _flow23_local, _flow21_local);
}

vec3 axisH_u(float value, vec3 axis) {
  return (axisOriginH_u(axis) + (_flow27_fused(axis) * value));
}

bool axisVisible_u(float value, vec3 axis) {
  return ((u.view3d != 2u) || (axisH_u(value, axis).z >= 0.101));
}

vec2 df64_sub(vec2 a, vec2 b, float _fp64_g) {
  return df64_add(a, (-b), _fp64_g);
}

float wideWeight(vec2 value, vec3 levels, bool coarse) {
  float _fp64_g = texelFetch(_fp64, ivec2(0, 0), 0).x;
  vec2 multiple = df64_div(df64_settle(value, _fp64_g), df64_settle(wideGridSpacing(mix(levels.y, levels.x, coarse)), _fp64_g), _fp64_g);
  bool shared_ = df64_lt(df64_abs(df64_sub(multiple, df64_floor(df64_add(multiple, vec2(0.5, 0.0), _fp64_g), _fp64_g), _fp64_g)), vec2(0.0010000000474974513, -4.7497450417210985e-11));
  return mix(mix(levels.z, (1.0 - levels.z), coarse), 1.0, shared_);
}

vec3 wideNumberAt(vec2 pixel, vec2 anchor, vec2 value, float spacing, float align, float size, float halo, float plate) {
  float _cse0 = (pixel.x - anchor.x);
  float _cse1 = (anchor.y - pixel.y);
  vec2 delta = vec2(_cse0, _cse1);
  if ((((_cse1 < 0.0) || (_cse1 > (size * 1.5))) || (abs(_cse0) > (size * 16.0)))) {
    return vec3(0.0);
  }
  float _i6ret = 0.0;
  vec2 _cse2 = df64_abs(value);
  if ((df64_lt(_cse2, vec2((abs(spacing) * 1024.0), 0.0)) && df64_lt(_cse2, vec2(100000.0, 0.0)))) {
    _i6ret = numberPlate(delta, df64_narrow(value), spacing, align, size);
  } else {
    float _i6_width = wideNumberWidth(value, spacing, size);
    vec2 _i6_center = vec2((_i6_width * (0.5 - align)), (size * 0.76));
    vec2 _i6_half = vec2(((_i6_width * 0.5) + 3.5), ((size * 0.55) + 2.0));
    vec2 _i6_q = ((abs((delta - _i6_center)) - _i6_half) + vec2(3.0));
    float _i6_distance = ((length(max(_i6_q, vec2(0.0))) + min(max(_i6_q.x, _i6_q.y), 0.0)) - 3.0);
    float _i6_aa = ((1.0 / max(font.pixelRatio, 0.0001)) * 0.5);
    _i6ret = (1.0 - _smoothstep_f32((-_i6_aa), _i6_aa, _i6_distance));
  }
  return vec3(wideTickNumberLayers(delta, value, spacing, align, size, halo), (_i6ret * plate));
}

vec2 _flow53_fused(vec3 _flow44_input) {
  _flow53_fused_flow52_arg = PlotUniforms(u.resolution, u.plotCenter, u.plotSpan, u.plotRotation, u.rotationBasis, u.plotPan, u.plotBlend, u.appearance, u.decorations, u.labelStyle, u.decorationOpacity, u.model, u.inverseModel, u.axesModel, u.inverseAxesModel, u.sceneOpacity, u.cameraLens, u.plotCenterZ, u.probe, u.parameterFocusSeed, u.view3d, u.parameterBounds, u.parameterMode, u.curveQuality, u.curvePattern, u.curveTiles, u.surfaceBounds, u.surfaceDomainMode, u.surfaceRange, u.surfaceHeight, u.surfaceDepth, u.surfaceRender, u.surfaceFlags);
  vec2 _flow45_local = max(u.resolution, vec2(1.0));
  vec3 _sel12 = cameraPoint_flow53_fused_flow52_arg(_flow44_input);
  float _flow47_local = mix(u.cameraLens.y, (u.cameraLens.y - _sel12.z), (u.view3d == 2u));
  float _flow48_local = (1.0 / u.cameraLens.x);
  vec3 _flow49_local = _flow162_shared(_sel12.x, _flow45_local.x, _flow45_local.y, _sel12.y, _flow48_local, u.plotPan, _flow47_local, _flow45_local);
  return (_flow49_local.xy / max(_flow49_local.z, 0.101));
}

float axisParameter_u(vec2 pixel, vec3 axis) {
  vec3 origin = axisOriginH_u(axis);
  vec3 direction = _flow27_fused(axis);
  vec3 line = cross(origin, direction);
  vec2 foot = (pixel - ((line.xy * dot(line, vec3(pixel, 1.0))) / max(dot(line.xy, line.xy), 1e-20)));
  vec2 slope = (direction.xy - (foot * direction.z));
  return (dot(((foot * origin.z) - origin.xy), slope) / max(dot(slope, slope), 1e-20));
}

float axisField_u_cachedSpatialBackground_u_ray(vec2 pixel, vec3 axis) {
  vec3 origin = axisOriginH_u(axis);
  vec3 coefficients = cross(origin, _flow27_fused(axis));
  float magnitude = length(coefficients.xy);
  float distance_ = length((pixel - _flow53_fused(vec3(0.0))));
  distance_ = mix(distance_, (abs(dot(coefficients, vec3(pixel, 1.0))) / magnitude), (magnitude > 1e-12));
  float _sel2;
  if (axisVisible_u(axisParameter_u(pixel, axis), axis)) {
    _sel2 = distanceCoverage(distance_, u.appearance.x);
  } else {
    _sel2 = 0.0;
  }
  return _sel2;
}

vec2 _flow130_shared(vec2 _flow126_input, vec2 _flow127_input, vec2 _flow128_input, float _flow129_input) {
  return (((abs((fract(((_flow126_input / _flow127_input) + 0.5)) - 0.5)) * _flow127_input) / _flow128_input) * (1.0 / max(_flow129_input, 0.0001)));
}

float groundFieldNarrow_u_cachedSpatialBackground_u_ray(vec3 xLevels, vec3 zLevels) {
  vec2 _licm0 = vec2(xLevels.x, zLevels.x);
  vec2 _licm1 = vec2(xLevels.y, zLevels.y);
  float _licm2 = font.pixelRatio;
  float _licm3 = (1.0 / max(font.pixelRatio, 0.0001));
  float _licm4 = clamp(u.labelStyle.x, 0.5, 2.0);
  float _licm5 = u.appearance.y;
  float _cse0 = abs(cachedSpatialBackground_u_ray.direction.y);
  float denominator = mix(cachedSpatialBackground_u_ray.direction.y, mix(1e-8, -1e-8, (cachedSpatialBackground_u_ray.direction.y < 0.0)), (_cse0 < 1e-8));
  float depth = ((-cachedSpatialBackground_u_ray.origin.y) / denominator);
  vec2 ground = (cachedSpatialBackground_u_ray.origin + (cachedSpatialBackground_u_ray.direction * depth)).xz;
  vec2 gradient = max(vec2(length(vec2(dFdx(ground.x), dFdy(ground.x))), length(vec2(dFdx(ground.y), dFdy(ground.y)))), vec2(1e-20));
  float field = 0.0;
  vec2 _licm6 = vec2((12.0 / _licm4));
  vec2 _licm7 = vec2((28.0 / _licm4));
  for (int level = 0; (level < 2); level = (level + 1)) {
    bool _gv0 = (level == 0);
    vec2 spacing = mix(_licm1, _licm0, bvec2(_gv0));
    vec2 distance_ = _flow130_shared(ground, spacing, gradient, _licm2);
    vec2 separation = ((spacing / gradient) * _licm3);
    vec2 fade = _smoothstep_vec2(_licm6, _licm7, separation);
    vec2 nearest = (floor(((ground / spacing) + 0.5)) * spacing);
    vec2 _sel4;
    if (_gv0) {
      _sel4 = vec2(tickOpacity(nearest.x, xLevels), tickOpacity(nearest.y, zLevels));
    } else {
      _sel4 = vec2(coarseTickOpacity(nearest.x, xLevels), coarseTickOpacity(nearest.y, zLevels));
    }
    vec2 weights = _sel4;
    field = max(field, max(((distanceCoverage(distance_.x, _licm5) * fade.x) * weights.x), ((distanceCoverage(distance_.y, _licm5) * fade.y) * weights.y)));
  }
  return mix(0.0, (field * u.decorationOpacity.x), ((((u.view3d != 2u) || (depth >= 0.101)) && (_cse0 >= 1e-8)) && ((u.decorations & 1u) != 0u)));
}

bool df64_gt(vec2 a, vec2 b) {
  return ((a.x > b.x) || ((a.x == b.x) && (a.y > b.y)));
}

vec2 df64_max(vec2 a, vec2 b) {
  return mix(b, a, bvec2(df64_gt(a, b)));
}

vec3 _flow71_fused(vec3 _flow64_input) {
  vec4 _flow65_local = u.rotationBasis;
  float _flow66_local = ((_flow64_input.y * _flow65_local.w) + (_flow64_input.z * _flow65_local.z));
  float _flow67_local = (((-_flow64_input.y) * _flow65_local.z) + (_flow64_input.z * _flow65_local.w));
  vec3 _flow68_local = vec3(((_flow64_input.x * _flow65_local.y) - (_flow67_local * _flow65_local.x)), _flow66_local, ((_flow64_input.x * _flow65_local.x) + (_flow67_local * _flow65_local.y)));
  return (u.inverseModel * vec4((_flow68_local * vec3(u.plotSpan, max(u.plotSpan.x, u.plotSpan.y))), 0.0)).xyz;
}

vec2 df64_fract(vec2 a, float _fp64_g) {
  float _v0 = floor(a.x);
  bool _v1 = (_v0 == a.x);
  float _v2 = mix(a.x, a.y, _v1);
  float _v3 = mix(_v0, floor(a.y), _v1);
  vec2 _v4 = df64_quickTwoSum((-_v3), _v2, _fp64_g);
  return df64_quickTwoSum(_v4.x, (_v4.y + mix(a.y, (a.x - _v0), _v1)), _fp64_g);
}

vec2 _flow135_shared(vec2 _flow131_input, vec2 _flow132_input, vec2 _flow133_input, vec2 _flow134_input) {
  float _fp64_g = texelFetch(_fp64, ivec2(0, 0), 0).x;
  vec2 _cse0 = vec2(0.5, 0.0);
  return (vec2(df64_narrow(df64_fract(df64_add(df64_div(df64_settle(_flow131_input, _fp64_g), df64_settle(_flow132_input, _fp64_g), _fp64_g), _cse0, _fp64_g), _fp64_g)), df64_narrow(df64_fract(df64_add(df64_div(df64_settle(_flow133_input, _fp64_g), df64_settle(_flow134_input, _fp64_g), _fp64_g), _cse0, _fp64_g), _fp64_g))) - 0.5);
}

float groundField_u_cachedSpatialBackground_u_ray(vec2 uv, vec3 xLevels, vec3 zLevels) {
  float _fp64_g = texelFetch(_fp64, ivec2(0, 0), 0).x;
  vec2 _licm0 = vec2(xLevels.x, zLevels.x);
  vec2 _licm1 = vec2(xLevels.y, zLevels.y);
  float _licm2 = clamp(u.labelStyle.x, 0.5, 2.0);
  float _licm3 = u.appearance.y;
  vec2 _cse0 = vec2(u.axesOrigin.hi.x, u.axesOrigin.lo.x);
  vec2 _cse1 = vec2(u.axesOrigin.hi.y, u.axesOrigin.lo.y);
  vec2 _cse2 = vec2(u.axesOrigin.hi.z, u.axesOrigin.lo.z);
  if (df64_lt(df64_max(df64_max(df64_abs(_cse0), df64_abs(_cse1)), df64_abs(_cse2)), vec2((min(xLevels.x, zLevels.x) * 1024.0), 0.0))) {
    return groundFieldNarrow_u_cachedSpatialBackground_u_ray(xLevels, zLevels);
  }
  vec2 screen = ((uv - vec2(0.5)) - u.plotPan);
  vec2 size = max(u.resolution, vec2(1.0));
  vec2 xy = (vec2((screen.x * (size.x / size.y)), screen.y) * u.cameraLens.x);
  vec3 eye = mix(vec3((xy * u.cameraLens.y), u.cameraLens.y), vec3(0.0, 0.0, u.cameraLens.y), bvec3((u.view3d == 2u)));
  vec3 offset = _flow71_fused(eye);
  float _cse3 = abs(cachedSpatialBackground_u_ray.direction.y);
  float denominator = mix(cachedSpatialBackground_u_ray.direction.y, mix(1e-8, -1e-8, (cachedSpatialBackground_u_ray.direction.y < 0.0)), (_cse3 < 1e-8));
  vec2 depth = df64_div((-df64_add(_cse1, vec2(offset.y, 0.0), _fp64_g)), vec2(denominator, 0.0), _fp64_g);
  vec2 gx = df64_sum(df64_add(_cse0, vec2(offset.x, 0.0), _fp64_g), df64_product(vec2(cachedSpatialBackground_u_ray.direction.x, 0.0), depth, _fp64_g), _fp64_g);
  vec2 gz = df64_sum(df64_add(_cse2, vec2(offset.z, 0.0), _fp64_g), df64_product(vec2(cachedSpatialBackground_u_ray.direction.z, 0.0), depth, _fp64_g), _fp64_g);
  vec2 high = vec2(df64_narrow(gx), df64_narrow(gz));
  vec2 low = vec2(df64_narrow(df64_sub(gx, vec2(high.x, 0.0), _fp64_g)), df64_narrow(df64_sub(gz, vec2(high.y, 0.0), _fp64_g)));
  vec2 dx = (dFdx(high) + dFdx(low));
  vec2 dy = (dFdy(high) + dFdy(low));
  vec2 gradient = max(vec2(length(vec2(dx.x, dy.x)), length(vec2(dx.y, dy.y))), vec2(1e-20));
  float field = 0.0;
  float _cse4 = (1.0 / max(font.pixelRatio, 0.0001));
  vec2 _cse5 = vec2(0.5, 0.0);
  vec2 _licm4 = vec2((12.0 / _licm2));
  vec2 _licm5 = vec2((28.0 / _licm2));
  for (int level = 0; (level < 2); level = (level + 1)) {
    vec2 spacing = mix(_licm1, _licm0, bvec2((level == 0)));
    vec2 sx = wideGridSpacing(spacing.x);
    vec2 sz = wideGridSpacing(spacing.y);
    vec2 phase = _flow135_shared(gx, sx, gz, sz);
    vec2 distance_ = (((abs(phase) * spacing) / gradient) * _cse4);
    vec2 separation = ((spacing / gradient) * _cse4);
    vec2 fade = _smoothstep_vec2(_licm4, _licm5, separation);
    vec2 nx = df64_mul(df64_floor(df64_add(df64_div(gx, df64_settle(sx, _fp64_g), _fp64_g), _cse5, _fp64_g), _fp64_g), sx, _fp64_g);
    vec2 nz = df64_mul(df64_floor(df64_add(df64_div(gz, df64_settle(sz, _fp64_g), _fp64_g), _cse5, _fp64_g), _fp64_g), sz, _fp64_g);
    bool _lc0 = (level != 0);
    vec2 weights = vec2(wideWeight(nx, xLevels, _lc0), wideWeight(nz, zLevels, _lc0));
    field = max(field, max(((distanceCoverage(distance_.x, _licm3) * fade.x) * weights.x), ((distanceCoverage(distance_.y, _licm3) * fade.y) * weights.y)));
  }
  return mix(0.0, (field * u.decorationOpacity.x), ((((u.view3d != 2u) || df64_ge(depth, vec2(0.10100000351667404, -3.516674063064329e-9))) && (_cse3 >= 1e-8)) && ((u.decorations & 1u) != 0u)));
}

bool _flow148_shared(vec3 _flow143_input, vec2 _flow144_input, float _flow145_input, float _flow146_input, float _flow147_input) {
  return ((abs(dot(_flow143_input, vec3(_flow144_input, 1.0))) / _flow145_input) > (((_flow146_input * 6.0) + 12.0) + (1.0 / max(_flow147_input, 0.0001))));
}

bool _flow153_shared(vec2 _flow149_input, vec2 _flow150_input, float _flow151_input, float _flow152_input) {
  return all(lessThanEqual(abs((_flow149_input - _flow150_input)), vec2((((_flow151_input * 0.5) + 4.0) + (1.0 / max(_flow152_input, 0.0001))))));
}

vec4 cachedSpatialTicks_u(vec2 pixel, vec3 axis, int index) {
  float _fp64_g = texelFetch(_fp64, ivec2(0, 0), 0).x;
  int _licm0 = (index * 12);
  bool _licm1 = ((u.decorations & 2u) != 0u);
  bool _licm2 = (u.appearance.x > 0.0);
  float _licm3 = u.appearance.x;
  float _licm4 = font.pixelRatio;
  vec2 _licm5 = axisBase_u(axis);
  float _licm6 = u.labelStyle.y;
  float _licm7 = u.labelStyle.z;
  float _licm8 = u.decorationOpacity.y;
  vec2 size = max(u.resolution, vec2(1.0));
  float fontSize = u.appearance.w;
  vec3 axisLine = cross(axisOriginH_u(axis), _flow27_fused(axis));
  float magnitude = length(axisLine.xy);
  if (((magnitude <= 1e-12) || _flow148_shared(axisLine, pixel, magnitude, fontSize, _licm4))) {
    return vec4(0.0);
  }
  vec2 normal = (axisLine.xy / magnitude);
  float _gv0 = (-normal.x);
  vec2 tangent = vec2(normal.y, _gv0);
  float low = (min(0.0, (normal.y * size.x)) + min(0.0, (_gv0 * size.y)));
  float coordinate = ((dot(pixel, tangent) - low) / max(dot(abs(tangent), size), 1e-20));
  int column = clamp(_f2i(floor((coordinate * float(u.curveTiles.w)))), 0, (int(u.curveTiles.w) - 1));
  vec3 labels = vec3(0.0);
  float ticks = 0.0;
  float _cse0 = (1.0 / max(_licm4, 0.0001));
  float _licm9 = ((fontSize * 0.95) + 6.0);
  vec2 _licm10 = vec2(0.0, (fontSize * 0.65));
  for (int candidate = 0; (candidate < 6); candidate = (candidate + 1)) {
    int row = (_licm0 + (candidate * 2));
    vec4 location = uintBitsToFloat(texelFetch(spatialLabels, ivec2(column, row), int(0u)));
    vec2 at = location.xy;
    vec2 outward = location.zw;
    vec2 anchor = ((at + (outward * _licm9)) + _licm10);
    vec2 delta = (pixel - anchor);
    bool nearLabel = (((_licm1 && (abs(delta.x) <= (fontSize * 9.0))) && (delta.y >= ((((-fontSize) * 1.5) - 3.0) - _cse0))) && (delta.y <= (3.0 + _cse0)));
    bool nearTick = (_licm2 && _flow153_shared(pixel, at, _licm3, _licm4));
    if (((nearLabel == false) && (nearTick == false))) {
      continue;
    }
    vec4 style = uintBitsToFloat(texelFetch(spatialLabels, ivec2(column, (row + 1)), int(0u)));
    if ((nearTick && (style.z > 0.0))) {
      ticks = max(ticks, (tickMark(pixel, at, tangent, 3.0, _licm3) * style.z));
    }
    if ((nearLabel && (style.w > 0.0))) {
      labels = max(labels, ((wideNumberAt(pixel, anchor, df64_add(_licm5, vec2(style.x, 0.0), _fp64_g), style.y, 0.5, fontSize, _licm6, _licm7) * style.w) * _licm8));
    }
  }
  return vec4(ticks, labels);
}

PlotViewport CoordinateUniforms_as_PlotViewport_u() {
  return PlotViewport(u.resolution, u.plotCenter, u.plotSpan, u.plotRotation, u.rotationBasis, u.plotPan, u.plotBlend, u.appearance, u.decorations, u.labelStyle, u.decorationOpacity);
}

SpatialDecor cachedSpatialBackground_u(vec2 uv) {
  cachedSpatialBackground_u_licm0 = CoordinateUniforms_as_PlotViewport_u();
  float _licm1 = u.decorationOpacity.z;
  vec2 size = max(u.resolution, vec2(1.0));
  vec2 pixel = (uv * size);
  cachedSpatialBackground_u_ray = viewRay(uv, CoordinateUniforms_as_PlotUniforms_u());
  vec3 xLevels = uintBitsToFloat(texelFetch(spatialLabels, ivec2(0, 37), int(0u))).xyz;
  vec3 zLevels = uintBitsToFloat(texelFetch(spatialLabels, ivec2(2, 37), int(0u))).xyz;
  float grid = groundField_u_cachedSpatialBackground_u_ray(uv, xLevels, zLevels);
  vec3 _cse0 = vec3(1.0, 0.0, 0.0);
  vec4 xTicks = cachedSpatialTicks_u(pixel, _cse0, 0);
  vec3 _cse1 = vec3(0.0, 1.0, 0.0);
  vec4 yTicks = cachedSpatialTicks_u(pixel, _cse1, 1);
  vec3 _cse2 = vec3(0.0, 0.0, 1.0);
  vec4 zTicks = cachedSpatialTicks_u(pixel, _cse2, 2);
  vec3 labels = max(max(xTicks.yzw, yTicks.yzw), zTicks.yzw);
  vec3 _cse3 = vec3(0.965, 0.973, 0.985);
  vec3 color = mix(_cse3, vec3(0.8, 0.82, 0.85), (grid * 0.65));
  color = mix(color, vec3(0.67, 0.28, 0.25), axisField_u_cachedSpatialBackground_u_ray(pixel, _cse0));
  color = mix(color, vec3(0.23, 0.47, 0.3), axisField_u_cachedSpatialBackground_u_ray(pixel, _cse1));
  color = mix(color, vec3(0.4, 0.35, 0.62), axisField_u_cachedSpatialBackground_u_ray(pixel, _cse2));
  color = mix(color, vec3(0.25, 0.29, 0.35), max(max(xTicks.x, yTicks.x), zTicks.x));
  if (((u.decorations & 4u) != 0u)) {
    for (int index = 0; (index < 3); index = (index + 1)) {
      vec4 name = uintBitsToFloat(texelFetch(spatialLabels, ivec2(index, 36), int(0u)));
      if ((name.w > 0.0)) {
        labels = max(labels, (axisLabel_cachedSpatialBackground_u_licm0(pixel, name.xy, _f2i(name.z)) * _licm1));
      }
    }
  }
  return SpatialDecor(mix(_cse3, color, u.sceneOpacity.x), (labels * u.sceneOpacity.x));
}
in vec2 uv;
layout(location = 0) out vec4 _ret;

void main() {
  _ret = vec4(cachedSpatialBackground_u(uv).color, 1.0);
}
`,blocks:{u:"u_block_",font:"font_block_"},samplers:{spatialLabels:null,glyphAtlas:null,_fp64:null}},drawLabels:{fragment:`#version 300 es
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

struct WideNumberFormat {
  vec2 value;
  bool negative;
  bool scientific;
  int decimals;
  int digits;
  int exponent;
  int length;
};

struct DF64Vec3 {
  vec3 hi;
  vec3 lo;
};

struct CoordinateUniforms {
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
  DF64Vec3 axesOrigin;
};

struct _spec7_result {
  vec3 labels;
};
PlotViewport _spec6_cachedSpatialBackground_u_licm0;
ViewRay _spec6_cachedSpatialBackground_u_ray;
PlotUniforms _flow9_fused_flow8_arg;
PlotUniforms _flow27_fused_flow26_arg;
PlotUniforms _flow53_fused_flow52_arg;
layout(std140) uniform u_block_ {
  CoordinateUniforms u;
};

uniform usampler2D spatialLabels;

uniform sampler2D glyphAtlas;

layout(std140) uniform font_block_ {
  FontUniforms font;
};

uniform highp sampler2D _fp64;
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

vec3 axisLabel_spec6_cachedSpatialBackground_u_licm0(vec2 pixel, vec2 at, int code) {
  if (any(greaterThan(abs((pixel - at)), vec2((((_spec6_cachedSpatialBackground_u_licm0.appearance.w * 1.5) + 4.0) + (1.0 / max(font.pixelRatio, 0.0001))))))) {
    return vec3(0.0);
  }
  vec2 local = vec2((pixel.x - at.x), ((at.y - pixel.y) + (_spec6_cachedSpatialBackground_u_licm0.appearance.w * 0.75)));
  return vec3(glyphLayers((local + vec2((_spec6_cachedSpatialBackground_u_licm0.appearance.w * 0.42), 0.0)), code, _spec6_cachedSpatialBackground_u_licm0.appearance.w, _spec6_cachedSpatialBackground_u_licm0.labelStyle.y), (numberPlate(local, 0.0, 1.0, 0.5, _spec6_cachedSpatialBackground_u_licm0.appearance.w) * _spec6_cachedSpatialBackground_u_licm0.labelStyle.z));
}

float distanceCoverage(float distance_, float width) {
  if ((width <= 0.0)) {
    return 0.0;
  }
  float aa = ((1.0 / max(font.pixelRatio, 0.0001)) * 0.5);
  float _cse0 = (width * 0.5);
  return (1.0 - _smoothstep_f32(max(0.0, (_cse0 - aa)), (_cse0 + aa), distance_));
}

vec3 basisVector_flow27_fused_flow26_arg(vec3 p) {
  vec2 span = max(_flow27_fused_flow26_arg.plotSpan, vec2(0.00001));
  vec3 q = (p / vec3(span, max(span.x, span.y)));
  vec4 basis = _flow27_fused_flow26_arg.rotationBasis;
  float horizontal = ((q.x * basis.y) + (q.z * basis.x));
  float depth = (((-q.x) * basis.x) + (q.z * basis.y));
  return vec3(horizontal, ((q.y * basis.w) - (depth * basis.z)), ((q.y * basis.z) + (depth * basis.w)));
}

vec3 basisVector_flow53_fused_flow52_arg(vec3 p) {
  vec2 span = max(_flow53_fused_flow52_arg.plotSpan, vec2(0.00001));
  vec3 q = (p / vec3(span, max(span.x, span.y)));
  vec4 basis = _flow53_fused_flow52_arg.rotationBasis;
  float horizontal = ((q.x * basis.y) + (q.z * basis.x));
  float depth = (((-q.x) * basis.x) + (q.z * basis.y));
  return vec3(horizontal, ((q.y * basis.w) - (depth * basis.z)), ((q.y * basis.z) + (depth * basis.w)));
}

vec3 basisVector_flow9_fused_flow8_arg(vec3 p) {
  vec2 span = max(_flow9_fused_flow8_arg.plotSpan, vec2(0.00001));
  vec3 q = (p / vec3(span, max(span.x, span.y)));
  vec4 basis = _flow9_fused_flow8_arg.rotationBasis;
  float horizontal = ((q.x * basis.y) + (q.z * basis.x));
  float depth = (((-q.x) * basis.x) + (q.z * basis.y));
  return vec3(horizontal, ((q.y * basis.w) - (depth * basis.z)), ((q.y * basis.z) + (depth * basis.w)));
}

vec3 cameraPoint_flow53_fused_flow52_arg(vec3 p) {
  return basisVector_flow53_fused_flow52_arg(((_flow53_fused_flow52_arg.model * vec4(p, 1.0)).xyz - vec3(_flow53_fused_flow52_arg.plotCenter, _flow53_fused_flow52_arg.plotCenterZ)));
}

vec3 cameraVector_flow27_fused_flow26_arg(vec3 p) {
  return basisVector_flow27_fused_flow26_arg((_flow27_fused_flow26_arg.model * vec4(p, 0.0)).xyz);
}

vec3 inverseCamera(vec3 p, PlotUniforms plot_u_6) {
  vec4 basis = plot_u_6.rotationBasis;
  float y = ((p.y * basis.w) + (p.z * basis.z));
  float depth = (((-p.y) * basis.z) + (p.z * basis.w));
  vec3 q = vec3(((p.x * basis.y) - (depth * basis.x)), y, ((p.x * basis.x) + (depth * basis.y)));
  return (plot_u_6.inverseModel * vec4((q * vec3(plot_u_6.plotSpan, max(plot_u_6.plotSpan.x, plot_u_6.plotSpan.y))), 0.0)).xyz;
}

ViewRay viewRay(vec2 uv, PlotUniforms plot_u_9) {
  vec2 screen = ((uv - vec2(0.5)) - plot_u_9.plotPan);
  vec2 size = max(plot_u_9.resolution, vec2(1.0));
  vec2 cameraXY = (vec2((screen.x * (size.x / size.y)), screen.y) * plot_u_9.cameraLens.x);
  bool _cse0 = (plot_u_9.view3d == 2u);
  vec3 origin = mix(vec3((cameraXY * plot_u_9.cameraLens.y), plot_u_9.cameraLens.y), vec3(0.0, 0.0, plot_u_9.cameraLens.y), bvec3(_cse0));
  vec3 direction = mix(vec3(0.0, 0.0, -1.0), vec3(cameraXY, -1.0), bvec3(_cse0));
  return ViewRay((inverseCamera(origin, plot_u_9) + (plot_u_9.inverseModel * vec4(plot_u_9.plotCenter, plot_u_9.plotCenterZ, 1.0)).xyz), inverseCamera(direction, plot_u_9));
}

vec2 df64_split(float a, float _fp64_g) {
  float _v0 = uintBitsToFloat((floatBitsToUint(a) & 4294963200u));
  float _v1 = ((a * _fp64_g) - _v0);
  return vec2(_v0, _v1);
}

vec2 df64_twoProd(float a, float b, float _fp64_g) {
  uint _v0 = max(min((floatBitsToUint(a) & 2139095040u), 2122317824u), 8388608u);
  uint _v1 = (2130706432u - _v0);
  float _v2 = uintBitsToFloat(_v1);
  float _v3 = uintBitsToFloat(_v0);
  float _v4 = (a * _v2);
  float _v5 = (b * _v3);
  float _v6 = df64_split(_v5, _fp64_g).y;
  float _v7 = (_v4 * _v5);
  vec2 _v8 = df64_split(_v4, _fp64_g);
  float _v9 = (_v5 - _v6);
  float _v10 = (((((_v8.x * _v9) - _v7) + (_v8.x * _v6)) + (_v8.y * _v9)) + (_v8.y * _v6));
  return vec2(_v7, _v10);
}

vec2 df64_quickTwoSum(float a, float b, float _fp64_g) {
  float _v0 = ((a + b) * _fp64_g);
  float _v1 = (b - ((_v0 - a) * _fp64_g));
  return vec2(_v0, _v1);
}

vec2 df64_mul(vec2 a, vec2 b, float _fp64_g) {
  vec2 _v0 = df64_twoProd(a.x, b.x, _fp64_g);
  vec2 _v1 = df64_quickTwoSum(_v0.x, (_v0.y + (a.x * b.y)), _fp64_g);
  vec2 _v2 = df64_quickTwoSum(_v1.x, (_v1.y + (a.y * b.x)), _fp64_g);
  return mix(vec2((_v0.x * 2.0), 0.0), _v2, bvec2(((floatBitsToUint(_v2.x) & 2147483647u) < 2139095040u)));
}

vec2 df64_twoSum(float a, float b, float _fp64_g) {
  float _v0 = (a + b);
  float _v1 = (((_v0 * _fp64_g) - a) * _fp64_g);
  float _v2 = (((a - ((_v0 - _v1) * _fp64_g)) * _fp64_g) + (b - _v1));
  return vec2(_v0, _v2);
}

float df64_lessPair(float a, vec2 b, float _fp64_g) {
  return (((a - b.x) * _fp64_g) - b.y);
}

vec2 df64_div(vec2 a, vec2 b, float _fp64_g) {
  uint _v0 = max(min((floatBitsToUint(a.x) & 2139095040u), 2122317824u), 8388608u);
  uint _v1 = max(min((floatBitsToUint(b.x) & 2139095040u), 2122317824u), 8388608u);
  uint _v2 = (2130706432u - _v1);
  uint _v3 = (_v0 + _v2);
  uint _v4 = ((_v3 >> 1u) & 2139095040u);
  uint _v5 = (2130706432u - _v0);
  float _v6 = uintBitsToFloat(_v4);
  float _v7 = uintBitsToFloat((_v3 - _v4));
  vec2 _v8 = (a * uintBitsToFloat(_v5));
  vec2 _v9 = (b * uintBitsToFloat(_v2));
  float _v10 = (_fp64_g / _v9.x);
  vec2 _v11 = df64_split(_v9.x, _fp64_g);
  float _v12 = (_v8.x * _v10);
  float _v13 = (_v12 * _v9.x);
  vec2 _v14 = df64_split(_v12, _fp64_g);
  float _v15 = (((((_v14.x * _v11.x) - _v13) + (_v14.x * _v11.y)) + (_v14.y * _v11.x)) + (_v14.y * _v11.y));
  vec2 _v17 = df64_twoSum(((_v8.x - _v13) * _fp64_g), (-_v15), _fp64_g);
  float _v18 = ((_v12 + ((_v17.x + (_v8.y - (_v12 * _v9.y))) * _v10)) * _fp64_g);
  float _v19 = ((_v18 - _v12) * _fp64_g);
  vec2 _v20 = df64_twoSum(_v17.x, (_v8.y - (_v18 * _v9.y)), _fp64_g);
  float _v21 = ((((_v20.x - (_v19 * _v11.x)) * _fp64_g) - (_v19 * _v11.y)) * _fp64_g);
  float _v22 = (_v17.y + _v20.y);
  float _v23 = ((_v21 + _v22) * _v10);
  float _v24 = (_v23 * _v9.x);
  vec2 _v25 = df64_split(_v23, _fp64_g);
  float _v26 = (((((_v25.x * _v11.x) - _v24) + (_v25.x * _v11.y)) + (_v25.y * _v11.x)) + (_v25.y * _v11.y));
  vec2 _v27 = ((df64_quickTwoSum(_v18, (_v23 + (((df64_lessPair(_v21, vec2(_v24, _v26), _fp64_g) + _v22) - (_v23 * _v9.y)) * _v10)), _fp64_g) * _v6) * _v7);
  return mix(vec2((((_v12 * 2.0) * _v6) * _v7), 0.0), _v27, bvec2(((floatBitsToUint(_v27.x) & 2147483647u) < 2139095040u)));
}

vec2 widePower(int exponent) {
  float _fp64_g = texelFetch(_fp64, ivec2(0, 0), 0).x;
  int _licm0 = min(abs(exponent), 32);
  vec2 _licm1 = vec2(10.0, 0.0);
  vec2 _cse0 = vec2(1.0, 0.0);
  vec2 value = _cse0;
  for (int i = 0; (i < _licm0); i = (i + 1)) {
    value = df64_mul(value, _licm1, _fp64_g);
  }
  vec2 _sel0;
  if ((exponent < 0)) {
    _sel0 = df64_div(_cse0, value, _fp64_g);
  } else {
    _sel0 = value;
  }
  return _sel0;
}

vec2 wideGridSpacing(float step_) {
  float _fp64_g = texelFetch(_fp64, ivec2(0, 0), 0).x;
  int exponent = _f2i(floor((log2(max(step_, 1e-30)) / 3.321928094887362)));
  float multiplier = roundEven((step_ / pow(10.0, float(exponent))));
  return df64_mul(vec2(multiplier, 0.0), widePower(exponent), _fp64_g);
}

vec2 df64_floor(vec2 a, float _fp64_g) {
  float _v0 = floor(a.x);
  vec2 _sel13;
  if (((_v0 == a.x) && ((floatBitsToUint(_v0) & 2147483647u) < 2139095040u))) {
    _sel13 = df64_quickTwoSum(_v0, floor(a.y), _fp64_g);
  } else {
    _sel13 = vec2(_v0, 0.0);
  }
  return _sel13;
}

vec2 df64_addInRange(vec2 a, vec2 b, float _fp64_g) {
  vec2 _v0 = df64_twoSum(a.x, b.x, _fp64_g);
  vec2 _v1 = df64_twoSum(a.y, b.y, _fp64_g);
  vec2 _v2 = df64_quickTwoSum(_v0.x, (_v0.y + _v1.x), _fp64_g);
  return df64_quickTwoSum(_v2.x, (_v2.y + _v1.y), _fp64_g);
}

vec2 df64_add(vec2 a, vec2 b, float _fp64_g) {
  vec2 _v0 = df64_addInRange(a, b, _fp64_g);
  return mix(vec2(((a.x + b.x) * 1.0000001192092896), 0.0), _v0, bvec2(((floatBitsToUint(_v0.x) & 2147483647u) < 2139095040u)));
}

vec2 df64_settle(vec2 a, float _fp64_g) {
  float _cse0 = uintBitsToFloat(floatBitsToUint(0.0));
  vec2 _v0 = df64_addInRange(a, vec2(_cse0, _cse0), _fp64_g);
  return mix(vec2(a.x, 0.0), _v0, bvec2(((floatBitsToUint(_v0.x) & 2147483647u) < 2139095040u)));
}

float df64_narrow(vec2 a) {
  return (a.x + a.y);
}

vec2 df64_sum(vec2 a, vec2 b, float _fp64_g) {
  vec2 _v0 = df64_twoSum(a.x, b.x, _fp64_g);
  vec2 _v1 = df64_quickTwoSum(_v0.x, (_v0.y + (a.y + b.y)), _fp64_g);
  return mix(vec2((_v0.x * 1.0000001192092896), 0.0), _v1, bvec2(((floatBitsToUint(_v1.x) & 2147483647u) < 2139095040u)));
}

vec2 df64_difference(vec2 a, vec2 b, float _fp64_g) {
  return df64_sum(a, (-b), _fp64_g);
}

vec2 df64_product(vec2 a, vec2 b, float _fp64_g) {
  vec2 _v0 = df64_twoProd(a.x, b.x, _fp64_g);
  return vec2(_v0.x, ((_v0.y + (((a.x * b.y) + (a.y * b.x)) * _fp64_g)) * _fp64_g));
}

int wideDigit(vec2 value, int exponent) {
  float _fp64_g = texelFetch(_fp64, ivec2(0, 0), 0).x;
  vec2 _cse0 = vec2(0.25, 0.0);
  vec2 integer = df64_floor(df64_div(df64_add(value, _cse0, _fp64_g), df64_settle(widePower(exponent), _fp64_g), _fp64_g), _fp64_g);
  vec2 _cse1 = vec2(10.0, 0.0);
  return _f2i(df64_narrow(df64_difference(integer, df64_product(df64_floor(df64_div(df64_add(integer, _cse0, _fp64_g), _cse1, _fp64_g), _fp64_g), _cse1, _fp64_g), _fp64_g)));
}

bool df64_lt(vec2 a, vec2 b) {
  return ((a.x < b.x) || ((a.x == b.x) && (a.y < b.y)));
}

vec2 df64_abs(vec2 a) {
  return vec2(abs(a.x), mix(a.y, (-a.y), (a.x < 0.0)));
}

bool df64_ge(vec2 a, vec2 b) {
  return ((a.x > b.x) || ((a.x == b.x) && (a.y >= b.y)));
}

WideNumberFormat wideNumberFormat(vec2 input_, float spacing) {
  float _fp64_g = texelFetch(_fp64, ivec2(0, 0), 0).x;
  vec2 _licm0 = vec2(0.009999999776482582, 2.2351741291171123e-10);
  float _cse4 = abs(spacing);
  vec2 value = mix(input_, vec2(0.0, 0.0), bvec2(df64_lt(df64_abs(input_), vec2((_cse4 * 0.0001), 0.0))));
  vec2 magnitude = df64_settle(df64_abs(value), _fp64_g);
  int exponent = _f2i(floor((log2(max(df64_narrow(magnitude), 1e-30)) / 3.321928094887362)));
  bool _gv0 = (magnitude.x > 0.0);
  bool _ifc0 = (_gv0 && df64_lt(magnitude, widePower(exponent)));
  exponent = (_ifc0 ? (exponent - 1) : exponent);
  bool _ifc1 = df64_ge(magnitude, widePower((exponent + 1)));
  exponent = (_ifc1 ? (exponent + 1) : exponent);
  bool scientific = (_gv0 && ((exponent >= 12) || (exponent < -3)));
  float _cse0 = log2(max(_cse4, 1e-30));
  int decimals = _f2i(clamp(ceil(((-_cse0) / 3.321928094887362)), 0.0, 12.0));
  decimals = ((scientific == false) ? min(decimals, max(0, (12 - exponent))) : decimals);
  int digits = 1;
  vec2 _cse1 = vec2(0.5, 0.0);
  vec2 _cse2 = vec2(10.0, 0.0);
  vec2 _cse3 = vec2(0.25, 0.0);
  if (scientific) {
    decimals = _f2i(clamp(ceil((float(exponent) - (_cse0 / 3.321928094887362))), 0.0, 12.0));
    vec2 scale = widePower(decimals);
    magnitude = df64_floor(df64_sum(df64_product(df64_div(magnitude, df64_settle(widePower(exponent), _fp64_g), _fp64_g), scale, _fp64_g), _cse1, _fp64_g), _fp64_g);
    if (df64_ge(magnitude, df64_mul(_cse2, scale, _fp64_g))) {
      magnitude = df64_settle(scale, _fp64_g);
      exponent = (exponent + 1);
    }
  } else {
    vec2 _gv1 = widePower(decimals);
    magnitude = df64_floor(df64_sum(df64_product(magnitude, _gv1, _fp64_g), _cse1, _fp64_g), _fp64_g);
    vec2 integral = df64_floor(df64_div(df64_add(magnitude, _cse3, _fp64_g), df64_settle(_gv1, _fp64_g), _fp64_g), _fp64_g);
    digits = max(1, (exponent + 1));
    bool _ifc2 = df64_ge(integral, widePower(digits));
    digits = (_ifc2 ? (digits + 1) : digits);
    bool _ifc3 = ((digits > 1) && df64_lt(integral, widePower((digits - 1))));
    digits = (_ifc3 ? (digits - 1) : digits);
  }
  for (int i = 0; (i < 13); i = (i + 1)) {
    if (((decimals > 0) && df64_lt(df64_abs(df64_difference(magnitude, df64_product(df64_floor(df64_div(df64_add(magnitude, _cse3, _fp64_g), _cse2, _fp64_g), _fp64_g), _cse2, _fp64_g), _fp64_g)), _licm0))) {
      magnitude = df64_floor(df64_div(df64_add(magnitude, _cse3, _fp64_g), _cse2, _fp64_g), _fp64_g);
      decimals -= 1;
    }
  }
  bool negative = (value.x < 0.0);
  int length_ = (scientific ? ((5 + ((decimals > 0) ? (1 + decimals) : 0)) + (negative ? 1 : 0)) : ((digits + ((decimals > 0) ? (1 + decimals) : 0)) + (negative ? 1 : 0)));
  return WideNumberFormat(magnitude, negative, scientific, decimals, digits, exponent, length_);
}

vec2 wideTickNumberLayers(vec2 p, vec2 value, float spacing, float align, float fontSize, float halo) {
  vec2 _cse0 = df64_abs(value);
  if ((df64_lt(_cse0, vec2((abs(spacing) * 1024.0), 0.0)) && df64_lt(_cse0, vec2(100000.0, 0.0)))) {
    return tickNumberLayers(p, df64_narrow(value), spacing, align, fontSize, halo);
  }
  WideNumberFormat n = wideNumberFormat(value, spacing);
  float advance = (fontSize * 0.625);
  vec2 offset = (p + vec2(((float(n.length) * advance) * align), 0.0));
  vec2 _cse1 = vec2(0.0);
  if (((offset.y < 0.0) || (offset.y > (fontSize * 1.5)))) {
    return _cse1;
  }
  int column = _f2i(floor((offset.x / advance)));
  float atlasBearing = (fontSize * 0.125);
  vec2 coverage = _cse1;
  for (int neighbor = -1; (neighbor <= 1); neighbor = (neighbor + 1)) {
    int index = (column + neighbor);
    if (((index >= 0) && (index < n.length))) {
      vec2 local = vec2(((offset.x - (float(index) * advance)) + atlasBearing), offset.y);
      int _i5ret = 0;
      int _i5_i = index;
      if ((n.negative && (_i5_i == 0))) {
        _i5ret = 45;
      } else {
        _i5_i = (_i5_i - (n.negative ? 1 : 0));
        if (n.scientific) {
          bool _gv0 = (n.decimals > 0);
          int _i5_mantissaLength = (1 + (_gv0 ? (1 + n.decimals) : 0));
          if ((_i5_i < _i5_mantissaLength)) {
            if ((_gv0 && (_i5_i == 1))) {
              _i5ret = 46;
            } else {
              int _i5_digit = (_i5_i - ((_i5_i > 1) ? 1 : 0));
              _i5ret = (48 + wideDigit(n.value, (n.decimals - _i5_digit)));
            }
          } else {
            int _i5_suffix = (_i5_i - _i5_mantissaLength);
            if ((_i5_suffix == 0)) {
              _i5ret = 101;
            } else {
              if ((_i5_suffix == 1)) {
                _i5ret = ((n.exponent < 0) ? 45 : 43);
              } else {
                _i5ret = ((_i5_suffix == 2) ? (48 + (abs(n.exponent) / 10)) : (48 + _irem(abs(n.exponent), 10)));
              }
            }
          }
        } else {
          if (((n.decimals > 0) && (_i5_i == n.digits))) {
            _i5ret = 46;
          } else {
            int _i5_digit_1 = (_i5_i - ((_i5_i > n.digits) ? 1 : 0));
            _i5ret = (48 + wideDigit(n.value, (((n.digits + n.decimals) - _i5_digit_1) - 1)));
          }
        }
      }
      coverage = max(coverage, glyphLayers(local, _i5ret, fontSize, halo));
    }
  }
  return coverage;
}

float wideNumberWidth(vec2 value, float spacing, float size) {
  vec2 _cse0 = df64_abs(value);
  if ((df64_lt(_cse0, vec2((abs(spacing) * 1024.0), 0.0)) && df64_lt(_cse0, vec2(100000.0, 0.0)))) {
    return numberWidth(df64_narrow(value), spacing, size);
  }
  return ((float(wideNumberFormat(value, spacing).length) * size) * 0.625);
}

vec2 axisBase_u(vec3 axis) {
  float _fp64_g = texelFetch(_fp64, ivec2(0, 0), 0).x;
  return df64_sum(df64_sum(df64_product(vec2(u.axesOrigin.hi.x, u.axesOrigin.lo.x), vec2(axis.x, 0.0), _fp64_g), df64_product(vec2(u.axesOrigin.hi.y, u.axesOrigin.lo.y), vec2(axis.y, 0.0), _fp64_g), _fp64_g), df64_product(vec2(u.axesOrigin.hi.z, u.axesOrigin.lo.z), vec2(axis.z, 0.0), _fp64_g), _fp64_g);
}

PlotUniforms CoordinateUniforms_as_PlotUniforms_u() {
  return PlotUniforms(u.resolution, u.plotCenter, u.plotSpan, u.plotRotation, u.rotationBasis, u.plotPan, u.plotBlend, u.appearance, u.decorations, u.labelStyle, u.decorationOpacity, u.model, u.inverseModel, u.axesModel, u.inverseAxesModel, u.sceneOpacity, u.cameraLens, u.plotCenterZ, u.probe, u.parameterFocusSeed, u.view3d, u.parameterBounds, u.parameterMode, u.curveQuality, u.curvePattern, u.curveTiles, u.surfaceBounds, u.surfaceDomainMode, u.surfaceRange, u.surfaceHeight, u.surfaceDepth, u.surfaceRender, u.surfaceFlags);
}

vec3 _flow125_shared(vec2 _flow119_input, float _flow120_input, vec2 _flow121_input, float _flow122_input, vec2 _flow123_input, float _flow124_input) {
  return vec3((df64_narrow((-_flow119_input)) * (1.0 - _flow120_input)), (df64_narrow((-_flow121_input)) * (1.0 - _flow122_input)), (df64_narrow((-_flow123_input)) * (1.0 - _flow124_input)));
}

vec3 _flow9_fused(vec3 _flow6_input) {
  _flow9_fused_flow8_arg = PlotUniforms(u.resolution, u.plotCenter, u.plotSpan, u.plotRotation, u.rotationBasis, u.plotPan, u.plotBlend, u.appearance, u.decorations, u.labelStyle, u.decorationOpacity, u.model, u.inverseModel, u.axesModel, u.inverseAxesModel, u.sceneOpacity, u.cameraLens, u.plotCenterZ, u.probe, u.parameterFocusSeed, u.view3d, u.parameterBounds, u.parameterMode, u.curveQuality, u.curvePattern, u.curveTiles, u.surfaceBounds, u.surfaceDomainMode, u.surfaceRange, u.surfaceHeight, u.surfaceDepth, u.surfaceRender, u.surfaceFlags);
  return basisVector_flow9_fused_flow8_arg((u.model * vec4(_flow6_input, 0.0)).xyz);
}

vec3 axisOriginH_u(vec3 axis) {
  vec3 local = _flow125_shared(vec2(u.axesOrigin.hi.x, u.axesOrigin.lo.x), axis.x, vec2(u.axesOrigin.hi.y, u.axesOrigin.lo.y), axis.y, vec2(u.axesOrigin.hi.z, u.axesOrigin.lo.z), axis.z);
  vec3 camera = _flow9_fused(local);
  vec2 size = max(u.resolution, vec2(1.0));
  float w = mix(u.cameraLens.y, (u.cameraLens.y - camera.z), (u.view3d == 2u));
  return vec3((((vec2((camera.x / (size.x / size.y)), camera.y) / u.cameraLens.x) + ((vec2(0.5) + u.plotPan) * w)) * size), w);
}

vec3 _flow162_shared(float _flow154_input, float _flow155_input, float _flow156_input, float _flow157_input, float _flow158_input, vec2 _flow159_input, float _flow160_input, vec2 _flow161_input) {
  return vec3((((vec2((_flow154_input / (_flow155_input / _flow156_input)), _flow157_input) * _flow158_input) + ((vec2(0.5) + _flow159_input) * _flow160_input)) * _flow161_input), _flow160_input);
}

vec3 _flow27_fused(vec3 _flow20_input) {
  _flow27_fused_flow26_arg = PlotUniforms(u.resolution, u.plotCenter, u.plotSpan, u.plotRotation, u.rotationBasis, u.plotPan, u.plotBlend, u.appearance, u.decorations, u.labelStyle, u.decorationOpacity, u.model, u.inverseModel, u.axesModel, u.inverseAxesModel, u.sceneOpacity, u.cameraLens, u.plotCenterZ, u.probe, u.parameterFocusSeed, u.view3d, u.parameterBounds, u.parameterMode, u.curveQuality, u.curvePattern, u.curveTiles, u.surfaceBounds, u.surfaceDomainMode, u.surfaceRange, u.surfaceHeight, u.surfaceDepth, u.surfaceRender, u.surfaceFlags);
  vec2 _flow21_local = max(u.resolution, vec2(1.0));
  vec3 _sel10 = cameraVector_flow27_fused_flow26_arg(_flow20_input);
  float _flow23_local = mix(0.0, (-_sel10.z), (u.view3d == 2u));
  float _flow24_local = (1.0 / u.cameraLens.x);
  return _flow162_shared(_sel10.x, _flow21_local.x, _flow21_local.y, _sel10.y, _flow24_local, u.plotPan, _flow23_local, _flow21_local);
}

vec3 axisH_u(float value, vec3 axis) {
  return (axisOriginH_u(axis) + (_flow27_fused(axis) * value));
}

bool axisVisible_u(float value, vec3 axis) {
  return ((u.view3d != 2u) || (axisH_u(value, axis).z >= 0.101));
}

vec2 df64_sub(vec2 a, vec2 b, float _fp64_g) {
  return df64_add(a, (-b), _fp64_g);
}

float wideWeight(vec2 value, vec3 levels, bool coarse) {
  float _fp64_g = texelFetch(_fp64, ivec2(0, 0), 0).x;
  vec2 multiple = df64_div(df64_settle(value, _fp64_g), df64_settle(wideGridSpacing(mix(levels.y, levels.x, coarse)), _fp64_g), _fp64_g);
  bool shared_ = df64_lt(df64_abs(df64_sub(multiple, df64_floor(df64_add(multiple, vec2(0.5, 0.0), _fp64_g), _fp64_g), _fp64_g)), vec2(0.0010000000474974513, -4.7497450417210985e-11));
  return mix(mix(levels.z, (1.0 - levels.z), coarse), 1.0, shared_);
}

vec3 wideNumberAt(vec2 pixel, vec2 anchor, vec2 value, float spacing, float align, float size, float halo, float plate) {
  float _cse0 = (pixel.x - anchor.x);
  float _cse1 = (anchor.y - pixel.y);
  vec2 delta = vec2(_cse0, _cse1);
  if ((((_cse1 < 0.0) || (_cse1 > (size * 1.5))) || (abs(_cse0) > (size * 16.0)))) {
    return vec3(0.0);
  }
  float _i6ret = 0.0;
  vec2 _cse2 = df64_abs(value);
  if ((df64_lt(_cse2, vec2((abs(spacing) * 1024.0), 0.0)) && df64_lt(_cse2, vec2(100000.0, 0.0)))) {
    _i6ret = numberPlate(delta, df64_narrow(value), spacing, align, size);
  } else {
    float _i6_width = wideNumberWidth(value, spacing, size);
    vec2 _i6_center = vec2((_i6_width * (0.5 - align)), (size * 0.76));
    vec2 _i6_half = vec2(((_i6_width * 0.5) + 3.5), ((size * 0.55) + 2.0));
    vec2 _i6_q = ((abs((delta - _i6_center)) - _i6_half) + vec2(3.0));
    float _i6_distance = ((length(max(_i6_q, vec2(0.0))) + min(max(_i6_q.x, _i6_q.y), 0.0)) - 3.0);
    float _i6_aa = ((1.0 / max(font.pixelRatio, 0.0001)) * 0.5);
    _i6ret = (1.0 - _smoothstep_f32((-_i6_aa), _i6_aa, _i6_distance));
  }
  return vec3(wideTickNumberLayers(delta, value, spacing, align, size, halo), (_i6ret * plate));
}

vec2 _flow53_fused(vec3 _flow44_input) {
  _flow53_fused_flow52_arg = PlotUniforms(u.resolution, u.plotCenter, u.plotSpan, u.plotRotation, u.rotationBasis, u.plotPan, u.plotBlend, u.appearance, u.decorations, u.labelStyle, u.decorationOpacity, u.model, u.inverseModel, u.axesModel, u.inverseAxesModel, u.sceneOpacity, u.cameraLens, u.plotCenterZ, u.probe, u.parameterFocusSeed, u.view3d, u.parameterBounds, u.parameterMode, u.curveQuality, u.curvePattern, u.curveTiles, u.surfaceBounds, u.surfaceDomainMode, u.surfaceRange, u.surfaceHeight, u.surfaceDepth, u.surfaceRender, u.surfaceFlags);
  vec2 _flow45_local = max(u.resolution, vec2(1.0));
  vec3 _sel12 = cameraPoint_flow53_fused_flow52_arg(_flow44_input);
  float _flow47_local = mix(u.cameraLens.y, (u.cameraLens.y - _sel12.z), (u.view3d == 2u));
  float _flow48_local = (1.0 / u.cameraLens.x);
  vec3 _flow49_local = _flow162_shared(_sel12.x, _flow45_local.x, _flow45_local.y, _sel12.y, _flow48_local, u.plotPan, _flow47_local, _flow45_local);
  return (_flow49_local.xy / max(_flow49_local.z, 0.101));
}

float axisParameter_u(vec2 pixel, vec3 axis) {
  vec3 origin = axisOriginH_u(axis);
  vec3 direction = _flow27_fused(axis);
  vec3 line = cross(origin, direction);
  vec2 foot = (pixel - ((line.xy * dot(line, vec3(pixel, 1.0))) / max(dot(line.xy, line.xy), 1e-20)));
  vec2 slope = (direction.xy - (foot * direction.z));
  return (dot(((foot * origin.z) - origin.xy), slope) / max(dot(slope, slope), 1e-20));
}

float axisField_u_spec6_cachedSpatialBackground_u_ray(vec2 pixel, vec3 axis) {
  vec3 origin = axisOriginH_u(axis);
  vec3 coefficients = cross(origin, _flow27_fused(axis));
  float magnitude = length(coefficients.xy);
  float distance_ = length((pixel - _flow53_fused(vec3(0.0))));
  distance_ = mix(distance_, (abs(dot(coefficients, vec3(pixel, 1.0))) / magnitude), (magnitude > 1e-12));
  float _sel2;
  if (axisVisible_u(axisParameter_u(pixel, axis), axis)) {
    _sel2 = distanceCoverage(distance_, u.appearance.x);
  } else {
    _sel2 = 0.0;
  }
  return _sel2;
}

vec2 _flow130_shared(vec2 _flow126_input, vec2 _flow127_input, vec2 _flow128_input, float _flow129_input) {
  return (((abs((fract(((_flow126_input / _flow127_input) + 0.5)) - 0.5)) * _flow127_input) / _flow128_input) * (1.0 / max(_flow129_input, 0.0001)));
}

float groundFieldNarrow_u_spec6_cachedSpatialBackground_u_ray(vec3 xLevels, vec3 zLevels) {
  vec2 _licm0 = vec2(xLevels.x, zLevels.x);
  vec2 _licm1 = vec2(xLevels.y, zLevels.y);
  float _licm2 = font.pixelRatio;
  float _licm3 = (1.0 / max(font.pixelRatio, 0.0001));
  float _licm4 = clamp(u.labelStyle.x, 0.5, 2.0);
  float _licm5 = u.appearance.y;
  float _cse0 = abs(_spec6_cachedSpatialBackground_u_ray.direction.y);
  float denominator = mix(_spec6_cachedSpatialBackground_u_ray.direction.y, mix(1e-8, -1e-8, (_spec6_cachedSpatialBackground_u_ray.direction.y < 0.0)), (_cse0 < 1e-8));
  float depth = ((-_spec6_cachedSpatialBackground_u_ray.origin.y) / denominator);
  vec2 ground = (_spec6_cachedSpatialBackground_u_ray.origin + (_spec6_cachedSpatialBackground_u_ray.direction * depth)).xz;
  vec2 gradient = max(vec2(length(vec2(dFdx(ground.x), dFdy(ground.x))), length(vec2(dFdx(ground.y), dFdy(ground.y)))), vec2(1e-20));
  float field = 0.0;
  vec2 _licm6 = vec2((12.0 / _licm4));
  vec2 _licm7 = vec2((28.0 / _licm4));
  for (int level = 0; (level < 2); level = (level + 1)) {
    bool _gv0 = (level == 0);
    vec2 spacing = mix(_licm1, _licm0, bvec2(_gv0));
    vec2 distance_ = _flow130_shared(ground, spacing, gradient, _licm2);
    vec2 separation = ((spacing / gradient) * _licm3);
    vec2 fade = _smoothstep_vec2(_licm6, _licm7, separation);
    vec2 nearest = (floor(((ground / spacing) + 0.5)) * spacing);
    vec2 _sel4;
    if (_gv0) {
      _sel4 = vec2(tickOpacity(nearest.x, xLevels), tickOpacity(nearest.y, zLevels));
    } else {
      _sel4 = vec2(coarseTickOpacity(nearest.x, xLevels), coarseTickOpacity(nearest.y, zLevels));
    }
    vec2 weights = _sel4;
    field = max(field, max(((distanceCoverage(distance_.x, _licm5) * fade.x) * weights.x), ((distanceCoverage(distance_.y, _licm5) * fade.y) * weights.y)));
  }
  return mix(0.0, (field * u.decorationOpacity.x), ((((u.view3d != 2u) || (depth >= 0.101)) && (_cse0 >= 1e-8)) && ((u.decorations & 1u) != 0u)));
}

bool df64_gt(vec2 a, vec2 b) {
  return ((a.x > b.x) || ((a.x == b.x) && (a.y > b.y)));
}

vec2 df64_max(vec2 a, vec2 b) {
  return mix(b, a, bvec2(df64_gt(a, b)));
}

vec3 _flow71_fused(vec3 _flow64_input) {
  vec4 _flow65_local = u.rotationBasis;
  float _flow66_local = ((_flow64_input.y * _flow65_local.w) + (_flow64_input.z * _flow65_local.z));
  float _flow67_local = (((-_flow64_input.y) * _flow65_local.z) + (_flow64_input.z * _flow65_local.w));
  vec3 _flow68_local = vec3(((_flow64_input.x * _flow65_local.y) - (_flow67_local * _flow65_local.x)), _flow66_local, ((_flow64_input.x * _flow65_local.x) + (_flow67_local * _flow65_local.y)));
  return (u.inverseModel * vec4((_flow68_local * vec3(u.plotSpan, max(u.plotSpan.x, u.plotSpan.y))), 0.0)).xyz;
}

vec2 df64_fract(vec2 a, float _fp64_g) {
  float _v0 = floor(a.x);
  bool _v1 = (_v0 == a.x);
  float _v2 = mix(a.x, a.y, _v1);
  float _v3 = mix(_v0, floor(a.y), _v1);
  vec2 _v4 = df64_quickTwoSum((-_v3), _v2, _fp64_g);
  return df64_quickTwoSum(_v4.x, (_v4.y + mix(a.y, (a.x - _v0), _v1)), _fp64_g);
}

vec2 _flow135_shared(vec2 _flow131_input, vec2 _flow132_input, vec2 _flow133_input, vec2 _flow134_input) {
  float _fp64_g = texelFetch(_fp64, ivec2(0, 0), 0).x;
  vec2 _cse0 = vec2(0.5, 0.0);
  return (vec2(df64_narrow(df64_fract(df64_add(df64_div(df64_settle(_flow131_input, _fp64_g), df64_settle(_flow132_input, _fp64_g), _fp64_g), _cse0, _fp64_g), _fp64_g)), df64_narrow(df64_fract(df64_add(df64_div(df64_settle(_flow133_input, _fp64_g), df64_settle(_flow134_input, _fp64_g), _fp64_g), _cse0, _fp64_g), _fp64_g))) - 0.5);
}

float groundField_u_spec6_cachedSpatialBackground_u_ray(vec2 uv, vec3 xLevels, vec3 zLevels) {
  float _fp64_g = texelFetch(_fp64, ivec2(0, 0), 0).x;
  vec2 _licm0 = vec2(xLevels.x, zLevels.x);
  vec2 _licm1 = vec2(xLevels.y, zLevels.y);
  float _licm2 = clamp(u.labelStyle.x, 0.5, 2.0);
  float _licm3 = u.appearance.y;
  vec2 _cse0 = vec2(u.axesOrigin.hi.x, u.axesOrigin.lo.x);
  vec2 _cse1 = vec2(u.axesOrigin.hi.y, u.axesOrigin.lo.y);
  vec2 _cse2 = vec2(u.axesOrigin.hi.z, u.axesOrigin.lo.z);
  if (df64_lt(df64_max(df64_max(df64_abs(_cse0), df64_abs(_cse1)), df64_abs(_cse2)), vec2((min(xLevels.x, zLevels.x) * 1024.0), 0.0))) {
    return groundFieldNarrow_u_spec6_cachedSpatialBackground_u_ray(xLevels, zLevels);
  }
  vec2 screen = ((uv - vec2(0.5)) - u.plotPan);
  vec2 size = max(u.resolution, vec2(1.0));
  vec2 xy = (vec2((screen.x * (size.x / size.y)), screen.y) * u.cameraLens.x);
  vec3 eye = mix(vec3((xy * u.cameraLens.y), u.cameraLens.y), vec3(0.0, 0.0, u.cameraLens.y), bvec3((u.view3d == 2u)));
  vec3 offset = _flow71_fused(eye);
  float _cse3 = abs(_spec6_cachedSpatialBackground_u_ray.direction.y);
  float denominator = mix(_spec6_cachedSpatialBackground_u_ray.direction.y, mix(1e-8, -1e-8, (_spec6_cachedSpatialBackground_u_ray.direction.y < 0.0)), (_cse3 < 1e-8));
  vec2 depth = df64_div((-df64_add(_cse1, vec2(offset.y, 0.0), _fp64_g)), vec2(denominator, 0.0), _fp64_g);
  vec2 gx = df64_sum(df64_add(_cse0, vec2(offset.x, 0.0), _fp64_g), df64_product(vec2(_spec6_cachedSpatialBackground_u_ray.direction.x, 0.0), depth, _fp64_g), _fp64_g);
  vec2 gz = df64_sum(df64_add(_cse2, vec2(offset.z, 0.0), _fp64_g), df64_product(vec2(_spec6_cachedSpatialBackground_u_ray.direction.z, 0.0), depth, _fp64_g), _fp64_g);
  vec2 high = vec2(df64_narrow(gx), df64_narrow(gz));
  vec2 low = vec2(df64_narrow(df64_sub(gx, vec2(high.x, 0.0), _fp64_g)), df64_narrow(df64_sub(gz, vec2(high.y, 0.0), _fp64_g)));
  vec2 dx = (dFdx(high) + dFdx(low));
  vec2 dy = (dFdy(high) + dFdy(low));
  vec2 gradient = max(vec2(length(vec2(dx.x, dy.x)), length(vec2(dx.y, dy.y))), vec2(1e-20));
  float field = 0.0;
  float _cse4 = (1.0 / max(font.pixelRatio, 0.0001));
  vec2 _cse5 = vec2(0.5, 0.0);
  vec2 _licm4 = vec2((12.0 / _licm2));
  vec2 _licm5 = vec2((28.0 / _licm2));
  for (int level = 0; (level < 2); level = (level + 1)) {
    vec2 spacing = mix(_licm1, _licm0, bvec2((level == 0)));
    vec2 sx = wideGridSpacing(spacing.x);
    vec2 sz = wideGridSpacing(spacing.y);
    vec2 phase = _flow135_shared(gx, sx, gz, sz);
    vec2 distance_ = (((abs(phase) * spacing) / gradient) * _cse4);
    vec2 separation = ((spacing / gradient) * _cse4);
    vec2 fade = _smoothstep_vec2(_licm4, _licm5, separation);
    vec2 nx = df64_mul(df64_floor(df64_add(df64_div(gx, df64_settle(sx, _fp64_g), _fp64_g), _cse5, _fp64_g), _fp64_g), sx, _fp64_g);
    vec2 nz = df64_mul(df64_floor(df64_add(df64_div(gz, df64_settle(sz, _fp64_g), _fp64_g), _cse5, _fp64_g), _fp64_g), sz, _fp64_g);
    bool _lc0 = (level != 0);
    vec2 weights = vec2(wideWeight(nx, xLevels, _lc0), wideWeight(nz, zLevels, _lc0));
    field = max(field, max(((distanceCoverage(distance_.x, _licm3) * fade.x) * weights.x), ((distanceCoverage(distance_.y, _licm3) * fade.y) * weights.y)));
  }
  return mix(0.0, (field * u.decorationOpacity.x), ((((u.view3d != 2u) || df64_ge(depth, vec2(0.10100000351667404, -3.516674063064329e-9))) && (_cse3 >= 1e-8)) && ((u.decorations & 1u) != 0u)));
}

bool _flow148_shared(vec3 _flow143_input, vec2 _flow144_input, float _flow145_input, float _flow146_input, float _flow147_input) {
  return ((abs(dot(_flow143_input, vec3(_flow144_input, 1.0))) / _flow145_input) > (((_flow146_input * 6.0) + 12.0) + (1.0 / max(_flow147_input, 0.0001))));
}

bool _flow153_shared(vec2 _flow149_input, vec2 _flow150_input, float _flow151_input, float _flow152_input) {
  return all(lessThanEqual(abs((_flow149_input - _flow150_input)), vec2((((_flow151_input * 0.5) + 4.0) + (1.0 / max(_flow152_input, 0.0001))))));
}

vec4 cachedSpatialTicks_u(vec2 pixel, vec3 axis, int index) {
  float _fp64_g = texelFetch(_fp64, ivec2(0, 0), 0).x;
  int _licm0 = (index * 12);
  bool _licm1 = ((u.decorations & 2u) != 0u);
  bool _licm2 = (u.appearance.x > 0.0);
  float _licm3 = u.appearance.x;
  float _licm4 = font.pixelRatio;
  vec2 _licm5 = axisBase_u(axis);
  float _licm6 = u.labelStyle.y;
  float _licm7 = u.labelStyle.z;
  float _licm8 = u.decorationOpacity.y;
  vec2 size = max(u.resolution, vec2(1.0));
  float fontSize = u.appearance.w;
  vec3 axisLine = cross(axisOriginH_u(axis), _flow27_fused(axis));
  float magnitude = length(axisLine.xy);
  if (((magnitude <= 1e-12) || _flow148_shared(axisLine, pixel, magnitude, fontSize, _licm4))) {
    return vec4(0.0);
  }
  vec2 normal = (axisLine.xy / magnitude);
  float _gv0 = (-normal.x);
  vec2 tangent = vec2(normal.y, _gv0);
  float low = (min(0.0, (normal.y * size.x)) + min(0.0, (_gv0 * size.y)));
  float coordinate = ((dot(pixel, tangent) - low) / max(dot(abs(tangent), size), 1e-20));
  int column = clamp(_f2i(floor((coordinate * float(u.curveTiles.w)))), 0, (int(u.curveTiles.w) - 1));
  vec3 labels = vec3(0.0);
  float ticks = 0.0;
  float _cse0 = (1.0 / max(_licm4, 0.0001));
  float _licm9 = ((fontSize * 0.95) + 6.0);
  vec2 _licm10 = vec2(0.0, (fontSize * 0.65));
  for (int candidate = 0; (candidate < 6); candidate = (candidate + 1)) {
    int row = (_licm0 + (candidate * 2));
    vec4 location = uintBitsToFloat(texelFetch(spatialLabels, ivec2(column, row), int(0u)));
    vec2 at = location.xy;
    vec2 outward = location.zw;
    vec2 anchor = ((at + (outward * _licm9)) + _licm10);
    vec2 delta = (pixel - anchor);
    bool nearLabel = (((_licm1 && (abs(delta.x) <= (fontSize * 9.0))) && (delta.y >= ((((-fontSize) * 1.5) - 3.0) - _cse0))) && (delta.y <= (3.0 + _cse0)));
    bool nearTick = (_licm2 && _flow153_shared(pixel, at, _licm3, _licm4));
    if (((nearLabel == false) && (nearTick == false))) {
      continue;
    }
    vec4 style = uintBitsToFloat(texelFetch(spatialLabels, ivec2(column, (row + 1)), int(0u)));
    if ((nearTick && (style.z > 0.0))) {
      ticks = max(ticks, (tickMark(pixel, at, tangent, 3.0, _licm3) * style.z));
    }
    if ((nearLabel && (style.w > 0.0))) {
      labels = max(labels, ((wideNumberAt(pixel, anchor, df64_add(_licm5, vec2(style.x, 0.0), _fp64_g), style.y, 0.5, fontSize, _licm6, _licm7) * style.w) * _licm8));
    }
  }
  return vec4(ticks, labels);
}

PlotViewport CoordinateUniforms_as_PlotViewport_u() {
  return PlotViewport(u.resolution, u.plotCenter, u.plotSpan, u.plotRotation, u.rotationBasis, u.plotPan, u.plotBlend, u.appearance, u.decorations, u.labelStyle, u.decorationOpacity);
}

vec3 labelColorWide(vec3 color, vec3 layers) {
  vec3 plated = mix(color, vec3(0.995), (layers.z * 0.94));
  return mix(mix(plated, vec3(0.965, 0.973, 0.985), layers.y), vec3(0.25, 0.29, 0.35), layers.x);
}

_spec7_result _spec6_cachedSpatialBackground_u(vec2 uv) {
  _spec6_cachedSpatialBackground_u_licm0 = CoordinateUniforms_as_PlotViewport_u();
  float _licm1 = u.decorationOpacity.z;
  vec2 size = max(u.resolution, vec2(1.0));
  vec2 pixel = (uv * size);
  _spec6_cachedSpatialBackground_u_ray = viewRay(uv, CoordinateUniforms_as_PlotUniforms_u());
  vec3 xLevels = uintBitsToFloat(texelFetch(spatialLabels, ivec2(0, 37), int(0u))).xyz;
  vec3 zLevels = uintBitsToFloat(texelFetch(spatialLabels, ivec2(2, 37), int(0u))).xyz;
  float grid = groundField_u_spec6_cachedSpatialBackground_u_ray(uv, xLevels, zLevels);
  vec3 _cse0 = vec3(1.0, 0.0, 0.0);
  vec4 xTicks = cachedSpatialTicks_u(pixel, _cse0, 0);
  vec3 _cse1 = vec3(0.0, 1.0, 0.0);
  vec4 yTicks = cachedSpatialTicks_u(pixel, _cse1, 1);
  vec3 _cse2 = vec3(0.0, 0.0, 1.0);
  vec4 zTicks = cachedSpatialTicks_u(pixel, _cse2, 2);
  vec3 labels = max(max(xTicks.yzw, yTicks.yzw), zTicks.yzw);
  vec3 color = mix(vec3(0.965, 0.973, 0.985), vec3(0.8, 0.82, 0.85), (grid * 0.65));
  color = mix(color, vec3(0.67, 0.28, 0.25), axisField_u_spec6_cachedSpatialBackground_u_ray(pixel, _cse0));
  color = mix(color, vec3(0.23, 0.47, 0.3), axisField_u_spec6_cachedSpatialBackground_u_ray(pixel, _cse1));
  color = mix(color, vec3(0.4, 0.35, 0.62), axisField_u_spec6_cachedSpatialBackground_u_ray(pixel, _cse2));
  color = mix(color, vec3(0.25, 0.29, 0.35), max(max(xTicks.x, yTicks.x), zTicks.x));
  if (((u.decorations & 4u) != 0u)) {
    for (int index = 0; (index < 3); index = (index + 1)) {
      vec4 name = uintBitsToFloat(texelFetch(spatialLabels, ivec2(index, 36), int(0u)));
      if ((name.w > 0.0)) {
        labels = max(labels, (axisLabel_spec6_cachedSpatialBackground_u_licm0(pixel, name.xy, _f2i(name.z)) * _licm1));
      }
    }
  }
  vec3 _spec10_field = (labels * u.sceneOpacity.x);
  return _spec7_result(_spec10_field);
}

vec4 _spec4_labels(vec2 uv) {
  _spec7_result decor = _spec6_cachedSpatialBackground_u(uv);
  vec3 _cse0 = vec3(0.0);
  vec3 black = labelColorWide(_cse0, decor.labels);
  vec3 white = labelColorWide(vec3(1.0), decor.labels);
  float alpha = clamp((1.0 - (white.x - black.x)), 0.0, 1.0);
  return vec4(mix(_cse0, (black / alpha), bvec3((alpha > 0.0))), alpha);
}
in vec2 uv;
layout(location = 0) out vec4 _ret;

void main() {
  _ret = _spec4_labels(uv);
}
`,blocks:{u:"u_block_",font:"font_block_"},samplers:{spatialLabels:null,glyphAtlas:null,_fp64:null}},drawSurfaceLabels:{fragment:`#version 300 es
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

struct WideNumberFormat {
  vec2 value;
  bool negative;
  bool scientific;
  int decimals;
  int digits;
  int exponent;
  int length;
};

struct DF64Vec3 {
  vec3 hi;
  vec3 lo;
};

struct CoordinateUniforms {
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
  DF64Vec3 axesOrigin;
};

struct _spec7_result {
  vec3 labels;
};
PlotUniforms _spec5_labels_cse1;
PlotViewport _spec6_cachedSpatialBackground_u_licm0;
ViewRay _spec6_cachedSpatialBackground_u_ray;
PlotUniforms _flow9_fused_flow8_arg;
PlotUniforms _flow27_fused_flow26_arg;
PlotUniforms _flow53_fused_flow52_arg;
layout(std140) uniform u_block_ {
  CoordinateUniforms u;
};

uniform usampler2D spatialLabels;

uniform sampler2D glyphAtlas;

layout(std140) uniform font_block_ {
  FontUniforms font;
};

uniform highp sampler2D _fp64;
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

vec3 axisLabel_spec6_cachedSpatialBackground_u_licm0(vec2 pixel, vec2 at, int code) {
  if (any(greaterThan(abs((pixel - at)), vec2((((_spec6_cachedSpatialBackground_u_licm0.appearance.w * 1.5) + 4.0) + (1.0 / max(font.pixelRatio, 0.0001))))))) {
    return vec3(0.0);
  }
  vec2 local = vec2((pixel.x - at.x), ((at.y - pixel.y) + (_spec6_cachedSpatialBackground_u_licm0.appearance.w * 0.75)));
  return vec3(glyphLayers((local + vec2((_spec6_cachedSpatialBackground_u_licm0.appearance.w * 0.42), 0.0)), code, _spec6_cachedSpatialBackground_u_licm0.appearance.w, _spec6_cachedSpatialBackground_u_licm0.labelStyle.y), (numberPlate(local, 0.0, 1.0, 0.5, _spec6_cachedSpatialBackground_u_licm0.appearance.w) * _spec6_cachedSpatialBackground_u_licm0.labelStyle.z));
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

vec3 basisVector_flow27_fused_flow26_arg(vec3 p) {
  vec2 span = max(_flow27_fused_flow26_arg.plotSpan, vec2(0.00001));
  vec3 q = (p / vec3(span, max(span.x, span.y)));
  vec4 basis = _flow27_fused_flow26_arg.rotationBasis;
  float horizontal = ((q.x * basis.y) + (q.z * basis.x));
  float depth = (((-q.x) * basis.x) + (q.z * basis.y));
  return vec3(horizontal, ((q.y * basis.w) - (depth * basis.z)), ((q.y * basis.z) + (depth * basis.w)));
}

vec3 basisVector_flow53_fused_flow52_arg(vec3 p) {
  vec2 span = max(_flow53_fused_flow52_arg.plotSpan, vec2(0.00001));
  vec3 q = (p / vec3(span, max(span.x, span.y)));
  vec4 basis = _flow53_fused_flow52_arg.rotationBasis;
  float horizontal = ((q.x * basis.y) + (q.z * basis.x));
  float depth = (((-q.x) * basis.x) + (q.z * basis.y));
  return vec3(horizontal, ((q.y * basis.w) - (depth * basis.z)), ((q.y * basis.z) + (depth * basis.w)));
}

vec3 basisVector_flow9_fused_flow8_arg(vec3 p) {
  vec2 span = max(_flow9_fused_flow8_arg.plotSpan, vec2(0.00001));
  vec3 q = (p / vec3(span, max(span.x, span.y)));
  vec4 basis = _flow9_fused_flow8_arg.rotationBasis;
  float horizontal = ((q.x * basis.y) + (q.z * basis.x));
  float depth = (((-q.x) * basis.x) + (q.z * basis.y));
  return vec3(horizontal, ((q.y * basis.w) - (depth * basis.z)), ((q.y * basis.z) + (depth * basis.w)));
}

vec3 cameraPoint_flow53_fused_flow52_arg(vec3 p) {
  return basisVector_flow53_fused_flow52_arg(((_flow53_fused_flow52_arg.model * vec4(p, 1.0)).xyz - vec3(_flow53_fused_flow52_arg.plotCenter, _flow53_fused_flow52_arg.plotCenterZ)));
}

vec3 cameraVector_flow27_fused_flow26_arg(vec3 p) {
  return basisVector_flow27_fused_flow26_arg((_flow27_fused_flow26_arg.model * vec4(p, 0.0)).xyz);
}

vec3 inverseCamera(vec3 p, PlotUniforms plot_u_6) {
  vec4 basis = plot_u_6.rotationBasis;
  float y = ((p.y * basis.w) + (p.z * basis.z));
  float depth = (((-p.y) * basis.z) + (p.z * basis.w));
  vec3 q = vec3(((p.x * basis.y) - (depth * basis.x)), y, ((p.x * basis.x) + (depth * basis.y)));
  return (plot_u_6.inverseModel * vec4((q * vec3(plot_u_6.plotSpan, max(plot_u_6.plotSpan.x, plot_u_6.plotSpan.y))), 0.0)).xyz;
}

ViewRay viewRay(vec2 uv, PlotUniforms plot_u_9) {
  vec2 screen = ((uv - vec2(0.5)) - plot_u_9.plotPan);
  vec2 size = max(plot_u_9.resolution, vec2(1.0));
  vec2 cameraXY = (vec2((screen.x * (size.x / size.y)), screen.y) * plot_u_9.cameraLens.x);
  bool _cse0 = (plot_u_9.view3d == 2u);
  vec3 origin = mix(vec3((cameraXY * plot_u_9.cameraLens.y), plot_u_9.cameraLens.y), vec3(0.0, 0.0, plot_u_9.cameraLens.y), bvec3(_cse0));
  vec3 direction = mix(vec3(0.0, 0.0, -1.0), vec3(cameraXY, -1.0), bvec3(_cse0));
  return ViewRay((inverseCamera(origin, plot_u_9) + (plot_u_9.inverseModel * vec4(plot_u_9.plotCenter, plot_u_9.plotCenterZ, 1.0)).xyz), inverseCamera(direction, plot_u_9));
}

vec3 surfaceColorBar_spec5_labels_cse1(vec3 color, vec2 uv) {
  float _licm0 = _spec5_labels_cse1.surfaceRange.x;
  float _licm1 = _spec5_labels_cse1.surfaceRange.y;
  float _licm2 = (_spec5_labels_cse1.appearance.w * 0.7);
  float _licm3 = ((_spec5_labels_cse1.surfaceRange.y - _spec5_labels_cse1.surfaceRange.x) * 0.5);
  float _licm4 = _spec5_labels_cse1.appearance.w;
  float _licm5 = _spec5_labels_cse1.labelStyle.y;
  if (((_spec5_labels_cse1.surfaceFlags & 8u) == 0u)) {
    return color;
  }
  vec2 size = max(_spec5_labels_cse1.resolution, vec2(1.0));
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
  uint _i2a1 = _f2u(_spec5_labels_cse1.surfaceRender.x);
  vec3 _i2ret = vec3(0.0);
  float _i2_t = clamp(t, 0.0, 1.0);
  if ((_i2a1 == 3u)) {
    _i2ret = vec3(_i2_t);
  } else {
    if ((_i2a1 == 2u)) {
      vec3 _cse0 = vec3(0.87);
      _i2ret = mix(mix(_cse0, vec3(0.71, 0.02, 0.15), ((_i2_t * 2.0) - 1.0)), mix(vec3(0.23, 0.3, 0.75), _cse0, (_i2_t * 2.0)), bvec3((_i2_t < 0.5)));
    } else {
      vec3 _i2_a = vec3(0.267, 0.005, 0.329);
      vec3 _i2_b = vec3(0.23, 0.322, 0.546);
      vec3 _i2_c = vec3(0.128, 0.567, 0.551);
      vec3 _i2_d = vec3(0.369, 0.789, 0.383);
      vec3 _i2_e = vec3(0.993, 0.906, 0.144);
      if ((_i2a1 == 1u)) {
        _i2_a = vec3(0.05, 0.03, 0.528);
        _i2_b = vec3(0.495, 0.012, 0.658);
        _i2_c = vec3(0.798, 0.28, 0.47);
        _i2_d = vec3(0.973, 0.586, 0.252);
        _i2_e = vec3(0.94, 0.975, 0.131);
      }
      if ((_i2_t < 0.25)) {
        _i2ret = mix(_i2_a, _i2_b, (_i2_t * 4.0));
      } else {
        if ((_i2_t < 0.5)) {
          _i2ret = mix(_i2_b, _i2_c, ((_i2_t * 4.0) - 1.0));
        } else {
          _i2ret = mix(mix(_i2_d, _i2_e, ((_i2_t * 4.0) - 3.0)), mix(_i2_c, _i2_d, ((_i2_t * 4.0) - 2.0)), bvec3((_i2_t < 0.75)));
        }
      }
    }
  }
  vec3 result = mix(color, _i2ret, coverage);
  float border = max(stroke(pixel, lower, vec2(_gv0, upper.y), 0.7), stroke(pixel, upper, vec2(upper.x, _gv1), 0.7));
  result = mix(result, vec3(0.3), border);
  vec3 _cse1 = vec3(0.0);
  vec3 plot_labels_2 = _cse1;
  float _gv2 = (_gv0 - 5.0);
  float _gv3 = (pixel.x - _gv2);
  for (int index = 0; (index < 3); index = (index + 1)) {
    float fraction = (float(index) * 0.5);
    float value = mix(_licm0, _licm1, fraction);
    vec2 at = vec2(0.0, (mix(_gv1, upper.y, fraction) + _licm2));
    vec3 _i3ret = vec3(0.0);
    vec2 _i3_delta = vec2(_gv3, (at.y - pixel.y));
    if (((((at.y - pixel.y) < 0.0) || ((at.y - pixel.y) > (_licm4 * 1.5))) || (abs(_gv3) > (_licm4 * 16.0)))) {
      _i3ret = _cse1;
    } else {
      _i3ret = vec3(tickNumberLayers(_i3_delta, value, _licm3, 1.0, _licm4, _licm5), (numberPlate(_i3_delta, value, _licm3, 1.0, _licm4) * 0.0));
    }
    plot_labels_2 = max(plot_labels_2, _i3ret);
  }
  vec3 _i4_plated = mix(result, vec3(0.995), (plot_labels_2.z * 0.94));
  vec3 _i4ret = mix(mix(_i4_plated, vec3(0.965, 0.973, 0.985), plot_labels_2.y), vec3(0.25, 0.29, 0.35), plot_labels_2.x);
  return _i4ret;
}

vec2 df64_split(float a, float _fp64_g) {
  float _v0 = uintBitsToFloat((floatBitsToUint(a) & 4294963200u));
  float _v1 = ((a * _fp64_g) - _v0);
  return vec2(_v0, _v1);
}

vec2 df64_twoProd(float a, float b, float _fp64_g) {
  uint _v0 = max(min((floatBitsToUint(a) & 2139095040u), 2122317824u), 8388608u);
  uint _v1 = (2130706432u - _v0);
  float _v2 = uintBitsToFloat(_v1);
  float _v3 = uintBitsToFloat(_v0);
  float _v4 = (a * _v2);
  float _v5 = (b * _v3);
  float _v6 = df64_split(_v5, _fp64_g).y;
  float _v7 = (_v4 * _v5);
  vec2 _v8 = df64_split(_v4, _fp64_g);
  float _v9 = (_v5 - _v6);
  float _v10 = (((((_v8.x * _v9) - _v7) + (_v8.x * _v6)) + (_v8.y * _v9)) + (_v8.y * _v6));
  return vec2(_v7, _v10);
}

vec2 df64_quickTwoSum(float a, float b, float _fp64_g) {
  float _v0 = ((a + b) * _fp64_g);
  float _v1 = (b - ((_v0 - a) * _fp64_g));
  return vec2(_v0, _v1);
}

vec2 df64_mul(vec2 a, vec2 b, float _fp64_g) {
  vec2 _v0 = df64_twoProd(a.x, b.x, _fp64_g);
  vec2 _v1 = df64_quickTwoSum(_v0.x, (_v0.y + (a.x * b.y)), _fp64_g);
  vec2 _v2 = df64_quickTwoSum(_v1.x, (_v1.y + (a.y * b.x)), _fp64_g);
  return mix(vec2((_v0.x * 2.0), 0.0), _v2, bvec2(((floatBitsToUint(_v2.x) & 2147483647u) < 2139095040u)));
}

vec2 df64_twoSum(float a, float b, float _fp64_g) {
  float _v0 = (a + b);
  float _v1 = (((_v0 * _fp64_g) - a) * _fp64_g);
  float _v2 = (((a - ((_v0 - _v1) * _fp64_g)) * _fp64_g) + (b - _v1));
  return vec2(_v0, _v2);
}

float df64_lessPair(float a, vec2 b, float _fp64_g) {
  return (((a - b.x) * _fp64_g) - b.y);
}

vec2 df64_div(vec2 a, vec2 b, float _fp64_g) {
  uint _v0 = max(min((floatBitsToUint(a.x) & 2139095040u), 2122317824u), 8388608u);
  uint _v1 = max(min((floatBitsToUint(b.x) & 2139095040u), 2122317824u), 8388608u);
  uint _v2 = (2130706432u - _v1);
  uint _v3 = (_v0 + _v2);
  uint _v4 = ((_v3 >> 1u) & 2139095040u);
  uint _v5 = (2130706432u - _v0);
  float _v6 = uintBitsToFloat(_v4);
  float _v7 = uintBitsToFloat((_v3 - _v4));
  vec2 _v8 = (a * uintBitsToFloat(_v5));
  vec2 _v9 = (b * uintBitsToFloat(_v2));
  float _v10 = (_fp64_g / _v9.x);
  vec2 _v11 = df64_split(_v9.x, _fp64_g);
  float _v12 = (_v8.x * _v10);
  float _v13 = (_v12 * _v9.x);
  vec2 _v14 = df64_split(_v12, _fp64_g);
  float _v15 = (((((_v14.x * _v11.x) - _v13) + (_v14.x * _v11.y)) + (_v14.y * _v11.x)) + (_v14.y * _v11.y));
  vec2 _v17 = df64_twoSum(((_v8.x - _v13) * _fp64_g), (-_v15), _fp64_g);
  float _v18 = ((_v12 + ((_v17.x + (_v8.y - (_v12 * _v9.y))) * _v10)) * _fp64_g);
  float _v19 = ((_v18 - _v12) * _fp64_g);
  vec2 _v20 = df64_twoSum(_v17.x, (_v8.y - (_v18 * _v9.y)), _fp64_g);
  float _v21 = ((((_v20.x - (_v19 * _v11.x)) * _fp64_g) - (_v19 * _v11.y)) * _fp64_g);
  float _v22 = (_v17.y + _v20.y);
  float _v23 = ((_v21 + _v22) * _v10);
  float _v24 = (_v23 * _v9.x);
  vec2 _v25 = df64_split(_v23, _fp64_g);
  float _v26 = (((((_v25.x * _v11.x) - _v24) + (_v25.x * _v11.y)) + (_v25.y * _v11.x)) + (_v25.y * _v11.y));
  vec2 _v27 = ((df64_quickTwoSum(_v18, (_v23 + (((df64_lessPair(_v21, vec2(_v24, _v26), _fp64_g) + _v22) - (_v23 * _v9.y)) * _v10)), _fp64_g) * _v6) * _v7);
  return mix(vec2((((_v12 * 2.0) * _v6) * _v7), 0.0), _v27, bvec2(((floatBitsToUint(_v27.x) & 2147483647u) < 2139095040u)));
}

vec2 widePower(int exponent) {
  float _fp64_g = texelFetch(_fp64, ivec2(0, 0), 0).x;
  int _licm0 = min(abs(exponent), 32);
  vec2 _licm1 = vec2(10.0, 0.0);
  vec2 _cse0 = vec2(1.0, 0.0);
  vec2 value = _cse0;
  for (int i = 0; (i < _licm0); i = (i + 1)) {
    value = df64_mul(value, _licm1, _fp64_g);
  }
  vec2 _sel0;
  if ((exponent < 0)) {
    _sel0 = df64_div(_cse0, value, _fp64_g);
  } else {
    _sel0 = value;
  }
  return _sel0;
}

vec2 wideGridSpacing(float step_) {
  float _fp64_g = texelFetch(_fp64, ivec2(0, 0), 0).x;
  int exponent = _f2i(floor((log2(max(step_, 1e-30)) / 3.321928094887362)));
  float multiplier = roundEven((step_ / pow(10.0, float(exponent))));
  return df64_mul(vec2(multiplier, 0.0), widePower(exponent), _fp64_g);
}

vec2 df64_floor(vec2 a, float _fp64_g) {
  float _v0 = floor(a.x);
  vec2 _sel13;
  if (((_v0 == a.x) && ((floatBitsToUint(_v0) & 2147483647u) < 2139095040u))) {
    _sel13 = df64_quickTwoSum(_v0, floor(a.y), _fp64_g);
  } else {
    _sel13 = vec2(_v0, 0.0);
  }
  return _sel13;
}

vec2 df64_addInRange(vec2 a, vec2 b, float _fp64_g) {
  vec2 _v0 = df64_twoSum(a.x, b.x, _fp64_g);
  vec2 _v1 = df64_twoSum(a.y, b.y, _fp64_g);
  vec2 _v2 = df64_quickTwoSum(_v0.x, (_v0.y + _v1.x), _fp64_g);
  return df64_quickTwoSum(_v2.x, (_v2.y + _v1.y), _fp64_g);
}

vec2 df64_add(vec2 a, vec2 b, float _fp64_g) {
  vec2 _v0 = df64_addInRange(a, b, _fp64_g);
  return mix(vec2(((a.x + b.x) * 1.0000001192092896), 0.0), _v0, bvec2(((floatBitsToUint(_v0.x) & 2147483647u) < 2139095040u)));
}

vec2 df64_settle(vec2 a, float _fp64_g) {
  float _cse0 = uintBitsToFloat(floatBitsToUint(0.0));
  vec2 _v0 = df64_addInRange(a, vec2(_cse0, _cse0), _fp64_g);
  return mix(vec2(a.x, 0.0), _v0, bvec2(((floatBitsToUint(_v0.x) & 2147483647u) < 2139095040u)));
}

float df64_narrow(vec2 a) {
  return (a.x + a.y);
}

vec2 df64_sum(vec2 a, vec2 b, float _fp64_g) {
  vec2 _v0 = df64_twoSum(a.x, b.x, _fp64_g);
  vec2 _v1 = df64_quickTwoSum(_v0.x, (_v0.y + (a.y + b.y)), _fp64_g);
  return mix(vec2((_v0.x * 1.0000001192092896), 0.0), _v1, bvec2(((floatBitsToUint(_v1.x) & 2147483647u) < 2139095040u)));
}

vec2 df64_difference(vec2 a, vec2 b, float _fp64_g) {
  return df64_sum(a, (-b), _fp64_g);
}

vec2 df64_product(vec2 a, vec2 b, float _fp64_g) {
  vec2 _v0 = df64_twoProd(a.x, b.x, _fp64_g);
  return vec2(_v0.x, ((_v0.y + (((a.x * b.y) + (a.y * b.x)) * _fp64_g)) * _fp64_g));
}

int wideDigit(vec2 value, int exponent) {
  float _fp64_g = texelFetch(_fp64, ivec2(0, 0), 0).x;
  vec2 _cse0 = vec2(0.25, 0.0);
  vec2 integer = df64_floor(df64_div(df64_add(value, _cse0, _fp64_g), df64_settle(widePower(exponent), _fp64_g), _fp64_g), _fp64_g);
  vec2 _cse1 = vec2(10.0, 0.0);
  return _f2i(df64_narrow(df64_difference(integer, df64_product(df64_floor(df64_div(df64_add(integer, _cse0, _fp64_g), _cse1, _fp64_g), _fp64_g), _cse1, _fp64_g), _fp64_g)));
}

bool df64_lt(vec2 a, vec2 b) {
  return ((a.x < b.x) || ((a.x == b.x) && (a.y < b.y)));
}

vec2 df64_abs(vec2 a) {
  return vec2(abs(a.x), mix(a.y, (-a.y), (a.x < 0.0)));
}

bool df64_ge(vec2 a, vec2 b) {
  return ((a.x > b.x) || ((a.x == b.x) && (a.y >= b.y)));
}

WideNumberFormat wideNumberFormat(vec2 input_, float spacing) {
  float _fp64_g = texelFetch(_fp64, ivec2(0, 0), 0).x;
  vec2 _licm0 = vec2(0.009999999776482582, 2.2351741291171123e-10);
  float _cse4 = abs(spacing);
  vec2 value = mix(input_, vec2(0.0, 0.0), bvec2(df64_lt(df64_abs(input_), vec2((_cse4 * 0.0001), 0.0))));
  vec2 magnitude = df64_settle(df64_abs(value), _fp64_g);
  int exponent = _f2i(floor((log2(max(df64_narrow(magnitude), 1e-30)) / 3.321928094887362)));
  bool _gv0 = (magnitude.x > 0.0);
  bool _ifc0 = (_gv0 && df64_lt(magnitude, widePower(exponent)));
  exponent = (_ifc0 ? (exponent - 1) : exponent);
  bool _ifc1 = df64_ge(magnitude, widePower((exponent + 1)));
  exponent = (_ifc1 ? (exponent + 1) : exponent);
  bool scientific = (_gv0 && ((exponent >= 12) || (exponent < -3)));
  float _cse0 = log2(max(_cse4, 1e-30));
  int decimals = _f2i(clamp(ceil(((-_cse0) / 3.321928094887362)), 0.0, 12.0));
  decimals = ((scientific == false) ? min(decimals, max(0, (12 - exponent))) : decimals);
  int digits = 1;
  vec2 _cse1 = vec2(0.5, 0.0);
  vec2 _cse2 = vec2(10.0, 0.0);
  vec2 _cse3 = vec2(0.25, 0.0);
  if (scientific) {
    decimals = _f2i(clamp(ceil((float(exponent) - (_cse0 / 3.321928094887362))), 0.0, 12.0));
    vec2 scale = widePower(decimals);
    magnitude = df64_floor(df64_sum(df64_product(df64_div(magnitude, df64_settle(widePower(exponent), _fp64_g), _fp64_g), scale, _fp64_g), _cse1, _fp64_g), _fp64_g);
    if (df64_ge(magnitude, df64_mul(_cse2, scale, _fp64_g))) {
      magnitude = df64_settle(scale, _fp64_g);
      exponent = (exponent + 1);
    }
  } else {
    vec2 _gv1 = widePower(decimals);
    magnitude = df64_floor(df64_sum(df64_product(magnitude, _gv1, _fp64_g), _cse1, _fp64_g), _fp64_g);
    vec2 integral = df64_floor(df64_div(df64_add(magnitude, _cse3, _fp64_g), df64_settle(_gv1, _fp64_g), _fp64_g), _fp64_g);
    digits = max(1, (exponent + 1));
    bool _ifc2 = df64_ge(integral, widePower(digits));
    digits = (_ifc2 ? (digits + 1) : digits);
    bool _ifc3 = ((digits > 1) && df64_lt(integral, widePower((digits - 1))));
    digits = (_ifc3 ? (digits - 1) : digits);
  }
  for (int i = 0; (i < 13); i = (i + 1)) {
    if (((decimals > 0) && df64_lt(df64_abs(df64_difference(magnitude, df64_product(df64_floor(df64_div(df64_add(magnitude, _cse3, _fp64_g), _cse2, _fp64_g), _fp64_g), _cse2, _fp64_g), _fp64_g)), _licm0))) {
      magnitude = df64_floor(df64_div(df64_add(magnitude, _cse3, _fp64_g), _cse2, _fp64_g), _fp64_g);
      decimals -= 1;
    }
  }
  bool negative = (value.x < 0.0);
  int length_ = (scientific ? ((5 + ((decimals > 0) ? (1 + decimals) : 0)) + (negative ? 1 : 0)) : ((digits + ((decimals > 0) ? (1 + decimals) : 0)) + (negative ? 1 : 0)));
  return WideNumberFormat(magnitude, negative, scientific, decimals, digits, exponent, length_);
}

vec2 wideTickNumberLayers(vec2 p, vec2 value, float spacing, float align, float fontSize, float halo) {
  vec2 _cse0 = df64_abs(value);
  if ((df64_lt(_cse0, vec2((abs(spacing) * 1024.0), 0.0)) && df64_lt(_cse0, vec2(100000.0, 0.0)))) {
    return tickNumberLayers(p, df64_narrow(value), spacing, align, fontSize, halo);
  }
  WideNumberFormat n = wideNumberFormat(value, spacing);
  float advance = (fontSize * 0.625);
  vec2 offset = (p + vec2(((float(n.length) * advance) * align), 0.0));
  vec2 _cse1 = vec2(0.0);
  if (((offset.y < 0.0) || (offset.y > (fontSize * 1.5)))) {
    return _cse1;
  }
  int column = _f2i(floor((offset.x / advance)));
  float atlasBearing = (fontSize * 0.125);
  vec2 coverage = _cse1;
  for (int neighbor = -1; (neighbor <= 1); neighbor = (neighbor + 1)) {
    int index = (column + neighbor);
    if (((index >= 0) && (index < n.length))) {
      vec2 local = vec2(((offset.x - (float(index) * advance)) + atlasBearing), offset.y);
      int _i5ret = 0;
      int _i5_i = index;
      if ((n.negative && (_i5_i == 0))) {
        _i5ret = 45;
      } else {
        _i5_i = (_i5_i - (n.negative ? 1 : 0));
        if (n.scientific) {
          bool _gv0 = (n.decimals > 0);
          int _i5_mantissaLength = (1 + (_gv0 ? (1 + n.decimals) : 0));
          if ((_i5_i < _i5_mantissaLength)) {
            if ((_gv0 && (_i5_i == 1))) {
              _i5ret = 46;
            } else {
              int _i5_digit = (_i5_i - ((_i5_i > 1) ? 1 : 0));
              _i5ret = (48 + wideDigit(n.value, (n.decimals - _i5_digit)));
            }
          } else {
            int _i5_suffix = (_i5_i - _i5_mantissaLength);
            if ((_i5_suffix == 0)) {
              _i5ret = 101;
            } else {
              if ((_i5_suffix == 1)) {
                _i5ret = ((n.exponent < 0) ? 45 : 43);
              } else {
                _i5ret = ((_i5_suffix == 2) ? (48 + (abs(n.exponent) / 10)) : (48 + _irem(abs(n.exponent), 10)));
              }
            }
          }
        } else {
          if (((n.decimals > 0) && (_i5_i == n.digits))) {
            _i5ret = 46;
          } else {
            int _i5_digit_1 = (_i5_i - ((_i5_i > n.digits) ? 1 : 0));
            _i5ret = (48 + wideDigit(n.value, (((n.digits + n.decimals) - _i5_digit_1) - 1)));
          }
        }
      }
      coverage = max(coverage, glyphLayers(local, _i5ret, fontSize, halo));
    }
  }
  return coverage;
}

float wideNumberWidth(vec2 value, float spacing, float size) {
  vec2 _cse0 = df64_abs(value);
  if ((df64_lt(_cse0, vec2((abs(spacing) * 1024.0), 0.0)) && df64_lt(_cse0, vec2(100000.0, 0.0)))) {
    return numberWidth(df64_narrow(value), spacing, size);
  }
  return ((float(wideNumberFormat(value, spacing).length) * size) * 0.625);
}

vec2 axisBase_u(vec3 axis) {
  float _fp64_g = texelFetch(_fp64, ivec2(0, 0), 0).x;
  return df64_sum(df64_sum(df64_product(vec2(u.axesOrigin.hi.x, u.axesOrigin.lo.x), vec2(axis.x, 0.0), _fp64_g), df64_product(vec2(u.axesOrigin.hi.y, u.axesOrigin.lo.y), vec2(axis.y, 0.0), _fp64_g), _fp64_g), df64_product(vec2(u.axesOrigin.hi.z, u.axesOrigin.lo.z), vec2(axis.z, 0.0), _fp64_g), _fp64_g);
}

PlotUniforms CoordinateUniforms_as_PlotUniforms_u() {
  return PlotUniforms(u.resolution, u.plotCenter, u.plotSpan, u.plotRotation, u.rotationBasis, u.plotPan, u.plotBlend, u.appearance, u.decorations, u.labelStyle, u.decorationOpacity, u.model, u.inverseModel, u.axesModel, u.inverseAxesModel, u.sceneOpacity, u.cameraLens, u.plotCenterZ, u.probe, u.parameterFocusSeed, u.view3d, u.parameterBounds, u.parameterMode, u.curveQuality, u.curvePattern, u.curveTiles, u.surfaceBounds, u.surfaceDomainMode, u.surfaceRange, u.surfaceHeight, u.surfaceDepth, u.surfaceRender, u.surfaceFlags);
}

vec3 _flow125_shared(vec2 _flow119_input, float _flow120_input, vec2 _flow121_input, float _flow122_input, vec2 _flow123_input, float _flow124_input) {
  return vec3((df64_narrow((-_flow119_input)) * (1.0 - _flow120_input)), (df64_narrow((-_flow121_input)) * (1.0 - _flow122_input)), (df64_narrow((-_flow123_input)) * (1.0 - _flow124_input)));
}

vec3 _flow9_fused(vec3 _flow6_input) {
  _flow9_fused_flow8_arg = PlotUniforms(u.resolution, u.plotCenter, u.plotSpan, u.plotRotation, u.rotationBasis, u.plotPan, u.plotBlend, u.appearance, u.decorations, u.labelStyle, u.decorationOpacity, u.model, u.inverseModel, u.axesModel, u.inverseAxesModel, u.sceneOpacity, u.cameraLens, u.plotCenterZ, u.probe, u.parameterFocusSeed, u.view3d, u.parameterBounds, u.parameterMode, u.curveQuality, u.curvePattern, u.curveTiles, u.surfaceBounds, u.surfaceDomainMode, u.surfaceRange, u.surfaceHeight, u.surfaceDepth, u.surfaceRender, u.surfaceFlags);
  return basisVector_flow9_fused_flow8_arg((u.model * vec4(_flow6_input, 0.0)).xyz);
}

vec3 axisOriginH_u(vec3 axis) {
  vec3 local = _flow125_shared(vec2(u.axesOrigin.hi.x, u.axesOrigin.lo.x), axis.x, vec2(u.axesOrigin.hi.y, u.axesOrigin.lo.y), axis.y, vec2(u.axesOrigin.hi.z, u.axesOrigin.lo.z), axis.z);
  vec3 camera = _flow9_fused(local);
  vec2 size = max(u.resolution, vec2(1.0));
  float w = mix(u.cameraLens.y, (u.cameraLens.y - camera.z), (u.view3d == 2u));
  return vec3((((vec2((camera.x / (size.x / size.y)), camera.y) / u.cameraLens.x) + ((vec2(0.5) + u.plotPan) * w)) * size), w);
}

vec3 _flow162_shared(float _flow154_input, float _flow155_input, float _flow156_input, float _flow157_input, float _flow158_input, vec2 _flow159_input, float _flow160_input, vec2 _flow161_input) {
  return vec3((((vec2((_flow154_input / (_flow155_input / _flow156_input)), _flow157_input) * _flow158_input) + ((vec2(0.5) + _flow159_input) * _flow160_input)) * _flow161_input), _flow160_input);
}

vec3 _flow27_fused(vec3 _flow20_input) {
  _flow27_fused_flow26_arg = PlotUniforms(u.resolution, u.plotCenter, u.plotSpan, u.plotRotation, u.rotationBasis, u.plotPan, u.plotBlend, u.appearance, u.decorations, u.labelStyle, u.decorationOpacity, u.model, u.inverseModel, u.axesModel, u.inverseAxesModel, u.sceneOpacity, u.cameraLens, u.plotCenterZ, u.probe, u.parameterFocusSeed, u.view3d, u.parameterBounds, u.parameterMode, u.curveQuality, u.curvePattern, u.curveTiles, u.surfaceBounds, u.surfaceDomainMode, u.surfaceRange, u.surfaceHeight, u.surfaceDepth, u.surfaceRender, u.surfaceFlags);
  vec2 _flow21_local = max(u.resolution, vec2(1.0));
  vec3 _sel10 = cameraVector_flow27_fused_flow26_arg(_flow20_input);
  float _flow23_local = mix(0.0, (-_sel10.z), (u.view3d == 2u));
  float _flow24_local = (1.0 / u.cameraLens.x);
  return _flow162_shared(_sel10.x, _flow21_local.x, _flow21_local.y, _sel10.y, _flow24_local, u.plotPan, _flow23_local, _flow21_local);
}

vec3 axisH_u(float value, vec3 axis) {
  return (axisOriginH_u(axis) + (_flow27_fused(axis) * value));
}

bool axisVisible_u(float value, vec3 axis) {
  return ((u.view3d != 2u) || (axisH_u(value, axis).z >= 0.101));
}

vec2 df64_sub(vec2 a, vec2 b, float _fp64_g) {
  return df64_add(a, (-b), _fp64_g);
}

float wideWeight(vec2 value, vec3 levels, bool coarse) {
  float _fp64_g = texelFetch(_fp64, ivec2(0, 0), 0).x;
  vec2 multiple = df64_div(df64_settle(value, _fp64_g), df64_settle(wideGridSpacing(mix(levels.y, levels.x, coarse)), _fp64_g), _fp64_g);
  bool shared_ = df64_lt(df64_abs(df64_sub(multiple, df64_floor(df64_add(multiple, vec2(0.5, 0.0), _fp64_g), _fp64_g), _fp64_g)), vec2(0.0010000000474974513, -4.7497450417210985e-11));
  return mix(mix(levels.z, (1.0 - levels.z), coarse), 1.0, shared_);
}

vec3 wideNumberAt(vec2 pixel, vec2 anchor, vec2 value, float spacing, float align, float size, float halo, float plate) {
  float _cse0 = (pixel.x - anchor.x);
  float _cse1 = (anchor.y - pixel.y);
  vec2 delta = vec2(_cse0, _cse1);
  if ((((_cse1 < 0.0) || (_cse1 > (size * 1.5))) || (abs(_cse0) > (size * 16.0)))) {
    return vec3(0.0);
  }
  float _i6ret = 0.0;
  vec2 _cse2 = df64_abs(value);
  if ((df64_lt(_cse2, vec2((abs(spacing) * 1024.0), 0.0)) && df64_lt(_cse2, vec2(100000.0, 0.0)))) {
    _i6ret = numberPlate(delta, df64_narrow(value), spacing, align, size);
  } else {
    float _i6_width = wideNumberWidth(value, spacing, size);
    vec2 _i6_center = vec2((_i6_width * (0.5 - align)), (size * 0.76));
    vec2 _i6_half = vec2(((_i6_width * 0.5) + 3.5), ((size * 0.55) + 2.0));
    vec2 _i6_q = ((abs((delta - _i6_center)) - _i6_half) + vec2(3.0));
    float _i6_distance = ((length(max(_i6_q, vec2(0.0))) + min(max(_i6_q.x, _i6_q.y), 0.0)) - 3.0);
    float _i6_aa = ((1.0 / max(font.pixelRatio, 0.0001)) * 0.5);
    _i6ret = (1.0 - _smoothstep_f32((-_i6_aa), _i6_aa, _i6_distance));
  }
  return vec3(wideTickNumberLayers(delta, value, spacing, align, size, halo), (_i6ret * plate));
}

vec2 _flow53_fused(vec3 _flow44_input) {
  _flow53_fused_flow52_arg = PlotUniforms(u.resolution, u.plotCenter, u.plotSpan, u.plotRotation, u.rotationBasis, u.plotPan, u.plotBlend, u.appearance, u.decorations, u.labelStyle, u.decorationOpacity, u.model, u.inverseModel, u.axesModel, u.inverseAxesModel, u.sceneOpacity, u.cameraLens, u.plotCenterZ, u.probe, u.parameterFocusSeed, u.view3d, u.parameterBounds, u.parameterMode, u.curveQuality, u.curvePattern, u.curveTiles, u.surfaceBounds, u.surfaceDomainMode, u.surfaceRange, u.surfaceHeight, u.surfaceDepth, u.surfaceRender, u.surfaceFlags);
  vec2 _flow45_local = max(u.resolution, vec2(1.0));
  vec3 _sel12 = cameraPoint_flow53_fused_flow52_arg(_flow44_input);
  float _flow47_local = mix(u.cameraLens.y, (u.cameraLens.y - _sel12.z), (u.view3d == 2u));
  float _flow48_local = (1.0 / u.cameraLens.x);
  vec3 _flow49_local = _flow162_shared(_sel12.x, _flow45_local.x, _flow45_local.y, _sel12.y, _flow48_local, u.plotPan, _flow47_local, _flow45_local);
  return (_flow49_local.xy / max(_flow49_local.z, 0.101));
}

float axisParameter_u(vec2 pixel, vec3 axis) {
  vec3 origin = axisOriginH_u(axis);
  vec3 direction = _flow27_fused(axis);
  vec3 line = cross(origin, direction);
  vec2 foot = (pixel - ((line.xy * dot(line, vec3(pixel, 1.0))) / max(dot(line.xy, line.xy), 1e-20)));
  vec2 slope = (direction.xy - (foot * direction.z));
  return (dot(((foot * origin.z) - origin.xy), slope) / max(dot(slope, slope), 1e-20));
}

float axisField_u_spec6_cachedSpatialBackground_u_ray(vec2 pixel, vec3 axis) {
  vec3 origin = axisOriginH_u(axis);
  vec3 coefficients = cross(origin, _flow27_fused(axis));
  float magnitude = length(coefficients.xy);
  float distance_ = length((pixel - _flow53_fused(vec3(0.0))));
  distance_ = mix(distance_, (abs(dot(coefficients, vec3(pixel, 1.0))) / magnitude), (magnitude > 1e-12));
  float _sel2;
  if (axisVisible_u(axisParameter_u(pixel, axis), axis)) {
    _sel2 = distanceCoverage(distance_, u.appearance.x);
  } else {
    _sel2 = 0.0;
  }
  return _sel2;
}

vec2 _flow130_shared(vec2 _flow126_input, vec2 _flow127_input, vec2 _flow128_input, float _flow129_input) {
  return (((abs((fract(((_flow126_input / _flow127_input) + 0.5)) - 0.5)) * _flow127_input) / _flow128_input) * (1.0 / max(_flow129_input, 0.0001)));
}

float groundFieldNarrow_u_spec6_cachedSpatialBackground_u_ray(vec3 xLevels, vec3 zLevels) {
  vec2 _licm0 = vec2(xLevels.x, zLevels.x);
  vec2 _licm1 = vec2(xLevels.y, zLevels.y);
  float _licm2 = font.pixelRatio;
  float _licm3 = (1.0 / max(font.pixelRatio, 0.0001));
  float _licm4 = clamp(u.labelStyle.x, 0.5, 2.0);
  float _licm5 = u.appearance.y;
  float _cse0 = abs(_spec6_cachedSpatialBackground_u_ray.direction.y);
  float denominator = mix(_spec6_cachedSpatialBackground_u_ray.direction.y, mix(1e-8, -1e-8, (_spec6_cachedSpatialBackground_u_ray.direction.y < 0.0)), (_cse0 < 1e-8));
  float depth = ((-_spec6_cachedSpatialBackground_u_ray.origin.y) / denominator);
  vec2 ground = (_spec6_cachedSpatialBackground_u_ray.origin + (_spec6_cachedSpatialBackground_u_ray.direction * depth)).xz;
  vec2 gradient = max(vec2(length(vec2(dFdx(ground.x), dFdy(ground.x))), length(vec2(dFdx(ground.y), dFdy(ground.y)))), vec2(1e-20));
  float field = 0.0;
  vec2 _licm6 = vec2((12.0 / _licm4));
  vec2 _licm7 = vec2((28.0 / _licm4));
  for (int level = 0; (level < 2); level = (level + 1)) {
    bool _gv0 = (level == 0);
    vec2 spacing = mix(_licm1, _licm0, bvec2(_gv0));
    vec2 distance_ = _flow130_shared(ground, spacing, gradient, _licm2);
    vec2 separation = ((spacing / gradient) * _licm3);
    vec2 fade = _smoothstep_vec2(_licm6, _licm7, separation);
    vec2 nearest = (floor(((ground / spacing) + 0.5)) * spacing);
    vec2 _sel4;
    if (_gv0) {
      _sel4 = vec2(tickOpacity(nearest.x, xLevels), tickOpacity(nearest.y, zLevels));
    } else {
      _sel4 = vec2(coarseTickOpacity(nearest.x, xLevels), coarseTickOpacity(nearest.y, zLevels));
    }
    vec2 weights = _sel4;
    field = max(field, max(((distanceCoverage(distance_.x, _licm5) * fade.x) * weights.x), ((distanceCoverage(distance_.y, _licm5) * fade.y) * weights.y)));
  }
  return mix(0.0, (field * u.decorationOpacity.x), ((((u.view3d != 2u) || (depth >= 0.101)) && (_cse0 >= 1e-8)) && ((u.decorations & 1u) != 0u)));
}

bool df64_gt(vec2 a, vec2 b) {
  return ((a.x > b.x) || ((a.x == b.x) && (a.y > b.y)));
}

vec2 df64_max(vec2 a, vec2 b) {
  return mix(b, a, bvec2(df64_gt(a, b)));
}

vec3 _flow71_fused(vec3 _flow64_input) {
  vec4 _flow65_local = u.rotationBasis;
  float _flow66_local = ((_flow64_input.y * _flow65_local.w) + (_flow64_input.z * _flow65_local.z));
  float _flow67_local = (((-_flow64_input.y) * _flow65_local.z) + (_flow64_input.z * _flow65_local.w));
  vec3 _flow68_local = vec3(((_flow64_input.x * _flow65_local.y) - (_flow67_local * _flow65_local.x)), _flow66_local, ((_flow64_input.x * _flow65_local.x) + (_flow67_local * _flow65_local.y)));
  return (u.inverseModel * vec4((_flow68_local * vec3(u.plotSpan, max(u.plotSpan.x, u.plotSpan.y))), 0.0)).xyz;
}

vec2 df64_fract(vec2 a, float _fp64_g) {
  float _v0 = floor(a.x);
  bool _v1 = (_v0 == a.x);
  float _v2 = mix(a.x, a.y, _v1);
  float _v3 = mix(_v0, floor(a.y), _v1);
  vec2 _v4 = df64_quickTwoSum((-_v3), _v2, _fp64_g);
  return df64_quickTwoSum(_v4.x, (_v4.y + mix(a.y, (a.x - _v0), _v1)), _fp64_g);
}

vec2 _flow135_shared(vec2 _flow131_input, vec2 _flow132_input, vec2 _flow133_input, vec2 _flow134_input) {
  float _fp64_g = texelFetch(_fp64, ivec2(0, 0), 0).x;
  vec2 _cse0 = vec2(0.5, 0.0);
  return (vec2(df64_narrow(df64_fract(df64_add(df64_div(df64_settle(_flow131_input, _fp64_g), df64_settle(_flow132_input, _fp64_g), _fp64_g), _cse0, _fp64_g), _fp64_g)), df64_narrow(df64_fract(df64_add(df64_div(df64_settle(_flow133_input, _fp64_g), df64_settle(_flow134_input, _fp64_g), _fp64_g), _cse0, _fp64_g), _fp64_g))) - 0.5);
}

float groundField_u_spec6_cachedSpatialBackground_u_ray(vec2 uv, vec3 xLevels, vec3 zLevels) {
  float _fp64_g = texelFetch(_fp64, ivec2(0, 0), 0).x;
  vec2 _licm0 = vec2(xLevels.x, zLevels.x);
  vec2 _licm1 = vec2(xLevels.y, zLevels.y);
  float _licm2 = clamp(u.labelStyle.x, 0.5, 2.0);
  float _licm3 = u.appearance.y;
  vec2 _cse0 = vec2(u.axesOrigin.hi.x, u.axesOrigin.lo.x);
  vec2 _cse1 = vec2(u.axesOrigin.hi.y, u.axesOrigin.lo.y);
  vec2 _cse2 = vec2(u.axesOrigin.hi.z, u.axesOrigin.lo.z);
  if (df64_lt(df64_max(df64_max(df64_abs(_cse0), df64_abs(_cse1)), df64_abs(_cse2)), vec2((min(xLevels.x, zLevels.x) * 1024.0), 0.0))) {
    return groundFieldNarrow_u_spec6_cachedSpatialBackground_u_ray(xLevels, zLevels);
  }
  vec2 screen = ((uv - vec2(0.5)) - u.plotPan);
  vec2 size = max(u.resolution, vec2(1.0));
  vec2 xy = (vec2((screen.x * (size.x / size.y)), screen.y) * u.cameraLens.x);
  vec3 eye = mix(vec3((xy * u.cameraLens.y), u.cameraLens.y), vec3(0.0, 0.0, u.cameraLens.y), bvec3((u.view3d == 2u)));
  vec3 offset = _flow71_fused(eye);
  float _cse3 = abs(_spec6_cachedSpatialBackground_u_ray.direction.y);
  float denominator = mix(_spec6_cachedSpatialBackground_u_ray.direction.y, mix(1e-8, -1e-8, (_spec6_cachedSpatialBackground_u_ray.direction.y < 0.0)), (_cse3 < 1e-8));
  vec2 depth = df64_div((-df64_add(_cse1, vec2(offset.y, 0.0), _fp64_g)), vec2(denominator, 0.0), _fp64_g);
  vec2 gx = df64_sum(df64_add(_cse0, vec2(offset.x, 0.0), _fp64_g), df64_product(vec2(_spec6_cachedSpatialBackground_u_ray.direction.x, 0.0), depth, _fp64_g), _fp64_g);
  vec2 gz = df64_sum(df64_add(_cse2, vec2(offset.z, 0.0), _fp64_g), df64_product(vec2(_spec6_cachedSpatialBackground_u_ray.direction.z, 0.0), depth, _fp64_g), _fp64_g);
  vec2 high = vec2(df64_narrow(gx), df64_narrow(gz));
  vec2 low = vec2(df64_narrow(df64_sub(gx, vec2(high.x, 0.0), _fp64_g)), df64_narrow(df64_sub(gz, vec2(high.y, 0.0), _fp64_g)));
  vec2 dx = (dFdx(high) + dFdx(low));
  vec2 dy = (dFdy(high) + dFdy(low));
  vec2 gradient = max(vec2(length(vec2(dx.x, dy.x)), length(vec2(dx.y, dy.y))), vec2(1e-20));
  float field = 0.0;
  float _cse4 = (1.0 / max(font.pixelRatio, 0.0001));
  vec2 _cse5 = vec2(0.5, 0.0);
  vec2 _licm4 = vec2((12.0 / _licm2));
  vec2 _licm5 = vec2((28.0 / _licm2));
  for (int level = 0; (level < 2); level = (level + 1)) {
    vec2 spacing = mix(_licm1, _licm0, bvec2((level == 0)));
    vec2 sx = wideGridSpacing(spacing.x);
    vec2 sz = wideGridSpacing(spacing.y);
    vec2 phase = _flow135_shared(gx, sx, gz, sz);
    vec2 distance_ = (((abs(phase) * spacing) / gradient) * _cse4);
    vec2 separation = ((spacing / gradient) * _cse4);
    vec2 fade = _smoothstep_vec2(_licm4, _licm5, separation);
    vec2 nx = df64_mul(df64_floor(df64_add(df64_div(gx, df64_settle(sx, _fp64_g), _fp64_g), _cse5, _fp64_g), _fp64_g), sx, _fp64_g);
    vec2 nz = df64_mul(df64_floor(df64_add(df64_div(gz, df64_settle(sz, _fp64_g), _fp64_g), _cse5, _fp64_g), _fp64_g), sz, _fp64_g);
    bool _lc0 = (level != 0);
    vec2 weights = vec2(wideWeight(nx, xLevels, _lc0), wideWeight(nz, zLevels, _lc0));
    field = max(field, max(((distanceCoverage(distance_.x, _licm3) * fade.x) * weights.x), ((distanceCoverage(distance_.y, _licm3) * fade.y) * weights.y)));
  }
  return mix(0.0, (field * u.decorationOpacity.x), ((((u.view3d != 2u) || df64_ge(depth, vec2(0.10100000351667404, -3.516674063064329e-9))) && (_cse3 >= 1e-8)) && ((u.decorations & 1u) != 0u)));
}

bool _flow148_shared(vec3 _flow143_input, vec2 _flow144_input, float _flow145_input, float _flow146_input, float _flow147_input) {
  return ((abs(dot(_flow143_input, vec3(_flow144_input, 1.0))) / _flow145_input) > (((_flow146_input * 6.0) + 12.0) + (1.0 / max(_flow147_input, 0.0001))));
}

bool _flow153_shared(vec2 _flow149_input, vec2 _flow150_input, float _flow151_input, float _flow152_input) {
  return all(lessThanEqual(abs((_flow149_input - _flow150_input)), vec2((((_flow151_input * 0.5) + 4.0) + (1.0 / max(_flow152_input, 0.0001))))));
}

vec4 cachedSpatialTicks_u(vec2 pixel, vec3 axis, int index) {
  float _fp64_g = texelFetch(_fp64, ivec2(0, 0), 0).x;
  int _licm0 = (index * 12);
  bool _licm1 = ((u.decorations & 2u) != 0u);
  bool _licm2 = (u.appearance.x > 0.0);
  float _licm3 = u.appearance.x;
  float _licm4 = font.pixelRatio;
  vec2 _licm5 = axisBase_u(axis);
  float _licm6 = u.labelStyle.y;
  float _licm7 = u.labelStyle.z;
  float _licm8 = u.decorationOpacity.y;
  vec2 size = max(u.resolution, vec2(1.0));
  float fontSize = u.appearance.w;
  vec3 axisLine = cross(axisOriginH_u(axis), _flow27_fused(axis));
  float magnitude = length(axisLine.xy);
  if (((magnitude <= 1e-12) || _flow148_shared(axisLine, pixel, magnitude, fontSize, _licm4))) {
    return vec4(0.0);
  }
  vec2 normal = (axisLine.xy / magnitude);
  float _gv0 = (-normal.x);
  vec2 tangent = vec2(normal.y, _gv0);
  float low = (min(0.0, (normal.y * size.x)) + min(0.0, (_gv0 * size.y)));
  float coordinate = ((dot(pixel, tangent) - low) / max(dot(abs(tangent), size), 1e-20));
  int column = clamp(_f2i(floor((coordinate * float(u.curveTiles.w)))), 0, (int(u.curveTiles.w) - 1));
  vec3 labels = vec3(0.0);
  float ticks = 0.0;
  float _cse0 = (1.0 / max(_licm4, 0.0001));
  float _licm9 = ((fontSize * 0.95) + 6.0);
  vec2 _licm10 = vec2(0.0, (fontSize * 0.65));
  for (int candidate = 0; (candidate < 6); candidate = (candidate + 1)) {
    int row = (_licm0 + (candidate * 2));
    vec4 location = uintBitsToFloat(texelFetch(spatialLabels, ivec2(column, row), int(0u)));
    vec2 at = location.xy;
    vec2 outward = location.zw;
    vec2 anchor = ((at + (outward * _licm9)) + _licm10);
    vec2 delta = (pixel - anchor);
    bool nearLabel = (((_licm1 && (abs(delta.x) <= (fontSize * 9.0))) && (delta.y >= ((((-fontSize) * 1.5) - 3.0) - _cse0))) && (delta.y <= (3.0 + _cse0)));
    bool nearTick = (_licm2 && _flow153_shared(pixel, at, _licm3, _licm4));
    if (((nearLabel == false) && (nearTick == false))) {
      continue;
    }
    vec4 style = uintBitsToFloat(texelFetch(spatialLabels, ivec2(column, (row + 1)), int(0u)));
    if ((nearTick && (style.z > 0.0))) {
      ticks = max(ticks, (tickMark(pixel, at, tangent, 3.0, _licm3) * style.z));
    }
    if ((nearLabel && (style.w > 0.0))) {
      labels = max(labels, ((wideNumberAt(pixel, anchor, df64_add(_licm5, vec2(style.x, 0.0), _fp64_g), style.y, 0.5, fontSize, _licm6, _licm7) * style.w) * _licm8));
    }
  }
  return vec4(ticks, labels);
}

PlotViewport CoordinateUniforms_as_PlotViewport_u() {
  return PlotViewport(u.resolution, u.plotCenter, u.plotSpan, u.plotRotation, u.rotationBasis, u.plotPan, u.plotBlend, u.appearance, u.decorations, u.labelStyle, u.decorationOpacity);
}

vec3 labelColorWide(vec3 color, vec3 layers) {
  vec3 plated = mix(color, vec3(0.995), (layers.z * 0.94));
  return mix(mix(plated, vec3(0.965, 0.973, 0.985), layers.y), vec3(0.25, 0.29, 0.35), layers.x);
}

_spec7_result _spec6_cachedSpatialBackground_u(vec2 uv) {
  _spec6_cachedSpatialBackground_u_licm0 = CoordinateUniforms_as_PlotViewport_u();
  float _licm1 = u.decorationOpacity.z;
  vec2 size = max(u.resolution, vec2(1.0));
  vec2 pixel = (uv * size);
  _spec6_cachedSpatialBackground_u_ray = viewRay(uv, CoordinateUniforms_as_PlotUniforms_u());
  vec3 xLevels = uintBitsToFloat(texelFetch(spatialLabels, ivec2(0, 37), int(0u))).xyz;
  vec3 zLevels = uintBitsToFloat(texelFetch(spatialLabels, ivec2(2, 37), int(0u))).xyz;
  float grid = groundField_u_spec6_cachedSpatialBackground_u_ray(uv, xLevels, zLevels);
  vec3 _cse0 = vec3(1.0, 0.0, 0.0);
  vec4 xTicks = cachedSpatialTicks_u(pixel, _cse0, 0);
  vec3 _cse1 = vec3(0.0, 1.0, 0.0);
  vec4 yTicks = cachedSpatialTicks_u(pixel, _cse1, 1);
  vec3 _cse2 = vec3(0.0, 0.0, 1.0);
  vec4 zTicks = cachedSpatialTicks_u(pixel, _cse2, 2);
  vec3 labels = max(max(xTicks.yzw, yTicks.yzw), zTicks.yzw);
  vec3 color = mix(vec3(0.965, 0.973, 0.985), vec3(0.8, 0.82, 0.85), (grid * 0.65));
  color = mix(color, vec3(0.67, 0.28, 0.25), axisField_u_spec6_cachedSpatialBackground_u_ray(pixel, _cse0));
  color = mix(color, vec3(0.23, 0.47, 0.3), axisField_u_spec6_cachedSpatialBackground_u_ray(pixel, _cse1));
  color = mix(color, vec3(0.4, 0.35, 0.62), axisField_u_spec6_cachedSpatialBackground_u_ray(pixel, _cse2));
  color = mix(color, vec3(0.25, 0.29, 0.35), max(max(xTicks.x, yTicks.x), zTicks.x));
  if (((u.decorations & 4u) != 0u)) {
    for (int index = 0; (index < 3); index = (index + 1)) {
      vec4 name = uintBitsToFloat(texelFetch(spatialLabels, ivec2(index, 36), int(0u)));
      if ((name.w > 0.0)) {
        labels = max(labels, (axisLabel_spec6_cachedSpatialBackground_u_licm0(pixel, name.xy, _f2i(name.z)) * _licm1));
      }
    }
  }
  vec3 _spec10_field = (labels * u.sceneOpacity.x);
  return _spec7_result(_spec10_field);
}

vec4 _spec5_labels(vec2 uv) {
  _spec7_result decor = _spec6_cachedSpatialBackground_u(uv);
  vec3 _cse0 = vec3(0.0);
  vec3 black = labelColorWide(_cse0, decor.labels);
  vec3 white = labelColorWide(vec3(1.0), decor.labels);
  _spec5_labels_cse1 = CoordinateUniforms_as_PlotUniforms_u();
  black = mix(black, surfaceColorBar_spec5_labels_cse1(black, uv), u.sceneOpacity.y);
  white = mix(white, surfaceColorBar_spec5_labels_cse1(white, uv), u.sceneOpacity.y);
  float alpha = clamp((1.0 - (white.x - black.x)), 0.0, 1.0);
  return vec4(mix(_cse0, (black / alpha), bvec3((alpha > 0.0))), alpha);
}
in vec2 uv;
layout(location = 0) out vec4 _ret;

void main() {
  _ret = _spec5_labels(uv);
}
`,blocks:{u:"u_block_",font:"font_block_"},samplers:{spatialLabels:null,glyphAtlas:null,_fp64:null}}}}};var m={color:{srcFactor:"src-alpha",dstFactor:"one-minus-src-alpha",operation:"add"},alpha:{srcFactor:"one",dstFactor:"one-minus-src-alpha",operation:"add"}},d=class{constructor(_,t,i,a){this.owner=_;this.format=t;this.surface=i;this.limit=a;this.program=_.device.load(this.pack)}pack=u;program;labels;backdrop;overlay;cache;async initialize(){let _=["buildSpatialLabels","drawBackdrop",this.surface?"drawSurfaceLabels":"drawLabels"],t=await Promise.allSettled(_.map((a,o)=>this.owner.run(()=>this.program.render({vertex:"fullscreen",fragment:a,targets:[o===0?"rgba32uint":o===2?{format:this.format,blend:m}:this.format]})))),i=t.find(a=>a.status==="rejected");if(i?.status==="rejected")throw i.reason;[this.labels,this.backdrop,this.overlay]=t.map(a=>a.value)}draw(_,t,i,a,o="clear"){let c=new Set(this.pack.entries.filter(l=>l.name===t.vertex||l.name===t.fragment).flatMap(l=>(l.bindings??[]).map(e=>e.name)));_.pass({color:[{target:a,load:o}]},l=>l.draw(t,Object.fromEntries(Object.entries(i).filter(([e])=>c.has(e))),{count:3}))}prepare(_,t,i,a){let o=t.u,c=o.resolution,l=Math.min(this.limit,Math.ceil(Math.hypot(...c)*i)+2),e=a?void 0:this.cache;e||(e={texture:this.owner.device.texture({size:[l,38],format:"rgba32uint"}),key:""},a||(this.cache=e)),e.texture.width!==l&&(e.texture.resize(l,38),e.key="");let f=o.curveTiles,n={...o,model:o.axesModel,inverseModel:o.inverseAxesModel,curveTiles:[f[0],f[1],f[2],l]},r={u:n,glyphAtlas:t.bindings.glyphAtlas,font:{pixelRatio:i},spatialLabels:e.texture},v=JSON.stringify([n.resolution,n.axesOrigin,n.plotSpan,n.plotPan,n.rotationBasis,n.cameraLens,n.view3d,n.appearance,n.labelStyle,n.decorations,n.decorationOpacity,n.sceneOpacity,n.model,n.inverseModel,i]);try{e.key!==v&&(this.draw(_,this.labels,r,e.texture),e.key=v)}catch(s){throw a?e.texture.destroy():e.key="",s}return{bindings:r,finish(s){a?e.texture.destroy():s||(e.key="")}}}background(_,t,i){this.draw(_,this.backdrop,t.bindings,i)}foreground(_,t,i){this.draw(_,this.overlay,t.bindings,i,"load")}dispose(){this.cache?.texture.destroy(),this.cache=void 0}};export{d as CoordinatesRenderer};
