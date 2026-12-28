(() => {
  var Ei = { LEFT: 0, MIDDLE: 1, RIGHT: 2, ROTATE: 0, DOLLY: 1, PAN: 2 }, Ai = { ROTATE: 0, PAN: 1, DOLLY_PAN: 2, DOLLY_ROTATE: 3 }, nu = 0, sc = 1, iu = 2;
  var Ir = 1, su = 2, Ns = 3, Ci = 0, an = 1, dn = 2, Xn = 0, Us = 1, rc = 2, ac = 3, oc = 4, ru = 5;
  var Ji = 100, au = 101, ou = 102, lu = 103, cu = 104, hu = 200, uu = 201, du = 202, fu = 203, lc = 204, cc = 205, pu = 206, mu = 207, gu = 208, _u = 209, xu = 210, yu = 211, vu = 212, Mu = 213, Su = 214, Ua = 0, Fa = 1, Oa = 2, Ms = 3, Ba = 4, za = 5, ka = 6, Va = 7, hc = 0, bu = 1, wu = 2, Nn = 0, uc = 1, dc = 2, fc = 3, pc = 4, mc = 5, gc = 6, _c = 7;
  var xc = 300, Ri = 301, Ki = 302, mo = 303, go = 304, Lr = 306, Ga = 1e3, Hn = 1001, Ha = 1002, Ee = 1003, Tu = 1004;
  var Dr = 1005;
  var Xe = 1006, _o = 1007;
  var Pi = 1008;
  var Mn = 1009, yc = 1010, vc = 1011, Fs = 1012, xo = 1013, Un = 1014, fn = 1015, Fn = 1016, yo = 1017, vo = 1018, Os = 1020, Mc = 35902, Sc = 35899, bc = 1021, wc = 1022, on = 1023, Wn = 1026, Ii = 1027, Tc = 1028, Mo = 1029, Li = 1030, So = 1031;
  var bo = 1033, Nr = 33776, Ur = 33777, Fr = 33778, Or = 33779, wo = 35840, To = 35841, Eo = 35842, Ao = 35843, Co = 36196, Ro = 37492, Po = 37496, Io = 37488, Lo = 37489, Br = 37490, Do = 37491, No = 37808, Uo = 37809, Fo = 37810, Oo = 37811, Bo = 37812, zo = 37813, ko = 37814, Vo = 37815, Go = 37816, Ho = 37817, Wo = 37818, Xo = 37819, qo = 37820, Yo = 37821, $o = 36492, Zo = 36494, Jo = 36495, Ko = 36283, jo = 36284, zr = 36285, Qo = 36286;
  var mr = 2300, Wa = 2301, Da = 2302, Jl = 2303, Kl = 2400, jl = 2401, Ql = 2402;
  var Eu = 3200;
  var Ec = 0, Au = 1, si = "", xn = "srgb", yi = "srgb-linear", gr = "linear", he = "srgb";
  var Na = 7680;
  var Cu = 519, Ru = 512, Pu = 513, Iu = 514, tl = 515, Lu = 516, Du = 517, el = 518, Nu = 519, Uu = 35044, kr = 35048;
  var ji = "300 es", Ln = 2e3, _r = 2001;
  function mf(i) {
    for (let t = i.length - 1; t >= 0; --t) if (i[t] >= 65535) return true;
    return false;
  }
  function gf(i) {
    return ArrayBuffer.isView(i) && !(i instanceof DataView);
  }
  function xr(i) {
    return document.createElementNS("http://www.w3.org/1999/xhtml", i);
  }
  function Fu() {
    let i = xr("canvas");
    return i.style.display = "block", i;
  }
  var Ch = {}, Ss = null;
  function Ac(...i) {
    let t = "THREE." + i.shift();
    Ss ? Ss("log", t, ...i) : console.log(t, ...i);
  }
  function Ou(i) {
    let t = i[0];
    if (typeof t == "string" && t.startsWith("TSL:")) {
      let e = i[1];
      e && e.isStackTrace ? i[0] += " " + e.getLocation() : i[1] = 'Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.';
    }
    return i;
  }
  function Xt(...i) {
    i = Ou(i);
    let t = "THREE." + i.shift();
    if (Ss) Ss("warn", t, ...i);
    else {
      let e = i[0];
      e && e.isStackTrace ? console.warn(e.getError(t)) : console.warn(t, ...i);
    }
  }
  function Yt(...i) {
    i = Ou(i);
    let t = "THREE." + i.shift();
    if (Ss) Ss("error", t, ...i);
    else {
      let e = i[0];
      e && e.isStackTrace ? console.error(e.getError(t)) : console.error(t, ...i);
    }
  }
  function qi(...i) {
    let t = i.join(" ");
    t in Ch || (Ch[t] = true, Xt(...i));
  }
  function Bu(i, t, e) {
    return new Promise(function(n, s) {
      function r() {
        switch (i.clientWaitSync(t, i.SYNC_FLUSH_COMMANDS_BIT, 0)) {
          case i.WAIT_FAILED:
            s();
            break;
          case i.TIMEOUT_EXPIRED:
            setTimeout(r, e);
            break;
          default:
            n();
        }
      }
      setTimeout(r, e);
    });
  }
  var zu = { [Ua]: Fa, [Oa]: ka, [Ba]: Va, [Ms]: za, [Fa]: Ua, [ka]: Oa, [Va]: Ba, [za]: Ms }, Dn = class {
    addEventListener(t, e) {
      this._listeners === void 0 && (this._listeners = {});
      let n = this._listeners;
      n[t] === void 0 && (n[t] = []), n[t].indexOf(e) === -1 && n[t].push(e);
    }
    hasEventListener(t, e) {
      let n = this._listeners;
      return n === void 0 ? false : n[t] !== void 0 && n[t].indexOf(e) !== -1;
    }
    removeEventListener(t, e) {
      let n = this._listeners;
      if (n === void 0) return;
      let s = n[t];
      if (s !== void 0) {
        let r = s.indexOf(e);
        r !== -1 && s.splice(r, 1);
      }
    }
    dispatchEvent(t) {
      let e = this._listeners;
      if (e === void 0) return;
      let n = e[t.type];
      if (n !== void 0) {
        t.target = this;
        let s = n.slice(0);
        for (let r = 0, a = s.length; r < a; r++) s[r].call(this, t);
        t.target = null;
      }
    }
  }, $e = ["00", "01", "02", "03", "04", "05", "06", "07", "08", "09", "0a", "0b", "0c", "0d", "0e", "0f", "10", "11", "12", "13", "14", "15", "16", "17", "18", "19", "1a", "1b", "1c", "1d", "1e", "1f", "20", "21", "22", "23", "24", "25", "26", "27", "28", "29", "2a", "2b", "2c", "2d", "2e", "2f", "30", "31", "32", "33", "34", "35", "36", "37", "38", "39", "3a", "3b", "3c", "3d", "3e", "3f", "40", "41", "42", "43", "44", "45", "46", "47", "48", "49", "4a", "4b", "4c", "4d", "4e", "4f", "50", "51", "52", "53", "54", "55", "56", "57", "58", "59", "5a", "5b", "5c", "5d", "5e", "5f", "60", "61", "62", "63", "64", "65", "66", "67", "68", "69", "6a", "6b", "6c", "6d", "6e", "6f", "70", "71", "72", "73", "74", "75", "76", "77", "78", "79", "7a", "7b", "7c", "7d", "7e", "7f", "80", "81", "82", "83", "84", "85", "86", "87", "88", "89", "8a", "8b", "8c", "8d", "8e", "8f", "90", "91", "92", "93", "94", "95", "96", "97", "98", "99", "9a", "9b", "9c", "9d", "9e", "9f", "a0", "a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8", "a9", "aa", "ab", "ac", "ad", "ae", "af", "b0", "b1", "b2", "b3", "b4", "b5", "b6", "b7", "b8", "b9", "ba", "bb", "bc", "bd", "be", "bf", "c0", "c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "ca", "cb", "cc", "cd", "ce", "cf", "d0", "d1", "d2", "d3", "d4", "d5", "d6", "d7", "d8", "d9", "da", "db", "dc", "dd", "de", "df", "e0", "e1", "e2", "e3", "e4", "e5", "e6", "e7", "e8", "e9", "ea", "eb", "ec", "ed", "ee", "ef", "f0", "f1", "f2", "f3", "f4", "f5", "f6", "f7", "f8", "f9", "fa", "fb", "fc", "fd", "fe", "ff"], Rh = 1234567, fr = Math.PI / 180, bs = 180 / Math.PI;
  function Bs() {
    let i = Math.random() * 4294967295 | 0, t = Math.random() * 4294967295 | 0, e = Math.random() * 4294967295 | 0, n = Math.random() * 4294967295 | 0;
    return ($e[i & 255] + $e[i >> 8 & 255] + $e[i >> 16 & 255] + $e[i >> 24 & 255] + "-" + $e[t & 255] + $e[t >> 8 & 255] + "-" + $e[t >> 16 & 15 | 64] + $e[t >> 24 & 255] + "-" + $e[e & 63 | 128] + $e[e >> 8 & 255] + "-" + $e[e >> 16 & 255] + $e[e >> 24 & 255] + $e[n & 255] + $e[n >> 8 & 255] + $e[n >> 16 & 255] + $e[n >> 24 & 255]).toLowerCase();
  }
  function ee(i, t, e) {
    return Math.max(t, Math.min(e, i));
  }
  function Cc(i, t) {
    return (i % t + t) % t;
  }
  function _f(i, t, e, n, s) {
    return n + (i - t) * (s - n) / (e - t);
  }
  function xf(i, t, e) {
    return i !== t ? (e - i) / (t - i) : 0;
  }
  function pr(i, t, e) {
    return (1 - e) * i + e * t;
  }
  function yf(i, t, e, n) {
    return pr(i, t, 1 - Math.exp(-e * n));
  }
  function vf(i, t = 1) {
    return t - Math.abs(Cc(i, t * 2) - t);
  }
  function Mf(i, t, e) {
    return i <= t ? 0 : i >= e ? 1 : (i = (i - t) / (e - t), i * i * (3 - 2 * i));
  }
  function Sf(i, t, e) {
    return i <= t ? 0 : i >= e ? 1 : (i = (i - t) / (e - t), i * i * i * (i * (i * 6 - 15) + 10));
  }
  function bf(i, t) {
    return i + Math.floor(Math.random() * (t - i + 1));
  }
  function wf(i, t) {
    return i + Math.random() * (t - i);
  }
  function Tf(i) {
    return i * (0.5 - Math.random());
  }
  function Ef(i) {
    i !== void 0 && (Rh = i);
    let t = Rh += 1831565813;
    return t = Math.imul(t ^ t >>> 15, t | 1), t ^= t + Math.imul(t ^ t >>> 7, t | 61), ((t ^ t >>> 14) >>> 0) / 4294967296;
  }
  function Af(i) {
    return i * fr;
  }
  function Cf(i) {
    return i * bs;
  }
  function Rf(i) {
    return i > 0 && Number.isInteger(i) && 2 ** Math.round(Math.log2(i)) === i;
  }
  function Pf(i) {
    return Math.pow(2, Math.ceil(Math.log(i) / Math.LN2));
  }
  function If(i) {
    return Math.pow(2, Math.floor(Math.log(i) / Math.LN2));
  }
  function Lf(i, t, e, n, s) {
    let r = Math.cos, a = Math.sin, o = r(e / 2), l = a(e / 2), c = r((t + n) / 2), u = a((t + n) / 2), p = r((t - n) / 2), h = a((t - n) / 2), m = r((n - t) / 2), _ = a((n - t) / 2);
    switch (s) {
      case "XYX":
        i.set(o * u, l * p, l * h, o * c);
        break;
      case "YZY":
        i.set(l * h, o * u, l * p, o * c);
        break;
      case "ZXZ":
        i.set(l * p, l * h, o * u, o * c);
        break;
      case "XZX":
        i.set(o * u, l * _, l * m, o * c);
        break;
      case "YXY":
        i.set(l * m, o * u, l * _, o * c);
        break;
      case "ZYZ":
        i.set(l * _, l * m, o * u, o * c);
        break;
      default:
        Xt("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: " + s);
    }
  }
  function ys(i, t) {
    switch (t.constructor) {
      case Float32Array:
        return i;
      case Uint32Array:
        return i / 4294967295;
      case Uint16Array:
        return i / 65535;
      case Uint8Array:
      case Uint8ClampedArray:
        return i / 255;
      case Int32Array:
        return Math.max(i / 2147483647, -1);
      case Int16Array:
        return Math.max(i / 32767, -1);
      case Int8Array:
        return Math.max(i / 127, -1);
      default:
        throw new Error("THREE.MathUtils: Invalid component type.");
    }
  }
  function rn(i, t) {
    switch (t.constructor) {
      case Float32Array:
        return i;
      case Uint32Array:
        return Math.round(i * 4294967295);
      case Uint16Array:
        return Math.round(i * 65535);
      case Uint8Array:
      case Uint8ClampedArray:
        return Math.round(i * 255);
      case Int32Array:
        return Math.round(i * 2147483647);
      case Int16Array:
        return Math.round(i * 32767);
      case Int8Array:
        return Math.round(i * 127);
      default:
        throw new Error("THREE.MathUtils: Invalid component type.");
    }
  }
  var zs = { DEG2RAD: fr, RAD2DEG: bs, generateUUID: Bs, clamp: ee, euclideanModulo: Cc, mapLinear: _f, inverseLerp: xf, lerp: pr, damp: yf, pingpong: vf, smoothstep: Mf, smootherstep: Sf, randInt: bf, randFloat: wf, randFloatSpread: Tf, seededRandom: Ef, degToRad: Af, radToDeg: Cf, isPowerOfTwo: Rf, ceilPowerOfTwo: Pf, floorPowerOfTwo: If, setQuaternionFromProperEuler: Lf, normalize: rn, denormalize: ys }, $t = class i {
    static {
      i.prototype.isVector2 = true;
    }
    constructor(t = 0, e = 0) {
      this.x = t, this.y = e;
    }
    get width() {
      return this.x;
    }
    set width(t) {
      this.x = t;
    }
    get height() {
      return this.y;
    }
    set height(t) {
      this.y = t;
    }
    set(t, e) {
      return this.x = t, this.y = e, this;
    }
    setScalar(t) {
      return this.x = t, this.y = t, this;
    }
    setX(t) {
      return this.x = t, this;
    }
    setY(t) {
      return this.y = t, this;
    }
    setComponent(t, e) {
      switch (t) {
        case 0:
          this.x = e;
          break;
        case 1:
          this.y = e;
          break;
        default:
          throw new Error("THREE.Vector2: index is out of range: " + t);
      }
      return this;
    }
    getComponent(t) {
      switch (t) {
        case 0:
          return this.x;
        case 1:
          return this.y;
        default:
          throw new Error("THREE.Vector2: index is out of range: " + t);
      }
    }
    clone() {
      return new this.constructor(this.x, this.y);
    }
    copy(t) {
      return this.x = t.x, this.y = t.y, this;
    }
    add(t) {
      return this.x += t.x, this.y += t.y, this;
    }
    addScalar(t) {
      return this.x += t, this.y += t, this;
    }
    addVectors(t, e) {
      return this.x = t.x + e.x, this.y = t.y + e.y, this;
    }
    addScaledVector(t, e) {
      return this.x += t.x * e, this.y += t.y * e, this;
    }
    sub(t) {
      return this.x -= t.x, this.y -= t.y, this;
    }
    subScalar(t) {
      return this.x -= t, this.y -= t, this;
    }
    subVectors(t, e) {
      return this.x = t.x - e.x, this.y = t.y - e.y, this;
    }
    multiply(t) {
      return this.x *= t.x, this.y *= t.y, this;
    }
    multiplyScalar(t) {
      return this.x *= t, this.y *= t, this;
    }
    divide(t) {
      return this.x /= t.x, this.y /= t.y, this;
    }
    divideScalar(t) {
      return this.multiplyScalar(1 / t);
    }
    applyMatrix3(t) {
      let e = this.x, n = this.y, s = t.elements;
      return this.x = s[0] * e + s[3] * n + s[6], this.y = s[1] * e + s[4] * n + s[7], this;
    }
    min(t) {
      return this.x = Math.min(this.x, t.x), this.y = Math.min(this.y, t.y), this;
    }
    max(t) {
      return this.x = Math.max(this.x, t.x), this.y = Math.max(this.y, t.y), this;
    }
    clamp(t, e) {
      return this.x = ee(this.x, t.x, e.x), this.y = ee(this.y, t.y, e.y), this;
    }
    clampScalar(t, e) {
      return this.x = ee(this.x, t, e), this.y = ee(this.y, t, e), this;
    }
    clampLength(t, e) {
      let n = this.length();
      return this.divideScalar(n || 1).multiplyScalar(ee(n, t, e));
    }
    floor() {
      return this.x = Math.floor(this.x), this.y = Math.floor(this.y), this;
    }
    ceil() {
      return this.x = Math.ceil(this.x), this.y = Math.ceil(this.y), this;
    }
    round() {
      return this.x = Math.round(this.x), this.y = Math.round(this.y), this;
    }
    roundToZero() {
      return this.x = Math.trunc(this.x), this.y = Math.trunc(this.y), this;
    }
    negate() {
      return this.x = -this.x, this.y = -this.y, this;
    }
    dot(t) {
      return this.x * t.x + this.y * t.y;
    }
    cross(t) {
      return this.x * t.y - this.y * t.x;
    }
    lengthSq() {
      return this.x * this.x + this.y * this.y;
    }
    length() {
      return Math.sqrt(this.x * this.x + this.y * this.y);
    }
    manhattanLength() {
      return Math.abs(this.x) + Math.abs(this.y);
    }
    normalize() {
      return this.divideScalar(this.length() || 1);
    }
    angle() {
      return Math.atan2(-this.y, -this.x) + Math.PI;
    }
    angleTo(t) {
      let e = Math.sqrt(this.lengthSq() * t.lengthSq());
      if (e === 0) return Math.PI / 2;
      let n = this.dot(t) / e;
      return Math.acos(ee(n, -1, 1));
    }
    distanceTo(t) {
      return Math.sqrt(this.distanceToSquared(t));
    }
    distanceToSquared(t) {
      let e = this.x - t.x, n = this.y - t.y;
      return e * e + n * n;
    }
    manhattanDistanceTo(t) {
      return Math.abs(this.x - t.x) + Math.abs(this.y - t.y);
    }
    setLength(t) {
      return this.normalize().multiplyScalar(t);
    }
    lerp(t, e) {
      return this.x += (t.x - this.x) * e, this.y += (t.y - this.y) * e, this;
    }
    lerpVectors(t, e, n) {
      return this.x = t.x + (e.x - t.x) * n, this.y = t.y + (e.y - t.y) * n, this;
    }
    equals(t) {
      return t.x === this.x && t.y === this.y;
    }
    fromArray(t, e = 0) {
      return this.x = t[e], this.y = t[e + 1], this;
    }
    toArray(t = [], e = 0) {
      return t[e] = this.x, t[e + 1] = this.y, t;
    }
    fromBufferAttribute(t, e) {
      return this.x = t.getX(e), this.y = t.getY(e), this;
    }
    rotateAround(t, e) {
      let n = Math.cos(e), s = Math.sin(e), r = this.x - t.x, a = this.y - t.y;
      return this.x = r * n - a * s + t.x, this.y = r * s + a * n + t.y, this;
    }
    random() {
      return this.x = Math.random(), this.y = Math.random(), this;
    }
    *[Symbol.iterator]() {
      yield this.x, yield this.y;
    }
  }, Pe = class {
    constructor(t = 0, e = 0, n = 0, s = 1) {
      this.isQuaternion = true, this._x = t, this._y = e, this._z = n, this._w = s;
    }
    static slerpFlat(t, e, n, s, r, a, o) {
      let l = n[s + 0], c = n[s + 1], u = n[s + 2], p = n[s + 3], h = r[a + 0], m = r[a + 1], _ = r[a + 2], y = r[a + 3];
      if (p !== y || l !== h || c !== m || u !== _) {
        let g = l * h + c * m + u * _ + p * y;
        g < 0 && (h = -h, m = -m, _ = -_, y = -y, g = -g);
        let d = 1 - o;
        if (g < 0.9995) {
          let x = Math.acos(g), L = Math.sin(x);
          d = Math.sin(d * x) / L, o = Math.sin(o * x) / L, l = l * d + h * o, c = c * d + m * o, u = u * d + _ * o, p = p * d + y * o;
        } else {
          l = l * d + h * o, c = c * d + m * o, u = u * d + _ * o, p = p * d + y * o;
          let x = 1 / Math.sqrt(l * l + c * c + u * u + p * p);
          l *= x, c *= x, u *= x, p *= x;
        }
      }
      t[e] = l, t[e + 1] = c, t[e + 2] = u, t[e + 3] = p;
    }
    static multiplyQuaternionsFlat(t, e, n, s, r, a) {
      let o = n[s], l = n[s + 1], c = n[s + 2], u = n[s + 3], p = r[a], h = r[a + 1], m = r[a + 2], _ = r[a + 3];
      return t[e] = o * _ + u * p + l * m - c * h, t[e + 1] = l * _ + u * h + c * p - o * m, t[e + 2] = c * _ + u * m + o * h - l * p, t[e + 3] = u * _ - o * p - l * h - c * m, t;
    }
    get x() {
      return this._x;
    }
    set x(t) {
      this._x = t, this._onChangeCallback();
    }
    get y() {
      return this._y;
    }
    set y(t) {
      this._y = t, this._onChangeCallback();
    }
    get z() {
      return this._z;
    }
    set z(t) {
      this._z = t, this._onChangeCallback();
    }
    get w() {
      return this._w;
    }
    set w(t) {
      this._w = t, this._onChangeCallback();
    }
    set(t, e, n, s) {
      return this._x = t, this._y = e, this._z = n, this._w = s, this._onChangeCallback(), this;
    }
    clone() {
      return new this.constructor(this._x, this._y, this._z, this._w);
    }
    copy(t) {
      return this._x = t.x, this._y = t.y, this._z = t.z, this._w = t.w, this._onChangeCallback(), this;
    }
    setFromEuler(t, e = true) {
      let n = t._x, s = t._y, r = t._z, a = t._order, o = Math.cos, l = Math.sin, c = o(n / 2), u = o(s / 2), p = o(r / 2), h = l(n / 2), m = l(s / 2), _ = l(r / 2);
      switch (a) {
        case "XYZ":
          this._x = h * u * p + c * m * _, this._y = c * m * p - h * u * _, this._z = c * u * _ + h * m * p, this._w = c * u * p - h * m * _;
          break;
        case "YXZ":
          this._x = h * u * p + c * m * _, this._y = c * m * p - h * u * _, this._z = c * u * _ - h * m * p, this._w = c * u * p + h * m * _;
          break;
        case "ZXY":
          this._x = h * u * p - c * m * _, this._y = c * m * p + h * u * _, this._z = c * u * _ + h * m * p, this._w = c * u * p - h * m * _;
          break;
        case "ZYX":
          this._x = h * u * p - c * m * _, this._y = c * m * p + h * u * _, this._z = c * u * _ - h * m * p, this._w = c * u * p + h * m * _;
          break;
        case "YZX":
          this._x = h * u * p + c * m * _, this._y = c * m * p + h * u * _, this._z = c * u * _ - h * m * p, this._w = c * u * p - h * m * _;
          break;
        case "XZY":
          this._x = h * u * p - c * m * _, this._y = c * m * p - h * u * _, this._z = c * u * _ + h * m * p, this._w = c * u * p + h * m * _;
          break;
        default:
          Xt("Quaternion: .setFromEuler() encountered an unknown order: " + a);
      }
      return e === true && this._onChangeCallback(), this;
    }
    setFromAxisAngle(t, e) {
      let n = e / 2, s = Math.sin(n);
      return this._x = t.x * s, this._y = t.y * s, this._z = t.z * s, this._w = Math.cos(n), this._onChangeCallback(), this;
    }
    setFromRotationMatrix(t) {
      let e = t.elements, n = e[0], s = e[4], r = e[8], a = e[1], o = e[5], l = e[9], c = e[2], u = e[6], p = e[10], h = n + o + p;
      if (h > 0) {
        let m = 0.5 / Math.sqrt(h + 1);
        this._w = 0.25 / m, this._x = (u - l) * m, this._y = (r - c) * m, this._z = (a - s) * m;
      } else if (n > o && n > p) {
        let m = 2 * Math.sqrt(1 + n - o - p);
        this._w = (u - l) / m, this._x = 0.25 * m, this._y = (s + a) / m, this._z = (r + c) / m;
      } else if (o > p) {
        let m = 2 * Math.sqrt(1 + o - n - p);
        this._w = (r - c) / m, this._x = (s + a) / m, this._y = 0.25 * m, this._z = (l + u) / m;
      } else {
        let m = 2 * Math.sqrt(1 + p - n - o);
        this._w = (a - s) / m, this._x = (r + c) / m, this._y = (l + u) / m, this._z = 0.25 * m;
      }
      return this._onChangeCallback(), this;
    }
    setFromUnitVectors(t, e) {
      let n = t.dot(e) + 1;
      return n < 1e-8 ? (n = 0, Math.abs(t.x) > Math.abs(t.z) ? (this._x = -t.y, this._y = t.x, this._z = 0, this._w = n) : (this._x = 0, this._y = -t.z, this._z = t.y, this._w = n)) : (this._x = t.y * e.z - t.z * e.y, this._y = t.z * e.x - t.x * e.z, this._z = t.x * e.y - t.y * e.x, this._w = n), this.normalize();
    }
    angleTo(t) {
      return 2 * Math.acos(Math.abs(ee(this.dot(t), -1, 1)));
    }
    rotateTowards(t, e) {
      let n = this.angleTo(t);
      if (n === 0) return this;
      let s = Math.min(1, e / n);
      return this.slerp(t, s), this;
    }
    identity() {
      return this.set(0, 0, 0, 1);
    }
    invert() {
      return this.conjugate();
    }
    conjugate() {
      return this._x *= -1, this._y *= -1, this._z *= -1, this._onChangeCallback(), this;
    }
    dot(t) {
      return this._x * t._x + this._y * t._y + this._z * t._z + this._w * t._w;
    }
    lengthSq() {
      return this._x * this._x + this._y * this._y + this._z * this._z + this._w * this._w;
    }
    length() {
      return Math.sqrt(this._x * this._x + this._y * this._y + this._z * this._z + this._w * this._w);
    }
    normalize() {
      let t = this.length();
      return t === 0 ? (this._x = 0, this._y = 0, this._z = 0, this._w = 1) : (t = 1 / t, this._x = this._x * t, this._y = this._y * t, this._z = this._z * t, this._w = this._w * t), this._onChangeCallback(), this;
    }
    multiply(t) {
      return this.multiplyQuaternions(this, t);
    }
    premultiply(t) {
      return this.multiplyQuaternions(t, this);
    }
    multiplyQuaternions(t, e) {
      let n = t._x, s = t._y, r = t._z, a = t._w, o = e._x, l = e._y, c = e._z, u = e._w;
      return this._x = n * u + a * o + s * c - r * l, this._y = s * u + a * l + r * o - n * c, this._z = r * u + a * c + n * l - s * o, this._w = a * u - n * o - s * l - r * c, this._onChangeCallback(), this;
    }
    slerp(t, e) {
      let n = t._x, s = t._y, r = t._z, a = t._w, o = this.dot(t);
      o < 0 && (n = -n, s = -s, r = -r, a = -a, o = -o);
      let l = 1 - e;
      if (o < 0.9995) {
        let c = Math.acos(o), u = Math.sin(c);
        l = Math.sin(l * c) / u, e = Math.sin(e * c) / u, this._x = this._x * l + n * e, this._y = this._y * l + s * e, this._z = this._z * l + r * e, this._w = this._w * l + a * e, this._onChangeCallback();
      } else this._x = this._x * l + n * e, this._y = this._y * l + s * e, this._z = this._z * l + r * e, this._w = this._w * l + a * e, this.normalize();
      return this;
    }
    slerpQuaternions(t, e, n) {
      return this.copy(t).slerp(e, n);
    }
    random() {
      let t = 2 * Math.PI * Math.random(), e = 2 * Math.PI * Math.random(), n = Math.random(), s = Math.sqrt(1 - n), r = Math.sqrt(n);
      return this.set(s * Math.sin(t), s * Math.cos(t), r * Math.sin(e), r * Math.cos(e));
    }
    equals(t) {
      return t._x === this._x && t._y === this._y && t._z === this._z && t._w === this._w;
    }
    fromArray(t, e = 0) {
      return this._x = t[e], this._y = t[e + 1], this._z = t[e + 2], this._w = t[e + 3], this._onChangeCallback(), this;
    }
    toArray(t = [], e = 0) {
      return t[e] = this._x, t[e + 1] = this._y, t[e + 2] = this._z, t[e + 3] = this._w, t;
    }
    fromBufferAttribute(t, e) {
      return this._x = t.getX(e), this._y = t.getY(e), this._z = t.getZ(e), this._w = t.getW(e), this._onChangeCallback(), this;
    }
    toJSON() {
      return this.toArray();
    }
    _onChange(t) {
      return this._onChangeCallback = t, this;
    }
    _onChangeCallback() {
    }
    *[Symbol.iterator]() {
      yield this._x, yield this._y, yield this._z, yield this._w;
    }
  }, U = class i {
    static {
      i.prototype.isVector3 = true;
    }
    constructor(t = 0, e = 0, n = 0) {
      this.x = t, this.y = e, this.z = n;
    }
    set(t, e, n) {
      return n === void 0 && (n = this.z), this.x = t, this.y = e, this.z = n, this;
    }
    setScalar(t) {
      return this.x = t, this.y = t, this.z = t, this;
    }
    setX(t) {
      return this.x = t, this;
    }
    setY(t) {
      return this.y = t, this;
    }
    setZ(t) {
      return this.z = t, this;
    }
    setComponent(t, e) {
      switch (t) {
        case 0:
          this.x = e;
          break;
        case 1:
          this.y = e;
          break;
        case 2:
          this.z = e;
          break;
        default:
          throw new Error("THREE.Vector3: index is out of range: " + t);
      }
      return this;
    }
    getComponent(t) {
      switch (t) {
        case 0:
          return this.x;
        case 1:
          return this.y;
        case 2:
          return this.z;
        default:
          throw new Error("THREE.Vector3: index is out of range: " + t);
      }
    }
    clone() {
      return new this.constructor(this.x, this.y, this.z);
    }
    copy(t) {
      return this.x = t.x, this.y = t.y, this.z = t.z, this;
    }
    add(t) {
      return this.x += t.x, this.y += t.y, this.z += t.z, this;
    }
    addScalar(t) {
      return this.x += t, this.y += t, this.z += t, this;
    }
    addVectors(t, e) {
      return this.x = t.x + e.x, this.y = t.y + e.y, this.z = t.z + e.z, this;
    }
    addScaledVector(t, e) {
      return this.x += t.x * e, this.y += t.y * e, this.z += t.z * e, this;
    }
    sub(t) {
      return this.x -= t.x, this.y -= t.y, this.z -= t.z, this;
    }
    subScalar(t) {
      return this.x -= t, this.y -= t, this.z -= t, this;
    }
    subVectors(t, e) {
      return this.x = t.x - e.x, this.y = t.y - e.y, this.z = t.z - e.z, this;
    }
    multiply(t) {
      return this.x *= t.x, this.y *= t.y, this.z *= t.z, this;
    }
    multiplyScalar(t) {
      return this.x *= t, this.y *= t, this.z *= t, this;
    }
    multiplyVectors(t, e) {
      return this.x = t.x * e.x, this.y = t.y * e.y, this.z = t.z * e.z, this;
    }
    applyEuler(t) {
      return this.applyQuaternion(Ph.setFromEuler(t));
    }
    applyAxisAngle(t, e) {
      return this.applyQuaternion(Ph.setFromAxisAngle(t, e));
    }
    applyMatrix3(t) {
      let e = this.x, n = this.y, s = this.z, r = t.elements;
      return this.x = r[0] * e + r[3] * n + r[6] * s, this.y = r[1] * e + r[4] * n + r[7] * s, this.z = r[2] * e + r[5] * n + r[8] * s, this;
    }
    applyNormalMatrix(t) {
      return this.applyMatrix3(t).normalize();
    }
    applyMatrix4(t) {
      let e = this.x, n = this.y, s = this.z, r = t.elements, a = 1 / (r[3] * e + r[7] * n + r[11] * s + r[15]);
      return this.x = (r[0] * e + r[4] * n + r[8] * s + r[12]) * a, this.y = (r[1] * e + r[5] * n + r[9] * s + r[13]) * a, this.z = (r[2] * e + r[6] * n + r[10] * s + r[14]) * a, this;
    }
    applyQuaternion(t) {
      let e = this.x, n = this.y, s = this.z, r = t.x, a = t.y, o = t.z, l = t.w, c = 2 * (a * s - o * n), u = 2 * (o * e - r * s), p = 2 * (r * n - a * e);
      return this.x = e + l * c + a * p - o * u, this.y = n + l * u + o * c - r * p, this.z = s + l * p + r * u - a * c, this;
    }
    project(t) {
      return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix);
    }
    unproject(t) {
      return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld);
    }
    transformDirection(t) {
      let e = this.x, n = this.y, s = this.z, r = t.elements;
      return this.x = r[0] * e + r[4] * n + r[8] * s, this.y = r[1] * e + r[5] * n + r[9] * s, this.z = r[2] * e + r[6] * n + r[10] * s, this.normalize();
    }
    divide(t) {
      return this.x /= t.x, this.y /= t.y, this.z /= t.z, this;
    }
    divideScalar(t) {
      return this.multiplyScalar(1 / t);
    }
    min(t) {
      return this.x = Math.min(this.x, t.x), this.y = Math.min(this.y, t.y), this.z = Math.min(this.z, t.z), this;
    }
    max(t) {
      return this.x = Math.max(this.x, t.x), this.y = Math.max(this.y, t.y), this.z = Math.max(this.z, t.z), this;
    }
    clamp(t, e) {
      return this.x = ee(this.x, t.x, e.x), this.y = ee(this.y, t.y, e.y), this.z = ee(this.z, t.z, e.z), this;
    }
    clampScalar(t, e) {
      return this.x = ee(this.x, t, e), this.y = ee(this.y, t, e), this.z = ee(this.z, t, e), this;
    }
    clampLength(t, e) {
      let n = this.length();
      return this.divideScalar(n || 1).multiplyScalar(ee(n, t, e));
    }
    floor() {
      return this.x = Math.floor(this.x), this.y = Math.floor(this.y), this.z = Math.floor(this.z), this;
    }
    ceil() {
      return this.x = Math.ceil(this.x), this.y = Math.ceil(this.y), this.z = Math.ceil(this.z), this;
    }
    round() {
      return this.x = Math.round(this.x), this.y = Math.round(this.y), this.z = Math.round(this.z), this;
    }
    roundToZero() {
      return this.x = Math.trunc(this.x), this.y = Math.trunc(this.y), this.z = Math.trunc(this.z), this;
    }
    negate() {
      return this.x = -this.x, this.y = -this.y, this.z = -this.z, this;
    }
    dot(t) {
      return this.x * t.x + this.y * t.y + this.z * t.z;
    }
    lengthSq() {
      return this.x * this.x + this.y * this.y + this.z * this.z;
    }
    length() {
      return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z);
    }
    manhattanLength() {
      return Math.abs(this.x) + Math.abs(this.y) + Math.abs(this.z);
    }
    normalize() {
      return this.divideScalar(this.length() || 1);
    }
    setLength(t) {
      return this.normalize().multiplyScalar(t);
    }
    lerp(t, e) {
      return this.x += (t.x - this.x) * e, this.y += (t.y - this.y) * e, this.z += (t.z - this.z) * e, this;
    }
    lerpVectors(t, e, n) {
      return this.x = t.x + (e.x - t.x) * n, this.y = t.y + (e.y - t.y) * n, this.z = t.z + (e.z - t.z) * n, this;
    }
    cross(t) {
      return this.crossVectors(this, t);
    }
    crossVectors(t, e) {
      let n = t.x, s = t.y, r = t.z, a = e.x, o = e.y, l = e.z;
      return this.x = s * l - r * o, this.y = r * a - n * l, this.z = n * o - s * a, this;
    }
    projectOnVector(t) {
      let e = t.lengthSq();
      if (e === 0) return this.set(0, 0, 0);
      let n = t.dot(this) / e;
      return this.copy(t).multiplyScalar(n);
    }
    projectOnPlane(t) {
      return Rl.copy(this).projectOnVector(t), this.sub(Rl);
    }
    reflect(t) {
      return this.sub(Rl.copy(t).multiplyScalar(2 * this.dot(t)));
    }
    angleTo(t) {
      let e = Math.sqrt(this.lengthSq() * t.lengthSq());
      if (e === 0) return Math.PI / 2;
      let n = this.dot(t) / e;
      return Math.acos(ee(n, -1, 1));
    }
    distanceTo(t) {
      return Math.sqrt(this.distanceToSquared(t));
    }
    distanceToSquared(t) {
      let e = this.x - t.x, n = this.y - t.y, s = this.z - t.z;
      return e * e + n * n + s * s;
    }
    manhattanDistanceTo(t) {
      return Math.abs(this.x - t.x) + Math.abs(this.y - t.y) + Math.abs(this.z - t.z);
    }
    setFromSpherical(t) {
      return this.setFromSphericalCoords(t.radius, t.phi, t.theta);
    }
    setFromSphericalCoords(t, e, n) {
      let s = Math.sin(e) * t;
      return this.x = s * Math.sin(n), this.y = Math.cos(e) * t, this.z = s * Math.cos(n), this;
    }
    setFromCylindrical(t) {
      return this.setFromCylindricalCoords(t.radius, t.theta, t.y);
    }
    setFromCylindricalCoords(t, e, n) {
      return this.x = t * Math.sin(e), this.y = n, this.z = t * Math.cos(e), this;
    }
    setFromMatrixPosition(t) {
      let e = t.elements;
      return this.x = e[12], this.y = e[13], this.z = e[14], this;
    }
    setFromMatrixScale(t) {
      let e = this.setFromMatrixColumn(t, 0).length(), n = this.setFromMatrixColumn(t, 1).length(), s = this.setFromMatrixColumn(t, 2).length();
      return this.x = e, this.y = n, this.z = s, this;
    }
    setFromMatrixColumn(t, e) {
      return this.fromArray(t.elements, e * 4);
    }
    setFromMatrix3Column(t, e) {
      return this.fromArray(t.elements, e * 3);
    }
    setFromEuler(t) {
      return this.x = t._x, this.y = t._y, this.z = t._z, this;
    }
    setFromColor(t) {
      return this.x = t.r, this.y = t.g, this.z = t.b, this;
    }
    equals(t) {
      return t.x === this.x && t.y === this.y && t.z === this.z;
    }
    fromArray(t, e = 0) {
      return this.x = t[e], this.y = t[e + 1], this.z = t[e + 2], this;
    }
    toArray(t = [], e = 0) {
      return t[e] = this.x, t[e + 1] = this.y, t[e + 2] = this.z, t;
    }
    fromBufferAttribute(t, e) {
      return this.x = t.getX(e), this.y = t.getY(e), this.z = t.getZ(e), this;
    }
    random() {
      return this.x = Math.random(), this.y = Math.random(), this.z = Math.random(), this;
    }
    randomDirection() {
      let t = Math.random() * Math.PI * 2, e = Math.random() * 2 - 1, n = Math.sqrt(1 - e * e);
      return this.x = n * Math.cos(t), this.y = e, this.z = n * Math.sin(t), this;
    }
    *[Symbol.iterator]() {
      yield this.x, yield this.y, yield this.z;
    }
  }, Rl = new U(), Ph = new Pe(), Zt = class i {
    static {
      i.prototype.isMatrix3 = true;
    }
    constructor(t, e, n, s, r, a, o, l, c) {
      this.elements = [1, 0, 0, 0, 1, 0, 0, 0, 1], t !== void 0 && this.set(t, e, n, s, r, a, o, l, c);
    }
    set(t, e, n, s, r, a, o, l, c) {
      let u = this.elements;
      return u[0] = t, u[1] = s, u[2] = o, u[3] = e, u[4] = r, u[5] = l, u[6] = n, u[7] = a, u[8] = c, this;
    }
    identity() {
      return this.set(1, 0, 0, 0, 1, 0, 0, 0, 1), this;
    }
    copy(t) {
      let e = this.elements, n = t.elements;
      return e[0] = n[0], e[1] = n[1], e[2] = n[2], e[3] = n[3], e[4] = n[4], e[5] = n[5], e[6] = n[6], e[7] = n[7], e[8] = n[8], this;
    }
    extractBasis(t, e, n) {
      return t.setFromMatrix3Column(this, 0), e.setFromMatrix3Column(this, 1), n.setFromMatrix3Column(this, 2), this;
    }
    setFromMatrix4(t) {
      let e = t.elements;
      return this.set(e[0], e[4], e[8], e[1], e[5], e[9], e[2], e[6], e[10]), this;
    }
    multiply(t) {
      return this.multiplyMatrices(this, t);
    }
    premultiply(t) {
      return this.multiplyMatrices(t, this);
    }
    multiplyMatrices(t, e) {
      let n = t.elements, s = e.elements, r = this.elements, a = n[0], o = n[3], l = n[6], c = n[1], u = n[4], p = n[7], h = n[2], m = n[5], _ = n[8], y = s[0], g = s[3], d = s[6], x = s[1], L = s[4], w = s[7], E = s[2], T = s[5], D = s[8];
      return r[0] = a * y + o * x + l * E, r[3] = a * g + o * L + l * T, r[6] = a * d + o * w + l * D, r[1] = c * y + u * x + p * E, r[4] = c * g + u * L + p * T, r[7] = c * d + u * w + p * D, r[2] = h * y + m * x + _ * E, r[5] = h * g + m * L + _ * T, r[8] = h * d + m * w + _ * D, this;
    }
    multiplyScalar(t) {
      let e = this.elements;
      return e[0] *= t, e[3] *= t, e[6] *= t, e[1] *= t, e[4] *= t, e[7] *= t, e[2] *= t, e[5] *= t, e[8] *= t, this;
    }
    determinant() {
      let t = this.elements, e = t[0], n = t[1], s = t[2], r = t[3], a = t[4], o = t[5], l = t[6], c = t[7], u = t[8];
      return e * a * u - e * o * c - n * r * u + n * o * l + s * r * c - s * a * l;
    }
    invert() {
      let t = this.elements, e = t[0], n = t[1], s = t[2], r = t[3], a = t[4], o = t[5], l = t[6], c = t[7], u = t[8], p = u * a - o * c, h = o * l - u * r, m = c * r - a * l, _ = e * p + n * h + s * m;
      if (_ === 0) return this.set(0, 0, 0, 0, 0, 0, 0, 0, 0);
      let y = 1 / _;
      return t[0] = p * y, t[1] = (s * c - u * n) * y, t[2] = (o * n - s * a) * y, t[3] = h * y, t[4] = (u * e - s * l) * y, t[5] = (s * r - o * e) * y, t[6] = m * y, t[7] = (n * l - c * e) * y, t[8] = (a * e - n * r) * y, this;
    }
    transpose() {
      let t, e = this.elements;
      return t = e[1], e[1] = e[3], e[3] = t, t = e[2], e[2] = e[6], e[6] = t, t = e[5], e[5] = e[7], e[7] = t, this;
    }
    getNormalMatrix(t) {
      return this.setFromMatrix4(t).invert().transpose();
    }
    transposeIntoArray(t) {
      let e = this.elements;
      return t[0] = e[0], t[1] = e[3], t[2] = e[6], t[3] = e[1], t[4] = e[4], t[5] = e[7], t[6] = e[2], t[7] = e[5], t[8] = e[8], this;
    }
    setUvTransform(t, e, n, s, r, a, o) {
      let l = Math.cos(r), c = Math.sin(r);
      return this.set(n * l, n * c, -n * (l * a + c * o) + a + t, -s * c, s * l, -s * (-c * a + l * o) + o + e, 0, 0, 1), this;
    }
    scale(t, e) {
      return qi("Matrix3: .scale() is deprecated. Use .makeScale() instead."), this.premultiply(Pl.makeScale(t, e)), this;
    }
    rotate(t) {
      return qi("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."), this.premultiply(Pl.makeRotation(-t)), this;
    }
    translate(t, e) {
      return qi("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."), this.premultiply(Pl.makeTranslation(t, e)), this;
    }
    makeTranslation(t, e) {
      return t.isVector2 ? this.set(1, 0, t.x, 0, 1, t.y, 0, 0, 1) : this.set(1, 0, t, 0, 1, e, 0, 0, 1), this;
    }
    makeRotation(t) {
      let e = Math.cos(t), n = Math.sin(t);
      return this.set(e, -n, 0, n, e, 0, 0, 0, 1), this;
    }
    makeScale(t, e) {
      return this.set(t, 0, 0, 0, e, 0, 0, 0, 1), this;
    }
    equals(t) {
      let e = this.elements, n = t.elements;
      for (let s = 0; s < 9; s++) if (e[s] !== n[s]) return false;
      return true;
    }
    fromArray(t, e = 0) {
      for (let n = 0; n < 9; n++) this.elements[n] = t[n + e];
      return this;
    }
    toArray(t = [], e = 0) {
      let n = this.elements;
      return t[e] = n[0], t[e + 1] = n[1], t[e + 2] = n[2], t[e + 3] = n[3], t[e + 4] = n[4], t[e + 5] = n[5], t[e + 6] = n[6], t[e + 7] = n[7], t[e + 8] = n[8], t;
    }
    clone() {
      return new this.constructor().fromArray(this.elements);
    }
  }, Pl = new Zt(), Ih = new Zt().set(0.4123908, 0.3575843, 0.1804808, 0.212639, 0.7151687, 0.0721923, 0.0193308, 0.1191948, 0.9505322), Lh = new Zt().set(3.2409699, -1.5373832, -0.4986108, -0.9692436, 1.8759675, 0.0415551, 0.0556301, -0.203977, 1.0569715);
  function Df() {
    let i = { enabled: true, workingColorSpace: yi, spaces: {}, convert: function(s, r, a) {
      return this.enabled === false || r === a || !r || !a || (this.spaces[r].transfer === he && (s.r = ei(s.r), s.g = ei(s.g), s.b = ei(s.b)), this.spaces[r].primaries !== this.spaces[a].primaries && (s.applyMatrix3(this.spaces[r].toXYZ), s.applyMatrix3(this.spaces[a].fromXYZ)), this.spaces[a].transfer === he && (s.r = vs(s.r), s.g = vs(s.g), s.b = vs(s.b))), s;
    }, workingToColorSpace: function(s, r) {
      return this.convert(s, this.workingColorSpace, r);
    }, colorSpaceToWorking: function(s, r) {
      return this.convert(s, r, this.workingColorSpace);
    }, getPrimaries: function(s) {
      return this.spaces[s].primaries;
    }, getTransfer: function(s) {
      return s === si ? gr : this.spaces[s].transfer;
    }, getToneMappingMode: function(s) {
      return this.spaces[s].outputColorSpaceConfig.toneMappingMode || "standard";
    }, getLuminanceCoefficients: function(s, r = this.workingColorSpace) {
      return s.fromArray(this.spaces[r].luminanceCoefficients);
    }, define: function(s) {
      Object.assign(this.spaces, s);
    }, _getMatrix: function(s, r, a) {
      return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ);
    }, _getDrawingBufferColorSpace: function(s) {
      return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace;
    }, _getUnpackColorSpace: function(s = this.workingColorSpace) {
      return this.spaces[s].workingColorSpaceConfig.unpackColorSpace;
    }, fromWorkingColorSpace: function(s, r) {
      return qi("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."), i.workingToColorSpace(s, r);
    }, toWorkingColorSpace: function(s, r) {
      return qi("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."), i.colorSpaceToWorking(s, r);
    } }, t = [0.64, 0.33, 0.3, 0.6, 0.15, 0.06], e = [0.2126, 0.7152, 0.0722], n = [0.3127, 0.329];
    return i.define({ [yi]: { primaries: t, whitePoint: n, transfer: gr, toXYZ: Ih, fromXYZ: Lh, luminanceCoefficients: e, workingColorSpaceConfig: { unpackColorSpace: xn }, outputColorSpaceConfig: { drawingBufferColorSpace: xn } }, [xn]: { primaries: t, whitePoint: n, transfer: he, toXYZ: Ih, fromXYZ: Lh, luminanceCoefficients: e, outputColorSpaceConfig: { drawingBufferColorSpace: xn } } }), i;
  }
  var se = Df();
  function ei(i) {
    return i < 0.04045 ? i * 0.0773993808 : Math.pow(i * 0.9478672986 + 0.0521327014, 2.4);
  }
  function vs(i) {
    return i < 31308e-7 ? i * 12.92 : 1.055 * Math.pow(i, 0.41666) - 0.055;
  }
  var as, Xa = class {
    static getDataURL(t, e = "image/png") {
      if (/^data:/i.test(t.src) || typeof HTMLCanvasElement > "u") return t.src;
      let n;
      if (t instanceof HTMLCanvasElement) n = t;
      else {
        as === void 0 && (as = xr("canvas")), as.width = t.width, as.height = t.height;
        let s = as.getContext("2d");
        t instanceof ImageData ? s.putImageData(t, 0, 0) : s.drawImage(t, 0, 0, t.width, t.height), n = as;
      }
      return n.toDataURL(e);
    }
    static sRGBToLinear(t) {
      if (typeof HTMLImageElement < "u" && t instanceof HTMLImageElement || typeof HTMLCanvasElement < "u" && t instanceof HTMLCanvasElement || typeof ImageBitmap < "u" && t instanceof ImageBitmap) {
        let e = xr("canvas");
        e.width = t.width, e.height = t.height;
        let n = e.getContext("2d");
        n.drawImage(t, 0, 0, t.width, t.height);
        let s = n.getImageData(0, 0, t.width, t.height), r = s.data;
        for (let a = 0; a < r.length; a++) r[a] = ei(r[a] / 255) * 255;
        return n.putImageData(s, 0, 0), e;
      } else if (t.data) {
        let e = t.data.slice(0);
        for (let n = 0; n < e.length; n++) e instanceof Uint8Array || e instanceof Uint8ClampedArray ? e[n] = Math.floor(ei(e[n] / 255) * 255) : e[n] = ei(e[n]);
        return { data: e, width: t.width, height: t.height };
      } else return Xt("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."), t;
    }
  }, Nf = 0, ws = class {
    constructor(t = null) {
      this.isTextureSource = true, Object.defineProperty(this, "id", { value: Nf++ }), this.uuid = Bs(), this.data = t, this.dataReady = true, this.version = 0;
    }
    getSize(t) {
      let e = this.data;
      return typeof HTMLVideoElement < "u" && e instanceof HTMLVideoElement ? t.set(e.videoWidth, e.videoHeight, 0) : typeof VideoFrame < "u" && e instanceof VideoFrame ? t.set(e.displayWidth, e.displayHeight, 0) : e !== null ? t.set(e.width, e.height, e.depth || 0) : t.set(0, 0, 0), t;
    }
    set needsUpdate(t) {
      t === true && this.version++;
    }
    toJSON(t) {
      let e = t === void 0 || typeof t == "string";
      if (!e && t.images[this.uuid] !== void 0) return t.images[this.uuid];
      let n = { uuid: this.uuid, url: "" }, s = this.data;
      if (s !== null) {
        let r;
        if (Array.isArray(s)) {
          r = [];
          for (let a = 0, o = s.length; a < o; a++) s[a].isDataTexture ? r.push(Il(s[a].image)) : r.push(Il(s[a]));
        } else r = Il(s);
        n.url = r;
      }
      return e || (t.images[this.uuid] = n), n;
    }
  };
  function Il(i) {
    return typeof HTMLImageElement < "u" && i instanceof HTMLImageElement || typeof HTMLCanvasElement < "u" && i instanceof HTMLCanvasElement || typeof ImageBitmap < "u" && i instanceof ImageBitmap ? Xa.getDataURL(i) : i.data ? { data: Array.from(i.data), width: i.width, height: i.height, type: i.data.constructor.name } : (Xt("Texture: Unable to serialize Texture."), {});
  }
  var Uf = 0, Ll = new U(), hn = class i extends Dn {
    constructor(t = i.DEFAULT_IMAGE, e = i.DEFAULT_MAPPING, n = Hn, s = Hn, r = Xe, a = Pi, o = on, l = Mn, c = i.DEFAULT_ANISOTROPY, u = si) {
      super(), this.isTexture = true, Object.defineProperty(this, "id", { value: Uf++ }), this.uuid = Bs(), this.name = "", this.source = new ws(t), this.mipmaps = [], this.mapping = e, this.channel = 0, this.wrapS = n, this.wrapT = s, this.magFilter = r, this.minFilter = a, this.anisotropy = c, this.format = o, this.internalFormat = null, this.type = l, this.offset = new $t(0, 0), this.repeat = new $t(1, 1), this.center = new $t(0, 0), this.rotation = 0, this.matrixAutoUpdate = true, this.matrix = new Zt(), this.generateMipmaps = true, this.premultiplyAlpha = false, this.flipY = true, this.unpackAlignment = 4, this.colorSpace = u, this.userData = {}, this.updateRanges = [], this.version = 0, this.onUpdate = null, this.renderTarget = null, this.isRenderTargetTexture = false, this.isArrayTexture = !!(t && t.depth && t.depth > 1), this.pmremVersion = 0, this.normalized = false;
    }
    get width() {
      return this.source.getSize(Ll).x;
    }
    get height() {
      return this.source.getSize(Ll).y;
    }
    get depth() {
      return this.source.getSize(Ll).z;
    }
    get image() {
      return this.source.data;
    }
    set image(t) {
      this.source.data = t;
    }
    updateMatrix() {
      this.matrix.setUvTransform(this.offset.x, this.offset.y, this.repeat.x, this.repeat.y, this.rotation, this.center.x, this.center.y);
    }
    addUpdateRange(t, e) {
      this.updateRanges.push({ start: t, count: e });
    }
    clearUpdateRanges() {
      this.updateRanges.length = 0;
    }
    clone() {
      return new this.constructor().copy(this);
    }
    copy(t) {
      return this.name = t.name, this.source = t.source, this.mipmaps = t.mipmaps.slice(0), this.mapping = t.mapping, this.channel = t.channel, this.wrapS = t.wrapS, this.wrapT = t.wrapT, this.magFilter = t.magFilter, this.minFilter = t.minFilter, this.anisotropy = t.anisotropy, this.format = t.format, this.internalFormat = t.internalFormat, this.type = t.type, this.normalized = t.normalized, this.offset.copy(t.offset), this.repeat.copy(t.repeat), this.center.copy(t.center), this.rotation = t.rotation, this.matrixAutoUpdate = t.matrixAutoUpdate, this.matrix.copy(t.matrix), this.generateMipmaps = t.generateMipmaps, this.premultiplyAlpha = t.premultiplyAlpha, this.flipY = t.flipY, this.unpackAlignment = t.unpackAlignment, this.colorSpace = t.colorSpace, this.renderTarget = t.renderTarget, this.isRenderTargetTexture = t.isRenderTargetTexture, this.isArrayTexture = t.isArrayTexture, this.userData = JSON.parse(JSON.stringify(t.userData)), this.needsUpdate = true, this;
    }
    setValues(t) {
      for (let e in t) {
        let n = t[e];
        if (n === void 0) {
          Xt(`Texture.setValues(): parameter '${e}' has value of undefined.`);
          continue;
        }
        let s = this[e];
        if (s === void 0) {
          Xt(`Texture.setValues(): property '${e}' does not exist.`);
          continue;
        }
        s && n && s.isVector2 && n.isVector2 || s && n && s.isVector3 && n.isVector3 || s && n && s.isMatrix3 && n.isMatrix3 ? s.copy(n) : this[e] = n;
      }
    }
    toJSON(t) {
      let e = t === void 0 || typeof t == "string";
      if (!e && t.textures[this.uuid] !== void 0) return t.textures[this.uuid];
      let n = { metadata: { version: 4.7, type: "Texture", generator: "Texture.toJSON" }, uuid: this.uuid, name: this.name, image: this.source.toJSON(t).uuid, mapping: this.mapping, channel: this.channel, repeat: [this.repeat.x, this.repeat.y], offset: [this.offset.x, this.offset.y], center: [this.center.x, this.center.y], rotation: this.rotation, wrap: [this.wrapS, this.wrapT], format: this.format, internalFormat: this.internalFormat, type: this.type, normalized: this.normalized, colorSpace: this.colorSpace, minFilter: this.minFilter, magFilter: this.magFilter, anisotropy: this.anisotropy, flipY: this.flipY, generateMipmaps: this.generateMipmaps, premultiplyAlpha: this.premultiplyAlpha, unpackAlignment: this.unpackAlignment };
      return Object.keys(this.userData).length > 0 && (n.userData = this.userData), e || (t.textures[this.uuid] = n), n;
    }
    dispose() {
      this.dispatchEvent({ type: "dispose" });
    }
    transformUv(t) {
      if (this.mapping !== xc) return t;
      if (t.applyMatrix3(this.matrix), t.x < 0 || t.x > 1) switch (this.wrapS) {
        case Ga:
          t.x = t.x - Math.floor(t.x);
          break;
        case Hn:
          t.x = t.x < 0 ? 0 : 1;
          break;
        case Ha:
          Math.abs(Math.floor(t.x) % 2) === 1 ? t.x = Math.ceil(t.x) - t.x : t.x = t.x - Math.floor(t.x);
          break;
      }
      if (t.y < 0 || t.y > 1) switch (this.wrapT) {
        case Ga:
          t.y = t.y - Math.floor(t.y);
          break;
        case Hn:
          t.y = t.y < 0 ? 0 : 1;
          break;
        case Ha:
          Math.abs(Math.floor(t.y) % 2) === 1 ? t.y = Math.ceil(t.y) - t.y : t.y = t.y - Math.floor(t.y);
          break;
      }
      return this.flipY && (t.y = 1 - t.y), t;
    }
    set needsUpdate(t) {
      t === true && (this.version++, this.source.needsUpdate = true);
    }
    set needsPMREMUpdate(t) {
      t === true && this.pmremVersion++;
    }
  };
  hn.DEFAULT_IMAGE = null;
  hn.DEFAULT_MAPPING = xc;
  hn.DEFAULT_ANISOTROPY = 1;
  var ve = class i {
    static {
      i.prototype.isVector4 = true;
    }
    constructor(t = 0, e = 0, n = 0, s = 1) {
      this.x = t, this.y = e, this.z = n, this.w = s;
    }
    get width() {
      return this.z;
    }
    set width(t) {
      this.z = t;
    }
    get height() {
      return this.w;
    }
    set height(t) {
      this.w = t;
    }
    set(t, e, n, s) {
      return this.x = t, this.y = e, this.z = n, this.w = s, this;
    }
    setScalar(t) {
      return this.x = t, this.y = t, this.z = t, this.w = t, this;
    }
    setX(t) {
      return this.x = t, this;
    }
    setY(t) {
      return this.y = t, this;
    }
    setZ(t) {
      return this.z = t, this;
    }
    setW(t) {
      return this.w = t, this;
    }
    setComponent(t, e) {
      switch (t) {
        case 0:
          this.x = e;
          break;
        case 1:
          this.y = e;
          break;
        case 2:
          this.z = e;
          break;
        case 3:
          this.w = e;
          break;
        default:
          throw new Error("THREE.Vector4: index is out of range: " + t);
      }
      return this;
    }
    getComponent(t) {
      switch (t) {
        case 0:
          return this.x;
        case 1:
          return this.y;
        case 2:
          return this.z;
        case 3:
          return this.w;
        default:
          throw new Error("THREE.Vector4: index is out of range: " + t);
      }
    }
    clone() {
      return new this.constructor(this.x, this.y, this.z, this.w);
    }
    copy(t) {
      return this.x = t.x, this.y = t.y, this.z = t.z, this.w = t.w !== void 0 ? t.w : 1, this;
    }
    add(t) {
      return this.x += t.x, this.y += t.y, this.z += t.z, this.w += t.w, this;
    }
    addScalar(t) {
      return this.x += t, this.y += t, this.z += t, this.w += t, this;
    }
    addVectors(t, e) {
      return this.x = t.x + e.x, this.y = t.y + e.y, this.z = t.z + e.z, this.w = t.w + e.w, this;
    }
    addScaledVector(t, e) {
      return this.x += t.x * e, this.y += t.y * e, this.z += t.z * e, this.w += t.w * e, this;
    }
    sub(t) {
      return this.x -= t.x, this.y -= t.y, this.z -= t.z, this.w -= t.w, this;
    }
    subScalar(t) {
      return this.x -= t, this.y -= t, this.z -= t, this.w -= t, this;
    }
    subVectors(t, e) {
      return this.x = t.x - e.x, this.y = t.y - e.y, this.z = t.z - e.z, this.w = t.w - e.w, this;
    }
    multiply(t) {
      return this.x *= t.x, this.y *= t.y, this.z *= t.z, this.w *= t.w, this;
    }
    multiplyScalar(t) {
      return this.x *= t, this.y *= t, this.z *= t, this.w *= t, this;
    }
    applyMatrix4(t) {
      let e = this.x, n = this.y, s = this.z, r = this.w, a = t.elements;
      return this.x = a[0] * e + a[4] * n + a[8] * s + a[12] * r, this.y = a[1] * e + a[5] * n + a[9] * s + a[13] * r, this.z = a[2] * e + a[6] * n + a[10] * s + a[14] * r, this.w = a[3] * e + a[7] * n + a[11] * s + a[15] * r, this;
    }
    divide(t) {
      return this.x /= t.x, this.y /= t.y, this.z /= t.z, this.w /= t.w, this;
    }
    divideScalar(t) {
      return this.multiplyScalar(1 / t);
    }
    setAxisAngleFromQuaternion(t) {
      this.w = 2 * Math.acos(t.w);
      let e = Math.sqrt(1 - t.w * t.w);
      return e < 1e-4 ? (this.x = 1, this.y = 0, this.z = 0) : (this.x = t.x / e, this.y = t.y / e, this.z = t.z / e), this;
    }
    setAxisAngleFromRotationMatrix(t) {
      let e, n, s, r, l = t.elements, c = l[0], u = l[4], p = l[8], h = l[1], m = l[5], _ = l[9], y = l[2], g = l[6], d = l[10];
      if (Math.abs(u - h) < 0.01 && Math.abs(p - y) < 0.01 && Math.abs(_ - g) < 0.01) {
        if (Math.abs(u + h) < 0.1 && Math.abs(p + y) < 0.1 && Math.abs(_ + g) < 0.1 && Math.abs(c + m + d - 3) < 0.1) return this.set(1, 0, 0, 0), this;
        e = Math.PI;
        let L = (c + 1) / 2, w = (m + 1) / 2, E = (d + 1) / 2, T = (u + h) / 4, D = (p + y) / 4, v = (_ + g) / 4;
        return L > w && L > E ? L < 0.01 ? (n = 0, s = 0.707106781, r = 0.707106781) : (n = Math.sqrt(L), s = T / n, r = D / n) : w > E ? w < 0.01 ? (n = 0.707106781, s = 0, r = 0.707106781) : (s = Math.sqrt(w), n = T / s, r = v / s) : E < 0.01 ? (n = 0.707106781, s = 0.707106781, r = 0) : (r = Math.sqrt(E), n = D / r, s = v / r), this.set(n, s, r, e), this;
      }
      let x = Math.sqrt((g - _) * (g - _) + (p - y) * (p - y) + (h - u) * (h - u));
      return Math.abs(x) < 1e-3 && (x = 1), this.x = (g - _) / x, this.y = (p - y) / x, this.z = (h - u) / x, this.w = Math.acos((c + m + d - 1) / 2), this;
    }
    setFromMatrixPosition(t) {
      let e = t.elements;
      return this.x = e[12], this.y = e[13], this.z = e[14], this.w = e[15], this;
    }
    min(t) {
      return this.x = Math.min(this.x, t.x), this.y = Math.min(this.y, t.y), this.z = Math.min(this.z, t.z), this.w = Math.min(this.w, t.w), this;
    }
    max(t) {
      return this.x = Math.max(this.x, t.x), this.y = Math.max(this.y, t.y), this.z = Math.max(this.z, t.z), this.w = Math.max(this.w, t.w), this;
    }
    clamp(t, e) {
      return this.x = ee(this.x, t.x, e.x), this.y = ee(this.y, t.y, e.y), this.z = ee(this.z, t.z, e.z), this.w = ee(this.w, t.w, e.w), this;
    }
    clampScalar(t, e) {
      return this.x = ee(this.x, t, e), this.y = ee(this.y, t, e), this.z = ee(this.z, t, e), this.w = ee(this.w, t, e), this;
    }
    clampLength(t, e) {
      let n = this.length();
      return this.divideScalar(n || 1).multiplyScalar(ee(n, t, e));
    }
    floor() {
      return this.x = Math.floor(this.x), this.y = Math.floor(this.y), this.z = Math.floor(this.z), this.w = Math.floor(this.w), this;
    }
    ceil() {
      return this.x = Math.ceil(this.x), this.y = Math.ceil(this.y), this.z = Math.ceil(this.z), this.w = Math.ceil(this.w), this;
    }
    round() {
      return this.x = Math.round(this.x), this.y = Math.round(this.y), this.z = Math.round(this.z), this.w = Math.round(this.w), this;
    }
    roundToZero() {
      return this.x = Math.trunc(this.x), this.y = Math.trunc(this.y), this.z = Math.trunc(this.z), this.w = Math.trunc(this.w), this;
    }
    negate() {
      return this.x = -this.x, this.y = -this.y, this.z = -this.z, this.w = -this.w, this;
    }
    dot(t) {
      return this.x * t.x + this.y * t.y + this.z * t.z + this.w * t.w;
    }
    lengthSq() {
      return this.x * this.x + this.y * this.y + this.z * this.z + this.w * this.w;
    }
    length() {
      return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z + this.w * this.w);
    }
    manhattanLength() {
      return Math.abs(this.x) + Math.abs(this.y) + Math.abs(this.z) + Math.abs(this.w);
    }
    normalize() {
      return this.divideScalar(this.length() || 1);
    }
    setLength(t) {
      return this.normalize().multiplyScalar(t);
    }
    lerp(t, e) {
      return this.x += (t.x - this.x) * e, this.y += (t.y - this.y) * e, this.z += (t.z - this.z) * e, this.w += (t.w - this.w) * e, this;
    }
    lerpVectors(t, e, n) {
      return this.x = t.x + (e.x - t.x) * n, this.y = t.y + (e.y - t.y) * n, this.z = t.z + (e.z - t.z) * n, this.w = t.w + (e.w - t.w) * n, this;
    }
    equals(t) {
      return t.x === this.x && t.y === this.y && t.z === this.z && t.w === this.w;
    }
    fromArray(t, e = 0) {
      return this.x = t[e], this.y = t[e + 1], this.z = t[e + 2], this.w = t[e + 3], this;
    }
    toArray(t = [], e = 0) {
      return t[e] = this.x, t[e + 1] = this.y, t[e + 2] = this.z, t[e + 3] = this.w, t;
    }
    fromBufferAttribute(t, e) {
      return this.x = t.getX(e), this.y = t.getY(e), this.z = t.getZ(e), this.w = t.getW(e), this;
    }
    random() {
      return this.x = Math.random(), this.y = Math.random(), this.z = Math.random(), this.w = Math.random(), this;
    }
    *[Symbol.iterator]() {
      yield this.x, yield this.y, yield this.z, yield this.w;
    }
  }, qa = class extends Dn {
    constructor(t = 1, e = 1, n = {}) {
      super(), n = Object.assign({ generateMipmaps: false, internalFormat: null, minFilter: Xe, depthBuffer: true, stencilBuffer: false, resolveColorBuffer: true, resolveDepthBuffer: true, resolveStencilBuffer: true, storeMultisampledColorBuffer: true, storeMultisampledDepthBuffer: true, storeMultisampledStencilBuffer: true, depthTexture: null, samples: 0, count: 1, depth: 1, multiview: false, useArrayDepthTexture: false }, n), this.isRenderTarget = true, this.width = t, this.height = e, this.depth = n.depth, this.scissor = new ve(0, 0, t, e), this.scissorTest = false, this.viewport = new ve(0, 0, t, e), this.textures = [];
      let s = { width: t, height: e, depth: n.depth }, r = new hn(s), a = n.count;
      for (let o = 0; o < a; o++) this.textures[o] = r.clone(), this.textures[o].isRenderTargetTexture = true, this.textures[o].renderTarget = this;
      this._setTextureOptions(n), this.depthBuffer = n.depthBuffer, this.stencilBuffer = n.stencilBuffer, this.resolveColorBuffer = n.resolveColorBuffer, this.resolveDepthBuffer = n.resolveDepthBuffer, this.resolveStencilBuffer = n.resolveStencilBuffer, this.storeMultisampledColorBuffer = n.storeMultisampledColorBuffer, this.storeMultisampledDepthBuffer = n.storeMultisampledDepthBuffer, this.storeMultisampledStencilBuffer = n.storeMultisampledStencilBuffer, this._depthTexture = null, this.depthTexture = n.depthTexture, this.samples = n.samples, this.multiview = n.multiview, this.useArrayDepthTexture = n.useArrayDepthTexture;
    }
    _setTextureOptions(t = {}) {
      let e = { minFilter: Xe, generateMipmaps: false, flipY: false, internalFormat: null };
      t.mapping !== void 0 && (e.mapping = t.mapping), t.wrapS !== void 0 && (e.wrapS = t.wrapS), t.wrapT !== void 0 && (e.wrapT = t.wrapT), t.wrapR !== void 0 && (e.wrapR = t.wrapR), t.magFilter !== void 0 && (e.magFilter = t.magFilter), t.minFilter !== void 0 && (e.minFilter = t.minFilter), t.format !== void 0 && (e.format = t.format), t.type !== void 0 && (e.type = t.type), t.anisotropy !== void 0 && (e.anisotropy = t.anisotropy), t.colorSpace !== void 0 && (e.colorSpace = t.colorSpace), t.flipY !== void 0 && (e.flipY = t.flipY), t.generateMipmaps !== void 0 && (e.generateMipmaps = t.generateMipmaps), t.internalFormat !== void 0 && (e.internalFormat = t.internalFormat);
      for (let n = 0; n < this.textures.length; n++) this.textures[n].setValues(e);
    }
    get texture() {
      return this.textures[0];
    }
    set texture(t) {
      this.textures[0] = t;
    }
    set depthTexture(t) {
      this._depthTexture !== null && this._depthTexture.renderTarget === this && (this._depthTexture.renderTarget = null), t !== null && t.renderTarget === null && (t.renderTarget = this), this._depthTexture = t;
    }
    get depthTexture() {
      return this._depthTexture;
    }
    setSize(t, e, n = 1) {
      if (this.width !== t || this.height !== e || this.depth !== n) {
        this.width = t, this.height = e, this.depth = n;
        for (let s = 0, r = this.textures.length; s < r; s++) this.textures[s].image.width = t, this.textures[s].image.height = e, this.textures[s].image.depth = n, this.textures[s].isData3DTexture !== true && (this.textures[s].isArrayTexture = this.textures[s].image.depth > 1);
        this.dispose();
      }
      this.viewport.set(0, 0, t, e), this.scissor.set(0, 0, t, e);
    }
    clone() {
      return new this.constructor().copy(this);
    }
    copy(t) {
      this.width = t.width, this.height = t.height, this.depth = t.depth, this.scissor.copy(t.scissor), this.scissorTest = t.scissorTest, this.viewport.copy(t.viewport), this.textures.length = 0;
      for (let e = 0, n = t.textures.length; e < n; e++) {
        this.textures[e] = t.textures[e].clone(), this.textures[e].isRenderTargetTexture = true, this.textures[e].renderTarget = this;
        let s = Object.assign({}, t.textures[e].image);
        this.textures[e].source = new ws(s);
      }
      if (this.depthBuffer = t.depthBuffer, this.stencilBuffer = t.stencilBuffer, this.resolveColorBuffer = t.resolveColorBuffer, this.resolveDepthBuffer = t.resolveDepthBuffer, this.resolveStencilBuffer = t.resolveStencilBuffer, this.storeMultisampledColorBuffer = t.storeMultisampledColorBuffer, this.storeMultisampledDepthBuffer = t.storeMultisampledDepthBuffer, this.storeMultisampledStencilBuffer = t.storeMultisampledStencilBuffer, t.depthTexture !== null) if (t.depthTexture.renderTarget === t) {
        let e = t.depthTexture.clone();
        e.renderTarget = null, this.depthTexture = e;
      } else this.depthTexture = t.depthTexture;
      return this.samples = t.samples, this.multiview = t.multiview, this.useArrayDepthTexture = t.useArrayDepthTexture, this;
    }
    dispose() {
      this.dispatchEvent({ type: "dispose" });
    }
  }, Ke = class extends qa {
    constructor(t = 1, e = 1, n = {}) {
      super(t, e, n), this.isWebGLRenderTarget = true;
    }
  }, yr = class extends hn {
    constructor(t = null, e = 1, n = 1, s = 1) {
      super(null), this.isDataArrayTexture = true, this.image = { data: t, width: e, height: n, depth: s }, this.magFilter = Ee, this.minFilter = Ee, this.wrapR = Hn, this.generateMipmaps = false, this.flipY = false, this.unpackAlignment = 1, this.layerUpdates = /* @__PURE__ */ new Set();
    }
    copy(t) {
      return super.copy(t), this.wrapR = t.wrapR, this;
    }
    addLayerUpdate(t) {
      this.layerUpdates.add(t);
    }
    clearLayerUpdates() {
      this.layerUpdates.clear();
    }
  };
  var Ya = class extends hn {
    constructor(t = null, e = 1, n = 1, s = 1) {
      super(null), this.isData3DTexture = true, this.image = { data: t, width: e, height: n, depth: s }, this.magFilter = Ee, this.minFilter = Ee, this.wrapR = Hn, this.generateMipmaps = false, this.flipY = false, this.unpackAlignment = 1;
    }
    copy(t) {
      return super.copy(t), this.wrapR = t.wrapR, this;
    }
  };
  var Ht = class i {
    static {
      i.prototype.isMatrix4 = true;
    }
    constructor(t, e, n, s, r, a, o, l, c, u, p, h, m, _, y, g) {
      this.elements = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], t !== void 0 && this.set(t, e, n, s, r, a, o, l, c, u, p, h, m, _, y, g);
    }
    set(t, e, n, s, r, a, o, l, c, u, p, h, m, _, y, g) {
      let d = this.elements;
      return d[0] = t, d[4] = e, d[8] = n, d[12] = s, d[1] = r, d[5] = a, d[9] = o, d[13] = l, d[2] = c, d[6] = u, d[10] = p, d[14] = h, d[3] = m, d[7] = _, d[11] = y, d[15] = g, this;
    }
    identity() {
      return this.set(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1), this;
    }
    clone() {
      return new i().fromArray(this.elements);
    }
    copy(t) {
      let e = this.elements, n = t.elements;
      return e[0] = n[0], e[1] = n[1], e[2] = n[2], e[3] = n[3], e[4] = n[4], e[5] = n[5], e[6] = n[6], e[7] = n[7], e[8] = n[8], e[9] = n[9], e[10] = n[10], e[11] = n[11], e[12] = n[12], e[13] = n[13], e[14] = n[14], e[15] = n[15], this;
    }
    copyPosition(t) {
      let e = this.elements, n = t.elements;
      return e[12] = n[12], e[13] = n[13], e[14] = n[14], this;
    }
    setFromMatrix3(t) {
      let e = t.elements;
      return this.set(e[0], e[3], e[6], 0, e[1], e[4], e[7], 0, e[2], e[5], e[8], 0, 0, 0, 0, 1), this;
    }
    extractBasis(t, e, n) {
      return this.determinantAffine() === 0 ? (t.set(1, 0, 0), e.set(0, 1, 0), n.set(0, 0, 1), this) : (t.setFromMatrixColumn(this, 0), e.setFromMatrixColumn(this, 1), n.setFromMatrixColumn(this, 2), this);
    }
    makeBasis(t, e, n) {
      return this.set(t.x, e.x, n.x, 0, t.y, e.y, n.y, 0, t.z, e.z, n.z, 0, 0, 0, 0, 1), this;
    }
    extractRotation(t) {
      if (t.determinantAffine() === 0) return this.identity();
      let e = this.elements, n = t.elements, s = 1 / os.setFromMatrixColumn(t, 0).length(), r = 1 / os.setFromMatrixColumn(t, 1).length(), a = 1 / os.setFromMatrixColumn(t, 2).length();
      return e[0] = n[0] * s, e[1] = n[1] * s, e[2] = n[2] * s, e[3] = 0, e[4] = n[4] * r, e[5] = n[5] * r, e[6] = n[6] * r, e[7] = 0, e[8] = n[8] * a, e[9] = n[9] * a, e[10] = n[10] * a, e[11] = 0, e[12] = 0, e[13] = 0, e[14] = 0, e[15] = 1, this;
    }
    makeRotationFromEuler(t) {
      let e = this.elements, n = t.x, s = t.y, r = t.z, a = Math.cos(n), o = Math.sin(n), l = Math.cos(s), c = Math.sin(s), u = Math.cos(r), p = Math.sin(r);
      if (t.order === "XYZ") {
        let h = a * u, m = a * p, _ = o * u, y = o * p;
        e[0] = l * u, e[4] = -l * p, e[8] = c, e[1] = m + _ * c, e[5] = h - y * c, e[9] = -o * l, e[2] = y - h * c, e[6] = _ + m * c, e[10] = a * l;
      } else if (t.order === "YXZ") {
        let h = l * u, m = l * p, _ = c * u, y = c * p;
        e[0] = h + y * o, e[4] = _ * o - m, e[8] = a * c, e[1] = a * p, e[5] = a * u, e[9] = -o, e[2] = m * o - _, e[6] = y + h * o, e[10] = a * l;
      } else if (t.order === "ZXY") {
        let h = l * u, m = l * p, _ = c * u, y = c * p;
        e[0] = h - y * o, e[4] = -a * p, e[8] = _ + m * o, e[1] = m + _ * o, e[5] = a * u, e[9] = y - h * o, e[2] = -a * c, e[6] = o, e[10] = a * l;
      } else if (t.order === "ZYX") {
        let h = a * u, m = a * p, _ = o * u, y = o * p;
        e[0] = l * u, e[4] = _ * c - m, e[8] = h * c + y, e[1] = l * p, e[5] = y * c + h, e[9] = m * c - _, e[2] = -c, e[6] = o * l, e[10] = a * l;
      } else if (t.order === "YZX") {
        let h = a * l, m = a * c, _ = o * l, y = o * c;
        e[0] = l * u, e[4] = y - h * p, e[8] = _ * p + m, e[1] = p, e[5] = a * u, e[9] = -o * u, e[2] = -c * u, e[6] = m * p + _, e[10] = h - y * p;
      } else if (t.order === "XZY") {
        let h = a * l, m = a * c, _ = o * l, y = o * c;
        e[0] = l * u, e[4] = -p, e[8] = c * u, e[1] = h * p + y, e[5] = a * u, e[9] = m * p - _, e[2] = _ * p - m, e[6] = o * u, e[10] = y * p + h;
      }
      return e[3] = 0, e[7] = 0, e[11] = 0, e[12] = 0, e[13] = 0, e[14] = 0, e[15] = 1, this;
    }
    makeRotationFromQuaternion(t) {
      return this.compose(Ff, t, Of);
    }
    lookAt(t, e, n) {
      let s = this.elements;
      return gn.subVectors(t, e), gn.lengthSq() === 0 && (gn.z = 1), gn.normalize(), fi.crossVectors(n, gn), fi.lengthSq() === 0 && (Math.abs(n.z) === 1 ? gn.x += 1e-4 : gn.z += 1e-4, gn.normalize(), fi.crossVectors(n, gn)), fi.normalize(), ha.crossVectors(gn, fi), s[0] = fi.x, s[4] = ha.x, s[8] = gn.x, s[1] = fi.y, s[5] = ha.y, s[9] = gn.y, s[2] = fi.z, s[6] = ha.z, s[10] = gn.z, this;
    }
    multiply(t) {
      return this.multiplyMatrices(this, t);
    }
    premultiply(t) {
      return this.multiplyMatrices(t, this);
    }
    multiplyMatrices(t, e) {
      let n = t.elements, s = e.elements, r = this.elements, a = n[0], o = n[4], l = n[8], c = n[12], u = n[1], p = n[5], h = n[9], m = n[13], _ = n[2], y = n[6], g = n[10], d = n[14], x = n[3], L = n[7], w = n[11], E = n[15], T = s[0], D = s[4], v = s[8], A = s[12], F = s[1], N = s[5], G = s[9], V = s[13], P = s[2], H = s[6], Q = s[10], j = s[14], ct = s[3], Z = s[7], rt = s[11], ut = s[15];
      return r[0] = a * T + o * F + l * P + c * ct, r[4] = a * D + o * N + l * H + c * Z, r[8] = a * v + o * G + l * Q + c * rt, r[12] = a * A + o * V + l * j + c * ut, r[1] = u * T + p * F + h * P + m * ct, r[5] = u * D + p * N + h * H + m * Z, r[9] = u * v + p * G + h * Q + m * rt, r[13] = u * A + p * V + h * j + m * ut, r[2] = _ * T + y * F + g * P + d * ct, r[6] = _ * D + y * N + g * H + d * Z, r[10] = _ * v + y * G + g * Q + d * rt, r[14] = _ * A + y * V + g * j + d * ut, r[3] = x * T + L * F + w * P + E * ct, r[7] = x * D + L * N + w * H + E * Z, r[11] = x * v + L * G + w * Q + E * rt, r[15] = x * A + L * V + w * j + E * ut, this;
    }
    multiplyScalar(t) {
      let e = this.elements;
      return e[0] *= t, e[4] *= t, e[8] *= t, e[12] *= t, e[1] *= t, e[5] *= t, e[9] *= t, e[13] *= t, e[2] *= t, e[6] *= t, e[10] *= t, e[14] *= t, e[3] *= t, e[7] *= t, e[11] *= t, e[15] *= t, this;
    }
    determinant() {
      let t = this.elements, e = t[0], n = t[4], s = t[8], r = t[12], a = t[1], o = t[5], l = t[9], c = t[13], u = t[2], p = t[6], h = t[10], m = t[14], _ = t[3], y = t[7], g = t[11], d = t[15], x = l * m - c * h, L = o * m - c * p, w = o * h - l * p, E = a * m - c * u, T = a * h - l * u, D = a * p - o * u;
      return e * (y * x - g * L + d * w) - n * (_ * x - g * E + d * T) + s * (_ * L - y * E + d * D) - r * (_ * w - y * T + g * D);
    }
    determinantAffine() {
      let t = this.elements, e = t[0], n = t[4], s = t[8], r = t[1], a = t[5], o = t[9], l = t[2], c = t[6], u = t[10];
      return e * (a * u - o * c) - n * (r * u - o * l) + s * (r * c - a * l);
    }
    transpose() {
      let t = this.elements, e;
      return e = t[1], t[1] = t[4], t[4] = e, e = t[2], t[2] = t[8], t[8] = e, e = t[6], t[6] = t[9], t[9] = e, e = t[3], t[3] = t[12], t[12] = e, e = t[7], t[7] = t[13], t[13] = e, e = t[11], t[11] = t[14], t[14] = e, this;
    }
    setPosition(t, e, n) {
      let s = this.elements;
      return t.isVector3 ? (s[12] = t.x, s[13] = t.y, s[14] = t.z) : (s[12] = t, s[13] = e, s[14] = n), this;
    }
    invert() {
      let t = this.elements, e = t[0], n = t[1], s = t[2], r = t[3], a = t[4], o = t[5], l = t[6], c = t[7], u = t[8], p = t[9], h = t[10], m = t[11], _ = t[12], y = t[13], g = t[14], d = t[15], x = e * o - n * a, L = e * l - s * a, w = e * c - r * a, E = n * l - s * o, T = n * c - r * o, D = s * c - r * l, v = u * y - p * _, A = u * g - h * _, F = u * d - m * _, N = p * g - h * y, G = p * d - m * y, V = h * d - m * g, P = x * V - L * G + w * N + E * F - T * A + D * v;
      if (P === 0) return this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
      let H = 1 / P;
      return t[0] = (o * V - l * G + c * N) * H, t[1] = (s * G - n * V - r * N) * H, t[2] = (y * D - g * T + d * E) * H, t[3] = (h * T - p * D - m * E) * H, t[4] = (l * F - a * V - c * A) * H, t[5] = (e * V - s * F + r * A) * H, t[6] = (g * w - _ * D - d * L) * H, t[7] = (u * D - h * w + m * L) * H, t[8] = (a * G - o * F + c * v) * H, t[9] = (n * F - e * G - r * v) * H, t[10] = (_ * T - y * w + d * x) * H, t[11] = (p * w - u * T - m * x) * H, t[12] = (o * A - a * N - l * v) * H, t[13] = (e * N - n * A + s * v) * H, t[14] = (y * L - _ * E - g * x) * H, t[15] = (u * E - p * L + h * x) * H, this;
    }
    scale(t) {
      let e = this.elements, n = t.x, s = t.y, r = t.z;
      return e[0] *= n, e[4] *= s, e[8] *= r, e[1] *= n, e[5] *= s, e[9] *= r, e[2] *= n, e[6] *= s, e[10] *= r, e[3] *= n, e[7] *= s, e[11] *= r, this;
    }
    getMaxScaleOnAxis() {
      let t = this.elements, e = t[0] * t[0] + t[1] * t[1] + t[2] * t[2], n = t[4] * t[4] + t[5] * t[5] + t[6] * t[6], s = t[8] * t[8] + t[9] * t[9] + t[10] * t[10];
      return Math.sqrt(Math.max(e, n, s));
    }
    makeTranslation(t, e, n) {
      return t.isVector3 ? this.set(1, 0, 0, t.x, 0, 1, 0, t.y, 0, 0, 1, t.z, 0, 0, 0, 1) : this.set(1, 0, 0, t, 0, 1, 0, e, 0, 0, 1, n, 0, 0, 0, 1), this;
    }
    makeRotationX(t) {
      let e = Math.cos(t), n = Math.sin(t);
      return this.set(1, 0, 0, 0, 0, e, -n, 0, 0, n, e, 0, 0, 0, 0, 1), this;
    }
    makeRotationY(t) {
      let e = Math.cos(t), n = Math.sin(t);
      return this.set(e, 0, n, 0, 0, 1, 0, 0, -n, 0, e, 0, 0, 0, 0, 1), this;
    }
    makeRotationZ(t) {
      let e = Math.cos(t), n = Math.sin(t);
      return this.set(e, -n, 0, 0, n, e, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1), this;
    }
    makeRotationAxis(t, e) {
      let n = Math.cos(e), s = Math.sin(e), r = 1 - n, a = t.x, o = t.y, l = t.z, c = r * a, u = r * o;
      return this.set(c * a + n, c * o - s * l, c * l + s * o, 0, c * o + s * l, u * o + n, u * l - s * a, 0, c * l - s * o, u * l + s * a, r * l * l + n, 0, 0, 0, 0, 1), this;
    }
    makeScale(t, e, n) {
      return this.set(t, 0, 0, 0, 0, e, 0, 0, 0, 0, n, 0, 0, 0, 0, 1), this;
    }
    makeShear(t, e, n, s, r, a) {
      return this.set(1, n, r, 0, t, 1, a, 0, e, s, 1, 0, 0, 0, 0, 1), this;
    }
    compose(t, e, n) {
      let s = this.elements, r = e._x, a = e._y, o = e._z, l = e._w, c = r + r, u = a + a, p = o + o, h = r * c, m = r * u, _ = r * p, y = a * u, g = a * p, d = o * p, x = l * c, L = l * u, w = l * p, E = n.x, T = n.y, D = n.z;
      return s[0] = (1 - (y + d)) * E, s[1] = (m + w) * E, s[2] = (_ - L) * E, s[3] = 0, s[4] = (m - w) * T, s[5] = (1 - (h + d)) * T, s[6] = (g + x) * T, s[7] = 0, s[8] = (_ + L) * D, s[9] = (g - x) * D, s[10] = (1 - (h + y)) * D, s[11] = 0, s[12] = t.x, s[13] = t.y, s[14] = t.z, s[15] = 1, this;
    }
    decompose(t, e, n) {
      let s = this.elements;
      t.x = s[12], t.y = s[13], t.z = s[14];
      let r = this.determinantAffine();
      if (r === 0) return n.set(1, 1, 1), e.identity(), this;
      let a = os.set(s[0], s[1], s[2]).length(), o = os.set(s[4], s[5], s[6]).length(), l = os.set(s[8], s[9], s[10]).length();
      r < 0 && (a = -a), Rn.copy(this);
      let c = 1 / a, u = 1 / o, p = 1 / l;
      return Rn.elements[0] *= c, Rn.elements[1] *= c, Rn.elements[2] *= c, Rn.elements[4] *= u, Rn.elements[5] *= u, Rn.elements[6] *= u, Rn.elements[8] *= p, Rn.elements[9] *= p, Rn.elements[10] *= p, e.setFromRotationMatrix(Rn), n.x = a, n.y = o, n.z = l, this;
    }
    makePerspective(t, e, n, s, r, a, o = Ln, l = false) {
      let c = this.elements, u = 2 * r / (e - t), p = 2 * r / (n - s), h = (e + t) / (e - t), m = (n + s) / (n - s), _, y;
      if (l) _ = r / (a - r), y = a * r / (a - r);
      else if (o === Ln) _ = -(a + r) / (a - r), y = -2 * a * r / (a - r);
      else if (o === _r) _ = -a / (a - r), y = -a * r / (a - r);
      else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: " + o);
      return c[0] = u, c[4] = 0, c[8] = h, c[12] = 0, c[1] = 0, c[5] = p, c[9] = m, c[13] = 0, c[2] = 0, c[6] = 0, c[10] = _, c[14] = y, c[3] = 0, c[7] = 0, c[11] = -1, c[15] = 0, this;
    }
    makeOrthographic(t, e, n, s, r, a, o = Ln, l = false) {
      let c = this.elements, u = 2 / (e - t), p = 2 / (n - s), h = -(e + t) / (e - t), m = -(n + s) / (n - s), _, y;
      if (l) _ = 1 / (a - r), y = a / (a - r);
      else if (o === Ln) _ = -2 / (a - r), y = -(a + r) / (a - r);
      else if (o === _r) _ = -1 / (a - r), y = -r / (a - r);
      else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: " + o);
      return c[0] = u, c[4] = 0, c[8] = 0, c[12] = h, c[1] = 0, c[5] = p, c[9] = 0, c[13] = m, c[2] = 0, c[6] = 0, c[10] = _, c[14] = y, c[3] = 0, c[7] = 0, c[11] = 0, c[15] = 1, this;
    }
    equals(t) {
      let e = this.elements, n = t.elements;
      for (let s = 0; s < 16; s++) if (e[s] !== n[s]) return false;
      return true;
    }
    fromArray(t, e = 0) {
      for (let n = 0; n < 16; n++) this.elements[n] = t[n + e];
      return this;
    }
    toArray(t = [], e = 0) {
      let n = this.elements;
      return t[e] = n[0], t[e + 1] = n[1], t[e + 2] = n[2], t[e + 3] = n[3], t[e + 4] = n[4], t[e + 5] = n[5], t[e + 6] = n[6], t[e + 7] = n[7], t[e + 8] = n[8], t[e + 9] = n[9], t[e + 10] = n[10], t[e + 11] = n[11], t[e + 12] = n[12], t[e + 13] = n[13], t[e + 14] = n[14], t[e + 15] = n[15], t;
    }
  }, os = new U(), Rn = new Ht(), Ff = new U(0, 0, 0), Of = new U(1, 1, 1), fi = new U(), ha = new U(), gn = new U(), Dh = new Ht(), Nh = new Pe(), vi = class i {
    constructor(t = 0, e = 0, n = 0, s = i.DEFAULT_ORDER) {
      this.isEuler = true, this._x = t, this._y = e, this._z = n, this._order = s;
    }
    get x() {
      return this._x;
    }
    set x(t) {
      this._x = t, this._onChangeCallback();
    }
    get y() {
      return this._y;
    }
    set y(t) {
      this._y = t, this._onChangeCallback();
    }
    get z() {
      return this._z;
    }
    set z(t) {
      this._z = t, this._onChangeCallback();
    }
    get order() {
      return this._order;
    }
    set order(t) {
      this._order = t, this._onChangeCallback();
    }
    set(t, e, n, s = this._order) {
      return this._x = t, this._y = e, this._z = n, this._order = s, this._onChangeCallback(), this;
    }
    clone() {
      return new this.constructor(this._x, this._y, this._z, this._order);
    }
    copy(t) {
      return this._x = t._x, this._y = t._y, this._z = t._z, this._order = t._order, this._onChangeCallback(), this;
    }
    setFromRotationMatrix(t, e = this._order, n = true) {
      let s = t.elements, r = s[0], a = s[4], o = s[8], l = s[1], c = s[5], u = s[9], p = s[2], h = s[6], m = s[10];
      switch (e) {
        case "XYZ":
          this._y = Math.asin(ee(o, -1, 1)), Math.abs(o) < 0.9999999 ? (this._x = Math.atan2(-u, m), this._z = Math.atan2(-a, r)) : (this._x = Math.atan2(h, c), this._z = 0);
          break;
        case "YXZ":
          this._x = Math.asin(-ee(u, -1, 1)), Math.abs(u) < 0.9999999 ? (this._y = Math.atan2(o, m), this._z = Math.atan2(l, c)) : (this._y = Math.atan2(-p, r), this._z = 0);
          break;
        case "ZXY":
          this._x = Math.asin(ee(h, -1, 1)), Math.abs(h) < 0.9999999 ? (this._y = Math.atan2(-p, m), this._z = Math.atan2(-a, c)) : (this._y = 0, this._z = Math.atan2(l, r));
          break;
        case "ZYX":
          this._y = Math.asin(-ee(p, -1, 1)), Math.abs(p) < 0.9999999 ? (this._x = Math.atan2(h, m), this._z = Math.atan2(l, r)) : (this._x = 0, this._z = Math.atan2(-a, c));
          break;
        case "YZX":
          this._z = Math.asin(ee(l, -1, 1)), Math.abs(l) < 0.9999999 ? (this._x = Math.atan2(-u, c), this._y = Math.atan2(-p, r)) : (this._x = 0, this._y = Math.atan2(o, m));
          break;
        case "XZY":
          this._z = Math.asin(-ee(a, -1, 1)), Math.abs(a) < 0.9999999 ? (this._x = Math.atan2(h, c), this._y = Math.atan2(o, r)) : (this._x = Math.atan2(-u, m), this._y = 0);
          break;
        default:
          Xt("Euler: .setFromRotationMatrix() encountered an unknown order: " + e);
      }
      return this._order = e, n === true && this._onChangeCallback(), this;
    }
    setFromQuaternion(t, e, n) {
      return Dh.makeRotationFromQuaternion(t), this.setFromRotationMatrix(Dh, e, n);
    }
    setFromVector3(t, e = this._order) {
      return this.set(t.x, t.y, t.z, e);
    }
    reorder(t) {
      return Nh.setFromEuler(this), this.setFromQuaternion(Nh, t);
    }
    equals(t) {
      return t._x === this._x && t._y === this._y && t._z === this._z && t._order === this._order;
    }
    fromArray(t) {
      return this._x = t[0], this._y = t[1], this._z = t[2], t[3] !== void 0 && (this._order = t[3]), this._onChangeCallback(), this;
    }
    toArray(t = [], e = 0) {
      return t[e] = this._x, t[e + 1] = this._y, t[e + 2] = this._z, t[e + 3] = this._order, t;
    }
    _onChange(t) {
      return this._onChangeCallback = t, this;
    }
    _onChangeCallback() {
    }
    *[Symbol.iterator]() {
      yield this._x, yield this._y, yield this._z, yield this._order;
    }
  };
  vi.DEFAULT_ORDER = "XYZ";
  var Ts = class {
    constructor() {
      this.mask = 1;
    }
    set(t) {
      this.mask = (1 << t | 0) >>> 0;
    }
    enable(t) {
      this.mask |= 1 << t | 0;
    }
    enableAll() {
      this.mask = -1;
    }
    toggle(t) {
      this.mask ^= 1 << t | 0;
    }
    disable(t) {
      this.mask &= ~(1 << t | 0);
    }
    disableAll() {
      this.mask = 0;
    }
    test(t) {
      return (this.mask & t.mask) !== 0;
    }
    isEnabled(t) {
      return (this.mask & (1 << t | 0)) !== 0;
    }
  }, Bf = 0, Uh = new U(), ls = new Pe(), Jn = new Ht(), ua = new U(), lr = new U(), zf = new U(), kf = new Pe(), Fh = new U(1, 0, 0), Oh = new U(0, 1, 0), Bh = new U(0, 0, 1), zh = { type: "added" }, Vf = { type: "removed" }, cs = { type: "childadded", child: null }, Dl = { type: "childremoved", child: null }, un = class i extends Dn {
    constructor() {
      super(), this.isObject3D = true, Object.defineProperty(this, "id", { value: Bf++ }), this.uuid = Bs(), this.name = "", this.type = "Object3D", this.parent = null, this.children = [], this.up = i.DEFAULT_UP.clone();
      let t = new U(), e = new vi(), n = new Pe(), s = new U(1, 1, 1);
      function r() {
        n.setFromEuler(e, false);
      }
      function a() {
        e.setFromQuaternion(n, void 0, false);
      }
      e._onChange(r), n._onChange(a), Object.defineProperties(this, { position: { configurable: true, enumerable: true, value: t }, rotation: { configurable: true, enumerable: true, value: e }, quaternion: { configurable: true, enumerable: true, value: n }, scale: { configurable: true, enumerable: true, value: s }, modelViewMatrix: { value: new Ht() }, normalMatrix: { value: new Zt() } }), this.matrix = new Ht(), this.matrixWorld = new Ht(), this.matrixAutoUpdate = i.DEFAULT_MATRIX_AUTO_UPDATE, this.matrixWorldAutoUpdate = i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE, this.matrixWorldNeedsUpdate = false, this.layers = new Ts(), this.visible = true, this.castShadow = false, this.receiveShadow = false, this.frustumCulled = true, this.renderOrder = 0, this.animations = [], this.customDepthMaterial = void 0, this.customDistanceMaterial = void 0, this.static = false, this.userData = {}, this.pivot = null;
    }
    onBeforeShadow() {
    }
    onAfterShadow() {
    }
    onBeforeRender() {
    }
    onAfterRender() {
    }
    applyMatrix4(t) {
      this.matrixAutoUpdate && this.updateMatrix(), this.matrix.premultiply(t), this.matrix.decompose(this.position, this.quaternion, this.scale);
    }
    applyQuaternion(t) {
      return this.quaternion.premultiply(t), this;
    }
    setRotationFromAxisAngle(t, e) {
      this.quaternion.setFromAxisAngle(t, e);
    }
    setRotationFromEuler(t) {
      this.quaternion.setFromEuler(t, true);
    }
    setRotationFromMatrix(t) {
      this.quaternion.setFromRotationMatrix(t);
    }
    setRotationFromQuaternion(t) {
      this.quaternion.copy(t);
    }
    rotateOnAxis(t, e) {
      return ls.setFromAxisAngle(t, e), this.quaternion.multiply(ls), this;
    }
    rotateOnWorldAxis(t, e) {
      return ls.setFromAxisAngle(t, e), this.quaternion.premultiply(ls), this;
    }
    rotateX(t) {
      return this.rotateOnAxis(Fh, t);
    }
    rotateY(t) {
      return this.rotateOnAxis(Oh, t);
    }
    rotateZ(t) {
      return this.rotateOnAxis(Bh, t);
    }
    translateOnAxis(t, e) {
      return Uh.copy(t).applyQuaternion(this.quaternion), this.position.add(Uh.multiplyScalar(e)), this;
    }
    translateX(t) {
      return this.translateOnAxis(Fh, t);
    }
    translateY(t) {
      return this.translateOnAxis(Oh, t);
    }
    translateZ(t) {
      return this.translateOnAxis(Bh, t);
    }
    localToWorld(t) {
      return this.updateWorldMatrix(true, false), t.applyMatrix4(this.matrixWorld);
    }
    worldToLocal(t) {
      return this.updateWorldMatrix(true, false), t.applyMatrix4(Jn.copy(this.matrixWorld).invert());
    }
    lookAt(t, e, n) {
      t.isVector3 ? ua.copy(t) : ua.set(t, e, n);
      let s = this.parent;
      this.updateWorldMatrix(true, false), lr.setFromMatrixPosition(this.matrixWorld), this.isCamera || this.isLight ? Jn.lookAt(lr, ua, this.up) : Jn.lookAt(ua, lr, this.up), this.quaternion.setFromRotationMatrix(Jn), s && (Jn.extractRotation(s.matrixWorld), ls.setFromRotationMatrix(Jn), this.quaternion.premultiply(ls.invert()));
    }
    add(t) {
      if (arguments.length > 1) {
        for (let e = 0; e < arguments.length; e++) this.add(arguments[e]);
        return this;
      }
      return t === this ? (Yt("Object3D.add: object can't be added as a child of itself.", t), this) : (t && t.isObject3D ? (t.removeFromParent(), t.parent = this, this.children.push(t), t.dispatchEvent(zh), cs.child = t, this.dispatchEvent(cs), cs.child = null) : Yt("Object3D.add: object not an instance of THREE.Object3D.", t), this);
    }
    remove(t) {
      if (arguments.length > 1) {
        for (let n = 0; n < arguments.length; n++) this.remove(arguments[n]);
        return this;
      }
      let e = this.children.indexOf(t);
      return e !== -1 && (t.parent = null, this.children.splice(e, 1), t.dispatchEvent(Vf), Dl.child = t, this.dispatchEvent(Dl), Dl.child = null), this;
    }
    removeFromParent() {
      let t = this.parent;
      return t !== null && t.remove(this), this;
    }
    clear() {
      return this.remove(...this.children);
    }
    attach(t) {
      return this.updateWorldMatrix(true, false), Jn.copy(this.matrixWorld).invert(), t.parent !== null && (t.parent.updateWorldMatrix(true, false), Jn.multiply(t.parent.matrixWorld)), t.applyMatrix4(Jn), t.removeFromParent(), t.parent = this, this.children.push(t), t.updateWorldMatrix(false, true), t.dispatchEvent(zh), cs.child = t, this.dispatchEvent(cs), cs.child = null, this;
    }
    getObjectById(t) {
      return this.getObjectByProperty("id", t);
    }
    getObjectByName(t) {
      return this.getObjectByProperty("name", t);
    }
    getObjectByProperty(t, e) {
      if (this[t] === e) return this;
      for (let n = 0, s = this.children.length; n < s; n++) {
        let a = this.children[n].getObjectByProperty(t, e);
        if (a !== void 0) return a;
      }
    }
    getObjectsByProperty(t, e, n = []) {
      this[t] === e && n.push(this);
      let s = this.children;
      for (let r = 0, a = s.length; r < a; r++) s[r].getObjectsByProperty(t, e, n);
      return n;
    }
    getWorldPosition(t) {
      return this.updateWorldMatrix(true, false), t.setFromMatrixPosition(this.matrixWorld);
    }
    getWorldQuaternion(t) {
      return this.updateWorldMatrix(true, false), this.matrixWorld.decompose(lr, t, zf), t;
    }
    getWorldScale(t) {
      return this.updateWorldMatrix(true, false), this.matrixWorld.decompose(lr, kf, t), t;
    }
    getWorldDirection(t) {
      this.updateWorldMatrix(true, false);
      let e = this.matrixWorld.elements;
      return t.set(e[8], e[9], e[10]).normalize();
    }
    raycast() {
    }
    intersectsFrustum() {
    }
    traverse(t) {
      t(this);
      let e = this.children;
      for (let n = 0, s = e.length; n < s; n++) e[n].traverse(t);
    }
    traverseVisible(t) {
      if (this.visible === false) return;
      t(this);
      let e = this.children;
      for (let n = 0, s = e.length; n < s; n++) e[n].traverseVisible(t);
    }
    traverseAncestors(t) {
      let e = this.parent;
      e !== null && (t(e), e.traverseAncestors(t));
    }
    updateMatrix() {
      this.matrix.compose(this.position, this.quaternion, this.scale);
      let t = this.pivot;
      if (t !== null) {
        let e = t.x, n = t.y, s = t.z, r = this.matrix.elements;
        r[12] += e - r[0] * e - r[4] * n - r[8] * s, r[13] += n - r[1] * e - r[5] * n - r[9] * s, r[14] += s - r[2] * e - r[6] * n - r[10] * s;
      }
      this.matrixWorldNeedsUpdate = true;
    }
    updateMatrixWorld(t) {
      this.matrixAutoUpdate && this.updateMatrix(), (this.matrixWorldNeedsUpdate || t) && (this.matrixWorldAutoUpdate === true && (this.parent === null ? this.matrixWorld.copy(this.matrix) : this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix)), this.matrixWorldNeedsUpdate = false, t = true);
      let e = this.children;
      for (let n = 0, s = e.length; n < s; n++) e[n].updateMatrixWorld(t);
    }
    updateWorldMatrix(t, e, n = false) {
      let s = this.parent;
      if (t === true && s !== null && s.updateWorldMatrix(true, false), this.matrixAutoUpdate && this.updateMatrix(), (this.matrixWorldNeedsUpdate || n) && (this.matrixWorldAutoUpdate === true && (this.parent === null ? this.matrixWorld.copy(this.matrix) : this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix)), this.matrixWorldNeedsUpdate = false, n = true), e === true) {
        let r = this.children;
        for (let a = 0, o = r.length; a < o; a++) r[a].updateWorldMatrix(false, true, n);
      }
    }
    toJSON(t) {
      let e = t === void 0 || typeof t == "string", n = {};
      e && (t = { geometries: {}, materials: {}, textures: {}, images: {}, shapes: {}, skeletons: {}, animations: {}, nodes: {} }, n.metadata = { version: 4.7, type: "Object", generator: "Object3D.toJSON" });
      let s = {};
      s.uuid = this.uuid, s.type = this.type, s.name = this.name, s.castShadow = this.castShadow, s.receiveShadow = this.receiveShadow, s.visible = this.visible, s.frustumCulled = this.frustumCulled, s.renderOrder = this.renderOrder, s.static = this.static, s.matrixAutoUpdate = this.matrixAutoUpdate, Object.keys(this.userData).length > 0 && (s.userData = this.userData), s.layers = this.layers.mask, s.matrix = this.matrix.toArray(), s.up = this.up.toArray(), this.pivot !== null && (s.pivot = this.pivot.toArray()), this.morphTargetDictionary !== void 0 && (s.morphTargetDictionary = Object.assign({}, this.morphTargetDictionary)), this.morphTargetInfluences !== void 0 && (s.morphTargetInfluences = this.morphTargetInfluences.slice()), this.isInstancedMesh && (s.type = "InstancedMesh", s.count = this.count, s.instanceMatrix = this.instanceMatrix.toJSON(), this.instanceColor !== null && (s.instanceColor = this.instanceColor.toJSON())), this.isBatchedMesh && (s.type = "BatchedMesh", s.perObjectFrustumCulled = this.perObjectFrustumCulled, s.sortObjects = this.sortObjects, s.drawRanges = this._drawRanges, s.reservedRanges = this._reservedRanges, s.geometryInfo = this._geometryInfo.map((o) => ({ ...o, boundingBox: o.boundingBox ? o.boundingBox.toJSON() : void 0, boundingSphere: o.boundingSphere ? o.boundingSphere.toJSON() : void 0 })), s.instanceInfo = this._instanceInfo.map((o) => ({ ...o })), s.availableInstanceIds = this._availableInstanceIds.slice(), s.availableGeometryIds = this._availableGeometryIds.slice(), s.nextIndexStart = this._nextIndexStart, s.nextVertexStart = this._nextVertexStart, s.geometryCount = this._geometryCount, s.maxInstanceCount = this._maxInstanceCount, s.maxVertexCount = this._maxVertexCount, s.maxIndexCount = this._maxIndexCount, s.geometryInitialized = this._geometryInitialized, s.matricesTexture = this._matricesTexture.toJSON(t), s.indirectTexture = this._indirectTexture.toJSON(t), this._colorsTexture !== null && (s.colorsTexture = this._colorsTexture.toJSON(t)), this.boundingSphere !== null && (s.boundingSphere = this.boundingSphere.toJSON()), this.boundingBox !== null && (s.boundingBox = this.boundingBox.toJSON()));
      function r(o, l) {
        return o[l.uuid] === void 0 && (o[l.uuid] = l.toJSON(t)), l.uuid;
      }
      if (this.isScene) this.background && (this.background.isColor ? s.background = this.background.toJSON() : this.background.isTexture && (s.background = this.background.toJSON(t).uuid)), this.environment && this.environment.isTexture && this.environment.isRenderTargetTexture !== true && (s.environment = this.environment.toJSON(t).uuid);
      else if (this.isMesh || this.isLine || this.isPoints) {
        s.geometry = r(t.geometries, this.geometry);
        let o = this.geometry.parameters;
        if (o !== void 0 && o.shapes !== void 0) {
          let l = o.shapes;
          if (Array.isArray(l)) for (let c = 0, u = l.length; c < u; c++) {
            let p = l[c];
            r(t.shapes, p);
          }
          else r(t.shapes, l);
        }
      }
      if (this.isSkinnedMesh && (s.bindMode = this.bindMode, s.bindMatrix = this.bindMatrix.toArray(), this.skeleton !== void 0 && (r(t.skeletons, this.skeleton), s.skeleton = this.skeleton.uuid)), this.material !== void 0) if (Array.isArray(this.material)) {
        let o = [];
        for (let l = 0, c = this.material.length; l < c; l++) o.push(r(t.materials, this.material[l]));
        s.material = o;
      } else s.material = r(t.materials, this.material);
      if (this.children.length > 0) {
        s.children = [];
        for (let o = 0; o < this.children.length; o++) s.children.push(this.children[o].toJSON(t).object);
      }
      if (this.animations.length > 0) {
        s.animations = [];
        for (let o = 0; o < this.animations.length; o++) {
          let l = this.animations[o];
          s.animations.push(r(t.animations, l));
        }
      }
      if (e) {
        let o = a(t.geometries), l = a(t.materials), c = a(t.textures), u = a(t.images), p = a(t.shapes), h = a(t.skeletons), m = a(t.animations), _ = a(t.nodes);
        o.length > 0 && (n.geometries = o), l.length > 0 && (n.materials = l), c.length > 0 && (n.textures = c), u.length > 0 && (n.images = u), p.length > 0 && (n.shapes = p), h.length > 0 && (n.skeletons = h), m.length > 0 && (n.animations = m), _.length > 0 && (n.nodes = _);
      }
      return n.object = s, n;
      function a(o) {
        let l = [];
        for (let c in o) {
          let u = o[c];
          delete u.metadata, l.push(u);
        }
        return l;
      }
    }
    clone(t) {
      return new this.constructor().copy(this, t);
    }
    copy(t, e = true) {
      if (this.name = t.name, this.up.copy(t.up), this.position.copy(t.position), this.rotation.order = t.rotation.order, this.quaternion.copy(t.quaternion), this.scale.copy(t.scale), this.pivot = t.pivot !== null ? t.pivot.clone() : null, this.matrix.copy(t.matrix), this.matrixWorld.copy(t.matrixWorld), this.matrixAutoUpdate = t.matrixAutoUpdate, this.matrixWorldAutoUpdate = t.matrixWorldAutoUpdate, this.matrixWorldNeedsUpdate = t.matrixWorldNeedsUpdate, this.layers.mask = t.layers.mask, this.visible = t.visible, this.castShadow = t.castShadow, this.receiveShadow = t.receiveShadow, this.frustumCulled = t.frustumCulled, this.renderOrder = t.renderOrder, this.static = t.static, this.animations = t.animations.slice(), this.userData = JSON.parse(JSON.stringify(t.userData)), e === true) for (let n = 0; n < t.children.length; n++) {
        let s = t.children[n];
        this.add(s.clone());
      }
      return this;
    }
    dispose() {
      this.dispatchEvent({ type: "dispose" });
    }
  };
  un.DEFAULT_UP = new U(0, 1, 0);
  un.DEFAULT_MATRIX_AUTO_UPDATE = true;
  un.DEFAULT_MATRIX_WORLD_AUTO_UPDATE = true;
  var Xi = class extends un {
    constructor() {
      super(), this.isGroup = true, this.type = "Group";
    }
  }, Gf = { type: "move" }, Es = class {
    constructor() {
      this._targetRay = null, this._grip = null, this._hand = null;
    }
    getHandSpace() {
      return this._hand === null && (this._hand = new Xi(), this._hand.matrixAutoUpdate = false, this._hand.visible = false, this._hand.joints = {}, this._hand.inputState = { pinching: false }), this._hand;
    }
    getTargetRaySpace() {
      return this._targetRay === null && (this._targetRay = new Xi(), this._targetRay.matrixAutoUpdate = false, this._targetRay.visible = false, this._targetRay.hasLinearVelocity = false, this._targetRay.linearVelocity = new U(), this._targetRay.hasAngularVelocity = false, this._targetRay.angularVelocity = new U()), this._targetRay;
    }
    getGripSpace() {
      return this._grip === null && (this._grip = new Xi(), this._grip.matrixAutoUpdate = false, this._grip.visible = false, this._grip.hasLinearVelocity = false, this._grip.linearVelocity = new U(), this._grip.hasAngularVelocity = false, this._grip.angularVelocity = new U(), this._grip.eventsEnabled = false), this._grip;
    }
    dispatchEvent(t) {
      return this._targetRay !== null && this._targetRay.dispatchEvent(t), this._grip !== null && this._grip.dispatchEvent(t), this._hand !== null && this._hand.dispatchEvent(t), this;
    }
    connect(t) {
      if (t && t.hand) {
        let e = this._hand;
        if (e) for (let n of t.hand.values()) this._getHandJoint(e, n);
      }
      return this.dispatchEvent({ type: "connected", data: t }), this;
    }
    disconnect(t) {
      return this.dispatchEvent({ type: "disconnected", data: t }), this._targetRay !== null && (this._targetRay.visible = false), this._grip !== null && (this._grip.visible = false), this._hand !== null && (this._hand.visible = false), this;
    }
    update(t, e, n) {
      let s = null, r = null, a = null, o = this._targetRay, l = this._grip, c = this._hand;
      if (t && e.session.visibilityState !== "visible-blurred") {
        if (c && t.hand) {
          a = true;
          for (let y of t.hand.values()) {
            let g = e.getJointPose(y, n), d = this._getHandJoint(c, y);
            g !== null && (d.matrix.fromArray(g.transform.matrix), d.matrix.decompose(d.position, d.rotation, d.scale), d.matrixWorldNeedsUpdate = true, d.jointRadius = g.radius), d.visible = g !== null;
          }
          let u = c.joints["index-finger-tip"], p = c.joints["thumb-tip"], h = u.position.distanceTo(p.position), m = 0.02, _ = 5e-3;
          c.inputState.pinching && h > m + _ ? (c.inputState.pinching = false, this.dispatchEvent({ type: "pinchend", handedness: t.handedness, target: this })) : !c.inputState.pinching && h <= m - _ && (c.inputState.pinching = true, this.dispatchEvent({ type: "pinchstart", handedness: t.handedness, target: this }));
        } else l !== null && t.gripSpace && (r = e.getPose(t.gripSpace, n), r !== null && (l.matrix.fromArray(r.transform.matrix), l.matrix.decompose(l.position, l.rotation, l.scale), l.matrixWorldNeedsUpdate = true, r.linearVelocity ? (l.hasLinearVelocity = true, l.linearVelocity.copy(r.linearVelocity)) : l.hasLinearVelocity = false, r.angularVelocity ? (l.hasAngularVelocity = true, l.angularVelocity.copy(r.angularVelocity)) : l.hasAngularVelocity = false, l.eventsEnabled && l.dispatchEvent({ type: "gripUpdated", data: t, target: this })));
        o !== null && (s = e.getPose(t.targetRaySpace, n), s === null && r !== null && (s = r), s !== null && (o.matrix.fromArray(s.transform.matrix), o.matrix.decompose(o.position, o.rotation, o.scale), o.matrixWorldNeedsUpdate = true, s.linearVelocity ? (o.hasLinearVelocity = true, o.linearVelocity.copy(s.linearVelocity)) : o.hasLinearVelocity = false, s.angularVelocity ? (o.hasAngularVelocity = true, o.angularVelocity.copy(s.angularVelocity)) : o.hasAngularVelocity = false, this.dispatchEvent(Gf)));
      }
      return o !== null && (o.visible = s !== null), l !== null && (l.visible = r !== null), c !== null && (c.visible = a !== null), this;
    }
    _getHandJoint(t, e) {
      if (t.joints[e.jointName] === void 0) {
        let n = new Xi();
        n.matrixAutoUpdate = false, n.visible = false, t.joints[e.jointName] = n, t.add(n);
      }
      return t.joints[e.jointName];
    }
  }, ku = { aliceblue: 15792383, antiquewhite: 16444375, aqua: 65535, aquamarine: 8388564, azure: 15794175, beige: 16119260, bisque: 16770244, black: 0, blanchedalmond: 16772045, blue: 255, blueviolet: 9055202, brown: 10824234, burlywood: 14596231, cadetblue: 6266528, chartreuse: 8388352, chocolate: 13789470, coral: 16744272, cornflowerblue: 6591981, cornsilk: 16775388, crimson: 14423100, cyan: 65535, darkblue: 139, darkcyan: 35723, darkgoldenrod: 12092939, darkgray: 11119017, darkgreen: 25600, darkgrey: 11119017, darkkhaki: 12433259, darkmagenta: 9109643, darkolivegreen: 5597999, darkorange: 16747520, darkorchid: 10040012, darkred: 9109504, darksalmon: 15308410, darkseagreen: 9419919, darkslateblue: 4734347, darkslategray: 3100495, darkslategrey: 3100495, darkturquoise: 52945, darkviolet: 9699539, deeppink: 16716947, deepskyblue: 49151, dimgray: 6908265, dimgrey: 6908265, dodgerblue: 2003199, firebrick: 11674146, floralwhite: 16775920, forestgreen: 2263842, fuchsia: 16711935, gainsboro: 14474460, ghostwhite: 16316671, gold: 16766720, goldenrod: 14329120, gray: 8421504, green: 32768, greenyellow: 11403055, grey: 8421504, honeydew: 15794160, hotpink: 16738740, indianred: 13458524, indigo: 4915330, ivory: 16777200, khaki: 15787660, lavender: 15132410, lavenderblush: 16773365, lawngreen: 8190976, lemonchiffon: 16775885, lightblue: 11393254, lightcoral: 15761536, lightcyan: 14745599, lightgoldenrodyellow: 16448210, lightgray: 13882323, lightgreen: 9498256, lightgrey: 13882323, lightpink: 16758465, lightsalmon: 16752762, lightseagreen: 2142890, lightskyblue: 8900346, lightslategray: 7833753, lightslategrey: 7833753, lightsteelblue: 11584734, lightyellow: 16777184, lime: 65280, limegreen: 3329330, linen: 16445670, magenta: 16711935, maroon: 8388608, mediumaquamarine: 6737322, mediumblue: 205, mediumorchid: 12211667, mediumpurple: 9662683, mediumseagreen: 3978097, mediumslateblue: 8087790, mediumspringgreen: 64154, mediumturquoise: 4772300, mediumvioletred: 13047173, midnightblue: 1644912, mintcream: 16121850, mistyrose: 16770273, moccasin: 16770229, navajowhite: 16768685, navy: 128, oldlace: 16643558, olive: 8421376, olivedrab: 7048739, orange: 16753920, orangered: 16729344, orchid: 14315734, palegoldenrod: 15657130, palegreen: 10025880, paleturquoise: 11529966, palevioletred: 14381203, papayawhip: 16773077, peachpuff: 16767673, peru: 13468991, pink: 16761035, plum: 14524637, powderblue: 11591910, purple: 8388736, rebeccapurple: 6697881, red: 16711680, rosybrown: 12357519, royalblue: 4286945, saddlebrown: 9127187, salmon: 16416882, sandybrown: 16032864, seagreen: 3050327, seashell: 16774638, sienna: 10506797, silver: 12632256, skyblue: 8900331, slateblue: 6970061, slategray: 7372944, slategrey: 7372944, snow: 16775930, springgreen: 65407, steelblue: 4620980, tan: 13808780, teal: 32896, thistle: 14204888, tomato: 16737095, turquoise: 4251856, violet: 15631086, wheat: 16113331, white: 16777215, whitesmoke: 16119285, yellow: 16776960, yellowgreen: 10145074 }, pi = { h: 0, s: 0, l: 0 }, da = { h: 0, s: 0, l: 0 };
  function Nl(i, t, e) {
    return e < 0 && (e += 1), e > 1 && (e -= 1), e < 1 / 6 ? i + (t - i) * 6 * e : e < 1 / 2 ? t : e < 2 / 3 ? i + (t - i) * 6 * (2 / 3 - e) : i;
  }
  var ie = class {
    constructor(t, e, n) {
      return this.isColor = true, this.r = 1, this.g = 1, this.b = 1, this.set(t, e, n);
    }
    set(t, e, n) {
      if (e === void 0 && n === void 0) {
        let s = t;
        s && s.isColor ? this.copy(s) : typeof s == "number" ? this.setHex(s) : typeof s == "string" && this.setStyle(s);
      } else this.setRGB(t, e, n);
      return this;
    }
    setScalar(t) {
      return this.r = t, this.g = t, this.b = t, this;
    }
    setHex(t, e = xn) {
      return t = Math.floor(t), this.r = (t >> 16 & 255) / 255, this.g = (t >> 8 & 255) / 255, this.b = (t & 255) / 255, se.colorSpaceToWorking(this, e), this;
    }
    setRGB(t, e, n, s = se.workingColorSpace) {
      return this.r = t, this.g = e, this.b = n, se.colorSpaceToWorking(this, s), this;
    }
    setHSL(t, e, n, s = se.workingColorSpace) {
      if (t = Cc(t, 1), e = ee(e, 0, 1), n = ee(n, 0, 1), e === 0) this.r = this.g = this.b = n;
      else {
        let r = n <= 0.5 ? n * (1 + e) : n + e - n * e, a = 2 * n - r;
        this.r = Nl(a, r, t + 1 / 3), this.g = Nl(a, r, t), this.b = Nl(a, r, t - 1 / 3);
      }
      return se.colorSpaceToWorking(this, s), this;
    }
    setStyle(t, e = xn) {
      function n(r) {
        r !== void 0 && parseFloat(r) < 1 && Xt("Color: Alpha component of " + t + " will be ignored.");
      }
      let s;
      if (s = /^(\w+)\(([^\)]*)\)/.exec(t)) {
        let r, a = s[1], o = s[2];
        switch (a) {
          case "rgb":
          case "rgba":
            if (r = /^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o)) return n(r[4]), this.setRGB(Math.min(255, parseInt(r[1], 10)) / 255, Math.min(255, parseInt(r[2], 10)) / 255, Math.min(255, parseInt(r[3], 10)) / 255, e);
            if (r = /^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o)) return n(r[4]), this.setRGB(Math.min(100, parseInt(r[1], 10)) / 100, Math.min(100, parseInt(r[2], 10)) / 100, Math.min(100, parseInt(r[3], 10)) / 100, e);
            break;
          case "hsl":
          case "hsla":
            if (r = /^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o)) return n(r[4]), this.setHSL(parseFloat(r[1]) / 360, parseFloat(r[2]) / 100, parseFloat(r[3]) / 100, e);
            break;
          default:
            Xt("Color: Unknown color model " + t);
        }
      } else if (s = /^\#([A-Fa-f\d]+)$/.exec(t)) {
        let r = s[1], a = r.length;
        if (a === 3) return this.setRGB(parseInt(r.charAt(0), 16) / 15, parseInt(r.charAt(1), 16) / 15, parseInt(r.charAt(2), 16) / 15, e);
        if (a === 6) return this.setHex(parseInt(r, 16), e);
        Xt("Color: Invalid hex color " + t);
      } else if (t && t.length > 0) return this.setColorName(t, e);
      return this;
    }
    setColorName(t, e = xn) {
      let n = ku[t.toLowerCase()];
      return n !== void 0 ? this.setHex(n, e) : Xt("Color: Unknown color " + t), this;
    }
    clone() {
      return new this.constructor(this.r, this.g, this.b);
    }
    copy(t) {
      return this.r = t.r, this.g = t.g, this.b = t.b, this;
    }
    copySRGBToLinear(t) {
      return this.r = ei(t.r), this.g = ei(t.g), this.b = ei(t.b), this;
    }
    copyLinearToSRGB(t) {
      return this.r = vs(t.r), this.g = vs(t.g), this.b = vs(t.b), this;
    }
    convertSRGBToLinear() {
      return this.copySRGBToLinear(this), this;
    }
    convertLinearToSRGB() {
      return this.copyLinearToSRGB(this), this;
    }
    getHex(t = xn) {
      return se.workingToColorSpace(Ze.copy(this), t), Math.round(ee(Ze.r * 255, 0, 255)) * 65536 + Math.round(ee(Ze.g * 255, 0, 255)) * 256 + Math.round(ee(Ze.b * 255, 0, 255));
    }
    getHexString(t = xn) {
      return ("000000" + this.getHex(t).toString(16)).slice(-6);
    }
    getHSL(t, e = se.workingColorSpace) {
      se.workingToColorSpace(Ze.copy(this), e);
      let n = Ze.r, s = Ze.g, r = Ze.b, a = Math.max(n, s, r), o = Math.min(n, s, r), l, c, u = (o + a) / 2;
      if (o === a) l = 0, c = 0;
      else {
        let p = a - o;
        switch (c = u <= 0.5 ? p / (a + o) : p / (2 - a - o), a) {
          case n:
            l = (s - r) / p + (s < r ? 6 : 0);
            break;
          case s:
            l = (r - n) / p + 2;
            break;
          case r:
            l = (n - s) / p + 4;
            break;
        }
        l /= 6;
      }
      return t.h = l, t.s = c, t.l = u, t;
    }
    getRGB(t, e = se.workingColorSpace) {
      return se.workingToColorSpace(Ze.copy(this), e), t.r = Ze.r, t.g = Ze.g, t.b = Ze.b, t;
    }
    getStyle(t = xn) {
      se.workingToColorSpace(Ze.copy(this), t);
      let e = Ze.r, n = Ze.g, s = Ze.b;
      return t !== xn ? `color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})` : `rgb(${Math.round(e * 255)},${Math.round(n * 255)},${Math.round(s * 255)})`;
    }
    offsetHSL(t, e, n) {
      return this.getHSL(pi), this.setHSL(pi.h + t, pi.s + e, pi.l + n);
    }
    add(t) {
      return this.r += t.r, this.g += t.g, this.b += t.b, this;
    }
    addColors(t, e) {
      return this.r = t.r + e.r, this.g = t.g + e.g, this.b = t.b + e.b, this;
    }
    addScalar(t) {
      return this.r += t, this.g += t, this.b += t, this;
    }
    sub(t) {
      return this.r = Math.max(0, this.r - t.r), this.g = Math.max(0, this.g - t.g), this.b = Math.max(0, this.b - t.b), this;
    }
    multiply(t) {
      return this.r *= t.r, this.g *= t.g, this.b *= t.b, this;
    }
    multiplyScalar(t) {
      return this.r *= t, this.g *= t, this.b *= t, this;
    }
    lerp(t, e) {
      return this.r += (t.r - this.r) * e, this.g += (t.g - this.g) * e, this.b += (t.b - this.b) * e, this;
    }
    lerpColors(t, e, n) {
      return this.r = t.r + (e.r - t.r) * n, this.g = t.g + (e.g - t.g) * n, this.b = t.b + (e.b - t.b) * n, this;
    }
    lerpHSL(t, e) {
      this.getHSL(pi), t.getHSL(da);
      let n = pr(pi.h, da.h, e), s = pr(pi.s, da.s, e), r = pr(pi.l, da.l, e);
      return this.setHSL(n, s, r), this;
    }
    setFromVector3(t) {
      return this.r = t.x, this.g = t.y, this.b = t.z, this;
    }
    applyMatrix3(t) {
      let e = this.r, n = this.g, s = this.b, r = t.elements;
      return this.r = r[0] * e + r[3] * n + r[6] * s, this.g = r[1] * e + r[4] * n + r[7] * s, this.b = r[2] * e + r[5] * n + r[8] * s, this;
    }
    equals(t) {
      return t.r === this.r && t.g === this.g && t.b === this.b;
    }
    fromArray(t, e = 0) {
      return this.r = t[e], this.g = t[e + 1], this.b = t[e + 2], this;
    }
    toArray(t = [], e = 0) {
      return t[e] = this.r, t[e + 1] = this.g, t[e + 2] = this.b, t;
    }
    fromBufferAttribute(t, e) {
      return this.r = t.getX(e), this.g = t.getY(e), this.b = t.getZ(e), this;
    }
    toJSON() {
      return this.getHex();
    }
    *[Symbol.iterator]() {
      yield this.r, yield this.g, yield this.b;
    }
  }, Ze = new ie();
  ie.NAMES = ku;
  var As = class extends un {
    constructor() {
      super(), this.isScene = true, this.type = "Scene", this.background = null, this.environment = null, this.fog = null, this.backgroundBlurriness = 0, this.backgroundIntensity = 1, this.backgroundRotation = new vi(), this.environmentIntensity = 1, this.environmentRotation = new vi(), this.overrideMaterial = null, typeof __THREE_DEVTOOLS__ < "u" && __THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe", { detail: this }));
    }
    copy(t, e) {
      return super.copy(t, e), t.background !== null && (this.background = t.background.clone()), t.environment !== null && (this.environment = t.environment.clone()), t.fog !== null && (this.fog = t.fog.clone()), this.backgroundBlurriness = t.backgroundBlurriness, this.backgroundIntensity = t.backgroundIntensity, this.backgroundRotation.copy(t.backgroundRotation), this.environmentIntensity = t.environmentIntensity, this.environmentRotation.copy(t.environmentRotation), t.overrideMaterial !== null && (this.overrideMaterial = t.overrideMaterial.clone()), this.matrixAutoUpdate = t.matrixAutoUpdate, this;
    }
    toJSON(t) {
      let e = super.toJSON(t);
      return this.fog !== null && (e.object.fog = this.fog.toJSON()), e.object.backgroundBlurriness = this.backgroundBlurriness, e.object.backgroundIntensity = this.backgroundIntensity, e.object.backgroundRotation = this.backgroundRotation.toArray(), e.object.environmentIntensity = this.environmentIntensity, e.object.environmentRotation = this.environmentRotation.toArray(), e;
    }
  }, Pn = new U(), Kn = new U(), Ul = new U(), jn = new U(), hs = new U(), us = new U(), kh = new U(), Fl = new U(), Ol = new U(), Bl = new U(), zl = new ve(), kl = new ve(), Vl = new ve(), xi = class i {
    constructor(t = new U(), e = new U(), n = new U()) {
      this.a = t, this.b = e, this.c = n;
    }
    static getNormal(t, e, n, s) {
      s.subVectors(n, e), Pn.subVectors(t, e), s.cross(Pn);
      let r = s.lengthSq();
      return r > 0 ? s.multiplyScalar(1 / Math.sqrt(r)) : s.set(0, 0, 0);
    }
    static getBarycoord(t, e, n, s, r) {
      Pn.subVectors(s, e), Kn.subVectors(n, e), Ul.subVectors(t, e);
      let a = Pn.dot(Pn), o = Pn.dot(Kn), l = Pn.dot(Ul), c = Kn.dot(Kn), u = Kn.dot(Ul), p = a * c - o * o;
      if (p === 0) return r.set(0, 0, 0), null;
      let h = 1 / p, m = (c * l - o * u) * h, _ = (a * u - o * l) * h;
      return r.set(1 - m - _, _, m);
    }
    static containsPoint(t, e, n, s) {
      return this.getBarycoord(t, e, n, s, jn) === null ? false : jn.x >= 0 && jn.y >= 0 && jn.x + jn.y <= 1;
    }
    static getInterpolation(t, e, n, s, r, a, o, l) {
      return this.getBarycoord(t, e, n, s, jn) === null ? (l.x = 0, l.y = 0, "z" in l && (l.z = 0), "w" in l && (l.w = 0), null) : (l.setScalar(0), l.addScaledVector(r, jn.x), l.addScaledVector(a, jn.y), l.addScaledVector(o, jn.z), l);
    }
    static getInterpolatedAttribute(t, e, n, s, r, a) {
      return zl.setScalar(0), kl.setScalar(0), Vl.setScalar(0), zl.fromBufferAttribute(t, e), kl.fromBufferAttribute(t, n), Vl.fromBufferAttribute(t, s), a.setScalar(0), a.addScaledVector(zl, r.x), a.addScaledVector(kl, r.y), a.addScaledVector(Vl, r.z), a;
    }
    static isFrontFacing(t, e, n, s) {
      return Pn.subVectors(n, e), Kn.subVectors(t, e), Pn.cross(Kn).dot(s) < 0;
    }
    set(t, e, n) {
      return this.a.copy(t), this.b.copy(e), this.c.copy(n), this;
    }
    setFromPointsAndIndices(t, e, n, s) {
      return this.a.copy(t[e]), this.b.copy(t[n]), this.c.copy(t[s]), this;
    }
    setFromAttributeAndIndices(t, e, n, s) {
      return this.a.fromBufferAttribute(t, e), this.b.fromBufferAttribute(t, n), this.c.fromBufferAttribute(t, s), this;
    }
    clone() {
      return new this.constructor().copy(this);
    }
    copy(t) {
      return this.a.copy(t.a), this.b.copy(t.b), this.c.copy(t.c), this;
    }
    getArea() {
      return Pn.subVectors(this.c, this.b), Kn.subVectors(this.a, this.b), Pn.cross(Kn).length() * 0.5;
    }
    getMidpoint(t) {
      return t.addVectors(this.a, this.b).add(this.c).multiplyScalar(1 / 3);
    }
    getNormal(t) {
      return i.getNormal(this.a, this.b, this.c, t);
    }
    getPlane(t) {
      return t.setFromCoplanarPoints(this.a, this.b, this.c);
    }
    getBarycoord(t, e) {
      return i.getBarycoord(t, this.a, this.b, this.c, e);
    }
    getInterpolation(t, e, n, s, r) {
      return i.getInterpolation(t, this.a, this.b, this.c, e, n, s, r);
    }
    containsPoint(t) {
      return i.containsPoint(t, this.a, this.b, this.c);
    }
    isFrontFacing(t) {
      return i.isFrontFacing(this.a, this.b, this.c, t);
    }
    intersectsBox(t) {
      return t.intersectsTriangle(this);
    }
    closestPointToPoint(t, e) {
      let n = this.a, s = this.b, r = this.c, a, o;
      hs.subVectors(s, n), us.subVectors(r, n), Fl.subVectors(t, n);
      let l = hs.dot(Fl), c = us.dot(Fl);
      if (l <= 0 && c <= 0) return e.copy(n);
      Ol.subVectors(t, s);
      let u = hs.dot(Ol), p = us.dot(Ol);
      if (u >= 0 && p <= u) return e.copy(s);
      let h = l * p - u * c;
      if (h <= 0 && l >= 0 && u <= 0) return a = l / (l - u), e.copy(n).addScaledVector(hs, a);
      Bl.subVectors(t, r);
      let m = hs.dot(Bl), _ = us.dot(Bl);
      if (_ >= 0 && m <= _) return e.copy(r);
      let y = m * c - l * _;
      if (y <= 0 && c >= 0 && _ <= 0) return o = c / (c - _), e.copy(n).addScaledVector(us, o);
      let g = u * _ - m * p;
      if (g <= 0 && p - u >= 0 && m - _ >= 0) return kh.subVectors(r, s), o = (p - u) / (p - u + (m - _)), e.copy(s).addScaledVector(kh, o);
      let d = 1 / (g + y + h);
      return a = y * d, o = h * d, e.copy(n).addScaledVector(hs, a).addScaledVector(us, o);
    }
    equals(t) {
      return t.a.equals(this.a) && t.b.equals(this.b) && t.c.equals(this.c);
    }
  }, je = class {
    constructor(t = new U(1 / 0, 1 / 0, 1 / 0), e = new U(-1 / 0, -1 / 0, -1 / 0)) {
      this.isBox3 = true, this.min = t, this.max = e;
    }
    set(t, e) {
      return this.min.copy(t), this.max.copy(e), this;
    }
    setFromArray(t) {
      this.makeEmpty();
      for (let e = 0, n = t.length; e < n; e += 3) this.expandByPoint(In.fromArray(t, e));
      return this;
    }
    setFromBufferAttribute(t) {
      this.makeEmpty();
      for (let e = 0, n = t.count; e < n; e++) this.expandByPoint(In.fromBufferAttribute(t, e));
      return this;
    }
    setFromPoints(t) {
      this.makeEmpty();
      for (let e = 0, n = t.length; e < n; e++) this.expandByPoint(t[e]);
      return this;
    }
    setFromCenterAndSize(t, e) {
      let n = In.copy(e).multiplyScalar(0.5);
      return this.min.copy(t).sub(n), this.max.copy(t).add(n), this;
    }
    setFromObject(t, e = false) {
      return this.makeEmpty(), this.expandByObject(t, e);
    }
    clone() {
      return new this.constructor().copy(this);
    }
    copy(t) {
      return this.min.copy(t.min), this.max.copy(t.max), this;
    }
    makeEmpty() {
      return this.min.x = this.min.y = this.min.z = 1 / 0, this.max.x = this.max.y = this.max.z = -1 / 0, this;
    }
    isEmpty() {
      return this.max.x < this.min.x || this.max.y < this.min.y || this.max.z < this.min.z;
    }
    getCenter(t) {
      return this.isEmpty() ? t.set(0, 0, 0) : t.addVectors(this.min, this.max).multiplyScalar(0.5);
    }
    getSize(t) {
      return this.isEmpty() ? t.set(0, 0, 0) : t.subVectors(this.max, this.min);
    }
    expandByPoint(t) {
      return this.min.min(t), this.max.max(t), this;
    }
    expandByVector(t) {
      return this.min.sub(t), this.max.add(t), this;
    }
    expandByScalar(t) {
      return this.min.addScalar(-t), this.max.addScalar(t), this;
    }
    expandByObject(t, e = false) {
      t.updateWorldMatrix(false, false);
      let n = t.geometry;
      if (n !== void 0) {
        let r = n.getAttribute("position");
        if (e === true && r !== void 0 && t.isInstancedMesh !== true) for (let a = 0, o = r.count; a < o; a++) t.isMesh === true ? t.getVertexPosition(a, In) : In.fromBufferAttribute(r, a), In.applyMatrix4(t.matrixWorld), this.expandByPoint(In);
        else t.boundingBox !== void 0 ? (t.boundingBox === null && t.computeBoundingBox(), fa.copy(t.boundingBox)) : (n.boundingBox === null && n.computeBoundingBox(), fa.copy(n.boundingBox)), fa.applyMatrix4(t.matrixWorld), this.union(fa);
      }
      let s = t.children;
      for (let r = 0, a = s.length; r < a; r++) this.expandByObject(s[r], e);
      return this;
    }
    containsPoint(t) {
      return t.x >= this.min.x && t.x <= this.max.x && t.y >= this.min.y && t.y <= this.max.y && t.z >= this.min.z && t.z <= this.max.z;
    }
    containsBox(t) {
      return this.min.x <= t.min.x && t.max.x <= this.max.x && this.min.y <= t.min.y && t.max.y <= this.max.y && this.min.z <= t.min.z && t.max.z <= this.max.z;
    }
    getParameter(t, e) {
      return e.set((t.x - this.min.x) / (this.max.x - this.min.x), (t.y - this.min.y) / (this.max.y - this.min.y), (t.z - this.min.z) / (this.max.z - this.min.z));
    }
    intersectsBox(t) {
      return t.max.x >= this.min.x && t.min.x <= this.max.x && t.max.y >= this.min.y && t.min.y <= this.max.y && t.max.z >= this.min.z && t.min.z <= this.max.z;
    }
    intersectsSphere(t) {
      return this.clampPoint(t.center, In), In.distanceToSquared(t.center) <= t.radius * t.radius;
    }
    intersectsPlane(t) {
      let e, n;
      return t.normal.x > 0 ? (e = t.normal.x * this.min.x, n = t.normal.x * this.max.x) : (e = t.normal.x * this.max.x, n = t.normal.x * this.min.x), t.normal.y > 0 ? (e += t.normal.y * this.min.y, n += t.normal.y * this.max.y) : (e += t.normal.y * this.max.y, n += t.normal.y * this.min.y), t.normal.z > 0 ? (e += t.normal.z * this.min.z, n += t.normal.z * this.max.z) : (e += t.normal.z * this.max.z, n += t.normal.z * this.min.z), e <= -t.constant && n >= -t.constant;
    }
    intersectsTriangle(t) {
      if (this.isEmpty()) return false;
      this.getCenter(cr), pa.subVectors(this.max, cr), ds.subVectors(t.a, cr), fs.subVectors(t.b, cr), ps.subVectors(t.c, cr), mi.subVectors(fs, ds), gi.subVectors(ps, fs), Vi.subVectors(ds, ps);
      let e = [0, -mi.z, mi.y, 0, -gi.z, gi.y, 0, -Vi.z, Vi.y, mi.z, 0, -mi.x, gi.z, 0, -gi.x, Vi.z, 0, -Vi.x, -mi.y, mi.x, 0, -gi.y, gi.x, 0, -Vi.y, Vi.x, 0];
      return !Gl(e, ds, fs, ps, pa) || (e = [1, 0, 0, 0, 1, 0, 0, 0, 1], !Gl(e, ds, fs, ps, pa)) ? false : (ma.crossVectors(mi, gi), e = [ma.x, ma.y, ma.z], Gl(e, ds, fs, ps, pa));
    }
    clampPoint(t, e) {
      return e.copy(t).clamp(this.min, this.max);
    }
    distanceToPoint(t) {
      return this.clampPoint(t, In).distanceTo(t);
    }
    getBoundingSphere(t) {
      return this.isEmpty() ? t.makeEmpty() : (this.getCenter(t.center), t.radius = this.getSize(In).length() * 0.5), t;
    }
    intersect(t) {
      return this.min.max(t.min), this.max.min(t.max), this.isEmpty() && this.makeEmpty(), this;
    }
    union(t) {
      return this.min.min(t.min), this.max.max(t.max), this;
    }
    applyMatrix4(t) {
      return this.isEmpty() ? this : (Qn[0].set(this.min.x, this.min.y, this.min.z).applyMatrix4(t), Qn[1].set(this.min.x, this.min.y, this.max.z).applyMatrix4(t), Qn[2].set(this.min.x, this.max.y, this.min.z).applyMatrix4(t), Qn[3].set(this.min.x, this.max.y, this.max.z).applyMatrix4(t), Qn[4].set(this.max.x, this.min.y, this.min.z).applyMatrix4(t), Qn[5].set(this.max.x, this.min.y, this.max.z).applyMatrix4(t), Qn[6].set(this.max.x, this.max.y, this.min.z).applyMatrix4(t), Qn[7].set(this.max.x, this.max.y, this.max.z).applyMatrix4(t), this.setFromPoints(Qn), this);
    }
    translate(t) {
      return this.min.add(t), this.max.add(t), this;
    }
    equals(t) {
      return t.min.equals(this.min) && t.max.equals(this.max);
    }
    toJSON() {
      return { min: this.min.toArray(), max: this.max.toArray() };
    }
    fromJSON(t) {
      return this.min.fromArray(t.min), this.max.fromArray(t.max), this;
    }
  }, Qn = [new U(), new U(), new U(), new U(), new U(), new U(), new U(), new U()], In = new U(), fa = new je(), ds = new U(), fs = new U(), ps = new U(), mi = new U(), gi = new U(), Vi = new U(), cr = new U(), pa = new U(), ma = new U(), Gi = new U();
  function Gl(i, t, e, n, s) {
    for (let r = 0, a = i.length - 3; r <= a; r += 3) {
      Gi.fromArray(i, r);
      let o = s.x * Math.abs(Gi.x) + s.y * Math.abs(Gi.y) + s.z * Math.abs(Gi.z), l = t.dot(Gi), c = e.dot(Gi), u = n.dot(Gi);
      if (Math.max(-Math.max(l, c, u), Math.min(l, c, u)) > o) return false;
    }
    return true;
  }
  var Re = new U(), ga = new $t(), Hf = 0, _e = class extends Dn {
    constructor(t, e, n = false) {
      if (super(), Array.isArray(t)) throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");
      this.isBufferAttribute = true, Object.defineProperty(this, "id", { value: Hf++ }), this.name = "", this.array = t, this.itemSize = e, this.count = t !== void 0 ? t.length / e : 0, this.normalized = n, this.usage = Uu, this.updateRanges = [], this.gpuType = fn, this.version = 0;
    }
    onUploadCallback() {
    }
    set needsUpdate(t) {
      t === true && this.version++;
    }
    setUsage(t) {
      return this.usage = t, this;
    }
    addUpdateRange(t, e) {
      this.updateRanges.push({ start: t, count: e });
    }
    clearUpdateRanges() {
      this.updateRanges.length = 0;
    }
    copy(t) {
      return this.name = t.name, this.array = new t.array.constructor(t.array), this.itemSize = t.itemSize, this.count = t.count, this.normalized = t.normalized, this.usage = t.usage, this.gpuType = t.gpuType, this;
    }
    copyAt(t, e, n) {
      t *= this.itemSize, n *= e.itemSize;
      for (let s = 0, r = this.itemSize; s < r; s++) this.array[t + s] = e.array[n + s];
      return this;
    }
    copyArray(t) {
      return this.array.set(t), this;
    }
    applyMatrix3(t) {
      if (this.itemSize === 2) for (let e = 0, n = this.count; e < n; e++) ga.fromBufferAttribute(this, e), ga.applyMatrix3(t), this.setXY(e, ga.x, ga.y);
      else if (this.itemSize === 3) for (let e = 0, n = this.count; e < n; e++) Re.fromBufferAttribute(this, e), Re.applyMatrix3(t), this.setXYZ(e, Re.x, Re.y, Re.z);
      return this;
    }
    applyMatrix4(t) {
      for (let e = 0, n = this.count; e < n; e++) Re.fromBufferAttribute(this, e), Re.applyMatrix4(t), this.setXYZ(e, Re.x, Re.y, Re.z);
      return this;
    }
    applyNormalMatrix(t) {
      for (let e = 0, n = this.count; e < n; e++) Re.fromBufferAttribute(this, e), Re.applyNormalMatrix(t), this.setXYZ(e, Re.x, Re.y, Re.z);
      return this;
    }
    transformDirection(t) {
      for (let e = 0, n = this.count; e < n; e++) Re.fromBufferAttribute(this, e), Re.transformDirection(t), this.setXYZ(e, Re.x, Re.y, Re.z);
      return this;
    }
    set(t, e = 0) {
      return this.array.set(t, e), this;
    }
    getComponent(t, e) {
      let n = this.array[t * this.itemSize + e];
      return this.normalized && (n = ys(n, this.array)), n;
    }
    setComponent(t, e, n) {
      return this.normalized && (n = rn(n, this.array)), this.array[t * this.itemSize + e] = n, this;
    }
    getX(t) {
      let e = this.array[t * this.itemSize];
      return this.normalized && (e = ys(e, this.array)), e;
    }
    setX(t, e) {
      return this.normalized && (e = rn(e, this.array)), this.array[t * this.itemSize] = e, this;
    }
    getY(t) {
      let e = this.array[t * this.itemSize + 1];
      return this.normalized && (e = ys(e, this.array)), e;
    }
    setY(t, e) {
      return this.normalized && (e = rn(e, this.array)), this.array[t * this.itemSize + 1] = e, this;
    }
    getZ(t) {
      let e = this.array[t * this.itemSize + 2];
      return this.normalized && (e = ys(e, this.array)), e;
    }
    setZ(t, e) {
      return this.normalized && (e = rn(e, this.array)), this.array[t * this.itemSize + 2] = e, this;
    }
    getW(t) {
      let e = this.array[t * this.itemSize + 3];
      return this.normalized && (e = ys(e, this.array)), e;
    }
    setW(t, e) {
      return this.normalized && (e = rn(e, this.array)), this.array[t * this.itemSize + 3] = e, this;
    }
    setXY(t, e, n) {
      return t *= this.itemSize, this.normalized && (e = rn(e, this.array), n = rn(n, this.array)), this.array[t + 0] = e, this.array[t + 1] = n, this;
    }
    setXYZ(t, e, n, s) {
      return t *= this.itemSize, this.normalized && (e = rn(e, this.array), n = rn(n, this.array), s = rn(s, this.array)), this.array[t + 0] = e, this.array[t + 1] = n, this.array[t + 2] = s, this;
    }
    setXYZW(t, e, n, s, r) {
      return t *= this.itemSize, this.normalized && (e = rn(e, this.array), n = rn(n, this.array), s = rn(s, this.array), r = rn(r, this.array)), this.array[t + 0] = e, this.array[t + 1] = n, this.array[t + 2] = s, this.array[t + 3] = r, this;
    }
    onUpload(t) {
      return this.onUploadCallback = t, this;
    }
    clone() {
      return new this.constructor(this.array, this.itemSize).copy(this);
    }
    toJSON() {
      let t = { itemSize: this.itemSize, type: this.array.constructor.name, array: Array.from(this.array), normalized: this.normalized };
      return t.name = this.name, t.usage = this.usage, t.gpuType = this.gpuType, t;
    }
    dispose() {
      this.dispatchEvent({ type: "dispose" });
    }
  };
  var vr = class extends _e {
    constructor(t, e, n) {
      super(new Uint16Array(t), e, n);
    }
  };
  var Mr = class extends _e {
    constructor(t, e, n) {
      super(new Uint32Array(t), e, n);
    }
  };
  var He = class extends _e {
    constructor(t, e, n) {
      super(new Float32Array(t), e, n);
    }
  }, Wf = new je(), hr = new U(), Hl = new U(), Mi = class {
    constructor(t = new U(), e = -1) {
      this.isSphere = true, this.center = t, this.radius = e;
    }
    set(t, e) {
      return this.center.copy(t), this.radius = e, this;
    }
    setFromPoints(t, e) {
      let n = this.center;
      e !== void 0 ? n.copy(e) : Wf.setFromPoints(t).getCenter(n);
      let s = 0;
      for (let r = 0, a = t.length; r < a; r++) s = Math.max(s, n.distanceToSquared(t[r]));
      return this.radius = Math.sqrt(s), this;
    }
    copy(t) {
      return this.center.copy(t.center), this.radius = t.radius, this;
    }
    isEmpty() {
      return this.radius < 0;
    }
    makeEmpty() {
      return this.center.set(0, 0, 0), this.radius = -1, this;
    }
    containsPoint(t) {
      return t.distanceToSquared(this.center) <= this.radius * this.radius;
    }
    distanceToPoint(t) {
      return t.distanceTo(this.center) - this.radius;
    }
    intersectsSphere(t) {
      let e = this.radius + t.radius;
      return t.center.distanceToSquared(this.center) <= e * e;
    }
    intersectsBox(t) {
      return t.intersectsSphere(this);
    }
    intersectsPlane(t) {
      return Math.abs(t.distanceToPoint(this.center)) <= this.radius;
    }
    clampPoint(t, e) {
      let n = this.center.distanceToSquared(t);
      return e.copy(t), n > this.radius * this.radius && (e.sub(this.center).normalize(), e.multiplyScalar(this.radius).add(this.center)), e;
    }
    getBoundingBox(t) {
      return this.isEmpty() ? (t.makeEmpty(), t) : (t.set(this.center, this.center), t.expandByScalar(this.radius), t);
    }
    applyMatrix4(t) {
      return this.center.applyMatrix4(t), this.radius = this.radius * t.getMaxScaleOnAxis(), this;
    }
    translate(t) {
      return this.center.add(t), this;
    }
    expandByPoint(t) {
      if (this.isEmpty()) return this.center.copy(t), this.radius = 0, this;
      hr.subVectors(t, this.center);
      let e = hr.lengthSq();
      if (e > this.radius * this.radius) {
        let n = Math.sqrt(e), s = (n - this.radius) * 0.5;
        this.center.addScaledVector(hr, s / n), this.radius += s;
      }
      return this;
    }
    union(t) {
      return t.isEmpty() ? this : this.isEmpty() ? (this.copy(t), this) : (this.center.equals(t.center) === true ? this.radius = Math.max(this.radius, t.radius) : (Hl.subVectors(t.center, this.center).setLength(t.radius), this.expandByPoint(hr.copy(t.center).add(Hl)), this.expandByPoint(hr.copy(t.center).sub(Hl))), this);
    }
    equals(t) {
      return t.center.equals(this.center) && t.radius === this.radius;
    }
    clone() {
      return new this.constructor().copy(this);
    }
    toJSON() {
      return { radius: this.radius, center: this.center.toArray() };
    }
    fromJSON(t) {
      return this.radius = t.radius, this.center.fromArray(t.center), this;
    }
  }, Xf = 0, Tn = new Ht(), Wl = new un(), ms = new U(), _n = new je(), ur = new je(), Ge = new U(), De = class i extends Dn {
    constructor() {
      super(), this.isBufferGeometry = true, Object.defineProperty(this, "id", { value: Xf++ }), this.uuid = Bs(), this.name = "", this.type = "BufferGeometry", this.index = null, this.indirect = null, this.indirectOffset = 0, this.attributes = {}, this.morphAttributes = {}, this.morphTargetsRelative = false, this.groups = [], this.boundingBox = null, this.boundingSphere = null, this.drawRange = { start: 0, count: 1 / 0 }, this.userData = {}, this._transformed = false;
    }
    getIndex() {
      return this.index;
    }
    setIndex(t) {
      return Array.isArray(t) ? this.index = new (mf(t) ? Mr : vr)(t, 1) : this.index = t, this;
    }
    setIndirect(t, e = 0) {
      return this.indirect = t, this.indirectOffset = e, this;
    }
    getIndirect() {
      return this.indirect;
    }
    getAttribute(t) {
      return this.attributes[t];
    }
    setAttribute(t, e) {
      return this.attributes[t] = e, this;
    }
    deleteAttribute(t) {
      return delete this.attributes[t], this;
    }
    hasAttribute(t) {
      return this.attributes[t] !== void 0;
    }
    addGroup(t, e, n = 0) {
      this.groups.push({ start: t, count: e, materialIndex: n });
    }
    clearGroups() {
      this.groups = [];
    }
    setDrawRange(t, e) {
      this.drawRange.start = t, this.drawRange.count = e;
    }
    applyMatrix4(t) {
      let e = this.attributes.position;
      e !== void 0 && (e.applyMatrix4(t), e.needsUpdate = true);
      let n = this.attributes.normal;
      if (n !== void 0) {
        let r = new Zt().getNormalMatrix(t);
        n.applyNormalMatrix(r), n.needsUpdate = true;
      }
      let s = this.attributes.tangent;
      return s !== void 0 && (s.transformDirection(t), s.needsUpdate = true), this.boundingBox !== null && this.computeBoundingBox(), this.boundingSphere !== null && this.computeBoundingSphere(), this._transformed = true, this;
    }
    applyQuaternion(t) {
      return Tn.makeRotationFromQuaternion(t), this.applyMatrix4(Tn), this;
    }
    rotateX(t) {
      return Tn.makeRotationX(t), this.applyMatrix4(Tn), this;
    }
    rotateY(t) {
      return Tn.makeRotationY(t), this.applyMatrix4(Tn), this;
    }
    rotateZ(t) {
      return Tn.makeRotationZ(t), this.applyMatrix4(Tn), this;
    }
    translate(t, e, n) {
      return Tn.makeTranslation(t, e, n), this.applyMatrix4(Tn), this;
    }
    scale(t, e, n) {
      return Tn.makeScale(t, e, n), this.applyMatrix4(Tn), this;
    }
    lookAt(t) {
      return Wl.lookAt(t), Wl.updateMatrix(), this.applyMatrix4(Wl.matrix), this;
    }
    center() {
      return this.computeBoundingBox(), this.boundingBox.getCenter(ms).negate(), this.translate(ms.x, ms.y, ms.z), this;
    }
    setFromPoints(t) {
      let e = this.getAttribute("position");
      if (e === void 0) {
        let n = [];
        for (let s = 0, r = t.length; s < r; s++) {
          let a = t[s];
          n.push(a.x, a.y, a.z || 0);
        }
        this.setAttribute("position", new He(n, 3));
      } else {
        let n = Math.min(t.length, e.count);
        for (let s = 0; s < n; s++) {
          let r = t[s];
          e.setXYZ(s, r.x, r.y, r.z || 0);
        }
        t.length > e.count && Xt("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."), e.needsUpdate = true;
      }
      return this;
    }
    computeBoundingBox() {
      this.boundingBox === null && (this.boundingBox = new je());
      let t = this.attributes.position, e = this.morphAttributes.position;
      if (t && t.isGLBufferAttribute) {
        Yt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.", this), this.boundingBox.set(new U(-1 / 0, -1 / 0, -1 / 0), new U(1 / 0, 1 / 0, 1 / 0));
        return;
      }
      if (t !== void 0) {
        if (this.boundingBox.setFromBufferAttribute(t), e) for (let n = 0, s = e.length; n < s; n++) {
          let r = e[n];
          _n.setFromBufferAttribute(r), this.morphTargetsRelative ? (Ge.addVectors(this.boundingBox.min, _n.min), this.boundingBox.expandByPoint(Ge), Ge.addVectors(this.boundingBox.max, _n.max), this.boundingBox.expandByPoint(Ge)) : (this.boundingBox.expandByPoint(_n.min), this.boundingBox.expandByPoint(_n.max));
        }
      } else this.boundingBox.makeEmpty();
      (isNaN(this.boundingBox.min.x) || isNaN(this.boundingBox.min.y) || isNaN(this.boundingBox.min.z)) && Yt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.', this);
    }
    computeBoundingSphere() {
      this.boundingSphere === null && (this.boundingSphere = new Mi());
      let t = this.attributes.position, e = this.morphAttributes.position;
      if (t && t.isGLBufferAttribute) {
        Yt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.", this), this.boundingSphere.set(new U(), 1 / 0);
        return;
      }
      if (t) {
        let n = this.boundingSphere.center;
        if (_n.setFromBufferAttribute(t), e) for (let r = 0, a = e.length; r < a; r++) {
          let o = e[r];
          ur.setFromBufferAttribute(o), this.morphTargetsRelative ? (Ge.addVectors(_n.min, ur.min), _n.expandByPoint(Ge), Ge.addVectors(_n.max, ur.max), _n.expandByPoint(Ge)) : (_n.expandByPoint(ur.min), _n.expandByPoint(ur.max));
        }
        _n.getCenter(n);
        let s = 0;
        for (let r = 0, a = t.count; r < a; r++) Ge.fromBufferAttribute(t, r), s = Math.max(s, n.distanceToSquared(Ge));
        if (e) for (let r = 0, a = e.length; r < a; r++) {
          let o = e[r], l = this.morphTargetsRelative;
          for (let c = 0, u = o.count; c < u; c++) Ge.fromBufferAttribute(o, c), l && (ms.fromBufferAttribute(t, c), Ge.add(ms)), s = Math.max(s, n.distanceToSquared(Ge));
        }
        this.boundingSphere.radius = Math.sqrt(s), isNaN(this.boundingSphere.radius) && Yt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.', this);
      }
    }
    computeTangents() {
      let t = this.index, e = this.attributes;
      if (t === null || e.position === void 0 || e.normal === void 0 || e.uv === void 0) {
        Yt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");
        return;
      }
      let n = e.position, s = e.normal, r = e.uv, a = this.getAttribute("tangent");
      (a === void 0 || a.count !== n.count) && (a = new _e(new Float32Array(4 * n.count), 4), this.setAttribute("tangent", a));
      let o = [], l = [];
      for (let v = 0; v < n.count; v++) o[v] = new U(), l[v] = new U();
      let c = new U(), u = new U(), p = new U(), h = new $t(), m = new $t(), _ = new $t(), y = new U(), g = new U();
      function d(v, A, F) {
        c.fromBufferAttribute(n, v), u.fromBufferAttribute(n, A), p.fromBufferAttribute(n, F), h.fromBufferAttribute(r, v), m.fromBufferAttribute(r, A), _.fromBufferAttribute(r, F), u.sub(c), p.sub(c), m.sub(h), _.sub(h);
        let N = 1 / (m.x * _.y - _.x * m.y);
        isFinite(N) && (y.copy(u).multiplyScalar(_.y).addScaledVector(p, -m.y).multiplyScalar(N), g.copy(p).multiplyScalar(m.x).addScaledVector(u, -_.x).multiplyScalar(N), o[v].add(y), o[A].add(y), o[F].add(y), l[v].add(g), l[A].add(g), l[F].add(g));
      }
      let x = this.groups;
      x.length === 0 && (x = [{ start: 0, count: t.count }]);
      for (let v = 0, A = x.length; v < A; ++v) {
        let F = x[v], N = F.start, G = F.count;
        for (let V = N, P = N + G; V < P; V += 3) d(t.getX(V + 0), t.getX(V + 1), t.getX(V + 2));
      }
      let L = new U(), w = new U(), E = new U(), T = new U();
      function D(v) {
        E.fromBufferAttribute(s, v), T.copy(E);
        let A = o[v];
        L.copy(A), L.sub(E.multiplyScalar(E.dot(A))).normalize(), w.crossVectors(T, A);
        let N = w.dot(l[v]) < 0 ? -1 : 1;
        a.setXYZW(v, L.x, L.y, L.z, N);
      }
      for (let v = 0, A = x.length; v < A; ++v) {
        let F = x[v], N = F.start, G = F.count;
        for (let V = N, P = N + G; V < P; V += 3) D(t.getX(V + 0)), D(t.getX(V + 1)), D(t.getX(V + 2));
      }
      this._transformed = true;
    }
    computeVertexNormals() {
      let t = this.index, e = this.getAttribute("position");
      if (e !== void 0) {
        let n = this.getAttribute("normal");
        if (n === void 0 || n.count !== e.count) n = new _e(new Float32Array(e.count * 3), 3), this.setAttribute("normal", n);
        else for (let h = 0, m = n.count; h < m; h++) n.setXYZ(h, 0, 0, 0);
        let s = new U(), r = new U(), a = new U(), o = new U(), l = new U(), c = new U(), u = new U(), p = new U();
        if (t) for (let h = 0, m = t.count; h < m; h += 3) {
          let _ = t.getX(h + 0), y = t.getX(h + 1), g = t.getX(h + 2);
          s.fromBufferAttribute(e, _), r.fromBufferAttribute(e, y), a.fromBufferAttribute(e, g), u.subVectors(a, r), p.subVectors(s, r), u.cross(p), o.fromBufferAttribute(n, _), l.fromBufferAttribute(n, y), c.fromBufferAttribute(n, g), o.add(u), l.add(u), c.add(u), n.setXYZ(_, o.x, o.y, o.z), n.setXYZ(y, l.x, l.y, l.z), n.setXYZ(g, c.x, c.y, c.z);
        }
        else for (let h = 0, m = e.count; h < m; h += 3) s.fromBufferAttribute(e, h + 0), r.fromBufferAttribute(e, h + 1), a.fromBufferAttribute(e, h + 2), u.subVectors(a, r), p.subVectors(s, r), u.cross(p), n.setXYZ(h + 0, u.x, u.y, u.z), n.setXYZ(h + 1, u.x, u.y, u.z), n.setXYZ(h + 2, u.x, u.y, u.z);
        this.normalizeNormals(), n.needsUpdate = true;
      }
    }
    normalizeNormals() {
      let t = this.attributes.normal;
      for (let e = 0, n = t.count; e < n; e++) Ge.fromBufferAttribute(t, e), Ge.normalize(), t.setXYZ(e, Ge.x, Ge.y, Ge.z);
    }
    toNonIndexed() {
      function t(o, l) {
        let c = o.array, u = o.itemSize, p = o.normalized, h = new c.constructor(l.length * u), m = 0, _ = 0;
        for (let y = 0, g = l.length; y < g; y++) {
          o.isInterleavedBufferAttribute ? m = l[y] * o.data.stride + o.offset : m = l[y] * u;
          for (let d = 0; d < u; d++) h[_++] = c[m++];
        }
        return new _e(h, u, p);
      }
      if (this.index === null) return Xt("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."), this;
      let e = new i(), n = this.index.array, s = this.attributes;
      for (let o in s) {
        let l = s[o], c = t(l, n);
        e.setAttribute(o, c);
      }
      let r = this.morphAttributes;
      for (let o in r) {
        let l = [], c = r[o];
        for (let u = 0, p = c.length; u < p; u++) {
          let h = c[u], m = t(h, n);
          l.push(m);
        }
        e.morphAttributes[o] = l;
      }
      e.morphTargetsRelative = this.morphTargetsRelative;
      let a = this.groups;
      for (let o = 0, l = a.length; o < l; o++) {
        let c = a[o];
        e.addGroup(c.start, c.count, c.materialIndex);
      }
      return e;
    }
    toJSON() {
      let t = { metadata: { version: 4.7, type: "BufferGeometry", generator: "BufferGeometry.toJSON" } };
      if (t.uuid = this.uuid, t.type = this.parameters !== void 0 && this._transformed === true ? "BufferGeometry" : this.type, t.name = this.name, Object.keys(this.userData).length > 0 && (t.userData = this.userData), this.parameters !== void 0 && this._transformed !== true) {
        let l = this.parameters;
        for (let c in l) l[c] !== void 0 && (t[c] = l[c]);
        return t;
      }
      t.data = { attributes: {} };
      let e = this.index;
      e !== null && (t.data.index = { type: e.array.constructor.name, array: Array.prototype.slice.call(e.array) });
      let n = this.attributes;
      for (let l in n) {
        let c = n[l];
        t.data.attributes[l] = c.toJSON(t.data);
      }
      let s = {}, r = false;
      for (let l in this.morphAttributes) {
        let c = this.morphAttributes[l], u = [];
        for (let p = 0, h = c.length; p < h; p++) {
          let m = c[p];
          u.push(m.toJSON(t.data));
        }
        u.length > 0 && (s[l] = u, r = true);
      }
      r && (t.data.morphAttributes = s, t.data.morphTargetsRelative = this.morphTargetsRelative);
      let a = this.groups;
      a.length > 0 && (t.data.groups = JSON.parse(JSON.stringify(a)));
      let o = this.boundingSphere;
      return o !== null && (t.data.boundingSphere = o.toJSON()), t;
    }
    clone() {
      return new this.constructor().copy(this);
    }
    copy(t) {
      this.index = null, this.attributes = {}, this.morphAttributes = {}, this.groups = [], this.boundingBox = null, this.boundingSphere = null;
      let e = {};
      this.name = t.name;
      let n = t.index;
      n !== null && this.setIndex(n.clone());
      let s = t.attributes;
      for (let c in s) {
        let u = s[c];
        this.setAttribute(c, u.clone(e));
      }
      let r = t.morphAttributes;
      for (let c in r) {
        let u = [], p = r[c];
        for (let h = 0, m = p.length; h < m; h++) u.push(p[h].clone(e));
        this.morphAttributes[c] = u;
      }
      this.morphTargetsRelative = t.morphTargetsRelative;
      let a = t.groups;
      for (let c = 0, u = a.length; c < u; c++) {
        let p = a[c];
        this.addGroup(p.start, p.count, p.materialIndex);
      }
      let o = t.boundingBox;
      o !== null && (this.boundingBox = o.clone());
      let l = t.boundingSphere;
      return l !== null && (this.boundingSphere = l.clone()), this.drawRange.start = t.drawRange.start, this.drawRange.count = t.drawRange.count, this.userData = t.userData, this._transformed = t._transformed, this;
    }
    dispose() {
      this.dispatchEvent({ type: "dispose" });
    }
  };
  var Xl = new U(), qf = new U(), Yf = new Zt(), yn = class {
    constructor(t = new U(1, 0, 0), e = 0) {
      this.isPlane = true, this.normal = t, this.constant = e;
    }
    set(t, e) {
      return this.normal.copy(t), this.constant = e, this;
    }
    setComponents(t, e, n, s) {
      return this.normal.set(t, e, n), this.constant = s, this;
    }
    setFromNormalAndCoplanarPoint(t, e) {
      return this.normal.copy(t), this.constant = -e.dot(this.normal), this;
    }
    setFromCoplanarPoints(t, e, n) {
      let s = Xl.subVectors(n, e).cross(qf.subVectors(t, e)).normalize();
      return this.setFromNormalAndCoplanarPoint(s, t), this;
    }
    copy(t) {
      return this.normal.copy(t.normal), this.constant = t.constant, this;
    }
    normalize() {
      let t = 1 / this.normal.length();
      return this.normal.multiplyScalar(t), this.constant *= t, this;
    }
    negate() {
      return this.constant *= -1, this.normal.negate(), this;
    }
    distanceToPoint(t) {
      return this.normal.dot(t) + this.constant;
    }
    distanceToSphere(t) {
      return this.distanceToPoint(t.center) - t.radius;
    }
    projectPoint(t, e) {
      return e.copy(t).addScaledVector(this.normal, -this.distanceToPoint(t));
    }
    intersectLine(t, e, n = true) {
      let s = t.delta(Xl), r = this.normal.dot(s);
      if (r === 0) return this.distanceToPoint(t.start) === 0 ? e.copy(t.start) : null;
      let a = -(t.start.dot(this.normal) + this.constant) / r;
      return n === true && (a < 0 || a > 1) ? null : e.copy(t.start).addScaledVector(s, a);
    }
    intersectsLine(t) {
      let e = this.distanceToPoint(t.start), n = this.distanceToPoint(t.end);
      return e < 0 && n > 0 || n < 0 && e > 0;
    }
    intersectsBox(t) {
      return t.intersectsPlane(this);
    }
    intersectsSphere(t) {
      return t.intersectsPlane(this);
    }
    coplanarPoint(t) {
      return t.copy(this.normal).multiplyScalar(-this.constant);
    }
    applyMatrix4(t, e) {
      let n = e || Yf.getNormalMatrix(t), s = this.coplanarPoint(Xl).applyMatrix4(t), r = this.normal.applyMatrix3(n).normalize();
      return this.constant = -s.dot(r), this;
    }
    translate(t) {
      return this.constant -= t.dot(this.normal), this;
    }
    equals(t) {
      return t.normal.equals(this.normal) && t.constant === this.constant;
    }
    clone() {
      return new this.constructor().copy(this);
    }
    toJSON() {
      return { normal: this.normal.toArray(), constant: this.constant };
    }
    fromJSON(t) {
      return this.normal.fromArray(t.normal), this.constant = t.constant, this;
    }
  }, $f = 0, ni = class extends Dn {
    constructor() {
      super(), this.isMaterial = true, Object.defineProperty(this, "id", { value: $f++ }), this.uuid = Bs(), this.name = "", this.type = "Material", this.blending = Us, this.side = Ci, this.vertexColors = false, this.opacity = 1, this.transparent = false, this.alphaHash = false, this.blendSrc = lc, this.blendDst = cc, this.blendEquation = Ji, this.blendSrcAlpha = null, this.blendDstAlpha = null, this.blendEquationAlpha = null, this.blendColor = new ie(0, 0, 0), this.blendAlpha = 0, this.depthFunc = Ms, this.depthTest = true, this.depthWrite = true, this.stencilWriteMask = 255, this.stencilFunc = Cu, this.stencilRef = 0, this.stencilFuncMask = 255, this.stencilFail = Na, this.stencilZFail = Na, this.stencilZPass = Na, this.stencilWrite = false, this.clippingPlanes = null, this.clipIntersection = false, this.clipShadows = false, this.shadowSide = null, this.colorWrite = true, this.precision = null, this.polygonOffset = false, this.polygonOffsetFactor = 0, this.polygonOffsetUnits = 0, this.dithering = false, this.alphaToCoverage = false, this.premultipliedAlpha = false, this.forceSinglePass = false, this.allowOverride = true, this.visible = true, this.toneMapped = true, this.userData = {}, this.version = 0, this._alphaTest = 0;
    }
    get alphaTest() {
      return this._alphaTest;
    }
    set alphaTest(t) {
      this._alphaTest > 0 != t > 0 && this.version++, this._alphaTest = t;
    }
    onBeforeRender() {
    }
    onBeforeCompile() {
    }
    customProgramCacheKey() {
      return this.onBeforeCompile.toString();
    }
    setValues(t) {
      if (t !== void 0) for (let e in t) {
        let n = t[e];
        if (n === void 0) {
          Xt(`Material: parameter '${e}' has value of undefined.`);
          continue;
        }
        let s = this[e];
        if (s === void 0) {
          Xt(`Material: '${e}' is not a property of THREE.${this.type}.`);
          continue;
        }
        s && s.isColor ? s.set(n) : s && s.isVector2 && n && n.isVector2 || s && s.isEuler && n && n.isEuler || s && s.isVector3 && n && n.isVector3 ? s.copy(n) : this[e] = n;
      }
    }
    toJSON(t) {
      let e = t === void 0 || typeof t == "string";
      e && (t = { textures: {}, images: {} });
      let n = { metadata: { version: 4.7, type: "Material", generator: "Material.toJSON" } };
      n.uuid = this.uuid, n.type = this.type, n.blending = this.blending, n.side = this.side, n.shadowSide = this.shadowSide, n.vertexColors = this.vertexColors, n.opacity = this.opacity, n.transparent = this.transparent, n.blendSrc = this.blendSrc, n.blendDst = this.blendDst, n.blendEquation = this.blendEquation, n.blendSrcAlpha = this.blendSrcAlpha, n.blendDstAlpha = this.blendDstAlpha, n.blendEquationAlpha = this.blendEquationAlpha, n.blendColor = this.blendColor.getHex(), n.blendAlpha = this.blendAlpha, n.depthFunc = this.depthFunc, n.depthTest = this.depthTest, n.depthWrite = this.depthWrite, n.colorWrite = this.colorWrite, n.clipIntersection = this.clipIntersection, n.clipShadows = this.clipShadows, n.stencilWriteMask = this.stencilWriteMask, n.stencilFunc = this.stencilFunc, n.stencilRef = this.stencilRef, n.stencilFuncMask = this.stencilFuncMask, n.stencilFail = this.stencilFail, n.stencilZFail = this.stencilZFail, n.stencilZPass = this.stencilZPass, n.stencilWrite = this.stencilWrite, n.polygonOffset = this.polygonOffset, n.polygonOffsetFactor = this.polygonOffsetFactor, n.polygonOffsetUnits = this.polygonOffsetUnits, n.dithering = this.dithering, n.alphaTest = this.alphaTest, n.alphaHash = this.alphaHash, n.alphaToCoverage = this.alphaToCoverage, n.premultipliedAlpha = this.premultipliedAlpha, n.forceSinglePass = this.forceSinglePass, n.allowOverride = this.allowOverride, n.visible = this.visible, n.toneMapped = this.toneMapped, n.name = this.name, this.color && this.color.isColor && (n.color = this.color.getHex()), this.roughness !== void 0 && (n.roughness = this.roughness), this.metalness !== void 0 && (n.metalness = this.metalness), this.sheen !== void 0 && (n.sheen = this.sheen), this.sheenColor && this.sheenColor.isColor && (n.sheenColor = this.sheenColor.getHex()), this.sheenRoughness !== void 0 && (n.sheenRoughness = this.sheenRoughness), this.emissive && this.emissive.isColor && (n.emissive = this.emissive.getHex()), this.emissiveIntensity !== void 0 && (n.emissiveIntensity = this.emissiveIntensity), this.specular && this.specular.isColor && (n.specular = this.specular.getHex()), this.specularIntensity !== void 0 && (n.specularIntensity = this.specularIntensity), this.specularColor && this.specularColor.isColor && (n.specularColor = this.specularColor.getHex()), this.shininess !== void 0 && (n.shininess = this.shininess), this.clearcoat !== void 0 && (n.clearcoat = this.clearcoat), this.clearcoatRoughness !== void 0 && (n.clearcoatRoughness = this.clearcoatRoughness), this.clearcoatMap && this.clearcoatMap.isTexture && (n.clearcoatMap = this.clearcoatMap.toJSON(t).uuid), this.clearcoatRoughnessMap && this.clearcoatRoughnessMap.isTexture && (n.clearcoatRoughnessMap = this.clearcoatRoughnessMap.toJSON(t).uuid), this.clearcoatNormalMap && this.clearcoatNormalMap.isTexture && (n.clearcoatNormalMap = this.clearcoatNormalMap.toJSON(t).uuid, n.clearcoatNormalScale = this.clearcoatNormalScale.toArray()), this.sheenColorMap && this.sheenColorMap.isTexture && (n.sheenColorMap = this.sheenColorMap.toJSON(t).uuid), this.sheenRoughnessMap && this.sheenRoughnessMap.isTexture && (n.sheenRoughnessMap = this.sheenRoughnessMap.toJSON(t).uuid), this.dispersion !== void 0 && (n.dispersion = this.dispersion), this.retroreflectivity !== void 0 && (n.retroreflectivity = this.retroreflectivity), this.iridescence !== void 0 && (n.iridescence = this.iridescence), this.iridescenceIOR !== void 0 && (n.iridescenceIOR = this.iridescenceIOR), this.iridescenceThicknessRange !== void 0 && (n.iridescenceThicknessRange = this.iridescenceThicknessRange), this.iridescenceMap && this.iridescenceMap.isTexture && (n.iridescenceMap = this.iridescenceMap.toJSON(t).uuid), this.iridescenceThicknessMap && this.iridescenceThicknessMap.isTexture && (n.iridescenceThicknessMap = this.iridescenceThicknessMap.toJSON(t).uuid), this.anisotropy !== void 0 && (n.anisotropy = this.anisotropy), this.anisotropyRotation !== void 0 && (n.anisotropyRotation = this.anisotropyRotation), this.anisotropyMap && this.anisotropyMap.isTexture && (n.anisotropyMap = this.anisotropyMap.toJSON(t).uuid), this.map && this.map.isTexture && (n.map = this.map.toJSON(t).uuid), this.matcap && this.matcap.isTexture && (n.matcap = this.matcap.toJSON(t).uuid), this.alphaMap && this.alphaMap.isTexture && (n.alphaMap = this.alphaMap.toJSON(t).uuid), this.lightMap && this.lightMap.isTexture && (n.lightMap = this.lightMap.toJSON(t).uuid, n.lightMapIntensity = this.lightMapIntensity), this.aoMap && this.aoMap.isTexture && (n.aoMap = this.aoMap.toJSON(t).uuid, n.aoMapIntensity = this.aoMapIntensity), this.bumpMap && this.bumpMap.isTexture && (n.bumpMap = this.bumpMap.toJSON(t).uuid, n.bumpScale = this.bumpScale), this.normalMap && this.normalMap.isTexture && (n.normalMap = this.normalMap.toJSON(t).uuid, n.normalMapType = this.normalMapType, n.normalScale = this.normalScale.toArray()), this.displacementMap && this.displacementMap.isTexture && (n.displacementMap = this.displacementMap.toJSON(t).uuid, n.displacementScale = this.displacementScale, n.displacementBias = this.displacementBias), this.roughnessMap && this.roughnessMap.isTexture && (n.roughnessMap = this.roughnessMap.toJSON(t).uuid), this.metalnessMap && this.metalnessMap.isTexture && (n.metalnessMap = this.metalnessMap.toJSON(t).uuid), this.emissiveMap && this.emissiveMap.isTexture && (n.emissiveMap = this.emissiveMap.toJSON(t).uuid), this.specularMap && this.specularMap.isTexture && (n.specularMap = this.specularMap.toJSON(t).uuid), this.specularIntensityMap && this.specularIntensityMap.isTexture && (n.specularIntensityMap = this.specularIntensityMap.toJSON(t).uuid), this.specularColorMap && this.specularColorMap.isTexture && (n.specularColorMap = this.specularColorMap.toJSON(t).uuid), this.envMap && this.envMap.isTexture && (n.envMap = this.envMap.toJSON(t).uuid, this.combine !== void 0 && (n.combine = this.combine)), this.envMapRotation !== void 0 && (n.envMapRotation = this.envMapRotation.toArray()), this.envMapIntensity !== void 0 && (n.envMapIntensity = this.envMapIntensity), this.reflectivity !== void 0 && (n.reflectivity = this.reflectivity), this.refractionRatio !== void 0 && (n.refractionRatio = this.refractionRatio), this.gradientMap && this.gradientMap.isTexture && (n.gradientMap = this.gradientMap.toJSON(t).uuid), this.transmission !== void 0 && (n.transmission = this.transmission), this.transmissionMap && this.transmissionMap.isTexture && (n.transmissionMap = this.transmissionMap.toJSON(t).uuid), this.thickness !== void 0 && (n.thickness = this.thickness), this.thicknessMap && this.thicknessMap.isTexture && (n.thicknessMap = this.thicknessMap.toJSON(t).uuid), this.attenuationDistance !== void 0 && (n.attenuationDistance = this.attenuationDistance), this.attenuationColor !== void 0 && (n.attenuationColor = this.attenuationColor.getHex()), this.size !== void 0 && (n.size = this.size), this.sizeAttenuation !== void 0 && (n.sizeAttenuation = this.sizeAttenuation), Array.isArray(this.clippingPlanes) && this.clippingPlanes.length > 0 && (n.clippingPlanes = this.clippingPlanes.map((r) => r.toJSON())), this.rotation !== void 0 && (n.rotation = this.rotation), this.depthPacking !== void 0 && (n.depthPacking = this.depthPacking), this.linewidth !== void 0 && (n.linewidth = this.linewidth), this.linecap !== void 0 && (n.linecap = this.linecap), this.linejoin !== void 0 && (n.linejoin = this.linejoin), this.dashSize !== void 0 && (n.dashSize = this.dashSize), this.gapSize !== void 0 && (n.gapSize = this.gapSize), this.scale !== void 0 && (n.scale = this.scale), this.wireframe !== void 0 && (n.wireframe = this.wireframe), this.wireframeLinewidth !== void 0 && (n.wireframeLinewidth = this.wireframeLinewidth), this.wireframeLinecap !== void 0 && (n.wireframeLinecap = this.wireframeLinecap), this.wireframeLinejoin !== void 0 && (n.wireframeLinejoin = this.wireframeLinejoin), this.flatShading !== void 0 && (n.flatShading = this.flatShading), this.fog !== void 0 && (n.fog = this.fog), Object.keys(this.userData).length > 0 && (n.userData = this.userData);
      function s(r) {
        let a = [];
        for (let o in r) {
          let l = r[o];
          delete l.metadata, a.push(l);
        }
        return a;
      }
      if (e) {
        let r = s(t.textures), a = s(t.images);
        r.length > 0 && (n.textures = r), a.length > 0 && (n.images = a);
      }
      return n;
    }
    fromJSON(t, e) {
      if (t.uuid !== void 0 && (this.uuid = t.uuid), t.name !== void 0 && (this.name = t.name), t.color !== void 0 && this.color !== void 0 && this.color.setHex(t.color), t.roughness !== void 0 && (this.roughness = t.roughness), t.metalness !== void 0 && (this.metalness = t.metalness), t.sheen !== void 0 && (this.sheen = t.sheen), t.sheenColor !== void 0 && (this.sheenColor = new ie().setHex(t.sheenColor)), t.sheenRoughness !== void 0 && (this.sheenRoughness = t.sheenRoughness), t.emissive !== void 0 && this.emissive !== void 0 && this.emissive.setHex(t.emissive), t.specular !== void 0 && this.specular !== void 0 && this.specular.setHex(t.specular), t.specularIntensity !== void 0 && (this.specularIntensity = t.specularIntensity), t.specularColor !== void 0 && this.specularColor !== void 0 && this.specularColor.setHex(t.specularColor), t.shininess !== void 0 && (this.shininess = t.shininess), t.clearcoat !== void 0 && (this.clearcoat = t.clearcoat), t.clearcoatRoughness !== void 0 && (this.clearcoatRoughness = t.clearcoatRoughness), t.dispersion !== void 0 && (this.dispersion = t.dispersion), t.retroreflectivity !== void 0 && (this.retroreflectivity = t.retroreflectivity), t.iridescence !== void 0 && (this.iridescence = t.iridescence), t.iridescenceIOR !== void 0 && (this.iridescenceIOR = t.iridescenceIOR), t.iridescenceThicknessRange !== void 0 && (this.iridescenceThicknessRange = t.iridescenceThicknessRange), t.transmission !== void 0 && (this.transmission = t.transmission), t.thickness !== void 0 && (this.thickness = t.thickness), t.attenuationDistance !== void 0 && (this.attenuationDistance = t.attenuationDistance), t.attenuationColor !== void 0 && this.attenuationColor !== void 0 && this.attenuationColor.setHex(t.attenuationColor), t.anisotropy !== void 0 && (this.anisotropy = t.anisotropy), t.anisotropyRotation !== void 0 && (this.anisotropyRotation = t.anisotropyRotation), t.fog !== void 0 && (this.fog = t.fog), t.flatShading !== void 0 && (this.flatShading = t.flatShading), t.blending !== void 0 && (this.blending = t.blending), t.combine !== void 0 && (this.combine = t.combine), t.side !== void 0 && (this.side = t.side), t.shadowSide !== void 0 && (this.shadowSide = t.shadowSide), t.opacity !== void 0 && (this.opacity = t.opacity), t.transparent !== void 0 && (this.transparent = t.transparent), t.alphaTest !== void 0 && (this.alphaTest = t.alphaTest), t.alphaHash !== void 0 && (this.alphaHash = t.alphaHash), t.depthFunc !== void 0 && (this.depthFunc = t.depthFunc), t.depthTest !== void 0 && (this.depthTest = t.depthTest), t.depthWrite !== void 0 && (this.depthWrite = t.depthWrite), t.colorWrite !== void 0 && (this.colorWrite = t.colorWrite), t.clippingPlanes !== void 0 && (this.clippingPlanes = t.clippingPlanes.map((n) => new yn().fromJSON(n))), t.clipIntersection !== void 0 && (this.clipIntersection = t.clipIntersection), t.clipShadows !== void 0 && (this.clipShadows = t.clipShadows), t.depthPacking !== void 0 && (this.depthPacking = t.depthPacking), t.blendSrc !== void 0 && (this.blendSrc = t.blendSrc), t.blendDst !== void 0 && (this.blendDst = t.blendDst), t.blendEquation !== void 0 && (this.blendEquation = t.blendEquation), t.blendSrcAlpha !== void 0 && (this.blendSrcAlpha = t.blendSrcAlpha), t.blendDstAlpha !== void 0 && (this.blendDstAlpha = t.blendDstAlpha), t.blendEquationAlpha !== void 0 && (this.blendEquationAlpha = t.blendEquationAlpha), t.blendColor !== void 0 && this.blendColor !== void 0 && this.blendColor.setHex(t.blendColor), t.blendAlpha !== void 0 && (this.blendAlpha = t.blendAlpha), t.stencilWriteMask !== void 0 && (this.stencilWriteMask = t.stencilWriteMask), t.stencilFunc !== void 0 && (this.stencilFunc = t.stencilFunc), t.stencilRef !== void 0 && (this.stencilRef = t.stencilRef), t.stencilFuncMask !== void 0 && (this.stencilFuncMask = t.stencilFuncMask), t.stencilFail !== void 0 && (this.stencilFail = t.stencilFail), t.stencilZFail !== void 0 && (this.stencilZFail = t.stencilZFail), t.stencilZPass !== void 0 && (this.stencilZPass = t.stencilZPass), t.stencilWrite !== void 0 && (this.stencilWrite = t.stencilWrite), t.wireframe !== void 0 && (this.wireframe = t.wireframe), t.wireframeLinewidth !== void 0 && (this.wireframeLinewidth = t.wireframeLinewidth), t.wireframeLinecap !== void 0 && (this.wireframeLinecap = t.wireframeLinecap), t.wireframeLinejoin !== void 0 && (this.wireframeLinejoin = t.wireframeLinejoin), t.rotation !== void 0 && (this.rotation = t.rotation), t.linewidth !== void 0 && (this.linewidth = t.linewidth), t.linecap !== void 0 && (this.linecap = t.linecap), t.linejoin !== void 0 && (this.linejoin = t.linejoin), t.dashSize !== void 0 && (this.dashSize = t.dashSize), t.gapSize !== void 0 && (this.gapSize = t.gapSize), t.scale !== void 0 && (this.scale = t.scale), t.polygonOffset !== void 0 && (this.polygonOffset = t.polygonOffset), t.polygonOffsetFactor !== void 0 && (this.polygonOffsetFactor = t.polygonOffsetFactor), t.polygonOffsetUnits !== void 0 && (this.polygonOffsetUnits = t.polygonOffsetUnits), t.dithering !== void 0 && (this.dithering = t.dithering), t.alphaToCoverage !== void 0 && (this.alphaToCoverage = t.alphaToCoverage), t.premultipliedAlpha !== void 0 && (this.premultipliedAlpha = t.premultipliedAlpha), t.forceSinglePass !== void 0 && (this.forceSinglePass = t.forceSinglePass), t.allowOverride !== void 0 && (this.allowOverride = t.allowOverride), t.visible !== void 0 && (this.visible = t.visible), t.toneMapped !== void 0 && (this.toneMapped = t.toneMapped), t.userData !== void 0 && (this.userData = t.userData), t.vertexColors !== void 0 && (typeof t.vertexColors == "number" ? this.vertexColors = t.vertexColors > 0 : this.vertexColors = t.vertexColors), t.size !== void 0 && (this.size = t.size), t.sizeAttenuation !== void 0 && (this.sizeAttenuation = t.sizeAttenuation), t.map !== void 0 && (this.map = e[t.map] || null), t.matcap !== void 0 && (this.matcap = e[t.matcap] || null), t.alphaMap !== void 0 && (this.alphaMap = e[t.alphaMap] || null), t.bumpMap !== void 0 && (this.bumpMap = e[t.bumpMap] || null), t.bumpScale !== void 0 && (this.bumpScale = t.bumpScale), t.normalMap !== void 0 && (this.normalMap = e[t.normalMap] || null), t.normalMapType !== void 0 && (this.normalMapType = t.normalMapType), t.normalScale !== void 0) {
        let n = t.normalScale;
        Array.isArray(n) === false && (n = [n, n]), this.normalScale = new $t().fromArray(n);
      }
      return t.displacementMap !== void 0 && (this.displacementMap = e[t.displacementMap] || null), t.displacementScale !== void 0 && (this.displacementScale = t.displacementScale), t.displacementBias !== void 0 && (this.displacementBias = t.displacementBias), t.roughnessMap !== void 0 && (this.roughnessMap = e[t.roughnessMap] || null), t.metalnessMap !== void 0 && (this.metalnessMap = e[t.metalnessMap] || null), t.emissiveMap !== void 0 && (this.emissiveMap = e[t.emissiveMap] || null), t.emissiveIntensity !== void 0 && (this.emissiveIntensity = t.emissiveIntensity), t.specularMap !== void 0 && (this.specularMap = e[t.specularMap] || null), t.specularIntensityMap !== void 0 && (this.specularIntensityMap = e[t.specularIntensityMap] || null), t.specularColorMap !== void 0 && (this.specularColorMap = e[t.specularColorMap] || null), t.envMap !== void 0 && (this.envMap = e[t.envMap] || null), t.envMapRotation !== void 0 && this.envMapRotation.fromArray(t.envMapRotation), t.envMapIntensity !== void 0 && (this.envMapIntensity = t.envMapIntensity), t.reflectivity !== void 0 && (this.reflectivity = t.reflectivity), t.refractionRatio !== void 0 && (this.refractionRatio = t.refractionRatio), t.lightMap !== void 0 && (this.lightMap = e[t.lightMap] || null), t.lightMapIntensity !== void 0 && (this.lightMapIntensity = t.lightMapIntensity), t.aoMap !== void 0 && (this.aoMap = e[t.aoMap] || null), t.aoMapIntensity !== void 0 && (this.aoMapIntensity = t.aoMapIntensity), t.gradientMap !== void 0 && (this.gradientMap = e[t.gradientMap] || null), t.clearcoatMap !== void 0 && (this.clearcoatMap = e[t.clearcoatMap] || null), t.clearcoatRoughnessMap !== void 0 && (this.clearcoatRoughnessMap = e[t.clearcoatRoughnessMap] || null), t.clearcoatNormalMap !== void 0 && (this.clearcoatNormalMap = e[t.clearcoatNormalMap] || null), t.clearcoatNormalScale !== void 0 && (this.clearcoatNormalScale = new $t().fromArray(t.clearcoatNormalScale)), t.iridescenceMap !== void 0 && (this.iridescenceMap = e[t.iridescenceMap] || null), t.iridescenceThicknessMap !== void 0 && (this.iridescenceThicknessMap = e[t.iridescenceThicknessMap] || null), t.transmissionMap !== void 0 && (this.transmissionMap = e[t.transmissionMap] || null), t.thicknessMap !== void 0 && (this.thicknessMap = e[t.thicknessMap] || null), t.anisotropyMap !== void 0 && (this.anisotropyMap = e[t.anisotropyMap] || null), t.sheenColorMap !== void 0 && (this.sheenColorMap = e[t.sheenColorMap] || null), t.sheenRoughnessMap !== void 0 && (this.sheenRoughnessMap = e[t.sheenRoughnessMap] || null), this;
    }
    clone() {
      return new this.constructor().copy(this);
    }
    copy(t) {
      this.name = t.name, this.blending = t.blending, this.side = t.side, this.vertexColors = t.vertexColors, this.opacity = t.opacity, this.transparent = t.transparent, this.blendSrc = t.blendSrc, this.blendDst = t.blendDst, this.blendEquation = t.blendEquation, this.blendSrcAlpha = t.blendSrcAlpha, this.blendDstAlpha = t.blendDstAlpha, this.blendEquationAlpha = t.blendEquationAlpha, this.blendColor.copy(t.blendColor), this.blendAlpha = t.blendAlpha, this.depthFunc = t.depthFunc, this.depthTest = t.depthTest, this.depthWrite = t.depthWrite, this.stencilWriteMask = t.stencilWriteMask, this.stencilFunc = t.stencilFunc, this.stencilRef = t.stencilRef, this.stencilFuncMask = t.stencilFuncMask, this.stencilFail = t.stencilFail, this.stencilZFail = t.stencilZFail, this.stencilZPass = t.stencilZPass, this.stencilWrite = t.stencilWrite;
      let e = t.clippingPlanes, n = null;
      if (e !== null) {
        let s = e.length;
        n = new Array(s);
        for (let r = 0; r !== s; ++r) n[r] = e[r].clone();
      }
      return this.clippingPlanes = n, this.clipIntersection = t.clipIntersection, this.clipShadows = t.clipShadows, this.shadowSide = t.shadowSide, this.colorWrite = t.colorWrite, this.precision = t.precision, this.polygonOffset = t.polygonOffset, this.polygonOffsetFactor = t.polygonOffsetFactor, this.polygonOffsetUnits = t.polygonOffsetUnits, this.dithering = t.dithering, this.alphaTest = t.alphaTest, this.alphaHash = t.alphaHash, this.alphaToCoverage = t.alphaToCoverage, this.premultipliedAlpha = t.premultipliedAlpha, this.forceSinglePass = t.forceSinglePass, this.allowOverride = t.allowOverride, this.visible = t.visible, this.toneMapped = t.toneMapped, this.userData = JSON.parse(JSON.stringify(t.userData)), this;
    }
    dispose() {
      this.dispatchEvent({ type: "dispose" });
    }
    set needsUpdate(t) {
      t === true && this.version++;
    }
  };
  var ti = new U(), ql = new U(), _a = new U(), xa = new U(), ii = class {
    constructor(t = new U(), e = new U(0, 0, -1)) {
      this.origin = t, this.direction = e;
    }
    set(t, e) {
      return this.origin.copy(t), this.direction.copy(e), this;
    }
    copy(t) {
      return this.origin.copy(t.origin), this.direction.copy(t.direction), this;
    }
    at(t, e) {
      return e.copy(this.origin).addScaledVector(this.direction, t);
    }
    lookAt(t) {
      return this.direction.copy(t).sub(this.origin).normalize(), this;
    }
    recast(t) {
      return this.origin.copy(this.at(t, ti)), this;
    }
    closestPointToPoint(t, e) {
      e.subVectors(t, this.origin);
      let n = e.dot(this.direction);
      return n < 0 ? e.copy(this.origin) : e.copy(this.origin).addScaledVector(this.direction, n);
    }
    distanceToPoint(t) {
      return Math.sqrt(this.distanceSqToPoint(t));
    }
    distanceSqToPoint(t) {
      let e = ti.subVectors(t, this.origin).dot(this.direction);
      return e < 0 ? this.origin.distanceToSquared(t) : (ti.copy(this.origin).addScaledVector(this.direction, e), ti.distanceToSquared(t));
    }
    distanceSqToSegment(t, e, n, s) {
      ql.copy(t).add(e).multiplyScalar(0.5), _a.copy(e).sub(t).normalize(), xa.copy(this.origin).sub(ql);
      let r = t.distanceTo(e) * 0.5, a = -this.direction.dot(_a), o = xa.dot(this.direction), l = -xa.dot(_a), c = xa.lengthSq(), u = Math.abs(1 - a * a), p, h, m, _;
      if (u > 0) if (p = a * l - o, h = a * o - l, _ = r * u, p >= 0) if (h >= -_) if (h <= _) {
        let y = 1 / u;
        p *= y, h *= y, m = p * (p + a * h + 2 * o) + h * (a * p + h + 2 * l) + c;
      } else h = r, p = Math.max(0, -(a * h + o)), m = -p * p + h * (h + 2 * l) + c;
      else h = -r, p = Math.max(0, -(a * h + o)), m = -p * p + h * (h + 2 * l) + c;
      else h <= -_ ? (p = Math.max(0, -(-a * r + o)), h = p > 0 ? -r : Math.min(Math.max(-r, -l), r), m = -p * p + h * (h + 2 * l) + c) : h <= _ ? (p = 0, h = Math.min(Math.max(-r, -l), r), m = h * (h + 2 * l) + c) : (p = Math.max(0, -(a * r + o)), h = p > 0 ? r : Math.min(Math.max(-r, -l), r), m = -p * p + h * (h + 2 * l) + c);
      else h = a > 0 ? -r : r, p = Math.max(0, -(a * h + o)), m = -p * p + h * (h + 2 * l) + c;
      return n && n.copy(this.origin).addScaledVector(this.direction, p), s && s.copy(ql).addScaledVector(_a, h), m;
    }
    intersectSphere(t, e) {
      if (t.radius < 0) return null;
      ti.subVectors(t.center, this.origin);
      let n = ti.dot(this.direction), s = ti.dot(ti) - n * n, r = t.radius * t.radius;
      if (s > r) return null;
      let a = Math.sqrt(r - s), o = n - a, l = n + a;
      return l < 0 ? null : o < 0 ? this.at(l, e) : this.at(o, e);
    }
    intersectsSphere(t) {
      return t.radius < 0 ? false : this.distanceSqToPoint(t.center) <= t.radius * t.radius;
    }
    distanceToPlane(t) {
      let e = t.normal.dot(this.direction);
      if (e === 0) return t.distanceToPoint(this.origin) === 0 ? 0 : null;
      let n = -(this.origin.dot(t.normal) + t.constant) / e;
      return n >= 0 ? n : null;
    }
    intersectPlane(t, e) {
      let n = this.distanceToPlane(t);
      return n === null ? null : this.at(n, e);
    }
    intersectsPlane(t) {
      let e = t.distanceToPoint(this.origin);
      return e === 0 || t.normal.dot(this.direction) * e < 0;
    }
    intersectBox(t, e) {
      let n, s, r, a, o, l, c = 1 / this.direction.x, u = 1 / this.direction.y, p = 1 / this.direction.z, h = this.origin;
      return c >= 0 ? (n = (t.min.x - h.x) * c, s = (t.max.x - h.x) * c) : (n = (t.max.x - h.x) * c, s = (t.min.x - h.x) * c), u >= 0 ? (r = (t.min.y - h.y) * u, a = (t.max.y - h.y) * u) : (r = (t.max.y - h.y) * u, a = (t.min.y - h.y) * u), n > a || r > s || ((r > n || isNaN(n)) && (n = r), (a < s || isNaN(s)) && (s = a), p >= 0 ? (o = (t.min.z - h.z) * p, l = (t.max.z - h.z) * p) : (o = (t.max.z - h.z) * p, l = (t.min.z - h.z) * p), n > l || o > s) || ((o > n || n !== n) && (n = o), (l < s || s !== s) && (s = l), s < 0) ? null : this.at(n >= 0 ? n : s, e);
    }
    intersectsBox(t) {
      return this.intersectBox(t, ti) !== null;
    }
    intersectTriangle(t, e, n, s, r) {
      let a = this.origin, o = this.direction, l = o.x, c = o.y, u = o.z, p = t.x - a.x, h = t.y - a.y, m = t.z - a.z, _ = e.x - a.x, y = e.y - a.y, g = e.z - a.z, d = n.x - a.x, x = n.y - a.y, L = n.z - a.z, w = Math.abs(l), E = Math.abs(c), T = Math.abs(u), D, v, A, F, N, G, V, P, H, Q, j, ct;
      if (w >= E && w >= T ? (A = l, G = p, H = _, ct = d, l >= 0 ? (D = c, v = u, F = h, N = m, V = y, P = g, Q = x, j = L) : (D = u, v = c, F = m, N = h, V = g, P = y, Q = L, j = x)) : E >= T ? (A = c, G = h, H = y, ct = x, c >= 0 ? (D = u, v = l, F = m, N = p, V = g, P = _, Q = L, j = d) : (D = l, v = u, F = p, N = m, V = _, P = g, Q = d, j = L)) : (A = u, G = m, H = g, ct = L, u >= 0 ? (D = l, v = c, F = p, N = h, V = _, P = y, Q = d, j = x) : (D = c, v = l, F = h, N = p, V = y, P = _, Q = x, j = d)), A === 0) return null;
      let Z = D / A, rt = v / A, ut = 1 / A, Bt = F - Z * G, Tt = N - rt * G, jt = V - Z * H, qt = P - rt * H, Kt = Q - Z * ct, tt = j - rt * ct, at = Kt * qt - tt * jt, Rt = Bt * tt - Tt * Kt, Wt = jt * Tt - qt * Bt;
      if (s) {
        if (at < 0 || Rt < 0 || Wt < 0) return null;
      } else if ((at < 0 || Rt < 0 || Wt < 0) && (at > 0 || Rt > 0 || Wt > 0)) return null;
      let Pt = at + Rt + Wt;
      if (Pt === 0) return null;
      let Jt = ut * (at * G + Rt * H + Wt * ct);
      return (Pt > 0 ? Jt < 0 : Jt > 0) ? null : this.at(Jt / Pt, r);
    }
    applyMatrix4(t) {
      return this.origin.applyMatrix4(t), this.direction.transformDirection(t), this;
    }
    equals(t) {
      return t.origin.equals(this.origin) && t.direction.equals(this.direction);
    }
    clone() {
      return new this.constructor().copy(this);
    }
  }, Sr = class extends ni {
    constructor(t) {
      super(), this.isMeshBasicMaterial = true, this.type = "MeshBasicMaterial", this.color = new ie(16777215), this.map = null, this.lightMap = null, this.lightMapIntensity = 1, this.aoMap = null, this.aoMapIntensity = 1, this.specularMap = null, this.alphaMap = null, this.envMap = null, this.envMapRotation = new vi(), this.combine = hc, this.reflectivity = 1, this.refractionRatio = 0.98, this.wireframe = false, this.wireframeLinewidth = 1, this.wireframeLinecap = "round", this.wireframeLinejoin = "round", this.fog = true, this.setValues(t);
    }
    copy(t) {
      return super.copy(t), this.color.copy(t.color), this.map = t.map, this.lightMap = t.lightMap, this.lightMapIntensity = t.lightMapIntensity, this.aoMap = t.aoMap, this.aoMapIntensity = t.aoMapIntensity, this.specularMap = t.specularMap, this.alphaMap = t.alphaMap, this.envMap = t.envMap, this.envMapRotation.copy(t.envMapRotation), this.combine = t.combine, this.reflectivity = t.reflectivity, this.refractionRatio = t.refractionRatio, this.wireframe = t.wireframe, this.wireframeLinewidth = t.wireframeLinewidth, this.wireframeLinecap = t.wireframeLinecap, this.wireframeLinejoin = t.wireframeLinejoin, this.fog = t.fog, this;
    }
  }, Vh = new Ht(), Hi = new ii(), ya = new Mi(), Gh = new U(), va = new U(), Ma = new U(), Sa = new U(), Yl = new U(), ba = new U(), Hh = new U(), wa = new U(), Ne = class extends un {
    constructor(t = new De(), e = new Sr()) {
      super(), this.isMesh = true, this.type = "Mesh", this.geometry = t, this.material = e, this.morphTargetDictionary = void 0, this.morphTargetInfluences = void 0, this.count = 1, this.updateMorphTargets();
    }
    copy(t, e) {
      return super.copy(t, e), t.morphTargetInfluences !== void 0 && (this.morphTargetInfluences = t.morphTargetInfluences.slice()), t.morphTargetDictionary !== void 0 && (this.morphTargetDictionary = Object.assign({}, t.morphTargetDictionary)), this.material = Array.isArray(t.material) ? t.material.slice() : t.material, this.geometry = t.geometry, this;
    }
    updateMorphTargets() {
      let e = this.geometry.morphAttributes, n = Object.keys(e);
      if (n.length > 0) {
        let s = e[n[0]];
        if (s !== void 0) {
          this.morphTargetInfluences = [], this.morphTargetDictionary = {};
          for (let r = 0, a = s.length; r < a; r++) {
            let o = s[r].name || String(r);
            this.morphTargetInfluences.push(0), this.morphTargetDictionary[o] = r;
          }
        }
      }
    }
    getVertexPosition(t, e) {
      let n = this.geometry, s = n.attributes.position, r = n.morphAttributes.position, a = n.morphTargetsRelative;
      e.fromBufferAttribute(s, t);
      let o = this.morphTargetInfluences;
      if (r && o) {
        ba.set(0, 0, 0);
        for (let l = 0, c = r.length; l < c; l++) {
          let u = o[l], p = r[l];
          u !== 0 && (Yl.fromBufferAttribute(p, t), a ? ba.addScaledVector(Yl, u) : ba.addScaledVector(Yl.sub(e), u));
        }
        e.add(ba);
      }
      return e;
    }
    intersectsFrustum(t) {
      return t.intersectsObject(this);
    }
    raycast(t, e) {
      let n = this.geometry, s = this.material, r = this.matrixWorld;
      s !== void 0 && (n.boundingSphere === null && n.computeBoundingSphere(), ya.copy(n.boundingSphere), ya.applyMatrix4(r), Hi.copy(t.ray).recast(t.near), !(ya.containsPoint(Hi.origin) === false && (Hi.intersectSphere(ya, Gh) === null || Hi.origin.distanceToSquared(Gh) > (t.far - t.near) ** 2)) && (Vh.copy(r).invert(), Hi.copy(t.ray).applyMatrix4(Vh), !(n.boundingBox !== null && Hi.intersectsBox(n.boundingBox) === false) && this._computeIntersections(t, e, Hi)));
    }
    _computeIntersections(t, e, n) {
      let s, r = this.geometry, a = this.material, o = r.index, l = r.attributes.position, c = r.attributes.uv, u = r.attributes.uv1, p = r.attributes.normal, h = r.groups, m = r.drawRange;
      if (o !== null) if (Array.isArray(a)) for (let _ = 0, y = h.length; _ < y; _++) {
        let g = h[_], d = a[g.materialIndex], x = Math.max(g.start, m.start), L = Math.min(o.count, Math.min(g.start + g.count, m.start + m.count));
        for (let w = x, E = L; w < E; w += 3) {
          let T = o.getX(w), D = o.getX(w + 1), v = o.getX(w + 2);
          s = Ta(this, d, t, n, c, u, p, T, D, v), s && (s.faceIndex = Math.floor(w / 3), s.face.materialIndex = g.materialIndex, e.push(s));
        }
      }
      else {
        let _ = Math.max(0, m.start), y = Math.min(o.count, m.start + m.count);
        for (let g = _, d = y; g < d; g += 3) {
          let x = o.getX(g), L = o.getX(g + 1), w = o.getX(g + 2);
          s = Ta(this, a, t, n, c, u, p, x, L, w), s && (s.faceIndex = Math.floor(g / 3), e.push(s));
        }
      }
      else if (l !== void 0) if (Array.isArray(a)) for (let _ = 0, y = h.length; _ < y; _++) {
        let g = h[_], d = a[g.materialIndex], x = Math.max(g.start, m.start), L = Math.min(l.count, Math.min(g.start + g.count, m.start + m.count));
        for (let w = x, E = L; w < E; w += 3) {
          let T = w, D = w + 1, v = w + 2;
          s = Ta(this, d, t, n, c, u, p, T, D, v), s && (s.faceIndex = Math.floor(w / 3), s.face.materialIndex = g.materialIndex, e.push(s));
        }
      }
      else {
        let _ = Math.max(0, m.start), y = Math.min(l.count, m.start + m.count);
        for (let g = _, d = y; g < d; g += 3) {
          let x = g, L = g + 1, w = g + 2;
          s = Ta(this, a, t, n, c, u, p, x, L, w), s && (s.faceIndex = Math.floor(g / 3), e.push(s));
        }
      }
    }
  };
  function Zf(i, t, e, n, s, r, a, o) {
    let l;
    if (t.side === an ? l = n.intersectTriangle(a, r, s, true, o) : l = n.intersectTriangle(s, r, a, t.side === Ci, o), l === null) return null;
    wa.copy(o), wa.applyMatrix4(i.matrixWorld);
    let c = e.ray.origin.distanceTo(wa);
    return c < e.near || c > e.far ? null : { distance: c, point: wa.clone(), object: i };
  }
  function Ta(i, t, e, n, s, r, a, o, l, c) {
    i.getVertexPosition(o, va), i.getVertexPosition(l, Ma), i.getVertexPosition(c, Sa);
    let u = Zf(i, t, e, n, va, Ma, Sa, Hh);
    if (u) {
      let p = new U();
      xi.getBarycoord(Hh, va, Ma, Sa, p), s && (u.uv = xi.getInterpolatedAttribute(s, o, l, c, p, new $t())), r && (u.uv1 = xi.getInterpolatedAttribute(r, o, l, c, p, new $t())), a && (u.normal = xi.getInterpolatedAttribute(a, o, l, c, p, new U()), u.normal.dot(n.direction) > 0 && u.normal.multiplyScalar(-1));
      let h = { a: o, b: l, c, normal: new U(), materialIndex: 0 };
      xi.getNormal(va, Ma, Sa, h.normal), u.face = h, u.barycoord = p;
    }
    return u;
  }
  var Cs = class extends hn {
    constructor(t = null, e = 1, n = 1, s, r, a, o, l, c = Ee, u = Ee, p, h) {
      super(null, a, o, l, c, u, s, r, p, h), this.isDataTexture = true, this.image = { data: t, width: e, height: n }, this.generateMipmaps = false, this.flipY = false, this.unpackAlignment = 1;
    }
  };
  var Yi = class extends _e {
    constructor(t, e, n, s = 1) {
      super(t, e, n), this.isInstancedBufferAttribute = true, this.meshPerAttribute = s;
    }
    copy(t) {
      return super.copy(t), this.meshPerAttribute = t.meshPerAttribute, this;
    }
    toJSON() {
      let t = super.toJSON();
      return t.meshPerAttribute = this.meshPerAttribute, t.isInstancedBufferAttribute = true, t;
    }
  };
  var Wi = new Mi(), Jf = new $t(0.5, 0.5), Ea = new U(), br = class {
    constructor(t = new yn(), e = new yn(), n = new yn(), s = new yn(), r = new yn(), a = new yn()) {
      this.planes = [t, e, n, s, r, a];
    }
    set(t, e, n, s, r, a) {
      let o = this.planes;
      return o[0].copy(t), o[1].copy(e), o[2].copy(n), o[3].copy(s), o[4].copy(r), o[5].copy(a), this;
    }
    copy(t) {
      let e = this.planes;
      for (let n = 0; n < 6; n++) e[n].copy(t.planes[n]);
      return this;
    }
    setFromProjectionMatrix(t, e = Ln, n = false) {
      let s = this.planes, r = t.elements, a = r[0], o = r[1], l = r[2], c = r[3], u = r[4], p = r[5], h = r[6], m = r[7], _ = r[8], y = r[9], g = r[10], d = r[11], x = r[12], L = r[13], w = r[14], E = r[15];
      if (s[0].setComponents(c - a, m - u, d - _, E - x).normalize(), s[1].setComponents(c + a, m + u, d + _, E + x).normalize(), s[2].setComponents(c + o, m + p, d + y, E + L).normalize(), s[3].setComponents(c - o, m - p, d - y, E - L).normalize(), n) s[4].setComponents(l, h, g, w).normalize(), s[5].setComponents(c - l, m - h, d - g, E - w).normalize();
      else if (s[4].setComponents(c - l, m - h, d - g, E - w).normalize(), e === Ln) s[5].setComponents(c + l, m + h, d + g, E + w).normalize();
      else if (e === _r) s[5].setComponents(l, h, g, w).normalize();
      else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: " + e);
      return this;
    }
    intersectsObject(t) {
      if (t.boundingSphere !== void 0) t.boundingSphere === null && t.computeBoundingSphere(), Wi.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);
      else {
        let e = t.geometry;
        e.boundingSphere === null && e.computeBoundingSphere(), Wi.copy(e.boundingSphere).applyMatrix4(t.matrixWorld);
      }
      return this.intersectsSphere(Wi);
    }
    intersectsSprite(t) {
      Wi.center.set(0, 0, 0);
      let e = Jf.distanceTo(t.center);
      return Wi.radius = 0.7071067811865476 + e, Wi.applyMatrix4(t.matrixWorld), this.intersectsSphere(Wi);
    }
    intersectsSphere(t) {
      let e = this.planes, n = t.center, s = -t.radius;
      for (let r = 0; r < 6; r++) if (e[r].distanceToPoint(n) < s) return false;
      return true;
    }
    intersectsBox(t) {
      let e = this.planes;
      for (let n = 0; n < 6; n++) {
        let s = e[n];
        if (Ea.x = s.normal.x > 0 ? t.max.x : t.min.x, Ea.y = s.normal.y > 0 ? t.max.y : t.min.y, Ea.z = s.normal.z > 0 ? t.max.z : t.min.z, s.distanceToPoint(Ea) < 0) return false;
      }
      return true;
    }
    containsPoint(t) {
      let e = this.planes;
      for (let n = 0; n < 6; n++) if (e[n].distanceToPoint(t) < 0) return false;
      return true;
    }
    clone() {
      return new this.constructor().copy(this);
    }
  };
  var Rs = class extends ni {
    constructor(t) {
      super(), this.isLineBasicMaterial = true, this.type = "LineBasicMaterial", this.color = new ie(16777215), this.map = null, this.linewidth = 1, this.linecap = "round", this.linejoin = "round", this.fog = true, this.setValues(t);
    }
    copy(t) {
      return super.copy(t), this.color.copy(t.color), this.map = t.map, this.linewidth = t.linewidth, this.linecap = t.linecap, this.linejoin = t.linejoin, this.fog = t.fog, this;
    }
  }, $a = new U(), Za = new U(), Wh = new Ht(), dr = new ii(), Aa = new Mi(), $l = new U(), Xh = new U(), Ja = class extends un {
    constructor(t = new De(), e = new Rs()) {
      super(), this.isLine = true, this.type = "Line", this.geometry = t, this.material = e, this.morphTargetDictionary = void 0, this.morphTargetInfluences = void 0, this.updateMorphTargets();
    }
    copy(t, e) {
      return super.copy(t, e), this.material = Array.isArray(t.material) ? t.material.slice() : t.material, this.geometry = t.geometry, this;
    }
    computeLineDistances() {
      let t = this.geometry;
      if (t.index === null) {
        let e = t.attributes.position, n = [0];
        for (let s = 1, r = e.count; s < r; s++) $a.fromBufferAttribute(e, s - 1), Za.fromBufferAttribute(e, s), n[s] = n[s - 1], n[s] += $a.distanceTo(Za);
        t.setAttribute("lineDistance", new He(n, 1));
      } else Xt("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");
      return this;
    }
    intersectsFrustum(t) {
      return t.intersectsObject(this);
    }
    raycast(t, e) {
      let n = this.geometry, s = this.matrixWorld, r = t.params.Line.threshold, a = n.drawRange;
      if (n.boundingSphere === null && n.computeBoundingSphere(), Aa.copy(n.boundingSphere), Aa.applyMatrix4(s), Aa.radius += r, t.ray.intersectsSphere(Aa) === false) return;
      Wh.copy(s).invert(), dr.copy(t.ray).applyMatrix4(Wh);
      let o = r / ((this.scale.x + this.scale.y + this.scale.z) / 3), l = o * o, c = this.isLineSegments ? 2 : 1, u = n.index, h = n.attributes.position;
      if (u !== null) {
        let m = Math.max(0, a.start), _ = Math.min(u.count, a.start + a.count);
        for (let y = m, g = _ - 1; y < g; y += c) {
          let d = u.getX(y), x = u.getX(y + 1), L = Ca(this, t, dr, l, d, x, y);
          L && e.push(L);
        }
        if (this.isLineLoop) {
          let y = u.getX(_ - 1), g = u.getX(m), d = Ca(this, t, dr, l, y, g, _ - 1);
          d && e.push(d);
        }
      } else {
        let m = Math.max(0, a.start), _ = Math.min(h.count, a.start + a.count);
        for (let y = m, g = _ - 1; y < g; y += c) {
          let d = Ca(this, t, dr, l, y, y + 1, y);
          d && e.push(d);
        }
        if (this.isLineLoop) {
          let y = Ca(this, t, dr, l, _ - 1, m, _ - 1);
          y && e.push(y);
        }
      }
    }
    updateMorphTargets() {
      let e = this.geometry.morphAttributes, n = Object.keys(e);
      if (n.length > 0) {
        let s = e[n[0]];
        if (s !== void 0) {
          this.morphTargetInfluences = [], this.morphTargetDictionary = {};
          for (let r = 0, a = s.length; r < a; r++) {
            let o = s[r].name || String(r);
            this.morphTargetInfluences.push(0), this.morphTargetDictionary[o] = r;
          }
        }
      }
    }
  };
  function Ca(i, t, e, n, s, r, a) {
    let o = i.geometry.attributes.position;
    if ($a.fromBufferAttribute(o, s), Za.fromBufferAttribute(o, r), e.distanceSqToSegment($a, Za, $l, Xh) > n) return;
    $l.applyMatrix4(i.matrixWorld);
    let c = t.ray.origin.distanceTo($l);
    if (!(c < t.near || c > t.far)) return { distance: c, point: Xh.clone().applyMatrix4(i.matrixWorld), index: a, face: null, faceIndex: null, barycoord: null, object: i };
  }
  var qh = new U(), Yh = new U(), $i = class extends Ja {
    constructor(t, e) {
      super(t, e), this.isLineSegments = true, this.type = "LineSegments";
    }
    computeLineDistances() {
      let t = this.geometry;
      if (t.index === null) {
        let e = t.attributes.position, n = [];
        for (let s = 0, r = e.count; s < r; s += 2) qh.fromBufferAttribute(e, s), Yh.fromBufferAttribute(e, s + 1), n[s] = s === 0 ? 0 : n[s - 1], n[s + 1] = n[s] + qh.distanceTo(Yh);
        t.setAttribute("lineDistance", new He(n, 1));
      } else Xt("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");
      return this;
    }
  };
  var Ka = class extends ni {
    constructor(t) {
      super(), this.isPointsMaterial = true, this.type = "PointsMaterial", this.color = new ie(16777215), this.map = null, this.alphaMap = null, this.size = 1, this.sizeAttenuation = true, this.fog = true, this.setValues(t);
    }
    copy(t) {
      return super.copy(t), this.color.copy(t.color), this.map = t.map, this.alphaMap = t.alphaMap, this.size = t.size, this.sizeAttenuation = t.sizeAttenuation, this.fog = t.fog, this;
    }
  }, $h = new Ht(), tc = new ii(), Ra = new Mi(), Pa = new U(), wr = class extends un {
    constructor(t = new De(), e = new Ka()) {
      super(), this.isPoints = true, this.type = "Points", this.geometry = t, this.material = e, this.morphTargetDictionary = void 0, this.morphTargetInfluences = void 0, this.updateMorphTargets();
    }
    copy(t, e) {
      return super.copy(t, e), this.material = Array.isArray(t.material) ? t.material.slice() : t.material, this.geometry = t.geometry, this;
    }
    intersectsFrustum(t) {
      return t.intersectsObject(this);
    }
    raycast(t, e) {
      let n = this.geometry, s = this.matrixWorld, r = t.params.Points.threshold, a = n.drawRange;
      if (n.boundingSphere === null && n.computeBoundingSphere(), Ra.copy(n.boundingSphere), Ra.applyMatrix4(s), Ra.radius += r, t.ray.intersectsSphere(Ra) === false) return;
      $h.copy(s).invert(), tc.copy(t.ray).applyMatrix4($h);
      let o = r / ((this.scale.x + this.scale.y + this.scale.z) / 3), l = o * o, c = n.index, p = n.attributes.position;
      if (c !== null) {
        let h = Math.max(0, a.start), m = Math.min(c.count, a.start + a.count);
        for (let _ = h, y = m; _ < y; _++) {
          let g = c.getX(_);
          Pa.fromBufferAttribute(p, g), Zh(Pa, g, l, s, t, e, this);
        }
      } else {
        let h = Math.max(0, a.start), m = Math.min(p.count, a.start + a.count);
        for (let _ = h, y = m; _ < y; _++) Pa.fromBufferAttribute(p, _), Zh(Pa, _, l, s, t, e, this);
      }
    }
    updateMorphTargets() {
      let e = this.geometry.morphAttributes, n = Object.keys(e);
      if (n.length > 0) {
        let s = e[n[0]];
        if (s !== void 0) {
          this.morphTargetInfluences = [], this.morphTargetDictionary = {};
          for (let r = 0, a = s.length; r < a; r++) {
            let o = s[r].name || String(r);
            this.morphTargetInfluences.push(0), this.morphTargetDictionary[o] = r;
          }
        }
      }
    }
  };
  function Zh(i, t, e, n, s, r, a) {
    let o = tc.distanceSqToPoint(i);
    if (o < e) {
      let l = new U();
      tc.closestPointToPoint(i, l), l.applyMatrix4(n);
      let c = s.ray.origin.distanceTo(l);
      if (c < s.near || c > s.far) return;
      r.push({ distance: c, distanceToRay: Math.sqrt(o), point: l, index: t, face: null, faceIndex: null, barycoord: null, object: a });
    }
  }
  var Tr = class extends hn {
    constructor(t = [], e = Ri, n, s, r, a, o, l, c, u) {
      super(t, e, n, s, r, a, o, l, c, u), this.isCubeTexture = true, this.flipY = false;
    }
    get images() {
      return this.image;
    }
    set images(t) {
      this.image = t;
    }
  };
  var Si = class extends hn {
    constructor(t, e, n = Un, s, r, a, o = Ee, l = Ee, c, u = Wn, p = 1) {
      if (u !== Wn && u !== Ii) throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");
      let h = { width: t, height: e, depth: p };
      super(h, s, r, a, o, l, u, n, c), this.isDepthTexture = true, this.flipY = false, this.generateMipmaps = false, this.compareFunction = null;
    }
    copy(t) {
      return super.copy(t), this.source = new ws(Object.assign({}, t.image)), this.compareFunction = t.compareFunction, this;
    }
    toJSON(t) {
      let e = super.toJSON(t);
      return e.compareFunction = this.compareFunction, e;
    }
  }, ja = class extends Si {
    constructor(t, e = Un, n = Ri, s, r, a = Ee, o = Ee, l, c = Wn) {
      let u = { width: t, height: t, depth: 1 }, p = [u, u, u, u, u, u];
      super(t, t, e, n, s, r, a, o, l, c), this.image = p, this.isCubeDepthTexture = true, this.isCubeTexture = true;
    }
    get images() {
      return this.image;
    }
    set images(t) {
      this.image = t;
    }
  }, Er = class extends hn {
    constructor(t = null) {
      super(), this.sourceTexture = t, this.isExternalTexture = true;
    }
    copy(t) {
      return super.copy(t), this.sourceTexture = t.sourceTexture, this;
    }
  }, Ps = class i extends De {
    constructor(t = 1, e = 1, n = 1, s = 1, r = 1, a = 1) {
      super(), this.type = "BoxGeometry", this.parameters = { width: t, height: e, depth: n, widthSegments: s, heightSegments: r, depthSegments: a };
      let o = this;
      s = Math.floor(s), r = Math.floor(r), a = Math.floor(a);
      let l = [], c = [], u = [], p = [], h = 0, m = 0;
      _("z", "y", "x", -1, -1, n, e, t, a, r, 0), _("z", "y", "x", 1, -1, n, e, -t, a, r, 1), _("x", "z", "y", 1, 1, t, n, e, s, a, 2), _("x", "z", "y", 1, -1, t, n, -e, s, a, 3), _("x", "y", "z", 1, -1, t, e, n, s, r, 4), _("x", "y", "z", -1, -1, t, e, -n, s, r, 5), this.setIndex(l), this.setAttribute("position", new He(c, 3)), this.setAttribute("normal", new He(u, 3)), this.setAttribute("uv", new He(p, 2));
      function _(y, g, d, x, L, w, E, T, D, v, A) {
        let F = w / D, N = E / v, G = w / 2, V = E / 2, P = T / 2, H = D + 1, Q = v + 1, j = 0, ct = 0, Z = new U();
        for (let rt = 0; rt < Q; rt++) {
          let ut = rt * N - V;
          for (let Bt = 0; Bt < H; Bt++) {
            let Tt = Bt * F - G;
            Z[y] = Tt * x, Z[g] = ut * L, Z[d] = P, c.push(Z.x, Z.y, Z.z), Z[y] = 0, Z[g] = 0, Z[d] = T > 0 ? 1 : -1, u.push(Z.x, Z.y, Z.z), p.push(Bt / D), p.push(1 - rt / v), j += 1;
          }
        }
        for (let rt = 0; rt < v; rt++) for (let ut = 0; ut < D; ut++) {
          let Bt = h + ut + H * rt, Tt = h + ut + H * (rt + 1), jt = h + (ut + 1) + H * (rt + 1), qt = h + (ut + 1) + H * rt;
          l.push(Bt, Tt, qt), l.push(Tt, jt, qt), ct += 6;
        }
        o.addGroup(m, ct, A), m += ct, h += j;
      }
    }
    copy(t) {
      return super.copy(t), this.parameters = Object.assign({}, t.parameters), this;
    }
    static fromJSON(t) {
      return new i(t.width, t.height, t.depth, t.widthSegments, t.heightSegments, t.depthSegments);
    }
  };
  var Ar = class i extends De {
    constructor(t = 1, e = 1, n = 1, s = 1) {
      super(), this.type = "PlaneGeometry", this.parameters = { width: t, height: e, widthSegments: n, heightSegments: s };
      let r = t / 2, a = e / 2, o = Math.floor(n), l = Math.floor(s), c = o + 1, u = l + 1, p = t / o, h = e / l, m = [], _ = [], y = [], g = [];
      for (let d = 0; d < u; d++) {
        let x = d * h - a;
        for (let L = 0; L < c; L++) {
          let w = L * p - r;
          _.push(w, -x, 0), y.push(0, 0, 1), g.push(L / o), g.push(1 - d / l);
        }
      }
      for (let d = 0; d < l; d++) for (let x = 0; x < o; x++) {
        let L = x + c * d, w = x + c * (d + 1), E = x + 1 + c * (d + 1), T = x + 1 + c * d;
        m.push(L, w, T), m.push(w, E, T);
      }
      this.setIndex(m), this.setAttribute("position", new He(_, 3)), this.setAttribute("normal", new He(y, 3)), this.setAttribute("uv", new He(g, 2));
    }
    copy(t) {
      return super.copy(t), this.parameters = Object.assign({}, t.parameters), this;
    }
    static fromJSON(t) {
      return new i(t.width, t.height, t.widthSegments, t.heightSegments);
    }
  };
  function Qi(i) {
    let t = {};
    for (let e in i) {
      t[e] = {};
      for (let n in i[e]) {
        let s = i[e][n];
        if (Jh(s)) s.isRenderTargetTexture ? (Xt("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."), t[e][n] = null) : t[e][n] = s.clone();
        else if (Array.isArray(s)) if (Jh(s[0])) {
          let r = [];
          for (let a = 0, o = s.length; a < o; a++) r[a] = s[a].clone();
          t[e][n] = r;
        } else t[e][n] = s.slice();
        else t[e][n] = s;
      }
    }
    return t;
  }
  function Qe(i) {
    let t = {};
    for (let e = 0; e < i.length; e++) {
      let n = Qi(i[e]);
      for (let s in n) t[s] = n[s];
    }
    return t;
  }
  function Jh(i) {
    return i && (i.isColor || i.isMatrix3 || i.isMatrix4 || i.isVector2 || i.isVector3 || i.isVector4 || i.isTexture || i.isQuaternion);
  }
  function Kf(i) {
    let t = [];
    for (let e = 0; e < i.length; e++) t.push(i[e].clone());
    return t;
  }
  function Rc(i) {
    let t = i.getRenderTarget();
    return t === null ? i.outputColorSpace : t.isXRRenderTarget === true ? t.texture.colorSpace : se.workingColorSpace;
  }
  var Vu = { clone: Qi, merge: Qe }, jf = `void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`, Qf = `void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`, Ue = class extends ni {
    constructor(t) {
      super(), this.isShaderMaterial = true, this.type = "ShaderMaterial", this.defines = {}, this.uniforms = {}, this.uniformsGroups = [], this.vertexShader = jf, this.fragmentShader = Qf, this.linewidth = 1, this.wireframe = false, this.wireframeLinewidth = 1, this.fog = false, this.lights = false, this.clipping = false, this.forceSinglePass = true, this.extensions = { clipCullDistance: false, multiDraw: false }, this.defaultAttributeValues = { color: [1, 1, 1], uv: [0, 0], uv1: [0, 0] }, this.index0AttributeName = void 0, this.uniformsNeedUpdate = false, this.glslVersion = null, t !== void 0 && this.setValues(t);
    }
    copy(t) {
      return super.copy(t), this.fragmentShader = t.fragmentShader, this.vertexShader = t.vertexShader, this.uniforms = Qi(t.uniforms), this.uniformsGroups = Kf(t.uniformsGroups), this.defines = Object.assign({}, t.defines), this.wireframe = t.wireframe, this.wireframeLinewidth = t.wireframeLinewidth, this.fog = t.fog, this.lights = t.lights, this.clipping = t.clipping, this.extensions = Object.assign({}, t.extensions), this.glslVersion = t.glslVersion, this.defaultAttributeValues = Object.assign({}, t.defaultAttributeValues), this.index0AttributeName = t.index0AttributeName, this.uniformsNeedUpdate = t.uniformsNeedUpdate, this;
    }
    toJSON(t) {
      let e = super.toJSON(t);
      e.glslVersion = this.glslVersion, e.uniforms = {};
      for (let s in this.uniforms) {
        let a = this.uniforms[s].value;
        a && a.isTexture ? e.uniforms[s] = { type: "t", value: a.toJSON(t).uuid } : a && a.isColor ? e.uniforms[s] = { type: "c", value: a.getHex() } : a && a.isVector2 ? e.uniforms[s] = { type: "v2", value: a.toArray() } : a && a.isVector3 ? e.uniforms[s] = { type: "v3", value: a.toArray() } : a && a.isVector4 ? e.uniforms[s] = { type: "v4", value: a.toArray() } : a && a.isMatrix3 ? e.uniforms[s] = { type: "m3", value: a.toArray() } : a && a.isMatrix4 ? e.uniforms[s] = { type: "m4", value: a.toArray() } : e.uniforms[s] = { value: a };
      }
      Object.keys(this.defines).length > 0 && (e.defines = this.defines), e.vertexShader = this.vertexShader, e.fragmentShader = this.fragmentShader, e.lights = this.lights, e.clipping = this.clipping;
      let n = {};
      for (let s in this.extensions) this.extensions[s] === true && (n[s] = true);
      return Object.keys(n).length > 0 && (e.extensions = n), e;
    }
    fromJSON(t, e) {
      if (super.fromJSON(t, e), t.uniforms !== void 0) for (let n in t.uniforms) {
        let s = t.uniforms[n];
        switch (this.uniforms[n] = {}, s.type) {
          case "t":
            this.uniforms[n].value = e[s.value] || null;
            break;
          case "c":
            this.uniforms[n].value = new ie().setHex(s.value);
            break;
          case "v2":
            this.uniforms[n].value = new $t().fromArray(s.value);
            break;
          case "v3":
            this.uniforms[n].value = new U().fromArray(s.value);
            break;
          case "v4":
            this.uniforms[n].value = new ve().fromArray(s.value);
            break;
          case "m3":
            this.uniforms[n].value = new Zt().fromArray(s.value);
            break;
          case "m4":
            this.uniforms[n].value = new Ht().fromArray(s.value);
            break;
          default:
            this.uniforms[n].value = s.value;
        }
      }
      if (t.defines !== void 0 && (this.defines = t.defines), t.vertexShader !== void 0 && (this.vertexShader = t.vertexShader), t.fragmentShader !== void 0 && (this.fragmentShader = t.fragmentShader), t.glslVersion !== void 0 && (this.glslVersion = t.glslVersion), t.extensions !== void 0) for (let n in t.extensions) this.extensions[n] = t.extensions[n];
      return t.lights !== void 0 && (this.lights = t.lights), t.clipping !== void 0 && (this.clipping = t.clipping), this;
    }
  }, Qa = class extends Ue {
    constructor(t) {
      super(t), this.isRawShaderMaterial = true, this.type = "RawShaderMaterial";
    }
  };
  var to = class extends ni {
    constructor(t) {
      super(), this.isMeshDepthMaterial = true, this.type = "MeshDepthMaterial", this.depthPacking = Eu, this.map = null, this.alphaMap = null, this.displacementMap = null, this.displacementScale = 1, this.displacementBias = 0, this.wireframe = false, this.wireframeLinewidth = 1, this.setValues(t);
    }
    copy(t) {
      return super.copy(t), this.depthPacking = t.depthPacking, this.map = t.map, this.alphaMap = t.alphaMap, this.displacementMap = t.displacementMap, this.displacementScale = t.displacementScale, this.displacementBias = t.displacementBias, this.wireframe = t.wireframe, this.wireframeLinewidth = t.wireframeLinewidth, this;
    }
  }, eo = class extends ni {
    constructor(t) {
      super(), this.isMeshDistanceMaterial = true, this.type = "MeshDistanceMaterial", this.map = null, this.alphaMap = null, this.displacementMap = null, this.displacementScale = 1, this.displacementBias = 0, this.setValues(t);
    }
    copy(t) {
      return super.copy(t), this.map = t.map, this.alphaMap = t.alphaMap, this.displacementMap = t.displacementMap, this.displacementScale = t.displacementScale, this.displacementBias = t.displacementBias, this;
    }
  };
  function gs(i, t) {
    return !i || i.constructor === t ? i : typeof t.BYTES_PER_ELEMENT == "number" ? new t(i) : Array.prototype.slice.call(i);
  }
  function Zl(i) {
    return i !== void 0 && i.inTangents !== void 0 && i.outTangents !== void 0;
  }
  var bi = class {
    constructor(t, e, n, s) {
      this.parameterPositions = t, this._cachedIndex = 0, this.resultBuffer = s !== void 0 ? s : new e.constructor(n), this.sampleValues = e, this.valueSize = n, this.settings = null, this.DefaultSettings_ = {};
    }
    evaluate(t) {
      let e = this.parameterPositions, n = this._cachedIndex, s = e[n], r = e[n - 1];
      n: {
        t: {
          let a;
          e: {
            i: if (!(t < s)) {
              for (let o = n + 2; ; ) {
                if (s === void 0) {
                  if (t < r) break i;
                  return n = e.length, this._cachedIndex = n, this.copySampleValue_(n - 1);
                }
                if (n === o) break;
                if (r = s, s = e[++n], t < s) break t;
              }
              a = e.length;
              break e;
            }
            if (!(t >= r)) {
              let o = e[1];
              t < o && (n = 2, r = o);
              for (let l = n - 2; ; ) {
                if (r === void 0) return this._cachedIndex = 0, this.copySampleValue_(0);
                if (n === l) break;
                if (s = r, r = e[--n - 1], t >= r) break t;
              }
              a = n, n = 0;
              break e;
            }
            break n;
          }
          for (; n < a; ) {
            let o = n + a >>> 1;
            t < e[o] ? a = o : n = o + 1;
          }
          if (s = e[n], r = e[n - 1], r === void 0) return this._cachedIndex = 0, this.copySampleValue_(0);
          if (s === void 0) return n = e.length, this._cachedIndex = n, this.copySampleValue_(n - 1);
        }
        this._cachedIndex = n, this.intervalChanged_(n, r, s);
      }
      return this.interpolate_(n, r, t, s);
    }
    getSettings_() {
      return this.settings || this.DefaultSettings_;
    }
    copySampleValue_(t) {
      let e = this.resultBuffer, n = this.sampleValues, s = this.valueSize, r = t * s;
      for (let a = 0; a !== s; ++a) e[a] = n[r + a];
      return e;
    }
    interpolate_() {
      throw new Error("THREE.Interpolant: Call to abstract method.");
    }
    intervalChanged_() {
    }
  }, no = class extends bi {
    constructor(t, e, n, s) {
      super(t, e, n, s), this._weightPrev = -0, this._offsetPrev = -0, this._weightNext = -0, this._offsetNext = -0, this.DefaultSettings_ = { endingStart: Kl, endingEnd: Kl };
    }
    intervalChanged_(t, e, n) {
      let s = this.parameterPositions, r = t - 2, a = t + 1, o = s[r], l = s[a];
      if (o === void 0) switch (this.getSettings_().endingStart) {
        case jl:
          r = t, o = 2 * e - n;
          break;
        case Ql:
          r = s.length - 2, o = e + s[r] - s[r + 1];
          break;
        default:
          r = t, o = n;
      }
      if (l === void 0) switch (this.getSettings_().endingEnd) {
        case jl:
          a = t, l = 2 * n - e;
          break;
        case Ql:
          a = 1, l = n + s[1] - s[0];
          break;
        default:
          a = t - 1, l = e;
      }
      let c = (n - e) * 0.5, u = this.valueSize;
      this._weightPrev = c / (e - o), this._weightNext = c / (l - n), this._offsetPrev = r * u, this._offsetNext = a * u;
    }
    interpolate_(t, e, n, s) {
      let r = this.resultBuffer, a = this.sampleValues, o = this.valueSize, l = t * o, c = l - o, u = this._offsetPrev, p = this._offsetNext, h = this._weightPrev, m = this._weightNext, _ = (n - e) / (s - e), y = _ * _, g = y * _, d = -h * g + 2 * h * y - h * _, x = (1 + h) * g + (-1.5 - 2 * h) * y + (-0.5 + h) * _ + 1, L = (-1 - m) * g + (1.5 + m) * y + 0.5 * _, w = m * g - m * y;
      for (let E = 0; E !== o; ++E) r[E] = d * a[u + E] + x * a[c + E] + L * a[l + E] + w * a[p + E];
      return r;
    }
  }, io = class extends bi {
    constructor(t, e, n, s) {
      super(t, e, n, s);
    }
    interpolate_(t, e, n, s) {
      let r = this.resultBuffer, a = this.sampleValues, o = this.valueSize, l = t * o, c = l - o, u = (n - e) / (s - e), p = 1 - u;
      for (let h = 0; h !== o; ++h) r[h] = a[c + h] * p + a[l + h] * u;
      return r;
    }
  }, so = class extends bi {
    constructor(t, e, n, s) {
      super(t, e, n, s);
    }
    interpolate_(t) {
      return this.copySampleValue_(t - 1);
    }
  }, ro = class extends bi {
    interpolate_(t, e, n, s) {
      let r = this.resultBuffer, a = this.sampleValues, o = this.valueSize, l = t * o, c = l - o, u = this.inTangents, p = this.outTangents;
      if (!u || !p) {
        let _ = (n - e) / (s - e), y = 1 - _;
        for (let g = 0; g !== o; ++g) r[g] = a[c + g] * y + a[l + g] * _;
        return r;
      }
      let h = o * 2, m = t - 1;
      for (let _ = 0; _ !== o; ++_) {
        let y = a[c + _], g = a[l + _], d = m * h + _ * 2, x = p[d], L = p[d + 1], w = t * h + _ * 2, E = u[w], T = u[w + 1], D = ep(n, e, x, E, s);
        r[_] = Gu(D, y, L, T, g);
      }
      return r;
    }
  };
  function Gu(i, t, e, n, s) {
    let r = 1 - i;
    return r * r * r * t + 3 * r * r * i * e + 3 * r * i * i * n + i * i * i * s;
  }
  function tp(i, t, e, n, s) {
    let r = 1 - i;
    return 3 * r * r * (e - t) + 6 * r * i * (n - e) + 3 * i * i * (s - n);
  }
  function ep(i, t, e, n, s) {
    let r = (i - t) / (s - t);
    for (let a = 0; a < 8; a++) {
      let o = Gu(r, t, e, n, s) - i;
      if (Math.abs(o) < 1e-10) break;
      let l = tp(r, t, e, n, s);
      if (Math.abs(l) < 1e-10) break;
      r = Math.max(0, Math.min(1, r - o / l));
    }
    return r;
  }
  var vn = class {
    constructor(t, e, n, s) {
      if (t === void 0) throw new Error("THREE.KeyframeTrack: track name is undefined");
      if (e === void 0 || e.length === 0) throw new Error("THREE.KeyframeTrack: no keyframes in track named " + t);
      this.name = t, this.times = gs(e, this.TimeBufferType), this.values = gs(n, this.ValueBufferType), this.setInterpolation(s || this.DefaultInterpolation);
    }
    static toJSON(t) {
      let e = t.constructor, n;
      if (e.toJSON !== this.toJSON) n = e.toJSON(t);
      else {
        n = { name: t.name, times: gs(t.times, Array), values: gs(t.values, Array) };
        let s = t.getInterpolation();
        s !== t.DefaultInterpolation && (n.interpolation = s), Zl(t.settings) && (n.settings = { inTangents: gs(t.settings.inTangents, Array), outTangents: gs(t.settings.outTangents, Array) });
      }
      return n.type = t.ValueTypeName, n;
    }
    InterpolantFactoryMethodDiscrete(t) {
      return new so(this.times, this.values, this.getValueSize(), t);
    }
    InterpolantFactoryMethodLinear(t) {
      return new io(this.times, this.values, this.getValueSize(), t);
    }
    InterpolantFactoryMethodSmooth(t) {
      return new no(this.times, this.values, this.getValueSize(), t);
    }
    InterpolantFactoryMethodBezier(t) {
      let e = new ro(this.times, this.values, this.getValueSize(), t);
      return this.settings && (e.inTangents = this.settings.inTangents, e.outTangents = this.settings.outTangents), e;
    }
    setInterpolation(t) {
      let e;
      switch (t) {
        case mr:
          e = this.InterpolantFactoryMethodDiscrete;
          break;
        case Wa:
          e = this.InterpolantFactoryMethodLinear;
          break;
        case Da:
          e = this.InterpolantFactoryMethodSmooth;
          break;
        case Jl:
          e = this.InterpolantFactoryMethodBezier;
          break;
      }
      if (e === void 0) {
        let n = "unsupported interpolation for " + this.ValueTypeName + " keyframe track named " + this.name;
        if (this.createInterpolant === void 0) if (t !== this.DefaultInterpolation) this.setInterpolation(this.DefaultInterpolation);
        else throw new Error(n);
        return Xt("KeyframeTrack:", n), this;
      }
      return this.createInterpolant = e, this;
    }
    getInterpolation() {
      switch (this.createInterpolant) {
        case this.InterpolantFactoryMethodDiscrete:
          return mr;
        case this.InterpolantFactoryMethodLinear:
          return Wa;
        case this.InterpolantFactoryMethodSmooth:
          return Da;
        case this.InterpolantFactoryMethodBezier:
          return Jl;
      }
    }
    getValueSize() {
      return this.values.length / this.times.length;
    }
    shift(t) {
      if (t !== 0) {
        let e = this.times;
        for (let n = 0, s = e.length; n !== s; ++n) e[n] += t;
      }
      return this;
    }
    scale(t) {
      if (t !== 1) {
        let e = this.times;
        for (let n = 0, s = e.length; n !== s; ++n) e[n] *= t;
        Zl(this.settings) && (Kh(this.settings.inTangents, t), Kh(this.settings.outTangents, t));
      }
      return this;
    }
    trim(t, e) {
      let n = this.times, s = n.length, r = 0, a = s - 1;
      for (; r !== s && n[r] < t; ) ++r;
      for (; a !== -1 && n[a] > e; ) --a;
      if (++a, r !== 0 || a !== s) {
        r >= a && (a = Math.max(a, 1), r = a - 1);
        let o = this.getValueSize();
        this.times = n.slice(r, a), this.values = this.values.slice(r * o, a * o);
      }
      return this;
    }
    validate() {
      let t = true, e = this.getValueSize();
      e - Math.floor(e) !== 0 && (Yt("KeyframeTrack: Invalid value size in track.", this), t = false);
      let n = this.times, s = this.values, r = n.length;
      r === 0 && (Yt("KeyframeTrack: Track is empty.", this), t = false);
      let a = null;
      for (let o = 0; o !== r; o++) {
        let l = n[o];
        if (typeof l == "number" && isNaN(l)) {
          Yt("KeyframeTrack: Time is not a valid number.", this, o, l), t = false;
          break;
        }
        if (a !== null && a > l) {
          Yt("KeyframeTrack: Out of order keys.", this, o, l, a), t = false;
          break;
        }
        a = l;
      }
      if (s !== void 0 && gf(s)) for (let o = 0, l = s.length; o !== l; ++o) {
        let c = s[o];
        if (isNaN(c)) {
          Yt("KeyframeTrack: Value is not a valid number.", this, o, c), t = false;
          break;
        }
      }
      return t;
    }
    optimize() {
      let t = this.times.slice(), e = this.values.slice(), n = this.getValueSize(), s = this.getInterpolation() === Da, r = t.length - 1, a = 1;
      for (let o = 1; o < r; ++o) {
        let l = false, c = t[o], u = t[o + 1];
        if (c !== u && (o !== 1 || c !== t[0])) if (s) l = true;
        else {
          let p = o * n, h = p - n, m = p + n;
          for (let _ = 0; _ !== n; ++_) {
            let y = e[p + _];
            if (y !== e[h + _] || y !== e[m + _]) {
              l = true;
              break;
            }
          }
        }
        if (l) {
          if (o !== a) {
            t[a] = t[o];
            let p = o * n, h = a * n;
            for (let m = 0; m !== n; ++m) e[h + m] = e[p + m];
          }
          ++a;
        }
      }
      if (r > 0) {
        t[a] = t[r];
        for (let o = r * n, l = a * n, c = 0; c !== n; ++c) e[l + c] = e[o + c];
        ++a;
      }
      return a !== t.length ? (this.times = t.slice(0, a), this.values = e.slice(0, a * n)) : (this.times = t, this.values = e), this;
    }
    clone() {
      let t = this.times.slice(), e = this.values.slice(), n = this.constructor, s = new n(this.name, t, e);
      return s.createInterpolant = this.createInterpolant, Zl(this.settings) && (s.settings = { inTangents: this.settings.inTangents.slice(), outTangents: this.settings.outTangents.slice() }), s;
    }
  };
  function Kh(i, t) {
    for (let e = 0, n = i.length; e !== n; e += 2) i[e] *= t;
  }
  vn.prototype.ValueTypeName = "";
  vn.prototype.TimeBufferType = Float32Array;
  vn.prototype.ValueBufferType = Float32Array;
  vn.prototype.DefaultInterpolation = Wa;
  var wi = class extends vn {
    constructor(t, e, n) {
      super(t, e, n);
    }
  };
  wi.prototype.ValueTypeName = "bool";
  wi.prototype.ValueBufferType = Array;
  wi.prototype.DefaultInterpolation = mr;
  wi.prototype.InterpolantFactoryMethodLinear = void 0;
  wi.prototype.InterpolantFactoryMethodSmooth = void 0;
  var ao = class extends vn {
    constructor(t, e, n, s) {
      super(t, e, n, s);
    }
  };
  ao.prototype.ValueTypeName = "color";
  var oo = class extends vn {
    constructor(t, e, n, s) {
      super(t, e, n, s);
    }
  };
  oo.prototype.ValueTypeName = "number";
  var lo = class extends bi {
    constructor(t, e, n, s) {
      super(t, e, n, s);
    }
    interpolate_(t, e, n, s) {
      let r = this.resultBuffer, a = this.sampleValues, o = this.valueSize, l = (n - e) / (s - e), c = t * o;
      for (let u = c + o; c !== u; c += 4) Pe.slerpFlat(r, 0, a, c - o, a, c, l);
      return r;
    }
  }, Cr = class extends vn {
    constructor(t, e, n, s) {
      super(t, e, n, s);
    }
    InterpolantFactoryMethodLinear(t) {
      return new lo(this.times, this.values, this.getValueSize(), t);
    }
  };
  Cr.prototype.ValueTypeName = "quaternion";
  Cr.prototype.InterpolantFactoryMethodSmooth = void 0;
  var Ti = class extends vn {
    constructor(t, e, n) {
      super(t, e, n);
    }
  };
  Ti.prototype.ValueTypeName = "string";
  Ti.prototype.ValueBufferType = Array;
  Ti.prototype.DefaultInterpolation = mr;
  Ti.prototype.InterpolantFactoryMethodLinear = void 0;
  Ti.prototype.InterpolantFactoryMethodSmooth = void 0;
  var co = class extends vn {
    constructor(t, e, n, s) {
      super(t, e, n, s);
    }
  };
  co.prototype.ValueTypeName = "vector";
  var ho = class {
    constructor(t, e, n) {
      let s = this, r = false, a = 0, o = 0, l, c = [];
      this.onStart = void 0, this.onLoad = t, this.onProgress = e, this.onError = n, this._abortController = null, this.itemStart = function(u) {
        o++, r === false && s.onStart !== void 0 && s.onStart(u, a, o), r = true;
      }, this.itemEnd = function(u) {
        a++, s.onProgress !== void 0 && s.onProgress(u, a, o), a === o && (r = false, s.onLoad !== void 0 && s.onLoad());
      }, this.itemError = function(u) {
        s.onError !== void 0 && s.onError(u);
      }, this.resolveURL = function(u) {
        return u = u.normalize("NFC"), l ? l(u) : u;
      }, this.setURLModifier = function(u) {
        return l = u, this;
      }, this.addHandler = function(u, p) {
        return c.push(u, p), this;
      }, this.removeHandler = function(u) {
        let p = c.indexOf(u);
        return p !== -1 && c.splice(p, 2), this;
      }, this.getHandler = function(u) {
        for (let p = 0, h = c.length; p < h; p += 2) {
          let m = c[p], _ = c[p + 1];
          if (m.global && (m.lastIndex = 0), m.test(u)) return _;
        }
        return null;
      }, this.abort = function() {
        return this.abortController.abort(), this._abortController = null, this;
      };
    }
    get abortController() {
      return this._abortController || (this._abortController = new AbortController()), this._abortController;
    }
  }, Hu = new ho(), uo = class {
    constructor(t) {
      this.manager = t !== void 0 ? t : Hu, this.crossOrigin = "anonymous", this.withCredentials = false, this.path = "", this.resourcePath = "", this.requestHeader = {}, typeof __THREE_DEVTOOLS__ < "u" && __THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe", { detail: this }));
    }
    load() {
    }
    loadAsync(t, e) {
      let n = this;
      return new Promise(function(s, r) {
        n.load(t, s, e, r);
      });
    }
    parse() {
    }
    setCrossOrigin(t) {
      return this.crossOrigin = t, this;
    }
    setWithCredentials(t) {
      return this.withCredentials = t, this;
    }
    setPath(t) {
      return this.path = t, this;
    }
    setResourcePath(t) {
      return this.resourcePath = t, this;
    }
    setRequestHeader(t) {
      return this.requestHeader = t, this;
    }
    abort() {
      return this;
    }
  };
  uo.DEFAULT_MATERIAL_NAME = "__DEFAULT";
  var Ia = new U(), La = new Pe(), Gn = new U(), Rr = class extends un {
    constructor() {
      super(), this.isCamera = true, this.type = "Camera", this.matrixWorldInverse = new Ht(), this.projectionMatrix = new Ht(), this.projectionMatrixInverse = new Ht(), this.coordinateSystem = Ln, this._reversedDepth = false;
    }
    get reversedDepth() {
      return this._reversedDepth;
    }
    copy(t, e) {
      return super.copy(t, e), this.matrixWorldInverse.copy(t.matrixWorldInverse), this.projectionMatrix.copy(t.projectionMatrix), this.projectionMatrixInverse.copy(t.projectionMatrixInverse), this.coordinateSystem = t.coordinateSystem, this;
    }
    getWorldDirection(t) {
      return super.getWorldDirection(t).negate();
    }
    updateMatrixWorld(t) {
      super.updateMatrixWorld(t), this.matrixWorld.decompose(Ia, La, Gn), Gn.x === 1 && Gn.y === 1 && Gn.z === 1 ? this.matrixWorldInverse.copy(this.matrixWorld).invert() : this.matrixWorldInverse.compose(Ia, La, Gn.set(1, 1, 1)).invert();
    }
    updateWorldMatrix(t, e, n = false) {
      super.updateWorldMatrix(t, e, n), this.matrixWorld.decompose(Ia, La, Gn), Gn.x === 1 && Gn.y === 1 && Gn.z === 1 ? this.matrixWorldInverse.copy(this.matrixWorld).invert() : this.matrixWorldInverse.compose(Ia, La, Gn.set(1, 1, 1)).invert();
    }
    clone() {
      return new this.constructor().copy(this);
    }
  }, _i = new U(), jh = new $t(), Qh = new $t(), Je = class extends Rr {
    constructor(t = 50, e = 1, n = 0.1, s = 2e3) {
      super(), this.isPerspectiveCamera = true, this.type = "PerspectiveCamera", this.fov = t, this.zoom = 1, this.near = n, this.far = s, this.focus = 10, this.aspect = e, this.view = null, this.filmGauge = 35, this.filmOffset = 0, this.updateProjectionMatrix();
    }
    copy(t, e) {
      return super.copy(t, e), this.fov = t.fov, this.zoom = t.zoom, this.near = t.near, this.far = t.far, this.focus = t.focus, this.aspect = t.aspect, this.view = t.view === null ? null : Object.assign({}, t.view), this.filmGauge = t.filmGauge, this.filmOffset = t.filmOffset, this;
    }
    setFocalLength(t) {
      let e = 0.5 * this.getFilmHeight() / t;
      this.fov = bs * 2 * Math.atan(e), this.updateProjectionMatrix();
    }
    getFocalLength() {
      let t = Math.tan(fr * 0.5 * this.fov);
      return 0.5 * this.getFilmHeight() / t;
    }
    getEffectiveFOV() {
      return bs * 2 * Math.atan(Math.tan(fr * 0.5 * this.fov) / this.zoom);
    }
    getFilmWidth() {
      return this.filmGauge * Math.min(this.aspect, 1);
    }
    getFilmHeight() {
      return this.filmGauge / Math.max(this.aspect, 1);
    }
    getViewBounds(t, e, n) {
      _i.set(-1, -1, 0.5).applyMatrix4(this.projectionMatrixInverse), e.set(_i.x, _i.y).multiplyScalar(-t / _i.z), _i.set(1, 1, 0.5).applyMatrix4(this.projectionMatrixInverse), n.set(_i.x, _i.y).multiplyScalar(-t / _i.z);
    }
    getViewSize(t, e) {
      return this.getViewBounds(t, jh, Qh), e.subVectors(Qh, jh);
    }
    setViewOffset(t, e, n, s, r, a) {
      this.aspect = t / e, this.view === null && (this.view = { enabled: true, fullWidth: 1, fullHeight: 1, offsetX: 0, offsetY: 0, width: 1, height: 1 }), this.view.enabled = true, this.view.fullWidth = t, this.view.fullHeight = e, this.view.offsetX = n, this.view.offsetY = s, this.view.width = r, this.view.height = a, this.updateProjectionMatrix();
    }
    clearViewOffset() {
      this.view !== null && (this.view.enabled = false), this.updateProjectionMatrix();
    }
    updateProjectionMatrix() {
      let t = this.near, e = t * Math.tan(fr * 0.5 * this.fov) / this.zoom, n = 2 * e, s = this.aspect * n, r = -0.5 * s, a = this.view;
      if (this.view !== null && this.view.enabled) {
        let l = a.fullWidth, c = a.fullHeight;
        r += a.offsetX * s / l, e -= a.offsetY * n / c, s *= a.width / l, n *= a.height / c;
      }
      let o = this.filmOffset;
      o !== 0 && (r += t * o / this.getFilmWidth()), this.projectionMatrix.makePerspective(r, r + s, e, e - n, t, this.far, this.coordinateSystem, this.reversedDepth), this.projectionMatrixInverse.copy(this.projectionMatrix).invert();
    }
    toJSON(t) {
      let e = super.toJSON(t);
      return e.object.fov = this.fov, e.object.zoom = this.zoom, e.object.near = this.near, e.object.far = this.far, e.object.focus = this.focus, e.object.aspect = this.aspect, this.view !== null && (e.object.view = Object.assign({}, this.view)), e.object.filmGauge = this.filmGauge, e.object.filmOffset = this.filmOffset, e;
    }
  };
  var Zi = class extends Rr {
    constructor(t = -1, e = 1, n = 1, s = -1, r = 0.1, a = 2e3) {
      super(), this.isOrthographicCamera = true, this.type = "OrthographicCamera", this.zoom = 1, this.view = null, this.left = t, this.right = e, this.top = n, this.bottom = s, this.near = r, this.far = a, this.updateProjectionMatrix();
    }
    copy(t, e) {
      return super.copy(t, e), this.left = t.left, this.right = t.right, this.top = t.top, this.bottom = t.bottom, this.near = t.near, this.far = t.far, this.zoom = t.zoom, this.view = t.view === null ? null : Object.assign({}, t.view), this;
    }
    setViewOffset(t, e, n, s, r, a) {
      this.view === null && (this.view = { enabled: true, fullWidth: 1, fullHeight: 1, offsetX: 0, offsetY: 0, width: 1, height: 1 }), this.view.enabled = true, this.view.fullWidth = t, this.view.fullHeight = e, this.view.offsetX = n, this.view.offsetY = s, this.view.width = r, this.view.height = a, this.updateProjectionMatrix();
    }
    clearViewOffset() {
      this.view !== null && (this.view.enabled = false), this.updateProjectionMatrix();
    }
    updateProjectionMatrix() {
      let t = (this.right - this.left) / (2 * this.zoom), e = (this.top - this.bottom) / (2 * this.zoom), n = (this.right + this.left) / 2, s = (this.top + this.bottom) / 2, r = n - t, a = n + t, o = s + e, l = s - e;
      if (this.view !== null && this.view.enabled) {
        let c = (this.right - this.left) / this.view.fullWidth / this.zoom, u = (this.top - this.bottom) / this.view.fullHeight / this.zoom;
        r += c * this.view.offsetX, a = r + c * this.view.width, o -= u * this.view.offsetY, l = o - u * this.view.height;
      }
      this.projectionMatrix.makeOrthographic(r, a, o, l, this.near, this.far, this.coordinateSystem, this.reversedDepth), this.projectionMatrixInverse.copy(this.projectionMatrix).invert();
    }
    toJSON(t) {
      let e = super.toJSON(t);
      return e.object.zoom = this.zoom, e.object.left = this.left, e.object.right = this.right, e.object.top = this.top, e.object.bottom = this.bottom, e.object.near = this.near, e.object.far = this.far, this.view !== null && (e.object.view = Object.assign({}, this.view)), e;
    }
  };
  var Is = class extends De {
    constructor() {
      super(), this.isInstancedBufferGeometry = true, this.type = "InstancedBufferGeometry", this.instanceCount = 1 / 0;
    }
    copy(t) {
      return super.copy(t), this.instanceCount = t.instanceCount, this;
    }
    toJSON() {
      let t = super.toJSON();
      return t.instanceCount = this.instanceCount, t.isInstancedBufferGeometry = true, t;
    }
  };
  var _s = -90, xs = 1, fo = class extends un {
    constructor(t, e, n) {
      super(), this.type = "CubeCamera", this.renderTarget = n, this.coordinateSystem = null, this.activeMipmapLevel = 0;
      let s = new Je(_s, xs, t, e);
      s.layers = this.layers, this.add(s);
      let r = new Je(_s, xs, t, e);
      r.layers = this.layers, this.add(r);
      let a = new Je(_s, xs, t, e);
      a.layers = this.layers, this.add(a);
      let o = new Je(_s, xs, t, e);
      o.layers = this.layers, this.add(o);
      let l = new Je(_s, xs, t, e);
      l.layers = this.layers, this.add(l);
      let c = new Je(_s, xs, t, e);
      c.layers = this.layers, this.add(c);
    }
    updateCoordinateSystem() {
      let t = this.coordinateSystem, e = this.children.concat(), [n, s, r, a, o, l] = e;
      for (let c of e) this.remove(c);
      if (t === Ln) n.up.set(0, 1, 0), n.lookAt(1, 0, 0), s.up.set(0, 1, 0), s.lookAt(-1, 0, 0), r.up.set(0, 0, -1), r.lookAt(0, 1, 0), a.up.set(0, 0, 1), a.lookAt(0, -1, 0), o.up.set(0, 1, 0), o.lookAt(0, 0, 1), l.up.set(0, 1, 0), l.lookAt(0, 0, -1);
      else if (t === _r) n.up.set(0, -1, 0), n.lookAt(-1, 0, 0), s.up.set(0, -1, 0), s.lookAt(1, 0, 0), r.up.set(0, 0, 1), r.lookAt(0, 1, 0), a.up.set(0, 0, -1), a.lookAt(0, -1, 0), o.up.set(0, -1, 0), o.lookAt(0, 0, 1), l.up.set(0, -1, 0), l.lookAt(0, 0, -1);
      else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: " + t);
      for (let c of e) this.add(c), c.updateMatrixWorld();
    }
    update(t, e) {
      this.parent === null && this.updateMatrixWorld();
      let { renderTarget: n, activeMipmapLevel: s } = this;
      this.coordinateSystem !== t.coordinateSystem && (this.coordinateSystem = t.coordinateSystem, this.updateCoordinateSystem());
      let [r, a, o, l, c, u] = this.children, p = t.getRenderTarget(), h = t.getActiveCubeFace(), m = t.getActiveMipmapLevel(), _ = t.xr.enabled;
      t.xr.enabled = false;
      let y = n.texture.generateMipmaps;
      n.texture.generateMipmaps = false;
      let g = false;
      t.isWebGLRenderer === true ? g = t.state.buffers.depth.getReversed() : g = t.reversedDepthBuffer, t.setRenderTarget(n, 0, s), g && t.autoClear === false && t.clearDepth(), t.render(e, r), t.setRenderTarget(n, 1, s), g && t.autoClear === false && t.clearDepth(), t.render(e, a), t.setRenderTarget(n, 2, s), g && t.autoClear === false && t.clearDepth(), t.render(e, o), t.setRenderTarget(n, 3, s), g && t.autoClear === false && t.clearDepth(), t.render(e, l), t.setRenderTarget(n, 4, s), g && t.autoClear === false && t.clearDepth(), t.render(e, c), n.texture.generateMipmaps = y, t.setRenderTarget(n, 5, s), g && t.autoClear === false && t.clearDepth(), t.render(e, u), t.setRenderTarget(p, h, m), t.xr.enabled = _, n.texture.needsPMREMUpdate = true;
    }
  }, po = class extends Je {
    constructor(t = []) {
      super(), this.isArrayCamera = true, this.isMultiViewCamera = false, this.cameras = t;
    }
  };
  var Pc = "\\[\\]\\.:\\/", np = new RegExp("[" + Pc + "]", "g"), Ic = "[^" + Pc + "]", ip = "[^" + Pc.replace("\\.", "") + "]", sp = /((?:WC+[\/:])*)/.source.replace("WC", Ic), rp = /(WCOD+)?/.source.replace("WCOD", ip), ap = /(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC", Ic), op = /\.(WC+)(?:\[(.+)\])?/.source.replace("WC", Ic), lp = new RegExp("^" + sp + rp + ap + op + "$"), cp = ["material", "materials", "bones", "map"], ec = class {
    constructor(t, e, n) {
      let s = n || ye.parseTrackName(e);
      this._targetGroup = t, this._bindings = t.subscribe_(e, s);
    }
    getValue(t, e) {
      this.bind();
      let n = this._targetGroup.nCachedObjects_, s = this._bindings[n];
      s !== void 0 && s.getValue(t, e);
    }
    setValue(t, e) {
      let n = this._bindings;
      for (let s = this._targetGroup.nCachedObjects_, r = n.length; s !== r; ++s) n[s].setValue(t, e);
    }
    bind() {
      let t = this._bindings;
      for (let e = this._targetGroup.nCachedObjects_, n = t.length; e !== n; ++e) t[e].bind();
    }
    unbind() {
      let t = this._bindings;
      for (let e = this._targetGroup.nCachedObjects_, n = t.length; e !== n; ++e) t[e].unbind();
    }
  }, ye = class i {
    constructor(t, e, n) {
      this.path = e, this.parsedPath = n || i.parseTrackName(e), this.node = i.findNode(t, this.parsedPath.nodeName), this.rootNode = t, this.getValue = this._getValue_unbound, this.setValue = this._setValue_unbound;
    }
    static create(t, e, n) {
      return t && t.isAnimationObjectGroup ? new i.Composite(t, e, n) : new i(t, e, n);
    }
    static sanitizeNodeName(t) {
      return t.replace(/\s/g, "_").replace(np, "");
    }
    static parseTrackName(t) {
      let e = lp.exec(t);
      if (e === null) throw new Error("THREE.PropertyBinding: Cannot parse trackName: " + t);
      let n = { nodeName: e[2], objectName: e[3], objectIndex: e[4], propertyName: e[5], propertyIndex: e[6] }, s = n.nodeName && n.nodeName.lastIndexOf(".");
      if (s !== void 0 && s !== -1) {
        let r = n.nodeName.substring(s + 1);
        cp.indexOf(r) !== -1 && (n.nodeName = n.nodeName.substring(0, s), n.objectName = r);
      }
      if (n.propertyName === null || n.propertyName.length === 0) throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: " + t);
      return n;
    }
    static findNode(t, e) {
      if (e === void 0 || e === "" || e === "." || e === -1 || e === t.name || e === t.uuid) return t;
      if (t.skeleton) {
        let n = t.skeleton.getBoneByName(e);
        if (n !== void 0) return n;
      }
      if (t.children) {
        let n = function(r) {
          for (let a = 0; a < r.length; a++) {
            let o = r[a];
            if (o.name === e || o.uuid === e) return o;
            let l = n(o.children);
            if (l) return l;
          }
          return null;
        }, s = n(t.children);
        if (s) return s;
      }
      return null;
    }
    _getValue_unavailable() {
    }
    _setValue_unavailable() {
    }
    _getValue_direct(t, e) {
      t[e] = this.targetObject[this.propertyName];
    }
    _getValue_array(t, e) {
      let n = this.resolvedProperty;
      for (let s = 0, r = n.length; s !== r; ++s) t[e++] = n[s];
    }
    _getValue_arrayElement(t, e) {
      t[e] = this.resolvedProperty[this.propertyIndex];
    }
    _getValue_toArray(t, e) {
      this.resolvedProperty.toArray(t, e);
    }
    _setValue_direct(t, e) {
      this.targetObject[this.propertyName] = t[e];
    }
    _setValue_direct_setNeedsUpdate(t, e) {
      this.targetObject[this.propertyName] = t[e], this.targetObject.needsUpdate = true;
    }
    _setValue_direct_setMatrixWorldNeedsUpdate(t, e) {
      this.targetObject[this.propertyName] = t[e], this.targetObject.matrixWorldNeedsUpdate = true;
    }
    _setValue_array(t, e) {
      let n = this.resolvedProperty;
      for (let s = 0, r = n.length; s !== r; ++s) n[s] = t[e++];
    }
    _setValue_array_setNeedsUpdate(t, e) {
      let n = this.resolvedProperty;
      for (let s = 0, r = n.length; s !== r; ++s) n[s] = t[e++];
      this.targetObject.needsUpdate = true;
    }
    _setValue_array_setMatrixWorldNeedsUpdate(t, e) {
      let n = this.resolvedProperty;
      for (let s = 0, r = n.length; s !== r; ++s) n[s] = t[e++];
      this.targetObject.matrixWorldNeedsUpdate = true;
    }
    _setValue_arrayElement(t, e) {
      this.resolvedProperty[this.propertyIndex] = t[e];
    }
    _setValue_arrayElement_setNeedsUpdate(t, e) {
      this.resolvedProperty[this.propertyIndex] = t[e], this.targetObject.needsUpdate = true;
    }
    _setValue_arrayElement_setMatrixWorldNeedsUpdate(t, e) {
      this.resolvedProperty[this.propertyIndex] = t[e], this.targetObject.matrixWorldNeedsUpdate = true;
    }
    _setValue_fromArray(t, e) {
      this.resolvedProperty.fromArray(t, e);
    }
    _setValue_fromArray_setNeedsUpdate(t, e) {
      this.resolvedProperty.fromArray(t, e), this.targetObject.needsUpdate = true;
    }
    _setValue_fromArray_setMatrixWorldNeedsUpdate(t, e) {
      this.resolvedProperty.fromArray(t, e), this.targetObject.matrixWorldNeedsUpdate = true;
    }
    _getValue_unbound(t, e) {
      this.bind(), this.getValue(t, e);
    }
    _setValue_unbound(t, e) {
      this.bind(), this.setValue(t, e);
    }
    bind() {
      let t = this.node, e = this.parsedPath, n = e.objectName, s = e.propertyName, r = e.propertyIndex;
      if (t || (t = i.findNode(this.rootNode, e.nodeName), this.node = t), this.getValue = this._getValue_unavailable, this.setValue = this._setValue_unavailable, !t) {
        Xt("PropertyBinding: No target node found for track: " + this.path + ".");
        return;
      }
      if (n) {
        let c = e.objectIndex;
        switch (n) {
          case "materials":
            if (!t.material) {
              Yt("PropertyBinding: Can not bind to material as node does not have a material.", this);
              return;
            }
            if (!t.material.materials) {
              Yt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.", this);
              return;
            }
            t = t.material.materials;
            break;
          case "bones":
            if (!t.skeleton) {
              Yt("PropertyBinding: Can not bind to bones as node does not have a skeleton.", this);
              return;
            }
            t = t.skeleton.bones;
            for (let u = 0; u < t.length; u++) if (t[u].name === c) {
              c = u;
              break;
            }
            break;
          case "map":
            if ("map" in t) {
              t = t.map;
              break;
            }
            if (!t.material) {
              Yt("PropertyBinding: Can not bind to material as node does not have a material.", this);
              return;
            }
            if (!t.material.map) {
              Yt("PropertyBinding: Can not bind to material.map as node.material does not have a map.", this);
              return;
            }
            t = t.material.map;
            break;
          default:
            if (t[n] === void 0) {
              Yt("PropertyBinding: Can not bind to objectName of node undefined.", this);
              return;
            }
            t = t[n];
        }
        if (c !== void 0) {
          if (t[c] === void 0) {
            Yt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.", this, t);
            return;
          }
          t = t[c];
        }
      }
      let a = t[s];
      if (a === void 0) {
        let c = e.nodeName;
        Yt("PropertyBinding: Trying to update property for track: " + c + "." + s + " but it wasn't found.", t);
        return;
      }
      let o = this.Versioning.None;
      this.targetObject = t, t.isMaterial === true ? o = this.Versioning.NeedsUpdate : t.isObject3D === true && (o = this.Versioning.MatrixWorldNeedsUpdate);
      let l = this.BindingType.Direct;
      if (r !== void 0) {
        if (s === "morphTargetInfluences") {
          if (!t.geometry) {
            Yt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.", this);
            return;
          }
          if (!t.geometry.morphAttributes) {
            Yt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.", this);
            return;
          }
          t.morphTargetDictionary[r] !== void 0 && (r = t.morphTargetDictionary[r]);
        }
        l = this.BindingType.ArrayElement, this.resolvedProperty = a, this.propertyIndex = r;
      } else a.fromArray !== void 0 && a.toArray !== void 0 ? (l = this.BindingType.HasFromToArray, this.resolvedProperty = a) : Array.isArray(a) ? (l = this.BindingType.EntireArray, this.resolvedProperty = a) : this.propertyName = s;
      this.getValue = this.GetterByBindingType[l], this.setValue = this.SetterByBindingTypeAndVersioning[l][o];
    }
    unbind() {
      this.node = null, this.getValue = this._getValue_unbound, this.setValue = this._setValue_unbound;
    }
  };
  ye.Composite = ec;
  ye.prototype.BindingType = { Direct: 0, EntireArray: 1, ArrayElement: 2, HasFromToArray: 3 };
  ye.prototype.Versioning = { None: 0, NeedsUpdate: 1, MatrixWorldNeedsUpdate: 2 };
  ye.prototype.GetterByBindingType = [ye.prototype._getValue_direct, ye.prototype._getValue_array, ye.prototype._getValue_arrayElement, ye.prototype._getValue_toArray];
  ye.prototype.SetterByBindingTypeAndVersioning = [[ye.prototype._setValue_direct, ye.prototype._setValue_direct_setNeedsUpdate, ye.prototype._setValue_direct_setMatrixWorldNeedsUpdate], [ye.prototype._setValue_array, ye.prototype._setValue_array_setNeedsUpdate, ye.prototype._setValue_array_setMatrixWorldNeedsUpdate], [ye.prototype._setValue_arrayElement, ye.prototype._setValue_arrayElement_setNeedsUpdate, ye.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate], [ye.prototype._setValue_fromArray, ye.prototype._setValue_fromArray_setNeedsUpdate, ye.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];
  var qx = new Float32Array(1);
  var tu = new Ht(), Ls = class {
    constructor(t, e, n = 0, s = 1 / 0) {
      this.ray = new ii(t, e), this.near = n, this.far = s, this.camera = null, this.layers = new Ts(), this.params = { Mesh: {}, Line: { threshold: 1 }, LOD: {}, Points: { threshold: 1 }, Sprite: {} };
    }
    set(t, e) {
      this.ray.set(t, e);
    }
    setFromCamera(t, e) {
      e.isPerspectiveCamera ? (this.ray.origin.setFromMatrixPosition(e.matrixWorld), this.ray.direction.set(t.x, t.y, 0.5).unproject(e).sub(this.ray.origin).normalize(), this.camera = e) : e.isOrthographicCamera ? (this.ray.origin.set(t.x, t.y, e.projectionMatrix.elements[14]).unproject(e), this.ray.direction.set(0, 0, -1).transformDirection(e.matrixWorld), this.camera = e) : Yt("Raycaster: Unsupported camera type: " + e.type);
    }
    setFromXRController(t) {
      return tu.identity().extractRotation(t.matrixWorld), this.ray.origin.setFromMatrixPosition(t.matrixWorld), this.ray.direction.set(0, 0, -1).applyMatrix4(tu), this;
    }
    intersectObject(t, e = true, n = []) {
      return nc(t, this, n, e), n.sort(eu), n;
    }
    intersectObjects(t, e = true, n = []) {
      for (let s = 0, r = t.length; s < r; s++) nc(t[s], this, n, e);
      return n.sort(eu), n;
    }
  };
  function eu(i, t) {
    return i.distance - t.distance;
  }
  function nc(i, t, e, n) {
    let s = true;
    if (i.layers.test(t.layers) && i.raycast(t, e) === false && (s = false), s === true && n === true) {
      let r = i.children;
      for (let a = 0, o = r.length; a < o; a++) nc(r[a], t, e, true);
    }
  }
  var Ds = class {
    constructor(t = 1, e = 0, n = 0) {
      this.radius = t, this.phi = e, this.theta = n;
    }
    set(t, e, n) {
      return this.radius = t, this.phi = e, this.theta = n, this;
    }
    copy(t) {
      return this.radius = t.radius, this.phi = t.phi, this.theta = t.theta, this;
    }
    makeSafe() {
      return this.phi = ee(this.phi, 1e-6, Math.PI - 1e-6), this;
    }
    setFromVector3(t) {
      return this.setFromCartesianCoords(t.x, t.y, t.z);
    }
    setFromCartesianCoords(t, e, n) {
      return this.radius = Math.sqrt(t * t + e * e + n * n), this.radius === 0 ? (this.theta = 0, this.phi = 0) : (this.theta = Math.atan2(t, n), this.phi = Math.acos(ee(e / this.radius, -1, 1))), this;
    }
    clone() {
      return new this.constructor().copy(this);
    }
  };
  var ic = class i {
    static {
      i.prototype.isMatrix2 = true;
    }
    constructor(t, e, n, s) {
      this.elements = [1, 0, 0, 1], t !== void 0 && this.set(t, e, n, s);
    }
    identity() {
      return this.set(1, 0, 0, 1), this;
    }
    fromArray(t, e = 0) {
      for (let n = 0; n < 4; n++) this.elements[n] = t[n + e];
      return this;
    }
    set(t, e, n, s) {
      let r = this.elements;
      return r[0] = t, r[2] = e, r[1] = n, r[3] = s, this;
    }
  };
  var Pr = class extends Dn {
    constructor(t, e = null) {
      super(), this.object = t, this.domElement = e, this.enabled = true, this.state = -1, this.keys = {}, this.mouseButtons = { LEFT: null, MIDDLE: null, RIGHT: null }, this.touches = { ONE: null, TWO: null };
    }
    connect(t) {
      this.domElement !== null && this.disconnect(), this.domElement = t;
    }
    disconnect() {
    }
    dispose() {
    }
    update() {
    }
  };
  function Lc(i, t, e, n) {
    let s = hp(n);
    switch (e) {
      case bc:
        return i * t;
      case Tc:
        return i * t / s.components * s.byteLength;
      case Mo:
        return i * t / s.components * s.byteLength;
      case Li:
        return i * t * 2 / s.components * s.byteLength;
      case So:
        return i * t * 2 / s.components * s.byteLength;
      case wc:
        return i * t * 3 / s.components * s.byteLength;
      case on:
        return i * t * 4 / s.components * s.byteLength;
      case bo:
        return i * t * 4 / s.components * s.byteLength;
      case Nr:
      case Ur:
        return Math.floor((i + 3) / 4) * Math.floor((t + 3) / 4) * 8;
      case Fr:
      case Or:
        return Math.floor((i + 3) / 4) * Math.floor((t + 3) / 4) * 16;
      case To:
      case Ao:
        return Math.max(i, 16) * Math.max(t, 8) / 4;
      case wo:
      case Eo:
        return Math.max(i, 8) * Math.max(t, 8) / 2;
      case Co:
      case Ro:
      case Io:
      case Lo:
        return Math.floor((i + 3) / 4) * Math.floor((t + 3) / 4) * 8;
      case Po:
      case Br:
      case Do:
        return Math.floor((i + 3) / 4) * Math.floor((t + 3) / 4) * 16;
      case No:
        return Math.floor((i + 3) / 4) * Math.floor((t + 3) / 4) * 16;
      case Uo:
        return Math.floor((i + 4) / 5) * Math.floor((t + 3) / 4) * 16;
      case Fo:
        return Math.floor((i + 4) / 5) * Math.floor((t + 4) / 5) * 16;
      case Oo:
        return Math.floor((i + 5) / 6) * Math.floor((t + 4) / 5) * 16;
      case Bo:
        return Math.floor((i + 5) / 6) * Math.floor((t + 5) / 6) * 16;
      case zo:
        return Math.floor((i + 7) / 8) * Math.floor((t + 4) / 5) * 16;
      case ko:
        return Math.floor((i + 7) / 8) * Math.floor((t + 5) / 6) * 16;
      case Vo:
        return Math.floor((i + 7) / 8) * Math.floor((t + 7) / 8) * 16;
      case Go:
        return Math.floor((i + 9) / 10) * Math.floor((t + 4) / 5) * 16;
      case Ho:
        return Math.floor((i + 9) / 10) * Math.floor((t + 5) / 6) * 16;
      case Wo:
        return Math.floor((i + 9) / 10) * Math.floor((t + 7) / 8) * 16;
      case Xo:
        return Math.floor((i + 9) / 10) * Math.floor((t + 9) / 10) * 16;
      case qo:
        return Math.floor((i + 11) / 12) * Math.floor((t + 9) / 10) * 16;
      case Yo:
        return Math.floor((i + 11) / 12) * Math.floor((t + 11) / 12) * 16;
      case $o:
      case Zo:
      case Jo:
        return Math.ceil(i / 4) * Math.ceil(t / 4) * 16;
      case Ko:
      case jo:
        return Math.ceil(i / 4) * Math.ceil(t / 4) * 8;
      case zr:
      case Qo:
        return Math.ceil(i / 4) * Math.ceil(t / 4) * 16;
    }
    throw new Error(`Unable to determine texture byte length for ${e} format.`);
  }
  function hp(i) {
    switch (i) {
      case Mn:
      case yc:
        return { byteLength: 1, components: 1 };
      case Fs:
      case vc:
      case Fn:
        return { byteLength: 2, components: 1 };
      case yo:
      case vo:
        return { byteLength: 2, components: 4 };
      case Un:
      case xo:
      case fn:
        return { byteLength: 4, components: 1 };
      case Mc:
      case Sc:
        return { byteLength: 4, components: 3 };
    }
    throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`);
  }
  typeof __THREE_DEVTOOLS__ < "u" && __THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register", { detail: { revision: "186" } }));
  typeof window < "u" && (window.__THREE__ ? Xt("WARNING: Multiple instances of Three.js being imported.") : window.__THREE__ = "186");
  function ud() {
    let i = null, t = false, e = null, n = null;
    function s(r, a) {
      n = i.requestAnimationFrame(s), e(r, a);
    }
    return { start: function() {
      t !== true && e !== null && i !== null && (n = i.requestAnimationFrame(s), t = true);
    }, stop: function() {
      i !== null && i.cancelAnimationFrame(n), t = false;
    }, setAnimationLoop: function(r) {
      e = r;
    }, setContext: function(r) {
      i = r;
    } };
  }
  function dp(i) {
    let t = /* @__PURE__ */ new WeakMap();
    function e(o, l) {
      let c = o.array, u = o.usage, p = c.byteLength, h = i.createBuffer();
      i.bindBuffer(l, h), i.bufferData(l, c, u), o.onUploadCallback();
      let m;
      if (c instanceof Float32Array) m = i.FLOAT;
      else if (typeof Float16Array < "u" && c instanceof Float16Array) m = i.HALF_FLOAT;
      else if (c instanceof Uint16Array) o.isFloat16BufferAttribute ? m = i.HALF_FLOAT : m = i.UNSIGNED_SHORT;
      else if (c instanceof Int16Array) m = i.SHORT;
      else if (c instanceof Uint32Array) m = i.UNSIGNED_INT;
      else if (c instanceof Int32Array) m = i.INT;
      else if (c instanceof Int8Array) m = i.BYTE;
      else if (c instanceof Uint8Array) m = i.UNSIGNED_BYTE;
      else if (c instanceof Uint8ClampedArray) m = i.UNSIGNED_BYTE;
      else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: " + c);
      return { buffer: h, type: m, bytesPerElement: c.BYTES_PER_ELEMENT, version: o.version, size: p };
    }
    function n(o, l, c) {
      let u = l.array, p = l.updateRanges;
      if (i.bindBuffer(c, o), p.length === 0) i.bufferSubData(c, 0, u);
      else {
        p.sort((m, _) => m.start - _.start);
        let h = 0;
        for (let m = 1; m < p.length; m++) {
          let _ = p[h], y = p[m];
          y.start <= _.start + _.count + 1 ? _.count = Math.max(_.count, y.start + y.count - _.start) : (++h, p[h] = y);
        }
        p.length = h + 1;
        for (let m = 0, _ = p.length; m < _; m++) {
          let y = p[m];
          i.bufferSubData(c, y.start * u.BYTES_PER_ELEMENT, u, y.start, y.count);
        }
        l.clearUpdateRanges();
      }
      l.onUploadCallback();
    }
    function s(o) {
      return o.isInterleavedBufferAttribute && (o = o.data), t.get(o);
    }
    function r(o) {
      o.isInterleavedBufferAttribute && (o = o.data);
      let l = t.get(o);
      l && (i.deleteBuffer(l.buffer), t.delete(o));
    }
    function a(o, l) {
      if (o.isInterleavedBufferAttribute && (o = o.data), o.isGLBufferAttribute) {
        let u = t.get(o);
        (!u || u.version < o.version) && t.set(o, { buffer: o.buffer, type: o.type, bytesPerElement: o.elementSize, version: o.version });
        return;
      }
      let c = t.get(o);
      if (c === void 0) t.set(o, e(o, l));
      else if (c.version < o.version) {
        if (c.size !== o.array.byteLength) throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");
        n(c.buffer, o, l), c.version = o.version;
      }
    }
    return { get: s, remove: r, update: a };
  }
  var fp = `#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`, pp = `#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`, mp = `#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`, gp = `#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`, _p = `#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`, xp = `#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`, yp = `#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT )
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN )
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`, vp = `#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`, Mp = `#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`, Sp = `#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`, bp = `vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`, wp = `vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`, Tp = `float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`, Ep = `#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`, Ap = `#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`, Cp = `#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`, Rp = `#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`, Pp = `#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`, Ip = `#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`, Lp = `#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`, Dp = `#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`, Np = `#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`, Up = `#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`, Fp = `#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`, Op = `#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`, Bp = `vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`, zp = `#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`, kp = `#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`, Vp = `#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`, Gp = `#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`, Hp = "gl_FragColor = linearToOutputTexel( gl_FragColor );", Wp = `vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`, Xp = `#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`, qp = `#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`, Yp = `#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`, $p = `#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS

		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`, Zp = `#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`, Jp = `#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`, Kp = `#ifdef USE_FOG
	varying float vFogDepth;
#endif`, jp = `#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`, Qp = `#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`, tm = `#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`, em = `#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`, nm = `LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`, im = `varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`, sm = `uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`, rm = `#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureCubeUV( envMap, envMapRotation * retroVec, roughness );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_CUBE_UV
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`, am = `ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`, om = `varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`, lm = `BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`, cm = `varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`, hm = `PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`, um = `uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN

 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );

 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );

 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );

 		irradiance *= sheenEnergyComp;

 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`, dm = `
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#ifdef USE_LIGHT_PROBES_GRID
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		irradiance += getLightProbeGridIrradiance( probeWorldPos, probeWorldNormal );
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`, fm = `#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`, pm = `#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`, mm = `#ifdef USE_LIGHT_PROBES_GRID
uniform highp sampler3D probesSH;
uniform vec3 probesMin;
uniform vec3 probesMax;
uniform vec3 probesResolution;
vec3 getLightProbeGridIrradiance( vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 resMinusOne = res - 1.0;
	vec3 probeSpacing = gridRange / resMinusOne;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.0, 1.0 );
	uvw = uvw * resMinusOne / res + 0.5 / res;
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`, gm = `#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`, _m = `#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`, xm = `#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`, ym = `#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`, vm = `#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`, Mm = `#ifdef USE_MAP
	uniform sampler2D map;
#endif`, Sm = `#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`, bm = `#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`, wm = `float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`, Tm = `#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`, Em = `#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`, Am = `#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`, Cm = `#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`, Rm = `#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`, Pm = `#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`, Im = `float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`, Lm = `#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`, Dm = `#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`, Nm = `#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`, Um = `#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`, Fm = `#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`, Om = `#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`, Bm = `#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`, zm = `#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`, km = `#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`, Vm = `#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`, Gm = `vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER

		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {

	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`, Hm = `#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`, Wm = `vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`, Xm = `#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`, qm = `#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`, Ym = `float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`, $m = `#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`, Zm = `#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			shadowCoord.z += shadowBias;
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				float radius = shadowRadius * texelSize.x;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif

				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float dp = ( shadowCameraNear * ( shadowCameraFar - viewSpaceZ ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp -= shadowBias;
			#else
				float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp += shadowBias;
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			vec2 sample0 = vogelDiskSample( 0, 5, phi );
			vec2 sample1 = vogelDiskSample( 1, 5, phi );
			vec2 sample2 = vogelDiskSample( 2, 5, phi );
			vec2 sample3 = vogelDiskSample( 3, 5, phi );
			vec2 sample4 = vogelDiskSample( 4, 5, phi );
			shadow = (
				texture( shadowMap, vec4( bd3D + ( tangent * sample0.x + bitangent * sample0.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample1.x + bitangent * sample1.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample2.x + bitangent * sample2.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample3.x + bitangent * sample3.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample4.x + bitangent * sample4.y ) * texelSize, dp ) )
			) * 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`, Jm = `#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`, Km = `#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`, jm = `float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`, Qm = `#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`, tg = `#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`, eg = `#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`, ng = `#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`, ig = `float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`, sg = `#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`, rg = `#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`, ag = `#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`, og = `#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`, lg = `#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`, cg = `#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`, hg = `#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`, ug = `#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`, dg = `#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`, fg = `varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`, pg = `uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`, mg = `varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`, gg = `#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`, _g = `varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`, xg = `uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`, yg = `#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`, vg = `#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`, Mg = `#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`, Sg = `#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`, bg = `varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`, wg = `uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`, Tg = `uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`, Eg = `uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`, Ag = `#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`, Cg = `uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`, Rg = `#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`, Pg = `#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`, Ig = `#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`, Lg = `#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`, Dg = `#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`, Ng = `#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`, Ug = `#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`, Fg = `#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`, Og = `#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`, Bg = `#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN

		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;

 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`, zg = `#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`, kg = `#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`, Vg = `uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`, Gg = `uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`, Hg = `#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`, Wg = `uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`, Xg = `uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`, qg = `uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`, te = { alphahash_fragment: fp, alphahash_pars_fragment: pp, alphamap_fragment: mp, alphamap_pars_fragment: gp, alphatest_fragment: _p, alphatest_pars_fragment: xp, aomap_fragment: yp, aomap_pars_fragment: vp, batching_pars_vertex: Mp, batching_vertex: Sp, begin_vertex: bp, beginnormal_vertex: wp, bsdfs: Tp, iridescence_fragment: Ep, bumpmap_pars_fragment: Ap, clipping_planes_fragment: Cp, clipping_planes_pars_fragment: Rp, clipping_planes_pars_vertex: Pp, clipping_planes_vertex: Ip, color_fragment: Lp, color_pars_fragment: Dp, color_pars_vertex: Np, color_vertex: Up, common: Fp, cube_uv_reflection_fragment: Op, defaultnormal_vertex: Bp, displacementmap_pars_vertex: zp, displacementmap_vertex: kp, emissivemap_fragment: Vp, emissivemap_pars_fragment: Gp, colorspace_fragment: Hp, colorspace_pars_fragment: Wp, envmap_fragment: Xp, envmap_common_pars_fragment: qp, envmap_pars_fragment: Yp, envmap_pars_vertex: $p, envmap_physical_pars_fragment: rm, envmap_vertex: Zp, fog_vertex: Jp, fog_pars_vertex: Kp, fog_fragment: jp, fog_pars_fragment: Qp, gradientmap_pars_fragment: tm, lightmap_pars_fragment: em, lights_lambert_fragment: nm, lights_lambert_pars_fragment: im, lights_pars_begin: sm, lights_toon_fragment: am, lights_toon_pars_fragment: om, lights_phong_fragment: lm, lights_phong_pars_fragment: cm, lights_physical_fragment: hm, lights_physical_pars_fragment: um, lights_fragment_begin: dm, lights_fragment_maps: fm, lights_fragment_end: pm, lightprobes_pars_fragment: mm, logdepthbuf_fragment: gm, logdepthbuf_pars_fragment: _m, logdepthbuf_pars_vertex: xm, logdepthbuf_vertex: ym, map_fragment: vm, map_pars_fragment: Mm, map_particle_fragment: Sm, map_particle_pars_fragment: bm, metalnessmap_fragment: wm, metalnessmap_pars_fragment: Tm, morphinstance_vertex: Em, morphcolor_vertex: Am, morphnormal_vertex: Cm, morphtarget_pars_vertex: Rm, morphtarget_vertex: Pm, normal_fragment_begin: Im, normal_fragment_maps: Lm, normal_pars_fragment: Dm, normal_pars_vertex: Nm, normal_vertex: Um, normalmap_pars_fragment: Fm, clearcoat_normal_fragment_begin: Om, clearcoat_normal_fragment_maps: Bm, clearcoat_pars_fragment: zm, iridescence_pars_fragment: km, opaque_fragment: Vm, packing: Gm, premultiplied_alpha_fragment: Hm, project_vertex: Wm, dithering_fragment: Xm, dithering_pars_fragment: qm, roughnessmap_fragment: Ym, roughnessmap_pars_fragment: $m, shadowmap_pars_fragment: Zm, shadowmap_pars_vertex: Jm, shadowmap_vertex: Km, shadowmask_pars_fragment: jm, skinbase_vertex: Qm, skinning_pars_vertex: tg, skinning_vertex: eg, skinnormal_vertex: ng, specularmap_fragment: ig, specularmap_pars_fragment: sg, tonemapping_fragment: rg, tonemapping_pars_fragment: ag, transmission_fragment: og, transmission_pars_fragment: lg, uv_pars_fragment: cg, uv_pars_vertex: hg, uv_vertex: ug, worldpos_vertex: dg, background_vert: fg, background_frag: pg, backgroundCube_vert: mg, backgroundCube_frag: gg, cube_vert: _g, cube_frag: xg, depth_vert: yg, depth_frag: vg, distance_vert: Mg, distance_frag: Sg, equirect_vert: bg, equirect_frag: wg, linedashed_vert: Tg, linedashed_frag: Eg, meshbasic_vert: Ag, meshbasic_frag: Cg, meshlambert_vert: Rg, meshlambert_frag: Pg, meshmatcap_vert: Ig, meshmatcap_frag: Lg, meshnormal_vert: Dg, meshnormal_frag: Ng, meshphong_vert: Ug, meshphong_frag: Fg, meshphysical_vert: Og, meshphysical_frag: Bg, meshtoon_vert: zg, meshtoon_frag: kg, points_vert: Vg, points_frag: Gg, shadow_vert: Hg, shadow_frag: Wg, sprite_vert: Xg, sprite_frag: qg }, Ct = { common: { diffuse: { value: new ie(16777215) }, opacity: { value: 1 }, map: { value: null }, mapTransform: { value: new Zt() }, alphaMap: { value: null }, alphaMapTransform: { value: new Zt() }, alphaTest: { value: 0 } }, specularmap: { specularMap: { value: null }, specularMapTransform: { value: new Zt() } }, envmap: { envMap: { value: null }, envMapRotation: { value: new Zt() }, reflectivity: { value: 1 }, ior: { value: 1.5 }, refractionRatio: { value: 0.98 }, dfgLUT: { value: null } }, aomap: { aoMap: { value: null }, aoMapIntensity: { value: 1 }, aoMapTransform: { value: new Zt() } }, lightmap: { lightMap: { value: null }, lightMapIntensity: { value: 1 }, lightMapTransform: { value: new Zt() } }, bumpmap: { bumpMap: { value: null }, bumpMapTransform: { value: new Zt() }, bumpScale: { value: 1 } }, normalmap: { normalMap: { value: null }, normalMapTransform: { value: new Zt() }, normalScale: { value: new $t(1, 1) } }, displacementmap: { displacementMap: { value: null }, displacementMapTransform: { value: new Zt() }, displacementScale: { value: 1 }, displacementBias: { value: 0 } }, emissivemap: { emissiveMap: { value: null }, emissiveMapTransform: { value: new Zt() } }, metalnessmap: { metalnessMap: { value: null }, metalnessMapTransform: { value: new Zt() } }, roughnessmap: { roughnessMap: { value: null }, roughnessMapTransform: { value: new Zt() } }, gradientmap: { gradientMap: { value: null } }, fog: { fogDensity: { value: 25e-5 }, fogNear: { value: 1 }, fogFar: { value: 2e3 }, fogColor: { value: new ie(16777215) } }, lights: { ambientLightColor: { value: [] }, lightProbe: { value: [] }, sunLights: { value: [], properties: { direction: {}, color: {} } }, sunLightShadows: { value: [], properties: { shadowIntensity: 1, shadowBias: {}, shadowNormalBias: {}, shadowRadius: {}, shadowMapSize: {} } }, sunShadowMatrix: { value: [] }, sunShadowCascade: { value: [] }, directionalLights: { value: [], properties: { direction: {}, color: {} } }, directionalLightShadows: { value: [], properties: { shadowIntensity: 1, shadowBias: {}, shadowNormalBias: {}, shadowRadius: {}, shadowMapSize: {} } }, directionalShadowMatrix: { value: [] }, spotLights: { value: [], properties: { color: {}, position: {}, direction: {}, distance: {}, coneCos: {}, penumbraCos: {}, decay: {} } }, spotLightShadows: { value: [], properties: { shadowIntensity: 1, shadowBias: {}, shadowNormalBias: {}, shadowRadius: {}, shadowMapSize: {} } }, spotLightMap: { value: [] }, spotLightMatrix: { value: [] }, pointLights: { value: [], properties: { color: {}, position: {}, decay: {}, distance: {} } }, pointLightShadows: { value: [], properties: { shadowIntensity: 1, shadowBias: {}, shadowNormalBias: {}, shadowRadius: {}, shadowMapSize: {}, shadowCameraNear: {}, shadowCameraFar: {} } }, pointShadowMatrix: { value: [] }, hemisphereLights: { value: [], properties: { direction: {}, skyColor: {}, groundColor: {} } }, rectAreaLights: { value: [], properties: { color: {}, position: {}, width: {}, height: {} } }, ltc_1: { value: null }, ltc_2: { value: null }, probesSH: { value: null }, probesMin: { value: new U() }, probesMax: { value: new U() }, probesResolution: { value: new U() } }, points: { diffuse: { value: new ie(16777215) }, opacity: { value: 1 }, size: { value: 1 }, scale: { value: 1 }, map: { value: null }, alphaMap: { value: null }, alphaMapTransform: { value: new Zt() }, alphaTest: { value: 0 }, uvTransform: { value: new Zt() } }, sprite: { diffuse: { value: new ie(16777215) }, opacity: { value: 1 }, center: { value: new $t(0.5, 0.5) }, rotation: { value: 0 }, map: { value: null }, mapTransform: { value: new Zt() }, alphaMap: { value: null }, alphaMapTransform: { value: new Zt() }, alphaTest: { value: 0 } } }, Yn = { basic: { uniforms: Qe([Ct.common, Ct.specularmap, Ct.envmap, Ct.aomap, Ct.lightmap, Ct.fog]), vertexShader: te.meshbasic_vert, fragmentShader: te.meshbasic_frag }, lambert: { uniforms: Qe([Ct.common, Ct.specularmap, Ct.envmap, Ct.aomap, Ct.lightmap, Ct.emissivemap, Ct.bumpmap, Ct.normalmap, Ct.displacementmap, Ct.fog, Ct.lights, { emissive: { value: new ie(0) }, envMapIntensity: { value: 1 } }]), vertexShader: te.meshlambert_vert, fragmentShader: te.meshlambert_frag }, phong: { uniforms: Qe([Ct.common, Ct.specularmap, Ct.envmap, Ct.aomap, Ct.lightmap, Ct.emissivemap, Ct.bumpmap, Ct.normalmap, Ct.displacementmap, Ct.fog, Ct.lights, { emissive: { value: new ie(0) }, specular: { value: new ie(1118481) }, shininess: { value: 30 }, envMapIntensity: { value: 1 } }]), vertexShader: te.meshphong_vert, fragmentShader: te.meshphong_frag }, standard: { uniforms: Qe([Ct.common, Ct.envmap, Ct.aomap, Ct.lightmap, Ct.emissivemap, Ct.bumpmap, Ct.normalmap, Ct.displacementmap, Ct.roughnessmap, Ct.metalnessmap, Ct.fog, Ct.lights, { emissive: { value: new ie(0) }, roughness: { value: 1 }, metalness: { value: 0 }, envMapIntensity: { value: 1 } }]), vertexShader: te.meshphysical_vert, fragmentShader: te.meshphysical_frag }, toon: { uniforms: Qe([Ct.common, Ct.aomap, Ct.lightmap, Ct.emissivemap, Ct.bumpmap, Ct.normalmap, Ct.displacementmap, Ct.gradientmap, Ct.fog, Ct.lights, { emissive: { value: new ie(0) } }]), vertexShader: te.meshtoon_vert, fragmentShader: te.meshtoon_frag }, matcap: { uniforms: Qe([Ct.common, Ct.bumpmap, Ct.normalmap, Ct.displacementmap, Ct.fog, { matcap: { value: null } }]), vertexShader: te.meshmatcap_vert, fragmentShader: te.meshmatcap_frag }, points: { uniforms: Qe([Ct.points, Ct.fog]), vertexShader: te.points_vert, fragmentShader: te.points_frag }, dashed: { uniforms: Qe([Ct.common, Ct.fog, { scale: { value: 1 }, dashSize: { value: 1 }, totalSize: { value: 2 } }]), vertexShader: te.linedashed_vert, fragmentShader: te.linedashed_frag }, depth: { uniforms: Qe([Ct.common, Ct.displacementmap]), vertexShader: te.depth_vert, fragmentShader: te.depth_frag }, normal: { uniforms: Qe([Ct.common, Ct.bumpmap, Ct.normalmap, Ct.displacementmap, { opacity: { value: 1 } }]), vertexShader: te.meshnormal_vert, fragmentShader: te.meshnormal_frag }, sprite: { uniforms: Qe([Ct.sprite, Ct.fog]), vertexShader: te.sprite_vert, fragmentShader: te.sprite_frag }, background: { uniforms: { uvTransform: { value: new Zt() }, t2D: { value: null }, backgroundIntensity: { value: 1 } }, vertexShader: te.background_vert, fragmentShader: te.background_frag }, backgroundCube: { uniforms: { envMap: { value: null }, backgroundBlurriness: { value: 0 }, backgroundIntensity: { value: 1 }, backgroundRotation: { value: new Zt() } }, vertexShader: te.backgroundCube_vert, fragmentShader: te.backgroundCube_frag }, cube: { uniforms: { tCube: { value: null }, tFlip: { value: -1 }, opacity: { value: 1 } }, vertexShader: te.cube_vert, fragmentShader: te.cube_frag }, equirect: { uniforms: { tEquirect: { value: null } }, vertexShader: te.equirect_vert, fragmentShader: te.equirect_frag }, distance: { uniforms: Qe([Ct.common, Ct.displacementmap, { referencePosition: { value: new U() }, nearDistance: { value: 1 }, farDistance: { value: 1e3 } }]), vertexShader: te.distance_vert, fragmentShader: te.distance_frag }, shadow: { uniforms: Qe([Ct.lights, Ct.fog, { color: { value: new ie(0) }, opacity: { value: 1 } }]), vertexShader: te.shadow_vert, fragmentShader: te.shadow_frag } };
  Yn.physical = { uniforms: Qe([Yn.standard.uniforms, { clearcoat: { value: 0 }, clearcoatMap: { value: null }, clearcoatMapTransform: { value: new Zt() }, clearcoatNormalMap: { value: null }, clearcoatNormalMapTransform: { value: new Zt() }, clearcoatNormalScale: { value: new $t(1, 1) }, clearcoatRoughness: { value: 0 }, clearcoatRoughnessMap: { value: null }, clearcoatRoughnessMapTransform: { value: new Zt() }, dispersion: { value: 0 }, retroreflectivity: { value: 0 }, iridescence: { value: 0 }, iridescenceMap: { value: null }, iridescenceMapTransform: { value: new Zt() }, iridescenceIOR: { value: 1.3 }, iridescenceThicknessMinimum: { value: 100 }, iridescenceThicknessMaximum: { value: 400 }, iridescenceThicknessMap: { value: null }, iridescenceThicknessMapTransform: { value: new Zt() }, sheen: { value: 0 }, sheenColor: { value: new ie(0) }, sheenColorMap: { value: null }, sheenColorMapTransform: { value: new Zt() }, sheenRoughness: { value: 1 }, sheenRoughnessMap: { value: null }, sheenRoughnessMapTransform: { value: new Zt() }, transmission: { value: 0 }, transmissionMap: { value: null }, transmissionMapTransform: { value: new Zt() }, transmissionSamplerSize: { value: new $t() }, transmissionSamplerMap: { value: null }, thickness: { value: 0 }, thicknessMap: { value: null }, thicknessMapTransform: { value: new Zt() }, attenuationDistance: { value: 0 }, attenuationColor: { value: new ie(0) }, specularColor: { value: new ie(1, 1, 1) }, specularColorMap: { value: null }, specularColorMapTransform: { value: new Zt() }, specularIntensity: { value: 1 }, specularIntensityMap: { value: null }, specularIntensityMapTransform: { value: new Zt() }, anisotropyVector: { value: new $t() }, anisotropyMap: { value: null }, anisotropyMapTransform: { value: new Zt() } }]), vertexShader: te.meshphysical_vert, fragmentShader: te.meshphysical_frag };
  var nl = { r: 0, b: 0, g: 0 }, Yg = new Ht(), dd = new Zt();
  dd.set(-1, 0, 0, 0, 1, 0, 0, 0, 1);
  function $g(i, t, e, n, s, r) {
    let a = new ie(0), o = s === true ? 0 : 1, l, c, u = null, p = 0, h = null;
    function m(x) {
      let L = x.isScene === true ? x.background : null;
      if (L && L.isTexture) {
        let w = x.backgroundBlurriness > 0;
        L = t.get(L, w);
      }
      return L;
    }
    function _(x) {
      let L = false, w = m(x);
      w === null ? g(a, o) : w && w.isColor && (g(w, 1), L = true);
      let E = i.xr.getEnvironmentBlendMode();
      E === "additive" ? e.buffers.color.setClear(0, 0, 0, 1, r) : E === "alpha-blend" && e.buffers.color.setClear(0, 0, 0, 0, r), (i.autoClear || L) && (e.buffers.depth.setTest(true), e.buffers.depth.setMask(true), e.buffers.color.setMask(true), i.clear(i.autoClearColor, i.autoClearDepth, i.autoClearStencil));
    }
    function y(x, L) {
      let w = m(L);
      w && (w.isCubeTexture || w.mapping === Lr) ? (c === void 0 && (c = new Ne(new Ps(1, 1, 1), new Ue({ name: "BackgroundCubeMaterial", uniforms: Qi(Yn.backgroundCube.uniforms), vertexShader: Yn.backgroundCube.vertexShader, fragmentShader: Yn.backgroundCube.fragmentShader, side: an, depthTest: false, depthWrite: false, fog: false, allowOverride: false })), c.geometry.deleteAttribute("normal"), c.geometry.deleteAttribute("uv"), c.onBeforeRender = function(E, T, D) {
        this.matrixWorld.copyPosition(D.matrixWorld);
      }, Object.defineProperty(c.material, "envMap", { get: function() {
        return this.uniforms.envMap.value;
      } }), n.update(c)), c.material.uniforms.envMap.value = w, c.material.uniforms.backgroundBlurriness.value = L.backgroundBlurriness, c.material.uniforms.backgroundIntensity.value = L.backgroundIntensity, c.material.uniforms.backgroundRotation.value.setFromMatrix4(Yg.makeRotationFromEuler(L.backgroundRotation)).transpose(), w.isCubeTexture && w.isRenderTargetTexture === false && c.material.uniforms.backgroundRotation.value.premultiply(dd), c.material.toneMapped = se.getTransfer(w.colorSpace) !== he, (u !== w || p !== w.version || h !== i.toneMapping) && (c.material.needsUpdate = true, u = w, p = w.version, h = i.toneMapping), c.layers.enableAll(), x.unshift(c, c.geometry, c.material, 0, 0, null)) : w && w.isTexture && (l === void 0 && (l = new Ne(new Ar(2, 2), new Ue({ name: "BackgroundMaterial", uniforms: Qi(Yn.background.uniforms), vertexShader: Yn.background.vertexShader, fragmentShader: Yn.background.fragmentShader, side: Ci, depthTest: false, depthWrite: false, fog: false, allowOverride: false })), l.geometry.deleteAttribute("normal"), Object.defineProperty(l.material, "map", { get: function() {
        return this.uniforms.t2D.value;
      } }), n.update(l)), l.material.uniforms.t2D.value = w, l.material.uniforms.backgroundIntensity.value = L.backgroundIntensity, l.material.toneMapped = se.getTransfer(w.colorSpace) !== he, w.matrixAutoUpdate === true && w.updateMatrix(), l.material.uniforms.uvTransform.value.copy(w.matrix), (u !== w || p !== w.version || h !== i.toneMapping) && (l.material.needsUpdate = true, u = w, p = w.version, h = i.toneMapping), l.layers.enableAll(), x.unshift(l, l.geometry, l.material, 0, 0, null));
    }
    function g(x, L) {
      x.getRGB(nl, Rc(i)), e.buffers.color.setClear(nl.r, nl.g, nl.b, L, r);
    }
    function d() {
      c !== void 0 && (c.geometry.dispose(), c.material.dispose(), c = void 0), l !== void 0 && (l.geometry.dispose(), l.material.dispose(), l = void 0);
    }
    return { getClearColor: function() {
      return a;
    }, setClearColor: function(x, L = 1) {
      a.set(x), o = L, g(a, o);
    }, getClearAlpha: function() {
      return o;
    }, setClearAlpha: function(x) {
      o = x, g(a, o);
    }, render: _, addToRenderList: y, dispose: d };
  }
  function Zg(i, t) {
    let e = i.getParameter(i.MAX_VERTEX_ATTRIBS), n = {}, s = h(null), r = s, a = false;
    function o(N, G, V, P, H) {
      let Q = false, j = p(N, P, V, G);
      r !== j && (r = j, c(r.object)), Q = m(N, P, V, H), Q && _(N, P, V, H), H !== null && t.update(H, i.ELEMENT_ARRAY_BUFFER), (Q || a) && (a = false, w(N, G, V, P), H !== null && i.bindBuffer(i.ELEMENT_ARRAY_BUFFER, t.get(H).buffer));
    }
    function l() {
      return i.createVertexArray();
    }
    function c(N) {
      return i.bindVertexArray(N);
    }
    function u(N) {
      return i.deleteVertexArray(N);
    }
    function p(N, G, V, P) {
      let H = P.wireframe === true, Q = n[G.id];
      Q === void 0 && (Q = {}, n[G.id] = Q);
      let j = N.isInstancedMesh === true ? N.id : 0, ct = Q[j];
      ct === void 0 && (ct = {}, Q[j] = ct);
      let Z = ct[V.id];
      Z === void 0 && (Z = {}, ct[V.id] = Z);
      let rt = Z[H];
      return rt === void 0 && (rt = h(l()), Z[H] = rt), rt;
    }
    function h(N) {
      let G = [], V = [], P = [];
      for (let H = 0; H < e; H++) G[H] = 0, V[H] = 0, P[H] = 0;
      return { geometry: null, program: null, wireframe: false, newAttributes: G, enabledAttributes: V, attributeDivisors: P, object: N, attributes: {}, index: null };
    }
    function m(N, G, V, P) {
      let H = r.attributes, Q = G.attributes, j = 0, ct = V.getAttributes();
      for (let Z in ct) if (ct[Z].location >= 0) {
        let ut = H[Z], Bt = Q[Z];
        if (Bt === void 0 && (Z === "instanceMatrix" && N.instanceMatrix && (Bt = N.instanceMatrix), Z === "instanceColor" && N.instanceColor && (Bt = N.instanceColor)), ut === void 0 || ut.attribute !== Bt || Bt && ut.data !== Bt.data) return true;
        j++;
      }
      return r.attributesNum !== j || r.index !== P;
    }
    function _(N, G, V, P) {
      let H = {}, Q = G.attributes, j = 0, ct = V.getAttributes();
      for (let Z in ct) if (ct[Z].location >= 0) {
        let ut = Q[Z];
        ut === void 0 && (Z === "instanceMatrix" && N.instanceMatrix && (ut = N.instanceMatrix), Z === "instanceColor" && N.instanceColor && (ut = N.instanceColor));
        let Bt = {};
        Bt.attribute = ut, ut && ut.data && (Bt.data = ut.data), H[Z] = Bt, j++;
      }
      r.attributes = H, r.attributesNum = j, r.index = P;
    }
    function y() {
      let N = r.newAttributes;
      for (let G = 0, V = N.length; G < V; G++) N[G] = 0;
    }
    function g(N) {
      d(N, 0);
    }
    function d(N, G) {
      let V = r.newAttributes, P = r.enabledAttributes, H = r.attributeDivisors;
      V[N] = 1, P[N] === 0 && (i.enableVertexAttribArray(N), P[N] = 1), H[N] !== G && (i.vertexAttribDivisor(N, G), H[N] = G);
    }
    function x() {
      let N = r.newAttributes, G = r.enabledAttributes;
      for (let V = 0, P = G.length; V < P; V++) G[V] !== N[V] && (i.disableVertexAttribArray(V), G[V] = 0);
    }
    function L(N, G, V, P, H, Q, j) {
      j === true ? i.vertexAttribIPointer(N, G, V, H, Q) : i.vertexAttribPointer(N, G, V, P, H, Q);
    }
    function w(N, G, V, P) {
      y();
      let H = P.attributes, Q = V.getAttributes(), j = G.defaultAttributeValues;
      for (let ct in Q) {
        let Z = Q[ct];
        if (Z.location >= 0) {
          let rt = H[ct];
          if (rt === void 0 && (ct === "instanceMatrix" && N.instanceMatrix && (rt = N.instanceMatrix), ct === "instanceColor" && N.instanceColor && (rt = N.instanceColor)), rt !== void 0) {
            let ut = rt.normalized, Bt = rt.itemSize, Tt = t.get(rt);
            if (Tt === void 0) continue;
            let jt = Tt.buffer, qt = Tt.type, Kt = Tt.bytesPerElement, tt = qt === i.INT || qt === i.UNSIGNED_INT || rt.gpuType === xo;
            if (rt.isInterleavedBufferAttribute) {
              let at = rt.data, Rt = at.stride, Wt = rt.offset;
              if (at.isInstancedInterleavedBuffer) {
                for (let Pt = 0; Pt < Z.locationSize; Pt++) d(Z.location + Pt, at.meshPerAttribute);
                N.isInstancedMesh !== true && P._maxInstanceCount === void 0 && (P._maxInstanceCount = at.meshPerAttribute * at.count);
              } else for (let Pt = 0; Pt < Z.locationSize; Pt++) g(Z.location + Pt);
              i.bindBuffer(i.ARRAY_BUFFER, jt);
              for (let Pt = 0; Pt < Z.locationSize; Pt++) L(Z.location + Pt, Bt / Z.locationSize, qt, ut, Rt * Kt, (Wt + Bt / Z.locationSize * Pt) * Kt, tt);
            } else {
              if (rt.isInstancedBufferAttribute) {
                for (let at = 0; at < Z.locationSize; at++) d(Z.location + at, rt.meshPerAttribute);
                N.isInstancedMesh !== true && P._maxInstanceCount === void 0 && (P._maxInstanceCount = rt.meshPerAttribute * rt.count);
              } else for (let at = 0; at < Z.locationSize; at++) g(Z.location + at);
              i.bindBuffer(i.ARRAY_BUFFER, jt);
              for (let at = 0; at < Z.locationSize; at++) L(Z.location + at, Bt / Z.locationSize, qt, ut, Bt * Kt, Bt / Z.locationSize * at * Kt, tt);
            }
          } else if (j !== void 0) {
            let ut = j[ct];
            if (ut !== void 0) switch (ut.length) {
              case 2:
                i.vertexAttrib2fv(Z.location, ut);
                break;
              case 3:
                i.vertexAttrib3fv(Z.location, ut);
                break;
              case 4:
                i.vertexAttrib4fv(Z.location, ut);
                break;
              default:
                i.vertexAttrib1fv(Z.location, ut);
            }
          }
        }
      }
      x();
    }
    function E() {
      A();
      for (let N in n) {
        let G = n[N];
        for (let V in G) {
          let P = G[V];
          for (let H in P) {
            let Q = P[H];
            for (let j in Q) u(Q[j].object), delete Q[j];
            delete P[H];
          }
        }
        delete n[N];
      }
    }
    function T(N) {
      if (n[N.id] === void 0) return;
      let G = n[N.id];
      for (let V in G) {
        let P = G[V];
        for (let H in P) {
          let Q = P[H];
          for (let j in Q) u(Q[j].object), delete Q[j];
          delete P[H];
        }
      }
      delete n[N.id];
    }
    function D(N) {
      for (let G in n) {
        let V = n[G];
        for (let P in V) {
          let H = V[P];
          if (H[N.id] === void 0) continue;
          let Q = H[N.id];
          for (let j in Q) u(Q[j].object), delete Q[j];
          delete H[N.id];
        }
      }
    }
    function v(N) {
      for (let G in n) {
        let V = n[G], P = N.isInstancedMesh === true ? N.id : 0, H = V[P];
        if (H !== void 0) {
          for (let Q in H) {
            let j = H[Q];
            for (let ct in j) u(j[ct].object), delete j[ct];
            delete H[Q];
          }
          delete V[P], Object.keys(V).length === 0 && delete n[G];
        }
      }
    }
    function A() {
      F(), a = true, r !== s && (r = s, c(r.object));
    }
    function F() {
      s.geometry = null, s.program = null, s.wireframe = false;
    }
    return { setup: o, reset: A, resetDefaultState: F, dispose: E, releaseStatesOfGeometry: T, releaseStatesOfObject: v, releaseStatesOfProgram: D, initAttributes: y, enableAttribute: g, disableUnusedAttributes: x };
  }
  function Jg(i, t, e) {
    let n;
    function s(l) {
      n = l;
    }
    function r(l, c) {
      i.drawArrays(n, l, c), e.update(c, n, 1);
    }
    function a(l, c, u) {
      u !== 0 && (i.drawArraysInstanced(n, l, c, u), e.update(c, n, u));
    }
    function o(l, c, u) {
      if (u === 0) return;
      t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n, l, 0, c, 0, u);
      let h = 0;
      for (let m = 0; m < u; m++) h += c[m];
      e.update(h, n, 1);
    }
    this.setMode = s, this.render = r, this.renderInstances = a, this.renderMultiDraw = o;
  }
  function Kg(i, t, e, n) {
    let s;
    function r() {
      if (s !== void 0) return s;
      if (t.has("EXT_texture_filter_anisotropic") === true) {
        let D = t.get("EXT_texture_filter_anisotropic");
        s = i.getParameter(D.MAX_TEXTURE_MAX_ANISOTROPY_EXT);
      } else s = 0;
      return s;
    }
    function a(D) {
      return !(D !== on && n.convert(D) !== i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT));
    }
    function o(D) {
      let v = D === Fn && (t.has("EXT_color_buffer_half_float") || t.has("EXT_color_buffer_float"));
      return !(D !== Mn && D !== fn && !v && n.convert(D) !== i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE));
    }
    function l(D) {
      if (D === "highp") {
        if (i.getShaderPrecisionFormat(i.VERTEX_SHADER, i.HIGH_FLOAT).precision > 0 && i.getShaderPrecisionFormat(i.FRAGMENT_SHADER, i.HIGH_FLOAT).precision > 0) return "highp";
        D = "mediump";
      }
      return D === "mediump" && i.getShaderPrecisionFormat(i.VERTEX_SHADER, i.MEDIUM_FLOAT).precision > 0 && i.getShaderPrecisionFormat(i.FRAGMENT_SHADER, i.MEDIUM_FLOAT).precision > 0 ? "mediump" : "lowp";
    }
    let c = e.precision !== void 0 ? e.precision : "highp", u = l(c);
    u !== c && (Xt("WebGLRenderer:", c, "not supported, using", u, "instead."), c = u);
    let p = e.logarithmicDepthBuffer === true, h = e.reversedDepthBuffer === true && t.has("EXT_clip_control");
    e.reversedDepthBuffer === true && h === false && Xt("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.");
    let m = i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS), _ = i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS), y = i.getParameter(i.MAX_TEXTURE_SIZE), g = i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE), d = i.getParameter(i.MAX_VERTEX_ATTRIBS), x = i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS), L = i.getParameter(i.MAX_VARYING_VECTORS), w = i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS), E = i.getParameter(i.MAX_SAMPLES), T = i.getParameter(i.SAMPLES);
    return { isWebGL2: true, getMaxAnisotropy: r, getMaxPrecision: l, textureFormatReadable: a, textureTypeReadable: o, precision: c, logarithmicDepthBuffer: p, reversedDepthBuffer: h, maxTextures: m, maxVertexTextures: _, maxTextureSize: y, maxCubemapSize: g, maxAttributes: d, maxVertexUniforms: x, maxVaryings: L, maxFragmentUniforms: w, maxSamples: E, samples: T };
  }
  function jg(i) {
    let t = this, e = null, n = 0, s = false, r = false, a = new yn(), o = new Zt(), l = { value: null, needsUpdate: false };
    this.uniform = l, this.numPlanes = 0, this.numIntersection = 0, this.init = function(p, h) {
      let m = p.length !== 0 || h || n !== 0 || s;
      return s = h, n = p.length, m;
    }, this.beginShadows = function() {
      r = true, u(null);
    }, this.endShadows = function() {
      r = false;
    }, this.setGlobalState = function(p, h) {
      e = u(p, h, 0);
    }, this.setState = function(p, h, m) {
      let _ = p.clippingPlanes, y = p.clipIntersection, g = p.clipShadows, d = i.get(p);
      if (!s || _ === null || _.length === 0 || r && !g) r ? u(null) : c();
      else {
        let x = r ? 0 : n, L = x * 4, w = d.clippingState || null;
        l.value = w, w = u(_, h, L, m);
        for (let E = 0; E !== L; ++E) w[E] = e[E];
        d.clippingState = w, this.numIntersection = y ? this.numPlanes : 0, this.numPlanes += x;
      }
    };
    function c() {
      l.value !== e && (l.value = e, l.needsUpdate = n > 0), t.numPlanes = n, t.numIntersection = 0;
    }
    function u(p, h, m, _) {
      let y = p !== null ? p.length : 0, g = null;
      if (y !== 0) {
        if (g = l.value, _ !== true || g === null) {
          let d = m + y * 4, x = h.matrixWorldInverse;
          o.getNormalMatrix(x), (g === null || g.length < d) && (g = new Float32Array(d));
          for (let L = 0, w = m; L !== y; ++L, w += 4) a.copy(p[L]).applyMatrix4(x, o), a.normal.toArray(g, w), g[w + 3] = a.constant;
        }
        l.value = g, l.needsUpdate = true;
      }
      return t.numPlanes = y, t.numIntersection = 0, g;
    }
  }
  var Vs = 4, Qg = 6, t0 = 20, e0 = 256, Vr = new Zi(), Wu = new ie(), Dc = null, Nc = 0, Uc = 0, Fc = false, n0 = new U(), ts = new U(), sl = class {
    constructor(t) {
      this._renderer = t, this._pingPongRenderTarget = null, this._lodMax = 0, this._cubeSize = 0, this._sizeLods = [], this._lodMeshes = [], this._backgroundBox = null, this._cubemapMaterial = null, this._equirectMaterial = null, this._blurMaterial = null, this._ggxMaterial = null;
    }
    fromScene(t, e = 0, n = 0.1, s = 100, r = {}) {
      let { size: a = 256, position: o = n0 } = r;
      Dc = this._renderer.getRenderTarget(), Nc = this._renderer.getActiveCubeFace(), Uc = this._renderer.getActiveMipmapLevel(), Fc = this._renderer.xr.enabled, this._renderer.xr.enabled = false, this._setSize(a);
      let l = this._allocateTargets();
      return l.depthBuffer = true, this._sceneToCubeUV(t, n, s, l, o), e > 0 && this._blur(l, 0, 0, e), this._applyPMREM(l), this._cleanup(l), l;
    }
    fromEquirectangular(t, e = null) {
      return this._fromTexture(t, e);
    }
    fromCubemap(t, e = null) {
      return this._fromTexture(t, e);
    }
    compileCubemapShader() {
      this._cubemapMaterial === null && (this._cubemapMaterial = Yu(), this._compileMaterial(this._cubemapMaterial));
    }
    compileEquirectangularShader() {
      this._equirectMaterial === null && (this._equirectMaterial = qu(), this._compileMaterial(this._equirectMaterial));
    }
    dispose() {
      this._dispose(), this._cubemapMaterial !== null && this._cubemapMaterial.dispose(), this._equirectMaterial !== null && this._equirectMaterial.dispose(), this._backgroundBox !== null && (this._backgroundBox.geometry.dispose(), this._backgroundBox.material.dispose());
    }
    _setSize(t) {
      this._lodMax = Math.floor(Math.log2(t)), this._cubeSize = Math.pow(2, this._lodMax);
    }
    _dispose() {
      this._blurMaterial !== null && this._blurMaterial.dispose(), this._ggxMaterial !== null && this._ggxMaterial.dispose(), this._pingPongRenderTarget !== null && this._pingPongRenderTarget.dispose();
      for (let t = 0; t < this._lodMeshes.length; t++) this._lodMeshes[t].geometry.dispose();
    }
    _cleanup(t) {
      this._renderer.setRenderTarget(Dc, Nc, Uc), this._renderer.xr.enabled = Fc, t.scissorTest = false, ks(t, 0, 0, t.width, t.height);
    }
    _fromTexture(t, e) {
      t.mapping === Ri || t.mapping === Ki ? this._setSize(t.image.length === 0 ? 16 : t.image[0].width || t.image[0].image.width) : this._setSize(t.image.width / 4), Dc = this._renderer.getRenderTarget(), Nc = this._renderer.getActiveCubeFace(), Uc = this._renderer.getActiveMipmapLevel(), Fc = this._renderer.xr.enabled, this._renderer.xr.enabled = false;
      let n = e || this._allocateTargets();
      return this._textureToCubeUV(t, n), this._applyPMREM(n), this._cleanup(n), n;
    }
    _allocateTargets() {
      let t = 3 * Math.max(this._cubeSize, 112), e = 4 * this._cubeSize, n = { magFilter: Xe, minFilter: Xe, generateMipmaps: false, type: Fn, format: on, colorSpace: yi, depthBuffer: false }, s = Xu(t, e, n);
      if (this._pingPongRenderTarget === null || this._pingPongRenderTarget.width !== t || this._pingPongRenderTarget.height !== e) {
        this._pingPongRenderTarget !== null && this._dispose(), this._pingPongRenderTarget = Xu(t, e, n);
        let { _lodMax: r } = this;
        ({ lodMeshes: this._lodMeshes, sizeLods: this._sizeLods } = i0(r)), this._blurMaterial = r0(r, t, e), this._ggxMaterial = s0(r, t, e);
      }
      return s;
    }
    _compileMaterial(t) {
      let e = new Ne(new De(), t);
      this._renderer.compile(e, Vr);
    }
    _sceneToCubeUV(t, e, n, s, r) {
      let l = new Je(90, 1, e, n), c = [1, -1, 1, 1, 1, 1], u = [1, 1, 1, -1, -1, -1], p = this._renderer, h = p.autoClear, m = p.toneMapping;
      p.getClearColor(Wu), p.toneMapping = Nn, p.autoClear = false, p.state.buffers.depth.getReversed() && (p.setRenderTarget(s), p.clearDepth(), p.setRenderTarget(null)), this._backgroundBox === null && (this._backgroundBox = new Ne(new Ps(), new Sr({ name: "PMREM.Background", side: an, depthWrite: false, depthTest: false })));
      let y = this._backgroundBox, g = y.material, d = false, x = t.background;
      x ? x.isColor && (g.color.copy(x), t.background = null, d = true) : (g.color.copy(Wu), d = true);
      for (let L = 0; L < 6; L++) {
        let w = L % 3;
        w === 0 ? (l.up.set(0, c[L], 0), l.position.set(r.x, r.y, r.z), l.lookAt(r.x + u[L], r.y, r.z)) : w === 1 ? (l.up.set(0, 0, c[L]), l.position.set(r.x, r.y, r.z), l.lookAt(r.x, r.y + u[L], r.z)) : (l.up.set(0, c[L], 0), l.position.set(r.x, r.y, r.z), l.lookAt(r.x, r.y, r.z + u[L]));
        let E = this._cubeSize;
        ks(s, w * E, L > 2 ? E : 0, E, E), p.setRenderTarget(s), d && p.render(y, l), p.render(t, l);
      }
      p.toneMapping = m, p.autoClear = h, t.background = x;
    }
    _textureToCubeUV(t, e) {
      let n = this._renderer, s = t.mapping === Ri || t.mapping === Ki;
      s ? (this._cubemapMaterial === null && (this._cubemapMaterial = Yu()), this._cubemapMaterial.uniforms.flipEnvMap.value = t.isRenderTargetTexture === false ? -1 : 1) : this._equirectMaterial === null && (this._equirectMaterial = qu());
      let r = s ? this._cubemapMaterial : this._equirectMaterial, a = this._lodMeshes[0];
      a.material = r;
      let o = r.uniforms;
      o.envMap.value = t;
      let l = this._cubeSize;
      ks(e, 0, 0, 3 * l, 2 * l), n.setRenderTarget(e), n.render(a, Vr);
    }
    _applyPMREM(t) {
      let e = this._renderer, n = e.autoClear;
      e.autoClear = false;
      let s = this._lodMeshes.length;
      for (let r = 1; r < s; r++) this._applyGGXFilter(t, r - 1, r);
      e.autoClear = n;
    }
    _applyGGXFilter(t, e, n) {
      let s = this._renderer, r = this._pingPongRenderTarget, a = this._ggxMaterial, o = this._lodMeshes[n];
      o.material = a;
      let l = a.uniforms, c = n / (this._lodMeshes.length - 1), u = e / (this._lodMeshes.length - 1), p = Math.sqrt(c * c - u * u), h = c * 1.25, m = p * h, { _lodMax: _ } = this, y = this._sizeLods[n], g = 3 * y * (n > _ - Vs ? n - _ + Vs : 0), d = 4 * (this._cubeSize - y);
      l.envMap.value = t.texture, l.roughness.value = m, l.mipInt.value = _ - e, ks(r, g, d, 3 * y, 2 * y), s.setRenderTarget(r), s.render(o, Vr), l.envMap.value = r.texture, l.roughness.value = 0, l.mipInt.value = _ - n, ks(t, g, d, 3 * y, 2 * y), s.setRenderTarget(t), s.render(o, Vr);
    }
    _blur(t, e, n, s) {
      let r = this._pingPongRenderTarget, a = Math.min(s, Math.PI) / Math.SQRT2;
      this._blurPass(t, r, e, n, a), this._blurPass(r, t, n, n, a);
    }
    _blurPass(t, e, n, s, r) {
      let a = this._renderer, o = this._blurMaterial, l = this._lodMeshes[s];
      l.material = o;
      let c = o.uniforms;
      c.envMap.value = t.texture, c.sigma.value = r, c.mipInt.value = this._lodMax - n;
      let u = this._sizeLods[s], p = 3 * u * (s > this._lodMax - Vs ? s - this._lodMax + Vs : 0), h = 4 * (this._cubeSize - u);
      ks(e, p, h, 3 * u, 2 * u), a.setRenderTarget(e), a.render(l, Vr);
    }
  };
  function i0(i) {
    let t = [], e = [], n = i, s = i - Vs + 1 + Qg;
    for (let r = 0; r < s; r++) {
      let a = Math.pow(2, n);
      t.push(a);
      let o = 1 / (a - 2), l = -o, c = 1 + o, u = [l, l, c, l, c, c, l, l, c, c, l, c], p = 6, h = 6, m = 3, _ = new Float32Array(m * h * p), y = new Float32Array(m * h * p);
      for (let d = 0; d < p; d++) {
        let x = d % 3 * 2 / 3 - 1, L = d > 2 ? 0 : -1, w = [x, L, 0, x + 2 / 3, L, 0, x + 2 / 3, L + 1, 0, x, L, 0, x + 2 / 3, L + 1, 0, x, L + 1, 0];
        _.set(w, m * h * d);
        for (let E = 0; E < h; E++) {
          let T = u[E * 2] * 2 - 1, D = u[E * 2 + 1] * 2 - 1;
          d === 0 ? ts.set(1, D, T) : d === 1 ? ts.set(-T, 1, -D) : d === 2 ? ts.set(-T, D, 1) : d === 3 ? ts.set(-1, D, -T) : d === 4 ? ts.set(-T, -1, D) : ts.set(T, D, -1), ts.toArray(y, (d * h + E) * m);
        }
      }
      let g = new De();
      g.setAttribute("position", new _e(_, m)), g.setAttribute("outputDirection", new _e(y, m)), e.push(new Ne(g, null)), n > Vs && n--;
    }
    return { lodMeshes: e, sizeLods: t };
  }
  function Xu(i, t, e) {
    let n = new Ke(i, t, e);
    return n.texture.mapping = Lr, n.texture.name = "PMREM.cubeUv", n.scissorTest = true, n;
  }
  function ks(i, t, e, n, s) {
    i.viewport.set(t, e, n, s), i.scissor.set(t, e, n, s);
  }
  function s0(i, t, e) {
    return new Ue({ name: "PMREMGGXConvolution", defines: { GGX_SAMPLES: e0, CUBEUV_TEXEL_WIDTH: 1 / t, CUBEUV_TEXEL_HEIGHT: 1 / e, CUBEUV_MAX_MIP: `${i}.0` }, uniforms: { envMap: { value: null }, roughness: { value: 0 }, mipInt: { value: 0 } }, vertexShader: ol(), fragmentShader: `

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float roughness;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359

			// Van der Corput radical inverse
			float radicalInverse_VdC(uint bits) {
				bits = (bits << 16u) | (bits >> 16u);
				bits = ((bits & 0x55555555u) << 1u) | ((bits & 0xAAAAAAAAu) >> 1u);
				bits = ((bits & 0x33333333u) << 2u) | ((bits & 0xCCCCCCCCu) >> 2u);
				bits = ((bits & 0x0F0F0F0Fu) << 4u) | ((bits & 0xF0F0F0F0u) >> 4u);
				bits = ((bits & 0x00FF00FFu) << 8u) | ((bits & 0xFF00FF00u) >> 8u);
				return float(bits) * 2.3283064365386963e-10; // / 0x100000000
			}

			// Hammersley sequence
			vec2 hammersley(uint i, uint N) {
				return vec2(float(i) / float(N), radicalInverse_VdC(i));
			}

			// GGX VNDF importance sampling (Eric Heitz 2018)
			// "Sampling the GGX Distribution of Visible Normals"
			// https://jcgt.org/published/0007/04/01/
			vec3 importanceSampleGGX_VNDF(vec2 Xi, vec3 V, float roughness) {
				float alpha = roughness * roughness;

				// Section 4.1: Orthonormal basis
				vec3 T1 = vec3(1.0, 0.0, 0.0);
				vec3 T2 = cross(V, T1);

				// Section 4.2: Parameterization of projected area
				float r = sqrt(Xi.x);
				float phi = 2.0 * PI * Xi.y;
				float t1 = r * cos(phi);
				float t2 = r * sin(phi);
				float s = 0.5 * (1.0 + V.z);
				t2 = (1.0 - s) * sqrt(1.0 - t1 * t1) + s * t2;

				// Section 4.3: Reprojection onto hemisphere
				vec3 Nh = t1 * T1 + t2 * T2 + sqrt(max(0.0, 1.0 - t1 * t1 - t2 * t2)) * V;

				// Section 3.4: Transform back to ellipsoid configuration
				return normalize(vec3(alpha * Nh.x, alpha * Nh.y, max(0.0, Nh.z)));
			}

			void main() {
				vec3 N = normalize(vOutputDirection);
				vec3 V = N; // Assume view direction equals normal for pre-filtering

				vec3 prefilteredColor = vec3(0.0);
				float totalWeight = 0.0;

				// For very low roughness, just sample the environment directly
				if (roughness < 0.001) {
					gl_FragColor = vec4(bilinearCubeUV(envMap, N, mipInt), 1.0);
					return;
				}

				// Tangent space basis for VNDF sampling
				vec3 up = abs(N.z) < 0.999 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
				vec3 tangent = normalize(cross(up, N));
				vec3 bitangent = cross(N, tangent);

				for(uint i = 0u; i < uint(GGX_SAMPLES); i++) {
					vec2 Xi = hammersley(i, uint(GGX_SAMPLES));

					// For PMREM, V = N, so in tangent space V is always (0, 0, 1)
					vec3 H_tangent = importanceSampleGGX_VNDF(Xi, vec3(0.0, 0.0, 1.0), roughness);

					// Transform H back to world space
					vec3 H = normalize(tangent * H_tangent.x + bitangent * H_tangent.y + N * H_tangent.z);
					vec3 L = normalize(2.0 * dot(V, H) * H - V);

					float NdotL = max(dot(N, L), 0.0);

					if(NdotL > 0.0) {
						// Sample environment at fixed mip level
						// VNDF importance sampling handles the distribution filtering
						vec3 sampleColor = bilinearCubeUV(envMap, L, mipInt);

						// Weight by NdotL for the split-sum approximation
						// VNDF PDF naturally accounts for the visible microfacet distribution
						prefilteredColor += sampleColor * NdotL;
						totalWeight += NdotL;
					}
				}

				if (totalWeight > 0.0) {
					prefilteredColor = prefilteredColor / totalWeight;
				}

				gl_FragColor = vec4(prefilteredColor, 1.0);
			}
		`, blending: Xn, depthTest: false, depthWrite: false });
  }
  function r0(i, t, e) {
    return new Ue({ name: "SphericalGaussianBlur", defines: { SAMPLES: t0, CUBEUV_TEXEL_WIDTH: 1 / t, CUBEUV_TEXEL_HEIGHT: 1 / e, CUBEUV_MAX_MIP: `${i}.0` }, uniforms: { envMap: { value: null }, sigma: { value: 0 }, mipInt: { value: 0 } }, vertexShader: ol(), fragmentShader: `

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float sigma;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359
			#define GOLDEN_ANGLE 2.39996322973

			void main() {

				if ( sigma == 0.0 ) {

					gl_FragColor = vec4( bilinearCubeUV( envMap, vOutputDirection, mipInt ), 1.0 );
					return;

				}

				vec3 outputDirection = normalize( vOutputDirection );

				vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, outputDirection ) );
				vec3 bitangent = cross( outputDirection, tangent );

				// Truncate the kernel at three standard deviations or at the antipode.
				float thetaMax = min( 3.0 * sigma, PI );
				float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

				vec3 accumColor = vec3( 0.0 );
				float accumWeight = 0.0;

				for ( int i = 0; i < SAMPLES; i ++ ) {

					// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
					float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
					float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
					float phi = float( i ) * GOLDEN_ANGLE;

					vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
					vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

					// Correct the planar sample density to solid angle.
					float weight = sin( theta ) / theta;

					accumColor += weight * bilinearCubeUV( envMap, sampleDirection, mipInt );
					accumWeight += weight;

				}

				gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

			}
		`, blending: Xn, depthTest: false, depthWrite: false });
  }
  function qu() {
    return new Ue({ name: "EquirectangularToCubeUV", uniforms: { envMap: { value: null } }, vertexShader: ol(), fragmentShader: `

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`, blending: Xn, depthTest: false, depthWrite: false });
  }
  function Yu() {
    return new Ue({ name: "CubemapToCubeUV", uniforms: { envMap: { value: null }, flipEnvMap: { value: -1 } }, vertexShader: ol(), fragmentShader: `

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`, blending: Xn, depthTest: false, depthWrite: false });
  }
  function ol() {
    return `

		precision mediump float;
		precision mediump int;

		attribute vec3 outputDirection;

		varying vec3 vOutputDirection;

		void main() {

			vOutputDirection = outputDirection;
			gl_Position = vec4( position, 1.0 );

		}
	`;
  }
  var rl = class extends Ke {
    constructor(t = 1, e = {}) {
      super(t, t, e), this.isWebGLCubeRenderTarget = true;
      let n = { width: t, height: t, depth: 1 }, s = [n, n, n, n, n, n];
      this.texture = new Tr(s), this._setTextureOptions(e), this.texture.isRenderTargetTexture = true;
    }
    fromEquirectangularTexture(t, e) {
      this.texture.type = e.type, this.texture.colorSpace = e.colorSpace, this.texture.generateMipmaps = e.generateMipmaps, this.texture.minFilter = e.minFilter, this.texture.magFilter = e.magFilter;
      let n = { uniforms: { tEquirect: { value: null } }, vertexShader: `

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`, fragmentShader: `

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			` }, s = new Ps(5, 5, 5), r = new Ue({ name: "CubemapFromEquirect", uniforms: Qi(n.uniforms), vertexShader: n.vertexShader, fragmentShader: n.fragmentShader, side: an, blending: Xn });
      r.uniforms.tEquirect.value = e;
      let a = new Ne(s, r), o = e.minFilter;
      return e.minFilter === Pi && (e.minFilter = Xe), new fo(1, 10, this).update(t, a), e.minFilter = o, a.geometry.dispose(), a.material.dispose(), this;
    }
    clear(t, e = true, n = true, s = true) {
      let r = t.getRenderTarget();
      for (let a = 0; a < 6; a++) t.setRenderTarget(this, a), t.clear(e, n, s);
      t.setRenderTarget(r);
    }
  };
  function a0(i) {
    let t = /* @__PURE__ */ new WeakMap(), e = /* @__PURE__ */ new WeakMap(), n = null;
    function s(h, m = false) {
      return h == null ? null : m ? a(h) : r(h);
    }
    function r(h) {
      if (h && h.isTexture) {
        let m = h.mapping;
        if (m === mo || m === go) if (t.has(h)) {
          let _ = t.get(h).texture;
          return o(_, h.mapping);
        } else {
          let _ = h.image;
          if (_ && _.height > 0) {
            let y = new rl(_.height);
            return y.fromEquirectangularTexture(i, h), t.set(h, y), h.addEventListener("dispose", c), o(y.texture, h.mapping);
          } else return null;
        }
      }
      return h;
    }
    function a(h) {
      if (h && h.isTexture) {
        let m = h.mapping, _ = m === mo || m === go, y = m === Ri || m === Ki;
        if (_ || y) {
          let g = e.get(h), d = g !== void 0 ? g.texture.pmremVersion : 0;
          if (h.isRenderTargetTexture && h.pmremVersion !== d) return n === null && (n = new sl(i)), g = _ ? n.fromEquirectangular(h, g) : n.fromCubemap(h, g), g.texture.pmremVersion = h.pmremVersion, e.set(h, g), g.texture;
          if (g !== void 0) return g.texture;
          {
            let x = h.image;
            return _ && x && x.height > 0 || y && x && l(x) ? (n === null && (n = new sl(i)), g = _ ? n.fromEquirectangular(h) : n.fromCubemap(h), g.texture.pmremVersion = h.pmremVersion, e.set(h, g), h.addEventListener("dispose", u), g.texture) : null;
          }
        }
      }
      return h;
    }
    function o(h, m) {
      return m === mo ? h.mapping = Ri : m === go && (h.mapping = Ki), h;
    }
    function l(h) {
      let m = 0, _ = 6;
      for (let y = 0; y < _; y++) h[y] !== void 0 && m++;
      return m === _;
    }
    function c(h) {
      let m = h.target;
      m.removeEventListener("dispose", c);
      let _ = t.get(m);
      _ !== void 0 && (t.delete(m), _.dispose());
    }
    function u(h) {
      let m = h.target;
      m.removeEventListener("dispose", u);
      let _ = e.get(m);
      _ !== void 0 && (e.delete(m), _.dispose());
    }
    function p() {
      t = /* @__PURE__ */ new WeakMap(), e = /* @__PURE__ */ new WeakMap(), n !== null && (n.dispose(), n = null);
    }
    return { get: s, dispose: p };
  }
  function o0(i) {
    let t = {};
    function e(n) {
      if (t[n] !== void 0) return t[n];
      let s = i.getExtension(n);
      return t[n] = s, s;
    }
    return { has: function(n) {
      return e(n) !== null;
    }, init: function() {
      e("EXT_color_buffer_float"), e("WEBGL_clip_cull_distance"), e("OES_texture_float_linear"), e("EXT_color_buffer_half_float"), e("WEBGL_multisampled_render_to_texture"), e("WEBGL_render_shared_exponent");
    }, get: function(n) {
      let s = e(n);
      return s === null && qi("WebGLRenderer: " + n + " extension not supported."), s;
    } };
  }
  function l0(i, t, e, n) {
    let s = {}, r = /* @__PURE__ */ new WeakMap();
    function a(p) {
      let h = p.target;
      h.index !== null && t.remove(h.index);
      for (let _ in h.attributes) t.remove(h.attributes[_]);
      h.removeEventListener("dispose", a), delete s[h.id];
      let m = r.get(h);
      m && (t.remove(m), r.delete(h)), n.releaseStatesOfGeometry(h), h.isInstancedBufferGeometry === true && delete h._maxInstanceCount, e.memory.geometries--;
    }
    function o(p, h) {
      return s[h.id] === true || (h.addEventListener("dispose", a), s[h.id] = true, e.memory.geometries++), h;
    }
    function l(p) {
      let h = p.attributes;
      for (let m in h) t.update(h[m], i.ARRAY_BUFFER);
    }
    function c(p) {
      let h = [], m = p.index, _ = p.attributes.position, y = 0;
      if (_ === void 0) return;
      if (m !== null) {
        let x = m.array;
        y = m.version;
        for (let L = 0, w = x.length; L < w; L += 3) {
          let E = x[L + 0], T = x[L + 1], D = x[L + 2];
          h.push(E, T, T, D, D, E);
        }
      } else {
        let x = _.array;
        y = _.version;
        for (let L = 0, w = x.length / 3 - 1; L < w; L += 3) {
          let E = L + 0, T = L + 1, D = L + 2;
          h.push(E, T, T, D, D, E);
        }
      }
      let g = new (_.count >= 65535 ? Mr : vr)(h, 1);
      g.version = y;
      let d = r.get(p);
      d && t.remove(d), r.set(p, g);
    }
    function u(p) {
      let h = r.get(p);
      if (h) {
        let m = p.index;
        m !== null && h.version < m.version && c(p);
      } else c(p);
      return r.get(p);
    }
    return { get: o, update: l, getWireframeAttribute: u };
  }
  function c0(i, t, e) {
    let n;
    function s(p) {
      n = p;
    }
    let r, a;
    function o(p) {
      r = p.type, a = p.bytesPerElement;
    }
    function l(p, h) {
      i.drawElements(n, h, r, p * a), e.update(h, n, 1);
    }
    function c(p, h, m) {
      m !== 0 && (i.drawElementsInstanced(n, h, r, p * a, m), e.update(h, n, m));
    }
    function u(p, h, m) {
      if (m === 0) return;
      t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n, h, 0, r, p, 0, m);
      let y = 0;
      for (let g = 0; g < m; g++) y += h[g];
      e.update(y, n, 1);
    }
    this.setMode = s, this.setIndex = o, this.render = l, this.renderInstances = c, this.renderMultiDraw = u;
  }
  function h0(i) {
    let t = { geometries: 0, textures: 0 }, e = { frame: 0, calls: 0, triangles: 0, points: 0, lines: 0 };
    function n(r, a, o) {
      switch (e.calls++, a) {
        case i.TRIANGLES:
          e.triangles += o * (r / 3);
          break;
        case i.LINES:
          e.lines += o * (r / 2);
          break;
        case i.LINE_STRIP:
          e.lines += o * (r - 1);
          break;
        case i.LINE_LOOP:
          e.lines += o * r;
          break;
        case i.POINTS:
          e.points += o * r;
          break;
        default:
          Yt("WebGLInfo: Unknown draw mode:", a);
          break;
      }
    }
    function s() {
      e.calls = 0, e.triangles = 0, e.points = 0, e.lines = 0;
    }
    return { memory: t, render: e, programs: null, autoReset: true, reset: s, update: n };
  }
  function u0(i, t, e) {
    let n = /* @__PURE__ */ new WeakMap(), s = new ve();
    function r(a, o, l) {
      let c = a.morphTargetInfluences, u = o.morphAttributes.position || o.morphAttributes.normal || o.morphAttributes.color, p = u !== void 0 ? u.length : 0, h = n.get(o);
      if (h === void 0 || h.count !== p) {
        let A = function() {
          D.dispose(), n.delete(o), o.removeEventListener("dispose", A);
        };
        h !== void 0 && h.texture.dispose();
        let m = o.morphAttributes.position !== void 0, _ = o.morphAttributes.normal !== void 0, y = o.morphAttributes.color !== void 0, g = o.morphAttributes.position || [], d = o.morphAttributes.normal || [], x = o.morphAttributes.color || [], L = 0;
        m === true && (L = 1), _ === true && (L = 2), y === true && (L = 3);
        let w = o.attributes.position.count * L, E = 1;
        w > t.maxTextureSize && (E = Math.ceil(w / t.maxTextureSize), w = t.maxTextureSize);
        let T = new Float32Array(w * E * 4 * p), D = new yr(T, w, E, p);
        D.type = fn, D.needsUpdate = true;
        let v = L * 4;
        for (let F = 0; F < p; F++) {
          let N = g[F], G = d[F], V = x[F], P = w * E * 4 * F;
          for (let H = 0; H < N.count; H++) {
            let Q = H * v;
            m === true && (s.fromBufferAttribute(N, H), T[P + Q + 0] = s.x, T[P + Q + 1] = s.y, T[P + Q + 2] = s.z, T[P + Q + 3] = 0), _ === true && (s.fromBufferAttribute(G, H), T[P + Q + 4] = s.x, T[P + Q + 5] = s.y, T[P + Q + 6] = s.z, T[P + Q + 7] = 0), y === true && (s.fromBufferAttribute(V, H), T[P + Q + 8] = s.x, T[P + Q + 9] = s.y, T[P + Q + 10] = s.z, T[P + Q + 11] = V.itemSize === 4 ? s.w : 1);
          }
        }
        h = { count: p, texture: D, size: new $t(w, E) }, n.set(o, h), o.addEventListener("dispose", A);
      }
      if (a.isInstancedMesh === true && a.morphTexture !== null) l.getUniforms().setValue(i, "morphTexture", a.morphTexture, e);
      else {
        let m = 0;
        for (let y = 0; y < c.length; y++) m += c[y];
        let _ = o.morphTargetsRelative ? 1 : 1 - m;
        l.getUniforms().setValue(i, "morphTargetBaseInfluence", _), l.getUniforms().setValue(i, "morphTargetInfluences", c);
      }
      l.getUniforms().setValue(i, "morphTargetsTexture", h.texture, e), l.getUniforms().setValue(i, "morphTargetsTextureSize", h.size);
    }
    return { update: r };
  }
  function d0(i, t, e, n, s) {
    let r = /* @__PURE__ */ new WeakMap();
    function a(c) {
      let u = s.render.frame, p = c.geometry, h = t.get(c, p);
      if (r.get(h) !== u && (t.update(h), r.set(h, u)), c.isInstancedMesh && (c.hasEventListener("dispose", l) === false && c.addEventListener("dispose", l), r.get(c) !== u && (e.update(c.instanceMatrix, i.ARRAY_BUFFER), c.instanceColor !== null && e.update(c.instanceColor, i.ARRAY_BUFFER), r.set(c, u))), c.isSkinnedMesh) {
        let m = c.skeleton;
        r.get(m) !== u && (m.update(), r.set(m, u));
      }
      return h;
    }
    function o() {
      r = /* @__PURE__ */ new WeakMap();
    }
    function l(c) {
      let u = c.target;
      u.removeEventListener("dispose", l), n.releaseStatesOfObject(u), e.remove(u.instanceMatrix), u.instanceColor !== null && e.remove(u.instanceColor);
    }
    return { update: a, dispose: o };
  }
  var f0 = { [uc]: "LINEAR_TONE_MAPPING", [dc]: "REINHARD_TONE_MAPPING", [fc]: "CINEON_TONE_MAPPING", [pc]: "ACES_FILMIC_TONE_MAPPING", [gc]: "AGX_TONE_MAPPING", [_c]: "NEUTRAL_TONE_MAPPING", [mc]: "CUSTOM_TONE_MAPPING" };
  function p0(i, t, e, n, s, r) {
    let a = new Ke(t, e, { type: i, depthBuffer: s, stencilBuffer: r, samples: n ? 4 : 0, storeMultisampledDepthBuffer: false, storeMultisampledStencilBuffer: false, resolveDepthBuffer: false, resolveStencilBuffer: false }), o = null, l = null, c = new De();
    c.setAttribute("position", new He([-1, 3, 0, -1, -1, 0, 3, -1, 0], 3)), c.setAttribute("uv", new He([0, 2, 0, 0, 2, 0], 2));
    let u = new Qa({ uniforms: { tDiffuse: { value: null } }, vertexShader: `
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`, fragmentShader: `
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`, depthTest: false, depthWrite: false }), p = new Ne(c, u), h = new Zi(-1, 1, 1, -1, 0, 1), m = null, _ = null, y = false, g, d = null, x = [], L = false;
    this.setSize = function(w, E) {
      a.setSize(w, E), o !== null && o.setSize(w, E), l !== null && l.setSize(w, E);
      for (let T = 0; T < x.length; T++) {
        let D = x[T];
        D.setSize && D.setSize(w, E);
      }
    }, this.setEffects = function(w) {
      x = w, L = x.length > 0 && x[0].isRenderPass === true;
      let E = a.width, T = a.height;
      x.length > 0 && o === null && (o = new Ke(E, T, { type: Fn, depthBuffer: false, stencilBuffer: false }), l = new Ke(E, T, { type: Fn, depthBuffer: false, stencilBuffer: false }));
      for (let D = 0; D < x.length; D++) {
        let v = x[D];
        v.setSize && v.setSize(E, T);
      }
    }, this.begin = function(w, E) {
      if (y || w.toneMapping === Nn && x.length === 0) return false;
      if (d = E, E !== null) {
        let T = E.width, D = E.height;
        (a.width !== T || a.height !== D) && this.setSize(T, D);
      }
      return L === false && w.setRenderTarget(a), g = w.toneMapping, w.toneMapping = Nn, true;
    }, this.hasRenderPass = function() {
      return L;
    }, this.end = function(w, E) {
      w.toneMapping = g, y = true;
      let T = a, D = o;
      for (let v = 0; v < x.length; v++) {
        let A = x[v];
        A.enabled !== false && (A.render(w, D, T, E), A.needsSwap !== false && (T = D, D = D === o ? l : o));
      }
      if (m !== w.outputColorSpace || _ !== w.toneMapping) {
        m = w.outputColorSpace, _ = w.toneMapping, u.defines = {}, se.getTransfer(m) === he && (u.defines.SRGB_TRANSFER = "");
        let v = f0[_];
        v && (u.defines[v] = ""), u.needsUpdate = true;
      }
      u.uniforms.tDiffuse.value = T.texture, w.setRenderTarget(d), w.render(p, h), d = null, y = false;
    }, this.isCompositing = function() {
      return y;
    }, this.dispose = function() {
      a.dispose(), o !== null && o.dispose(), l !== null && l.dispose(), c.dispose(), u.dispose();
    };
  }
  var fd = new hn(), zc = new Si(1, 1), pd = new yr(), md = new Ya(), gd = new Tr(), $u = [], Zu = [], Ju = new Float32Array(16), Ku = new Float32Array(9), ju = new Float32Array(4);
  function Hs(i, t, e) {
    let n = i[0];
    if (n <= 0 || n > 0) return i;
    let s = t * e, r = $u[s];
    if (r === void 0 && (r = new Float32Array(s), $u[s] = r), t !== 0) {
      n.toArray(r, 0);
      for (let a = 1, o = 0; a !== t; ++a) o += e, i[a].toArray(r, o);
    }
    return r;
  }
  function Fe(i, t) {
    if (i.length !== t.length) return false;
    for (let e = 0, n = i.length; e < n; e++) if (i[e] !== t[e]) return false;
    return true;
  }
  function Oe(i, t) {
    for (let e = 0, n = t.length; e < n; e++) i[e] = t[e];
  }
  function ll(i, t) {
    let e = Zu[t];
    e === void 0 && (e = new Int32Array(t), Zu[t] = e);
    for (let n = 0; n !== t; ++n) e[n] = i.allocateTextureUnit();
    return e;
  }
  function m0(i, t) {
    let e = this.cache;
    e[0] !== t && (i.uniform1f(this.addr, t), e[0] = t);
  }
  function g0(i, t) {
    let e = this.cache;
    if (t.x !== void 0) (e[0] !== t.x || e[1] !== t.y) && (i.uniform2f(this.addr, t.x, t.y), e[0] = t.x, e[1] = t.y);
    else {
      if (Fe(e, t)) return;
      i.uniform2fv(this.addr, t), Oe(e, t);
    }
  }
  function _0(i, t) {
    let e = this.cache;
    if (t.x !== void 0) (e[0] !== t.x || e[1] !== t.y || e[2] !== t.z) && (i.uniform3f(this.addr, t.x, t.y, t.z), e[0] = t.x, e[1] = t.y, e[2] = t.z);
    else if (t.r !== void 0) (e[0] !== t.r || e[1] !== t.g || e[2] !== t.b) && (i.uniform3f(this.addr, t.r, t.g, t.b), e[0] = t.r, e[1] = t.g, e[2] = t.b);
    else {
      if (Fe(e, t)) return;
      i.uniform3fv(this.addr, t), Oe(e, t);
    }
  }
  function x0(i, t) {
    let e = this.cache;
    if (t.x !== void 0) (e[0] !== t.x || e[1] !== t.y || e[2] !== t.z || e[3] !== t.w) && (i.uniform4f(this.addr, t.x, t.y, t.z, t.w), e[0] = t.x, e[1] = t.y, e[2] = t.z, e[3] = t.w);
    else {
      if (Fe(e, t)) return;
      i.uniform4fv(this.addr, t), Oe(e, t);
    }
  }
  function y0(i, t) {
    let e = this.cache, n = t.elements;
    if (n === void 0) {
      if (Fe(e, t)) return;
      i.uniformMatrix2fv(this.addr, false, t), Oe(e, t);
    } else {
      if (Fe(e, n)) return;
      ju.set(n), i.uniformMatrix2fv(this.addr, false, ju), Oe(e, n);
    }
  }
  function v0(i, t) {
    let e = this.cache, n = t.elements;
    if (n === void 0) {
      if (Fe(e, t)) return;
      i.uniformMatrix3fv(this.addr, false, t), Oe(e, t);
    } else {
      if (Fe(e, n)) return;
      Ku.set(n), i.uniformMatrix3fv(this.addr, false, Ku), Oe(e, n);
    }
  }
  function M0(i, t) {
    let e = this.cache, n = t.elements;
    if (n === void 0) {
      if (Fe(e, t)) return;
      i.uniformMatrix4fv(this.addr, false, t), Oe(e, t);
    } else {
      if (Fe(e, n)) return;
      Ju.set(n), i.uniformMatrix4fv(this.addr, false, Ju), Oe(e, n);
    }
  }
  function S0(i, t) {
    let e = this.cache;
    e[0] !== t && (i.uniform1i(this.addr, t), e[0] = t);
  }
  function b0(i, t) {
    let e = this.cache;
    if (t.x !== void 0) (e[0] !== t.x || e[1] !== t.y) && (i.uniform2i(this.addr, t.x, t.y), e[0] = t.x, e[1] = t.y);
    else {
      if (Fe(e, t)) return;
      i.uniform2iv(this.addr, t), Oe(e, t);
    }
  }
  function w0(i, t) {
    let e = this.cache;
    if (t.x !== void 0) (e[0] !== t.x || e[1] !== t.y || e[2] !== t.z) && (i.uniform3i(this.addr, t.x, t.y, t.z), e[0] = t.x, e[1] = t.y, e[2] = t.z);
    else {
      if (Fe(e, t)) return;
      i.uniform3iv(this.addr, t), Oe(e, t);
    }
  }
  function T0(i, t) {
    let e = this.cache;
    if (t.x !== void 0) (e[0] !== t.x || e[1] !== t.y || e[2] !== t.z || e[3] !== t.w) && (i.uniform4i(this.addr, t.x, t.y, t.z, t.w), e[0] = t.x, e[1] = t.y, e[2] = t.z, e[3] = t.w);
    else {
      if (Fe(e, t)) return;
      i.uniform4iv(this.addr, t), Oe(e, t);
    }
  }
  function E0(i, t) {
    let e = this.cache;
    e[0] !== t && (i.uniform1ui(this.addr, t), e[0] = t);
  }
  function A0(i, t) {
    let e = this.cache;
    if (t.x !== void 0) (e[0] !== t.x || e[1] !== t.y) && (i.uniform2ui(this.addr, t.x, t.y), e[0] = t.x, e[1] = t.y);
    else {
      if (Fe(e, t)) return;
      i.uniform2uiv(this.addr, t), Oe(e, t);
    }
  }
  function C0(i, t) {
    let e = this.cache;
    if (t.x !== void 0) (e[0] !== t.x || e[1] !== t.y || e[2] !== t.z) && (i.uniform3ui(this.addr, t.x, t.y, t.z), e[0] = t.x, e[1] = t.y, e[2] = t.z);
    else {
      if (Fe(e, t)) return;
      i.uniform3uiv(this.addr, t), Oe(e, t);
    }
  }
  function R0(i, t) {
    let e = this.cache;
    if (t.x !== void 0) (e[0] !== t.x || e[1] !== t.y || e[2] !== t.z || e[3] !== t.w) && (i.uniform4ui(this.addr, t.x, t.y, t.z, t.w), e[0] = t.x, e[1] = t.y, e[2] = t.z, e[3] = t.w);
    else {
      if (Fe(e, t)) return;
      i.uniform4uiv(this.addr, t), Oe(e, t);
    }
  }
  function P0(i, t, e) {
    let n = this.cache, s = e.allocateTextureUnit();
    n[0] !== s && (i.uniform1i(this.addr, s), n[0] = s);
    let r;
    this.type === i.SAMPLER_2D_SHADOW ? (zc.compareFunction = e.isReversedDepthBuffer() ? el : tl, r = zc) : r = fd, e.setTexture2D(t || r, s);
  }
  function I0(i, t, e) {
    let n = this.cache, s = e.allocateTextureUnit();
    n[0] !== s && (i.uniform1i(this.addr, s), n[0] = s), e.setTexture3D(t || md, s);
  }
  function L0(i, t, e) {
    let n = this.cache, s = e.allocateTextureUnit();
    n[0] !== s && (i.uniform1i(this.addr, s), n[0] = s), e.setTextureCube(t || gd, s);
  }
  function D0(i, t, e) {
    let n = this.cache, s = e.allocateTextureUnit();
    n[0] !== s && (i.uniform1i(this.addr, s), n[0] = s), e.setTexture2DArray(t || pd, s);
  }
  function N0(i) {
    switch (i) {
      case 5126:
        return m0;
      case 35664:
        return g0;
      case 35665:
        return _0;
      case 35666:
        return x0;
      case 35674:
        return y0;
      case 35675:
        return v0;
      case 35676:
        return M0;
      case 5124:
      case 35670:
        return S0;
      case 35667:
      case 35671:
        return b0;
      case 35668:
      case 35672:
        return w0;
      case 35669:
      case 35673:
        return T0;
      case 5125:
        return E0;
      case 36294:
        return A0;
      case 36295:
        return C0;
      case 36296:
        return R0;
      case 35678:
      case 36198:
      case 36298:
      case 36306:
      case 35682:
        return P0;
      case 35679:
      case 36299:
      case 36307:
        return I0;
      case 35680:
      case 36300:
      case 36308:
      case 36293:
        return L0;
      case 36289:
      case 36303:
      case 36311:
      case 36292:
        return D0;
    }
  }
  function U0(i, t) {
    i.uniform1fv(this.addr, t);
  }
  function F0(i, t) {
    let e = Hs(t, this.size, 2);
    i.uniform2fv(this.addr, e);
  }
  function O0(i, t) {
    let e = Hs(t, this.size, 3);
    i.uniform3fv(this.addr, e);
  }
  function B0(i, t) {
    let e = Hs(t, this.size, 4);
    i.uniform4fv(this.addr, e);
  }
  function z0(i, t) {
    let e = Hs(t, this.size, 4);
    i.uniformMatrix2fv(this.addr, false, e);
  }
  function k0(i, t) {
    let e = Hs(t, this.size, 9);
    i.uniformMatrix3fv(this.addr, false, e);
  }
  function V0(i, t) {
    let e = Hs(t, this.size, 16);
    i.uniformMatrix4fv(this.addr, false, e);
  }
  function G0(i, t) {
    i.uniform1iv(this.addr, t);
  }
  function H0(i, t) {
    i.uniform2iv(this.addr, t);
  }
  function W0(i, t) {
    i.uniform3iv(this.addr, t);
  }
  function X0(i, t) {
    i.uniform4iv(this.addr, t);
  }
  function q0(i, t) {
    i.uniform1uiv(this.addr, t);
  }
  function Y0(i, t) {
    i.uniform2uiv(this.addr, t);
  }
  function $0(i, t) {
    i.uniform3uiv(this.addr, t);
  }
  function Z0(i, t) {
    i.uniform4uiv(this.addr, t);
  }
  function J0(i, t, e) {
    let n = this.cache, s = t.length, r = ll(e, s);
    Fe(n, r) || (i.uniform1iv(this.addr, r), Oe(n, r));
    let a;
    this.type === i.SAMPLER_2D_SHADOW ? a = zc : a = fd;
    for (let o = 0; o !== s; ++o) e.setTexture2D(t[o] || a, r[o]);
  }
  function K0(i, t, e) {
    let n = this.cache, s = t.length, r = ll(e, s);
    Fe(n, r) || (i.uniform1iv(this.addr, r), Oe(n, r));
    for (let a = 0; a !== s; ++a) e.setTexture3D(t[a] || md, r[a]);
  }
  function j0(i, t, e) {
    let n = this.cache, s = t.length, r = ll(e, s);
    Fe(n, r) || (i.uniform1iv(this.addr, r), Oe(n, r));
    for (let a = 0; a !== s; ++a) e.setTextureCube(t[a] || gd, r[a]);
  }
  function Q0(i, t, e) {
    let n = this.cache, s = t.length, r = ll(e, s);
    Fe(n, r) || (i.uniform1iv(this.addr, r), Oe(n, r));
    for (let a = 0; a !== s; ++a) e.setTexture2DArray(t[a] || pd, r[a]);
  }
  function t_(i) {
    switch (i) {
      case 5126:
        return U0;
      case 35664:
        return F0;
      case 35665:
        return O0;
      case 35666:
        return B0;
      case 35674:
        return z0;
      case 35675:
        return k0;
      case 35676:
        return V0;
      case 5124:
      case 35670:
        return G0;
      case 35667:
      case 35671:
        return H0;
      case 35668:
      case 35672:
        return W0;
      case 35669:
      case 35673:
        return X0;
      case 5125:
        return q0;
      case 36294:
        return Y0;
      case 36295:
        return $0;
      case 36296:
        return Z0;
      case 35678:
      case 36198:
      case 36298:
      case 36306:
      case 35682:
        return J0;
      case 35679:
      case 36299:
      case 36307:
        return K0;
      case 35680:
      case 36300:
      case 36308:
      case 36293:
        return j0;
      case 36289:
      case 36303:
      case 36311:
      case 36292:
        return Q0;
    }
  }
  var kc = class {
    constructor(t, e, n) {
      this.id = t, this.addr = n, this.cache = [], this.type = e.type, this.setValue = N0(e.type);
    }
  }, Vc = class {
    constructor(t, e, n) {
      this.id = t, this.addr = n, this.cache = [], this.type = e.type, this.size = e.size, this.setValue = t_(e.type);
    }
  }, Gc = class {
    constructor(t) {
      this.id = t, this.seq = [], this.map = {};
    }
    setValue(t, e, n) {
      let s = this.seq;
      for (let r = 0, a = s.length; r !== a; ++r) {
        let o = s[r];
        o.setValue(t, e[o.id], n);
      }
    }
  }, Oc = /(\w+)(\])?(\[|\.)?/g;
  function Qu(i, t) {
    i.seq.push(t), i.map[t.id] = t;
  }
  function e_(i, t, e) {
    let n = i.name, s = n.length;
    for (Oc.lastIndex = 0; ; ) {
      let r = Oc.exec(n), a = Oc.lastIndex, o = r[1], l = r[2] === "]", c = r[3];
      if (l && (o = o | 0), c === void 0 || c === "[" && a + 2 === s) {
        Qu(e, c === void 0 ? new kc(o, i, t) : new Vc(o, i, t));
        break;
      } else {
        let p = e.map[o];
        p === void 0 && (p = new Gc(o), Qu(e, p)), e = p;
      }
    }
  }
  var Gs = class {
    constructor(t, e) {
      this.seq = [], this.map = {};
      let n = t.getProgramParameter(e, t.ACTIVE_UNIFORMS);
      for (let a = 0; a < n; ++a) {
        let o = t.getActiveUniform(e, a), l = t.getUniformLocation(e, o.name);
        e_(o, l, this);
      }
      let s = [], r = [];
      for (let a of this.seq) a.type === t.SAMPLER_2D_SHADOW || a.type === t.SAMPLER_CUBE_SHADOW || a.type === t.SAMPLER_2D_ARRAY_SHADOW ? s.push(a) : r.push(a);
      s.length > 0 && (this.seq = s.concat(r));
    }
    setValue(t, e, n, s) {
      let r = this.map[e];
      r !== void 0 && r.setValue(t, n, s);
    }
    setOptional(t, e, n) {
      let s = e[n];
      s !== void 0 && this.setValue(t, n, s);
    }
    static upload(t, e, n, s) {
      for (let r = 0, a = e.length; r !== a; ++r) {
        let o = e[r], l = n[o.id];
        l.needsUpdate !== false && o.setValue(t, l.value, s);
      }
    }
    static seqWithValue(t, e) {
      let n = [];
      for (let s = 0, r = t.length; s !== r; ++s) {
        let a = t[s];
        a.id in e && n.push(a);
      }
      return n;
    }
  };
  function td(i, t, e) {
    let n = i.createShader(t);
    return i.shaderSource(n, e), i.compileShader(n), n;
  }
  var n_ = 37297, i_ = 0;
  function s_(i, t) {
    let e = i.split(`
`), n = [], s = Math.max(t - 6, 0), r = Math.min(t + 6, e.length);
    for (let a = s; a < r; a++) {
      let o = a + 1;
      n.push(`${o === t ? ">" : " "} ${o}: ${e[a]}`);
    }
    return n.join(`
`);
  }
  var ed = new Zt();
  function r_(i) {
    se._getMatrix(ed, se.workingColorSpace, i);
    let t = `mat3( ${ed.elements.map((e) => e.toFixed(4))} )`;
    switch (se.getTransfer(i)) {
      case gr:
        return [t, "LinearTransferOETF"];
      case he:
        return [t, "sRGBTransferOETF"];
      default:
        return Xt("WebGLProgram: Unsupported color space: ", i), [t, "LinearTransferOETF"];
    }
  }
  function nd(i, t, e) {
    let n = i.getShaderParameter(t, i.COMPILE_STATUS), r = (i.getShaderInfoLog(t) || "").trim();
    if (n && r === "") return "";
    let a = /ERROR: 0:(\d+)/.exec(r);
    if (a) {
      let o = parseInt(a[1]);
      return e.toUpperCase() + `

` + r + `

` + s_(i.getShaderSource(t), o);
    } else return r;
  }
  function a_(i, t) {
    let e = r_(t);
    return [`vec4 ${i}( vec4 value ) {`, `	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`, "}"].join(`
`);
  }
  var o_ = { [uc]: "Linear", [dc]: "Reinhard", [fc]: "Cineon", [pc]: "ACESFilmic", [gc]: "AgX", [_c]: "Neutral", [mc]: "Custom" };
  function l_(i, t) {
    let e = o_[t];
    return e === void 0 ? (Xt("WebGLProgram: Unsupported toneMapping:", t), "vec3 " + i + "( vec3 color ) { return LinearToneMapping( color ); }") : "vec3 " + i + "( vec3 color ) { return " + e + "ToneMapping( color ); }";
  }
  var il = new U();
  function c_() {
    se.getLuminanceCoefficients(il);
    let i = il.x.toFixed(4), t = il.y.toFixed(4), e = il.z.toFixed(4);
    return ["float luminance( const in vec3 rgb ) {", `	const vec3 weights = vec3( ${i}, ${t}, ${e} );`, "	return dot( weights, rgb );", "}"].join(`
`);
  }
  function h_(i) {
    return [i.extensionClipCullDistance ? "#extension GL_ANGLE_clip_cull_distance : require" : "", i.extensionMultiDraw ? "#extension GL_ANGLE_multi_draw : require" : ""].filter(Hr).join(`
`);
  }
  function u_(i) {
    let t = [];
    for (let e in i) {
      let n = i[e];
      n !== false && t.push("#define " + e + " " + n);
    }
    return t.join(`
`);
  }
  function d_(i, t) {
    let e = {}, n = i.getProgramParameter(t, i.ACTIVE_ATTRIBUTES);
    for (let s = 0; s < n; s++) {
      let r = i.getActiveAttrib(t, s), a = r.name, o = 1;
      r.type === i.FLOAT_MAT2 && (o = 2), r.type === i.FLOAT_MAT3 && (o = 3), r.type === i.FLOAT_MAT4 && (o = 4), e[a] = { type: r.type, location: i.getAttribLocation(t, a), locationSize: o };
    }
    return e;
  }
  function Hr(i) {
    return i !== "";
  }
  function id(i, t) {
    let e = t.numSpotLightShadows + t.numSpotLightMaps - t.numSpotLightShadowsWithMaps;
    return i.replace(/NUM_SUN_LIGHTS/g, t.numSunLights).replace(/NUM_DIR_LIGHTS/g, t.numDirLights).replace(/NUM_SPOT_LIGHTS/g, t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g, t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g, e).replace(/NUM_RECT_AREA_LIGHTS/g, t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g, t.numPointLights).replace(/NUM_HEMI_LIGHTS/g, t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g, t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g, t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g, t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g, t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g, t.numPointLightShadows);
  }
  function sd(i, t) {
    return i.replace(/NUM_CLIPPING_PLANES/g, t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g, t.numClippingPlanes - t.numClipIntersection);
  }
  var f_ = /^[ \t]*#include +<([\w\d./]+)>/gm;
  function Hc(i) {
    return i.replace(f_, m_);
  }
  var p_ = /* @__PURE__ */ new Map();
  function m_(i, t) {
    let e = te[t];
    if (e === void 0) {
      let n = p_.get(t);
      if (n !== void 0) e = te[n], Xt('WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.', t, n);
      else throw new Error("THREE.WebGLProgram: Can not resolve #include <" + t + ">");
    }
    return Hc(e);
  }
  var g_ = /#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;
  function rd(i) {
    return i.replace(g_, __);
  }
  function __(i, t, e, n) {
    let s = "";
    for (let r = parseInt(t); r < parseInt(e); r++) s += n.replace(/\[\s*i\s*\]/g, "[ " + r + " ]").replace(/UNROLLED_LOOP_INDEX/g, r);
    return s;
  }
  function ad(i) {
    let t = `precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;
    return i.precision === "highp" ? t += `
#define HIGH_PRECISION` : i.precision === "mediump" ? t += `
#define MEDIUM_PRECISION` : i.precision === "lowp" && (t += `
#define LOW_PRECISION`), t;
  }
  var x_ = { [Ir]: "SHADOWMAP_TYPE_PCF", [Ns]: "SHADOWMAP_TYPE_VSM" };
  function y_(i) {
    return x_[i.shadowMapType] || "SHADOWMAP_TYPE_BASIC";
  }
  var v_ = { [Ri]: "ENVMAP_TYPE_CUBE", [Ki]: "ENVMAP_TYPE_CUBE", [Lr]: "ENVMAP_TYPE_CUBE_UV" };
  function M_(i) {
    return i.envMap === false ? "ENVMAP_TYPE_CUBE" : v_[i.envMapMode] || "ENVMAP_TYPE_CUBE";
  }
  var S_ = { [Ki]: "ENVMAP_MODE_REFRACTION" };
  function b_(i) {
    return i.envMap === false ? "ENVMAP_MODE_REFLECTION" : S_[i.envMapMode] || "ENVMAP_MODE_REFLECTION";
  }
  var w_ = { [hc]: "ENVMAP_BLENDING_MULTIPLY", [bu]: "ENVMAP_BLENDING_MIX", [wu]: "ENVMAP_BLENDING_ADD" };
  function T_(i) {
    return i.envMap === false ? "ENVMAP_BLENDING_NONE" : w_[i.combine] || "ENVMAP_BLENDING_NONE";
  }
  function E_(i) {
    let t = i.envMapCubeUVHeight;
    if (t === null) return null;
    let e = Math.log2(t) - 2, n = 1 / t;
    return { texelWidth: 1 / (3 * Math.max(Math.pow(2, e), 112)), texelHeight: n, maxMip: e };
  }
  function A_(i, t, e, n) {
    let s = i.getContext(), r = e.defines, a = e.vertexShader, o = e.fragmentShader, l = y_(e), c = M_(e), u = b_(e), p = T_(e), h = E_(e), m = h_(e), _ = u_(r), y = s.createProgram(), g, d, x = e.glslVersion ? "#version " + e.glslVersion + `
` : "";
    e.isRawShaderMaterial ? (g = ["#define SHADER_TYPE " + e.shaderType, "#define SHADER_NAME " + e.shaderName, _].filter(Hr).join(`
`), g.length > 0 && (g += `
`), d = ["#define SHADER_TYPE " + e.shaderType, "#define SHADER_NAME " + e.shaderName, _].filter(Hr).join(`
`), d.length > 0 && (d += `
`)) : (g = [ad(e), "#define SHADER_TYPE " + e.shaderType, "#define SHADER_NAME " + e.shaderName, _, e.extensionClipCullDistance ? "#define USE_CLIP_DISTANCE" : "", e.batching ? "#define USE_BATCHING" : "", e.batchingColor ? "#define USE_BATCHING_COLOR" : "", e.instancing ? "#define USE_INSTANCING" : "", e.instancingColor ? "#define USE_INSTANCING_COLOR" : "", e.instancingMorph ? "#define USE_INSTANCING_MORPH" : "", e.useFog && e.fog ? "#define USE_FOG" : "", e.useFog && e.fogExp2 ? "#define FOG_EXP2" : "", e.map ? "#define USE_MAP" : "", e.envMap ? "#define USE_ENVMAP" : "", e.envMap ? "#define " + u : "", e.lightMap ? "#define USE_LIGHTMAP" : "", e.aoMap ? "#define USE_AOMAP" : "", e.bumpMap ? "#define USE_BUMPMAP" : "", e.normalMap ? "#define USE_NORMALMAP" : "", e.normalMapObjectSpace ? "#define USE_NORMALMAP_OBJECTSPACE" : "", e.normalMapTangentSpace ? "#define USE_NORMALMAP_TANGENTSPACE" : "", e.displacementMap ? "#define USE_DISPLACEMENTMAP" : "", e.emissiveMap ? "#define USE_EMISSIVEMAP" : "", e.anisotropy ? "#define USE_ANISOTROPY" : "", e.anisotropyMap ? "#define USE_ANISOTROPYMAP" : "", e.clearcoatMap ? "#define USE_CLEARCOATMAP" : "", e.clearcoatRoughnessMap ? "#define USE_CLEARCOAT_ROUGHNESSMAP" : "", e.clearcoatNormalMap ? "#define USE_CLEARCOAT_NORMALMAP" : "", e.iridescenceMap ? "#define USE_IRIDESCENCEMAP" : "", e.iridescenceThicknessMap ? "#define USE_IRIDESCENCE_THICKNESSMAP" : "", e.specularMap ? "#define USE_SPECULARMAP" : "", e.specularColorMap ? "#define USE_SPECULAR_COLORMAP" : "", e.specularIntensityMap ? "#define USE_SPECULAR_INTENSITYMAP" : "", e.roughnessMap ? "#define USE_ROUGHNESSMAP" : "", e.metalnessMap ? "#define USE_METALNESSMAP" : "", e.alphaMap ? "#define USE_ALPHAMAP" : "", e.alphaHash ? "#define USE_ALPHAHASH" : "", e.transmission ? "#define USE_TRANSMISSION" : "", e.transmissionMap ? "#define USE_TRANSMISSIONMAP" : "", e.thicknessMap ? "#define USE_THICKNESSMAP" : "", e.sheenColorMap ? "#define USE_SHEEN_COLORMAP" : "", e.sheenRoughnessMap ? "#define USE_SHEEN_ROUGHNESSMAP" : "", e.mapUv ? "#define MAP_UV " + e.mapUv : "", e.alphaMapUv ? "#define ALPHAMAP_UV " + e.alphaMapUv : "", e.lightMapUv ? "#define LIGHTMAP_UV " + e.lightMapUv : "", e.aoMapUv ? "#define AOMAP_UV " + e.aoMapUv : "", e.emissiveMapUv ? "#define EMISSIVEMAP_UV " + e.emissiveMapUv : "", e.bumpMapUv ? "#define BUMPMAP_UV " + e.bumpMapUv : "", e.normalMapUv ? "#define NORMALMAP_UV " + e.normalMapUv : "", e.displacementMapUv ? "#define DISPLACEMENTMAP_UV " + e.displacementMapUv : "", e.metalnessMapUv ? "#define METALNESSMAP_UV " + e.metalnessMapUv : "", e.roughnessMapUv ? "#define ROUGHNESSMAP_UV " + e.roughnessMapUv : "", e.anisotropyMapUv ? "#define ANISOTROPYMAP_UV " + e.anisotropyMapUv : "", e.clearcoatMapUv ? "#define CLEARCOATMAP_UV " + e.clearcoatMapUv : "", e.clearcoatNormalMapUv ? "#define CLEARCOAT_NORMALMAP_UV " + e.clearcoatNormalMapUv : "", e.clearcoatRoughnessMapUv ? "#define CLEARCOAT_ROUGHNESSMAP_UV " + e.clearcoatRoughnessMapUv : "", e.iridescenceMapUv ? "#define IRIDESCENCEMAP_UV " + e.iridescenceMapUv : "", e.iridescenceThicknessMapUv ? "#define IRIDESCENCE_THICKNESSMAP_UV " + e.iridescenceThicknessMapUv : "", e.sheenColorMapUv ? "#define SHEEN_COLORMAP_UV " + e.sheenColorMapUv : "", e.sheenRoughnessMapUv ? "#define SHEEN_ROUGHNESSMAP_UV " + e.sheenRoughnessMapUv : "", e.specularMapUv ? "#define SPECULARMAP_UV " + e.specularMapUv : "", e.specularColorMapUv ? "#define SPECULAR_COLORMAP_UV " + e.specularColorMapUv : "", e.specularIntensityMapUv ? "#define SPECULAR_INTENSITYMAP_UV " + e.specularIntensityMapUv : "", e.transmissionMapUv ? "#define TRANSMISSIONMAP_UV " + e.transmissionMapUv : "", e.thicknessMapUv ? "#define THICKNESSMAP_UV " + e.thicknessMapUv : "", e.vertexTangents && e.flatShading === false ? "#define USE_TANGENT" : "", e.vertexNormals ? "#define HAS_NORMAL" : "", e.vertexColors ? "#define USE_COLOR" : "", e.vertexAlphas ? "#define USE_COLOR_ALPHA" : "", e.vertexUv1s ? "#define USE_UV1" : "", e.vertexUv2s ? "#define USE_UV2" : "", e.vertexUv3s ? "#define USE_UV3" : "", e.pointsUvs ? "#define USE_POINTS_UV" : "", e.flatShading ? "#define FLAT_SHADED" : "", e.skinning ? "#define USE_SKINNING" : "", e.morphTargets ? "#define USE_MORPHTARGETS" : "", e.morphNormals && e.flatShading === false ? "#define USE_MORPHNORMALS" : "", e.morphColors ? "#define USE_MORPHCOLORS" : "", e.morphTargetsCount > 0 ? "#define MORPHTARGETS_TEXTURE_STRIDE " + e.morphTextureStride : "", e.morphTargetsCount > 0 ? "#define MORPHTARGETS_COUNT " + e.morphTargetsCount : "", e.doubleSided ? "#define DOUBLE_SIDED" : "", e.flipSided ? "#define FLIP_SIDED" : "", e.shadowMapEnabled ? "#define USE_SHADOWMAP" : "", e.shadowMapEnabled ? "#define " + l : "", e.sizeAttenuation ? "#define USE_SIZEATTENUATION" : "", e.numLightProbes > 0 ? "#define USE_LIGHT_PROBES" : "", e.logarithmicDepthBuffer ? "#define USE_LOGARITHMIC_DEPTH_BUFFER" : "", e.reversedDepthBuffer ? "#define USE_REVERSED_DEPTH_BUFFER" : "", "uniform mat4 modelMatrix;", "uniform mat4 modelViewMatrix;", "uniform mat4 projectionMatrix;", "uniform mat4 viewMatrix;", "uniform mat3 normalMatrix;", "uniform vec3 cameraPosition;", "uniform bool isOrthographic;", "#ifdef USE_INSTANCING", "	attribute mat4 instanceMatrix;", "#endif", "#ifdef USE_INSTANCING_COLOR", "	attribute vec3 instanceColor;", "#endif", "#ifdef USE_INSTANCING_MORPH", "	uniform sampler2D morphTexture;", "#endif", "attribute vec3 position;", "attribute vec3 normal;", "attribute vec2 uv;", "#ifdef USE_UV1", "	attribute vec2 uv1;", "#endif", "#ifdef USE_UV2", "	attribute vec2 uv2;", "#endif", "#ifdef USE_UV3", "	attribute vec2 uv3;", "#endif", "#ifdef USE_TANGENT", "	attribute vec4 tangent;", "#endif", "#if defined( USE_COLOR_ALPHA )", "	attribute vec4 color;", "#elif defined( USE_COLOR )", "	attribute vec3 color;", "#endif", "#ifdef USE_SKINNING", "	attribute vec4 skinIndex;", "	attribute vec4 skinWeight;", "#endif", `
`].filter(Hr).join(`
`), d = [ad(e), "#define SHADER_TYPE " + e.shaderType, "#define SHADER_NAME " + e.shaderName, _, e.useFog && e.fog ? "#define USE_FOG" : "", e.useFog && e.fogExp2 ? "#define FOG_EXP2" : "", e.alphaToCoverage ? "#define ALPHA_TO_COVERAGE" : "", e.map ? "#define USE_MAP" : "", e.matcap ? "#define USE_MATCAP" : "", e.envMap ? "#define USE_ENVMAP" : "", e.envMap ? "#define " + c : "", e.envMap ? "#define " + u : "", e.envMap ? "#define " + p : "", h ? "#define CUBEUV_TEXEL_WIDTH " + h.texelWidth : "", h ? "#define CUBEUV_TEXEL_HEIGHT " + h.texelHeight : "", h ? "#define CUBEUV_MAX_MIP " + h.maxMip + ".0" : "", e.lightMap ? "#define USE_LIGHTMAP" : "", e.aoMap ? "#define USE_AOMAP" : "", e.bumpMap ? "#define USE_BUMPMAP" : "", e.normalMap ? "#define USE_NORMALMAP" : "", e.normalMapObjectSpace ? "#define USE_NORMALMAP_OBJECTSPACE" : "", e.normalMapTangentSpace ? "#define USE_NORMALMAP_TANGENTSPACE" : "", e.packedNormalMap ? "#define USE_PACKED_NORMALMAP" : "", e.emissiveMap ? "#define USE_EMISSIVEMAP" : "", e.anisotropy ? "#define USE_ANISOTROPY" : "", e.anisotropyMap ? "#define USE_ANISOTROPYMAP" : "", e.clearcoat ? "#define USE_CLEARCOAT" : "", e.clearcoatMap ? "#define USE_CLEARCOATMAP" : "", e.clearcoatRoughnessMap ? "#define USE_CLEARCOAT_ROUGHNESSMAP" : "", e.clearcoatNormalMap ? "#define USE_CLEARCOAT_NORMALMAP" : "", e.dispersion ? "#define USE_DISPERSION" : "", e.retroreflection ? "#define USE_RETROREFLECTION" : "", e.iridescence ? "#define USE_IRIDESCENCE" : "", e.iridescenceMap ? "#define USE_IRIDESCENCEMAP" : "", e.iridescenceThicknessMap ? "#define USE_IRIDESCENCE_THICKNESSMAP" : "", e.specularMap ? "#define USE_SPECULARMAP" : "", e.specularColorMap ? "#define USE_SPECULAR_COLORMAP" : "", e.specularIntensityMap ? "#define USE_SPECULAR_INTENSITYMAP" : "", e.roughnessMap ? "#define USE_ROUGHNESSMAP" : "", e.metalnessMap ? "#define USE_METALNESSMAP" : "", e.alphaMap ? "#define USE_ALPHAMAP" : "", e.alphaTest ? "#define USE_ALPHATEST" : "", e.alphaHash ? "#define USE_ALPHAHASH" : "", e.sheen ? "#define USE_SHEEN" : "", e.sheenColorMap ? "#define USE_SHEEN_COLORMAP" : "", e.sheenRoughnessMap ? "#define USE_SHEEN_ROUGHNESSMAP" : "", e.transmission ? "#define USE_TRANSMISSION" : "", e.transmissionMap ? "#define USE_TRANSMISSIONMAP" : "", e.thicknessMap ? "#define USE_THICKNESSMAP" : "", e.vertexTangents && e.flatShading === false ? "#define USE_TANGENT" : "", e.vertexColors || e.instancingColor ? "#define USE_COLOR" : "", e.vertexAlphas || e.batchingColor ? "#define USE_COLOR_ALPHA" : "", e.vertexUv1s ? "#define USE_UV1" : "", e.vertexUv2s ? "#define USE_UV2" : "", e.vertexUv3s ? "#define USE_UV3" : "", e.pointsUvs ? "#define USE_POINTS_UV" : "", e.gradientMap ? "#define USE_GRADIENTMAP" : "", e.flatShading ? "#define FLAT_SHADED" : "", e.doubleSided ? "#define DOUBLE_SIDED" : "", e.flipSided ? "#define FLIP_SIDED" : "", e.shadowMapEnabled ? "#define USE_SHADOWMAP" : "", e.shadowMapEnabled ? "#define " + l : "", e.premultipliedAlpha ? "#define PREMULTIPLIED_ALPHA" : "", e.numLightProbes > 0 ? "#define USE_LIGHT_PROBES" : "", e.numLightProbeGrids > 0 ? "#define USE_LIGHT_PROBES_GRID" : "", e.decodeVideoTexture ? "#define DECODE_VIDEO_TEXTURE" : "", e.decodeVideoTextureEmissive ? "#define DECODE_VIDEO_TEXTURE_EMISSIVE" : "", e.logarithmicDepthBuffer ? "#define USE_LOGARITHMIC_DEPTH_BUFFER" : "", e.reversedDepthBuffer ? "#define USE_REVERSED_DEPTH_BUFFER" : "", "uniform mat4 viewMatrix;", "uniform vec3 cameraPosition;", "uniform bool isOrthographic;", e.toneMapping !== Nn ? "#define TONE_MAPPING" : "", e.toneMapping !== Nn ? te.tonemapping_pars_fragment : "", e.toneMapping !== Nn ? l_("toneMapping", e.toneMapping) : "", e.dithering ? "#define DITHERING" : "", e.opaque ? "#define OPAQUE" : "", te.colorspace_pars_fragment, a_("linearToOutputTexel", e.outputColorSpace), c_(), e.useDepthPacking ? "#define DEPTH_PACKING " + e.depthPacking : "", `
`].filter(Hr).join(`
`)), a = Hc(a), a = id(a, e), a = sd(a, e), o = Hc(o), o = id(o, e), o = sd(o, e), a = rd(a), o = rd(o), e.isRawShaderMaterial !== true && (x = `#version 300 es
`, g = [m, "#define attribute in", "#define varying out", "#define texture2D texture"].join(`
`) + `
` + g, d = ["#define varying in", e.glslVersion === ji ? "" : "layout(location = 0) out highp vec4 pc_fragColor;", e.glslVersion === ji ? "" : "#define gl_FragColor pc_fragColor", "#define gl_FragDepthEXT gl_FragDepth", "#define texture2D texture", "#define textureCube texture", "#define texture2DProj textureProj", "#define texture2DLodEXT textureLod", "#define texture2DProjLodEXT textureProjLod", "#define textureCubeLodEXT textureLod", "#define texture2DGradEXT textureGrad", "#define texture2DProjGradEXT textureProjGrad", "#define textureCubeGradEXT textureGrad"].join(`
`) + `
` + d);
    let L = x + g + a, w = x + d + o, E = td(s, s.VERTEX_SHADER, L), T = td(s, s.FRAGMENT_SHADER, w);
    s.attachShader(y, E), s.attachShader(y, T), e.index0AttributeName !== void 0 ? s.bindAttribLocation(y, 0, e.index0AttributeName) : e.hasPositionAttribute === true && s.bindAttribLocation(y, 0, "position"), s.linkProgram(y);
    function D(N) {
      if (i.debug.checkShaderErrors) {
        let G = s.getProgramInfoLog(y) || "", V = s.getShaderInfoLog(E) || "", P = s.getShaderInfoLog(T) || "", H = G.trim(), Q = V.trim(), j = P.trim(), ct = true, Z = true;
        if (s.getProgramParameter(y, s.LINK_STATUS) === false) if (ct = false, typeof i.debug.onShaderError == "function") i.debug.onShaderError(s, y, E, T);
        else {
          let rt = nd(s, E, "vertex"), ut = nd(s, T, "fragment");
          Yt("WebGLProgram: Shader Error " + s.getError() + " - VALIDATE_STATUS " + s.getProgramParameter(y, s.VALIDATE_STATUS) + `

Material Name: ` + N.name + `
Material Type: ` + N.type + `

Program Info Log: ` + H + `
` + rt + `
` + ut);
        }
        else H !== "" ? Xt("WebGLProgram: Program Info Log:", H) : (Q === "" || j === "") && (Z = false);
        Z && (N.diagnostics = { runnable: ct, programLog: H, vertexShader: { log: Q, prefix: g }, fragmentShader: { log: j, prefix: d } });
      }
      s.deleteShader(E), s.deleteShader(T), v = new Gs(s, y), A = d_(s, y);
    }
    let v;
    this.getUniforms = function() {
      return v === void 0 && D(this), v;
    };
    let A;
    this.getAttributes = function() {
      return A === void 0 && D(this), A;
    };
    let F = e.rendererExtensionParallelShaderCompile === false;
    return this.isReady = function() {
      return F === false && (F = s.getProgramParameter(y, n_)), F;
    }, this.destroy = function() {
      n.releaseStatesOfProgram(this), s.deleteProgram(y), this.program = void 0;
    }, this.type = e.shaderType, this.name = e.shaderName, this.id = i_++, this.cacheKey = t, this.usedTimes = 1, this.program = y, this.vertexShader = E, this.fragmentShader = T, this;
  }
  var C_ = 0, Wc = class {
    constructor() {
      this.shaderCache = /* @__PURE__ */ new Map(), this.materialCache = /* @__PURE__ */ new Map();
    }
    update(t, e, n) {
      let s = this._getShaderCacheForMaterial(t);
      return s.has(e) === false && (s.add(e), e.usedTimes++), s.has(n) === false && (s.add(n), n.usedTimes++), this;
    }
    remove(t) {
      let e = this.materialCache.get(t);
      for (let n of e) n.usedTimes--, n.usedTimes === 0 && this.shaderCache.delete(n.code);
      return this.materialCache.delete(t), this;
    }
    getVertexShaderStage(t) {
      return this._getShaderStage(t.vertexShader);
    }
    getFragmentShaderStage(t) {
      return this._getShaderStage(t.fragmentShader);
    }
    dispose() {
      this.shaderCache.clear(), this.materialCache.clear();
    }
    _getShaderCacheForMaterial(t) {
      let e = this.materialCache, n = e.get(t);
      return n === void 0 && (n = /* @__PURE__ */ new Set(), e.set(t, n)), n;
    }
    _getShaderStage(t) {
      let e = this.shaderCache, n = e.get(t);
      return n === void 0 && (n = new Xc(t), e.set(t, n)), n;
    }
  }, Xc = class {
    constructor(t) {
      this.id = C_++, this.code = t, this.usedTimes = 0;
    }
  };
  function R_(i) {
    return i === Li || i === Br || i === zr;
  }
  function P_(i, t, e, n, s, r) {
    let a = new Ts(), o = new Wc(), l = /* @__PURE__ */ new Set(), c = [], u = /* @__PURE__ */ new Map(), p = n.logarithmicDepthBuffer, h = n.precision, m = { MeshDepthMaterial: "depth", MeshDistanceMaterial: "distance", MeshNormalMaterial: "normal", MeshBasicMaterial: "basic", MeshLambertMaterial: "lambert", MeshPhongMaterial: "phong", MeshToonMaterial: "toon", MeshStandardMaterial: "physical", MeshPhysicalMaterial: "physical", MeshMatcapMaterial: "matcap", LineBasicMaterial: "basic", LineDashedMaterial: "dashed", PointsMaterial: "points", ShadowMaterial: "shadow", SpriteMaterial: "sprite" };
    function _(v) {
      return l.add(v), v === 0 ? "uv" : `uv${v}`;
    }
    function y(v, A, F, N, G, V) {
      let P = N.fog, H = G.geometry, Q = v.isMeshStandardMaterial || v.isMeshLambertMaterial || v.isMeshPhongMaterial ? N.environment : null, j = v.isMeshStandardMaterial || v.isMeshLambertMaterial && !v.envMap || v.isMeshPhongMaterial && !v.envMap, ct = t.get(v.envMap || Q, j), Z = ct && ct.mapping === Lr ? ct.image.height : null, rt = m[v.type];
      v.precision !== null && (h = n.getMaxPrecision(v.precision), h !== v.precision && Xt("WebGLProgram.getParameters:", v.precision, "not supported, using", h, "instead."));
      let ut = H.morphAttributes.position || H.morphAttributes.normal || H.morphAttributes.color, Bt = ut !== void 0 ? ut.length : 0, Tt = 0;
      H.morphAttributes.position !== void 0 && (Tt = 1), H.morphAttributes.normal !== void 0 && (Tt = 2), H.morphAttributes.color !== void 0 && (Tt = 3);
      let jt, qt, Kt, tt;
      if (rt) {
        let me = Yn[rt];
        jt = me.vertexShader, qt = me.fragmentShader;
      } else {
        jt = v.vertexShader, qt = v.fragmentShader;
        let me = o.getVertexShaderStage(v), le = o.getFragmentShaderStage(v);
        o.update(v, me, le), Kt = me.id, tt = le.id;
      }
      let at = i.getRenderTarget(), Rt = i.state.buffers.depth.getReversed(), Wt = G.isInstancedMesh === true, Pt = G.isBatchedMesh === true, Jt = !!v.map, fe = !!v.matcap, dt = !!ct, _t = !!v.aoMap, bt = !!v.lightMap, gt = !!v.bumpMap && v.wireframe === false, Et = !!v.normalMap, lt = !!v.displacementMap, ot = !!v.emissiveMap, ft = !!v.metalnessMap, Mt = !!v.roughnessMap, S = v.anisotropy > 0, Y = v.clearcoat > 0, J = v.dispersion > 0, b = v.retroreflectivity > 0, f = v.iridescence > 0, C = v.sheen > 0, I = v.transmission > 0, O = S && !!v.anisotropyMap, st = Y && !!v.clearcoatMap, nt = Y && !!v.clearcoatNormalMap, k = Y && !!v.clearcoatRoughnessMap, z = f && !!v.iridescenceMap, et = f && !!v.iridescenceThicknessMap, ht = C && !!v.sheenColorMap, q = C && !!v.sheenRoughnessMap, $ = !!v.specularMap, mt = !!v.specularColorMap, vt = !!v.specularIntensityMap, At = I && !!v.transmissionMap, R = I && !!v.thicknessMap, yt = !!v.gradientMap, it = !!v.alphaMap, St = v.alphaTest > 0, wt = !!v.alphaHash, pt = !!v.extensions, Ot = Nn;
      v.toneMapped && (at === null || at.isXRRenderTarget === true) && (Ot = i.toneMapping);
      let Vt = { shaderID: rt, shaderType: v.type, shaderName: v.name, vertexShader: jt, fragmentShader: qt, defines: v.defines, customVertexShaderID: Kt, customFragmentShaderID: tt, isRawShaderMaterial: v.isRawShaderMaterial === true, glslVersion: v.glslVersion, precision: h, batching: Pt, batchingColor: Pt && G._colorsTexture !== null, instancing: Wt, instancingColor: Wt && G.instanceColor !== null, instancingMorph: Wt && G.morphTexture !== null, outputColorSpace: at === null ? i.outputColorSpace : at.isXRRenderTarget === true ? at.texture.colorSpace : se.workingColorSpace, alphaToCoverage: !!v.alphaToCoverage, map: Jt, matcap: fe, envMap: dt, envMapMode: dt && ct.mapping, envMapCubeUVHeight: Z, aoMap: _t, lightMap: bt, bumpMap: gt, normalMap: Et, displacementMap: lt, emissiveMap: ot, normalMapObjectSpace: Et && v.normalMapType === Au, normalMapTangentSpace: Et && v.normalMapType === Ec, packedNormalMap: Et && v.normalMapType === Ec && R_(v.normalMap.format), metalnessMap: ft, roughnessMap: Mt, anisotropy: S, anisotropyMap: O, clearcoat: Y, clearcoatMap: st, clearcoatNormalMap: nt, clearcoatRoughnessMap: k, dispersion: J, retroreflection: b, iridescence: f, iridescenceMap: z, iridescenceThicknessMap: et, sheen: C, sheenColorMap: ht, sheenRoughnessMap: q, specularMap: $, specularColorMap: mt, specularIntensityMap: vt, transmission: I, transmissionMap: At, thicknessMap: R, gradientMap: yt, opaque: v.transparent === false && v.blending === Us && v.alphaToCoverage === false, alphaMap: it, alphaTest: St, alphaHash: wt, combine: v.combine, mapUv: Jt && _(v.map.channel), aoMapUv: _t && _(v.aoMap.channel), lightMapUv: bt && _(v.lightMap.channel), bumpMapUv: gt && _(v.bumpMap.channel), normalMapUv: Et && _(v.normalMap.channel), displacementMapUv: lt && _(v.displacementMap.channel), emissiveMapUv: ot && _(v.emissiveMap.channel), metalnessMapUv: ft && _(v.metalnessMap.channel), roughnessMapUv: Mt && _(v.roughnessMap.channel), anisotropyMapUv: O && _(v.anisotropyMap.channel), clearcoatMapUv: st && _(v.clearcoatMap.channel), clearcoatNormalMapUv: nt && _(v.clearcoatNormalMap.channel), clearcoatRoughnessMapUv: k && _(v.clearcoatRoughnessMap.channel), iridescenceMapUv: z && _(v.iridescenceMap.channel), iridescenceThicknessMapUv: et && _(v.iridescenceThicknessMap.channel), sheenColorMapUv: ht && _(v.sheenColorMap.channel), sheenRoughnessMapUv: q && _(v.sheenRoughnessMap.channel), specularMapUv: $ && _(v.specularMap.channel), specularColorMapUv: mt && _(v.specularColorMap.channel), specularIntensityMapUv: vt && _(v.specularIntensityMap.channel), transmissionMapUv: At && _(v.transmissionMap.channel), thicknessMapUv: R && _(v.thicknessMap.channel), alphaMapUv: it && _(v.alphaMap.channel), vertexTangents: !!H.attributes.tangent && (Et || S), vertexNormals: !!H.attributes.normal, vertexColors: v.vertexColors, vertexAlphas: v.vertexColors === true && !!H.attributes.color && H.attributes.color.itemSize === 4, pointsUvs: G.isPoints === true && !!H.attributes.uv && (Jt || it), fog: !!P, useFog: v.fog === true, fogExp2: !!P && P.isFogExp2, flatShading: v.wireframe === false && (v.flatShading === true || H.attributes.normal === void 0 && Et === false && (v.isMeshLambertMaterial || v.isMeshPhongMaterial || v.isMeshStandardMaterial || v.isMeshPhysicalMaterial)), sizeAttenuation: v.sizeAttenuation === true, logarithmicDepthBuffer: p, reversedDepthBuffer: Rt, skinning: G.isSkinnedMesh === true, hasPositionAttribute: H.attributes.position !== void 0, morphTargets: H.morphAttributes.position !== void 0, morphNormals: H.morphAttributes.normal !== void 0, morphColors: H.morphAttributes.color !== void 0, morphTargetsCount: Bt, morphTextureStride: Tt, numSunLights: A.sun.length, numDirLights: A.directional.length, numPointLights: A.point.length, numSpotLights: A.spot.length, numSpotLightMaps: A.spotLightMap.length, numRectAreaLights: A.rectArea.length, numHemiLights: A.hemi.length, numSunLightShadows: A.sunShadowMap.length, numDirLightShadows: A.directionalShadowMap.length, numPointLightShadows: A.pointShadowMap.length, numSpotLightShadows: A.spotShadowMap.length, numSpotLightShadowsWithMaps: A.numSpotLightShadowsWithMaps, numLightProbes: A.numLightProbes, numLightProbeGrids: V.length, numClippingPlanes: r.numPlanes, numClipIntersection: r.numIntersection, dithering: v.dithering, shadowMapEnabled: i.shadowMap.enabled && F.length > 0, shadowMapType: i.shadowMap.type, toneMapping: Ot, decodeVideoTexture: Jt && v.map.isVideoTexture === true && se.getTransfer(v.map.colorSpace) === he, decodeVideoTextureEmissive: ot && v.emissiveMap.isVideoTexture === true && se.getTransfer(v.emissiveMap.colorSpace) === he, premultipliedAlpha: v.premultipliedAlpha, doubleSided: v.side === dn, flipSided: v.side === an, useDepthPacking: v.depthPacking >= 0, depthPacking: v.depthPacking || 0, index0AttributeName: v.index0AttributeName, extensionClipCullDistance: pt && v.extensions.clipCullDistance === true && e.has("WEBGL_clip_cull_distance"), extensionMultiDraw: (pt && v.extensions.multiDraw === true || Pt) && e.has("WEBGL_multi_draw"), rendererExtensionParallelShaderCompile: e.has("KHR_parallel_shader_compile"), customProgramCacheKey: v.customProgramCacheKey() };
      return Vt.vertexUv1s = l.has(1), Vt.vertexUv2s = l.has(2), Vt.vertexUv3s = l.has(3), l.clear(), Vt;
    }
    function g(v) {
      let A = [];
      if (v.shaderID ? A.push(v.shaderID) : (A.push(v.customVertexShaderID), A.push(v.customFragmentShaderID)), v.defines !== void 0) for (let F in v.defines) A.push(F), A.push(v.defines[F]);
      return v.isRawShaderMaterial === false && (d(A, v), x(A, v), A.push(i.outputColorSpace)), A.push(v.customProgramCacheKey), A.join();
    }
    function d(v, A) {
      v.push(A.precision), v.push(A.outputColorSpace), v.push(A.envMapMode), v.push(A.envMapCubeUVHeight), v.push(A.mapUv), v.push(A.alphaMapUv), v.push(A.lightMapUv), v.push(A.aoMapUv), v.push(A.bumpMapUv), v.push(A.normalMapUv), v.push(A.displacementMapUv), v.push(A.emissiveMapUv), v.push(A.metalnessMapUv), v.push(A.roughnessMapUv), v.push(A.anisotropyMapUv), v.push(A.clearcoatMapUv), v.push(A.clearcoatNormalMapUv), v.push(A.clearcoatRoughnessMapUv), v.push(A.iridescenceMapUv), v.push(A.iridescenceThicknessMapUv), v.push(A.sheenColorMapUv), v.push(A.sheenRoughnessMapUv), v.push(A.specularMapUv), v.push(A.specularColorMapUv), v.push(A.specularIntensityMapUv), v.push(A.transmissionMapUv), v.push(A.thicknessMapUv), v.push(A.combine), v.push(A.fogExp2), v.push(A.sizeAttenuation), v.push(A.morphTargetsCount), v.push(A.morphAttributeCount), v.push(A.numSunLights), v.push(A.numDirLights), v.push(A.numPointLights), v.push(A.numSpotLights), v.push(A.numSpotLightMaps), v.push(A.numHemiLights), v.push(A.numRectAreaLights), v.push(A.numSunLightShadows), v.push(A.numDirLightShadows), v.push(A.numPointLightShadows), v.push(A.numSpotLightShadows), v.push(A.numSpotLightShadowsWithMaps), v.push(A.numLightProbes), v.push(A.shadowMapType), v.push(A.toneMapping), v.push(A.numClippingPlanes), v.push(A.numClipIntersection), v.push(A.depthPacking);
    }
    function x(v, A) {
      a.disableAll(), A.instancing && a.enable(0), A.instancingColor && a.enable(1), A.instancingMorph && a.enable(2), A.matcap && a.enable(3), A.envMap && a.enable(4), A.normalMapObjectSpace && a.enable(5), A.normalMapTangentSpace && a.enable(6), A.clearcoat && a.enable(7), A.iridescence && a.enable(8), A.alphaTest && a.enable(9), A.vertexColors && a.enable(10), A.vertexAlphas && a.enable(11), A.vertexUv1s && a.enable(12), A.vertexUv2s && a.enable(13), A.vertexUv3s && a.enable(14), A.vertexTangents && a.enable(15), A.anisotropy && a.enable(16), A.alphaHash && a.enable(17), A.batching && a.enable(18), A.dispersion && a.enable(19), A.retroreflection && a.enable(24), A.batchingColor && a.enable(20), A.gradientMap && a.enable(21), A.packedNormalMap && a.enable(22), A.vertexNormals && a.enable(23), v.push(a.mask), a.disableAll(), A.fog && a.enable(0), A.useFog && a.enable(1), A.flatShading && a.enable(2), A.logarithmicDepthBuffer && a.enable(3), A.reversedDepthBuffer && a.enable(4), A.skinning && a.enable(5), A.morphTargets && a.enable(6), A.morphNormals && a.enable(7), A.morphColors && a.enable(8), A.premultipliedAlpha && a.enable(9), A.shadowMapEnabled && a.enable(10), A.doubleSided && a.enable(11), A.flipSided && a.enable(12), A.useDepthPacking && a.enable(13), A.dithering && a.enable(14), A.transmission && a.enable(15), A.sheen && a.enable(16), A.opaque && a.enable(17), A.pointsUvs && a.enable(18), A.decodeVideoTexture && a.enable(19), A.decodeVideoTextureEmissive && a.enable(20), A.alphaToCoverage && a.enable(21), A.numLightProbeGrids > 0 && a.enable(22), A.hasPositionAttribute && a.enable(23), v.push(a.mask);
    }
    function L(v) {
      let A = m[v.type], F;
      if (A) {
        let N = Yn[A];
        F = Vu.clone(N.uniforms);
      } else F = v.uniforms;
      return F;
    }
    function w(v, A) {
      let F = u.get(A);
      return F !== void 0 ? ++F.usedTimes : (F = new A_(i, A, v, s), c.push(F), u.set(A, F)), F;
    }
    function E(v) {
      if (--v.usedTimes === 0) {
        let A = c.indexOf(v);
        c[A] = c[c.length - 1], c.pop(), u.delete(v.cacheKey), v.destroy();
      }
    }
    function T(v) {
      o.remove(v);
    }
    function D() {
      o.dispose();
    }
    return { getParameters: y, getProgramCacheKey: g, getUniforms: L, acquireProgram: w, releaseProgram: E, releaseShaderCache: T, programs: c, dispose: D };
  }
  function I_() {
    let i = /* @__PURE__ */ new WeakMap();
    function t(a) {
      return i.has(a);
    }
    function e(a) {
      let o = i.get(a);
      return o === void 0 && (o = {}, i.set(a, o)), o;
    }
    function n(a) {
      i.delete(a);
    }
    function s(a, o, l) {
      i.get(a)[o] = l;
    }
    function r() {
      i = /* @__PURE__ */ new WeakMap();
    }
    return { has: t, get: e, remove: n, update: s, dispose: r };
  }
  function L_(i, t) {
    return i.groupOrder !== t.groupOrder ? i.groupOrder - t.groupOrder : i.renderOrder !== t.renderOrder ? i.renderOrder - t.renderOrder : i.material.id !== t.material.id ? i.material.id - t.material.id : i.materialVariant !== t.materialVariant ? i.materialVariant - t.materialVariant : i.z !== t.z ? i.z - t.z : i.id - t.id;
  }
  function od(i, t) {
    return i.groupOrder !== t.groupOrder ? i.groupOrder - t.groupOrder : i.renderOrder !== t.renderOrder ? i.renderOrder - t.renderOrder : i.z !== t.z ? t.z - i.z : i.id - t.id;
  }
  function ld() {
    let i = [], t = 0, e = [], n = [], s = [];
    function r() {
      t = 0, e.length = 0, n.length = 0, s.length = 0;
    }
    function a(h) {
      let m = 0;
      return h.isInstancedMesh && (m += 2), h.isSkinnedMesh && (m += 1), m;
    }
    function o(h, m, _, y, g, d) {
      let x = i[t];
      return x === void 0 ? (x = { id: h.id, object: h, geometry: m, material: _, materialVariant: a(h), groupOrder: y, renderOrder: h.renderOrder, z: g, group: d }, i[t] = x) : (x.id = h.id, x.object = h, x.geometry = m, x.material = _, x.materialVariant = a(h), x.groupOrder = y, x.renderOrder = h.renderOrder, x.z = g, x.group = d), t++, x;
    }
    function l(h, m, _, y, g, d, x) {
      x.reversedDepth === true && (g = -g);
      let L = o(h, m, _, y, g, d);
      _.transmission > 0 ? n.push(L) : _.transparent === true ? s.push(L) : e.push(L);
    }
    function c(h, m, _, y, g, d) {
      let x = o(h, m, _, y, g, d);
      _.transmission > 0 ? n.unshift(x) : _.transparent === true ? s.unshift(x) : e.unshift(x);
    }
    function u(h, m) {
      e.length > 1 && e.sort(h || L_), n.length > 1 && n.sort(m || od), s.length > 1 && s.sort(m || od);
    }
    function p() {
      for (let h = t, m = i.length; h < m; h++) {
        let _ = i[h];
        if (_.id === null) break;
        _.id = null, _.object = null, _.geometry = null, _.material = null, _.group = null;
      }
    }
    return { opaque: e, transmissive: n, transparent: s, init: r, push: l, unshift: c, finish: p, sort: u };
  }
  function D_() {
    let i = /* @__PURE__ */ new WeakMap();
    function t(n, s) {
      let r = i.get(n), a;
      return r === void 0 ? (a = new ld(), i.set(n, [a])) : s >= r.length ? (a = new ld(), r.push(a)) : a = r[s], a;
    }
    function e() {
      i = /* @__PURE__ */ new WeakMap();
    }
    return { get: t, dispose: e };
  }
  function N_() {
    let i = {};
    return { get: function(t) {
      if (i[t.id] !== void 0) return i[t.id];
      let e;
      switch (t.type) {
        case "SunLight":
        case "DirectionalLight":
          e = { direction: new U(), color: new ie() };
          break;
        case "SpotLight":
          e = { position: new U(), direction: new U(), color: new ie(), distance: 0, coneCos: 0, penumbraCos: 0, decay: 0 };
          break;
        case "PointLight":
          e = { position: new U(), color: new ie(), distance: 0, decay: 0 };
          break;
        case "HemisphereLight":
          e = { direction: new U(), skyColor: new ie(), groundColor: new ie() };
          break;
        case "RectAreaLight":
          e = { color: new ie(), position: new U(), halfWidth: new U(), halfHeight: new U() };
          break;
      }
      return i[t.id] = e, e;
    } };
  }
  function U_() {
    let i = {};
    return { get: function(t) {
      if (i[t.id] !== void 0) return i[t.id];
      let e;
      switch (t.type) {
        case "SunLight":
        case "DirectionalLight":
          e = { shadowIntensity: 1, shadowBias: 0, shadowNormalBias: 0, shadowRadius: 1, shadowMapSize: new $t() };
          break;
        case "SpotLight":
          e = { shadowIntensity: 1, shadowBias: 0, shadowNormalBias: 0, shadowRadius: 1, shadowMapSize: new $t() };
          break;
        case "PointLight":
          e = { shadowIntensity: 1, shadowBias: 0, shadowNormalBias: 0, shadowRadius: 1, shadowMapSize: new $t(), shadowCameraNear: 1, shadowCameraFar: 1e3 };
          break;
      }
      return i[t.id] = e, e;
    } };
  }
  var F_ = 0;
  function O_(i, t) {
    return (t.castShadow ? 2 : 0) - (i.castShadow ? 2 : 0) + (t.map ? 1 : 0) - (i.map ? 1 : 0);
  }
  function B_(i) {
    let t = new N_(), e = U_(), n = { version: 0, hash: { sunLength: -1, directionalLength: -1, pointLength: -1, spotLength: -1, rectAreaLength: -1, hemiLength: -1, numSunShadows: -1, numDirectionalShadows: -1, numPointShadows: -1, numSpotShadows: -1, numSpotMaps: -1, numLightProbes: -1 }, ambient: [0, 0, 0], probe: [], sun: [], sunShadow: [], sunShadowMap: [], sunShadowMatrix: [], sunShadowCascade: [], directional: [], directionalShadow: [], directionalShadowMap: [], directionalShadowMatrix: [], spot: [], spotLightMap: [], spotShadow: [], spotShadowMap: [], spotLightMatrix: [], rectArea: [], rectAreaLTC1: null, rectAreaLTC2: null, point: [], pointShadow: [], pointShadowMap: [], pointShadowMatrix: [], hemi: [], numSpotLightShadowsWithMaps: 0, numLightProbes: 0 };
    for (let c = 0; c < 9; c++) n.probe.push(new U());
    let s = new U(), r = new Ht(), a = new Ht();
    function o(c) {
      let u = 0, p = 0, h = 0;
      for (let G = 0; G < 9; G++) n.probe[G].set(0, 0, 0);
      let m = 0, _ = 0, y = 0, g = 0, d = 0, x = 0, L = 0, w = 0, E = 0, T = 0, D = 0, v = 0, A = 0, F = 0;
      c.sort(O_);
      for (let G = 0, V = c.length; G < V; G++) {
        let P = c[G], H = P.color, Q = P.intensity, j = P.distance, ct = null;
        if (P.shadow && P.shadow.map && (P.shadow.map.texture.format === Li ? ct = P.shadow.map.texture : ct = P.shadow.map.depthTexture || P.shadow.map.texture), P.isAmbientLight) u += H.r * Q, p += H.g * Q, h += H.b * Q;
        else if (P.isLightProbe) {
          for (let Z = 0; Z < 9; Z++) n.probe[Z].addScaledVector(P.sh.coefficients[Z], Q);
          F++;
        } else if (P.isSunLight) {
          let Z = t.get(P);
          if (Z.color.copy(P.color).multiplyScalar(P.intensity), P.castShadow) {
            let rt = P.shadow, ut = e.get(P);
            ut.shadowIntensity = rt.intensity, ut.shadowBias = rt.bias, ut.shadowNormalBias = rt.normalBias, ut.shadowRadius = rt.radius, ut.shadowMapSize.copy(rt.mapSize).multiply(rt.getFrameExtents()), n.sunShadow[_] = ut, n.sunShadowMap[_] = ct;
            let Bt = rt.getViewportCount();
            for (let Tt = 0; Tt < Bt; Tt++) n.sunShadowMatrix[y + Tt] = rt.getMatrix(Tt), n.sunShadowCascade[y + Tt] = rt._cascadeData[Tt];
            y += Bt, _++;
          }
          n.sun[m] = Z, m++;
        } else if (P.isDirectionalLight) {
          let Z = t.get(P);
          if (Z.color.copy(P.color).multiplyScalar(P.intensity), P.castShadow) {
            let rt = P.shadow, ut = e.get(P);
            ut.shadowIntensity = rt.intensity, ut.shadowBias = rt.bias, ut.shadowNormalBias = rt.normalBias, ut.shadowRadius = rt.radius, ut.shadowMapSize = rt.mapSize, n.directionalShadow[g] = ut, n.directionalShadowMap[g] = ct, n.directionalShadowMatrix[g] = P.shadow.matrix, E++;
          }
          n.directional[g] = Z, g++;
        } else if (P.isSpotLight) {
          let Z = t.get(P);
          Z.position.setFromMatrixPosition(P.matrixWorld), Z.color.copy(H).multiplyScalar(Q), Z.distance = j, Z.coneCos = Math.cos(P.angle), Z.penumbraCos = Math.cos(P.angle * (1 - P.penumbra)), Z.decay = P.decay, n.spot[x] = Z;
          let rt = P.shadow;
          if (P.map && (n.spotLightMap[v] = P.map, v++, rt.updateMatrices(P), P.castShadow && A++), n.spotLightMatrix[x] = rt.matrix, P.castShadow) {
            let ut = e.get(P);
            ut.shadowIntensity = rt.intensity, ut.shadowBias = rt.bias, ut.shadowNormalBias = rt.normalBias, ut.shadowRadius = rt.radius, ut.shadowMapSize = rt.mapSize, n.spotShadow[x] = ut, n.spotShadowMap[x] = ct, D++;
          }
          x++;
        } else if (P.isRectAreaLight) {
          let Z = t.get(P);
          Z.color.copy(H).multiplyScalar(Q), Z.halfWidth.set(P.width * 0.5, 0, 0), Z.halfHeight.set(0, P.height * 0.5, 0), n.rectArea[L] = Z, L++;
        } else if (P.isPointLight) {
          let Z = t.get(P);
          if (Z.color.copy(P.color).multiplyScalar(P.intensity), Z.distance = P.distance, Z.decay = P.decay, P.castShadow) {
            let rt = P.shadow, ut = e.get(P);
            ut.shadowIntensity = rt.intensity, ut.shadowBias = rt.bias, ut.shadowNormalBias = rt.normalBias, ut.shadowRadius = rt.radius, ut.shadowMapSize = rt.mapSize, ut.shadowCameraNear = rt.camera.near, ut.shadowCameraFar = rt.camera.far, n.pointShadow[d] = ut, n.pointShadowMap[d] = ct, n.pointShadowMatrix[d] = P.shadow.matrix, T++;
          }
          n.point[d] = Z, d++;
        } else if (P.isHemisphereLight) {
          let Z = t.get(P);
          Z.skyColor.copy(P.color).multiplyScalar(Q), Z.groundColor.copy(P.groundColor).multiplyScalar(Q), n.hemi[w] = Z, w++;
        }
      }
      L > 0 && (i.has("OES_texture_float_linear") === true ? (n.rectAreaLTC1 = Ct.LTC_FLOAT_1, n.rectAreaLTC2 = Ct.LTC_FLOAT_2) : (n.rectAreaLTC1 = Ct.LTC_HALF_1, n.rectAreaLTC2 = Ct.LTC_HALF_2)), n.ambient[0] = u, n.ambient[1] = p, n.ambient[2] = h;
      let N = n.hash;
      (N.sunLength !== m || N.directionalLength !== g || N.pointLength !== d || N.spotLength !== x || N.rectAreaLength !== L || N.hemiLength !== w || N.numSunShadows !== _ || N.numDirectionalShadows !== E || N.numPointShadows !== T || N.numSpotShadows !== D || N.numSpotMaps !== v || N.numLightProbes !== F) && (n.sun.length = m, n.directional.length = g, n.spot.length = x, n.rectArea.length = L, n.point.length = d, n.hemi.length = w, n.sunShadow.length = _, n.sunShadowMap.length = _, n.sunShadowMatrix.length = y, n.sunShadowCascade.length = y, n.directionalShadow.length = E, n.directionalShadowMap.length = E, n.directionalShadowMatrix.length = E, n.pointShadow.length = T, n.pointShadowMap.length = T, n.pointShadowMatrix.length = T, n.spotShadow.length = D, n.spotShadowMap.length = D, n.spotLightMatrix.length = D + v - A, n.spotLightMap.length = v, n.numSpotLightShadowsWithMaps = A, n.numLightProbes = F, N.sunLength = m, N.directionalLength = g, N.pointLength = d, N.spotLength = x, N.rectAreaLength = L, N.hemiLength = w, N.numSunShadows = _, N.numDirectionalShadows = E, N.numPointShadows = T, N.numSpotShadows = D, N.numSpotMaps = v, N.numLightProbes = F, n.version = F_++);
    }
    function l(c, u) {
      let p = 0, h = 0, m = 0, _ = 0, y = 0, g = 0, d = u.matrixWorldInverse;
      for (let x = 0, L = c.length; x < L; x++) {
        let w = c[x];
        if (w.isSunLight) {
          let E = n.sun[p];
          E.direction.setFromMatrixPosition(w.matrixWorld), E.direction.transformDirection(d), p++;
        } else if (w.isDirectionalLight) {
          let E = n.directional[h];
          E.direction.setFromMatrixPosition(w.matrixWorld), s.setFromMatrixPosition(w.target.matrixWorld), E.direction.sub(s), E.direction.transformDirection(d), h++;
        } else if (w.isSpotLight) {
          let E = n.spot[_];
          E.position.setFromMatrixPosition(w.matrixWorld), E.position.applyMatrix4(d), E.direction.setFromMatrixPosition(w.matrixWorld), s.setFromMatrixPosition(w.target.matrixWorld), E.direction.sub(s), E.direction.transformDirection(d), _++;
        } else if (w.isRectAreaLight) {
          let E = n.rectArea[y];
          E.position.setFromMatrixPosition(w.matrixWorld), E.position.applyMatrix4(d), a.identity(), r.copy(w.matrixWorld), r.premultiply(d), a.extractRotation(r), E.halfWidth.set(w.width * 0.5, 0, 0), E.halfHeight.set(0, w.height * 0.5, 0), E.halfWidth.applyMatrix4(a), E.halfHeight.applyMatrix4(a), y++;
        } else if (w.isPointLight) {
          let E = n.point[m];
          E.position.setFromMatrixPosition(w.matrixWorld), E.position.applyMatrix4(d), m++;
        } else if (w.isHemisphereLight) {
          let E = n.hemi[g];
          E.direction.setFromMatrixPosition(w.matrixWorld), E.direction.transformDirection(d), g++;
        }
      }
    }
    return { setup: o, setupView: l, state: n };
  }
  function cd(i) {
    let t = new B_(i), e = [], n = [], s = [];
    function r(h) {
      p.camera = h, e.length = 0, n.length = 0, s.length = 0;
    }
    function a(h) {
      e.push(h);
    }
    function o(h) {
      n.push(h);
    }
    function l(h) {
      s.push(h);
    }
    function c() {
      t.setup(e);
    }
    function u(h) {
      t.setupView(e, h);
    }
    let p = { lightsArray: e, shadowsArray: n, lightProbeGridArray: s, camera: null, lights: t, transmissionRenderTarget: {}, textureUnits: 0 };
    return { init: r, state: p, setupLights: c, setupLightsView: u, pushLight: a, pushShadow: o, pushLightProbeGrid: l };
  }
  function z_(i) {
    let t = /* @__PURE__ */ new WeakMap();
    function e(s, r = 0) {
      let a = t.get(s), o;
      return a === void 0 ? (o = new cd(i), t.set(s, [o])) : r >= a.length ? (o = new cd(i), a.push(o)) : o = a[r], o;
    }
    function n() {
      t = /* @__PURE__ */ new WeakMap();
    }
    return { get: e, dispose: n };
  }
  var k_ = `void main() {
	gl_Position = vec4( position, 1.0 );
}`, V_ = `uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`, G_ = [new U(1, 0, 0), new U(-1, 0, 0), new U(0, 1, 0), new U(0, -1, 0), new U(0, 0, 1), new U(0, 0, -1)], H_ = [new U(0, -1, 0), new U(0, -1, 0), new U(0, 0, 1), new U(0, 0, -1), new U(0, -1, 0), new U(0, -1, 0)], hd = new Ht(), Gr = new U(), Bc = new U();
  function W_(i, t, e) {
    let n = new br(), s = new $t(), r = new $t(), a = new ve(), o = new to(), l = new eo(), c = {}, u = e.maxTextureSize, p = { [Ci]: an, [an]: Ci, [dn]: dn }, h = new Ue({ defines: { VSM_SAMPLES: 8 }, uniforms: { shadow_pass: { value: null }, resolution: { value: new $t() }, radius: { value: 4 } }, vertexShader: k_, fragmentShader: V_ }), m = h.clone();
    m.defines.HORIZONTAL_PASS = 1;
    let _ = new De();
    _.setAttribute("position", new _e(new Float32Array([-1, -1, 0.5, 3, -1, 0.5, -1, 3, 0.5]), 3));
    let y = new Ne(_, h), g = this;
    this.enabled = false, this.autoUpdate = true, this.needsUpdate = false, this.type = Ir;
    let d = this.type;
    this.render = function(T, D, v) {
      if (g.enabled === false || g.autoUpdate === false && g.needsUpdate === false || T.length === 0) return;
      this.type === su && (Xt("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."), this.type = Ir);
      let A = i.getRenderTarget(), F = i.getActiveCubeFace(), N = i.getActiveMipmapLevel(), G = i.state;
      G.setBlending(Xn), G.buffers.depth.getReversed() === true ? G.buffers.color.setClear(0, 0, 0, 0) : G.buffers.color.setClear(1, 1, 1, 1), G.buffers.depth.setTest(true), G.setScissorTest(false);
      let V = d !== this.type;
      V && D.traverse(function(P) {
        P.material && (Array.isArray(P.material) ? P.material.forEach((H) => H.needsUpdate = true) : P.material.needsUpdate = true);
      });
      for (let P = 0, H = T.length; P < H; P++) {
        let Q = T[P], j = Q.shadow;
        if (j === void 0) {
          Xt("WebGLShadowMap:", Q, "has no shadow.");
          continue;
        }
        if (j.autoUpdate === false && j.needsUpdate === false) continue;
        s.copy(j.mapSize);
        let ct = j.getFrameExtents();
        s.multiply(ct), r.copy(j.mapSize), (s.x > u || s.y > u) && (s.x > u && (r.x = Math.floor(u / ct.x), s.x = r.x * ct.x, j.mapSize.x = r.x), s.y > u && (r.y = Math.floor(u / ct.y), s.y = r.y * ct.y, j.mapSize.y = r.y));
        let Z = i.state.buffers.depth.getReversed();
        if (j.camera._reversedDepth = Z, j.map === null || V === true) {
          if (j.map !== null && (j.map.depthTexture !== null && (j.map.depthTexture.dispose(), j.map.depthTexture = null), j.map.dispose()), this.type === Ns) {
            if (Q.isPointLight) {
              Xt("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");
              continue;
            }
            j.map = new Ke(s.x, s.y, { format: Li, type: Fn, minFilter: Xe, magFilter: Xe, generateMipmaps: false }), j.map.texture.name = Q.name + ".shadowMap", j.map.depthTexture = new Si(s.x, s.y, fn), j.map.depthTexture.name = Q.name + ".shadowMapDepth", j.map.depthTexture.format = Wn, j.map.depthTexture.compareFunction = null, j.map.depthTexture.minFilter = Ee, j.map.depthTexture.magFilter = Ee;
          } else Q.isPointLight ? (j.map = new rl(s.x), j.map.depthTexture = new ja(s.x, Un)) : (j.map = new Ke(s.x, s.y), j.map.depthTexture = new Si(s.x, s.y, Un)), j.map.depthTexture.name = Q.name + ".shadowMap", j.map.depthTexture.format = Wn, this.type === Ir ? (j.map.depthTexture.compareFunction = Z ? el : tl, j.map.depthTexture.minFilter = Xe, j.map.depthTexture.magFilter = Xe) : (j.map.depthTexture.compareFunction = null, j.map.depthTexture.minFilter = Ee, j.map.depthTexture.magFilter = Ee);
          j.camera.updateProjectionMatrix();
        }
        j.map.isWebGLCubeRenderTarget !== true && (j.map.width !== s.x || j.map.height !== s.y) && j.map.setSize(s.x, s.y);
        let rt = j.map.isWebGLCubeRenderTarget ? 6 : j.getViewportCount();
        Q.isPointLight !== true && j.updateMatrices(Q, v);
        for (let ut = 0; ut < rt; ut++) {
          let Bt = j.getCamera(ut);
          if (Q.isPointLight) {
            let Tt = j.camera, jt = j.matrix, qt = Q.distance || Tt.far;
            qt !== Tt.far && (Tt.far = qt, Tt.updateProjectionMatrix()), Gr.setFromMatrixPosition(Q.matrixWorld), Tt.position.copy(Gr), Bc.copy(Tt.position), Bc.add(G_[ut]), Tt.up.copy(H_[ut]), Tt.lookAt(Bc), Tt.updateMatrixWorld(), jt.makeTranslation(-Gr.x, -Gr.y, -Gr.z), hd.multiplyMatrices(Tt.projectionMatrix, Tt.matrixWorldInverse), j._frustum.setFromProjectionMatrix(hd, Tt.coordinateSystem, Tt.reversedDepth);
          }
          if (j.map.isWebGLCubeRenderTarget) i.setRenderTarget(j.map, ut), i.clear();
          else {
            ut === 0 && (i.setRenderTarget(j.map), i.clear());
            let Tt = j.getViewport(ut);
            a.set(r.x * Tt.x, r.y * Tt.y, r.x * Tt.z, r.y * Tt.w), G.viewport(a);
          }
          n = j.getFrustum(ut), w(D, v, Bt, Q, this.type);
        }
        j.isPointLightShadow !== true && this.type === Ns && x(j, v), j.needsUpdate = false;
      }
      d = this.type, g.needsUpdate = false, i.setRenderTarget(A, F, N);
    };
    function x(T, D) {
      let v = t.update(y);
      h.defines.VSM_SAMPLES !== T.blurSamples && (h.defines.VSM_SAMPLES = T.blurSamples, m.defines.VSM_SAMPLES = T.blurSamples, h.needsUpdate = true, m.needsUpdate = true), T.mapPass === null ? T.mapPass = new Ke(s.x, s.y, { format: Li, type: Fn }) : (T.mapPass.width !== T.map.width || T.mapPass.height !== T.map.height) && T.mapPass.setSize(T.map.width, T.map.height), h.uniforms.shadow_pass.value = T.map.depthTexture, h.uniforms.resolution.value.set(T.map.width, T.map.height), h.uniforms.radius.value = T.radius, i.setRenderTarget(T.mapPass), i.clear(), i.renderBufferDirect(D, null, v, h, y, null), m.uniforms.shadow_pass.value = T.mapPass.texture, m.uniforms.resolution.value.set(T.map.width, T.map.height), m.uniforms.radius.value = T.radius, i.setRenderTarget(T.map), i.clear(), i.renderBufferDirect(D, null, v, m, y, null);
    }
    function L(T, D, v, A) {
      let F = null, N = v.isPointLight === true ? T.customDistanceMaterial : T.customDepthMaterial;
      if (N !== void 0) F = N;
      else if (F = v.isPointLight === true ? l : o, i.localClippingEnabled && D.clipShadows === true && Array.isArray(D.clippingPlanes) && D.clippingPlanes.length !== 0 || D.displacementMap && D.displacementScale !== 0 || D.alphaMap && D.alphaTest > 0 || D.map && D.alphaTest > 0 || D.alphaToCoverage === true) {
        let G = F.uuid, V = D.uuid, P = c[G];
        P === void 0 && (P = {}, c[G] = P);
        let H = P[V];
        H === void 0 && (H = F.clone(), P[V] = H, D.addEventListener("dispose", E)), F = H;
      }
      if (F.visible = D.visible, F.wireframe = D.wireframe, A === Ns ? F.side = D.shadowSide !== null ? D.shadowSide : D.side : F.side = D.shadowSide !== null ? D.shadowSide : p[D.side], F.alphaMap = D.alphaMap, F.alphaTest = D.alphaToCoverage === true ? 0.5 : D.alphaTest, F.map = D.map, F.clipShadows = D.clipShadows, F.clippingPlanes = D.clippingPlanes, F.clipIntersection = D.clipIntersection, F.displacementMap = D.displacementMap, F.displacementScale = D.displacementScale, F.displacementBias = D.displacementBias, F.wireframeLinewidth = D.wireframeLinewidth, F.linewidth = D.linewidth, v.isPointLight === true && F.isMeshDistanceMaterial === true) {
        let G = i.properties.get(F);
        G.light = v;
      }
      return F;
    }
    function w(T, D, v, A, F) {
      if (T.visible === false) return;
      if (T.layers.test(D.layers) && (T.isMesh || T.isLine || T.isPoints) && (T.castShadow || T.receiveShadow && F === Ns) && (!T.frustumCulled || T.intersectsFrustum(n))) {
        T.modelViewMatrix.multiplyMatrices(v.matrixWorldInverse, T.matrixWorld);
        let V = t.update(T), P = T.material;
        if (Array.isArray(P)) {
          let H = V.groups;
          for (let Q = 0, j = H.length; Q < j; Q++) {
            let ct = H[Q], Z = P[ct.materialIndex];
            if (Z && Z.visible) {
              let rt = L(T, Z, A, F);
              T.onBeforeShadow(i, T, D, v, V, rt, ct), i.renderBufferDirect(v, null, V, rt, T, ct), T.onAfterShadow(i, T, D, v, V, rt, ct);
            }
          }
        } else if (P.visible) {
          let H = L(T, P, A, F);
          T.onBeforeShadow(i, T, D, v, V, H, null), i.renderBufferDirect(v, null, V, H, T, null), T.onAfterShadow(i, T, D, v, V, H, null);
        }
      }
      let G = T.children;
      for (let V = 0, P = G.length; V < P; V++) w(G[V], D, v, A, F);
    }
    function E(T) {
      T.target.removeEventListener("dispose", E);
      for (let v in c) {
        let A = c[v], F = T.target.uuid;
        F in A && (A[F].dispose(), delete A[F]);
      }
    }
  }
  function X_(i, t) {
    function e() {
      let R = false, yt = new ve(), it = null, St = new ve(0, 0, 0, 0);
      return { setMask: function(wt) {
        it !== wt && !R && (i.colorMask(wt, wt, wt, wt), it = wt);
      }, setLocked: function(wt) {
        R = wt;
      }, setClear: function(wt, pt, Ot, Vt, me) {
        me === true && (wt *= Vt, pt *= Vt, Ot *= Vt), yt.set(wt, pt, Ot, Vt), St.equals(yt) === false && (i.clearColor(wt, pt, Ot, Vt), St.copy(yt));
      }, reset: function() {
        R = false, it = null, St.set(-1, 0, 0, 0);
      } };
    }
    function n() {
      let R = false, yt = false, it = null, St = null, wt = null;
      return { setReversed: function(pt) {
        if (yt !== pt) {
          let Ot = t.get("EXT_clip_control");
          pt ? Ot.clipControlEXT(Ot.LOWER_LEFT_EXT, Ot.ZERO_TO_ONE_EXT) : Ot.clipControlEXT(Ot.LOWER_LEFT_EXT, Ot.NEGATIVE_ONE_TO_ONE_EXT), yt = pt;
          let Vt = wt;
          wt = null, this.setClear(Vt);
        }
      }, getReversed: function() {
        return yt;
      }, setTest: function(pt) {
        pt ? at(i.DEPTH_TEST) : Rt(i.DEPTH_TEST);
      }, setMask: function(pt) {
        it !== pt && !R && (i.depthMask(pt), it = pt);
      }, setFunc: function(pt) {
        if (yt && (pt = zu[pt]), St !== pt) {
          switch (pt) {
            case Ua:
              i.depthFunc(i.NEVER);
              break;
            case Fa:
              i.depthFunc(i.ALWAYS);
              break;
            case Oa:
              i.depthFunc(i.LESS);
              break;
            case Ms:
              i.depthFunc(i.LEQUAL);
              break;
            case Ba:
              i.depthFunc(i.EQUAL);
              break;
            case za:
              i.depthFunc(i.GEQUAL);
              break;
            case ka:
              i.depthFunc(i.GREATER);
              break;
            case Va:
              i.depthFunc(i.NOTEQUAL);
              break;
            default:
              i.depthFunc(i.LEQUAL);
          }
          St = pt;
        }
      }, setLocked: function(pt) {
        R = pt;
      }, setClear: function(pt) {
        wt !== pt && (wt = pt, yt && (pt = 1 - pt), i.clearDepth(pt));
      }, reset: function() {
        R = false, it = null, St = null, wt = null, yt = false;
      } };
    }
    function s() {
      let R = false, yt = null, it = null, St = null, wt = null, pt = null, Ot = null, Vt = null, me = null;
      return { setTest: function(le) {
        R || (le ? at(i.STENCIL_TEST) : Rt(i.STENCIL_TEST));
      }, setMask: function(le) {
        yt !== le && !R && (i.stencilMask(le), yt = le);
      }, setFunc: function(le, Cn, kn) {
        (it !== le || St !== Cn || wt !== kn) && (i.stencilFunc(le, Cn, kn), it = le, St = Cn, wt = kn);
      }, setOp: function(le, Cn, kn) {
        (pt !== le || Ot !== Cn || Vt !== kn) && (i.stencilOp(le, Cn, kn), pt = le, Ot = Cn, Vt = kn);
      }, setLocked: function(le) {
        R = le;
      }, setClear: function(le) {
        me !== le && (i.clearStencil(le), me = le);
      }, reset: function() {
        R = false, yt = null, it = null, St = null, wt = null, pt = null, Ot = null, Vt = null, me = null;
      } };
    }
    let r = new e(), a = new n(), o = new s(), l = /* @__PURE__ */ new WeakMap(), c = /* @__PURE__ */ new WeakMap(), u = {}, p = {}, h = {}, m = /* @__PURE__ */ new WeakMap(), _ = [], y = null, g = false, d = null, x = null, L = null, w = null, E = null, T = null, D = null, v = new ie(0, 0, 0), A = 0, F = false, N = null, G = null, V = null, P = null, H = null, Q = i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS), j = false, ct = 0, Z = i.getParameter(i.VERSION);
    Z.indexOf("WebGL") !== -1 ? (ct = parseFloat(/^WebGL (\d)/.exec(Z)[1]), j = ct >= 1) : Z.indexOf("OpenGL ES") !== -1 && (ct = parseFloat(/^OpenGL ES (\d)/.exec(Z)[1]), j = ct >= 2);
    let rt = null, ut = {}, Bt = i.getParameter(i.SCISSOR_BOX), Tt = i.getParameter(i.VIEWPORT), jt = new ve().fromArray(Bt), qt = new ve().fromArray(Tt);
    function Kt(R, yt, it, St) {
      let wt = new Uint8Array(4), pt = i.createTexture();
      i.bindTexture(R, pt), i.texParameteri(R, i.TEXTURE_MIN_FILTER, i.NEAREST), i.texParameteri(R, i.TEXTURE_MAG_FILTER, i.NEAREST);
      for (let Ot = 0; Ot < it; Ot++) R === i.TEXTURE_3D || R === i.TEXTURE_2D_ARRAY ? i.texImage3D(yt, 0, i.RGBA, 1, 1, St, 0, i.RGBA, i.UNSIGNED_BYTE, wt) : i.texImage2D(yt + Ot, 0, i.RGBA, 1, 1, 0, i.RGBA, i.UNSIGNED_BYTE, wt);
      return pt;
    }
    let tt = {};
    tt[i.TEXTURE_2D] = Kt(i.TEXTURE_2D, i.TEXTURE_2D, 1), tt[i.TEXTURE_CUBE_MAP] = Kt(i.TEXTURE_CUBE_MAP, i.TEXTURE_CUBE_MAP_POSITIVE_X, 6), tt[i.TEXTURE_2D_ARRAY] = Kt(i.TEXTURE_2D_ARRAY, i.TEXTURE_2D_ARRAY, 1, 1), tt[i.TEXTURE_3D] = Kt(i.TEXTURE_3D, i.TEXTURE_3D, 1, 1), r.setClear(0, 0, 0, 1), a.setClear(1), o.setClear(0), at(i.DEPTH_TEST), a.setFunc(Ms), gt(false), Et(sc), at(i.CULL_FACE), _t(Xn);
    function at(R) {
      u[R] !== true && (i.enable(R), u[R] = true);
    }
    function Rt(R) {
      u[R] !== false && (i.disable(R), u[R] = false);
    }
    function Wt(R, yt) {
      return h[R] !== yt ? (i.bindFramebuffer(R, yt), h[R] = yt, R === i.DRAW_FRAMEBUFFER && (h[i.FRAMEBUFFER] = yt), R === i.FRAMEBUFFER && (h[i.DRAW_FRAMEBUFFER] = yt), true) : false;
    }
    function Pt(R, yt) {
      let it = _, St = false;
      if (R) {
        it = m.get(yt), it === void 0 && (it = [], m.set(yt, it));
        let wt = R.textures;
        if (it.length !== wt.length || it[0] !== i.COLOR_ATTACHMENT0) {
          for (let pt = 0, Ot = wt.length; pt < Ot; pt++) it[pt] = i.COLOR_ATTACHMENT0 + pt;
          it.length = wt.length, St = true;
        }
      } else it[0] !== i.BACK && (it[0] = i.BACK, St = true);
      St && i.drawBuffers(it);
    }
    function Jt(R) {
      return y !== R ? (i.useProgram(R), y = R, true) : false;
    }
    let fe = { [Ji]: i.FUNC_ADD, [au]: i.FUNC_SUBTRACT, [ou]: i.FUNC_REVERSE_SUBTRACT };
    fe[lu] = i.MIN, fe[cu] = i.MAX;
    let dt = { [hu]: i.ZERO, [uu]: i.ONE, [du]: i.SRC_COLOR, [lc]: i.SRC_ALPHA, [xu]: i.SRC_ALPHA_SATURATE, [gu]: i.DST_COLOR, [pu]: i.DST_ALPHA, [fu]: i.ONE_MINUS_SRC_COLOR, [cc]: i.ONE_MINUS_SRC_ALPHA, [_u]: i.ONE_MINUS_DST_COLOR, [mu]: i.ONE_MINUS_DST_ALPHA, [yu]: i.CONSTANT_COLOR, [vu]: i.ONE_MINUS_CONSTANT_COLOR, [Mu]: i.CONSTANT_ALPHA, [Su]: i.ONE_MINUS_CONSTANT_ALPHA };
    function _t(R, yt, it, St, wt, pt, Ot, Vt, me, le) {
      if (R === Xn) {
        g === true && (Rt(i.BLEND), g = false);
        return;
      }
      if (g === false && (at(i.BLEND), g = true), R !== ru) {
        if (R !== d || le !== F) {
          if ((x !== Ji || E !== Ji) && (i.blendEquation(i.FUNC_ADD), x = Ji, E = Ji), le) switch (R) {
            case Us:
              i.blendFuncSeparate(i.ONE, i.ONE_MINUS_SRC_ALPHA, i.ONE, i.ONE_MINUS_SRC_ALPHA);
              break;
            case rc:
              i.blendFunc(i.ONE, i.ONE);
              break;
            case ac:
              i.blendFuncSeparate(i.ZERO, i.ONE_MINUS_SRC_COLOR, i.ZERO, i.ONE);
              break;
            case oc:
              i.blendFuncSeparate(i.DST_COLOR, i.ONE_MINUS_SRC_ALPHA, i.ZERO, i.ONE);
              break;
            default:
              Yt("WebGLState: Invalid blending: ", R);
              break;
          }
          else switch (R) {
            case Us:
              i.blendFuncSeparate(i.SRC_ALPHA, i.ONE_MINUS_SRC_ALPHA, i.ONE, i.ONE_MINUS_SRC_ALPHA);
              break;
            case rc:
              i.blendFuncSeparate(i.SRC_ALPHA, i.ONE, i.ONE, i.ONE);
              break;
            case ac:
              Yt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");
              break;
            case oc:
              Yt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");
              break;
            default:
              Yt("WebGLState: Invalid blending: ", R);
              break;
          }
          L = null, w = null, T = null, D = null, v.set(0, 0, 0), A = 0, d = R, F = le;
        }
        return;
      }
      wt = wt || yt, pt = pt || it, Ot = Ot || St, (yt !== x || wt !== E) && (i.blendEquationSeparate(fe[yt], fe[wt]), x = yt, E = wt), (it !== L || St !== w || pt !== T || Ot !== D) && (i.blendFuncSeparate(dt[it], dt[St], dt[pt], dt[Ot]), L = it, w = St, T = pt, D = Ot), (Vt.equals(v) === false || me !== A) && (i.blendColor(Vt.r, Vt.g, Vt.b, me), v.copy(Vt), A = me), d = R, F = false;
    }
    function bt(R, yt) {
      R.side === dn ? Rt(i.CULL_FACE) : at(i.CULL_FACE);
      let it = R.side === an;
      yt && (it = !it), gt(it), R.blending === Us && R.transparent === false ? _t(Xn) : _t(R.blending, R.blendEquation, R.blendSrc, R.blendDst, R.blendEquationAlpha, R.blendSrcAlpha, R.blendDstAlpha, R.blendColor, R.blendAlpha, R.premultipliedAlpha), a.setFunc(R.depthFunc), a.setTest(R.depthTest), a.setMask(R.depthWrite), r.setMask(R.colorWrite);
      let St = R.stencilWrite;
      o.setTest(St), St && (o.setMask(R.stencilWriteMask), o.setFunc(R.stencilFunc, R.stencilRef, R.stencilFuncMask), o.setOp(R.stencilFail, R.stencilZFail, R.stencilZPass)), ot(R.polygonOffset, R.polygonOffsetFactor, R.polygonOffsetUnits), R.alphaToCoverage === true ? at(i.SAMPLE_ALPHA_TO_COVERAGE) : Rt(i.SAMPLE_ALPHA_TO_COVERAGE);
    }
    function gt(R) {
      N !== R && (R ? i.frontFace(i.CW) : i.frontFace(i.CCW), N = R);
    }
    function Et(R) {
      R !== nu ? (at(i.CULL_FACE), R !== G && (R === sc ? i.cullFace(i.BACK) : R === iu ? i.cullFace(i.FRONT) : i.cullFace(i.FRONT_AND_BACK))) : Rt(i.CULL_FACE), G = R;
    }
    function lt(R) {
      R !== V && (j && i.lineWidth(R), V = R);
    }
    function ot(R, yt, it) {
      R ? (at(i.POLYGON_OFFSET_FILL), (P !== yt || H !== it) && (P = yt, H = it, a.getReversed() && (yt = -yt), i.polygonOffset(yt, it))) : Rt(i.POLYGON_OFFSET_FILL);
    }
    function ft(R) {
      R ? at(i.SCISSOR_TEST) : Rt(i.SCISSOR_TEST);
    }
    function Mt(R) {
      R === void 0 && (R = i.TEXTURE0 + Q - 1), rt !== R && (i.activeTexture(R), rt = R);
    }
    function S(R, yt, it) {
      it === void 0 && (rt === null ? it = i.TEXTURE0 + Q - 1 : it = rt);
      let St = ut[it];
      St === void 0 && (St = { type: void 0, texture: void 0 }, ut[it] = St), (St.type !== R || St.texture !== yt) && (rt !== it && (i.activeTexture(it), rt = it), i.bindTexture(R, yt || tt[R]), St.type = R, St.texture = yt);
    }
    function Y() {
      let R = ut[rt];
      R !== void 0 && R.type !== void 0 && (i.bindTexture(R.type, null), R.type = void 0, R.texture = void 0);
    }
    function J() {
      try {
        i.compressedTexImage2D(...arguments);
      } catch (R) {
        Yt("WebGLState:", R);
      }
    }
    function b() {
      try {
        i.compressedTexImage3D(...arguments);
      } catch (R) {
        Yt("WebGLState:", R);
      }
    }
    function f() {
      try {
        i.texSubImage2D(...arguments);
      } catch (R) {
        Yt("WebGLState:", R);
      }
    }
    function C() {
      try {
        i.texSubImage3D(...arguments);
      } catch (R) {
        Yt("WebGLState:", R);
      }
    }
    function I() {
      try {
        i.compressedTexSubImage2D(...arguments);
      } catch (R) {
        Yt("WebGLState:", R);
      }
    }
    function O() {
      try {
        i.compressedTexSubImage3D(...arguments);
      } catch (R) {
        Yt("WebGLState:", R);
      }
    }
    function st() {
      try {
        i.texStorage2D(...arguments);
      } catch (R) {
        Yt("WebGLState:", R);
      }
    }
    function nt() {
      try {
        i.texStorage3D(...arguments);
      } catch (R) {
        Yt("WebGLState:", R);
      }
    }
    function k() {
      try {
        i.texImage2D(...arguments);
      } catch (R) {
        Yt("WebGLState:", R);
      }
    }
    function z() {
      try {
        i.texImage3D(...arguments);
      } catch (R) {
        Yt("WebGLState:", R);
      }
    }
    function et(R) {
      return p[R] !== void 0 ? p[R] : i.getParameter(R);
    }
    function ht(R, yt) {
      p[R] !== yt && (i.pixelStorei(R, yt), p[R] = yt);
    }
    function q(R) {
      jt.equals(R) === false && (i.scissor(R.x, R.y, R.z, R.w), jt.copy(R));
    }
    function $(R) {
      qt.equals(R) === false && (i.viewport(R.x, R.y, R.z, R.w), qt.copy(R));
    }
    function mt(R, yt) {
      let it = c.get(yt);
      it === void 0 && (it = /* @__PURE__ */ new WeakMap(), c.set(yt, it));
      let St = it.get(R);
      St === void 0 && (St = i.getUniformBlockIndex(yt, R.name), it.set(R, St));
    }
    function vt(R, yt) {
      let St = c.get(yt).get(R);
      l.get(yt) !== St && (i.uniformBlockBinding(yt, St, R.__bindingPointIndex), l.set(yt, St));
    }
    function At() {
      i.disable(i.BLEND), i.disable(i.CULL_FACE), i.disable(i.DEPTH_TEST), i.disable(i.POLYGON_OFFSET_FILL), i.disable(i.SCISSOR_TEST), i.disable(i.STENCIL_TEST), i.disable(i.SAMPLE_ALPHA_TO_COVERAGE), i.blendEquation(i.FUNC_ADD), i.blendFunc(i.ONE, i.ZERO), i.blendFuncSeparate(i.ONE, i.ZERO, i.ONE, i.ZERO), i.blendColor(0, 0, 0, 0), i.colorMask(true, true, true, true), i.clearColor(0, 0, 0, 0), i.depthMask(true), i.depthFunc(i.LESS), a.setReversed(false), i.clearDepth(1), i.stencilMask(4294967295), i.stencilFunc(i.ALWAYS, 0, 4294967295), i.stencilOp(i.KEEP, i.KEEP, i.KEEP), i.clearStencil(0), i.cullFace(i.BACK), i.frontFace(i.CCW), i.polygonOffset(0, 0), i.activeTexture(i.TEXTURE0), i.bindFramebuffer(i.FRAMEBUFFER, null), i.bindFramebuffer(i.DRAW_FRAMEBUFFER, null), i.bindFramebuffer(i.READ_FRAMEBUFFER, null), i.useProgram(null), i.lineWidth(1), i.scissor(0, 0, i.canvas.width, i.canvas.height), i.viewport(0, 0, i.canvas.width, i.canvas.height), i.pixelStorei(i.PACK_ALIGNMENT, 4), i.pixelStorei(i.UNPACK_ALIGNMENT, 4), i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL, false), i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false), i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL, i.BROWSER_DEFAULT_WEBGL), i.pixelStorei(i.PACK_ROW_LENGTH, 0), i.pixelStorei(i.PACK_SKIP_PIXELS, 0), i.pixelStorei(i.PACK_SKIP_ROWS, 0), i.pixelStorei(i.UNPACK_ROW_LENGTH, 0), i.pixelStorei(i.UNPACK_IMAGE_HEIGHT, 0), i.pixelStorei(i.UNPACK_SKIP_PIXELS, 0), i.pixelStorei(i.UNPACK_SKIP_ROWS, 0), i.pixelStorei(i.UNPACK_SKIP_IMAGES, 0), u = {}, p = {}, rt = null, ut = {}, h = {}, m = /* @__PURE__ */ new WeakMap(), _ = [], y = null, g = false, d = null, x = null, L = null, w = null, E = null, T = null, D = null, v = new ie(0, 0, 0), A = 0, F = false, N = null, G = null, V = null, P = null, H = null, jt.set(0, 0, i.canvas.width, i.canvas.height), qt.set(0, 0, i.canvas.width, i.canvas.height), r.reset(), a.reset(), o.reset();
    }
    return { buffers: { color: r, depth: a, stencil: o }, enable: at, disable: Rt, bindFramebuffer: Wt, drawBuffers: Pt, useProgram: Jt, setBlending: _t, setMaterial: bt, setFlipSided: gt, setCullFace: Et, setLineWidth: lt, setPolygonOffset: ot, setScissorTest: ft, activeTexture: Mt, bindTexture: S, unbindTexture: Y, compressedTexImage2D: J, compressedTexImage3D: b, texImage2D: k, texImage3D: z, pixelStorei: ht, getParameter: et, updateUBOMapping: mt, uniformBlockBinding: vt, texStorage2D: st, texStorage3D: nt, texSubImage2D: f, texSubImage3D: C, compressedTexSubImage2D: I, compressedTexSubImage3D: O, scissor: q, viewport: $, reset: At };
  }
  function q_(i, t, e, n, s, r, a) {
    let o = t.has("WEBGL_multisampled_render_to_texture") ? t.get("WEBGL_multisampled_render_to_texture") : null, l = typeof navigator > "u" ? false : /OculusBrowser/g.test(navigator.userAgent), c = new $t(), u = /* @__PURE__ */ new WeakMap(), p = /* @__PURE__ */ new Set(), h, m = /* @__PURE__ */ new WeakMap(), _ = false;
    try {
      _ = typeof OffscreenCanvas < "u" && new OffscreenCanvas(1, 1).getContext("2d") !== null;
    } catch {
    }
    function y(b, f) {
      return _ ? new OffscreenCanvas(b, f) : xr("canvas");
    }
    function g(b, f, C) {
      let I = 1, O = J(b);
      if ((O.width > C || O.height > C) && (I = C / Math.max(O.width, O.height)), I < 1) if (typeof HTMLImageElement < "u" && b instanceof HTMLImageElement || typeof HTMLCanvasElement < "u" && b instanceof HTMLCanvasElement || typeof ImageBitmap < "u" && b instanceof ImageBitmap || typeof VideoFrame < "u" && b instanceof VideoFrame) {
        let st = Math.floor(I * O.width), nt = Math.floor(I * O.height);
        h === void 0 && (h = y(st, nt));
        let k = f ? y(st, nt) : h;
        return k.width = st, k.height = nt, k.getContext("2d").drawImage(b, 0, 0, st, nt), Xt("WebGLRenderer: Texture has been resized from (" + O.width + "x" + O.height + ") to (" + st + "x" + nt + ")."), k;
      } else return "data" in b && Xt("WebGLRenderer: Image in DataTexture is too big (" + O.width + "x" + O.height + ")."), b;
      return b;
    }
    function d(b) {
      return b.generateMipmaps;
    }
    function x(b) {
      i.generateMipmap(b);
    }
    function L(b) {
      return b.isWebGLCubeRenderTarget ? i.TEXTURE_CUBE_MAP : b.isWebGL3DRenderTarget ? i.TEXTURE_3D : b.isWebGLArrayRenderTarget || b.isCompressedArrayTexture ? i.TEXTURE_2D_ARRAY : i.TEXTURE_2D;
    }
    function w(b, f, C, I, O, st = false) {
      if (b !== null) {
        if (i[b] !== void 0) return i[b];
        Xt("WebGLRenderer: Attempt to use non-existing WebGL internal format '" + b + "'");
      }
      let nt;
      I && (nt = t.get("EXT_texture_norm16"), nt || Xt("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));
      let k = f;
      if (f === i.RED && (C === i.FLOAT && (k = i.R32F), C === i.HALF_FLOAT && (k = i.R16F), C === i.UNSIGNED_BYTE && (k = i.R8), C === i.UNSIGNED_SHORT && nt && (k = nt.R16_EXT), C === i.SHORT && nt && (k = nt.R16_SNORM_EXT)), f === i.RED_INTEGER && (C === i.UNSIGNED_BYTE && (k = i.R8UI), C === i.UNSIGNED_SHORT && (k = i.R16UI), C === i.UNSIGNED_INT && (k = i.R32UI), C === i.BYTE && (k = i.R8I), C === i.SHORT && (k = i.R16I), C === i.INT && (k = i.R32I)), f === i.RG && (C === i.FLOAT && (k = i.RG32F), C === i.HALF_FLOAT && (k = i.RG16F), C === i.UNSIGNED_BYTE && (k = i.RG8), C === i.UNSIGNED_SHORT && nt && (k = nt.RG16_EXT), C === i.SHORT && nt && (k = nt.RG16_SNORM_EXT)), f === i.RG_INTEGER && (C === i.UNSIGNED_BYTE && (k = i.RG8UI), C === i.UNSIGNED_SHORT && (k = i.RG16UI), C === i.UNSIGNED_INT && (k = i.RG32UI), C === i.BYTE && (k = i.RG8I), C === i.SHORT && (k = i.RG16I), C === i.INT && (k = i.RG32I)), f === i.RGB_INTEGER && (C === i.UNSIGNED_BYTE && (k = i.RGB8UI), C === i.UNSIGNED_SHORT && (k = i.RGB16UI), C === i.UNSIGNED_INT && (k = i.RGB32UI), C === i.BYTE && (k = i.RGB8I), C === i.SHORT && (k = i.RGB16I), C === i.INT && (k = i.RGB32I)), f === i.RGBA_INTEGER && (C === i.UNSIGNED_BYTE && (k = i.RGBA8UI), C === i.UNSIGNED_SHORT && (k = i.RGBA16UI), C === i.UNSIGNED_INT && (k = i.RGBA32UI), C === i.BYTE && (k = i.RGBA8I), C === i.SHORT && (k = i.RGBA16I), C === i.INT && (k = i.RGBA32I)), f === i.RGB && (C === i.UNSIGNED_SHORT && nt && (k = nt.RGB16_EXT), C === i.SHORT && nt && (k = nt.RGB16_SNORM_EXT), C === i.UNSIGNED_INT_5_9_9_9_REV && (k = i.RGB9_E5), C === i.UNSIGNED_INT_10F_11F_11F_REV && (k = i.R11F_G11F_B10F)), f === i.RGBA) {
        let z = st ? gr : se.getTransfer(O);
        C === i.FLOAT && (k = i.RGBA32F), C === i.HALF_FLOAT && (k = i.RGBA16F), C === i.UNSIGNED_BYTE && (k = z === he ? i.SRGB8_ALPHA8 : i.RGBA8), C === i.UNSIGNED_SHORT && nt && (k = nt.RGBA16_EXT), C === i.SHORT && nt && (k = nt.RGBA16_SNORM_EXT), C === i.UNSIGNED_SHORT_4_4_4_4 && (k = i.RGBA4), C === i.UNSIGNED_SHORT_5_5_5_1 && (k = i.RGB5_A1);
      }
      return (k === i.R16F || k === i.R32F || k === i.RG16F || k === i.RG32F || k === i.RGBA16F || k === i.RGBA32F) && t.get("EXT_color_buffer_float"), k;
    }
    function E(b, f) {
      let C;
      return b ? f === null || f === Un || f === Os ? C = i.DEPTH24_STENCIL8 : f === fn ? C = i.DEPTH32F_STENCIL8 : f === Fs && (C = i.DEPTH24_STENCIL8, Xt("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")) : f === null || f === Un || f === Os ? C = i.DEPTH_COMPONENT24 : f === fn ? C = i.DEPTH_COMPONENT32F : f === Fs && (C = i.DEPTH_COMPONENT16), C;
    }
    function T(b, f) {
      return d(b) === true || b.isFramebufferTexture && b.minFilter !== Ee && b.minFilter !== Xe ? Math.log2(Math.max(f.width, f.height)) + 1 : b.mipmaps !== void 0 && b.mipmaps.length > 0 ? b.mipmaps.length : b.isCompressedTexture && Array.isArray(b.image) ? f.mipmaps.length : 1;
    }
    function D(b) {
      let f = b.target;
      f.removeEventListener("dispose", D), A(f), f.isVideoTexture && u.delete(f), f.isHTMLTexture && p.delete(f);
    }
    function v(b) {
      let f = b.target;
      f.removeEventListener("dispose", v), N(f);
    }
    function A(b) {
      let f = n.get(b);
      if (f.__webglInit === void 0) return;
      let C = b.source, I = m.get(C);
      if (I) {
        let O = I[f.__cacheKey];
        O.usedTimes--, O.usedTimes === 0 && F(b), Object.keys(I).length === 0 && m.delete(C);
      }
      n.remove(b);
    }
    function F(b) {
      let f = n.get(b);
      i.deleteTexture(f.__webglTexture);
      let C = b.source, I = m.get(C);
      delete I[f.__cacheKey], a.memory.textures--;
    }
    function N(b) {
      let f = n.get(b);
      if (b.depthTexture && (b.depthTexture.dispose(), n.remove(b.depthTexture)), b.isWebGLCubeRenderTarget) for (let I = 0; I < 6; I++) {
        if (Array.isArray(f.__webglFramebuffer[I])) for (let O = 0; O < f.__webglFramebuffer[I].length; O++) i.deleteFramebuffer(f.__webglFramebuffer[I][O]);
        else i.deleteFramebuffer(f.__webglFramebuffer[I]);
        f.__webglDepthbuffer && i.deleteRenderbuffer(f.__webglDepthbuffer[I]);
      }
      else {
        if (Array.isArray(f.__webglFramebuffer)) for (let I = 0; I < f.__webglFramebuffer.length; I++) i.deleteFramebuffer(f.__webglFramebuffer[I]);
        else i.deleteFramebuffer(f.__webglFramebuffer);
        if (f.__webglDepthbuffer && i.deleteRenderbuffer(f.__webglDepthbuffer), f.__webglMultisampledFramebuffer && i.deleteFramebuffer(f.__webglMultisampledFramebuffer), f.__webglColorRenderbuffer) for (let I = 0; I < f.__webglColorRenderbuffer.length; I++) f.__webglColorRenderbuffer[I] && i.deleteRenderbuffer(f.__webglColorRenderbuffer[I]);
        f.__webglDepthRenderbuffer && i.deleteRenderbuffer(f.__webglDepthRenderbuffer);
      }
      let C = b.textures;
      for (let I = 0, O = C.length; I < O; I++) {
        let st = n.get(C[I]);
        st.__webglTexture && (i.deleteTexture(st.__webglTexture), a.memory.textures--), n.remove(C[I]);
      }
      n.remove(b);
    }
    let G = 0;
    function V() {
      G = 0;
    }
    function P() {
      return G;
    }
    function H(b) {
      G = b;
    }
    function Q() {
      let b = G;
      return b >= s.maxTextures && Xt("WebGLTextures: Trying to use " + (b + 1) + " texture units while this GPU supports only " + s.maxTextures), G += 1, b;
    }
    function j(b) {
      let f = [];
      return f.push(b.wrapS), f.push(b.wrapT), f.push(b.wrapR || 0), f.push(b.magFilter), f.push(b.minFilter), f.push(b.anisotropy), f.push(b.internalFormat), f.push(b.format), f.push(b.type), f.push(b.generateMipmaps), f.push(b.premultiplyAlpha), f.push(b.flipY), f.push(b.unpackAlignment), f.push(b.colorSpace), f.join();
    }
    function ct(b, f) {
      let C = n.get(b);
      if (b.isVideoTexture && S(b), b.isRenderTargetTexture === false && b.isExternalTexture !== true && b.version > 0 && C.__version !== b.version) {
        let I = b.image;
        if (I === null) Xt("WebGLRenderer: Texture marked for update but no image data found.");
        else if (I.complete === false) Xt("WebGLRenderer: Texture marked for update but image is incomplete");
        else {
          Rt(C, b, f);
          return;
        }
      } else b.isExternalTexture && (C.__webglTexture = b.sourceTexture ? b.sourceTexture : null);
      e.bindTexture(i.TEXTURE_2D, C.__webglTexture, i.TEXTURE0 + f);
    }
    function Z(b, f) {
      let C = n.get(b);
      if (b.isRenderTargetTexture === false && b.version > 0 && C.__version !== b.version) {
        Rt(C, b, f);
        return;
      } else b.isExternalTexture && (C.__webglTexture = b.sourceTexture ? b.sourceTexture : null);
      e.bindTexture(i.TEXTURE_2D_ARRAY, C.__webglTexture, i.TEXTURE0 + f);
    }
    function rt(b, f) {
      let C = n.get(b);
      if (b.isRenderTargetTexture === false && b.version > 0 && C.__version !== b.version) {
        Rt(C, b, f);
        return;
      }
      e.bindTexture(i.TEXTURE_3D, C.__webglTexture, i.TEXTURE0 + f);
    }
    function ut(b, f) {
      let C = n.get(b);
      if (b.isCubeDepthTexture !== true && b.version > 0 && C.__version !== b.version) {
        Wt(C, b, f);
        return;
      }
      e.bindTexture(i.TEXTURE_CUBE_MAP, C.__webglTexture, i.TEXTURE0 + f);
    }
    let Bt = { [Ga]: i.REPEAT, [Hn]: i.CLAMP_TO_EDGE, [Ha]: i.MIRRORED_REPEAT }, Tt = { [Ee]: i.NEAREST, [Tu]: i.NEAREST_MIPMAP_NEAREST, [Dr]: i.NEAREST_MIPMAP_LINEAR, [Xe]: i.LINEAR, [_o]: i.LINEAR_MIPMAP_NEAREST, [Pi]: i.LINEAR_MIPMAP_LINEAR }, jt = { [Ru]: i.NEVER, [Nu]: i.ALWAYS, [Pu]: i.LESS, [tl]: i.LEQUAL, [Iu]: i.EQUAL, [el]: i.GEQUAL, [Lu]: i.GREATER, [Du]: i.NOTEQUAL };
    function qt(b, f) {
      if (f.type === fn && t.has("OES_texture_float_linear") === false && (f.magFilter === Xe || f.magFilter === _o || f.magFilter === Dr || f.magFilter === Pi || f.minFilter === Xe || f.minFilter === _o || f.minFilter === Dr || f.minFilter === Pi) && Xt("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."), i.texParameteri(b, i.TEXTURE_WRAP_S, Bt[f.wrapS]), i.texParameteri(b, i.TEXTURE_WRAP_T, Bt[f.wrapT]), (b === i.TEXTURE_3D || b === i.TEXTURE_2D_ARRAY) && i.texParameteri(b, i.TEXTURE_WRAP_R, Bt[f.wrapR]), i.texParameteri(b, i.TEXTURE_MAG_FILTER, Tt[f.magFilter]), i.texParameteri(b, i.TEXTURE_MIN_FILTER, Tt[f.minFilter]), f.compareFunction && (i.texParameteri(b, i.TEXTURE_COMPARE_MODE, i.COMPARE_REF_TO_TEXTURE), i.texParameteri(b, i.TEXTURE_COMPARE_FUNC, jt[f.compareFunction])), t.has("EXT_texture_filter_anisotropic") === true) {
        if (f.magFilter === Ee || f.minFilter !== Dr && f.minFilter !== Pi || f.type === fn && t.has("OES_texture_float_linear") === false) return;
        if (f.anisotropy > 1 || n.get(f).__currentAnisotropy) {
          let C = t.get("EXT_texture_filter_anisotropic");
          i.texParameterf(b, C.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(f.anisotropy, s.getMaxAnisotropy())), n.get(f).__currentAnisotropy = f.anisotropy;
        }
      }
    }
    function Kt(b, f) {
      let C = false;
      b.__webglInit === void 0 && (b.__webglInit = true, f.addEventListener("dispose", D));
      let I = f.source, O = m.get(I);
      O === void 0 && (O = {}, m.set(I, O));
      let st = j(f);
      if (st !== b.__cacheKey) {
        O[st] === void 0 && (O[st] = { texture: i.createTexture(), usedTimes: 0 }, a.memory.textures++, C = true), O[st].usedTimes++;
        let nt = O[b.__cacheKey];
        nt !== void 0 && (O[b.__cacheKey].usedTimes--, nt.usedTimes === 0 && F(f)), b.__cacheKey = st, b.__webglTexture = O[st].texture;
      }
      return C;
    }
    function tt(b, f, C) {
      return Math.floor(Math.floor(b / C) / f);
    }
    function at(b, f, C, I) {
      let st = b.updateRanges;
      if (st.length === 0) e.texSubImage2D(i.TEXTURE_2D, 0, 0, 0, f.width, f.height, C, I, f.data);
      else {
        st.sort((ht, q) => ht.start - q.start);
        let nt = 0;
        for (let ht = 1; ht < st.length; ht++) {
          let q = st[nt], $ = st[ht], mt = q.start + q.count, vt = tt($.start, f.width, 4), At = tt(q.start, f.width, 4);
          $.start <= mt + 1 && vt === At && tt($.start + $.count - 1, f.width, 4) === vt ? q.count = Math.max(q.count, $.start + $.count - q.start) : (++nt, st[nt] = $);
        }
        st.length = nt + 1;
        let k = e.getParameter(i.UNPACK_ROW_LENGTH), z = e.getParameter(i.UNPACK_SKIP_PIXELS), et = e.getParameter(i.UNPACK_SKIP_ROWS);
        e.pixelStorei(i.UNPACK_ROW_LENGTH, f.width);
        for (let ht = 0, q = st.length; ht < q; ht++) {
          let $ = st[ht], mt = Math.floor($.start / 4), vt = Math.ceil($.count / 4), At = mt % f.width, R = Math.floor(mt / f.width), yt = vt, it = 1;
          e.pixelStorei(i.UNPACK_SKIP_PIXELS, At), e.pixelStorei(i.UNPACK_SKIP_ROWS, R), e.texSubImage2D(i.TEXTURE_2D, 0, At, R, yt, it, C, I, f.data);
        }
        b.clearUpdateRanges(), e.pixelStorei(i.UNPACK_ROW_LENGTH, k), e.pixelStorei(i.UNPACK_SKIP_PIXELS, z), e.pixelStorei(i.UNPACK_SKIP_ROWS, et);
      }
    }
    function Rt(b, f, C) {
      let I = i.TEXTURE_2D;
      (f.isDataArrayTexture || f.isCompressedArrayTexture) && (I = i.TEXTURE_2D_ARRAY), f.isData3DTexture && (I = i.TEXTURE_3D);
      let O = Kt(b, f), st = f.source;
      e.bindTexture(I, b.__webglTexture, i.TEXTURE0 + C);
      let nt = n.get(st);
      if (st.version !== nt.__version || O === true) {
        if (e.activeTexture(i.TEXTURE0 + C), (typeof ImageBitmap < "u" && f.image instanceof ImageBitmap) === false) {
          let it = se.getPrimaries(se.workingColorSpace), St = f.colorSpace === si ? null : se.getPrimaries(f.colorSpace), wt = f.colorSpace === si || it === St ? i.NONE : i.BROWSER_DEFAULT_WEBGL;
          e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL, f.flipY), e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL, f.premultiplyAlpha), e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL, wt);
        }
        e.pixelStorei(i.UNPACK_ALIGNMENT, f.unpackAlignment);
        let z = g(f.image, false, s.maxTextureSize);
        z = Y(f, z);
        let et = r.convert(f.format, f.colorSpace), ht = r.convert(f.type), q = w(f.internalFormat, et, ht, f.normalized, f.colorSpace, f.isVideoTexture);
        qt(I, f);
        let $, mt = f.mipmaps, vt = f.isVideoTexture !== true, At = nt.__version === void 0 || O === true, R = st.dataReady, yt = T(f, z);
        if (f.isDepthTexture) q = E(f.format === Ii, f.type), At && (vt ? e.texStorage2D(i.TEXTURE_2D, 1, q, z.width, z.height) : e.texImage2D(i.TEXTURE_2D, 0, q, z.width, z.height, 0, et, ht, null));
        else if (f.isDataTexture) if (mt.length > 0) {
          vt && At && e.texStorage2D(i.TEXTURE_2D, yt, q, mt[0].width, mt[0].height);
          for (let it = 0, St = mt.length; it < St; it++) $ = mt[it], vt ? R && e.texSubImage2D(i.TEXTURE_2D, it, 0, 0, $.width, $.height, et, ht, $.data) : e.texImage2D(i.TEXTURE_2D, it, q, $.width, $.height, 0, et, ht, $.data);
          f.generateMipmaps = false;
        } else vt ? (At && e.texStorage2D(i.TEXTURE_2D, yt, q, z.width, z.height), R && at(f, z, et, ht)) : e.texImage2D(i.TEXTURE_2D, 0, q, z.width, z.height, 0, et, ht, z.data);
        else if (f.isCompressedTexture) if (f.isCompressedArrayTexture) {
          vt && At && e.texStorage3D(i.TEXTURE_2D_ARRAY, yt, q, mt[0].width, mt[0].height, z.depth);
          for (let it = 0, St = mt.length; it < St; it++) if ($ = mt[it], f.format !== on) if (et !== null) if (vt) {
            if (R) if (f.layerUpdates.size > 0) {
              let wt = Lc($.width, $.height, f.format, f.type);
              for (let pt of f.layerUpdates) {
                let Ot = $.data.subarray(pt * wt / $.data.BYTES_PER_ELEMENT, (pt + 1) * wt / $.data.BYTES_PER_ELEMENT);
                e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY, it, 0, 0, pt, $.width, $.height, 1, et, Ot);
              }
            } else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY, it, 0, 0, 0, $.width, $.height, z.depth, et, $.data);
          } else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY, it, q, $.width, $.height, z.depth, 0, $.data, 0, 0);
          else Xt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");
          else vt ? R && e.texSubImage3D(i.TEXTURE_2D_ARRAY, it, 0, 0, 0, $.width, $.height, z.depth, et, ht, $.data) : e.texImage3D(i.TEXTURE_2D_ARRAY, it, q, $.width, $.height, z.depth, 0, et, ht, $.data);
          f.layerUpdates.size > 0 && f.clearLayerUpdates();
        } else {
          vt && At && e.texStorage2D(i.TEXTURE_2D, yt, q, mt[0].width, mt[0].height);
          for (let it = 0, St = mt.length; it < St; it++) $ = mt[it], f.format !== on ? et !== null ? vt ? R && e.compressedTexSubImage2D(i.TEXTURE_2D, it, 0, 0, $.width, $.height, et, $.data) : e.compressedTexImage2D(i.TEXTURE_2D, it, q, $.width, $.height, 0, $.data) : Xt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()") : vt ? R && e.texSubImage2D(i.TEXTURE_2D, it, 0, 0, $.width, $.height, et, ht, $.data) : e.texImage2D(i.TEXTURE_2D, it, q, $.width, $.height, 0, et, ht, $.data);
        }
        else if (f.isDataArrayTexture) if (vt) {
          if (At && e.texStorage3D(i.TEXTURE_2D_ARRAY, yt, q, z.width, z.height, z.depth), R) if (f.layerUpdates.size > 0) {
            let it = Lc(z.width, z.height, f.format, f.type);
            for (let St of f.layerUpdates) {
              let wt = z.data.subarray(St * it / z.data.BYTES_PER_ELEMENT, (St + 1) * it / z.data.BYTES_PER_ELEMENT);
              e.texSubImage3D(i.TEXTURE_2D_ARRAY, 0, 0, 0, St, z.width, z.height, 1, et, ht, wt);
            }
            f.clearLayerUpdates();
          } else e.texSubImage3D(i.TEXTURE_2D_ARRAY, 0, 0, 0, 0, z.width, z.height, z.depth, et, ht, z.data);
        } else e.texImage3D(i.TEXTURE_2D_ARRAY, 0, q, z.width, z.height, z.depth, 0, et, ht, z.data);
        else if (f.isData3DTexture) vt ? (At && e.texStorage3D(i.TEXTURE_3D, yt, q, z.width, z.height, z.depth), R && e.texSubImage3D(i.TEXTURE_3D, 0, 0, 0, 0, z.width, z.height, z.depth, et, ht, z.data)) : e.texImage3D(i.TEXTURE_3D, 0, q, z.width, z.height, z.depth, 0, et, ht, z.data);
        else if (f.isFramebufferTexture) {
          if (At) if (vt) e.texStorage2D(i.TEXTURE_2D, yt, q, z.width, z.height);
          else {
            let it = z.width, St = z.height;
            for (let wt = 0; wt < yt; wt++) e.texImage2D(i.TEXTURE_2D, wt, q, it, St, 0, et, ht, null), it >>= 1, St >>= 1;
          }
        } else if (f.isHTMLTexture) {
          if ("texElementImage2D" in i) {
            let it = i.canvas;
            if (it.hasAttribute("layoutsubtree") || it.setAttribute("layoutsubtree", "true"), z.parentNode !== it) {
              it.appendChild(z), p.add(f), it.onpaint = (St) => {
                let wt = St.changedElements;
                for (let pt of p) wt.includes(pt.image) && (pt.needsUpdate = true);
              }, it.requestPaint();
              return;
            }
            if (i.texElementImage2D.length === 3) i.texElementImage2D(i.TEXTURE_2D, i.RGBA8, z);
            else {
              let wt = i.RGBA, pt = i.RGBA, Ot = i.UNSIGNED_BYTE;
              i.texElementImage2D(i.TEXTURE_2D, 0, wt, pt, Ot, z);
            }
            i.texParameteri(i.TEXTURE_2D, i.TEXTURE_MIN_FILTER, i.LINEAR), i.texParameteri(i.TEXTURE_2D, i.TEXTURE_WRAP_S, i.CLAMP_TO_EDGE), i.texParameteri(i.TEXTURE_2D, i.TEXTURE_WRAP_T, i.CLAMP_TO_EDGE);
          }
        } else if (mt.length > 0) {
          if (vt && At) {
            let it = J(mt[0]);
            e.texStorage2D(i.TEXTURE_2D, yt, q, it.width, it.height);
          }
          for (let it = 0, St = mt.length; it < St; it++) $ = mt[it], vt ? R && e.texSubImage2D(i.TEXTURE_2D, it, 0, 0, et, ht, $) : e.texImage2D(i.TEXTURE_2D, it, q, et, ht, $);
          f.generateMipmaps = false;
        } else if (vt) {
          if (At) {
            let it = J(z);
            e.texStorage2D(i.TEXTURE_2D, yt, q, it.width, it.height);
          }
          R && e.texSubImage2D(i.TEXTURE_2D, 0, 0, 0, et, ht, z);
        } else e.texImage2D(i.TEXTURE_2D, 0, q, et, ht, z);
        d(f) && x(I), nt.__version = st.version, f.onUpdate && f.onUpdate(f);
      }
      b.__version = f.version;
    }
    function Wt(b, f, C) {
      if (f.image.length !== 6) return;
      let I = Kt(b, f), O = f.source;
      e.bindTexture(i.TEXTURE_CUBE_MAP, b.__webglTexture, i.TEXTURE0 + C);
      let st = n.get(O);
      if (O.version !== st.__version || I === true) {
        e.activeTexture(i.TEXTURE0 + C);
        let nt = se.getPrimaries(se.workingColorSpace), k = f.colorSpace === si ? null : se.getPrimaries(f.colorSpace), z = f.colorSpace === si || nt === k ? i.NONE : i.BROWSER_DEFAULT_WEBGL;
        e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL, f.flipY), e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL, f.premultiplyAlpha), e.pixelStorei(i.UNPACK_ALIGNMENT, f.unpackAlignment), e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL, z);
        let et = f.isCompressedTexture || f.image[0].isCompressedTexture, ht = f.image[0] && f.image[0].isDataTexture, q = [];
        for (let pt = 0; pt < 6; pt++) !et && !ht ? q[pt] = g(f.image[pt], true, s.maxCubemapSize) : q[pt] = ht ? f.image[pt].image : f.image[pt], q[pt] = Y(f, q[pt]);
        let $ = q[0], mt = r.convert(f.format, f.colorSpace), vt = r.convert(f.type), At = w(f.internalFormat, mt, vt, f.normalized, f.colorSpace), R = f.isVideoTexture !== true, yt = st.__version === void 0 || I === true, it = O.dataReady, St = T(f, $);
        qt(i.TEXTURE_CUBE_MAP, f);
        let wt;
        if (et) {
          R && yt && e.texStorage2D(i.TEXTURE_CUBE_MAP, St, At, $.width, $.height);
          for (let pt = 0; pt < 6; pt++) {
            wt = q[pt].mipmaps;
            for (let Ot = 0; Ot < wt.length; Ot++) {
              let Vt = wt[Ot];
              f.format !== on ? mt !== null ? R ? it && e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X + pt, Ot, 0, 0, Vt.width, Vt.height, mt, Vt.data) : e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X + pt, Ot, At, Vt.width, Vt.height, 0, Vt.data) : Xt("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()") : R ? it && e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X + pt, Ot, 0, 0, Vt.width, Vt.height, mt, vt, Vt.data) : e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X + pt, Ot, At, Vt.width, Vt.height, 0, mt, vt, Vt.data);
            }
          }
        } else {
          if (wt = f.mipmaps, R && yt) {
            wt.length > 0 && St++;
            let pt = J(q[0]);
            e.texStorage2D(i.TEXTURE_CUBE_MAP, St, At, pt.width, pt.height);
          }
          for (let pt = 0; pt < 6; pt++) if (ht) {
            R ? it && e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X + pt, 0, 0, 0, q[pt].width, q[pt].height, mt, vt, q[pt].data) : e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X + pt, 0, At, q[pt].width, q[pt].height, 0, mt, vt, q[pt].data);
            for (let Ot = 0; Ot < wt.length; Ot++) {
              let me = wt[Ot].image[pt].image;
              R ? it && e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X + pt, Ot + 1, 0, 0, me.width, me.height, mt, vt, me.data) : e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X + pt, Ot + 1, At, me.width, me.height, 0, mt, vt, me.data);
            }
          } else {
            R ? it && e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X + pt, 0, 0, 0, mt, vt, q[pt]) : e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X + pt, 0, At, mt, vt, q[pt]);
            for (let Ot = 0; Ot < wt.length; Ot++) {
              let Vt = wt[Ot];
              R ? it && e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X + pt, Ot + 1, 0, 0, mt, vt, Vt.image[pt]) : e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X + pt, Ot + 1, At, mt, vt, Vt.image[pt]);
            }
          }
        }
        d(f) && x(i.TEXTURE_CUBE_MAP), st.__version = O.version, f.onUpdate && f.onUpdate(f);
      }
      b.__version = f.version;
    }
    function Pt(b, f, C, I, O, st) {
      let nt = r.convert(C.format, C.colorSpace), k = r.convert(C.type), z = w(C.internalFormat, nt, k, C.normalized, C.colorSpace), et = n.get(f), ht = n.get(C);
      if (ht.__renderTarget = f, !et.__hasExternalTextures) {
        let q = Math.max(1, f.width >> st), $ = Math.max(1, f.height >> st);
        O === i.TEXTURE_3D || O === i.TEXTURE_2D_ARRAY ? e.texImage3D(O, st, z, q, $, f.depth, 0, nt, k, null) : e.texImage2D(O, st, z, q, $, 0, nt, k, null);
      }
      e.bindFramebuffer(i.FRAMEBUFFER, b), Mt(f) ? o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER, I, O, ht.__webglTexture, 0, ft(f)) : (O === i.TEXTURE_2D || O >= i.TEXTURE_CUBE_MAP_POSITIVE_X && O <= i.TEXTURE_CUBE_MAP_NEGATIVE_Z) && i.framebufferTexture2D(i.FRAMEBUFFER, I, O, ht.__webglTexture, st), e.bindFramebuffer(i.FRAMEBUFFER, null);
    }
    function Jt(b, f, C) {
      if (i.bindRenderbuffer(i.RENDERBUFFER, b), f.depthBuffer) {
        let I = f.depthTexture, O = I && I.isDepthTexture ? I.type : null, st = E(f.stencilBuffer, O), nt = f.stencilBuffer ? i.DEPTH_STENCIL_ATTACHMENT : i.DEPTH_ATTACHMENT;
        Mt(f) ? o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER, ft(f), st, f.width, f.height) : C ? i.renderbufferStorageMultisample(i.RENDERBUFFER, ft(f), st, f.width, f.height) : i.renderbufferStorage(i.RENDERBUFFER, st, f.width, f.height), i.framebufferRenderbuffer(i.FRAMEBUFFER, nt, i.RENDERBUFFER, b);
      } else {
        let I = f.textures;
        for (let O = 0; O < I.length; O++) {
          let st = I[O], nt = r.convert(st.format, st.colorSpace), k = r.convert(st.type), z = w(st.internalFormat, nt, k, st.normalized, st.colorSpace);
          Mt(f) ? o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER, ft(f), z, f.width, f.height) : C ? i.renderbufferStorageMultisample(i.RENDERBUFFER, ft(f), z, f.width, f.height) : i.renderbufferStorage(i.RENDERBUFFER, z, f.width, f.height);
        }
      }
      i.bindRenderbuffer(i.RENDERBUFFER, null);
    }
    function fe(b, f, C) {
      let I = f.isWebGLCubeRenderTarget === true;
      if (e.bindFramebuffer(i.FRAMEBUFFER, b), !(f.depthTexture && f.depthTexture.isDepthTexture)) throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");
      let O = n.get(f.depthTexture);
      if (O.__renderTarget = f, (!O.__webglTexture || f.depthTexture.image.width !== f.width || f.depthTexture.image.height !== f.height) && (f.depthTexture.image.width = f.width, f.depthTexture.image.height = f.height, f.depthTexture.needsUpdate = true), I) {
        if (O.__webglInit === void 0 && (O.__webglInit = true, f.depthTexture.addEventListener("dispose", D)), O.__webglTexture === void 0) {
          O.__webglTexture = i.createTexture(), e.bindTexture(i.TEXTURE_CUBE_MAP, O.__webglTexture), qt(i.TEXTURE_CUBE_MAP, f.depthTexture);
          let et = r.convert(f.depthTexture.format), ht = r.convert(f.depthTexture.type), q;
          f.depthTexture.format === Wn ? q = i.DEPTH_COMPONENT24 : f.depthTexture.format === Ii && (q = i.DEPTH24_STENCIL8);
          for (let $ = 0; $ < 6; $++) i.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X + $, 0, q, f.width, f.height, 0, et, ht, null);
        }
      } else ct(f.depthTexture, 0);
      let st = O.__webglTexture, nt = ft(f), k = I ? i.TEXTURE_CUBE_MAP_POSITIVE_X + C : i.TEXTURE_2D, z = f.depthTexture.format === Ii ? i.DEPTH_STENCIL_ATTACHMENT : i.DEPTH_ATTACHMENT;
      if (f.depthTexture.format === Wn) Mt(f) ? o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER, z, k, st, 0, nt) : i.framebufferTexture2D(i.FRAMEBUFFER, z, k, st, 0);
      else if (f.depthTexture.format === Ii) Mt(f) ? o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER, z, k, st, 0, nt) : i.framebufferTexture2D(i.FRAMEBUFFER, z, k, st, 0);
      else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.");
    }
    function dt(b) {
      let f = n.get(b), C = b.isWebGLCubeRenderTarget === true;
      if (f.__boundDepthTexture !== b.depthTexture) {
        let I = b.depthTexture;
        if (f.__depthDisposeCallback && f.__depthDisposeCallback(), I) {
          let O = () => {
            delete f.__boundDepthTexture, delete f.__depthDisposeCallback, I.removeEventListener("dispose", O);
          };
          I.addEventListener("dispose", O), f.__depthDisposeCallback = O;
        }
        f.__boundDepthTexture = I;
      }
      if (b.depthTexture && !f.__autoAllocateDepthBuffer) if (C) for (let I = 0; I < 6; I++) fe(f.__webglFramebuffer[I], b, I);
      else {
        let I = b.texture.mipmaps;
        I && I.length > 0 ? fe(f.__webglFramebuffer[0], b, 0) : fe(f.__webglFramebuffer, b, 0);
      }
      else if (C) {
        f.__webglDepthbuffer = [];
        for (let I = 0; I < 6; I++) if (e.bindFramebuffer(i.FRAMEBUFFER, f.__webglFramebuffer[I]), f.__webglDepthbuffer[I] === void 0) f.__webglDepthbuffer[I] = i.createRenderbuffer(), Jt(f.__webglDepthbuffer[I], b, false);
        else {
          let O = b.stencilBuffer ? i.DEPTH_STENCIL_ATTACHMENT : i.DEPTH_ATTACHMENT, st = f.__webglDepthbuffer[I];
          i.bindRenderbuffer(i.RENDERBUFFER, st), i.framebufferRenderbuffer(i.FRAMEBUFFER, O, i.RENDERBUFFER, st);
        }
      } else {
        let I = b.texture.mipmaps;
        if (I && I.length > 0 ? e.bindFramebuffer(i.FRAMEBUFFER, f.__webglFramebuffer[0]) : e.bindFramebuffer(i.FRAMEBUFFER, f.__webglFramebuffer), f.__webglDepthbuffer === void 0) f.__webglDepthbuffer = i.createRenderbuffer(), Jt(f.__webglDepthbuffer, b, false);
        else {
          let O = b.stencilBuffer ? i.DEPTH_STENCIL_ATTACHMENT : i.DEPTH_ATTACHMENT, st = f.__webglDepthbuffer;
          i.bindRenderbuffer(i.RENDERBUFFER, st), i.framebufferRenderbuffer(i.FRAMEBUFFER, O, i.RENDERBUFFER, st);
        }
      }
      e.bindFramebuffer(i.FRAMEBUFFER, null);
    }
    function _t(b, f, C) {
      let I = n.get(b);
      f !== void 0 && Pt(I.__webglFramebuffer, b, b.texture, i.COLOR_ATTACHMENT0, i.TEXTURE_2D, 0), C !== void 0 && dt(b);
    }
    function bt(b) {
      let f = b.texture, C = n.get(b), I = n.get(f);
      b.addEventListener("dispose", v);
      let O = b.textures, st = b.isWebGLCubeRenderTarget === true, nt = O.length > 1;
      if (nt || (I.__webglTexture === void 0 && (I.__webglTexture = i.createTexture()), I.__version = f.version, a.memory.textures++), st) {
        C.__webglFramebuffer = [];
        for (let k = 0; k < 6; k++) if (f.mipmaps && f.mipmaps.length > 0) {
          C.__webglFramebuffer[k] = [];
          for (let z = 0; z < f.mipmaps.length; z++) C.__webglFramebuffer[k][z] = i.createFramebuffer();
        } else C.__webglFramebuffer[k] = i.createFramebuffer();
      } else {
        if (f.mipmaps && f.mipmaps.length > 0) {
          C.__webglFramebuffer = [];
          for (let k = 0; k < f.mipmaps.length; k++) C.__webglFramebuffer[k] = i.createFramebuffer();
        } else C.__webglFramebuffer = i.createFramebuffer();
        if (nt) for (let k = 0, z = O.length; k < z; k++) {
          let et = n.get(O[k]);
          et.__webglTexture === void 0 && (et.__webglTexture = i.createTexture(), a.memory.textures++);
        }
        if (b.samples > 0 && Mt(b) === false) {
          C.__webglMultisampledFramebuffer = i.createFramebuffer(), C.__webglColorRenderbuffer = [], e.bindFramebuffer(i.FRAMEBUFFER, C.__webglMultisampledFramebuffer);
          for (let k = 0; k < O.length; k++) {
            let z = O[k];
            C.__webglColorRenderbuffer[k] = i.createRenderbuffer(), i.bindRenderbuffer(i.RENDERBUFFER, C.__webglColorRenderbuffer[k]);
            let et = r.convert(z.format, z.colorSpace), ht = r.convert(z.type), q = w(z.internalFormat, et, ht, z.normalized, z.colorSpace, b.isXRRenderTarget === true), $ = ft(b);
            i.renderbufferStorageMultisample(i.RENDERBUFFER, $, q, b.width, b.height), i.framebufferRenderbuffer(i.FRAMEBUFFER, i.COLOR_ATTACHMENT0 + k, i.RENDERBUFFER, C.__webglColorRenderbuffer[k]);
          }
          i.bindRenderbuffer(i.RENDERBUFFER, null), b.depthBuffer && (C.__webglDepthRenderbuffer = i.createRenderbuffer(), Jt(C.__webglDepthRenderbuffer, b, true)), e.bindFramebuffer(i.FRAMEBUFFER, null);
        }
      }
      if (st) {
        e.bindTexture(i.TEXTURE_CUBE_MAP, I.__webglTexture), qt(i.TEXTURE_CUBE_MAP, f);
        for (let k = 0; k < 6; k++) if (f.mipmaps && f.mipmaps.length > 0) for (let z = 0; z < f.mipmaps.length; z++) Pt(C.__webglFramebuffer[k][z], b, f, i.COLOR_ATTACHMENT0, i.TEXTURE_CUBE_MAP_POSITIVE_X + k, z);
        else Pt(C.__webglFramebuffer[k], b, f, i.COLOR_ATTACHMENT0, i.TEXTURE_CUBE_MAP_POSITIVE_X + k, 0);
        d(f) && x(i.TEXTURE_CUBE_MAP), e.unbindTexture();
      } else if (nt) {
        for (let k = 0, z = O.length; k < z; k++) {
          let et = O[k], ht = n.get(et), q = i.TEXTURE_2D;
          (b.isWebGL3DRenderTarget || b.isWebGLArrayRenderTarget) && (q = b.isWebGL3DRenderTarget ? i.TEXTURE_3D : i.TEXTURE_2D_ARRAY), e.bindTexture(q, ht.__webglTexture), qt(q, et), Pt(C.__webglFramebuffer, b, et, i.COLOR_ATTACHMENT0 + k, q, 0), d(et) && x(q);
        }
        e.unbindTexture();
      } else {
        let k = i.TEXTURE_2D;
        if ((b.isWebGL3DRenderTarget || b.isWebGLArrayRenderTarget) && (k = b.isWebGL3DRenderTarget ? i.TEXTURE_3D : i.TEXTURE_2D_ARRAY), e.bindTexture(k, I.__webglTexture), qt(k, f), f.mipmaps && f.mipmaps.length > 0) for (let z = 0; z < f.mipmaps.length; z++) Pt(C.__webglFramebuffer[z], b, f, i.COLOR_ATTACHMENT0, k, z);
        else Pt(C.__webglFramebuffer, b, f, i.COLOR_ATTACHMENT0, k, 0);
        d(f) && x(k), e.unbindTexture();
      }
      b.depthBuffer && dt(b);
    }
    function gt(b) {
      let f = b.textures;
      for (let C = 0, I = f.length; C < I; C++) {
        let O = f[C];
        if (d(O)) {
          let st = L(b), nt = n.get(O).__webglTexture;
          e.bindTexture(st, nt), x(st), e.unbindTexture();
        }
      }
    }
    let Et = [], lt = [];
    function ot(b) {
      if (b.samples > 0) {
        if (Mt(b) === false) {
          let f = b.textures, C = b.width, I = b.height, O = i.COLOR_BUFFER_BIT, st = b.stencilBuffer ? i.DEPTH_STENCIL_ATTACHMENT : i.DEPTH_ATTACHMENT, nt = n.get(b), k = f.length > 1;
          if (k) for (let et = 0; et < f.length; et++) e.bindFramebuffer(i.FRAMEBUFFER, nt.__webglMultisampledFramebuffer), i.framebufferRenderbuffer(i.FRAMEBUFFER, i.COLOR_ATTACHMENT0 + et, i.RENDERBUFFER, null), e.bindFramebuffer(i.FRAMEBUFFER, nt.__webglFramebuffer), i.framebufferTexture2D(i.DRAW_FRAMEBUFFER, i.COLOR_ATTACHMENT0 + et, i.TEXTURE_2D, null, 0);
          e.bindFramebuffer(i.READ_FRAMEBUFFER, nt.__webglMultisampledFramebuffer);
          let z = b.texture.mipmaps;
          z && z.length > 0 ? e.bindFramebuffer(i.DRAW_FRAMEBUFFER, nt.__webglFramebuffer[0]) : e.bindFramebuffer(i.DRAW_FRAMEBUFFER, nt.__webglFramebuffer);
          for (let et = 0; et < f.length; et++) {
            if (b.resolveDepthBuffer && (b.depthBuffer && (O |= i.DEPTH_BUFFER_BIT), b.stencilBuffer && b.resolveStencilBuffer && (O |= i.STENCIL_BUFFER_BIT)), k) {
              i.framebufferRenderbuffer(i.READ_FRAMEBUFFER, i.COLOR_ATTACHMENT0, i.RENDERBUFFER, nt.__webglColorRenderbuffer[et]);
              let ht = n.get(f[et]).__webglTexture;
              i.framebufferTexture2D(i.DRAW_FRAMEBUFFER, i.COLOR_ATTACHMENT0, i.TEXTURE_2D, ht, 0);
            }
            i.blitFramebuffer(0, 0, C, I, 0, 0, C, I, O, i.NEAREST), l === true && (Et.length = 0, lt.length = 0, Et.push(i.COLOR_ATTACHMENT0 + et), b.depthBuffer && b.storeMultisampledDepthBuffer === false && (Et.push(st), lt.push(st), i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER, lt)), i.invalidateFramebuffer(i.READ_FRAMEBUFFER, Et));
          }
          if (e.bindFramebuffer(i.READ_FRAMEBUFFER, null), e.bindFramebuffer(i.DRAW_FRAMEBUFFER, null), k) for (let et = 0; et < f.length; et++) {
            e.bindFramebuffer(i.FRAMEBUFFER, nt.__webglMultisampledFramebuffer), i.framebufferRenderbuffer(i.FRAMEBUFFER, i.COLOR_ATTACHMENT0 + et, i.RENDERBUFFER, nt.__webglColorRenderbuffer[et]);
            let ht = n.get(f[et]).__webglTexture;
            e.bindFramebuffer(i.FRAMEBUFFER, nt.__webglFramebuffer), i.framebufferTexture2D(i.DRAW_FRAMEBUFFER, i.COLOR_ATTACHMENT0 + et, i.TEXTURE_2D, ht, 0);
          }
          e.bindFramebuffer(i.DRAW_FRAMEBUFFER, nt.__webglMultisampledFramebuffer);
        } else if (b.depthBuffer && b.storeMultisampledDepthBuffer === false && l) {
          let f = b.stencilBuffer ? i.DEPTH_STENCIL_ATTACHMENT : i.DEPTH_ATTACHMENT;
          i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER, [f]);
        }
      }
    }
    function ft(b) {
      return Math.min(s.maxSamples, b.samples);
    }
    function Mt(b) {
      let f = n.get(b);
      return b.samples > 0 && t.has("WEBGL_multisampled_render_to_texture") === true && f.__useRenderToTexture !== false;
    }
    function S(b) {
      let f = a.render.frame;
      u.get(b) !== f && (u.set(b, f), b.update());
    }
    function Y(b, f) {
      let C = b.colorSpace, I = b.format, O = b.type;
      return b.isCompressedTexture === true || b.isVideoTexture === true || C !== yi && C !== si && (se.getTransfer(C) === he ? (I !== on || O !== Mn) && Xt("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.") : Yt("WebGLTextures: Unsupported texture color space:", C)), f;
    }
    function J(b) {
      return typeof HTMLImageElement < "u" && b instanceof HTMLImageElement ? (c.width = b.naturalWidth || b.width, c.height = b.naturalHeight || b.height) : typeof VideoFrame < "u" && b instanceof VideoFrame ? (c.width = b.displayWidth, c.height = b.displayHeight) : (c.width = b.width, c.height = b.height), c;
    }
    this.allocateTextureUnit = Q, this.resetTextureUnits = V, this.getTextureUnits = P, this.setTextureUnits = H, this.setTexture2D = ct, this.setTexture2DArray = Z, this.setTexture3D = rt, this.setTextureCube = ut, this.rebindTextures = _t, this.setupRenderTarget = bt, this.updateRenderTargetMipmap = gt, this.updateMultisampleRenderTarget = ot, this.setupDepthRenderbuffer = dt, this.setupFrameBufferTexture = Pt, this.useMultisampledRTT = Mt, this.isReversedDepthBuffer = function() {
      return e.buffers.depth.getReversed();
    };
  }
  function Y_(i, t) {
    function e(n, s = si) {
      let r, a = se.getTransfer(s);
      if (n === Mn) return i.UNSIGNED_BYTE;
      if (n === yo) return i.UNSIGNED_SHORT_4_4_4_4;
      if (n === vo) return i.UNSIGNED_SHORT_5_5_5_1;
      if (n === Mc) return i.UNSIGNED_INT_5_9_9_9_REV;
      if (n === Sc) return i.UNSIGNED_INT_10F_11F_11F_REV;
      if (n === yc) return i.BYTE;
      if (n === vc) return i.SHORT;
      if (n === Fs) return i.UNSIGNED_SHORT;
      if (n === xo) return i.INT;
      if (n === Un) return i.UNSIGNED_INT;
      if (n === fn) return i.FLOAT;
      if (n === Fn) return i.HALF_FLOAT;
      if (n === bc) return i.ALPHA;
      if (n === wc) return i.RGB;
      if (n === on) return i.RGBA;
      if (n === Wn) return i.DEPTH_COMPONENT;
      if (n === Ii) return i.DEPTH_STENCIL;
      if (n === Tc) return i.RED;
      if (n === Mo) return i.RED_INTEGER;
      if (n === Li) return i.RG;
      if (n === So) return i.RG_INTEGER;
      if (n === bo) return i.RGBA_INTEGER;
      if (n === Nr || n === Ur || n === Fr || n === Or) if (a === he) if (r = t.get("WEBGL_compressed_texture_s3tc_srgb"), r !== null) {
        if (n === Nr) return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;
        if (n === Ur) return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;
        if (n === Fr) return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;
        if (n === Or) return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT;
      } else return null;
      else if (r = t.get("WEBGL_compressed_texture_s3tc"), r !== null) {
        if (n === Nr) return r.COMPRESSED_RGB_S3TC_DXT1_EXT;
        if (n === Ur) return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;
        if (n === Fr) return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;
        if (n === Or) return r.COMPRESSED_RGBA_S3TC_DXT5_EXT;
      } else return null;
      if (n === wo || n === To || n === Eo || n === Ao) if (r = t.get("WEBGL_compressed_texture_pvrtc"), r !== null) {
        if (n === wo) return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;
        if (n === To) return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;
        if (n === Eo) return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;
        if (n === Ao) return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG;
      } else return null;
      if (n === Co || n === Ro || n === Po || n === Io || n === Lo || n === Br || n === Do) if (r = t.get("WEBGL_compressed_texture_etc"), r !== null) {
        if (n === Co || n === Ro) return a === he ? r.COMPRESSED_SRGB8_ETC2 : r.COMPRESSED_RGB8_ETC2;
        if (n === Po) return a === he ? r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC : r.COMPRESSED_RGBA8_ETC2_EAC;
        if (n === Io) return r.COMPRESSED_R11_EAC;
        if (n === Lo) return r.COMPRESSED_SIGNED_R11_EAC;
        if (n === Br) return r.COMPRESSED_RG11_EAC;
        if (n === Do) return r.COMPRESSED_SIGNED_RG11_EAC;
      } else return null;
      if (n === No || n === Uo || n === Fo || n === Oo || n === Bo || n === zo || n === ko || n === Vo || n === Go || n === Ho || n === Wo || n === Xo || n === qo || n === Yo) if (r = t.get("WEBGL_compressed_texture_astc"), r !== null) {
        if (n === No) return a === he ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR : r.COMPRESSED_RGBA_ASTC_4x4_KHR;
        if (n === Uo) return a === he ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR : r.COMPRESSED_RGBA_ASTC_5x4_KHR;
        if (n === Fo) return a === he ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR : r.COMPRESSED_RGBA_ASTC_5x5_KHR;
        if (n === Oo) return a === he ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR : r.COMPRESSED_RGBA_ASTC_6x5_KHR;
        if (n === Bo) return a === he ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR : r.COMPRESSED_RGBA_ASTC_6x6_KHR;
        if (n === zo) return a === he ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR : r.COMPRESSED_RGBA_ASTC_8x5_KHR;
        if (n === ko) return a === he ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR : r.COMPRESSED_RGBA_ASTC_8x6_KHR;
        if (n === Vo) return a === he ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR : r.COMPRESSED_RGBA_ASTC_8x8_KHR;
        if (n === Go) return a === he ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR : r.COMPRESSED_RGBA_ASTC_10x5_KHR;
        if (n === Ho) return a === he ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR : r.COMPRESSED_RGBA_ASTC_10x6_KHR;
        if (n === Wo) return a === he ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR : r.COMPRESSED_RGBA_ASTC_10x8_KHR;
        if (n === Xo) return a === he ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR : r.COMPRESSED_RGBA_ASTC_10x10_KHR;
        if (n === qo) return a === he ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR : r.COMPRESSED_RGBA_ASTC_12x10_KHR;
        if (n === Yo) return a === he ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR : r.COMPRESSED_RGBA_ASTC_12x12_KHR;
      } else return null;
      if (n === $o || n === Zo || n === Jo) if (r = t.get("EXT_texture_compression_bptc"), r !== null) {
        if (n === $o) return a === he ? r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT : r.COMPRESSED_RGBA_BPTC_UNORM_EXT;
        if (n === Zo) return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;
        if (n === Jo) return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT;
      } else return null;
      if (n === Ko || n === jo || n === zr || n === Qo) if (r = t.get("EXT_texture_compression_rgtc"), r !== null) {
        if (n === Ko) return r.COMPRESSED_RED_RGTC1_EXT;
        if (n === jo) return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;
        if (n === zr) return r.COMPRESSED_RED_GREEN_RGTC2_EXT;
        if (n === Qo) return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT;
      } else return null;
      return n === Os ? i.UNSIGNED_INT_24_8 : i[n] !== void 0 ? i[n] : null;
    }
    return { convert: e };
  }
  var $_ = `
void main() {

	gl_Position = vec4( position, 1.0 );

}`, Z_ = `
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`, qc = class {
    constructor() {
      this.texture = null, this.mesh = null, this.depthNear = 0, this.depthFar = 0;
    }
    init(t, e) {
      if (this.texture === null) {
        let n = new Er(t.texture);
        (t.depthNear !== e.depthNear || t.depthFar !== e.depthFar) && (this.depthNear = t.depthNear, this.depthFar = t.depthFar), this.texture = n;
      }
    }
    getMesh(t) {
      if (this.texture !== null && this.mesh === null) {
        let e = t.cameras[0].viewport, n = new Ue({ vertexShader: $_, fragmentShader: Z_, uniforms: { depthColor: { value: this.texture }, depthWidth: { value: e.z }, depthHeight: { value: e.w } } });
        this.mesh = new Ne(new Ar(20, 20), n);
      }
      return this.mesh;
    }
    reset() {
      this.texture = null, this.mesh = null;
    }
    getDepthTexture() {
      return this.texture;
    }
  }, Yc = class extends Dn {
    constructor(t, e) {
      super();
      let n = this, s = null, r = 1, a = null, o = "local-floor", l = 1, c = null, u = null, p = null, h = null, m = null, _ = null, y = typeof XRWebGLBinding < "u", g = new qc(), d = {}, x = e.getContextAttributes(), L = null, w = null, E = [], T = [], D = new $t(), v = null, A = null, F = new Je();
      F.viewport = new ve();
      let N = new Je();
      N.viewport = new ve();
      let G = [F, N], V = new po(), P = null, H = null;
      this.cameraAutoUpdate = true, this.enabled = false, this.isPresenting = false, this.getController = function(tt) {
        let at = E[tt];
        return at === void 0 && (at = new Es(), E[tt] = at), at.getTargetRaySpace();
      }, this.getControllerGrip = function(tt) {
        let at = E[tt];
        return at === void 0 && (at = new Es(), E[tt] = at), at.getGripSpace();
      }, this.getHand = function(tt) {
        let at = E[tt];
        return at === void 0 && (at = new Es(), E[tt] = at), at.getHandSpace();
      };
      function Q(tt) {
        let at = T.indexOf(tt.inputSource);
        if (at === -1) return;
        let Rt = E[at];
        Rt !== void 0 && (Rt.update(tt.inputSource, tt.frame, c || a), Rt.dispatchEvent({ type: tt.type, data: tt.inputSource }));
      }
      function j() {
        s.removeEventListener("select", Q), s.removeEventListener("selectstart", Q), s.removeEventListener("selectend", Q), s.removeEventListener("squeeze", Q), s.removeEventListener("squeezestart", Q), s.removeEventListener("squeezeend", Q), s.removeEventListener("end", j), s.removeEventListener("inputsourceschange", ct);
        for (let tt = 0; tt < E.length; tt++) {
          let at = T[tt];
          at !== null && (T[tt] = null, E[tt].disconnect(at));
        }
        P = null, H = null, g.reset();
        for (let tt in d) delete d[tt];
        if (t.setRenderTarget(L), m = null, h = null, p = null, s = null, w = null, Kt.stop(), n.isPresenting = false, t.setPixelRatio(v), t.setSize(D.width, D.height, false), A !== null) {
          let tt = A.camera;
          tt.fov = A.fov, tt.zoom = A.zoom, tt.updateProjectionMatrix(), A = null;
        }
        n.dispatchEvent({ type: "sessionend" });
      }
      this.setFramebufferScaleFactor = function(tt) {
        r = tt, n.isPresenting === true && Xt("WebXRManager: Cannot change framebuffer scale while presenting.");
      }, this.setReferenceSpaceType = function(tt) {
        o = tt, n.isPresenting === true && Xt("WebXRManager: Cannot change reference space type while presenting.");
      }, this.getReferenceSpace = function() {
        return c || a;
      }, this.setReferenceSpace = function(tt) {
        c = tt;
      }, this.getBaseLayer = function() {
        return h !== null ? h : m;
      }, this.getBinding = function() {
        return p === null && y && (p = new XRWebGLBinding(s, e)), p;
      }, this.getFrame = function() {
        return _;
      }, this.getSession = function() {
        return s;
      }, this.setSession = async function(tt) {
        if (s = tt, s !== null) {
          if (L = t.getRenderTarget(), s.addEventListener("select", Q), s.addEventListener("selectstart", Q), s.addEventListener("selectend", Q), s.addEventListener("squeeze", Q), s.addEventListener("squeezestart", Q), s.addEventListener("squeezeend", Q), s.addEventListener("end", j), s.addEventListener("inputsourceschange", ct), x.xrCompatible !== true && await e.makeXRCompatible(), v = t.getPixelRatio(), t.getSize(D), y && "createProjectionLayer" in XRWebGLBinding.prototype) {
            let Rt = null, Wt = null, Pt = null;
            x.depth && (Pt = x.stencil ? e.DEPTH24_STENCIL8 : e.DEPTH_COMPONENT24, Rt = x.stencil ? Ii : Wn, Wt = x.stencil ? Os : Un);
            let Jt = { colorFormat: e.RGBA8, depthFormat: Pt, scaleFactor: r };
            p = this.getBinding(), h = p.createProjectionLayer(Jt), s.updateRenderState({ layers: [h] }), t.setPixelRatio(1), t.setSize(h.textureWidth, h.textureHeight, false), w = new Ke(h.textureWidth, h.textureHeight, { format: on, type: Mn, depthTexture: new Si(h.textureWidth, h.textureHeight, Wt, void 0, void 0, void 0, void 0, void 0, void 0, Rt), stencilBuffer: x.stencil, colorSpace: t.outputColorSpace, samples: x.antialias ? 4 : 0, resolveDepthBuffer: h.ignoreDepthValues === false, resolveStencilBuffer: h.ignoreDepthValues === false, storeMultisampledDepthBuffer: h.ignoreDepthValues === false, storeMultisampledStencilBuffer: h.ignoreDepthValues === false });
          } else {
            let Rt = { antialias: x.antialias, alpha: true, depth: x.depth, stencil: x.stencil, framebufferScaleFactor: r };
            m = new XRWebGLLayer(s, e, Rt), s.updateRenderState({ baseLayer: m }), t.setPixelRatio(1), t.setSize(m.framebufferWidth, m.framebufferHeight, false), w = new Ke(m.framebufferWidth, m.framebufferHeight, { format: on, type: Mn, colorSpace: t.outputColorSpace, stencilBuffer: x.stencil, resolveDepthBuffer: m.ignoreDepthValues === false, resolveStencilBuffer: m.ignoreDepthValues === false, storeMultisampledDepthBuffer: m.ignoreDepthValues === false, storeMultisampledStencilBuffer: m.ignoreDepthValues === false });
          }
          w.isXRRenderTarget = true, this.setFoveation(l), c = null, a = await s.requestReferenceSpace(o), Kt.setContext(s), Kt.start(), n.isPresenting = true, n.dispatchEvent({ type: "sessionstart" });
        }
      }, this.getEnvironmentBlendMode = function() {
        if (s !== null) return s.environmentBlendMode;
      }, this.getDepthTexture = function() {
        return g.getDepthTexture();
      };
      function ct(tt) {
        for (let at = 0; at < tt.removed.length; at++) {
          let Rt = tt.removed[at], Wt = T.indexOf(Rt);
          Wt >= 0 && (T[Wt] = null, E[Wt].disconnect(Rt));
        }
        for (let at = 0; at < tt.added.length; at++) {
          let Rt = tt.added[at], Wt = T.indexOf(Rt);
          if (Wt === -1) {
            for (let Jt = 0; Jt < E.length; Jt++) if (Jt >= T.length) {
              T.push(Rt), Wt = Jt;
              break;
            } else if (T[Jt] === null) {
              T[Jt] = Rt, Wt = Jt;
              break;
            }
            if (Wt === -1) break;
          }
          let Pt = E[Wt];
          Pt && Pt.connect(Rt);
        }
      }
      let Z = new U(), rt = new U();
      function ut(tt, at, Rt) {
        Z.setFromMatrixPosition(at.matrixWorld), rt.setFromMatrixPosition(Rt.matrixWorld);
        let Wt = Z.distanceTo(rt), Pt = at.projectionMatrix.elements, Jt = Rt.projectionMatrix.elements, fe = Pt[14] / (Pt[10] - 1), dt = Pt[14] / (Pt[10] + 1), _t = (Pt[9] + 1) / Pt[5], bt = (Pt[9] - 1) / Pt[5], gt = (Pt[8] - 1) / Pt[0], Et = (Jt[8] + 1) / Jt[0], lt = fe * gt, ot = fe * Et, ft = Wt / (-gt + Et), Mt = ft * -gt;
        if (at.matrixWorld.decompose(tt.position, tt.quaternion, tt.scale), tt.translateX(Mt), tt.translateZ(ft), tt.matrixWorld.compose(tt.position, tt.quaternion, tt.scale), tt.matrixWorldInverse.copy(tt.matrixWorld).invert(), Pt[10] === -1) tt.projectionMatrix.copy(at.projectionMatrix), tt.projectionMatrixInverse.copy(at.projectionMatrixInverse);
        else {
          let S = fe + ft, Y = dt + ft, J = lt - Mt, b = ot + (Wt - Mt), f = _t * dt / Y * S, C = bt * dt / Y * S;
          tt.projectionMatrix.makePerspective(J, b, f, C, S, Y), tt.projectionMatrixInverse.copy(tt.projectionMatrix).invert();
        }
      }
      function Bt(tt, at) {
        at === null ? tt.matrixWorld.copy(tt.matrix) : tt.matrixWorld.multiplyMatrices(at.matrixWorld, tt.matrix), tt.matrixWorldInverse.copy(tt.matrixWorld).invert();
      }
      this.updateCamera = function(tt) {
        if (s === null) return;
        let at = tt.near, Rt = tt.far;
        g.texture !== null && (g.depthNear > 0 && (at = g.depthNear), g.depthFar > 0 && (Rt = g.depthFar)), V.near = N.near = F.near = at, V.far = N.far = F.far = Rt, (P !== V.near || H !== V.far) && (s.updateRenderState({ depthNear: V.near, depthFar: V.far }), P = V.near, H = V.far), V.layers.mask = tt.layers.mask | 6, F.layers.mask = V.layers.mask & -5, N.layers.mask = V.layers.mask & -3;
        let Wt = tt.parent, Pt = V.cameras;
        Bt(V, Wt);
        for (let Jt = 0; Jt < Pt.length; Jt++) Bt(Pt[Jt], Wt);
        Pt.length === 2 ? ut(V, F, N) : V.projectionMatrix.copy(F.projectionMatrix), A === null && tt.isPerspectiveCamera && (A = { camera: tt, fov: tt.fov, zoom: tt.zoom }), Tt(tt, V, Wt);
      };
      function Tt(tt, at, Rt) {
        Rt === null ? tt.matrix.copy(at.matrixWorld) : (tt.matrix.copy(Rt.matrixWorld), tt.matrix.invert(), tt.matrix.multiply(at.matrixWorld)), tt.matrix.decompose(tt.position, tt.quaternion, tt.scale), tt.updateMatrixWorld(true), tt.projectionMatrix.copy(at.projectionMatrix), tt.projectionMatrixInverse.copy(at.projectionMatrixInverse), tt.isPerspectiveCamera && (tt.fov = bs * 2 * Math.atan(1 / tt.projectionMatrix.elements[5]), tt.zoom = 1);
      }
      this.getCamera = function() {
        return V;
      }, this.getFoveation = function() {
        if (!(h === null && m === null)) return l;
      }, this.setFoveation = function(tt) {
        l = tt, h !== null && (h.fixedFoveation = tt), m !== null && m.fixedFoveation !== void 0 && (m.fixedFoveation = tt);
      }, this.hasDepthSensing = function() {
        return g.texture !== null;
      }, this.getDepthSensingMesh = function() {
        return g.getMesh(V);
      }, this.getCameraTexture = function(tt) {
        return d[tt];
      };
      let jt = null;
      function qt(tt, at) {
        if (u = at.getViewerPose(c || a), _ = at, u !== null) {
          let Rt = u.views;
          m !== null && (t.setRenderTargetFramebuffer(w, m.framebuffer), t.setRenderTarget(w));
          let Wt = false;
          Rt.length !== V.cameras.length && (V.cameras.length = 0, Wt = true);
          for (let dt = 0; dt < Rt.length; dt++) {
            let _t = Rt[dt], bt = null;
            if (m !== null) bt = m.getViewport(_t);
            else {
              let Et = p.getViewSubImage(h, _t);
              bt = Et.viewport, dt === 0 && (t.setRenderTargetTextures(w, Et.colorTexture, Et.depthStencilTexture), t.setRenderTarget(w));
            }
            let gt = G[dt];
            gt === void 0 && (gt = new Je(), gt.layers.enable(dt), gt.viewport = new ve(), G[dt] = gt), gt.matrix.fromArray(_t.transform.matrix), gt.matrix.decompose(gt.position, gt.quaternion, gt.scale), gt.projectionMatrix.fromArray(_t.projectionMatrix), gt.projectionMatrixInverse.copy(gt.projectionMatrix).invert(), gt.viewport.set(bt.x, bt.y, bt.width, bt.height), dt === 0 && (V.matrix.copy(gt.matrix), V.matrix.decompose(V.position, V.quaternion, V.scale)), Wt === true && V.cameras.push(gt);
          }
          let Pt = s.enabledFeatures;
          if (Pt && Pt.includes("depth-sensing") && s.depthUsage == "gpu-optimized" && y) {
            p = n.getBinding();
            let dt = p.getDepthInformation(Rt[0]);
            dt && dt.isValid && dt.texture && g.init(dt, s.renderState);
          }
          if (Pt && Pt.includes("camera-access") && y) {
            t.state.unbindTexture(), p = n.getBinding();
            for (let dt = 0; dt < Rt.length; dt++) {
              let _t = Rt[dt].camera;
              if (_t) {
                let bt = d[_t];
                bt || (bt = new Er(), d[_t] = bt);
                let gt = p.getCameraImage(_t);
                bt.sourceTexture = gt;
              }
            }
          }
        }
        for (let Rt = 0; Rt < E.length; Rt++) {
          let Wt = T[Rt], Pt = E[Rt];
          Wt !== null && Pt !== void 0 && Pt.update(Wt, at, c || a);
        }
        jt && jt(tt, at), at.detectedPlanes && n.dispatchEvent({ type: "planesdetected", data: at }), _ = null;
      }
      let Kt = new ud();
      Kt.setAnimationLoop(qt), this.setAnimationLoop = function(tt) {
        jt = tt;
      }, this.dispose = function() {
      };
    }
  }, J_ = new Ht(), _d = new Zt();
  _d.set(-1, 0, 0, 0, 1, 0, 0, 0, 1);
  function K_(i, t) {
    function e(g, d) {
      g.matrixAutoUpdate === true && g.updateMatrix(), d.value.copy(g.matrix);
    }
    function n(g, d) {
      d.color.getRGB(g.fogColor.value, Rc(i)), d.isFog ? (g.fogNear.value = d.near, g.fogFar.value = d.far) : d.isFogExp2 && (g.fogDensity.value = d.density);
    }
    function s(g, d, x, L, w) {
      d.isNodeMaterial ? d.uniformsNeedUpdate = false : d.isMeshBasicMaterial ? r(g, d) : d.isMeshLambertMaterial ? (r(g, d), d.envMap && (g.envMapIntensity.value = d.envMapIntensity)) : d.isMeshToonMaterial ? (r(g, d), p(g, d)) : d.isMeshPhongMaterial ? (r(g, d), u(g, d), d.envMap && (g.envMapIntensity.value = d.envMapIntensity)) : d.isMeshStandardMaterial ? (r(g, d), h(g, d), d.isMeshPhysicalMaterial && m(g, d, w)) : d.isMeshMatcapMaterial ? (r(g, d), _(g, d)) : d.isMeshDepthMaterial ? r(g, d) : d.isMeshDistanceMaterial ? (r(g, d), y(g, d)) : d.isMeshNormalMaterial ? r(g, d) : d.isLineBasicMaterial ? (a(g, d), d.isLineDashedMaterial && o(g, d)) : d.isPointsMaterial ? l(g, d, x, L) : d.isSpriteMaterial ? c(g, d) : d.isShadowMaterial ? (g.color.value.copy(d.color), g.opacity.value = d.opacity) : d.isShaderMaterial && (d.uniformsNeedUpdate = false);
    }
    function r(g, d) {
      g.opacity.value = d.opacity, d.color && g.diffuse.value.copy(d.color), d.emissive && g.emissive.value.copy(d.emissive).multiplyScalar(d.emissiveIntensity), d.map && (g.map.value = d.map, e(d.map, g.mapTransform)), d.alphaMap && (g.alphaMap.value = d.alphaMap, e(d.alphaMap, g.alphaMapTransform)), d.bumpMap && (g.bumpMap.value = d.bumpMap, e(d.bumpMap, g.bumpMapTransform), g.bumpScale.value = d.bumpScale, d.side === an && (g.bumpScale.value *= -1)), d.normalMap && (g.normalMap.value = d.normalMap, e(d.normalMap, g.normalMapTransform), g.normalScale.value.copy(d.normalScale), d.side === an && g.normalScale.value.negate()), d.displacementMap && (g.displacementMap.value = d.displacementMap, e(d.displacementMap, g.displacementMapTransform), g.displacementScale.value = d.displacementScale, g.displacementBias.value = d.displacementBias), d.emissiveMap && (g.emissiveMap.value = d.emissiveMap, e(d.emissiveMap, g.emissiveMapTransform)), d.specularMap && (g.specularMap.value = d.specularMap, e(d.specularMap, g.specularMapTransform)), d.alphaTest > 0 && (g.alphaTest.value = d.alphaTest);
      let x = t.get(d), L = x.envMap, w = x.envMapRotation;
      L && (g.envMap.value = L, g.envMapRotation.value.setFromMatrix4(J_.makeRotationFromEuler(w)).transpose(), L.isCubeTexture && L.isRenderTargetTexture === false && g.envMapRotation.value.premultiply(_d), g.reflectivity.value = d.reflectivity, g.ior.value = d.ior, g.refractionRatio.value = d.refractionRatio), d.lightMap && (g.lightMap.value = d.lightMap, g.lightMapIntensity.value = d.lightMapIntensity, e(d.lightMap, g.lightMapTransform)), d.aoMap && (g.aoMap.value = d.aoMap, g.aoMapIntensity.value = d.aoMapIntensity, e(d.aoMap, g.aoMapTransform));
    }
    function a(g, d) {
      g.diffuse.value.copy(d.color), g.opacity.value = d.opacity, d.map && (g.map.value = d.map, e(d.map, g.mapTransform));
    }
    function o(g, d) {
      g.dashSize.value = d.dashSize, g.totalSize.value = d.dashSize + d.gapSize, g.scale.value = d.scale;
    }
    function l(g, d, x, L) {
      g.diffuse.value.copy(d.color), g.opacity.value = d.opacity, g.size.value = d.size * x, g.scale.value = L * 0.5, d.map && (g.map.value = d.map, e(d.map, g.uvTransform)), d.alphaMap && (g.alphaMap.value = d.alphaMap, e(d.alphaMap, g.alphaMapTransform)), d.alphaTest > 0 && (g.alphaTest.value = d.alphaTest);
    }
    function c(g, d) {
      g.diffuse.value.copy(d.color), g.opacity.value = d.opacity, g.rotation.value = d.rotation, d.map && (g.map.value = d.map, e(d.map, g.mapTransform)), d.alphaMap && (g.alphaMap.value = d.alphaMap, e(d.alphaMap, g.alphaMapTransform)), d.alphaTest > 0 && (g.alphaTest.value = d.alphaTest);
    }
    function u(g, d) {
      g.specular.value.copy(d.specular), g.shininess.value = Math.max(d.shininess, 1e-4);
    }
    function p(g, d) {
      d.gradientMap && (g.gradientMap.value = d.gradientMap);
    }
    function h(g, d) {
      g.metalness.value = d.metalness, d.metalnessMap && (g.metalnessMap.value = d.metalnessMap, e(d.metalnessMap, g.metalnessMapTransform)), g.roughness.value = d.roughness, d.roughnessMap && (g.roughnessMap.value = d.roughnessMap, e(d.roughnessMap, g.roughnessMapTransform)), d.envMap && (g.envMapIntensity.value = d.envMapIntensity);
    }
    function m(g, d, x) {
      g.ior.value = d.ior, d.sheen > 0 && (g.sheenColor.value.copy(d.sheenColor).multiplyScalar(d.sheen), g.sheenRoughness.value = d.sheenRoughness, d.sheenColorMap && (g.sheenColorMap.value = d.sheenColorMap, e(d.sheenColorMap, g.sheenColorMapTransform)), d.sheenRoughnessMap && (g.sheenRoughnessMap.value = d.sheenRoughnessMap, e(d.sheenRoughnessMap, g.sheenRoughnessMapTransform))), d.clearcoat > 0 && (g.clearcoat.value = d.clearcoat, g.clearcoatRoughness.value = d.clearcoatRoughness, d.clearcoatMap && (g.clearcoatMap.value = d.clearcoatMap, e(d.clearcoatMap, g.clearcoatMapTransform)), d.clearcoatRoughnessMap && (g.clearcoatRoughnessMap.value = d.clearcoatRoughnessMap, e(d.clearcoatRoughnessMap, g.clearcoatRoughnessMapTransform)), d.clearcoatNormalMap && (g.clearcoatNormalMap.value = d.clearcoatNormalMap, e(d.clearcoatNormalMap, g.clearcoatNormalMapTransform), g.clearcoatNormalScale.value.copy(d.clearcoatNormalScale), d.side === an && g.clearcoatNormalScale.value.negate())), d.dispersion > 0 && (g.dispersion.value = d.dispersion), d.retroreflectivity > 0 && (g.retroreflectivity.value = d.retroreflectivity), d.iridescence > 0 && (g.iridescence.value = d.iridescence, g.iridescenceIOR.value = d.iridescenceIOR, g.iridescenceThicknessMinimum.value = d.iridescenceThicknessRange[0], g.iridescenceThicknessMaximum.value = d.iridescenceThicknessRange[1], d.iridescenceMap && (g.iridescenceMap.value = d.iridescenceMap, e(d.iridescenceMap, g.iridescenceMapTransform)), d.iridescenceThicknessMap && (g.iridescenceThicknessMap.value = d.iridescenceThicknessMap, e(d.iridescenceThicknessMap, g.iridescenceThicknessMapTransform))), d.transmission > 0 && (g.transmission.value = d.transmission, g.transmissionSamplerMap.value = x.texture, g.transmissionSamplerSize.value.set(x.width, x.height), d.transmissionMap && (g.transmissionMap.value = d.transmissionMap, e(d.transmissionMap, g.transmissionMapTransform)), g.thickness.value = d.thickness, d.thicknessMap && (g.thicknessMap.value = d.thicknessMap, e(d.thicknessMap, g.thicknessMapTransform)), g.attenuationDistance.value = d.attenuationDistance, g.attenuationColor.value.copy(d.attenuationColor)), d.anisotropy > 0 && (g.anisotropyVector.value.set(d.anisotropy * Math.cos(d.anisotropyRotation), d.anisotropy * Math.sin(d.anisotropyRotation)), d.anisotropyMap && (g.anisotropyMap.value = d.anisotropyMap, e(d.anisotropyMap, g.anisotropyMapTransform))), g.specularIntensity.value = d.specularIntensity, g.specularColor.value.copy(d.specularColor), d.specularColorMap && (g.specularColorMap.value = d.specularColorMap, e(d.specularColorMap, g.specularColorMapTransform)), d.specularIntensityMap && (g.specularIntensityMap.value = d.specularIntensityMap, e(d.specularIntensityMap, g.specularIntensityMapTransform));
    }
    function _(g, d) {
      d.matcap && (g.matcap.value = d.matcap);
    }
    function y(g, d) {
      let x = t.get(d).light;
      g.referencePosition.value.setFromMatrixPosition(x.matrixWorld), g.nearDistance.value = x.shadow.camera.near, g.farDistance.value = x.shadow.camera.far;
    }
    return { refreshFogUniforms: n, refreshMaterialUniforms: s };
  }
  function j_(i, t, e, n) {
    let s = {}, r = {}, a = [], o = i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);
    function l(w, E) {
      let T = E.program;
      n.uniformBlockBinding(w, T);
    }
    function c(w, E) {
      let T = s[w.id];
      T === void 0 && (g(w), T = u(w), s[w.id] = T, w.addEventListener("dispose", x));
      let D = E.program;
      n.updateUBOMapping(w, D);
      let v = t.render.frame;
      r[w.id] !== v && (h(w), r[w.id] = v);
    }
    function u(w) {
      let E = p();
      w.__bindingPointIndex = E;
      let T = i.createBuffer(), D = w.__size, v = w.usage;
      return i.bindBuffer(i.UNIFORM_BUFFER, T), i.bufferData(i.UNIFORM_BUFFER, D, v), i.bindBuffer(i.UNIFORM_BUFFER, null), i.bindBufferBase(i.UNIFORM_BUFFER, E, T), T;
    }
    function p() {
      for (let w = 0; w < o; w++) if (a.indexOf(w) === -1) return a.push(w), w;
      return Yt("WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."), 0;
    }
    function h(w) {
      let E = s[w.id], T = w.uniforms, D = w.__cache;
      i.bindBuffer(i.UNIFORM_BUFFER, E);
      for (let v = 0, A = T.length; v < A; v++) {
        let F = T[v];
        if (Array.isArray(F)) for (let N = 0, G = F.length; N < G; N++) m(F[N], v, N, D);
        else m(F, v, 0, D);
      }
      i.bindBuffer(i.UNIFORM_BUFFER, null);
    }
    function m(w, E, T, D) {
      if (y(w, E, T, D) === true) {
        let v = w.__offset, A = w.value;
        if (Array.isArray(A)) {
          let F = 0;
          for (let N = 0; N < A.length; N++) {
            let G = A[N], V = d(G);
            _(G, w.__data, F), typeof G != "number" && typeof G != "boolean" && !G.isMatrix3 && !ArrayBuffer.isView(G) && (F += V.storage / Float32Array.BYTES_PER_ELEMENT);
          }
        } else _(A, w.__data, 0);
        i.bufferSubData(i.UNIFORM_BUFFER, v, w.__data);
      }
    }
    function _(w, E, T) {
      typeof w == "number" || typeof w == "boolean" ? E[0] = w : w.isMatrix3 ? (E[0] = w.elements[0], E[1] = w.elements[1], E[2] = w.elements[2], E[3] = 0, E[4] = w.elements[3], E[5] = w.elements[4], E[6] = w.elements[5], E[7] = 0, E[8] = w.elements[6], E[9] = w.elements[7], E[10] = w.elements[8], E[11] = 0) : ArrayBuffer.isView(w) ? E.set(new w.constructor(w.buffer, w.byteOffset, E.length)) : w.toArray(E, T);
    }
    function y(w, E, T, D) {
      let v = w.value, A = E + "_" + T;
      if (D[A] === void 0) return typeof v == "number" || typeof v == "boolean" ? D[A] = v : ArrayBuffer.isView(v) ? D[A] = v.slice() : D[A] = v.clone(), true;
      {
        let F = D[A];
        if (typeof v == "number" || typeof v == "boolean") {
          if (F !== v) return D[A] = v, true;
        } else {
          if (ArrayBuffer.isView(v)) return true;
          if (F.equals(v) === false) return F.copy(v), true;
        }
      }
      return false;
    }
    function g(w) {
      let E = w.uniforms, T = 0, D = 16;
      for (let A = 0, F = E.length; A < F; A++) {
        let N = Array.isArray(E[A]) ? E[A] : [E[A]];
        for (let G = 0, V = N.length; G < V; G++) {
          let P = N[G], H = Array.isArray(P.value) ? P.value : [P.value];
          for (let Q = 0, j = H.length; Q < j; Q++) {
            let ct = H[Q], Z = d(ct), rt = T % D, ut = rt % Z.boundary, Bt = rt + ut;
            T += ut, Bt !== 0 && D - Bt < Z.storage && (T += D - Bt), P.__data = new Float32Array(Z.storage / Float32Array.BYTES_PER_ELEMENT), P.__offset = T, T += Z.storage;
          }
        }
      }
      let v = T % D;
      return v > 0 && (T += D - v), w.__size = T, w.__cache = {}, this;
    }
    function d(w) {
      let E = { boundary: 0, storage: 0 };
      return typeof w == "number" || typeof w == "boolean" ? (E.boundary = 4, E.storage = 4) : w.isVector2 ? (E.boundary = 8, E.storage = 8) : w.isVector3 || w.isColor ? (E.boundary = 16, E.storage = 12) : w.isVector4 ? (E.boundary = 16, E.storage = 16) : w.isMatrix3 ? (E.boundary = 48, E.storage = 48) : w.isMatrix4 ? (E.boundary = 64, E.storage = 64) : w.isTexture ? Xt("WebGLRenderer: Texture samplers can not be part of an uniforms group.") : ArrayBuffer.isView(w) ? (E.boundary = 16, E.storage = w.byteLength) : Xt("WebGLRenderer: Unsupported uniform value type.", w), E;
    }
    function x(w) {
      let E = w.target;
      E.removeEventListener("dispose", x);
      let T = a.indexOf(E.__bindingPointIndex);
      a.splice(T, 1), i.deleteBuffer(s[E.id]), delete s[E.id], delete r[E.id];
    }
    function L() {
      for (let w in s) i.deleteBuffer(s[w]);
      a = [], s = {}, r = {};
    }
    return { bind: l, update: c, dispose: L };
  }
  var Q_ = new Uint16Array([12469, 15057, 12620, 14925, 13266, 14620, 13807, 14376, 14323, 13990, 14545, 13625, 14713, 13328, 14840, 12882, 14931, 12528, 14996, 12233, 15039, 11829, 15066, 11525, 15080, 11295, 15085, 10976, 15082, 10705, 15073, 10495, 13880, 14564, 13898, 14542, 13977, 14430, 14158, 14124, 14393, 13732, 14556, 13410, 14702, 12996, 14814, 12596, 14891, 12291, 14937, 11834, 14957, 11489, 14958, 11194, 14943, 10803, 14921, 10506, 14893, 10278, 14858, 9960, 14484, 14039, 14487, 14025, 14499, 13941, 14524, 13740, 14574, 13468, 14654, 13106, 14743, 12678, 14818, 12344, 14867, 11893, 14889, 11509, 14893, 11180, 14881, 10751, 14852, 10428, 14812, 10128, 14765, 9754, 14712, 9466, 14764, 13480, 14764, 13475, 14766, 13440, 14766, 13347, 14769, 13070, 14786, 12713, 14816, 12387, 14844, 11957, 14860, 11549, 14868, 11215, 14855, 10751, 14825, 10403, 14782, 10044, 14729, 9651, 14666, 9352, 14599, 9029, 14967, 12835, 14966, 12831, 14963, 12804, 14954, 12723, 14936, 12564, 14917, 12347, 14900, 11958, 14886, 11569, 14878, 11247, 14859, 10765, 14828, 10401, 14784, 10011, 14727, 9600, 14660, 9289, 14586, 8893, 14508, 8533, 15111, 12234, 15110, 12234, 15104, 12216, 15092, 12156, 15067, 12010, 15028, 11776, 14981, 11500, 14942, 11205, 14902, 10752, 14861, 10393, 14812, 9991, 14752, 9570, 14682, 9252, 14603, 8808, 14519, 8445, 14431, 8145, 15209, 11449, 15208, 11451, 15202, 11451, 15190, 11438, 15163, 11384, 15117, 11274, 15055, 10979, 14994, 10648, 14932, 10343, 14871, 9936, 14803, 9532, 14729, 9218, 14645, 8742, 14556, 8381, 14461, 8020, 14365, 7603, 15273, 10603, 15272, 10607, 15267, 10619, 15256, 10631, 15231, 10614, 15182, 10535, 15118, 10389, 15042, 10167, 14963, 9787, 14883, 9447, 14800, 9115, 14710, 8665, 14615, 8318, 14514, 7911, 14411, 7507, 14279, 7198, 15314, 9675, 15313, 9683, 15309, 9712, 15298, 9759, 15277, 9797, 15229, 9773, 15166, 9668, 15084, 9487, 14995, 9274, 14898, 8910, 14800, 8539, 14697, 8234, 14590, 7790, 14479, 7409, 14367, 7067, 14178, 6621, 15337, 8619, 15337, 8631, 15333, 8677, 15325, 8769, 15305, 8871, 15264, 8940, 15202, 8909, 15119, 8775, 15022, 8565, 14916, 8328, 14804, 8009, 14688, 7614, 14569, 7287, 14448, 6888, 14321, 6483, 14088, 6171, 15350, 7402, 15350, 7419, 15347, 7480, 15340, 7613, 15322, 7804, 15287, 7973, 15229, 8057, 15148, 8012, 15046, 7846, 14933, 7611, 14810, 7357, 14682, 7069, 14552, 6656, 14421, 6316, 14251, 5948, 14007, 5528, 15356, 5942, 15356, 5977, 15353, 6119, 15348, 6294, 15332, 6551, 15302, 6824, 15249, 7044, 15171, 7122, 15070, 7050, 14949, 6861, 14818, 6611, 14679, 6349, 14538, 6067, 14398, 5651, 14189, 5311, 13935, 4958, 15359, 4123, 15359, 4153, 15356, 4296, 15353, 4646, 15338, 5160, 15311, 5508, 15263, 5829, 15188, 6042, 15088, 6094, 14966, 6001, 14826, 5796, 14678, 5543, 14527, 5287, 14377, 4985, 14133, 4586, 13869, 4257, 15360, 1563, 15360, 1642, 15358, 2076, 15354, 2636, 15341, 3350, 15317, 4019, 15273, 4429, 15203, 4732, 15105, 4911, 14981, 4932, 14836, 4818, 14679, 4621, 14517, 4386, 14359, 4156, 14083, 3795, 13808, 3437, 15360, 122, 15360, 137, 15358, 285, 15355, 636, 15344, 1274, 15322, 2177, 15281, 2765, 15215, 3223, 15120, 3451, 14995, 3569, 14846, 3567, 14681, 3466, 14511, 3305, 14344, 3121, 14037, 2800, 13753, 2467, 15360, 0, 15360, 1, 15359, 21, 15355, 89, 15346, 253, 15325, 479, 15287, 796, 15225, 1148, 15133, 1492, 15008, 1749, 14856, 1882, 14685, 1886, 14506, 1783, 14324, 1608, 13996, 1398, 13702, 1183]), qn = null;
  function tx() {
    return qn === null && (qn = new Cs(Q_, 16, 16, Li, Fn), qn.name = "DFG_LUT", qn.minFilter = Xe, qn.magFilter = Xe, qn.wrapS = Hn, qn.wrapT = Hn, qn.generateMipmaps = false, qn.needsUpdate = true), qn;
  }
  var al = class {
    constructor(t = {}) {
      let { canvas: e = Fu(), context: n = null, depth: s = true, stencil: r = false, alpha: a = false, antialias: o = false, premultipliedAlpha: l = true, preserveDrawingBuffer: c = false, powerPreference: u = "default", failIfMajorPerformanceCaveat: p = false, reversedDepthBuffer: h = false, outputBufferType: m = Mn } = t;
      this.isWebGLRenderer = true;
      let _;
      if (n !== null) {
        if (typeof WebGLRenderingContext < "u" && n instanceof WebGLRenderingContext) throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");
        _ = n.getContextAttributes().alpha;
      } else _ = a;
      let y = m, g = /* @__PURE__ */ new Set([bo, So, Mo]), d = /* @__PURE__ */ new Set([Mn, Un, Fs, Os, yo, vo]), x = new Uint32Array(4), L = new Int32Array(4), w = new U(), E = null, T = null, D = [], v = [], A = null;
      this.domElement = e, this.debug = { checkShaderErrors: true, diagnostics: { keywords: false }, onShaderError: null }, this.autoClear = true, this.autoClearColor = true, this.autoClearDepth = true, this.autoClearStencil = true, this.sortObjects = true, this.clippingPlanes = [], this.localClippingEnabled = false, this.toneMapping = Nn, this.toneMappingExposure = 1, this.transmissionResolutionScale = 1;
      let F = this, N = false, G = null, V = null, P = null, H = null;
      this._outputColorSpace = xn;
      let Q = 0, j = 0, ct = null, Z = -1, rt = null, ut = new ve(), Bt = new ve(), Tt = null, jt = new ie(0), qt = 0, Kt = e.width, tt = e.height, at = 1, Rt = null, Wt = null, Pt = new ve(0, 0, Kt, tt), Jt = new ve(0, 0, Kt, tt), fe = false, dt = new br(), _t = false, bt = false, gt = new Ht(), Et = new U(), lt = new ve(), ot = { background: null, fog: null, environment: null, overrideMaterial: null, isScene: true }, ft = false;
      function Mt() {
        return ct === null ? at : 1;
      }
      let S = n;
      function Y(M, B) {
        return e.getContext(M, B);
      }
      let J, b, f, C, I, O, st, nt, k, z, et, ht, q, $, mt, vt, At, R, yt, it, St, wt, pt;
      try {
        let M = { alpha: true, depth: s, stencil: r, antialias: o, premultipliedAlpha: l, preserveDrawingBuffer: c, powerPreference: u, failIfMajorPerformanceCaveat: p };
        if ("setAttribute" in e && e.setAttribute("data-engine", `three.js r${"186"}`), e.addEventListener("webglcontextlost", me, false), e.addEventListener("webglcontextrestored", le, false), e.addEventListener("webglcontextcreationerror", Cn, false), S === null) {
          let B = "webgl2";
          if (S = Y(B, M), S === null) throw Y(B) ? new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.") : new Error("THREE.WebGLRenderer: Error creating WebGL context.");
        }
        Ot();
      } catch (M) {
        throw e.removeEventListener("webglcontextlost", me, false), e.removeEventListener("webglcontextrestored", le, false), e.removeEventListener("webglcontextcreationerror", Cn, false), Yt("WebGLRenderer: " + M.message), M;
      }
      function Ot() {
        J = new o0(S), J.init(), St = new Y_(S, J), b = new Kg(S, J, t, St), f = new X_(S, J), b.reversedDepthBuffer && h && f.buffers.depth.setReversed(true), V = S.createFramebuffer(), P = S.createFramebuffer(), H = S.createFramebuffer(), C = new h0(S), I = new I_(), O = new q_(S, J, f, I, b, St, C), st = new a0(F), nt = new dp(S), wt = new Zg(S, nt), k = new l0(S, nt, C, wt), z = new d0(S, k, nt, wt, C), R = new u0(S, b, O), mt = new jg(I), et = new P_(F, st, J, b, wt, mt), ht = new K_(F, I), q = new D_(), $ = new z_(J), At = new $g(F, st, f, z, _, l), vt = new W_(F, z, b), pt = new j_(S, C, b, f), yt = new Jg(S, J, C), it = new c0(S, J, C), C.programs = et.programs, F.capabilities = b, F.extensions = J, F.properties = I, F.renderLists = q, F.shadowMap = vt, F.state = f, F.info = C;
      }
      y !== Mn && (A = new p0(y, e.width, e.height, o, s, r));
      let Vt = new Yc(F, S);
      this.xr = Vt, this.getContext = function() {
        return S;
      }, this.getContextAttributes = function() {
        return S.getContextAttributes();
      }, this.forceContextLoss = function() {
        let M = J.get("WEBGL_lose_context");
        M && M.loseContext();
      }, this.forceContextRestore = function() {
        let M = J.get("WEBGL_lose_context");
        M && M.restoreContext();
      }, this.getPixelRatio = function() {
        return at;
      }, this.setPixelRatio = function(M) {
        M !== void 0 && (at = M, this.setSize(Kt, tt, false));
      }, this.getSize = function(M) {
        return M.set(Kt, tt);
      }, this.setSize = function(M, B, K = true) {
        if (Vt.isPresenting) {
          Xt("WebGLRenderer: Can't change size while VR device is presenting.");
          return;
        }
        Kt = M, tt = B, e.width = Math.floor(M * at), e.height = Math.floor(B * at), K === true && (e.style.width = M + "px", e.style.height = B + "px"), A !== null && A.setSize(e.width, e.height), this.setViewport(0, 0, M, B);
      }, this.getDrawingBufferSize = function(M) {
        return M.set(Kt * at, tt * at).floor();
      }, this.setDrawingBufferSize = function(M, B, K) {
        Kt = M, tt = B, at = K, e.width = Math.floor(M * K), e.height = Math.floor(B * K), this.setViewport(0, 0, M, B);
      }, this.setEffects = function(M) {
        if (y === Mn) {
          Yt("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");
          return;
        }
        if (M) {
          for (let B = 0; B < M.length; B++) if (M[B].isOutputPass === true) {
            Xt("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");
            break;
          }
        }
        A.setEffects(M || []);
      }, this.getCurrentViewport = function(M) {
        return M.copy(ut);
      }, this.getViewport = function(M) {
        return M.copy(Pt);
      }, this.setViewport = function(M, B, K, W) {
        M.isVector4 ? Pt.set(M.x, M.y, M.z, M.w) : Pt.set(M, B, K, W), f.viewport(ut.copy(Pt).multiplyScalar(at).round());
      }, this.getScissor = function(M) {
        return M.copy(Jt);
      }, this.setScissor = function(M, B, K, W) {
        M.isVector4 ? Jt.set(M.x, M.y, M.z, M.w) : Jt.set(M, B, K, W), f.scissor(Bt.copy(Jt).multiplyScalar(at).round());
      }, this.getScissorTest = function() {
        return fe;
      }, this.setScissorTest = function(M) {
        f.setScissorTest(fe = M);
      }, this.setOpaqueSort = function(M) {
        Rt = M;
      }, this.setTransparentSort = function(M) {
        Wt = M;
      }, this.getClearColor = function(M) {
        return M.copy(At.getClearColor());
      }, this.setClearColor = function() {
        At.setClearColor(...arguments);
      }, this.getClearAlpha = function() {
        return At.getClearAlpha();
      }, this.setClearAlpha = function() {
        At.setClearAlpha(...arguments);
      }, this.clear = function(M = true, B = true, K = true) {
        let W = 0;
        if (M) {
          let X = false;
          if (ct !== null) {
            let Lt = ct.texture.format;
            X = g.has(Lt);
          }
          if (X) {
            let Lt = ct.texture.type, Ut = d.has(Lt), It = At.getClearColor(), zt = At.getClearAlpha(), Gt = It.r, Qt = It.g, ne = It.b;
            Ut ? (x[0] = Gt, x[1] = Qt, x[2] = ne, x[3] = zt, S.clearBufferuiv(S.COLOR, 0, x)) : (L[0] = Gt, L[1] = Qt, L[2] = ne, L[3] = zt, S.clearBufferiv(S.COLOR, 0, L));
          } else W |= S.COLOR_BUFFER_BIT;
        }
        B && (W |= S.DEPTH_BUFFER_BIT, this.state.buffers.depth.setMask(true)), K && (W |= S.STENCIL_BUFFER_BIT, this.state.buffers.stencil.setMask(4294967295)), W !== 0 && S.clear(W);
      }, this.clearColor = function() {
        this.clear(true, false, false);
      }, this.clearDepth = function() {
        this.clear(false, true, false);
      }, this.clearStencil = function() {
        this.clear(false, false, true);
      }, this.setNodesHandler = function(M) {
        M.setRenderer(this), G = M;
      }, this.dispose = function() {
        e.removeEventListener("webglcontextlost", me, false), e.removeEventListener("webglcontextrestored", le, false), e.removeEventListener("webglcontextcreationerror", Cn, false), At.dispose(), q.dispose(), $.dispose(), I.dispose(), st.dispose(), z.dispose(), wt.dispose(), pt.dispose(), et.dispose(), Vt.dispose(), Vt.removeEventListener("sessionstart", yh), Vt.removeEventListener("sessionend", vh), ki.stop();
      };
      function me(M) {
        M.preventDefault(), Ac("WebGLRenderer: Context Lost."), N = true;
      }
      function le() {
        Ac("WebGLRenderer: Context Restored."), N = false;
        let M = C.autoReset, B = vt.enabled, K = vt.autoUpdate, W = vt.needsUpdate, X = vt.type;
        Ot(), C.autoReset = M, vt.enabled = B, vt.autoUpdate = K, vt.needsUpdate = W, vt.type = X;
      }
      function Cn(M) {
        Yt("WebGLRenderer: A WebGL context could not be created. Reason: ", M.statusMessage);
      }
      function kn(M) {
        let B = M.target;
        B.removeEventListener("dispose", kn), lf(B);
      }
      function lf(M) {
        cf(M), I.remove(M);
      }
      function cf(M) {
        let B = I.get(M).programs;
        B !== void 0 && (B.forEach(function(K) {
          et.releaseProgram(K);
        }), M.isShaderMaterial && et.releaseShaderCache(M));
      }
      this.renderBufferDirect = function(M, B, K, W, X, Lt) {
        B === null && (B = ot);
        let Ut = X.isMesh && X.matrixWorld.determinantAffine() < 0, It = df(M, B, K, W, X);
        f.setMaterial(W, Ut);
        let zt = K.index, Gt = 1;
        if (W.wireframe === true) {
          if (zt = k.getWireframeAttribute(K), zt === void 0) return;
          Gt = 2;
        }
        let Qt = K.drawRange, ne = K.attributes.position, kt = Qt.start * Gt, ce = (Qt.start + Qt.count) * Gt;
        Lt !== null && (kt = Math.max(kt, Lt.start * Gt), ce = Math.min(ce, (Lt.start + Lt.count) * Gt)), zt !== null ? (kt = Math.max(kt, 0), ce = Math.min(ce, zt.count)) : ne != null && (kt = Math.max(kt, 0), ce = Math.min(ce, ne.count));
        let Ce = ce - kt;
        if (Ce < 0 || Ce === 1 / 0) return;
        wt.setup(X, W, It, K, zt);
        let xe, pe = yt;
        if (zt !== null && (xe = nt.get(zt), pe = it, pe.setIndex(xe)), X.isMesh) W.wireframe === true ? (f.setLineWidth(W.wireframeLinewidth * Mt()), pe.setMode(S.LINES)) : pe.setMode(S.TRIANGLES);
        else if (X.isLine) {
          let Ye = W.linewidth;
          Ye === void 0 && (Ye = 1), f.setLineWidth(Ye * Mt()), X.isLineSegments ? pe.setMode(S.LINES) : X.isLineLoop ? pe.setMode(S.LINE_LOOP) : pe.setMode(S.LINE_STRIP);
        } else X.isPoints ? pe.setMode(S.POINTS) : X.isSprite && pe.setMode(S.TRIANGLES);
        if (X.isBatchedMesh) if (J.get("WEBGL_multi_draw")) pe.renderMultiDraw(X._multiDrawStarts, X._multiDrawCounts, X._multiDrawCount);
        else {
          let Ye = X._multiDrawStarts, Nt = X._multiDrawCounts, sn = X._multiDrawCount, oe = zt ? nt.get(zt).bytesPerElement : 1, wn = I.get(W).currentProgram.getUniforms();
          for (let Vn = 0; Vn < sn; Vn++) wn.setValue(S, "_gl_DrawID", Vn), pe.render(Ye[Vn] / oe, Nt[Vn]);
        }
        else if (X.isInstancedMesh) pe.renderInstances(kt, Ce, X.count);
        else if (K.isInstancedBufferGeometry) {
          let Ye = K._maxInstanceCount !== void 0 ? K._maxInstanceCount : 1 / 0, Nt = Math.min(K.instanceCount, Ye);
          pe.renderInstances(kt, Ce, Nt);
        } else pe.render(kt, Ce);
      };
      function xh(M, B, K, W) {
        G !== null && M.isNodeMaterial && G.setObject(W, M), _t === true && mt.setState(M, K, false), M.transparent === true && M.side === dn && M.forceSinglePass === false ? (M.side = an, M.needsUpdate = true, ca(M, B, W), M.side = Ci, M.needsUpdate = true, ca(M, B, W), M.side = dn) : ca(M, B, W);
      }
      this.compile = function(M, B, K = null) {
        K === null && (K = M), G !== null && G.renderStart(M, B, K), T = $.get(K), T.init(B), v.push(T), K.traverseVisible(function(X) {
          X.isLight && X.layers.test(B.layers) && (T.pushLight(X), X.castShadow && T.pushShadow(X));
        }), M !== K && M.traverseVisible(function(X) {
          X.isLight && X.layers.test(B.layers) && (T.pushLight(X), X.castShadow && T.pushShadow(X));
        }), T.setupLights(), G !== null && G.updateLights(T.state.lightsArray), bt = this.localClippingEnabled, _t = mt.init(this.clippingPlanes, bt), _t === true && mt.setGlobalState(this.clippingPlanes, B), G !== null && vt.render(T.state.shadowsArray, K, B);
        let W = /* @__PURE__ */ new Set();
        return M.traverse(function(X) {
          if (!(X.isMesh || X.isPoints || X.isLine || X.isSprite)) return;
          let Lt = X.material;
          if (Lt) if (Array.isArray(Lt)) for (let Ut = 0; Ut < Lt.length; Ut++) {
            let It = Lt[Ut];
            xh(It, K, B, X), W.add(It);
          }
          else xh(Lt, K, B, X), W.add(Lt);
        }), T = v.pop(), G !== null && G.renderEnd(), W;
      }, this.compileAsync = function(M, B, K = null) {
        let W = this.compile(M, B, K);
        return new Promise((X) => {
          function Lt() {
            if (W.forEach(function(Ut) {
              let zt = I.get(Ut).currentProgram;
              (zt === void 0 || zt.isReady()) && W.delete(Ut);
            }), W.size === 0) {
              X(M);
              return;
            }
            setTimeout(Lt, 10);
          }
          J.get("KHR_parallel_shader_compile") !== null ? Lt() : setTimeout(Lt, 10);
        });
      };
      let Al = null;
      function hf(M) {
        Al && Al(M);
      }
      function yh() {
        ki.stop();
      }
      function vh() {
        ki.start();
      }
      let ki = new ud();
      ki.setAnimationLoop(hf), typeof self < "u" && ki.setContext(self), this.setAnimationLoop = function(M) {
        Al = M, Vt.setAnimationLoop(M), M === null ? ki.stop() : ki.start();
      }, Vt.addEventListener("sessionstart", yh), Vt.addEventListener("sessionend", vh), this.render = function(M, B) {
        if (B !== void 0 && B.isCamera !== true) {
          Yt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");
          return;
        }
        if (N === true) return;
        G !== null && G.renderStart(M, B);
        let K = Vt.enabled === true && Vt.isPresenting === true, W = A !== null && (ct === null || K) && A.begin(F, ct);
        if (M.matrixWorldAutoUpdate === true && M.updateMatrixWorld(), B.parent === null && B.matrixWorldAutoUpdate === true && B.updateMatrixWorld(), Vt.enabled === true && Vt.isPresenting === true && (A === null || A.isCompositing() === false) && (Vt.cameraAutoUpdate === true && Vt.updateCamera(B), B = Vt.getCamera()), M.isScene === true && M.onBeforeRender(F, M, B, ct), T = $.get(M, v.length), T.init(B), T.state.textureUnits = O.getTextureUnits(), v.push(T), gt.multiplyMatrices(B.projectionMatrix, B.matrixWorldInverse), dt.setFromProjectionMatrix(gt, Ln, B.reversedDepth), bt = this.localClippingEnabled, _t = mt.init(this.clippingPlanes, bt), E = q.get(M, D.length), E.init(), D.push(E), Vt.enabled === true && Vt.isPresenting === true) {
          let Ut = F.xr.getDepthSensingMesh();
          Ut !== null && Cl(Ut, B, -1 / 0, F.sortObjects);
        }
        Cl(M, B, 0, F.sortObjects), E.finish(), G !== null && G.updateLights(T.state.lightsArray), F.sortObjects === true && E.sort(Rt, Wt), ft = Vt.enabled === false || Vt.isPresenting === false || Vt.hasDepthSensing() === false, ft && At.addToRenderList(E, M), this.info.render.frame++, this.info.autoReset === true && this.info.reset(), _t === true && mt.beginShadows();
        let X = T.state.shadowsArray;
        if (vt.render(X, M, B), _t === true && mt.endShadows(), (W && A.hasRenderPass()) === false) {
          let Ut = E.opaque, It = E.transmissive;
          if (T.setupLights(), B.isArrayCamera) {
            let zt = B.cameras;
            if (It.length > 0) for (let Gt = 0, Qt = zt.length; Gt < Qt; Gt++) {
              let ne = zt[Gt];
              Sh(Ut, It, M, ne);
            }
            ft && At.render(M);
            for (let Gt = 0, Qt = zt.length; Gt < Qt; Gt++) {
              let ne = zt[Gt];
              Mh(E, M, ne, ne.viewport);
            }
          } else It.length > 0 && Sh(Ut, It, M, B), ft && At.render(M), Mh(E, M, B);
        }
        ct !== null && j === 0 && (O.updateMultisampleRenderTarget(ct), O.updateRenderTargetMipmap(ct)), W && A.end(F), M.isScene === true && M.onAfterRender(F, M, B), wt.resetDefaultState(), Z = -1, rt = null, v.pop(), v.length > 0 ? (T = v[v.length - 1], O.setTextureUnits(T.state.textureUnits), _t === true && mt.setGlobalState(F.clippingPlanes, T.state.camera)) : T = null, D.pop(), D.length > 0 ? E = D[D.length - 1] : E = null, G !== null && G.renderEnd();
      };
      function Cl(M, B, K, W) {
        if (M.visible === false) return;
        if (M.layers.test(B.layers)) {
          if (M.isGroup) K = M.renderOrder;
          else if (M.isLOD) M.autoUpdate === true && M.update(B);
          else if (M.isLightProbeGrid) T.pushLightProbeGrid(M);
          else if (M.isLight) T.pushLight(M), M.castShadow && T.pushShadow(M);
          else if (M.isSprite) {
            if (!M.frustumCulled || M.intersectsFrustum(dt)) {
              W && lt.setFromMatrixPosition(M.matrixWorld).applyMatrix4(gt);
              let Ut = z.update(M), It = M.material;
              It.visible && E.push(M, Ut, It, K, lt.z, null, B);
            }
          } else if ((M.isMesh || M.isLine || M.isPoints) && (!M.frustumCulled || M.intersectsFrustum(dt))) {
            let Ut = z.update(M), It = M.material;
            if (W && (M.boundingSphere !== void 0 ? (M.boundingSphere === null && M.computeBoundingSphere(), lt.copy(M.boundingSphere.center)) : (Ut.boundingSphere === null && Ut.computeBoundingSphere(), lt.copy(Ut.boundingSphere.center)), lt.applyMatrix4(M.matrixWorld).applyMatrix4(gt)), Array.isArray(It)) {
              let zt = Ut.groups;
              for (let Gt = 0, Qt = zt.length; Gt < Qt; Gt++) {
                let ne = zt[Gt], kt = It[ne.materialIndex];
                kt && kt.visible && E.push(M, Ut, kt, K, lt.z, ne, B);
              }
            } else It.visible && E.push(M, Ut, It, K, lt.z, null, B);
          }
        }
        let Lt = M.children;
        for (let Ut = 0, It = Lt.length; Ut < It; Ut++) Cl(Lt[Ut], B, K, W);
      }
      function Mh(M, B, K, W) {
        let { opaque: X, transmissive: Lt, transparent: Ut } = M;
        T.setupLightsView(K), _t === true && mt.setGlobalState(F.clippingPlanes, K), W && f.viewport(ut.copy(W)), X.length > 0 && la(X, B, K), Lt.length > 0 && la(Lt, B, K), Ut.length > 0 && la(Ut, B, K), f.buffers.depth.setTest(true), f.buffers.depth.setMask(true), f.buffers.color.setMask(true), f.setPolygonOffset(false);
      }
      function Sh(M, B, K, W) {
        if ((K.isScene === true ? K.overrideMaterial : null) !== null) return;
        if (T.state.transmissionRenderTarget[W.id] === void 0) {
          let kt = J.has("EXT_color_buffer_half_float") || J.has("EXT_color_buffer_float");
          T.state.transmissionRenderTarget[W.id] = new Ke(1, 1, { generateMipmaps: true, type: kt ? Fn : Mn, minFilter: Pi, samples: Math.max(4, b.samples), stencilBuffer: r, resolveDepthBuffer: false, resolveStencilBuffer: false, storeMultisampledDepthBuffer: false, storeMultisampledStencilBuffer: false, colorSpace: se.workingColorSpace });
        }
        let Lt = T.state.transmissionRenderTarget[W.id], Ut = W.viewport || ut;
        Lt.setSize(Ut.z * F.transmissionResolutionScale, Ut.w * F.transmissionResolutionScale);
        let It = F.getRenderTarget(), zt = F.getActiveCubeFace(), Gt = F.getActiveMipmapLevel();
        F.setRenderTarget(Lt), F.getClearColor(jt), qt = F.getClearAlpha(), qt < 1 && F.setClearColor(16777215, 0.5), F.clear(), ft && At.render(K);
        let Qt = F.toneMapping;
        F.toneMapping = Nn;
        let ne = W.viewport;
        if (W.viewport !== void 0 && (W.viewport = void 0), T.setupLightsView(W), _t === true && mt.setGlobalState(F.clippingPlanes, W), la(M, K, W), O.updateMultisampleRenderTarget(Lt), O.updateRenderTargetMipmap(Lt), J.has("WEBGL_multisampled_render_to_texture") === false) {
          let kt = false;
          for (let ce = 0, Ce = B.length; ce < Ce; ce++) {
            let xe = B[ce], { object: pe, geometry: Ye, material: Nt, group: sn } = xe;
            if (Nt.side === dn && pe.layers.test(W.layers)) {
              let oe = Nt.side;
              Nt.side = an, Nt.needsUpdate = true, bh(pe, K, W, Ye, Nt, sn), Nt.side = oe, Nt.needsUpdate = true, kt = true;
            }
          }
          kt === true && (O.updateMultisampleRenderTarget(Lt), O.updateRenderTargetMipmap(Lt));
        }
        F.setRenderTarget(It, zt, Gt), F.setClearColor(jt, qt), ne !== void 0 && (W.viewport = ne), F.toneMapping = Qt;
      }
      function la(M, B, K) {
        let W = B.isScene === true ? B.overrideMaterial : null;
        for (let X = 0, Lt = M.length; X < Lt; X++) {
          let Ut = M[X], { object: It, geometry: zt, group: Gt } = Ut, Qt = Ut.material;
          Qt.allowOverride === true && W !== null && (Qt = W), It.layers.test(K.layers) && bh(It, B, K, zt, Qt, Gt);
        }
      }
      function bh(M, B, K, W, X, Lt) {
        G !== null && X.isNodeMaterial && G.setObject(M, X), M.onBeforeRender(F, B, K, W, X, Lt), M.modelViewMatrix.multiplyMatrices(K.matrixWorldInverse, M.matrixWorld), M.normalMatrix.getNormalMatrix(M.modelViewMatrix), X.onBeforeRender(F, B, K, W, M, Lt), X.transparent === true && X.side === dn && X.forceSinglePass === false ? (X.side = an, X.needsUpdate = true, F.renderBufferDirect(K, B, W, X, M, Lt), X.side = Ci, X.needsUpdate = true, F.renderBufferDirect(K, B, W, X, M, Lt), X.side = dn) : F.renderBufferDirect(K, B, W, X, M, Lt), M.onAfterRender(F, B, K, W, X, Lt);
      }
      function ca(M, B, K) {
        B.isScene !== true && (B = ot);
        let W = I.get(M), X = T.state.lights, Lt = T.state.shadowsArray, Ut = X.state.version, It = et.getParameters(M, X.state, Lt, B, K, T.state.lightProbeGridArray), zt = et.getProgramCacheKey(It), Gt = W.programs;
        W.environment = M.isMeshStandardMaterial || M.isMeshLambertMaterial || M.isMeshPhongMaterial ? B.environment : null, W.fog = B.fog;
        let Qt = M.isMeshStandardMaterial || M.isMeshLambertMaterial && !M.envMap || M.isMeshPhongMaterial && !M.envMap;
        W.envMap = st.get(M.envMap || W.environment, Qt), W.envMapRotation = W.environment !== null && M.envMap === null ? B.environmentRotation : M.envMapRotation, Gt === void 0 && (M.addEventListener("dispose", kn), Gt = /* @__PURE__ */ new Map(), W.programs = Gt);
        let ne = Gt.get(zt);
        if (ne !== void 0) {
          if (W.currentProgram === ne && W.lightsStateVersion === Ut) return Th(M, It), ne;
        } else It.uniforms = et.getUniforms(M), G !== null && M.isNodeMaterial && G.build(M, K, It), M.onBeforeCompile(It, F), ne = et.acquireProgram(It, zt), Gt.set(zt, ne), W.uniforms = It.uniforms;
        let kt = W.uniforms;
        return (!M.isShaderMaterial && !M.isRawShaderMaterial || M.clipping === true) && (kt.clippingPlanes = mt.uniform), Th(M, It), W.needsLights = pf(M), W.lightsStateVersion = Ut, W.needsLights && (kt.ambientLightColor.value = X.state.ambient, kt.lightProbe.value = X.state.probe, kt.sunLights.value = X.state.sun, kt.sunLightShadows.value = X.state.sunShadow, kt.directionalLights.value = X.state.directional, kt.directionalLightShadows.value = X.state.directionalShadow, kt.spotLights.value = X.state.spot, kt.spotLightShadows.value = X.state.spotShadow, kt.rectAreaLights.value = X.state.rectArea, kt.ltc_1.value = X.state.rectAreaLTC1, kt.ltc_2.value = X.state.rectAreaLTC2, kt.pointLights.value = X.state.point, kt.pointLightShadows.value = X.state.pointShadow, kt.hemisphereLights.value = X.state.hemi, kt.sunShadowMatrix.value = X.state.sunShadowMatrix, kt.sunShadowCascade.value = X.state.sunShadowCascade, kt.directionalShadowMatrix.value = X.state.directionalShadowMatrix, kt.spotLightMatrix.value = X.state.spotLightMatrix, kt.spotLightMap.value = X.state.spotLightMap, kt.pointShadowMatrix.value = X.state.pointShadowMatrix), W.lightProbeGrid = T.state.lightProbeGridArray.length > 0, W.currentProgram = ne, W.uniformsList = null, ne;
      }
      function wh(M) {
        if (M.uniformsList === null) {
          let B = M.currentProgram.getUniforms();
          M.uniformsList = Gs.seqWithValue(B.seq, M.uniforms);
        }
        return M.uniformsList;
      }
      function Th(M, B) {
        let K = I.get(M);
        K.outputColorSpace = B.outputColorSpace, K.batching = B.batching, K.batchingColor = B.batchingColor, K.instancing = B.instancing, K.instancingColor = B.instancingColor, K.instancingMorph = B.instancingMorph, K.skinning = B.skinning, K.morphTargets = B.morphTargets, K.morphNormals = B.morphNormals, K.morphColors = B.morphColors, K.morphTargetsCount = B.morphTargetsCount, K.numClippingPlanes = B.numClippingPlanes, K.numIntersection = B.numClipIntersection, K.vertexAlphas = B.vertexAlphas, K.vertexTangents = B.vertexTangents, K.toneMapping = B.toneMapping;
      }
      function uf(M, B) {
        if (M.length === 0) return null;
        if (M.length === 1) return M[0].texture !== null ? M[0] : null;
        w.setFromMatrixPosition(B.matrixWorld);
        for (let K = 0, W = M.length; K < W; K++) {
          let X = M[K];
          if (X.texture !== null && X.boundingBox.containsPoint(w)) return X;
        }
        return null;
      }
      function df(M, B, K, W, X) {
        B.isScene !== true && (B = ot), O.resetTextureUnits();
        let Lt = B.fog, Ut = W.isMeshStandardMaterial || W.isMeshLambertMaterial || W.isMeshPhongMaterial ? B.environment : null, It = ct === null ? F.outputColorSpace : ct.isXRRenderTarget === true ? ct.texture.colorSpace : se.workingColorSpace, zt = W.isMeshStandardMaterial || W.isMeshLambertMaterial && !W.envMap || W.isMeshPhongMaterial && !W.envMap, Gt = st.get(W.envMap || Ut, zt), Qt = W.vertexColors === true && !!K.attributes.color && K.attributes.color.itemSize === 4, ne = !!K.attributes.tangent && (!!W.normalMap || W.anisotropy > 0), kt = !!K.morphAttributes.position, ce = !!K.morphAttributes.normal, Ce = !!K.morphAttributes.color, xe = Nn;
        W.toneMapped && (ct === null || ct.isXRRenderTarget === true) && (xe = F.toneMapping);
        let pe = K.morphAttributes.position || K.morphAttributes.normal || K.morphAttributes.color, Ye = pe !== void 0 ? pe.length : 0, Nt = I.get(W), sn = T.state.lights;
        if (_t === true && (bt === true || M !== rt)) {
          let ge = M === rt && W.id === Z;
          mt.setState(W, M, ge);
        }
        let oe = false;
        W.version === Nt.__version ? (Nt.needsLights && Nt.lightsStateVersion !== sn.state.version || Nt.outputColorSpace !== It || X.isBatchedMesh && Nt.batching === false || !X.isBatchedMesh && Nt.batching === true || X.isBatchedMesh && Nt.batchingColor === true && X._colorsTexture === null || X.isBatchedMesh && Nt.batchingColor === false && X._colorsTexture !== null || X.isInstancedMesh && Nt.instancing === false || !X.isInstancedMesh && Nt.instancing === true || X.isSkinnedMesh && Nt.skinning === false || !X.isSkinnedMesh && Nt.skinning === true || X.isInstancedMesh && Nt.instancingColor === true && X.instanceColor === null || X.isInstancedMesh && Nt.instancingColor === false && X.instanceColor !== null || X.isInstancedMesh && Nt.instancingMorph === true && X.morphTexture === null || X.isInstancedMesh && Nt.instancingMorph === false && X.morphTexture !== null || Nt.envMap !== Gt || W.fog === true && Nt.fog !== Lt || Nt.numClippingPlanes !== void 0 && (Nt.numClippingPlanes !== mt.numPlanes || Nt.numIntersection !== mt.numIntersection) || Nt.vertexAlphas !== Qt || Nt.vertexTangents !== ne || Nt.morphTargets !== kt || Nt.morphNormals !== ce || Nt.morphColors !== Ce || Nt.toneMapping !== xe || Nt.morphTargetsCount !== Ye || !!Nt.lightProbeGrid != T.state.lightProbeGridArray.length > 0) && (oe = true) : (oe = true, Nt.__version = W.version);
        let wn = Nt.currentProgram;
        oe === true && (wn = ca(W, B, X), G && W.isNodeMaterial && G.onUpdateProgram(W, wn, Nt));
        let Vn = false, hi = false, ss = false, de = wn.getUniforms(), Te = Nt.uniforms;
        if (f.useProgram(wn.program) && (Vn = true, hi = true, ss = true), W.id !== Z && (Z = W.id, hi = true), Nt.needsLights) {
          let ge = uf(T.state.lightProbeGridArray, X);
          Nt.lightProbeGrid !== ge && (Nt.lightProbeGrid = ge, hi = true);
        }
        if (Vn || rt !== M) {
          f.buffers.depth.getReversed() && M.reversedDepth !== true && (M._reversedDepth = true, M.updateProjectionMatrix()), de.setValue(S, "projectionMatrix", M.projectionMatrix), de.setValue(S, "viewMatrix", M.matrixWorldInverse);
          let di = de.map.cameraPosition;
          di !== void 0 && di.setValue(S, Et.setFromMatrixPosition(M.matrixWorld)), b.logarithmicDepthBuffer && de.setValue(S, "logDepthBufFC", 2 / (Math.log(M.far + 1) / Math.LN2)), (W.isMeshPhongMaterial || W.isMeshToonMaterial || W.isMeshLambertMaterial || W.isMeshBasicMaterial || W.isMeshStandardMaterial || W.isShaderMaterial) && de.setValue(S, "isOrthographic", M.isOrthographicCamera === true), rt !== M && (rt = M, hi = true, ss = true);
        }
        if (Nt.needsLights && (sn.state.sunShadowMap.length > 0 && de.setValue(S, "sunShadowMap", sn.state.sunShadowMap, O), sn.state.directionalShadowMap.length > 0 && de.setValue(S, "directionalShadowMap", sn.state.directionalShadowMap, O), sn.state.spotShadowMap.length > 0 && de.setValue(S, "spotShadowMap", sn.state.spotShadowMap, O), sn.state.pointShadowMap.length > 0 && de.setValue(S, "pointShadowMap", sn.state.pointShadowMap, O)), X.isSkinnedMesh) {
          de.setOptional(S, X, "bindMatrix"), de.setOptional(S, X, "bindMatrixInverse");
          let ge = X.skeleton;
          ge && (ge.boneTexture === null && ge.computeBoneTexture(), de.setValue(S, "boneTexture", ge.boneTexture, O));
        }
        X.isBatchedMesh && (de.setOptional(S, X, "batchingTexture"), de.setValue(S, "batchingTexture", X._matricesTexture, O), de.setOptional(S, X, "batchingIdTexture"), de.setValue(S, "batchingIdTexture", X._indirectTexture, O), de.setOptional(S, X, "batchingColorTexture"), X._colorsTexture !== null && de.setValue(S, "batchingColorTexture", X._colorsTexture, O));
        let ui = K.morphAttributes;
        if ((ui.position !== void 0 || ui.normal !== void 0 || ui.color !== void 0) && R.update(X, K, wn), (hi || Nt.receiveShadow !== X.receiveShadow) && (Nt.receiveShadow = X.receiveShadow, de.setValue(S, "receiveShadow", X.receiveShadow)), (W.isMeshStandardMaterial || W.isMeshLambertMaterial || W.isMeshPhongMaterial) && W.envMap === null && B.environment !== null && (Te.envMapIntensity.value = B.environmentIntensity), Te.dfgLUT !== void 0 && (Te.dfgLUT.value = tx()), hi) {
          if (de.setValue(S, "toneMappingExposure", F.toneMappingExposure), Nt.needsLights && ff(Te, ss), Lt && W.fog === true && ht.refreshFogUniforms(Te, Lt), ht.refreshMaterialUniforms(Te, W, at, tt, T.state.transmissionRenderTarget[M.id]), Nt.needsLights && Nt.lightProbeGrid) {
            let ge = Nt.lightProbeGrid;
            Te.probesSH.value = ge.texture, Te.probesMin.value.copy(ge.boundingBox.min), Te.probesMax.value.copy(ge.boundingBox.max), Te.probesResolution.value.copy(ge.resolution);
          }
          Gs.upload(S, wh(Nt), Te, O);
        }
        if (W.isShaderMaterial && W.uniformsNeedUpdate === true && (Gs.upload(S, wh(Nt), Te, O), W.uniformsNeedUpdate = false), W.isSpriteMaterial && de.setValue(S, "center", X.center), de.setValue(S, "modelViewMatrix", X.modelViewMatrix), de.setValue(S, "normalMatrix", X.normalMatrix), de.setValue(S, "modelMatrix", X.matrixWorld), W.uniformsGroups !== void 0) {
          let ge = W.uniformsGroups;
          for (let di = 0, rs = ge.length; di < rs; di++) {
            let Ah = ge[di];
            pt.update(Ah, wn), pt.bind(Ah, wn);
          }
        }
        return wn;
      }
      function ff(M, B) {
        M.ambientLightColor.needsUpdate = B, M.lightProbe.needsUpdate = B, M.sunLights.needsUpdate = B, M.sunLightShadows.needsUpdate = B, M.directionalLights.needsUpdate = B, M.directionalLightShadows.needsUpdate = B, M.pointLights.needsUpdate = B, M.pointLightShadows.needsUpdate = B, M.spotLights.needsUpdate = B, M.spotLightShadows.needsUpdate = B, M.rectAreaLights.needsUpdate = B, M.hemisphereLights.needsUpdate = B;
      }
      function pf(M) {
        return M.isMeshLambertMaterial || M.isMeshToonMaterial || M.isMeshPhongMaterial || M.isMeshStandardMaterial || M.isShadowMaterial || M.isShaderMaterial && M.lights === true;
      }
      this.getActiveCubeFace = function() {
        return Q;
      }, this.getActiveMipmapLevel = function() {
        return j;
      }, this.getRenderTarget = function() {
        return ct;
      }, this.setRenderTargetTextures = function(M, B, K) {
        let W = I.get(M);
        W.__autoAllocateDepthBuffer = M.resolveDepthBuffer === false, W.__autoAllocateDepthBuffer === false && (W.__useRenderToTexture = false), I.get(M.texture).__webglTexture = B, I.get(M.depthTexture).__webglTexture = W.__autoAllocateDepthBuffer ? void 0 : K, W.__hasExternalTextures = true;
      }, this.setRenderTargetFramebuffer = function(M, B) {
        let K = I.get(M);
        K.__webglFramebuffer = B, K.__useDefaultFramebuffer = B === void 0;
      }, this.setRenderTarget = function(M, B = 0, K = 0) {
        ct = M, Q = B, j = K;
        let W = null, X = false, Lt = false;
        if (M) {
          let It = I.get(M);
          if (It.__useDefaultFramebuffer !== void 0) {
            f.bindFramebuffer(S.FRAMEBUFFER, It.__webglFramebuffer), ut.copy(M.viewport), Bt.copy(M.scissor), Tt = M.scissorTest, f.viewport(ut), f.scissor(Bt), f.setScissorTest(Tt), Z = -1;
            return;
          } else if (It.__webglFramebuffer === void 0) O.setupRenderTarget(M);
          else if (It.__hasExternalTextures) O.rebindTextures(M, I.get(M.texture).__webglTexture, I.get(M.depthTexture).__webglTexture);
          else if (M.depthBuffer) {
            let Qt = M.depthTexture;
            if (It.__boundDepthTexture !== Qt) {
              if (Qt !== null && I.has(Qt) && (M.width !== Qt.image.width || M.height !== Qt.image.height)) throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");
              O.setupDepthRenderbuffer(M);
            }
          }
          let zt = M.texture;
          (zt.isData3DTexture || zt.isDataArrayTexture || zt.isCompressedArrayTexture) && (Lt = true);
          let Gt = I.get(M).__webglFramebuffer;
          M.isWebGLCubeRenderTarget ? (Array.isArray(Gt[B]) ? W = Gt[B][K] : W = Gt[B], X = true) : M.samples > 0 && O.useMultisampledRTT(M) === false ? W = I.get(M).__webglMultisampledFramebuffer : Array.isArray(Gt) ? W = Gt[K] : W = Gt, ut.copy(M.viewport), Bt.copy(M.scissor), Tt = M.scissorTest;
        } else ut.copy(Pt).multiplyScalar(at).floor(), Bt.copy(Jt).multiplyScalar(at).floor(), Tt = fe;
        if (K !== 0 && (W = V), f.bindFramebuffer(S.FRAMEBUFFER, W) && f.drawBuffers(M, W), f.viewport(ut), f.scissor(Bt), f.setScissorTest(Tt), X) {
          let It = I.get(M.texture);
          S.framebufferTexture2D(S.FRAMEBUFFER, S.COLOR_ATTACHMENT0, S.TEXTURE_CUBE_MAP_POSITIVE_X + B, It.__webglTexture, K);
        } else if (Lt) {
          let It = B;
          for (let zt = 0; zt < M.textures.length; zt++) {
            let Gt = I.get(M.textures[zt]);
            S.framebufferTextureLayer(S.FRAMEBUFFER, S.COLOR_ATTACHMENT0 + zt, Gt.__webglTexture, K, It);
          }
        } else if (M !== null && K !== 0) {
          let It = I.get(M.texture);
          S.framebufferTexture2D(S.FRAMEBUFFER, S.COLOR_ATTACHMENT0, S.TEXTURE_2D, It.__webglTexture, K);
        }
        Z = -1;
      };
      function Eh(M) {
        let B = I.get(M);
        return (B.__readFormat !== M.format || B.__readType !== M.type) && (B.__readFormat = M.format, B.__readType = M.type, B.__formatReadable = b.textureFormatReadable(M.format), B.__typeReadable = b.textureTypeReadable(M.type)), B;
      }
      this.readRenderTargetPixels = function(M, B, K, W, X, Lt, Ut, It = 0) {
        if (!(M && M.isWebGLRenderTarget)) {
          Yt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");
          return;
        }
        let zt = I.get(M).__webglFramebuffer;
        if (M.isWebGLCubeRenderTarget && Ut !== void 0 && (zt = zt[Ut]), zt) {
          f.bindFramebuffer(S.FRAMEBUFFER, zt);
          try {
            let Gt = M.textures[It], Qt = Gt.format, ne = Gt.type;
            M.textures.length > 1 && S.readBuffer(S.COLOR_ATTACHMENT0 + It);
            let kt = Eh(Gt);
            if (kt.__formatReadable === false) {
              Yt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");
              return;
            }
            if (kt.__typeReadable === false) {
              Yt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");
              return;
            }
            B >= 0 && B <= M.width - W && K >= 0 && K <= M.height - X && S.readPixels(B, K, W, X, St.convert(Qt), St.convert(ne), Lt);
          } finally {
            let Gt = ct !== null ? I.get(ct).__webglFramebuffer : null;
            f.bindFramebuffer(S.FRAMEBUFFER, Gt);
          }
        }
      }, this.readRenderTargetPixelsAsync = async function(M, B, K, W, X, Lt, Ut, It = 0) {
        if (!(M && M.isWebGLRenderTarget)) throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");
        let zt = I.get(M).__webglFramebuffer;
        if (M.isWebGLCubeRenderTarget && Ut !== void 0 && (zt = zt[Ut]), zt) if (B >= 0 && B <= M.width - W && K >= 0 && K <= M.height - X) {
          f.bindFramebuffer(S.FRAMEBUFFER, zt);
          let Gt = M.textures[It], Qt = Gt.format, ne = Gt.type;
          M.textures.length > 1 && S.readBuffer(S.COLOR_ATTACHMENT0 + It);
          let kt = Eh(Gt);
          if (kt.__formatReadable === false) throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");
          if (kt.__typeReadable === false) throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");
          let ce = S.createBuffer();
          S.bindBuffer(S.PIXEL_PACK_BUFFER, ce), S.bufferData(S.PIXEL_PACK_BUFFER, Lt.byteLength, S.STREAM_READ), S.readPixels(B, K, W, X, St.convert(Qt), St.convert(ne), 0), S.bindBuffer(S.PIXEL_PACK_BUFFER, null);
          let Ce = ct !== null ? I.get(ct).__webglFramebuffer : null;
          f.bindFramebuffer(S.FRAMEBUFFER, Ce);
          let xe = S.fenceSync(S.SYNC_GPU_COMMANDS_COMPLETE, 0);
          return S.flush(), await Bu(S, xe, 4), S.bindBuffer(S.PIXEL_PACK_BUFFER, ce), S.getBufferSubData(S.PIXEL_PACK_BUFFER, 0, Lt), S.bindBuffer(S.PIXEL_PACK_BUFFER, null), S.deleteBuffer(ce), S.deleteSync(xe), Lt;
        } else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.");
      }, this.copyFramebufferToTexture = function(M, B = null, K = 0) {
        let W = Math.pow(2, -K), X = Math.floor(M.image.width * W), Lt = Math.floor(M.image.height * W), Ut = B !== null ? B.x : 0, It = B !== null ? B.y : 0;
        O.setTexture2D(M, 0), S.copyTexSubImage2D(S.TEXTURE_2D, K, 0, 0, Ut, It, X, Lt), f.unbindTexture();
      }, this.copyTextureToTexture = function(M, B, K = null, W = null, X = 0, Lt = 0) {
        let Ut, It, zt, Gt, Qt, ne, kt, ce, Ce, xe = M.isCompressedTexture ? M.mipmaps[Lt] : M.image;
        if (K !== null) Ut = K.max.x - K.min.x, It = K.max.y - K.min.y, zt = K.isBox3 ? K.max.z - K.min.z : 1, Gt = K.min.x, Qt = K.min.y, ne = K.isBox3 ? K.min.z : 0;
        else {
          let Te = Math.pow(2, -X);
          Ut = Math.floor(xe.width * Te), It = Math.floor(xe.height * Te), M.isDataArrayTexture ? zt = xe.depth : M.isData3DTexture ? zt = Math.floor(xe.depth * Te) : zt = 1, Gt = 0, Qt = 0, ne = 0;
        }
        W !== null ? (kt = W.x, ce = W.y, Ce = W.z) : (kt = 0, ce = 0, Ce = 0);
        let pe = St.convert(B.format), Ye = St.convert(B.type), Nt;
        B.isData3DTexture ? (O.setTexture3D(B, 0), Nt = S.TEXTURE_3D) : B.isDataArrayTexture || B.isCompressedArrayTexture ? (O.setTexture2DArray(B, 0), Nt = S.TEXTURE_2D_ARRAY) : (O.setTexture2D(B, 0), Nt = S.TEXTURE_2D), f.activeTexture(S.TEXTURE0), f.pixelStorei(S.UNPACK_FLIP_Y_WEBGL, B.flipY), f.pixelStorei(S.UNPACK_PREMULTIPLY_ALPHA_WEBGL, B.premultiplyAlpha), f.pixelStorei(S.UNPACK_ALIGNMENT, B.unpackAlignment);
        let sn = f.getParameter(S.UNPACK_ROW_LENGTH), oe = f.getParameter(S.UNPACK_IMAGE_HEIGHT), wn = f.getParameter(S.UNPACK_SKIP_PIXELS), Vn = f.getParameter(S.UNPACK_SKIP_ROWS), hi = f.getParameter(S.UNPACK_SKIP_IMAGES);
        f.pixelStorei(S.UNPACK_ROW_LENGTH, xe.width), f.pixelStorei(S.UNPACK_IMAGE_HEIGHT, xe.height), f.pixelStorei(S.UNPACK_SKIP_PIXELS, Gt), f.pixelStorei(S.UNPACK_SKIP_ROWS, Qt), f.pixelStorei(S.UNPACK_SKIP_IMAGES, ne);
        let ss = M.isDataArrayTexture || M.isData3DTexture, de = B.isDataArrayTexture || B.isData3DTexture;
        if (M.isDepthTexture) {
          let Te = I.get(M), ui = I.get(B), ge = I.get(Te.__renderTarget), di = I.get(ui.__renderTarget);
          f.bindFramebuffer(S.READ_FRAMEBUFFER, ge.__webglFramebuffer), f.bindFramebuffer(S.DRAW_FRAMEBUFFER, di.__webglFramebuffer);
          for (let rs = 0; rs < zt; rs++) ss && (S.framebufferTextureLayer(S.READ_FRAMEBUFFER, S.COLOR_ATTACHMENT0, I.get(M).__webglTexture, X, ne + rs), S.framebufferTextureLayer(S.DRAW_FRAMEBUFFER, S.COLOR_ATTACHMENT0, I.get(B).__webglTexture, Lt, Ce + rs)), S.blitFramebuffer(Gt, Qt, Ut, It, kt, ce, Ut, It, S.DEPTH_BUFFER_BIT, S.NEAREST);
          f.bindFramebuffer(S.READ_FRAMEBUFFER, null), f.bindFramebuffer(S.DRAW_FRAMEBUFFER, null);
        } else if (X !== 0 || M.isRenderTargetTexture || I.has(M)) {
          let Te = I.get(M), ui = I.get(B);
          f.bindFramebuffer(S.READ_FRAMEBUFFER, P), f.bindFramebuffer(S.DRAW_FRAMEBUFFER, H);
          for (let ge = 0; ge < zt; ge++) ss ? S.framebufferTextureLayer(S.READ_FRAMEBUFFER, S.COLOR_ATTACHMENT0, Te.__webglTexture, X, ne + ge) : S.framebufferTexture2D(S.READ_FRAMEBUFFER, S.COLOR_ATTACHMENT0, S.TEXTURE_2D, Te.__webglTexture, X), de ? S.framebufferTextureLayer(S.DRAW_FRAMEBUFFER, S.COLOR_ATTACHMENT0, ui.__webglTexture, Lt, Ce + ge) : S.framebufferTexture2D(S.DRAW_FRAMEBUFFER, S.COLOR_ATTACHMENT0, S.TEXTURE_2D, ui.__webglTexture, Lt), X !== 0 ? S.blitFramebuffer(Gt, Qt, Ut, It, kt, ce, Ut, It, S.COLOR_BUFFER_BIT, S.NEAREST) : de ? S.copyTexSubImage3D(Nt, Lt, kt, ce, Ce + ge, Gt, Qt, Ut, It) : S.copyTexSubImage2D(Nt, Lt, kt, ce, Gt, Qt, Ut, It);
          f.bindFramebuffer(S.READ_FRAMEBUFFER, null), f.bindFramebuffer(S.DRAW_FRAMEBUFFER, null);
        } else de ? M.isDataTexture || M.isData3DTexture ? S.texSubImage3D(Nt, Lt, kt, ce, Ce, Ut, It, zt, pe, Ye, xe.data) : B.isCompressedArrayTexture ? S.compressedTexSubImage3D(Nt, Lt, kt, ce, Ce, Ut, It, zt, pe, xe.data) : S.texSubImage3D(Nt, Lt, kt, ce, Ce, Ut, It, zt, pe, Ye, xe) : M.isDataTexture ? S.texSubImage2D(S.TEXTURE_2D, Lt, kt, ce, Ut, It, pe, Ye, xe.data) : M.isCompressedTexture ? S.compressedTexSubImage2D(S.TEXTURE_2D, Lt, kt, ce, xe.width, xe.height, pe, xe.data) : S.texSubImage2D(S.TEXTURE_2D, Lt, kt, ce, Ut, It, pe, Ye, xe);
        f.pixelStorei(S.UNPACK_ROW_LENGTH, sn), f.pixelStorei(S.UNPACK_IMAGE_HEIGHT, oe), f.pixelStorei(S.UNPACK_SKIP_PIXELS, wn), f.pixelStorei(S.UNPACK_SKIP_ROWS, Vn), f.pixelStorei(S.UNPACK_SKIP_IMAGES, hi), Lt === 0 && B.generateMipmaps && S.generateMipmap(Nt), f.unbindTexture();
      }, this.initRenderTarget = function(M) {
        I.get(M).__webglFramebuffer === void 0 && O.setupRenderTarget(M);
      }, this.initTexture = function(M) {
        M.isCubeTexture ? O.setTextureCube(M, 0) : M.isData3DTexture ? O.setTexture3D(M, 0) : M.isDataArrayTexture || M.isCompressedArrayTexture ? O.setTexture2DArray(M, 0) : O.setTexture2D(M, 0), f.unbindTexture();
      }, this.resetState = function() {
        Q = 0, j = 0, ct = null, f.reset(), wt.reset();
      }, typeof __THREE_DEVTOOLS__ < "u" && __THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe", { detail: this }));
    }
    get coordinateSystem() {
      return Ln;
    }
    get outputColorSpace() {
      return this._outputColorSpace;
    }
    set outputColorSpace(t) {
      this._outputColorSpace = t;
      let e = this.getContext();
      e.drawingBufferColorSpace = se._getDrawingBufferColorSpace(t), e.unpackColorSpace = se._getUnpackColorSpace();
    }
  };
  var xd = { type: "change" }, Zc = { type: "start" }, vd = { type: "end" }, cl = new ii(), yd = new yn(), ex = Math.cos(70 * zs.DEG2RAD), Be = new U(), pn = 2 * Math.PI, ue = { NONE: -1, ROTATE: 0, DOLLY: 1, PAN: 2, TOUCH_ROTATE: 3, TOUCH_PAN: 4, TOUCH_DOLLY_PAN: 5, TOUCH_DOLLY_ROTATE: 6 }, $c = 1e-6, hl = class extends Pr {
    constructor(t, e = null) {
      super(t, e), this.state = ue.NONE, this.target = new U(), this.cursor = new U(), this.minDistance = 0, this.maxDistance = 1 / 0, this.minZoom = 0, this.maxZoom = 1 / 0, this.minTargetRadius = 0, this.maxTargetRadius = 1 / 0, this.minPolarAngle = 0, this.maxPolarAngle = Math.PI, this.minAzimuthAngle = -1 / 0, this.maxAzimuthAngle = 1 / 0, this.enableDamping = false, this.dampingFactor = 0.05, this.enableZoom = true, this.zoomSpeed = 1, this.enableRotate = true, this.rotateSpeed = 1, this.keyRotateSpeed = 1, this.enablePan = true, this.panSpeed = 1, this.screenSpacePanning = true, this.keyPanSpeed = 7, this.zoomToCursor = false, this.autoRotate = false, this.autoRotateSpeed = 2, this.keys = { LEFT: "ArrowLeft", UP: "ArrowUp", RIGHT: "ArrowRight", BOTTOM: "ArrowDown" }, this.mouseButtons = { LEFT: Ei.ROTATE, MIDDLE: Ei.DOLLY, RIGHT: Ei.PAN }, this.touches = { ONE: Ai.ROTATE, TWO: Ai.DOLLY_PAN }, this.target0 = this.target.clone(), this.position0 = this.object.position.clone(), this.zoom0 = this.object.zoom, this._cursorStyle = "auto", this._domElementKeyEvents = null, this._lastPosition = new U(), this._lastQuaternion = new Pe(), this._lastTargetPosition = new U(), this._quat = new Pe().setFromUnitVectors(t.up, new U(0, 1, 0)), this._quatInverse = this._quat.clone().invert(), this._spherical = new Ds(), this._sphericalDelta = new Ds(), this._scale = 1, this._panOffset = new U(), this._rotateStart = new $t(), this._rotateEnd = new $t(), this._rotateDelta = new $t(), this._panStart = new $t(), this._panEnd = new $t(), this._panDelta = new $t(), this._dollyStart = new $t(), this._dollyEnd = new $t(), this._dollyDelta = new $t(), this._dollyDirection = new U(), this._mouse = new $t(), this._performCursorZoom = false, this._pointers = [], this._pointerPositions = {}, this._controlActive = false, this._onPointerMove = ix.bind(this), this._onPointerDown = nx.bind(this), this._onPointerUp = sx.bind(this), this._onContextMenu = ux.bind(this), this._onMouseWheel = ox.bind(this), this._onKeyDown = lx.bind(this), this._onTouchStart = cx.bind(this), this._onTouchMove = hx.bind(this), this._onMouseDown = rx.bind(this), this._onMouseMove = ax.bind(this), this._interceptControlDown = dx.bind(this), this._interceptControlUp = fx.bind(this), this.domElement !== null && this.connect(this.domElement), this.update();
    }
    set cursorStyle(t) {
      this._cursorStyle = t, t === "grab" ? this.domElement.style.cursor = "grab" : this.domElement.style.cursor = "auto";
    }
    get cursorStyle() {
      return this._cursorStyle;
    }
    connect(t) {
      super.connect(t), this.domElement.addEventListener("pointerdown", this._onPointerDown), this.domElement.addEventListener("pointercancel", this._onPointerUp), this.domElement.addEventListener("contextmenu", this._onContextMenu), this.domElement.addEventListener("wheel", this._onMouseWheel, { passive: false }), this.domElement.getRootNode().addEventListener("keydown", this._interceptControlDown, { passive: true, capture: true }), this.domElement.style.touchAction = "none";
    }
    disconnect() {
      this.state = ue.NONE, this.domElement.removeEventListener("pointerdown", this._onPointerDown), this.domElement.ownerDocument.removeEventListener("pointermove", this._onPointerMove), this.domElement.ownerDocument.removeEventListener("pointerup", this._onPointerUp), this.domElement.removeEventListener("pointercancel", this._onPointerUp), this.domElement.removeEventListener("wheel", this._onMouseWheel), this.domElement.removeEventListener("contextmenu", this._onContextMenu), this.stopListenToKeyEvents();
      let t = this.domElement.getRootNode();
      t.removeEventListener("keydown", this._interceptControlDown, { capture: true }), t.removeEventListener("keyup", this._interceptControlUp, { capture: true }), this._controlActive = false, this._pointers.length = 0, this._pointerPositions = {}, this.domElement.style.touchAction = "", this.domElement.style.cursor = "auto";
    }
    dispose() {
      this.disconnect();
    }
    getPolarAngle() {
      return this._spherical.phi;
    }
    getAzimuthalAngle() {
      return this._spherical.theta;
    }
    getDistance() {
      return this.object.position.distanceTo(this.target);
    }
    listenToKeyEvents(t) {
      t.addEventListener("keydown", this._onKeyDown), this._domElementKeyEvents = t;
    }
    stopListenToKeyEvents() {
      this._domElementKeyEvents !== null && (this._domElementKeyEvents.removeEventListener("keydown", this._onKeyDown), this._domElementKeyEvents = null);
    }
    saveState() {
      this.target0.copy(this.target), this.position0.copy(this.object.position), this.zoom0 = this.object.zoom;
    }
    reset() {
      this.target.copy(this.target0), this.object.position.copy(this.position0), this.object.zoom = this.zoom0, this.object.updateProjectionMatrix(), this.dispatchEvent(xd), this.update(), this.state = ue.NONE;
    }
    pan(t, e) {
      this._pan(t, e), this.update();
    }
    dollyIn(t) {
      this._dollyIn(t), this.update();
    }
    dollyOut(t) {
      this._dollyOut(t), this.update();
    }
    rotateLeft(t) {
      this._rotateLeft(t), this.update();
    }
    rotateUp(t) {
      this._rotateUp(t), this.update();
    }
    update(t = null) {
      let e = this.object.position;
      Be.copy(e).sub(this.target), Be.applyQuaternion(this._quat), this._spherical.setFromVector3(Be), this.autoRotate && this.state === ue.NONE && this._rotateLeft(this._getAutoRotationAngle(t)), this.enableDamping ? (this._spherical.theta += this._sphericalDelta.theta * this.dampingFactor, this._spherical.phi += this._sphericalDelta.phi * this.dampingFactor) : (this._spherical.theta += this._sphericalDelta.theta, this._spherical.phi += this._sphericalDelta.phi);
      let n = this.minAzimuthAngle, s = this.maxAzimuthAngle;
      isFinite(n) && isFinite(s) && (n < -Math.PI ? n += pn : n > Math.PI && (n -= pn), s < -Math.PI ? s += pn : s > Math.PI && (s -= pn), n <= s ? this._spherical.theta = Math.max(n, Math.min(s, this._spherical.theta)) : this._spherical.theta = this._spherical.theta > (n + s) / 2 ? Math.max(n, this._spherical.theta) : Math.min(s, this._spherical.theta)), this._spherical.phi = Math.max(this.minPolarAngle, Math.min(this.maxPolarAngle, this._spherical.phi)), this._spherical.makeSafe(), this.enableDamping === true ? this.target.addScaledVector(this._panOffset, this.dampingFactor) : this.target.add(this._panOffset), this.target.sub(this.cursor), this.target.clampLength(this.minTargetRadius, this.maxTargetRadius), this.target.add(this.cursor);
      let r = false;
      if (this.zoomToCursor && this._performCursorZoom || this.object.isOrthographicCamera) this._spherical.radius = this._clampDistance(this._spherical.radius);
      else {
        let a = this._spherical.radius;
        this._spherical.radius = this._clampDistance(this._spherical.radius * this._scale), r = a != this._spherical.radius;
      }
      if (Be.setFromSpherical(this._spherical), Be.applyQuaternion(this._quatInverse), e.copy(this.target).add(Be), this.object.lookAt(this.target), this.enableDamping === true ? (this._sphericalDelta.theta *= 1 - this.dampingFactor, this._sphericalDelta.phi *= 1 - this.dampingFactor, this._panOffset.multiplyScalar(1 - this.dampingFactor)) : (this._sphericalDelta.set(0, 0, 0), this._panOffset.set(0, 0, 0)), this.zoomToCursor && this._performCursorZoom) {
        let a = null;
        if (this.object.isPerspectiveCamera) {
          let o = Be.length();
          a = this._clampDistance(o * this._scale);
          let l = o - a;
          this.object.position.addScaledVector(this._dollyDirection, l), this.object.updateMatrixWorld(), r = !!l;
        } else if (this.object.isOrthographicCamera) {
          let o = new U(this._mouse.x, this._mouse.y, 0);
          o.unproject(this.object);
          let l = this.object.zoom;
          this.object.zoom = Math.max(this.minZoom, Math.min(this.maxZoom, this.object.zoom / this._scale)), this.object.updateProjectionMatrix(), r = l !== this.object.zoom;
          let c = new U(this._mouse.x, this._mouse.y, 0);
          c.unproject(this.object), this.object.position.sub(c).add(o), this.object.updateMatrixWorld(), a = Be.length();
        } else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."), this.zoomToCursor = false;
        a !== null && (this.screenSpacePanning ? this.target.set(0, 0, -1).transformDirection(this.object.matrix).multiplyScalar(a).add(this.object.position) : (cl.origin.copy(this.object.position), cl.direction.set(0, 0, -1).transformDirection(this.object.matrix), Math.abs(this.object.up.dot(cl.direction)) < ex ? this.object.lookAt(this.target) : (yd.setFromNormalAndCoplanarPoint(this.object.up, this.target), cl.intersectPlane(yd, this.target))));
      } else if (this.object.isOrthographicCamera) {
        let a = this.object.zoom;
        this.object.zoom = Math.max(this.minZoom, Math.min(this.maxZoom, this.object.zoom / this._scale)), a !== this.object.zoom && (this.object.updateProjectionMatrix(), r = true);
      }
      return this._scale = 1, this._performCursorZoom = false, r || this._lastPosition.distanceToSquared(this.object.position) > $c || 8 * (1 - this._lastQuaternion.dot(this.object.quaternion)) > $c || this._lastTargetPosition.distanceToSquared(this.target) > $c ? (this.dispatchEvent(xd), this._lastPosition.copy(this.object.position), this._lastQuaternion.copy(this.object.quaternion), this._lastTargetPosition.copy(this.target), true) : false;
    }
    _getAutoRotationAngle(t) {
      return t !== null ? pn / 60 * this.autoRotateSpeed * t : pn / 60 / 60 * this.autoRotateSpeed;
    }
    _getZoomScale(t) {
      let e = Math.abs(t * 0.01);
      return Math.pow(0.95, this.zoomSpeed * e);
    }
    _rotateLeft(t) {
      this._sphericalDelta.theta -= t;
    }
    _rotateUp(t) {
      this._sphericalDelta.phi -= t;
    }
    _panLeft(t, e) {
      Be.setFromMatrixColumn(e, 0), Be.multiplyScalar(-t), this._panOffset.add(Be);
    }
    _panUp(t, e) {
      this.screenSpacePanning === true ? Be.setFromMatrixColumn(e, 1) : (Be.setFromMatrixColumn(e, 0), Be.crossVectors(this.object.up, Be)), Be.multiplyScalar(t), this._panOffset.add(Be);
    }
    _pan(t, e) {
      let n = this.domElement;
      if (this.object.isPerspectiveCamera) {
        let s = this.object.position;
        Be.copy(s).sub(this.target);
        let r = Be.length();
        r *= Math.tan(this.object.fov / 2 * Math.PI / 180), this._panLeft(2 * t * r / n.clientHeight, this.object.matrix), this._panUp(2 * e * r / n.clientHeight, this.object.matrix);
      } else this.object.isOrthographicCamera ? (this._panLeft(t * (this.object.right - this.object.left) / this.object.zoom / n.clientWidth, this.object.matrix), this._panUp(e * (this.object.top - this.object.bottom) / this.object.zoom / n.clientHeight, this.object.matrix)) : (console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."), this.enablePan = false);
    }
    _dollyOut(t) {
      this.object.isPerspectiveCamera || this.object.isOrthographicCamera ? this._scale /= t : (console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."), this.enableZoom = false);
    }
    _dollyIn(t) {
      this.object.isPerspectiveCamera || this.object.isOrthographicCamera ? this._scale *= t : (console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."), this.enableZoom = false);
    }
    _updateZoomParameters(t, e) {
      if (!this.zoomToCursor) return;
      this._performCursorZoom = true;
      let n = this.domElement.getBoundingClientRect(), s = t - n.left, r = e - n.top, a = n.width, o = n.height;
      this._mouse.x = s / a * 2 - 1, this._mouse.y = -(r / o) * 2 + 1, this._dollyDirection.set(this._mouse.x, this._mouse.y, 1).unproject(this.object).sub(this.object.position).normalize();
    }
    _clampDistance(t) {
      return Math.max(this.minDistance, Math.min(this.maxDistance, t));
    }
    _handleMouseDownRotate(t) {
      this._rotateStart.set(t.clientX, t.clientY);
    }
    _handleMouseDownDolly(t) {
      this._updateZoomParameters(t.clientX, t.clientX), this._dollyStart.set(t.clientX, t.clientY);
    }
    _handleMouseDownPan(t) {
      this._panStart.set(t.clientX, t.clientY);
    }
    _handleMouseMoveRotate(t) {
      this._rotateEnd.set(t.clientX, t.clientY), this._rotateDelta.subVectors(this._rotateEnd, this._rotateStart).multiplyScalar(this.rotateSpeed);
      let e = this.domElement;
      this._rotateLeft(pn * this._rotateDelta.x / e.clientHeight), this._rotateUp(pn * this._rotateDelta.y / e.clientHeight), this._rotateStart.copy(this._rotateEnd), this.update();
    }
    _handleMouseMoveDolly(t) {
      this._dollyEnd.set(t.clientX, t.clientY), this._dollyDelta.subVectors(this._dollyEnd, this._dollyStart), this._dollyDelta.y > 0 ? this._dollyOut(this._getZoomScale(this._dollyDelta.y)) : this._dollyDelta.y < 0 && this._dollyIn(this._getZoomScale(this._dollyDelta.y)), this._dollyStart.copy(this._dollyEnd), this.update();
    }
    _handleMouseMovePan(t) {
      this._panEnd.set(t.clientX, t.clientY), this._panDelta.subVectors(this._panEnd, this._panStart).multiplyScalar(this.panSpeed), this._pan(this._panDelta.x, this._panDelta.y), this._panStart.copy(this._panEnd), this.update();
    }
    _handleMouseWheel(t) {
      this._updateZoomParameters(t.clientX, t.clientY), t.deltaY < 0 ? this._dollyIn(this._getZoomScale(t.deltaY)) : t.deltaY > 0 && this._dollyOut(this._getZoomScale(t.deltaY)), this.update();
    }
    _handleKeyDown(t) {
      let e = false;
      switch (t.code) {
        case this.keys.UP:
          t.ctrlKey || t.metaKey || t.shiftKey ? this.enableRotate && this._rotateUp(pn * this.keyRotateSpeed / this.domElement.clientHeight) : this.enablePan && this._pan(0, this.keyPanSpeed), e = true;
          break;
        case this.keys.BOTTOM:
          t.ctrlKey || t.metaKey || t.shiftKey ? this.enableRotate && this._rotateUp(-pn * this.keyRotateSpeed / this.domElement.clientHeight) : this.enablePan && this._pan(0, -this.keyPanSpeed), e = true;
          break;
        case this.keys.LEFT:
          t.ctrlKey || t.metaKey || t.shiftKey ? this.enableRotate && this._rotateLeft(pn * this.keyRotateSpeed / this.domElement.clientHeight) : this.enablePan && this._pan(this.keyPanSpeed, 0), e = true;
          break;
        case this.keys.RIGHT:
          t.ctrlKey || t.metaKey || t.shiftKey ? this.enableRotate && this._rotateLeft(-pn * this.keyRotateSpeed / this.domElement.clientHeight) : this.enablePan && this._pan(-this.keyPanSpeed, 0), e = true;
          break;
      }
      e && (t.preventDefault(), this.update());
    }
    _handleTouchStartRotate(t) {
      if (this._pointers.length === 1) this._rotateStart.set(t.pageX, t.pageY);
      else {
        let e = this._getSecondPointerPosition(t), n = 0.5 * (t.pageX + e.x), s = 0.5 * (t.pageY + e.y);
        this._rotateStart.set(n, s);
      }
    }
    _handleTouchStartPan(t) {
      if (this._pointers.length === 1) this._panStart.set(t.pageX, t.pageY);
      else {
        let e = this._getSecondPointerPosition(t), n = 0.5 * (t.pageX + e.x), s = 0.5 * (t.pageY + e.y);
        this._panStart.set(n, s);
      }
    }
    _handleTouchStartDolly(t) {
      let e = this._getSecondPointerPosition(t), n = t.pageX - e.x, s = t.pageY - e.y, r = Math.sqrt(n * n + s * s);
      this._dollyStart.set(0, r);
    }
    _handleTouchStartDollyPan(t) {
      this.enableZoom && this._handleTouchStartDolly(t), this.enablePan && this._handleTouchStartPan(t);
    }
    _handleTouchStartDollyRotate(t) {
      this.enableZoom && this._handleTouchStartDolly(t), this.enableRotate && this._handleTouchStartRotate(t);
    }
    _handleTouchMoveRotate(t) {
      if (this._pointers.length == 1) this._rotateEnd.set(t.pageX, t.pageY);
      else {
        let n = this._getSecondPointerPosition(t), s = 0.5 * (t.pageX + n.x), r = 0.5 * (t.pageY + n.y);
        this._rotateEnd.set(s, r);
      }
      this._rotateDelta.subVectors(this._rotateEnd, this._rotateStart).multiplyScalar(this.rotateSpeed);
      let e = this.domElement;
      this._rotateLeft(pn * this._rotateDelta.x / e.clientHeight), this._rotateUp(pn * this._rotateDelta.y / e.clientHeight), this._rotateStart.copy(this._rotateEnd);
    }
    _handleTouchMovePan(t) {
      if (this._pointers.length === 1) this._panEnd.set(t.pageX, t.pageY);
      else {
        let e = this._getSecondPointerPosition(t), n = 0.5 * (t.pageX + e.x), s = 0.5 * (t.pageY + e.y);
        this._panEnd.set(n, s);
      }
      this._panDelta.subVectors(this._panEnd, this._panStart).multiplyScalar(this.panSpeed), this._pan(this._panDelta.x, this._panDelta.y), this._panStart.copy(this._panEnd);
    }
    _handleTouchMoveDolly(t) {
      let e = this._getSecondPointerPosition(t), n = t.pageX - e.x, s = t.pageY - e.y, r = Math.sqrt(n * n + s * s);
      this._dollyEnd.set(0, r), this._dollyDelta.set(0, Math.pow(this._dollyEnd.y / this._dollyStart.y, this.zoomSpeed)), this._dollyOut(this._dollyDelta.y), this._dollyStart.copy(this._dollyEnd);
      let a = (t.pageX + e.x) * 0.5, o = (t.pageY + e.y) * 0.5;
      this._updateZoomParameters(a, o);
    }
    _handleTouchMoveDollyPan(t) {
      this.enableZoom && this._handleTouchMoveDolly(t), this.enablePan && this._handleTouchMovePan(t);
    }
    _handleTouchMoveDollyRotate(t) {
      this.enableZoom && this._handleTouchMoveDolly(t), this.enableRotate && this._handleTouchMoveRotate(t);
    }
    _addPointer(t) {
      this._pointers.push(t.pointerId);
    }
    _removePointer(t) {
      delete this._pointerPositions[t.pointerId];
      for (let e = 0; e < this._pointers.length; e++) if (this._pointers[e] == t.pointerId) {
        this._pointers.splice(e, 1);
        return;
      }
    }
    _isTrackingPointer(t) {
      for (let e = 0; e < this._pointers.length; e++) if (this._pointers[e] == t.pointerId) return true;
      return false;
    }
    _trackPointer(t) {
      let e = this._pointerPositions[t.pointerId];
      e === void 0 && (e = new $t(), this._pointerPositions[t.pointerId] = e), e.set(t.pageX, t.pageY);
    }
    _getSecondPointerPosition(t) {
      let e = t.pointerId === this._pointers[0] ? this._pointers[1] : this._pointers[0];
      return this._pointerPositions[e];
    }
    _customWheelEvent(t) {
      let e = t.deltaMode, n = { clientX: t.clientX, clientY: t.clientY, deltaY: t.deltaY };
      switch (e) {
        case 1:
          n.deltaY *= 16;
          break;
        case 2:
          n.deltaY *= 100;
          break;
      }
      return t.ctrlKey && !this._controlActive && (n.deltaY *= 10), n;
    }
  };
  function nx(i) {
    this.enabled !== false && (this._pointers.length === 0 && (this.domElement.setPointerCapture(i.pointerId), this.domElement.ownerDocument.addEventListener("pointermove", this._onPointerMove), this.domElement.ownerDocument.addEventListener("pointerup", this._onPointerUp)), !this._isTrackingPointer(i) && (this._addPointer(i), i.pointerType === "touch" ? this._onTouchStart(i) : this._onMouseDown(i), this._cursorStyle === "grab" && (this.domElement.style.cursor = "grabbing")));
  }
  function ix(i) {
    this.enabled !== false && (i.pointerType === "touch" ? this._onTouchMove(i) : this._onMouseMove(i));
  }
  function sx(i) {
    switch (this._removePointer(i), this._pointers.length) {
      case 0:
        this.domElement.releasePointerCapture(i.pointerId), this.domElement.ownerDocument.removeEventListener("pointermove", this._onPointerMove), this.domElement.ownerDocument.removeEventListener("pointerup", this._onPointerUp), this.dispatchEvent(vd), this.state = ue.NONE, this._cursorStyle === "grab" && (this.domElement.style.cursor = "grab");
        break;
      case 1:
        let t = this._pointers[0], e = this._pointerPositions[t];
        this._onTouchStart({ pointerId: t, pageX: e.x, pageY: e.y });
        break;
    }
  }
  function rx(i) {
    let t;
    switch (i.button) {
      case 0:
        t = this.mouseButtons.LEFT;
        break;
      case 1:
        t = this.mouseButtons.MIDDLE;
        break;
      case 2:
        t = this.mouseButtons.RIGHT;
        break;
      default:
        t = -1;
    }
    switch (t) {
      case Ei.DOLLY:
        if (this.enableZoom === false) return;
        this._handleMouseDownDolly(i), this.state = ue.DOLLY;
        break;
      case Ei.ROTATE:
        if (i.ctrlKey || i.metaKey || i.shiftKey) {
          if (this.enablePan === false) return;
          this._handleMouseDownPan(i), this.state = ue.PAN;
        } else {
          if (this.enableRotate === false) return;
          this._handleMouseDownRotate(i), this.state = ue.ROTATE;
        }
        break;
      case Ei.PAN:
        if (i.ctrlKey || i.metaKey || i.shiftKey) {
          if (this.enableRotate === false) return;
          this._handleMouseDownRotate(i), this.state = ue.ROTATE;
        } else {
          if (this.enablePan === false) return;
          this._handleMouseDownPan(i), this.state = ue.PAN;
        }
        break;
      default:
        this.state = ue.NONE;
    }
    this.state !== ue.NONE && this.dispatchEvent(Zc);
  }
  function ax(i) {
    switch (this.state) {
      case ue.ROTATE:
        if (this.enableRotate === false) return;
        this._handleMouseMoveRotate(i);
        break;
      case ue.DOLLY:
        if (this.enableZoom === false) return;
        this._handleMouseMoveDolly(i);
        break;
      case ue.PAN:
        if (this.enablePan === false) return;
        this._handleMouseMovePan(i);
        break;
    }
  }
  function ox(i) {
    this.enabled === false || this.enableZoom === false || this.state !== ue.NONE || (i.preventDefault(), this.dispatchEvent(Zc), this._handleMouseWheel(this._customWheelEvent(i)), this.dispatchEvent(vd));
  }
  function lx(i) {
    this.enabled !== false && this._handleKeyDown(i);
  }
  function cx(i) {
    switch (this._trackPointer(i), this._pointers.length) {
      case 1:
        switch (this.touches.ONE) {
          case Ai.ROTATE:
            if (this.enableRotate === false) return;
            this._handleTouchStartRotate(i), this.state = ue.TOUCH_ROTATE;
            break;
          case Ai.PAN:
            if (this.enablePan === false) return;
            this._handleTouchStartPan(i), this.state = ue.TOUCH_PAN;
            break;
          default:
            this.state = ue.NONE;
        }
        break;
      case 2:
        switch (this.touches.TWO) {
          case Ai.DOLLY_PAN:
            if (this.enableZoom === false && this.enablePan === false) return;
            this._handleTouchStartDollyPan(i), this.state = ue.TOUCH_DOLLY_PAN;
            break;
          case Ai.DOLLY_ROTATE:
            if (this.enableZoom === false && this.enableRotate === false) return;
            this._handleTouchStartDollyRotate(i), this.state = ue.TOUCH_DOLLY_ROTATE;
            break;
          default:
            this.state = ue.NONE;
        }
        break;
      default:
        this.state = ue.NONE;
    }
    this.state !== ue.NONE && this.dispatchEvent(Zc);
  }
  function hx(i) {
    switch (this._trackPointer(i), this.state) {
      case ue.TOUCH_ROTATE:
        if (this.enableRotate === false) return;
        this._handleTouchMoveRotate(i), this.update();
        break;
      case ue.TOUCH_PAN:
        if (this.enablePan === false) return;
        this._handleTouchMovePan(i), this.update();
        break;
      case ue.TOUCH_DOLLY_PAN:
        if (this.enableZoom === false && this.enablePan === false) return;
        this._handleTouchMoveDollyPan(i), this.update();
        break;
      case ue.TOUCH_DOLLY_ROTATE:
        if (this.enableZoom === false && this.enableRotate === false) return;
        this._handleTouchMoveDollyRotate(i), this.update();
        break;
      default:
        this.state = ue.NONE;
    }
  }
  function ux(i) {
    this.enabled !== false && i.preventDefault();
  }
  function dx(i) {
    i.key === "Control" && (this._controlActive = true, this.domElement.getRootNode().addEventListener("keyup", this._interceptControlUp, { passive: true, capture: true }));
  }
  function fx(i) {
    i.key === "Control" && (this._controlActive = false, this.domElement.getRootNode().removeEventListener("keyup", this._interceptControlUp, { passive: true, capture: true }));
  }
  var es = 1 / 25.4, Di = Math.hypot, ri = 2 * Math.PI, Xr = (i, t) => (i % t + t) % t, px = (i) => Xr(i + Math.PI, ri) - Math.PI;
  function Ws(i, t) {
    let e = i.length, n = [], s = [], r = {}, a = 0;
    for (let o = 0; o < (t ? e : e - 1); o++) {
      let [l, c, u, p] = i[o], [h, m, _, y] = i[(o + 1) % e], g = Di(h - l, m - c), d = Math.atan2(m - c, h - l) - Math.asin((y * _ - p * u) / g), x = -Math.sin(d), L = Math.cos(d);
      n.push([l - p * u * x, c - p * u * L, h - y * _ * x, m - y * _ * L, d]);
    }
    for (let o = 0; o < e; o++) {
      let [l, c, u, p] = i[o], h = t || o ? n[(o - 1 + n.length) % n.length] : null, m = n[o];
      if (h && m && u > 0) {
        let _ = h[4] - p * Math.PI / 2, y = u * Xr(p * (m[4] - h[4]), ri);
        s.push({ arc: 1, x: l, y: c, r: u, s: p, a0: _, l: y, at: a }), r[o] = { pos: a, a0: _, s: p, r: u, l: y }, a += y;
      }
      if (m) {
        let _ = Di(m[2] - m[0], m[3] - m[1]);
        s.push({ x: m[0], y: m[1], th: m[4], l: _, at: a }), a += _;
      }
    }
    return { S: s, arcs: r, L: a, closed: t };
  }
  function ln(i, t, e) {
    let n = i.S;
    i.closed && (t = Xr(t, i.L));
    let s = 0, r = n.length - 1;
    for (; s < r; ) {
      let l = s + r + 1 >> 1;
      n[l].at <= t ? s = l : r = l - 1;
    }
    let a = n[s], o = t - a.at;
    if (!a.arc) e[0] = a.x + o * Math.cos(a.th), e[1] = a.y + o * Math.sin(a.th), e[2] = a.th;
    else {
      let l = a.a0 + a.s * o / a.r;
      e[0] = a.x + a.r * Math.cos(l), e[1] = a.y + a.r * Math.sin(l), e[2] = l + a.s * Math.PI / 2;
    }
    return e;
  }
  var Md = (i, t, e, n, s, r) => {
    let a = 1e9, o = 0, l = [];
    for (let c = n; c <= s; c += r) {
      ln(i, c, l);
      let u = Di(l[0] - t, l[1] - e);
      u < a && (a = u, o = c);
    }
    for (let c = r / 2; c > 1e-6; c /= 2) for (let u of [o - c, o + c]) {
      ln(i, u, l);
      let p = Di(l[0] - t, l[1] - e);
      p < a && (a = p, o = u);
    }
    return [o, a];
  };
  function Sd(i, t, e) {
    let n = i.mech, s = { info: {} };
    if (!n) return null;
    let r = (dt) => {
      let _t = i.items[dt], bt = i.shapes[_t[0]], gt = (lt, ot) => new Float32Array(t, lt, ot).slice();
      _t[0] = i.shapes.length;
      let Et = { ...bt, bb: [...bt.bb], dyn: { P: gt(bt.p, bt.v * 3), N: new Int16Array(t, bt.n, bt.v * 4).slice(), E: gt(bt.ep, bt.e * 3) } };
      return i.shapes.push(Et), Et;
    }, a = (dt) => dt.stage + dt.carriage, o = (dt) => Ws(n.route.map(([_t, bt, gt, Et, lt]) => [_t, bt + (lt === "c" ? a(dt) : lt === "s" ? dt.stage : 0), gt, Et])), l = { stage: 0, carriage: 0, arm: 0, intake: 0, climber: 60 }, c = o(l), u = 5 * es, p = -0.5615 * es, h = 1.17 * es, m = 1.49 * es, _ = 2.02 * es, y = 9 * es, g = -2;
    s.belts = n.belts.map(([dt, _t, bt]) => {
      let gt = [[0, 0, p]], Et = 0;
      for (let C = bt; C < c.L - 0.07; C += u) if (!(C - m < 0.01)) {
        Et++, gt.push([C, -m, p], [C, -m, p - (_ - m)]);
        for (let I = 1; I < 6; I++) {
          let O = Math.PI * (1 - I / 6);
          gt.push([C, m * Math.cos(O), p - (_ - m) - m * Math.sin(O)]);
        }
        gt.push([C, m, p - (_ - m)], [C, m, p]), C + u / 2 < c.L && gt.push([C + u / 2, 0, p]);
      }
      gt.push([c.L, 0, p]);
      let lt = gt.length, ot = lt - 1, ft = i.items[dt], Mt = new Float32Array(ot * 48), S = new Int16Array(ot * 64), Y = new Uint32Array(ot * 24), J = new Float32Array(lt * 12), b = [];
      for (let C = 0; C < ot; C++) for (let I = 0; I < 4; I++) {
        let O = (C * 4 + I) * 4;
        Y.set([O, O + 1, O + 2, O, O + 2, O + 3], (C * 4 + I) * 6);
      }
      for (let C = 0; C < lt; C++) {
        if (C < ot) for (let O = 0; O < 4; O++) b.push(C * 4 + O, C * 4 + 4 + O);
        let I = C % 10;
        (I === 1 || I === 9) && b.push(C * 4, C * 4 + 1);
      }
      ft[0] = i.shapes.length;
      let f = { v: ot * 16, t: ot * 8, e: lt * 4, l: b.length / 2, faces: [["Belt", 0, c.L, n.belt_teeth]], vol: c.L * 0.709 * 0.07, solids: 1, skipped: 0, bb: [0, 0, 0, 1, 1, 1], dyn: { P: Mt, N: S, E: J, I: Y, EI: new Uint32Array(b), F: new Uint16Array(ot * 16) } };
      return i.shapes.push(f), e[dt].identity(), { item: dt, hand: _t, st: gt, s: f, teeth: Et };
    });
    let d = new Float64Array(4 * Math.max(...s.belts.map((dt) => dt.st.length))), x = [];
    function L(dt) {
      let _t = o(dt), bt = _t.L / c.L;
      s.info.belt = _t.L;
      for (let gt of s.belts) {
        let { st: Et, s: lt, hand: ot } = gt, { P: ft, N: Mt, E: S } = lt.dyn, Y = Et.length, J = 1e9, b = -1e9, f = 1e9, C = -1e9;
        for (let nt = 0; nt < Y; nt++) {
          let [k, z, et] = Et[nt];
          ln(_t, k * bt, x);
          let ht = Math.cos(x[2]), q = Math.sin(x[2]), $ = x[0] + z * ht, mt = x[1] + z * q, vt = x[0] - h * q, At = x[1] + h * ht;
          z && (ln(_t, (k + z) * bt, x), vt = x[0] - h * Math.sin(x[2]), At = x[1] + h * Math.cos(x[2]));
          let R = nt * 4;
          d[R] = ($ - et * q) * ot, d[R + 1] = mt + et * ht, d[R + 2] = vt * ot, d[R + 3] = At, S.set([g - y, d[R], d[R + 1], g + y, d[R], d[R + 1], g - y, vt * ot, At, g + y, vt * ot, At], nt * 12), J = Math.min(J, d[R], d[R + 2]), b = Math.max(b, d[R], d[R + 2]), f = Math.min(f, d[R + 1], At), C = Math.max(C, d[R + 1], At);
        }
        let I = g - y, O = g + y, st = (nt, k, z, et, ht, q, $) => {
          ft[nt * 3] = k, ft[nt * 3 + 1] = z, ft[nt * 3 + 2] = et, Mt[nt * 4] = ht, Mt[nt * 4 + 1] = q, Mt[nt * 4 + 2] = $;
        };
        for (let nt = 0; nt < Y - 1; nt++) {
          let k = nt * 4, z = d[k], et = d[k + 1], ht = d[k + 2], q = d[k + 3], $ = d[k + 4], mt = d[k + 5], vt = d[k + 6], At = d[k + 7], R = nt * 16, yt = Di($ - z, mt - et) || 1, it = 32e3 * ot, St = (mt - et) / yt * it, wt = -($ - z) / yt * it;
          yt = Di(vt - ht, At - q) || 1;
          let pt = -(At - q) / yt * it, Ot = (vt - ht) / yt * it;
          st(R, I, z, et, 0, St, wt), st(R + 1, I, $, mt, 0, St, wt), st(R + 2, O, $, mt, 0, St, wt), st(R + 3, O, z, et, 0, St, wt), st(R + 4, I, ht, q, 0, pt, Ot), st(R + 5, O, ht, q, 0, pt, Ot), st(R + 6, O, vt, At, 0, pt, Ot), st(R + 7, I, vt, At, 0, pt, Ot), st(R + 8, I, z, et, -32e3, 0, 0), st(R + 9, I, ht, q, -32e3, 0, 0), st(R + 10, I, vt, At, -32e3, 0, 0), st(R + 11, I, $, mt, -32e3, 0, 0), st(R + 12, O, z, et, 32e3, 0, 0), st(R + 13, O, $, mt, 32e3, 0, 0), st(R + 14, O, vt, At, 32e3, 0, 0), st(R + 15, O, ht, q, 32e3, 0, 0);
        }
        lt.bb.splice(0, 6, I, J, f, O, b, C), gt.dirty?.();
      }
      return _t;
    }
    function w(dt, _t, bt, gt) {
      let Et = r(dt), lt = e[dt], ot = lt.clone().invert(), ft = { P: Et.dyn.P.slice(), N: Et.dyn.N.slice(), E: Et.dyn.E.slice() }, Mt = new Uint16Array(t, Et.f, Et.v), S = new Uint16Array(t, Et.es, Et.e), Y = new Uint16Array(Et.v), J = Et.solids, b = Array.from({ length: J }, () => new je()), f = new U();
      for (let nt = 0; nt < Et.v; nt++) Y[nt] = Et.fs[Mt[nt]], b[Y[nt]].expandByPoint(f.fromArray(ft.P, nt * 3));
      let C = 0, I = b.map((nt, k) => {
        let z = nt.getCenter(f).applyMatrix4(lt);
        if (gt) return k;
        let [et, ht] = Md(_t, z.x, z.z, 0, _t.L, 0.1);
        return C = Math.max(C, ht), et;
      }), O = (nt, k, z) => {
        if (gt) {
          ln(nt, Math.min(k * bt, nt.L), z);
          let et = z[0], ht = z[1];
          ln(nt, Math.min((k + 1) * bt, nt.L - 1e-6), z);
          let q = Math.atan2(z[1] - ht, z[0] - et);
          z[0] = et, z[1] = ht, z[2] = q;
        } else {
          ln(nt, k - bt, z);
          let et = z[0], ht = z[1];
          ln(nt, k + bt, z);
          let q = Math.atan2(z[1] - ht, z[0] - et);
          z[0] = (z[0] + et) / 2, z[1] = (z[1] + ht) / 2, z[2] = q;
        }
        return z;
      }, st = I.map((nt) => O(_t, nt, []).slice());
      return { item: dt, s: Et, far: C, at: I, dirty: null, move(nt, k) {
        let z = I.map((ht, q) => {
          O(nt, ht + k, x);
          let [$, mt, vt] = st[q], At = x[2] - vt, R = Math.cos(At), yt = Math.sin(At);
          return new Ht().set(R, 0, -yt, x[0] - R * $ + yt * mt, 0, 1, 0, 0, yt, 0, R, x[1] - yt * $ - R * mt, 0, 0, 0, 1).multiply(lt).premultiply(ot).elements;
        }), et = Et.dyn;
        for (let ht = 0; ht < Et.v; ht++) {
          let q = z[Y[ht]], $ = ht * 3, mt = ht * 4, vt = ft.P[$], At = ft.P[$ + 1], R = ft.P[$ + 2], yt = ft.N[mt], it = ft.N[mt + 1], St = ft.N[mt + 2];
          et.P[$] = q[0] * vt + q[4] * At + q[8] * R + q[12], et.P[$ + 1] = q[1] * vt + q[5] * At + q[9] * R + q[13], et.P[$ + 2] = q[2] * vt + q[6] * At + q[10] * R + q[14], et.N[mt] = q[0] * yt + q[4] * it + q[8] * St, et.N[mt + 1] = q[1] * yt + q[5] * it + q[9] * St, et.N[mt + 2] = q[2] * yt + q[6] * it + q[10] * St;
        }
        for (let ht = 0; ht < Et.e; ht++) {
          let q = z[S[ht]], $ = ht * 3, mt = ft.E[$], vt = ft.E[$ + 1], At = ft.E[$ + 2];
          et.E[$] = q[0] * mt + q[4] * vt + q[8] * At + q[12], et.E[$ + 1] = q[1] * mt + q[5] * vt + q[9] * At + q[13], et.E[$ + 2] = q[2] * mt + q[6] * vt + q[10] * At + q[14];
        }
        this.dirty?.();
      } };
    }
    s.chains = n.chains.map((dt) => {
      let _t = Ws(dt.c.map((bt) => [...bt, 1]), true);
      return { ...w(dt.item, _t, 0.125), P: _t, q: dt.q, k: dt.k, r: dt.c[0][2], mate: dt.mate };
    });
    let E = s.chains.filter((dt) => dt.mate != null).map((dt) => {
      let _t = new je(), bt = i.shapes[i.items[dt.mate][0]];
      _t.min.fromArray(bt.bb), _t.max.fromArray(bt.bb, 3);
      let gt = _t.getCenter(new U()).applyMatrix4(e[dt.mate]);
      return { c: dt, s0: Md(dt.P, gt.x, gt.z, 0, dt.P.L, 0.1)[0] };
    });
    s.mates = E;
    let T = n.carrier, D = (T.xa - T.xb) / 2, v = 20 * es, A = (dt) => {
      let _t = (T.ztop + T.zb + dt + Math.PI * D - T.n * v) / 2;
      return Ws([[T.xa, T.ztop, 0, 1], [T.xa - D, _t, D, -1], [T.xb, T.zb + dt, 0, 1]]);
    };
    s.carrier = w(T.item, A(0), v, true);
    let F = n.rope, N = 10, G = 132, V = 0.06, P = 0.375 + V, H = 2, Q = 180, [j, ct] = i.piv.climber, Z = i.items[i.items.findIndex((dt) => i.parts[dt[1]].n === "P613-R2")][4], rt = Z[3] + 0.75, ut = [1.5417, -1], Bt = 34, Tt = [[1.44, -0.358], [1.146 + V, 1.127], ...Array.from({ length: 8 }, (dt, _t) => {
      let bt = (91.8 + 2.8 * _t) * Math.PI / 180, gt = 1.98513 + V;
      return [0.7245 + gt * Math.cos(bt), -0.23445 + gt * Math.sin(bt)];
    })], jt = (() => {
      let dt = G + 14 + Bt + 28, _t = i.items[F.item], bt = [];
      for (let Et = 0; Et < dt - 1; Et++) for (let lt = 0; lt < N; lt++) {
        let ot = Et * N + lt, ft = Et * N + (lt + 1) % N;
        bt.push(ot, ft, ft + N, ot, ft + N, ot + N);
      }
      _t[0] = i.shapes.length;
      let gt = { v: dt * N, t: bt.length / 3, e: 0, l: 0, faces: [["Rope", 0]], vol: 0, solids: 1, skipped: 0, bb: [0, 0, 0, 1, 1, 1], nS: dt, dyn: { P: new Float32Array(dt * N * 3), N: new Int16Array(dt * N * 4), E: new Float32Array(0), I: new Uint32Array(bt), EI: new Uint32Array(0), F: new Uint16Array(dt * N) } };
      return i.shapes.push(gt), e[F.item].identity(), gt;
    })();
    s.rope = { item: F.item, s: jt };
    function qt(dt) {
      let _t = (dt - 60) * Math.PI / 180, bt = Math.cos(_t), gt = Math.sin(_t), Et = ([b, f]) => {
        let C = Z[4] * b + Z[6] * f + Z[7] - j, I = Z[8] * b + Z[10] * f + Z[11] - ct;
        return [j + C * bt - I * gt, ct + C * gt + I * bt];
      }, lt = Tt.map(Et), ot = 0.379, ft = 1;
      for (; ft < lt.length - 1; ft++) {
        let [b, f] = lt[ft], C = Di(F.idler[0] - b, F.idler[1] - f), I = Math.atan2(F.idler[1] - f, F.idler[0] - b) + Math.asin(ot / C), O = Xr(dt * Math.PI / 180 - I, ri), st = Math.atan2(Tt[ft + 1][1] - Tt[ft][1], Tt[ft + 1][0] - Tt[ft][0]);
        if (O < Xr(st, ri)) break;
      }
      let Mt = Ws([[...F.spool, P, 1], [...F.idler, ot, 1], ...lt.slice(1, ft + 1).reverse().map((b) => [...b, 0, 1]), [...lt[0], 0, 1]]), S = Mt.S[2], Y = [Math.cos(S.th), Math.sin(S.th)], J = lt[ft];
      return { R: Mt, k: ft, G: lt, W: Et, lever: Math.abs((J[0] - j) * Y[1] - (J[1] - ct) * Y[0]) };
    }
    let Kt = qt(Q).R.L, tt = qt(60).R.L;
    s.climb = (dt) => {
      let _t = qt(dt);
      return { lever: _t.lever, out: _t.R.L - qt(43.5).R.L, wraps: H + (Kt - _t.R.L) / (ri * P), left: _t.k };
    };
    function at(dt) {
      let { R: _t, G: bt, W: gt } = qt(dt.climber), Et = jt.dyn, lt = jt.nS, ot = [], ft = H + (Kt - _t.L) / (ri * P), Mt = 0.46, S = Mt + 0.125 * ft, Y = _t.S[0].th - Math.PI / 2;
      for (let $ = 0; $ < G; $++) {
        let mt = $ / (G - 1), vt = Y - (1 - mt) * ri * ft;
        ot.push([Mt + (S - Mt) * mt, F.spool[0] + P * Math.cos(vt), F.spool[1] + P * Math.sin(vt)]);
      }
      let J = _t.S[0].l, b = J + _t.S[1].l;
      for (let $ = 0; $ < 14; $++) ln(_t, J + (b - J) * $ / 13, x), ot.push([0.65, x[0], x[1]]);
      let f = _t.S.slice(3), C = f.length, I = Bt - C - 1, O = _t.S[2];
      for (let $ = 1; $ <= I; $++) {
        let mt = $ / (I + 1);
        ot.push([0.65 + (rt - 0.65) * mt, O.x + Math.cos(O.th) * O.l * mt, O.y + Math.sin(O.th) * O.l * mt]);
      }
      for (let $ of f) ot.push([rt, $.x, $.y]);
      ot.push([rt, ...bt[0]]);
      let st = Math.atan2(Tt[0][1] - ut[1], Tt[0][0] - ut[0]), nt = Math.acos(P / Di(Tt[0][0] - ut[0], Tt[0][1] - ut[1]));
      for (let $ = 0; $ < 27; $++) {
        let mt = $ / 26, vt = st + nt + (ri - 2 * nt) * mt;
        ot.push([rt + 0.13 * mt, ...gt([ut[0] + P * Math.cos(vt), ut[1] + P * Math.sin(vt)])]);
      }
      ot.push([rt + 0.13, ...bt[0]]);
      let k = new je(), z = new U(), et = new U(), ht = new U(1, 0, 0), q = new U();
      for (let $ = 0; $ < lt; $++) {
        let mt = ot[Math.max(0, $ - 1)], vt = ot[Math.min(lt - 1, $ + 1)];
        et.set(vt[0] - mt[0], vt[1] - mt[1], vt[2] - mt[2]).normalize(), ht.set(1, 0, 0).addScaledVector(et, -et.x).normalize(), q.crossVectors(et, ht);
        for (let At = 0; At < N; At++) {
          let R = At / N * ri, yt = Math.cos(R), it = Math.sin(R), St = $ * N + At, wt = ht.x * yt + q.x * it, pt = ht.y * yt + q.y * it, Ot = ht.z * yt + q.z * it;
          z.set(ot[$][0] + V * wt, ot[$][1] + V * pt, ot[$][2] + V * Ot), k.expandByPoint(z), z.toArray(Et.P, St * 3), Et.N.set([wt * 32e3, pt * 32e3, Ot * 32e3], St * 4);
        }
      }
      return s.ropeC = ot, jt.bb.splice(0, 6, ...k.min.toArray(), ...k.max.toArray()), s.rope.dirty?.(), _t.L;
    }
    let Rt = {}, Wt = (dt, _t, bt) => {
      if (Rt[dt] !== _t) return Rt[dt] = _t, bt();
    }, Pt = c, Jt = tt, fe = n.spins.flatMap((dt) => dt.items.map((_t) => [_t, dt]));
    return s.update = (dt) => {
      Wt("belt", dt.stage + "," + dt.carriage, () => {
        Pt = L(dt);
      }), Wt("carrier", a(dt), () => s.carrier.move(A(a(dt)), 0)), Wt("rope", dt.climber, () => {
        Jt = at(dt);
      });
      for (let [bt, gt] of s.chains.entries()) Wt("c" + bt, dt[gt.q], () => gt.move(gt.P, gt.k * dt[gt.q] * Math.PI / 180 * gt.r));
      let _t = /* @__PURE__ */ new Map();
      for (let [bt, gt] of fe) {
        let Et;
        if (gt.q[0] === "b") {
          let lt = +gt.q[1], ot = Pt.arcs[lt], ft = c.arcs[lt];
          Et = px(ot.a0 - ft.a0) - ot.s * (ot.pos - ft.pos) / ot.r;
        } else Et = gt.q === "rope" ? (Jt - tt) / P : dt[gt.q] * Math.PI / 180;
        _t.set(bt, [gt.ax, gt.c, Et * gt.k * (gt.ax === "y" ? -1 : 1)]);
      }
      for (let { c: bt, s0: gt } of E) {
        let Et = bt.k * dt[bt.q] * Math.PI / 180 * bt.r, [lt, ot, ft] = ln(bt.P, gt, []), [Mt, S, Y] = ln(bt.P, gt + Et, []);
        _t.set(bt.mate, ["y", [lt, ot], -(Y - ft), [Mt - lt, S - ot]]);
      }
      return _t;
    }, s.list = [...s.belts, ...s.chains, s.carrier, s.rope], s.route = o, s.R0 = c, s;
  }
  var mx = 5 / 25.4, qr = 8, Yr = 2 * Math.PI, Xs = ["in", "sl", "sr", "gr"];
  function wd(i, t, e) {
    let n = i.mech.drive;
    if (!n) return null;
    let s = (h) => new U(...h), r = n.spins.map((h) => ({ ...h, a: s(h.n), at: new Ht().makeTranslation(...h.c), back: new Ht().makeTranslation(...h.c.map((m) => -m)), m: new Ht() })), a = n.belts.map((h) => {
      let m = i.items[h.item], _ = i.shapes[m[0]], y = (d, x) => new Float32Array(t, d, x).slice();
      m[0] = i.shapes.length;
      let g = { ..._, bb: [..._.bb], dyn: { P: y(_.p, _.v * 3), N: new Int16Array(t, _.n, _.v * 4).slice(), E: y(_.ep, _.e * 3) } };
      return i.shapes.push(g), { ...h, s: g, dirty: null, now: 0, sets: [], P: Ws([[0, 0, h.r[0], 1], [h.D, 0, h.r[1], 1]], true) };
    });
    function o(h) {
      let m = e[h.item], _ = s(h.u), y = s(h.n), g = y.clone().cross(_), d = s(h.o), x = new Ht().makeBasis(_, g, y).setPosition(d), L = x.clone().invert().multiply(m), w = h.P.S, E = h.P.L, T = (F, N) => {
        let G = 1e9, V = [0, 0];
        for (let P of w) {
          let H, Q;
          if (P.arc) {
            let j = Math.hypot(F - P.x, N - P.y);
            Q = ((Math.atan2(N - P.y, F - P.x) - P.a0) % Yr + Yr) % Yr * P.r, Q > P.l && (Q = Q - P.l < Yr * P.r - Q ? P.l : 0);
            let ct = P.a0 + Q / P.r;
            H = Math.abs(Math.hypot(F - P.x - P.r * Math.cos(ct), N - P.y - P.r * Math.sin(ct))), H < G && (G = H, V = [P.at + Q, P.r - j]);
          } else {
            let j = Math.cos(P.th), ct = Math.sin(P.th);
            Q = Math.min(P.l, Math.max(0, (F - P.x) * j + (N - P.y) * ct)), H = Math.hypot(F - P.x - Q * j, N - P.y - Q * ct), H < G && (G = H, V = [P.at + Q, -(F - P.x) * ct + (N - P.y) * j]);
          }
        }
        return V;
      }, D = new U(), v = [], A = (F) => {
        let N = F.length / 3, G = new Float32Array(N * 4);
        for (let V = 0; V < N; V++) {
          D.fromArray(F, V * 3).applyMatrix4(L);
          let [P, H] = T(D.x, D.y);
          ln(h.P, P, v), G.set([P, H, D.z, v[2]], V * 4);
        }
        return G;
      };
      h.toW = L.clone().invert(), h.R = new Zt().setFromMatrix4(L), h.Ri = h.R.clone().invert(), h.pv = A(h.s.dyn.P), h.pe = A(h.s.dyn.E), h.sets[0] = { P: h.s.dyn.P.slice(), N: h.s.dyn.N.slice(), E: h.s.dyn.E.slice() }, h.L = E;
    }
    function l(h, m) {
      if (h.sets[m]) return h.sets[m];
      let _ = (m > qr / 2 ? m - qr : m) / qr * h.L / h.N, y = [], g = new U(), d = h.sets[0], x = (w, E) => {
        for (let T = 0; T < E.length / 3; T++) {
          let D = T * 4;
          ln(h.P, w[D] + _, y);
          let v = w[D + 1];
          g.set(y[0] - v * Math.sin(y[2]), y[1] + v * Math.cos(y[2]), w[D + 2]).applyMatrix4(h.toW).toArray(E, T * 3);
        }
        return E;
      }, L = new Int16Array(d.N.length);
      for (let w = 0; w < L.length / 4; w++) {
        ln(h.P, h.pv[w * 4] + _, y);
        let E = y[2] - h.pv[w * 4 + 3], T = Math.cos(E), D = Math.sin(E), v = w * 4;
        g.set(d.N[v], d.N[v + 1], d.N[v + 2]).applyMatrix3(h.R), g.set(g.x * T - g.y * D, g.x * D + g.y * T, g.z).applyMatrix3(h.Ri), L[v] = g.x, L[v + 1] = g.y, L[v + 2] = g.z;
      }
      return h.sets[m] = { P: x(h.pv, new Float32Array(d.P.length)), N: L, E: x(h.pe, new Float32Array(d.E.length)) };
    }
    let c = Object.fromEntries(Xs.map((h) => [h, 0])), u = (h, m, _) => c[h] + (m ? _.intake * Math.PI / 180 : 0);
    function p(h, m) {
      for (let _ of r) {
        let y = u(_.q, _.rel, h) * _.k;
        if (y) {
          _.m.makeRotationAxis(_.a, y % Yr).premultiply(_.at).multiply(_.back);
          for (let g of _.items) m.set(g, ["m", _.m]);
        }
      }
      for (let _ of a) {
        let y = u(_.q, _.rel, h) * _.k * _.r[0] / (_.P.L / _.N), g = Math.round((y - Math.floor(y)) * qr) % qr;
        if (g === _.now) continue;
        _.sets[0] || o(_), _.now = g;
        let d = l(_, g), x = _.s.dyn;
        x.P.set(d.P), x.N.set(d.N), x.E.set(d.E), _.dirty?.();
      }
    }
    return { roll: c, update: p, belts: a, spins: r, D: n, phase: l, unroll: o, PITCH: mx };
  }
  var gx = 0, _x = ([i, t, e]) => i + t * 256 + e * 65536, bd = { off: null, purple: [176, 38, 255], white: [255, 250, 238], green: [20, 235, 90], red: [255, 36, 30], blue: [40, 90, 255] }, ul = { green: [40, 230, 70], red: [255, 45, 35], orange: [255, 140, 20] }, xx = [255, 104, 20];
  function Td(i, t, e) {
    let n = [];
    i.items.forEach((g, d) => {
      let x = i.shapes[g[0]].glow;
      if (x) for (let L of x) n.push([d, new U(...L)]);
    });
    let s = n.length, r = new De(), a = new _e(new Float32Array(s * 3), 3), o = new _e(new Float32Array(s * 4), 4);
    r.setAttribute("position", a), r.setAttribute("glow", o);
    for (let g of [a, o]) g.setUsage(kr);
    let l = { px: { value: 900 }, ortho: { value: 0 } }, c = new wr(r, new Ue({ uniforms: l, transparent: true, depthWrite: false, vertexShader: "attribute vec4 glow; uniform float px,ortho; varying vec3 c; void main(){ c=glow.rgb; vec4 v=modelViewMatrix*vec4(position,1.); gl_PointSize=glow.a<=0.?0.:min(160.,glow.a*px/(ortho>.5?1.:-v.z)); if(ortho>.5) v.z+=.15; else v.xyz*=1.-.15/max(1.,-v.z); gl_Position=projectionMatrix*v; }", fragmentShader: "varying vec3 c; void main(){ float r=length(gl_PointCoord-.5)*2.; if(r>1.) discard; float a=1.-r; gl_FragColor=vec4(c,a*a*.55); }" }));
    c.frustumCulled = false, c.renderOrder = 4, e.add(c);
    let u = /* @__PURE__ */ new Map(), p = new Map(t.motors), h = new U(), m = {};
    function _(g, d, x, L, w) {
      u.clear();
      let E = (T, D = 0.5) => w || L / T % 1 < D;
      if (g) {
        if ((g === 1 || E(0.4)) && u.set(t.rsl, xx), g === 2 && bd[d]) for (let T of t.leds) u.set(T, bd[d]);
        for (let [T, D] of p) {
          if (g === 1) {
            E(0.8) && u.set(T, ul.orange);
            continue;
          }
          let v = x[D] || 0;
          Math.abs(v) < 0.01 ? u.set(T, ul.orange) : E(0.9 - 0.55 * Math.min(1, Math.abs(v))) && u.set(T, v > 0 ? ul.green : ul.red);
        }
      }
    }
    function y(g, d, x, L, w) {
      i.items.forEach((E, T) => {
        g[T * 16 + 15] = 1;
      });
      for (let [E, T] of u) g[E * 16 + 15] = 1 + (w ? _x(T) : gx);
      n.forEach(([E, T], D) => {
        let v = w && x[E] === 1 && u.get(E);
        h.copy(T).applyMatrix4(d[E]), h.toArray(a.array, D * 3);
        let A = L.x * h.x + L.y * h.y + L.z * h.z > L.w && L.x ** 2 + L.y ** 2 + L.z ** 2 > 0.5;
        v && !A ? o.array.set([v[0] / 255, v[1] / 255, v[2] / 255, E === t.rsl ? 3.4 : p.has(E) ? 0.6 : 1.7], D * 4) : o.array[D * 4 + 3] = 0;
      }), a.needsUpdate = o.needsUpdate = true;
    }
    return { set: _, apply: y, U: l, val: u, seen: m };
  }
  var be = { R: 2.25, r: 2, L: 11.875 }, $r = { R: 8.125 }, qs = -0.6875;
  function Ed(i, t, e, n) {
    let s = i.mech.drive, r = s.slide, [a, o] = s.wheel, [l, c] = i.pivot, u = l - a, p = 1.5, h = (lt) => new Ue({ glslVersion: ji, side: dn, uniforms: { ...n, col: { value: new U(...lt) } }, vertexShader: "uniform vec3 col; out vec3 vW; out vec3 vV; out vec3 vN; flat out vec4 vC; flat out float vId; flat out float vF; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vec4 v=viewMatrix*w; vV=v.xyz; vN=normalMatrix*normal; vC=vec4(col,1.); vId=-9.; vF=0.; gl_Position=projectionMatrix*v; }", fragmentShader: e.fragmentShader }), m = [[be.r, -be.L / 2], [be.R, -be.L / 2], [be.R, be.L / 2], [be.r, be.L / 2], [be.r, -be.L / 2]], _ = new De(), y = [], g = [], d = [];
    for (let lt = 0; lt < 4; lt++) {
      let [ot, ft] = m[lt], [Mt, S] = m[lt + 1], Y = Math.sign(S - ft), J = -Math.sign(Mt - ot);
      for (let b = 0; b <= 64; b++) {
        let f = b / 64 * 2 * Math.PI, C = Math.cos(f), I = Math.sin(f), O = y.length / 3;
        y.push(ft, ot * C, ot * I, S, Mt * C, Mt * I);
        for (let st = 0; st < 2; st++) g.push(J, Y * C, Y * I);
        b < 64 && d.push(O, O + 2, O + 1, O + 1, O + 2, O + 3);
      }
    }
    _.setAttribute("position", new He(y, 3)), _.setAttribute("normal", new He(g, 3)), _.setIndex(d);
    let x = new Ne(_, h([0.93, 0.93, 0.91])), L = [];
    for (let [lt, ot] of m.slice(0, 4)) for (let ft = 0; ft < 64; ft++) for (let Mt of [ft, ft + 1]) {
      let S = Mt / 64 * 2 * Math.PI;
      L.push(ot, lt * Math.cos(S), lt * Math.sin(S));
    }
    let w = new De();
    w.setAttribute("position", new He(L, 3)), x.add(new $i(w, new Rs({ color: 3817285, transparent: true, opacity: 0.55 })));
    let E = 56, T = 72, D = new De(), v = new Float32Array((E + 1) * (T + 1) * 3), A = [];
    for (let lt = 0; lt < E; lt++) for (let ot = 0; ot < T; ot++) {
      let ft = lt * (T + 1) + ot;
      A.push(ft, ft + 1, ft + T + 1, ft + 1, ft + T + 2, ft + T + 1);
    }
    D.setAttribute("position", new _e(v, 3)), D.setIndex(A);
    let F = new Ne(D, h([0.12, 0.7, 0.62])), N = $r.R, G = Math.sqrt((N + p) ** 2 - o ** 2), V = G + 0.4, P = V + 1.1, H = -1, Q = Math.atan2(o, V) + Math.acos((N + p) / Math.hypot(V, o)), j = N * Math.cos(Q), ct = N * Math.sin(Q), Z = V - p * Math.cos(Q), rt = o - p * Math.sin(Q), ut = 3.3;
    function Bt(lt, ot) {
      let ft = Math.sqrt(Math.max(0, N * N - (lt * N / (lt > 0 ? N + (P - N) * ot : N)) ** 2));
      if (!ot || lt <= j) return [ft, ft, 2];
      let Mt = Math.sqrt(Math.max(0, 1 - Math.max(0, (lt - V) / (P - V)) ** 2)), S = Math.min(1, (lt - j) / (Z - j)), Y = lt < Z ? ct + (rt - ct) * S : o - Math.sqrt(Math.max(0, p * p - (Math.min(lt, V) - V) ** 2)), J = ct + (ut - ct) * Math.min(1, (lt - j) / (V - j));
      return [ft + (Y * Mt - ft) * ot, ft + (J * Mt - ft) * ot, 2 + 3 * S * ot];
    }
    function Tt(lt) {
      if (lt = Math.round(lt * 40) / 40, lt === H) return;
      H = lt;
      let ot = N + (P - N) * lt;
      for (let Mt = 0; Mt <= E; Mt++) {
        let S = -Math.cos(Math.PI * Mt / E), Y = S < 0 ? S * N : S * ot, [J, b, f] = Bt(Y, lt);
        for (let C = 0; C <= T; C++) {
          let I = C / T * 2 * Math.PI, O = Math.cos(I), st = Math.sin(I), nt = f > 2.01 ? (Math.abs(O) ** f + Math.abs(st) ** f) ** (-1 / f) : 1;
          v.set([Y, J * O * nt, b * st * nt], (Mt * (T + 1) + C) * 3);
        }
      }
      D.attributes.position.needsUpdate = true, D.computeVertexNormals();
      let ft = D.attributes.normal;
      for (let Mt = 0; Mt <= E; Mt++) {
        let S = Mt * (T + 1), Y = S + T, J = new U().fromBufferAttribute(ft, S).add(new U().fromBufferAttribute(ft, Y)).normalize();
        ft.setXYZ(S, ...J), ft.setXYZ(Y, ...J);
      }
      ft.needsUpdate = true;
    }
    for (let lt of [x, F]) lt.matrixAutoUpdate = false, lt.visible = false, lt.frustumCulled = false, t.add(lt);
    Tt(0);
    let jt = (lt) => {
      let ot = Math.min(r.z.length - 1.001, Math.max(0, (lt - r.x0) / r.dx)), ft = Math.floor(ot);
      return r.z[ft] + (r.z[ft + 1] - r.z[ft]) * (ot - ft);
    };
    function qt(lt, ot) {
      let ft = Math.cos(ot), Mt = Math.sin(ot), S = be.L / 2 * ft, Y = S + be.R * Mt, J = [];
      for (let I = 0; I <= 60; I++) {
        let O = -Y + Y * I / 30, st = Math.min(1, Math.max(0, Math.abs(O) - S) / (be.R * Mt || 1));
        J.push([O, jt(lt + O) - be.R * (1 - Math.sqrt(1 - st * st))]);
      }
      let b = -1e9, f = 0;
      for (let I of J) if (I[0] < 0) {
        for (let O of J) if (O[0] > 0) {
          let st = O[0] - I[0], nt = I[1] + (O[1] - I[1]) * -I[0] / st;
          nt > b && (b = nt, f = (O[1] - I[1]) / st);
        }
      }
      let C = J[30][1];
      if (C >= b) {
        let I = -9, O = 9;
        for (let [st, nt] of J) st > 0 && (I = Math.max(I, (nt - C) / st)), st < 0 && (O = Math.min(O, (C - nt) / -st));
        b = C, f = I + (O - I) * 0.2;
      }
      return [b, f];
    }
    let Kt = (lt) => lt > 10 ? 8.7 : lt > 8.2 ? 5.4 + (lt - 8.2) * 1.83 : lt > 4.5 ? 2.3 + (lt - 4.5) * 0.84 : 2.3, tt = (lt) => {
      for (let ot = Math.PI / 2; ot > 0; ot -= 0.01) {
        let ft = Math.cos(ot), Mt = Math.sin(ot), S = 1;
        for (let Y of [-1, 1]) for (let J of [-1, 1]) Math.abs(Y * be.L / 2 * Mt + J * be.R * ft) > Kt(lt + Y * be.L / 2 * ft - J * be.R * Mt) + 0.02 && (S = 0);
        if (S) return ot;
      }
      return 0;
    }, at = 40, Rt = -9.55, Wt = [], Pt = (lt) => {
      let ot = [], ft = lt;
      for (let Mt = at; Mt >= Rt - 0.01; Mt -= 0.25) ft = Math.min(ft, tt(Mt)), ot.push([Mt, ft]);
      for (let Mt = 0; Mt < 14; Mt++) for (let S = ot.length - 2; S > 0; S--) ot[S][1] = Math.min(ot[S][1], (ot[S - 1][1] + 2 * ot[S][1] + ot[S + 1][1]) / 4);
      for (let Mt of ot) Mt.push(...qt(Mt[0], Mt[1]));
      for (let Mt = 0; Mt < 3; Mt++) for (let S = 1; S < ot.length - 1; S++) for (let Y of [2, 3]) {
        let J = (ot[S - 1][Y] + 2 * ot[S][Y] + ot[S + 1][Y]) / 4;
        ot[S][Y] = Y === 2 ? Math.max(J, ot[S][2]) : J;
      }
      return ot;
    }, Jt = {}, fe = (lt, ot) => {
      let ft = Jt[ot] ||= Pt(ot), Mt = Math.min(ft.length - 1.001, Math.max(0, (at - lt) / 0.25)), S = Math.floor(Mt), Y = Mt - S, J = [1, 2, 3].map((O) => ft[S][O] + (ft[S + 1][O] - ft[S][O]) * Y), [b, f, C] = J, I = Math.atan(C) * Math.cos(b);
      return new Ht().makeTranslation(lt, 0, f + be.R / Math.cos(Math.atan(C))).multiply(new Ht().makeRotationZ(b)).multiply(new Ht().makeRotationY(-I));
    }, dt = (lt) => new Ht().makeTranslation(l, 0, c + lt.lift).multiply(new Ht().makeRotationY(lt.arm * Math.PI / 180)).multiply(new Ht().makeTranslation(-u, 0, 0)), _t = new Ht().makeRotationY(-Math.PI / 2);
    return { section: Bt, coral: x, algae: F, squeeze: Tt, inside: fe, rest: qt, coralIn: (lt, ot = 0) => dt(lt).multiply(new Ht().makeTranslation(-ot, 0, 0)).multiply(_t), algaeIn: (lt, ot = V) => dt(lt).multiply(new Ht().makeTranslation(-ot, 0, 0)), mix: (lt, ot, ft) => {
      let Mt = [new U(), new U()], S = [new Pe(), new Pe()], Y = new U();
      lt.decompose(Mt[0], S[0], Y), ot.decompose(Mt[1], S[1], Y);
      let J = [[0, 0, 0, 1], [1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0]].map((b) => S[1].clone().multiply(new Pe(...b))).sort((b, f) => Math.abs(S[0].dot(f)) - Math.abs(S[0].dot(b)))[0];
      return S[1].copy(J), new Ht().compose(Mt[0].lerp(Mt[1], ft), S[0].slerp(S[1], ft), new U(1, 1, 1));
    }, arm: dt, FREE: G, HELD: V, reach: u, X0: at, X1: Rt, yawMax: tt, half: Kt, h: jt };
  }
  var Ys = (i, t, e) => Math.min(e, Math.max(t, i)), Jr = (i) => i * i * (3 - 2 * i), yx = ["lift", "arm", "intake", "climber"], tn = { in: 18, sl: 22, sr: 22, gr: 30 }, Jc = { lift: 82, arm: 600, intake: 400, climber: 200, in: 18, sl: 22, sr: 22, gr: 30 }, Zr = 386, $s = { lift: 0, arm: -82, intake: 112 }, Ni = 3, Kc = (i, t) => {
    let e = 0;
    for (; e < i.length - 1 && i[e + 1][0] <= t; ) e++;
    if (e === i.length - 1 || t <= i[0][0]) return i[e][1];
    let [n, s] = i[e], [r, a] = i[e + 1];
    return s + (a - s) * Jr((t - n) / (r - n));
  }, Ad = (i, t) => {
    let e = i[0][1];
    for (let [n, s] of i) n <= t && (e = s);
    return e;
  }, vx = (i, t) => {
    let e = 0;
    for (let n = 0; n < i.length; n++) {
      let s = i[n][0], r = n + 1 < i.length ? i[n + 1][0] : 1e9;
      t > s && (e += (Math.min(t, r) - s) * i[n][1]);
    }
    return e;
  }, dl = "pit check video", ze = "floor demo video";
  function Cd(i) {
    let { M: t, el: e, $: n, pose: s, applyPose: r, curM: a, scene: o, solidMat: l, U: c, mech: u, state: p } = i, h = t.mech.drive, m = u.drive, _ = Td(t, h, o), y = Ed(t, o, l, c), g = matchMedia("(prefers-reduced-motion: reduce)"), d = -Math.asin((t.pivot[1] - qs - $r.R) / (y.reach + y.HELD)) * 180 / Math.PI, x = { power: 0, led: "off", run: null, t: 0, play: false, speed: 0.25, clock: 0, hand: { in: 0, sl: 0, sr: 0, gr: 0 }, hold: null, shot: null, focus: false, saved: null, step: -1, rate: {}, was: null };
    function L(S, Y, J, b) {
      let f = new U(), C = new Pe(), I = new U();
      Y.decompose(f, C, I);
      let O = S === "coral" ? 45 : 105, st = S === "coral" ? 3.6 / O : 1.2 / O, nt = Math.min(b, st);
      f.addScaledVector(J, O * nt);
      let k = b - nt, z = J.z * O, et = J.x * O, ht = S === "algae" ? $r.R : Math.abs(new U(1, 0, 0).applyQuaternion(C).z) * be.L / 2 + be.R * 0.3, q = J.z > 0.7 && k > z / Zr, $ = 0;
      for (; k > 0 && $ < 7; ) {
        let mt = f.z - ht - qs, vt = (z + Math.sqrt(Math.max(0, z * z + 2 * Zr * mt))) / Zr;
        if (k < vt) f.x += et * k, f.z += z * k - Zr * k * k / 2, k = 0;
        else if (f.x += et * vt, f.z = ht + qs, k -= vt, z = S === "algae" ? (Zr * vt - z) * 0.62 : 0, et *= S === "algae" ? 0.85 : 0.25, $++, S === "coral") {
          let At = Jr(Math.min(1, k / 0.35));
          C.slerp(new Pe().setFromAxisAngle(new U(0, 1, 0), Math.PI), At), f.z = qs + ht + (be.R - ht) * At, f.x += Math.sign(et || -1) * be.L / 2 * At, k = 0;
        }
      }
      return q ? null : new Ht().compose(f, C, new U(1, 1, 1));
    }
    let w = (S) => new U(-1, 0, 0).applyAxisAngle(new U(0, 1, 0), S.arm * Math.PI / 180);
    function E(S) {
      let Y = { name: S, steps: [], J: { lift: [[0, 0]], arm: [[0, $s.arm]], intake: [[0, $s.intake]] }, Q: { in: [[0, 0]], sl: [[0, 0]], sr: [[0, 0]], gr: [[0, 0]] }, led: [[0, "off"]], coral: [], algae: [] }, J = 0, b = (k, z, et, ht) => Y.J[k].push([J + z, Y.J[k].at(-1)[1]], [J + et, ht]), f = (k, z, et) => Y.Q[k].push([J + z, et]), C = (k, z) => Y.led.push([J + k, z]), I = (k, z, et, ht, q, $) => {
        Y.steps.push({ t0: J, t1: J + k, title: z, text: et, by: ht, src: q, focus: $ }), J += k;
      }, O = (k, z, et, ht) => {
        let q = J + z;
        Y[k].push({ t0: q, t1: et == null ? 1e9 : J + et, f: ($, mt) => ht($ - q, mt) });
      }, st = (k) => {
        let z = Y[k].at(-1);
        z && (z.t1 = Math.min(z.t1, J));
      }, nt = { R: Y, get t() {
        return J;
      }, j: b, q: f, led: C, step: I, pc: O, coralIn(k, z) {
        O("coral", 0, 0.45, () => ({ m: y.inside(34, k) })), b("intake", 0.05, 0.35, 0), f("in", 0.1, tn.in), f("sl", 0.1, tn.sl), f("sr", 0.1, tn.sr), C(0.1, "purple"), I(0.45, "Lower the intake", z ? "The intake drops onto the front bumper while the arm keeps the algae overhead, out of the way." : "The intake drops onto the front bumper with its rollers already turning. The gripper waits with one pair of wheels on each side of the cradle.", "Intake X44, 51:1 through a jackshaft and two #25 chains. Rollers: X60, 4:1 by belt.", `About .3 s in the ${dl}`, ["intake", "intake_mount"]);
        let et = [[0, 34], [0.56, 10.5], [0.8, 1], [1.2, -8.4], [1.32, y.X1]], ht = (q) => {
          let $ = 0;
          for (; $ < et.length - 2 && et[$ + 1][0] <= q; ) $++;
          let [mt, vt] = et[$], [At, R] = et[$ + 1];
          return vt + (R - vt) * Ys((q - mt) / (At - mt), 0, 1);
        };
        return O("coral", 0, 1.42, (q) => ({ m: y.inside(ht(q), k) })), I(0.56, "Take in the coral", "The kicker turns backwards and lifts the leading edge while the front and top rollers pull. One belt chain drives all of them, and a gear pair reverses the kicker.", "Rollers X60. All roller shafts turn at the same speed.", "Kicker, ramp and rollers: binder. In a match the robot drives over the coral; here the coral comes to the robot", ["intake", "intake_mount"]), b("intake", 0.02, 0.32, $s.intake), f("in", 0.3, 0), C(0.02, "off"), I(0.3, "Lift the intake clear", "As soon as the tail leaves the ramp the intake folds back inside the bumpers for protection.", "Triggered by a beam break in the intake mount", `Binder, and the ${dl}`, ["intake", "intake_mount", "straightenator"]), C(0.4, "white"), f("sl", 0.46, 0), f("sr", 0.46, 0), I(0.56, "Straighten and feed the cradle", "Four wheel shafts on each side turn the coral in line and push it under the elevator. The sides are not coupled, so one can slip or reverse to clear a jam.", "One X44 per side, 3:1, then 1:1 belts. The first cradle sensor slows the coral, the second starts the handoff.", "Binder. Lights turn white once a coral is on board", ["straightenator", "cradle"]), st("coral"), nt;
      }, grip() {
        let k = Y.coral.at(-1).f;
        return st("coral"), f("gr", 0, tn.gr), f("gr", 0.3, 0), O("coral", 0, 0.3, (z, et) => ({ m: y.mix(y.inside(y.X1, 0), y.coralIn(et), Jr(Ys(z / 0.25, 0, 1))) })), I(0.3, "Grip the coral in the cradle", "The elevator is fully down and the arm is on its stop. Four 3 in wheels squeeze the 4.5 in tube and pull it up out of the cradle, then hold it.", `Gripper X44 in the arm, ${h.ratio.gr}:1 through the placed belts and gears (the binder says 19.5:1)`, `Same pose in the ${ze}`, ["arm", "cradle"]), nt;
      }, score() {
        O("coral", 0, 1.75, (ht, q) => ({ m: y.coralIn(q) })), b("arm", 0.1, 0.4, 90), b("lift", 0.02, 0.62, 49), b("arm", 0.62, 0.9, 45), C(0, "red"), C(0.92, "blue"), I(1.05, "Swing out and raise", "The arm swings out over the rear bumper while the elevator climbs: first the carriage, then carriage and stage together, all on one belt.", "Elevator: two X60, 5:1, 49 in in about .6 s. Arm: X44, 59:1. Lights are red while aligning and blue when lined up.", `Order and timing from the ${ze}; light codes from the binder`, ["stage", "carriage", "arm", "elevator_fixed"]), b("lift", 0, 0.5, 18), b("arm", 0.05, 0.5, 0), C(0.1, "red"), I(0.7, "Lower onto the branch", "The arm levels as the elevator drops, which would slide the coral over a reef branch. Upright coral, level arm: the wheel shafts sit square to the arm.", "Elevator and arm move together", `${ze[0].toUpperCase() + ze.slice(1)}. The robot does this with no reef in front of it`, ["stage", "carriage", "arm", "elevator_fixed"]);
        let k = { lift: 18, arm: 0 }, z = y.coralIn(k), et = w(k);
        return f("gr", 0, -tn.gr), f("gr", 0.35, 0), C(0.1, "off"), O("coral", 0, null, (ht) => ({ m: L("coral", z, et, ht) })), I(0.95, "Eject the coral", "The wheels reverse and the coral leaves along the arm. On the field they run out at the speed the chassis backs away, so it is let go gently.", "Gripper X44 in reverse", `Binder and ${ze}`, ["arm"]), b("arm", 0, 0.35, $s.arm), b("lift", 0, 0.5, 0), I(0.5, "Back to the cradle", "The arm folds down first, then the elevator lowers its wheels over the cradle, ready for the next coral.", "Elevator and arm", ze[0].toUpperCase() + ze.slice(1), ["stage", "carriage", "arm", "elevator_fixed"]), nt;
      }, algaeIn() {
        let k = $r.R + qs, z = y.algaeIn({ lift: 0, arm: d }), et = z.elements[12] - 0.6, ht = (q, $) => {
          let mt = -44 + (et + 44) * Jr(Ys(q / 0.85, 0, 1));
          return { m: new Ht().makeTranslation(mt, 0, k), q: 0 };
        };
        return O("algae", 0, 0.4, () => ht(0)), b("lift", 0, 0.1, Ni), b("arm", 0.08, 0.3, d), b("lift", 0.25, 0.4, 0), f("gr", 0.15, tn.gr * 0.7), I(0.4, "Point the arm at the carpet", `The elevator lifts ${Ni} in so the wheels clear the cradle and bumper. The arm stops ${Math.abs(d).toFixed(0)}\xB0 below level with the elevator down. At that angle the wheels meet an algae sitting just behind the rear bumper.`, "Arm X44, 59:1. Wheels already pulling in.", `${ze[0].toUpperCase() + ze.slice(1)}; the angle is worked out from the model`, ["arm", "carriage"]), O("algae", 0, 0.9, ht), I(0.9, "Back up to the algae", "The robot drives backwards until the 16 in ball meets the wheels. Here the ball comes to the robot.", "Drivetrain (not animated)", ze[0].toUpperCase() + ze.slice(1), ["arm", "bumper"]), O("algae", 0, 0.4, (q, $) => {
          let mt = Jr(Ys(q / 0.3, 0, 1));
          return { m: y.mix(new Ht().makeTranslation(et, 0, k), y.algaeIn($), mt), q: mt };
        }), f("gr", 0.3, tn.gr * 0.12), C(0.3, "green"), I(0.4, "Pinch it", "The wheels turn inwards and draw the ball into a neck between them. Friction and squeeze hold it; nothing wraps around it.", "Gripper X44. A light sensor on the gripper sees the ball, then the wheels hold with low power.", "Binder: lights turn green. Ball shape is a sketch of what the video shows", ["arm"]), O("algae", 0, null, (q, $) => ({ m: y.algaeIn($), q: 1 })), b("arm", 0.05, 0.4, 90), f("gr", 0.05, 0), I(0.65, "Carry it overhead", "The arm swings straight up. The ball rides above the elevator, so the intake and cradle stay free for a coral.", "Arm X44, 59:1", ze[0].toUpperCase() + ze.slice(1), ["arm", "carriage"]), nt;
      }, algaeOut(k) {
        b("arm", 0.05, 0.4, 0), I(0.55, "Level the arm", "The ball comes down to the rear at a height set by the elevator: lowest for the processor.", "Arm X44", ze[0].toUpperCase() + ze.slice(1), ["arm", "carriage"]), st("algae");
        let z = { lift: 0, arm: 0 }, et = w(z), ht = y.algaeIn(z, y.HELD + 0.8);
        return f("gr", 0, -tn.gr), f("gr", 0.4, 0), C(0.1, k ? "white" : "off"), O("algae", 0, null, (q) => q < 0.05 ? { m: y.algaeIn(z, y.HELD + 0.8 * q / 0.05), q: 1 - q / 0.05 } : { m: L("algae", ht, et, q - 0.05), q: 0 }), I(k ? 0.6 : 1.2, "Eject the algae", "The wheels reverse and the squeezed ball springs away.", "Gripper X44 in reverse", ze[0].toUpperCase() + ze.slice(1), ["arm"]), b("lift", 0, 0.12, Ni), b("arm", 0, 0.3, $s.arm), b("lift", 0.28, 0.4, 0), I(0.4, k ? "Come down on the coral" : "Back to the cradle", k ? `The arm swings down with the elevator ${Ni} in up, then the wheels drop to both sides of the waiting coral.` : `The arm returns to its stop with the elevator ${Ni} in up, so the wheels clear the bumper and cradle.`, "Arm X44", ze[0].toUpperCase() + ze.slice(1), ["arm", "cradle"]), nt;
      } };
      return nt;
    }
    function T() {
      let S = E("System check"), { j: Y, q: J, led: b, step: f, R: C } = S;
      C.J.climber = [[0, 62]];
      let I = `Pit check, as in the ${dl}`;
      return Y("intake", 0.05, 0.35, 0), J("in", 0.3, tn.in), b(0.1, "purple"), J("in", 1.1, 0), f(1.2, "Intake", "Down, then all rollers. Watch the kicker turn against the others.", "X44 pivot, X60 rollers", I, ["intake", "intake_mount"]), Y("intake", 0, 0.3, 112), b(0, "off"), J("sl", 0.35, tn.sl), J("sl", 0.85, 0), J("sr", 0.85, tn.sr), J("sr", 1.35, 0), J("sl", 1.45, tn.sl), J("sr", 1.45, -tn.sr), J("sl", 1.9, 0), J("sr", 1.9, 0), f(2, "Straightenator", "Left side, right side, then both in opposite directions, which is how it clears a jam.", "One X44 per side, 3:1", "Binder", ["straightenator"]), Y("lift", 0, 0.1, Ni), Y("arm", 0.08, 0.43, 90), Y("lift", 0.35, 0.5, 0), Y("arm", 0.58, 0.93, 0), f(1.05, "Arm", `From its stop to straight up, then level. The elevator first lifts ${Ni} in: lower than about 2 in, the wheels would hit the cradle and rear bumper.`, "X44, 59:1, last stage #25 chain", I, ["arm", "carriage"]), J("gr", 0, tn.gr), J("gr", 0.5, 0), J("gr", 0.6, -tn.gr), J("gr", 1.1, 0), f(1.2, "Gripper wheels", "In, then out. The motor sits near the pivot and a belt runs down the arm.", `X44, ${h.ratio.gr}:1`, "Binder", ["arm"]), Y("lift", 0, 0.6, 49), Y("lift", 0.85, 1.45, 0), f(1.6, "Elevator", "Carriage first, then stage and carriage together, and back.", "Two X60, 5:1, 30-tooth pulleys", "Binder: full travel in about .6 s", ["elevator_fixed", "stage", "carriage"]), Y("lift", 0, 0.12, Ni), Y("arm", 0, 0.3, $s.arm), Y("lift", 0.28, 0.4, 0), C.J.climber.push([S.t + 0.1, 62], [S.t + 0.8, 180], [S.t + 1.2, 180], [S.t + 2.6, 62]), f(2.7, "Climber", "Surgical tubing swings it out as the winch pays out rope. The winch pulls it back in against a ratchet.", "X44, 18:1, 1/8 in rope", `Opening seen in the ${dl}; tubing and ratchet from the binder`, ["climber", "climber_arm"]), C;
    }
    let D = { coral: ["Coral", (S) => E("Coral").coralIn(S).grip().score().R], algae: ["Algae", () => E("Algae").algaeIn().algaeOut().R], both: ["Algae and coral", (S) => E("Algae and coral").algaeIn().coralIn(S, 1).algaeOut(1).grip().score().R], check: ["System check", T] }, v = { "End on": 0, Angled: 0.7, Crosswise: Math.PI / 2 }, A = 0.7, F = null, N = (S) => S.steps.at(-1).t1;
    function G(S, Y) {
      let J = y[S];
      J.visible = !!(Y && Y.m), J.visible && (J.matrix.copy(Y.m), J.matrixWorldNeedsUpdate = true, S === "algae" && y.squeeze(Y.q || 0));
    }
    function V() {
      let S = x.run;
      if (S) {
        for (let Y of ["coral", "algae"]) {
          let J = S[Y].find((b) => x.t >= b.t0 && x.t < b.t1) || (x.t >= N(S) ? S[Y].at(-1) : null);
          G(Y, J && J.f(x.t, s));
        }
        return;
      }
      for (let Y of ["coral", "algae"]) x.shot && x.shot.k === Y ? G(Y, { m: L(Y, x.shot.m, x.shot.d, x.shot.t), q: 0 }) : x.hold === Y ? G(Y, Y === "coral" ? { m: y.coralIn(s) } : { m: y.algaeIn(s), q: 1 }) : G(Y, null);
    }
    function P(S) {
      let Y = x.run;
      x.t = Ys(S, 0, N(Y));
      for (let f in Y.J) s[f] = Kc(Y.J[f], x.t), x.rate[f] = (Kc(Y.J[f], x.t + 0.01) - Kc(Y.J[f], x.t - 0.01)) / 0.02 / Jc[f];
      for (let f of Xs) m.roll[f] = vx(Y.Q[f], x.t), x.rate[f] = Ad(Y.Q[f], x.t) / Jc[f];
      x.led = Ad(Y.led, x.t), r();
      let J = Y.steps.findIndex((f) => x.t < f.t1), b = J < 0 ? Y.steps.length - 1 : J;
      b !== x.step && (x.step = b, lt()), n("runT").value = x.t, n("runO").textContent = `${x.t.toFixed(2)} s`;
    }
    let H = false, Q = 0, j = () => x.play || x.shot || x.power && !g.matches || Xs.some((S) => x.hand[S]);
    function ct(S) {
      if (!j()) {
        if (H = false, !x.run) for (let J in x.rate) x.rate[J] = 0;
        rt(), i.draw();
        return;
      }
      let Y = Math.min(0.2, Math.max(0,(S - Q) / 1e3 || 0));
      if (Q = S, x.clock += Y, x.play) {
        let J = N(x.run);
        P(x.t + Y * x.speed), x.t >= J && (x.play = false, P(J), Et());
      } else if (!x.run) {
        let J = false;
        for (let f of Xs) m.roll[f] += tn[f] * x.hand[f] * Y * x.speed, x.rate[f] = x.hand[f], J ||= x.hand[f];
        x.shot && (x.shot.t += Y * x.speed, x.shot.t > 1.6 && (x.shot = null), V());
        let b = x.was;
        for (let f of yx) x.rate[f] = b ? (s[f] - b[f]) / Math.max(Y, 1e-3) / Jc[f] : 0;
        x.led = x.hand.in > 0 ? "purple" : x.hold ? { coral: "white", algae: "green" }[x.hold] : "off", J && r(true);
      }
      x.was = { ...s }, rt(), i.draw(), requestAnimationFrame(ct);
    }
    let Z = () => {
      H ? i.draw() : (H = true, Q = performance.now(), requestAnimationFrame(ct));
    };
    function rt() {
      _.set(x.power, x.led, x.rate, x.clock, g.matches), _.apply(i.texData, a, p, c.clip.value, c.multi.value > 0.5), i.tex.needsUpdate = true;
    }
    let ut = () => {
      V(), rt();
    };
    function Bt() {
      let S = x.run, Y = x.focus && S;
      if (Y && !x.saved && (x.saved = p.slice()), !Y) {
        x.saved && (p.set(x.saved), x.saved = null, i.sync(), i.tree());
        return;
      }
      let J = S.steps[x.step].focus;
      for (let b = 0; b < p.length; b++) p[b] = x.saved[b] === 0 ? 0 : J.includes(t.items[b][2]) ? 1 : 2;
      i.sync();
    }
    let Tt = (S, Y, J = {}) => e("button", { onclick: Y, ...J }, S), jt = (S, Y) => S.setAttribute("aria-pressed", !!Y), qt = (S, Y, J) => {
      let b = Y.map(([f, C]) => Tt(C, () => J(f)));
      return { b, set: (f) => Y.forEach(([C], I) => jt(b[I], C === f)), row: e("div", { className: "sg" }, e("span", {}, S), e("div", { className: "set" }, ...b)) };
    }, Kt = qt("Robot", [[0, "Off"], [1, "Disabled"], [2, "Enabled"]], (S) => tt(S));
    function tt(S) {
      x.power = S, Kt.set(S), S < 2 && (x.play = false, gt("in", 0), gt("sl", 0), gt("gr", 0), Et()), rt(), Z();
    }
    let at = Object.entries(D).map(([S, [Y]]) => [S, Tt(Y, () => ft(S))]), Rt = qt("Coral arrives", Object.entries(v).map(([S, Y]) => [Y, S]), (S) => {
      if (A = S, Rt.set(S), F === "coral" || F === "both") {
        let Y = x.t, J = x.play;
        ot(F), P(Y), x.play = J, Et(), Z();
      }
    }), Wt = Tt("Play", () => {
      !x.play && x.t >= N(x.run) - 1e-6 && (x.t = 0), x.play = !x.play, x.play && tt(2), Et(), Z();
    }), Pt = (S) => {
      let Y = x.run.steps, J = S < 0 && x.t - Y[x.step].t0 > 0.03 ? x.step : Ys(x.step + S, 0, Y.length - 1);
      x.play = false, Et(), P(Y[J].t0 + 1e-4), Z();
    }, Jt = e("select", { "aria-label": "Speed", onchange: (S) => x.speed = +S.target.value }, ...[[1, "1× speed"], [0.5, "1/2 speed"], [0.25, "1/4 speed"], [0.1, "1/10 speed"]].map(([S, Y]) => e("option", { value: S, selected: S === 0.25 }, Y))), fe = Tt("Ghost the rest", () => {
      x.focus = !x.focus, jt(fe, x.focus), Bt(), i.draw();
    }, { "aria-pressed": "false", title: "Ghosts every assembly this step does not use" }), dt = e("div", { id: "deck", hidden: true }, e("div", { className: "set", style: "margin-top:8px;flex-wrap:wrap" }, Tt("\u25C0", () => Pt(-1), { title: "Previous step", "aria-label": "Previous step" }), Wt, Tt("\u25B6", () => Pt(1), { title: "Next step", "aria-label": "Next step" }), Jt, fe), e("div", { className: "sl", style: "grid-template-columns:1fr 58px" }, e("input", { id: "runT", type: "range", min: 0, max: 1, step: 5e-3, value: 0, "aria-label": "Time in the sequence", oninput: (S) => {
      x.play = false, Et(), x.power < 2 && tt(2), P(+S.target.value), Z();
    } }), e("output", { id: "runO" })), e("ol", { id: "steps" }), e("div", { className: "wrap" }, Tt("Close the run", () => Mt()))), _t = { in: qt("Intake rollers", [[1, "In"], [0, "Stop"], [-1, "Out"]], (S) => gt("in", S)), sl: qt("Straightenator", [[1, "In"], [0, "Stop"], [-1, "Out"], ["x", "Unjam"]], (S) => gt("sl", S)), gr: qt("Gripper wheels", [[1, "In"], [0, "Stop"], [-1, "Out"]], (S) => gt("gr", S)) }, bt = qt("Gripper holds", [[null, "Nothing"], ["coral", "Coral"], ["algae", "Algae"]], (S) => {
      Mt(), x.shot = null, x.hold = S, bt.set(S), S && x.hand.gr < 0 && gt("gr", 0), S && x.power < 2 && tt(2), ut(), Z();
    });
    function gt(S, Y) {
      if (Y && x.run && Mt(), S === "sl" ? (x.hand.sl = Y === "x" ? 1 : Y, x.hand.sr = Y === "x" ? -1 : Y) : x.hand[S] = Y, _t[S].set(Y), Y && x.power < 2 && tt(2), S === "gr" && Y < 0 && x.hold) {
        let J = x.hold;
        x.shot = { k: J, t: 0, d: w(s), m: J === "coral" ? y.coralIn(s) : y.algaeIn(s, y.HELD + 0.8) }, x.hold = null, bt.set(null);
      }
      Y && Z();
    }
    function Et() {
      Wt.textContent = x.play ? "Pause" : "Play";
    }
    function lt() {
      [...n("steps").children].forEach((S, Y) => {
        let J = Y === x.step;
        S.classList.toggle("on", J), S.firstChild.setAttribute("aria-current", J ? "step" : "false");
      }), x.focus && Bt();
    }
    function ot(S) {
      x.saved && (p.set(x.saved), x.saved = null);
      for (let J of ["in", "sl", "gr"]) gt(J, 0);
      x.hold = x.shot = null, bt.set(null), F = S;
      let Y = x.run = D[S][1](A);
      (s.climber < 60 || S === "check") && (s.climber = 62);
      for (let [J, b] of at) jt(b, J === S);
      x.step = -1, n("deck").hidden = false, n("runT").max = N(Y), n("steps").replaceChildren(...Y.steps.map((J, b) => e("li", {}, Tt(`${b + 1}. ${J.title}`, () => {
        x.play = false, Et(), P(J.t0 + 1e-4), Z();
      }), e("div", { className: "more" }, e("p", {}, J.text), e("p", { className: "sub" }, J.by), e("p", { className: "sub" }, `Based on: ${J.src}.`)))));
    }
    function ft(S) {
      i.stopGlide(), n("hint")?.remove(), s.explode && (s.explode = 0), ot(S), tt(2), P(0), x.play = true, Et(), Z();
    }
    function Mt() {
      if (x.run) {
        x.play = false, x.focus = false, jt(fe, false), Bt(), x.run = null, F = null, x.led = "off";
        for (let [, S] of at) jt(S, 0);
        for (let S of Xs) m.roll[S] = 0;
        n("deck").hidden = true, r(), i.commit();
      }
    }
    n("run").append(e("h2", {}, "Motion review"), e("div", { className: "set", style: "flex-wrap:wrap" }, ...at.map((S) => S[1])), Rt.row, dt, Kt.row, e("details", { style: "margin-top:8px" }, e("summary", {}, "Run parts by hand"), _t.in.row, _t.sl.row, _t.gr.row, bt.row, e("p", { className: "sub" }, "Pick a piece, drag the arm or elevator, then run the wheels out to eject it.")), e("details", { style: "margin-top:6px" }, e("summary", {}, "What is measured and what is not"), e("p", {}, "Sequence and timing follow the supplied reconstruction. Video timing and contact still need independent verification. Belts, gears and shafts turn at the ratios of the placed parts."), e("p", {}, "Wheels are shown rolling at the speed of the game piece. The real rollers spin faster and slip."), e("p", {}, "Coral and algae follow a path fitted to the model, not a physics simulation. The algae's squeezed shape is a sketch. Soft wheels and star arms are drawn rigid, so they cut into a piece where the real ones bend."), e("p", {}, "Lights: strip colors from the binder and videos, motor colors from CTRE's Talon FX page (green forward, red reverse, orange neutral, blinking orange disabled). Which way counts as forward, and the motor blink rates, are assumed. The signal light blinks when enabled, at the .4 s period seen in the video. The swerve motors are not lit."))), Kt.set(0), Rt.set(A), bt.set(null);
    for (let S in _t) _t[S].set(0);
    return { S: x, L: _, P: y, RUNS: D,
      takeOver(piece){
        Mt(); x.shot=null; x.hold=piece; bt.set(piece); tt(2); ut(); Z();
      }, place: ut, seek: P, begin: ot, start: ft, stop: Mt, setPower: tt, hand: gt, fly: L, len: N, lights: rt, wake: Z, get active() {
      return !!x.run;
    }, FLOOR_ARM: d };
  }
  var Ui = !!window.LX_SHARE, xt = (i) => document.getElementById(i), Ve = xt("stage"), Ft = (i, t = {}, ...e) => {
    let n = Object.assign(document.createElement(i), t);
    for (let [s, r] of Object.entries(t)) s.includes("-") && n.setAttribute(s, r);
    return n.append(...e.filter((s) => s != null)), n;
  }, ai = (i) => {
    let t = Math.abs(i).toFixed(3).replace(/^0/, "");
    return (i < -5e-4 ? "-" : "") + t;
  }, Ks = (i) => `${ai(i)} in (${(i * 25.4).toFixed(2)} mm)`, er = { drawn: ["Built from its drawing", "#8fa3b5"], inferred: ["No drawing, shape inferred", "#d9691e"], vendor: ["Vendor CAD", "#3f7fbf"], standard: ["Modelled to standard sizes", "#5aa27a"], standin: ["Simplified, or no source recorded", "#a04fa8"] }, nr = { chassis: "Chassis", elevator_fixed: "Elevator, fixed frame", stage: "Elevator, moving stage", carriage: "Carriage", arm: "Arm and gripper", straightenator: "Straightenator", intake_mount: "Intake mount", intake: "Intake", climber: "Climber", climber_arm: "Climber arm", bumper: "Bumpers", cradle: "Coral cradle" }, Vd = ["#7f8c99", "#4e79a7", "#76b7b2", "#59a14f", "#e15759", "#edc948", "#b07aa1", "#f28e2b", "#9c755f", "#d37295", "#3b4148", "#86bcb6"], Dt, On, Mx = 0, Sx = (i) => {
    let t = atob(i), e = new Uint8Array(t.length);
    for (let n = 0; n < t.length; n++) e[n] = t.charCodeAt(n);
    return e;
  }, Rd = async (i) => new Uint8Array(await new Response(new Blob([Sx(i)]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()), js = {};
  window.LX = { meta: (i) => js.meta = i, chunk: (i, t) => js[i] = t };
  var Pd = (i) => new Promise((t, e) => {
    let n = Ft("script", { src: i });
    n.onload = () => {
      n.remove(), t();
    }, n.onerror = () => e(new Error(`Could not read ${i}`)), document.head.append(n);
  });
  async function bx() {
    async function get(k){
      const response=await fetch(k+'.bin');
      if(!response.ok)throw Error('Missing '+k);
      return new Uint8Array(await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
    }
    const fast=get('fast').catch(()=>null);
    Dt=JSON.parse(new TextDecoder().decode(await get('meta')));
    const bytes=new Uint8Array(Dt.size);
    On=bytes.buffer;
    const data=await fast;
    if(data){
      const indices=new Uint32Array(data.buffer);
      let j=0;
      for(const shape of Dt.shapes){
        const n=indices[j++];
        if(n)shape.coarse=new _e(indices.subarray(j,j+n),1);
        j+=n;
      }
    }
    await Promise.all(Array.from({length:Dt.chunks},async(_,i)=>{
      const chunk=await get('mesh'+i);
      if(chunk.length!==Math.min(Dt.chunk,Dt.size-i*Dt.chunk)) throw Error('Incomplete mesh '+i);
      bytes.set(chunk,i*Dt.chunk);
      xt('loadP').value=++Mx/Dt.chunks;
    }));
  }
  var En = null, Gd = null, en = null, Hd = 0, Wd = (i) => i.dyn ? i.dyn.E : new Float32Array(On, i.ep, i.e * 3), Ie, ae, Sn, Me, Le, gl, eh, ea, na, bn, jr = 1e3, Xd = [], qe;
  var Js, Bi, qd, oh = new je(), We = { tex: { value: null }, clip: { value: new ve(0, 0, 0, 0) }, selA: { value: new $t(-1, -1) }, selB: { value: new $t(-1, -1) }, selItem: { value: -1 }, orthoV: { value: 0 }, multi: { value: 1 }, edgeA: { value: 0.6 } }, wx = (i) => `
precision highp float; precision highp int;
uniform sampler2D tex; uniform float orthoV, multi; in float iId; ${i === "edge" ? "" : "in float face; in vec4 nrm; in vec4 tint;"}
out vec3 vW; out vec3 vV; out vec3 vN; flat out vec3 vL; flat out vec4 vC; flat out float vId; flat out float vF;
vec4 tx(int c){int q=int(iId)*4+c; return texelFetch(tex,ivec2(q%${jr},q/${jr}),0);}
void main(){ vec4 a=tx(0),b=tx(1),c=tx(2); vC=tx(3); vL=vec3(0.); vec4 p=vec4(position,1.); vec3 w=vec3(dot(a,p),dot(b,p),dot(c,p)); vW=w; vec4 v=viewMatrix*vec4(w,1.); vV=v.xyz; vId=iId;
${i === "edge" ? "vF=0.; vN=vec3(0.); if(orthoV>.5) v.z+=.02; else v.xyz*=.9993;" : "vF=face; if(multi>.5&&tint.a<.5){ vC.rgb=tint.rgb; if(tint.a>.2){ float q=vC.a-1.; vL=vec3(mod(q,256.),mod(floor(q/256.),256.),floor(q/65536.))/255.; } } vec3 n=nrm.xyz; vN=(viewMatrix*vec4(dot(a.xyz,n),dot(b.xyz,n),dot(c.xyz,n),0.)).xyz;"}
gl_Position=projectionMatrix*v; }`, Yd = "flat in vec3 vL; ", fl = "precision highp float; precision highp int; uniform vec4 clip; in vec3 vW; in vec3 vV; in vec3 vN; flat in vec4 vC; flat in float vId; flat in float vF; out vec4 o; void cut(){ if(dot(clip.xyz,clip.xyz)>.5 && dot(vW,clip.xyz)>clip.w) discard; }", Tx = { solid: fl + `${Yd}uniform vec2 selA,selB; uniform float selItem,orthoV;
void main(){ cut(); vec3 c=vC.rgb; bool A=vId==selA.x&&vF==selA.y, B=vId==selB.x&&vF==selB.y;
if(!gl_FrontFacing && dot(clip.xyz,clip.xyz)>.5){ float h=step(.5,fract((gl_FragCoord.x+gl_FragCoord.y)/9.)); o=vec4(mix(c*.42,c*.78+.05,h),1.); return; }
if(A) c=vec3(1.,.52,.12); else if(B) c=vec3(.25,.60,1.); else if(vId==selItem) c=mix(c,vec3(1.,.66,.36),.55);
vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n; vec3 e=orthoV>.5?vec3(0.,0.,1.):normalize(-vV);
// Keep the exported CAD face normals, edge index and instance transform texture.
float k=max(dot(n,normalize(vec3(-.48,.72,.50))),0.);
float rim=max(dot(n,normalize(vec3(.85,.49,.18))),0.);
float sky=max(dot(n,normalize(vec3(0.,.89,.45))),0.);
float fr=pow(1.-clamp(dot(n,e),0.,1.),4.);
float light=.39+.52*k+.235*rim+.205*sky;
float glint=.25*pow(rim,20.)+.172*pow(k,28.)+.086*fr+.071*pow(sky,10.)+.008;
o=vec4(c*light+vec3(.93,1.,1.08)*glint,1.); if(vL.r+vL.g+vL.b>.01) o.rgb=vL*(.86+.14*k)+vec3(.12)*(1.-fr); }`, ghost: fl + "void main(){ cut(); vec3 n=normalize(vN); float r=1.-abs(n.z); o=vec4(.32,.38,.45,.035+.16*r*r); }", edge: fl + "uniform float edgeA; void main(){ cut(); o=vec4(.02,.03,.05,edgeA); }", pick: fl + "void main(){ cut(); o=vec4(vId+1.,vF,-vV.z,1.); }" }, pl = (i, t = {}) => new Ue({ glslVersion: ji, uniforms: We, vertexShader: wx(i).replace("precision highp float; precision highp int;", ""), fragmentShader: Tx[i].replace("precision highp float; precision highp int;", ""), side: dn, ...t });
  // CPU rendering when WebGL2 is unavailable. Use the same pose, instance
  // matrices, material table and dynamic belt and game-piece buffers.
  function softwareRenderer(){
    const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
    let W,H,img,depth,ids,pixels,ndc,projected=new Float32Array(0),stamp=new Uint32Array(0),generation=0;
    const view=new Ht(),model=new Ht(),clip=We.clip.value,point=new U();
    function draw(g,transform,index,id,r,gc,b,ghost){
      const p=g.attributes.position.array,t=index.array,n=p.length/3;
      if(stamp.length<n){projected=new Float32Array(n*4);stamp=new Uint32Array(n)}
      generation++;
      const M=model.multiplyMatrices(view,transform).elements,A=transform.elements;
      const scale=ae===Me?(Me.far-Me.near)*H*Me.zoom/(2*(Me.top-Me.bottom)):Math.min(W,H)*12;
      const v=projected;
      for(let j=0;j<t.length;j+=3){
        for(let k=j;k<j+3;k++){
          const i=t[k];
          if(stamp[i]===generation)continue;
          stamp[i]=generation;
          const x=p[i*3],y=p[i*3+1],z=p[i*3+2],off=4*i;
          const inv=1/(M[3]*x+M[7]*y+M[11]*z+M[15]);
          v[off]=(1+inv*(M[0]*x+M[4]*y+M[8]*z+M[12]))*W*.5;
          v[off+1]=(1-inv*(M[1]*x+M[5]*y+M[9]*z+M[13]))*H*.5;
          v[off+2]=inv*(M[2]*x+M[6]*y+M[10]*z+M[14]);
          v[off+3]=zn?(clip.x*(A[0]*x+A[4]*y+A[8]*z+A[12])+clip.y*(A[1]*x+A[5]*y+A[9]*z+A[13])+clip.z*(A[2]*x+A[6]*y+A[10]*z+A[14])-clip.w):0;
        }
        const a=t[j]*4,d=t[j+1]*4,e=t[j+2]*4;
        const x=v[a],y=v[a+1],z=v[a+2],dx=v[d]-x,dy=v[d+1]-y,ex=v[e]-x,ey=v[e+1]-y;
        const area=dx*ey-dy*ex;
        if(Math.abs(area)<.05||z>1||z< -1)continue;
        const x0=Math.max(0,Math.ceil(Math.min(x,v[d],v[e]))),x1=Math.min(W-1,Math.max(x,v[d],v[e]));
        const y0=Math.max(0,Math.ceil(Math.min(y,v[d+1],v[e+1]))),y1=Math.min(H-1,Math.max(y,v[d+1],v[e+1]));
        if(x1<x0||y1<y0)continue;
        const dz=v[d+2]-z,ez=v[e+2]-z;
        const ax=(dy*ez-ey*dz)*scale/area,ay=(ex*dz-dx*ez)*scale/area;
        const inv=1/Math.sqrt(ax*ax+ay*ay+1);
        const k=Math.max(0,(.48*ax+.72*ay+.5)*inv),rim=Math.max(0,(-.85*ax+.49*ay+.18)*inv);
        const l=ghost?188:117+115*k+56*rim+48*Math.max(0,(.45+.89*ay)*inv);
        const color=ghost?0x41735b46:0xff000000|(Math.min(255,l*b)<<16)|(Math.min(255,l*gc)<<8)|Math.min(255,l*r);
        for(let Y=y0;Y<=y1;Y++)for(let X=x0;X<=x1;X++){
          const i=Y*W+X,u=((X-x)*ey-(Y-y)*ex)/area,w=((Y-y)*dx-(X-x)*dy)/area;
          if(u<0||w<0||u+w>1||ghost&&ids[i]>=0)continue;
          if(zn&&v[a+3]*(1-u-w)+v[d+3]*u+v[e+3]*w>0)continue;
          const D=z+u*dz+w*ez;
          if(!ghost&&D>=depth[i])continue;
          if(!ghost){depth[i]=D;ids[i]=id}
          pixels[i]=color;
        }
      }
    }
    function render(scene,camera){
      if(!W||!Bi||!qe)return;
      camera.updateMatrixWorld();
      view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
      depth.fill(2);ids.fill(-1);pixels.fill(0);
      for(const g of Xd){
        const geo=g.solid.geometry;
        for(const id of g.ids){
          if(!qe[id])continue;
          const a=id*16+12,selected=We.selItem.value===id;
          draw(geo,Bi[id],xt("quality").value==="fast"&&g.coarse||g.full,id,selected?1:na[a],selected?.54:na[a+1],selected?.12:na[a+2],qe[id]===2)
        }
      }
      for(const [item,c] of [[En?.P.coral,[.96,.96,.94]],[En?.P.algae,[.08,.71,.62]]]){
        if(item?.visible)draw(item.geometry,item.matrix,item.geometry.index,-2,...c,false)
      }
      if(ml)for(let i=W;i<pixels.length;i++){
        if(ids[i]!==-1&&(ids[i]!==ids[i-1]||ids[i]!==ids[i-W]))pixels[i]=(pixels[i]&0xff000000)|((pixels[i]>>2)&0x3f3f3f)
      }
      ctx.putImageData(img,0,0)
    }
    function pick(x,y){
      if(!ids)return null;
      const id=ids[Math.floor(y)*W+Math.floor(x)];
      if(!(id>=0))return null;
      const g=Xd.find(o=>o.ids.includes(id)),mesh=new Ne(g.pick.geometry,g.pick.material);
      mesh.matrixWorld.copy(Bi[id]);
      const ray=new Ls();
      ray.setFromCamera(new $t((x+.5)/W*2-1,1-(y+.5)/H*2),ae);
      const hit=ray.intersectObject(mesh,false).find(h=>!zn||h.point.dot(clip)<=clip.w);
      return hit?{i:id,face:mesh.geometry.attributes.face.array[hit.face.a],p:hit.point}:null
    }
    return {domElement:canvas,pick,render,getPixelRatio:()=>1,setSize(w,h){
      W=canvas.width=w;H=canvas.height=h;
      img=ctx.createImageData(W,H);pixels=new Uint32Array(img.data.buffer);
      depth=new Float32Array(W*H);ids=new Int32Array(W*H);
    }}
  }
  function Ex() {
    const canvas=document.createElement('canvas');
    const context=canvas.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'high-performance'});
    if(context&&context.getExtension('EXT_color_buffer_float')){
      Ie=new al({canvas,context,antialias:true,alpha:true});
      Ie.setPixelRatio(Math.min(devicePixelRatio,2));
      Ie.outputColorSpace=yi;
    }else{
      Ie=softwareRenderer();
      xt('quality').replaceChildren(new Option('Motion detail · CPU','fast'));
      xt('quality').disabled=true;
    }
    Ve.prepend(Ie.domElement);
    xt("quality").onchange=cn;
    if(new URLSearchParams(location.search).get("detail")==="motion")xt("quality").value="fast";
    bn = Dt.items.length;
    let i = Math.ceil(bn * 4 / jr);
    na = new Float32Array(jr * i * 4), ea = new Cs(na, jr, i, on, fn), We.tex.value = ea, gl = new As(), eh = new As();
    let t = Gd = { solid: pl("solid"), ghost: pl("ghost", { transparent: true, depthWrite: false }), edge: pl("edge", { transparent: true }), pick: pl("pick") };
    if (Js = Dt.items.map((n) => new Ht().set(...n[4], 0, 0, 0, 1)), Hd = Dt.shapes.length, en = Sd(Dt, On, Js), en) {
      let n = en.update, s = en.drive = wd(Dt, On, Js);
      s && (en.list.push(...s.belts), en.update = (r) => {
        let a = n(r);
        return s.update(r, a), a;
      }), en.update(re);
    }
    let e = Dt.shapes.map(() => []);
    Dt.items.forEach((n, s) => e[n[0]].push(s)), Dt.shapes.forEach((n, s) => {
      let r = e[s].length, a = n.dyn;
      if (!r) return;
      let o = { position: new _e(a ? a.P : new Float32Array(On, n.p, n.v * 3), 3), nrm: new _e(a ? a.N : new Int16Array(On, n.n, n.v * 4), 4, true), face: new _e(a && a.F ? a.F : n.faces.length < 65536 ? new Uint16Array(On, n.f, n.v) : new Uint32Array(On, n.f, n.v), 1) }, l = new _e(a && a.I ? a.I : new Uint32Array(On, n.i, n.t * 3), 1);
      if (n.fc) {
        let g = o.face.array, d = new Uint8Array(g.length * 4), x = n.fc[0].map((L) => ef(L).map((w) => Math.round(w * 255)));
        for (let L = 0; L < g.length; L++) d.set(x[n.fc[1][g[L]]], L * 4);
        if (n.lit) {
          let L = new Uint8Array(n.faces.length);
          for (let w of n.lit) L[w] = 85;
          for (let w = 0; w < g.length; w++) d[w * 4 + 3] = L[g[w]];
        }
        o.tint = new _e(d, 4, true);
      } else o.tint = new Yi(new Uint8Array(r * 4).fill(255), 4, true);
      // Preserve the STEP face IDs, edge table and dynamic belt buffers.
      // The original vertex prefix remains valid for explicit motion LOD.
      const patch=!a&&globalThis.BeanFinish?.arcs(o.position.array,l.array,15000)
      if(patch){
        const {positions,indices,parents}=patch
        o.position=new _e(positions,3)
        l=new _e(new Uint32Array(indices),1)
        for(const name of ['nrm','face','tint']){
          const attr=o[name]
          if(attr.isInstancedBufferAttribute)continue
          const v=attr.array,w=attr.itemSize,out=new v.constructor(positions.length/3*w)
          out.set(v)
          for(let j=0;j<parents.length;j+=3){
            const [u,b,f]=[parents[j],parents[j+1],parents[j+2]]
            for(let q=0;q<w;q++)out[v.length+j/3*w+q]=name==='nrm'?v[u*w+q]*(1-f)+v[b*w+q]*f:v[(f<.5?u:b)*w+q]
          }
          o[name]=new _e(out,w,attr.normalized)
        }
      }
      let c = (g) => {
        let d = new Is();
        for (let x in o) d.setAttribute(x, o[x]);
        return d.setIndex(l), d.setAttribute("iId", g), d;
      }, u = new Yi(new Float32Array(r), 1), p = new Yi(new Float32Array(r), 1), h = c(u), m = c(p), _ = new Is();
      if (_.setAttribute("position", new _e(Wd(n), 3)), _.setIndex(new _e(a && a.EI ? a.EI : new Uint32Array(On, n.ei, n.l * 2), 1)), a) {
        let g = [o.position, o.nrm, _.attributes.position];
        for (let d of g) d.setUsage(kr);
        en.list.find((d) => d.s === n).dirty = () => {
          for (let d of g) d.needsUpdate = true;
        };
      }
      _.setAttribute("iId", u);
      let y = { ids: e[s], a: u, b: p, solid: new Ne(h, t.solid), ghost: new Ne(m, t.ghost), edge: new $i(_, t.edge), pick: new Ne(c(u), t.pick), full:l, coarse:n.coarse };
      for (let g of [y.solid, y.ghost, y.edge, y.pick]) g.frustumCulled = false, g.matrixAutoUpdate = false;
      y.ghost.renderOrder = 3, y.edge.renderOrder = 2, gl.add(y.solid, y.edge, y.ghost), eh.add(y.pick), Xd.push(y);
    }), qe = new Uint8Array(bn).fill(1), Bi = Js.map((n) => n.clone()), qd = Dt.items.map((n, s) => {
      let r = Dt.shapes[n[0]].bb;
      return new U((r[0] + r[3]) / 2, (r[1] + r[4]) / 2, (r[2] + r[5]) / 2).applyMatrix4(Js[s]);
    }), Sn = new Je(32, 1, 0.1, 1e3), Me = new Zi(-1, 1, 1, -1, -500, 1e3);
    for (let n of [Sn, Me]) n.up.set(0, 0, 1);
    ae = Me, We.orthoV.value = 1, Le = new hl(ae, Ie.domElement), Le.zoomToCursor = true, Le.zoomSpeed = 1.6, Le.enableDamping = false, Le.minDistance = 0.2, Le.addEventListener("change", cn), new ResizeObserver(lh).observe(Ve);
  }
  var mn = (i) => {
    let t = new je(), e = new U();
    for (let n of i) {
      let s = Dt.shapes[Dt.items[n][0]].bb;
      for (let r = 0; r < 8; r++) t.expandByPoint(e.set(s[r & 1 ? 3 : 0], s[r & 2 ? 4 : 1], s[r & 4 ? 5 : 2]).applyMatrix4(Bi[n]));
    }
    return t;
  }, $n = () => [...Array(bn).keys()].filter((i) => qe[i] === 1);
  function or() {
    for (let i of Xd) {
      let t = 0, e = 0;
      for (let n of i.ids) qe[n] === 1 ? i.a.array[t++] = n : qe[n] === 2 && (i.b.array[e++] = n);
      i.a.needsUpdate = i.b.needsUpdate = true, i.pick.geometry.instanceCount = i.solid.geometry.instanceCount = i.edge.geometry.instanceCount = t, i.ghost.geometry.instanceCount = e, i.solid.visible = i.pick.visible = t > 0, i.edge.visible = t > 0 && ml && i.edge.geometry.index.count > 0, i.ghost.visible = e > 0;
    }
    fh(), tf(), cn();
  }
  var nh = false;
  function cn() {
    nh || (nh = true, requestAnimationFrame($d));
  }
  function $d() {
    nh = false;
    const mode=xt("quality").value;
    const state=En?.S;
    const fast=mode==="fast" || (mode==="auto" && (state?.run || state?.power || state?.play || state?.shot || Object.values(state?.hand||{}).some(Boolean)));
    for(const group of Xd){
      const idx=fast && group.coarse || group.full;
      group.solid.geometry.setIndex(idx);
      group.ghost.geometry.setIndex(idx);
      group.edge.visible=!fast && ml && group.solid.visible && group.edge.geometry.index.count>0;
    }
    let i = ae.position.distanceTo(Le.target);
    ae === Sn && (ae.near = Math.max(0.02, i * 0.02, ae.position.distanceTo(oh.getCenter(new U())) - 75), ae.far = Math.max(200, i * 4 + 200), ae.updateProjectionMatrix()), En && (En.L.U.ortho.value = We.orthoV.value, En.L.U.px.value = Ie.getPixelRatio() * (ae === Sn ? Ve.clientHeight / 2 / Math.tan(ae.fov * Math.PI / 360) : 1 / ia())), We.edgeA.value = zs.clamp(0.97 - ia() * 2, 0.74, 0.96), Ie.render(gl, ae), nf();
  }
  var ia = () => ae === Sn ? 2 * Math.tan(ae.fov * Math.PI / 360) * ae.position.distanceTo(Le.target) / Ve.clientHeight : (Me.top - Me.bottom) / Me.zoom / Ve.clientHeight;
  function lh() {
    let i = Ve.clientWidth, t = Ve.clientHeight;
    if (!i || !t) return;
    Ie.setSize(i, t), Sn.aspect = i / t, Sn.updateProjectionMatrix();
    let e = Me.top || 1;
    Me.left = -e * i / t, Me.right = e * i / t, Me.updateProjectionMatrix(), cn();
  }
  var _l = { Front: [1, 0, 0], Rear: [-1, 0, 0], Left: [0, 1, 0], Right: [0, -1, 0], Top: [-1e-4, 0, 1], Bottom: [-1e-4, 0, -1], Corner: [-0.72, -0.63, 0.53] };
  function An(i, t) {
    if (i.isEmpty()) return;
    let e = i.getCenter(new U()), n = t ? new U(...t).normalize() : ae.position.clone().sub(Le.target).normalize(), s = Ve.clientWidth / Ve.clientHeight, r = Math.tan(Sn.fov * Math.PI / 360) / 1.06, a = new U(0, 0, 1).cross(n).normalize(), o = n.clone().cross(a), l = new U(), c = 0.3, u = 0.1;
    for (let p = 0; p < 8; p++) {
      l.set(p & 1 ? i.max.x : i.min.x, p & 2 ? i.max.y : i.min.y, p & 4 ? i.max.z : i.min.z).sub(e);
      let h = Math.max(Math.abs(l.dot(o)), Math.abs(l.dot(a)) / s);
      c = Math.max(c, l.dot(n) + h / r), u = Math.max(u, h * 1.06);
    }
    Le.target.copy(e), ae.position.copy(e).addScaledVector(n, c), ae === Me && (Me.zoom = 1, Me.top = u, Me.bottom = -u, Me.right = u * s, Me.left = -Me.right, Me.updateProjectionMatrix()), Le.update(), cn();
  }
  function Id(i) {
    let t = ae, e = i ? Me : Sn;
    if (t === e) return;
    let n = t.position.clone().sub(Le.target), s = ia() * Ve.clientHeight / 2;
    e.position.copy(t.position), i ? (Me.zoom = 1, Me.top = s, Me.bottom = -s, Me.right = s * Ve.clientWidth / Ve.clientHeight, Me.left = -Me.right, Me.updateProjectionMatrix()) : e.position.copy(Le.target).addScaledVector(n.normalize(), s / Math.tan(Sn.fov * Math.PI / 360)), ae = e, Le.object = e, We.orthoV.value = i ? 1 : 0, xt("bOrtho").setAttribute("aria-pressed", i), Le.update(), cn();
  }
  var ch = 20.5, Zd = 28.5, re = { lift: 0, stage: 0, carriage: 0, arm: 10, intake: 112, climber: 62, explode: 0 }, ih = 112, sh = 60, hh = [["lift", "Elevator", 0, ch + Zd, 0.1, " in"], ["arm", "Arm", -82, 90, 1, "\xB0"], ["intake", "Intake", 0, 136, 1, "\xB0"], ["climber", "Climber", 43.5, 180, 0.5, "\xB0"], ["explode", "Pull apart", 0, 1.5, 0.01, "\xD7"]], Ax = Object.fromEntries(hh.map((i) => [i[0], [i[2], i[3]]])), Jd = (i, t, e) => Math.min(e, Math.max(t, i)), Cx = { "As modelled": {}, "Inside the frame": { arm: -82, intake: 136, climber: 62 }, "Climber out": { arm: -82, intake: 112, climber: 180 }, Climbed: { arm: -82, intake: 112, climber: 43.5 }, "Fully raised": { lift: ch + Zd } };
  function Qr(i, t, e) {
    let n = new Ht().makeTranslation(...t);
    return n.multiply(i === "x" ? new Ht().makeRotationX(e * Math.PI / 180) : new Ht().makeRotationY(e * Math.PI / 180)), n.multiply(new Ht().makeTranslation(-t[0], -t[1], -t[2]));
  }
  var Rx = (i, t, e) => new Ht().makeTranslation(i === "x" ? 0 : t[0], i === "x" ? t[0] : 0, t[1]).multiply(i === "x" ? new Ht().makeRotationX(e) : new Ht().makeRotationY(e)).multiply(new Ht().makeTranslation(i === "x" ? 0 : -t[0], i === "x" ? -t[0] : 0, -t[1]));
  function is(i) {
    re.carriage = Math.min(re.lift, ch), re.stage = re.lift - re.carriage;
    let t = en ? en.update(re) : /* @__PURE__ */ new Map(), [e, n] = Dt.pivot, [s, r] = Dt.piv.intake, [a, o] = Dt.piv.climber, l = (y) => new Ht().makeTranslation(0, 0, y), c = re.lift, u = { stage: l(re.stage), carriage: l(c), arm: l(c).multiply(Qr("y", [e, 0, n], re.arm)), intake: Qr("y", [s, 0, r], -re.intake), climber_arm: Qr("x", [0, a, o], re.climber - 60) }, p = new U(0, 0, 14), h = new Ht(), m = new U();
    for (let y = 0; y < bn; y++) {
      let g = Bi[y].copy(Js[y]), d = u[Dt.items[y][2]], x = t.get(y);
      x && x[0] === "m" ? g.premultiply(x[1]) : x && (x[2] && g.premultiply(Rx(...x)), x[3] && g.premultiply(new Ht().makeTranslation(x[3][0], 0, x[3][1]))), d && g.premultiply(d), re.explode && (m.copy(qd[y]), d && m.applyMatrix4(d), m.sub(p).multiplyScalar(re.explode), g.premultiply(h.makeTranslation(m.x, m.y, m.z)));
      let L = g.elements, w = y * 16;
      for (let E = 0; E < 3; E++) for (let T = 0; T < 4; T++) na[w + E * 4 + T] = L[T * 4 + E];
    }
    if (ea.needsUpdate = true, En?.place(), i) {
      Se && rr(), cn();
      return;
    }
    oh = mn([...Array(bn).keys()]), Se && rr(), zn && tr();
    let _ = [];
    if (re.intake >= ih && re.climber <= sh && _.push("The intake folds past 112\xB0 only with the climber at 60\xB0 or more. Otherwise it hits the climber horn."), en) {
      let y = en.climb(re.climber);
      _.push(`Climber rope: ${y.out < 0.05 ? "fully wound in" : y.out.toFixed(1) + " in let out"}, pulling ${y.lever.toFixed(1)} in from the pivot.`);
    }
    xt("jointNote").textContent = _.join(" ");
    for (let y of hh) xt("j_" + y[0]).value = re[y[0]], xt("o_" + y[0]).textContent = (+re[y[0]]).toFixed(y[4] < 1 ? y[4] < 0.1 ? 2 : 1 : 0) + y[5];
    cn();
  }
  function uh(i, t) {
    En?.wake(), t = Jd(t, ...Ax[i]), i === "intake" && re.climber < sh && (t = Math.min(t, ih)), i === "climber" && re.intake > ih && (t = Math.max(t, sh)), re[i] = t, is();
  }
  var rh = 0, ir = null;
  function Kd(i, t = 900, e = true) {
    let n = { ...re }, s = performance.now(), r = ++rh;
    ir = i, matchMedia("(prefers-reduced-motion: reduce)").matches && (t = 0);
    let a = () => {
      if (r !== rh) return;
      let o = t ? Math.min(1, (performance.now() - s) / t) : 1, l = o * o * (3 - 2 * o);
      for (let c in i) re[c] = o < 1 ? n[c] + (i[c] - n[c]) * l : i[c];
      is(), o < 1 ? requestAnimationFrame(a) : (ir = null, e && An(mn($n())), sa());
    };
    a();
  }
  var vl = () => {
    rh++, ir = null;
  }, Qs = [], Ml = [], ns = null, Px = () => {
    let { stage: i, carriage: t, ...e } = re;
    return { vis: qe.join(""), pose: JSON.stringify(e), cut: zn ? `${zn},${Fi},${xt("cutPos").value}` : "", aud: JSON.stringify(Ae) };
  }, Ix = (i, t) => ["vis", "pose", "cut", "aud"].every((e) => i[e] === t[e]);
  function sa() {
    if (oi || ir || En?.active) return;
    let i = Px();
    ns && !Ix(i, ns) && (Qs.push(ns), Qs.length > 200 && Qs.shift(), Ml.length = 0), ns = i, jd();
  }
  function jd() {
    xt("bUndo").disabled = !Qs.length, xt("bRedo").disabled = !Ml.length;
  }
  function Qd(i, t, e) {
    if (oi) return;
    En?.active && En.stop(), ir && (Object.assign(re, ir), vl(), is()), sa();
    let n = i.pop();
    if (!n) {
      xl(`Nothing to ${e.toLowerCase()}`);
      return;
    }
    t.push(ns);
    let s = ns, r = [];
    if (ns = n, n.vis !== s.vis) {
      r.push("hiding or showing parts");
      for (let o = 0; o < bn; o++) qe[o] = +n.vis[o];
      ra = null;
      let a = $n();
      a.length < bn && (ra = mn(a));
    }
    if (n.cut !== s.cut) {
      r.push("the section cut");
      let [a, o, l] = n.cut.split(",");
      zn = a, a && (Fi = +o, xt("cutPos").value = l);
    }
    if (n.aud !== s.aud) {
      r.push("a review note"), Ae = JSON.parse(n.aud);
      try {
        localStorage.setItem(ph, n.aud);
      } catch {
      }
      mh(), El(), xt("colour").value === "audit" && Sl();
    }
    tr(), or(), zi(), n.pose !== s.pose && (r.push("a move"), Kd(JSON.parse(n.pose), 250, false)), jd(), xl(`${e}: ${r.join(", ")}`);
  }
  var Ld = () => Qd(Qs, Ml, "Undo"), Dd = () => Qd(Ml, Qs, "Redo");
  function xl(i) {
    xt("hint")?.remove(), xt("msg").textContent = i, clearTimeout(xl.t), xl.t = setTimeout(() => {
      !oi && xt("msg").textContent === i && (xt("msg").textContent = "");
    }, 2e3);
  }
  function tf() {
    let i = qe.reduce((e, n) => e + (n !== 1), 0), t = [i && `${i.toLocaleString()} of ${bn.toLocaleString()} pieces hidden${qe.includes(2) ? " or ghosted" : ""}`, zn && "section cut on"].filter(Boolean).join(", ");
    xt("gone").hidden = !t, xt("goneT").textContent = t && t[0].toUpperCase() + t.slice(1);
  }
  var Lx = { stage: "lift", carriage: "lift", arm: "arm", intake: "intake", climber_arm: "climber" }, Dx = { lift: "Elevator", arm: "Arm", intake: "Intake", climber: "Climber" }, ta = true, oi = null, jc = (i, t, e) => {
    let n = e.clone();
    if (i === "lift") n.z += t;
    else {
      let [s, r] = i === "intake" ? Dt.piv.intake : i === "arm" ? [Dt.pivot[0], Dt.pivot[1] + re.lift] : Dt.piv.climber;
      n.applyMatrix4(i === "climber" ? Qr("x", [0, s, r], t) : Qr("y", [s, 0, r], i === "intake" ? -t : t));
    }
    return n;
  };
  function Nd(i, t) {
    let e = oi, n = e.j === "lift" ? 0.05 : 0.2, s = n === 0.05 ? 6 : 12, r = 0;
    for (let l = 0; l < 8; l++) {
      let c = sr(jc(e.j, r, e.p)), u = sr(jc(e.j, r + n, e.p)), p = (u[0] - c[0]) / n, h = (u[1] - c[1]) / n, m = Jd(((i - c[0]) * p + (t - c[1]) * h) / (p * p + h * h + 0.04), -s, s);
      if (r += m, Math.abs(m) < 1e-3) break;
    }
    if (Math.abs(r) < 1e-4) return;
    let a = re[e.j];
    uh(e.j, a + r), e.p = jc(e.j, re[e.j] - a, e.p);
    let o = e.j === "lift" ? `${re.lift.toFixed(1)} in up` : `${re[e.j].toFixed(0)}\xB0`;
    xt("msg").textContent = `${Dx[e.j]}: ${o}`;
  }
  var Ud = (i, t) => {
    if (!ta || li) return null;
    let e = yl(i, t), n = e && Lx[Dt.items[e.i][2]];
    return n ? { j: n, p: e.p, x: i, y: t } : null;
  }, ef = (i) => {
    let t = new ie();
    return t.setStyle(i, yi), [t.r, t.g, t.b];
  }, Nx = (i) => i.c, Ux = (i) => i.we == null || /not usable/.test(i.st) ? "#c9ced3" : Math.abs(i.we) <= 3 ? "#4f9d6b" : Math.abs(i.we) <= 10 ? "#e2b33c" : "#cf3f34", Fx = (i) => ({ ok: "#4f9d6b", issue: "#cf3f34" })[(Ae[i.n] || {}).v] || "#c9ced3", Ox = { mat: [], src: Object.values(er).map((i) => [i[1], i[0]]), weight: [["#4f9d6b", "Within 3%"], ["#e2b33c", "3 to 10% off"], ["#cf3f34", "Over 10% off"], ["#c9ced3", "No usable weight to compare"]], audit: [["#4f9d6b", "Looks right"], ["#cf3f34", "Issue"], ["#c9ced3", "Not reviewed"]] }, Bx = (i, t, e = xt("colour").value) => e === "mat" ? Nx(i) : e === "src" ? er[i.src][1] : e === "weight" ? Ux(i) : e === "audit" ? Fx(i) : Vd[Object.keys(nr).indexOf(t)];
  function Sl() {
    let i = xt("colour").value;
    We.multi.value = i === "mat" ? 1 : 0, fh();
    for (let e = 0; e < bn; e++) {
      let n = ef(Bx(Dt.parts[Dt.items[e][1]], Dt.items[e][2], i));
      na.set([...n, 1], e * 16 + 12);
    }
    ea.needsUpdate = true, En?.lights();
    let t = i === "group" ? Object.values(nr).map((e, n) => [Vd[n], e]) : Ox[i];
    xt("legend").replaceChildren(...t.map(([e, n]) => Ft("span", {}, Ft("i", { className: "dot", style: `background:${e}` }), n))), cn();
  }
  var Qc, Kr = new Float32Array(4);
  function yl(i, t) {
    if(Ie.pick)return Ie.pick(i,t);
    Qc ||= new Ke(1, 1, { type: fn, format: on, minFilter: Ee, magFilter: Ee });
    let e = Ve.clientWidth, n = Ve.clientHeight;
    ae.setViewOffset(e, n, i, t, 1, 1), Ie.setRenderTarget(Qc);
    let s = Ie.getClearAlpha();
    if (Ie.setClearColor(0, 0), Ie.clear(), Ie.render(eh, ae), Ie.readRenderTargetPixels(Qc, 0, 0, 1, 1, Kr), Ie.setRenderTarget(null), Ie.setClearAlpha(s), ae.clearViewOffset(), !Kr[0]) return null;
    let r = Math.round(Kr[0]) - 1, a = new $t((i + 0.5) / e * 2 - 1, 1 - (t + 0.5) / n * 2), o = new Ls();
    o.setFromCamera(a, ae);
    let l = ae.getWorldDirection(new U()), c = ae.position.clone(), u = o.ray.origin.clone().sub(c).dot(l), p = o.ray.origin.clone().addScaledVector(o.ray.direction, (Kr[2] - u) / o.ray.direction.dot(l));
    return { i: r, face: Math.round(Kr[1]), p };
  }
  var sr = (i) => {
    let t = i.clone().project(ae);
    return [(t.x + 1) / 2 * Ve.clientWidth, (1 - t.y) / 2 * Ve.clientHeight, t.z];
  };
  function zx(i, t, e) {
    let n = Dt.shapes[Dt.items[i.i][0]], s = Wd(n), r = new U(), a = ia() * 40, o = 9, l = null;
    for (let c = 0; c < n.e; c++) {
      if (r.set(s[c * 3], s[c * 3 + 1], s[c * 3 + 2]).applyMatrix4(Bi[i.i]), r.distanceTo(i.p) > a) continue;
      let u = sr(r), p = Math.hypot(u[0] - t, u[1] - e);
      p < o && (o = p, l = r.clone());
    }
    return l;
  }
  function kx(i, t, e) {
    if (e && Dt.shapes[Dt.items[e.i][0]].faces[e.face][0] !== "Plane" && e.i === we) return e;
    let n = new $t((i + 0.5) / Ve.clientWidth * 2 - 1, 1 - (t + 0.5) / Ve.clientHeight * 2), s = new Ls();
    s.setFromCamera(n, ae);
    let r = s.ray, a = ae.getWorldDirection(new U()), o = (p) => p.clone().sub(ae.position).dot(a), l = ia() * 6, c = 1e9, u = e;
    for (let p of /* @__PURE__ */ new Set([e && e.i, we >= 0 && qe[we] === 1 ? we : null])) {
      if (p == null) continue;
      let h = Dt.shapes[Dt.items[p][0]].faces;
      for (let m = 0; m < h.length; m++) {
        let _ = h[m];
        if (_[0] !== "Cylinder" || !_[5] || _[7] < 175) continue;
        let y = ci({ i: p, face: m }), g = y.d.dot(r.direction);
        if (Math.abs(g) < 0.5) continue;
        let d = y.o.clone().addScaledVector(y.d, -Math.sign(g) * y.len / 2), x = d.clone().sub(r.origin).dot(y.d) / g, L = r.origin.clone().addScaledVector(r.direction, x), w = L.distanceTo(d);
        if (w > y.r + l || e && o(L) > o(e.p) + 0.02) continue;
        let E = Math.abs(w - y.r) < l ? Math.abs(w - y.r) : y.r + l;
        E < c && (c = E, u = { i: p, face: m, p: d, hole: true });
      }
    }
    return u;
  }
  var we = -1, Se = null, nn = null, li = false;
  function ci(i) {
    let t = Dt.shapes[Dt.items[i.i][0]].faces[i.face], e = Bi[i.i], n = t[0], s = (a) => new U(...a).applyMatrix4(e), r = (a) => new U(...a).transformDirection(e);
    return n === "Plane" ? { t: n, area: t[1], o: s(t[2]), d: r(t[3]) } : n === "Cylinder" ? { t: n, area: t[1], o: s(t[2]), d: r(t[3]), r: t[4], hole: t[5], len: t[6], ang: t[7] } : n === "Cone" ? { t: n, area: t[1], o: s(t[2]), d: r(t[3]), cone: t[4] } : n === "Torus" ? { t: n, area: t[1], R: t[4], r: t[5] } : n === "Sphere" ? { t: n, area: t[1], r: t[3] } : { t: n, area: t[1], teeth: t[3] };
  }
  var Vx = (i) => {
    let t = Math.round(i * 64);
    if (!t || Math.abs(i - t / 64) > 6e-4) return "";
    let e = t, n = 64;
    for (; e % 2 === 0 && n > 1; ) e /= 2, n /= 2;
    let s = Math.floor(e / n), r = e % n;
    return `${s || ""}${s && r ? " " : ""}${r ? r + "/" + n : ""} in`;
  };
  function Gx(i) {
    if (i.t === "Belt") return ["HTD-5 belt, 18 mm wide", `${en.info.belt.toFixed(1)} in long, ${i.teeth} teeth, both ends clamped to the carriage`];
    if (i.t === "Rope") return ["Winch rope", "winds on the spool, runs round idler P614 and over guide P613-R2. How it ties off is inferred"];
    if (i.t === "Cylinder") {
      let t = i.ang > 359, e = t || i.ang > 175 && i.hole;
      return [e ? `\xD8 ${ai(i.r * 2)} in` : `R ${ai(i.r)} in`, [`${t ? i.hole ? "Hole" : "Round outside" : (i.hole ? "Inside" : "Outside") + ` arc, ${i.ang.toFixed(0)}\xB0`}, ${ai(i.len)} in long`, `${((e ? 2 : 1) * i.r * 25.4).toFixed(2)} mm`, Vx((e ? 2 : 1) * i.r)].filter(Boolean).join(" \xB7 ")];
    }
    return i.t === "Plane" ? ["Flat face", `${i.area.toFixed(3)} sq in`] : i.t === "Cone" ? [`${i.cone.toFixed(1)}\xB0 cone`, "included angle, such as a countersink or chamfer"] : i.t === "Torus" ? [`R ${ai(i.r)} in round`, `swept on a ${ai(i.R)} in radius`] : i.t === "Sphere" ? [`R ${ai(i.r)} in sphere`, ""] : ["Freeform face", `${i.area.toFixed(3)} sq in`];
  }
  function dh(i, t) {
    let e = [], n = Math.min(1, Math.abs(i.d && t.d ? i.d.dot(t.d) : 0)), s = n > 0.999995, r = t.o && i.o ? t.o.clone().sub(i.o) : null;
    if (i.t === "Plane" && t.t === "Plane") e.push(s ? ["Between the faces", Ks(Math.abs(r.dot(i.d)))] : ["Angle", `${(Math.acos(n) * 180 / Math.PI).toFixed(2)}\xB0`]);
    else if (i.t === "Cylinder" && t.t === "Cylinder") if (s) e.push(["Centre to centre", Ks(r.addScaledVector(i.d, -r.dot(i.d)).length())]);
    else {
      let a = i.d.clone().cross(t.d);
      e.push(["Angle between axes", `${(Math.acos(n) * 180 / Math.PI).toFixed(2)}\xB0`], ["Closest axis distance", Ks(Math.abs(r.dot(a.normalize())))]);
    }
    else if (i.t && t.t && [i.t, t.t].sort().join() === "Cylinder,Plane") {
      let a = i.t === "Plane" ? i : t, o = i.t === "Plane" ? t : i;
      Math.abs(a.d.dot(o.d)) < 3e-3 ? e.push(["Centre to face", Ks(Math.abs(o.o.clone().sub(a.o).dot(a.d)))]) : s && e.push(["Axis is square to the face", ""]);
    }
    return e;
  }
  function rr() {
    Se = nn = null, We.selA.value.set(-1, -1), We.selB.value.set(-1, -1), oa();
  }
  function oa() {
    let i = xt("meas"), t = [Ft("h2", {}, li ? "Measure" : "Clicked face")];
    Se || t.push(Ft("p", { className: "sub", style: "margin:0" }, li ? "Click two holes, faces or corners. A click in a hole takes its centre, and other points snap to true edges." : "Click any hole, edge radius or face to read its exact size."));
    for (let e of [Se, nn]) if (e) {
      let [n, s] = Gx(ci(e));
      t.push(Ft("div", { className: "big" }, n), Ft("div", { className: "sub" }, `${Dt.items[e.i][3]} \xB7 ${s}`));
    }
    if (Se && nn) {
      let e = nn.p.clone().sub(Se.p), n = Ft("dl", { style: "margin-top:8px" });
      for (let [s, r] of [...dh(ci(Se), ci(nn)), ["Point to point", Ks(e.length())], ["Along X, Y, Z", [e.x, e.y, e.z].map(ai).join(", ") + " in"]]) n.append(Ft("dt", {}, s), Ft("dd", {}, r));
      t.push(n);
    }
    Se && t.push(Ft("div", { className: "wrap" }, Ft("button", { onclick: () => {
      rr(), cn();
    } }, "Clear"))), i.replaceChildren(...t), nf();
  }
  var bl = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  bl.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none";
  bl.innerHTML = '<line stroke="#12304f" stroke-width="2"/><circle r="4" fill="#ff851f" stroke="#fff"/><circle r="4" fill="#409aff" stroke="#fff"/>';
  xt("tip").before(bl);
  function nf() {
    let [i, t, e] = bl.children, n = (u, p) => u.style.display = p ? "" : "none", s = li && Se, r = s && nn;
    if (n(i, r), n(t, s), n(e, r), xt("tip").style.display = r ? "block" : "none", !s) return;
    let a = sr(Se.p);
    if (t.setAttribute("cx", a[0]), t.setAttribute("cy", a[1]), !r) return;
    let o = sr(nn.p);
    e.setAttribute("cx", o[0]), e.setAttribute("cy", o[1]), i.setAttribute("x1", a[0]), i.setAttribute("y1", a[1]), i.setAttribute("x2", o[0]), i.setAttribute("y2", o[1]);
    let l = xt("tip"), c = dh(ci(Se), ci(nn))[0];
    l.textContent = c && c[1] ? `${c[0]}: ${c[1]}` : Ks(Se.p.distanceTo(nn.p)), l.style.left = (a[0] + o[0]) / 2 + "px", l.style.top = (a[1] + o[1]) / 2 + "px";
  }
  var zn = "", Fi = 1, Hx = { X: [1, 0, 0], Y: [0, 1, 0], Z: [0, 0, 1] };
  function tr() {
    let i = xt("cutPos");
    if (!zn) We.clip.value.set(0, 0, 0, 0), xt("cutO").textContent = "Off", i.disabled = true;
    else {
      i.disabled = false;
      let t = "XYZ".indexOf(zn), e = ra || oh, n = e.min.getComponent(t), s = e.max.getComponent(t), r = n - 0.01 + (s - n + 0.02) * i.value, a = Hx[zn];
      We.clip.value.set(a[0] * Fi, a[1] * Fi, a[2] * Fi, r * Fi), xt("cutO").textContent = r.toFixed(2) + " in";
    }
    [...xt("axes").children].forEach((t) => t.setAttribute("aria-pressed", t.dataset.a === zn)), tf(), cn();
  }
  var ra = null, ml = true, Zn = null, Fd = {}, wl = (i) => Dt.items.flatMap((t, e) => t[1] === i ? [e] : []);
  function Tl(i) {
    for (let e = 0; e < bn; e++) qe[e] = i(e);
    ra = null;
    let t = $n();
    t.length < bn && (ra = mn(t)), tr(), or(), zi();
  }
  function ar(i, t, e) {
    we = i, fh(), Zn = i < 0 ? null : Dt.items[i][1], e || (rr(), i >= 0 && t != null && (Se = t, We.selA.value.set(Se.i, Se.face), oa())), El(), of(), cn();
  }
  var fh = () => We.selItem.value = we >= 0 && xt("colour").value === "mat" && $n().some((i) => i !== we) ? we : -1;
  function sf(i) {
    if (we < 0) return;
    let t = Se && Se.i === we && ci(Se), e = ae.position.clone().sub(Le.target).normalize(), n = Dt.shapes[Dt.items[we][0]].bb, s = [0, 1, 2].map((o) => n[o + 3] - n[o]), r = s.indexOf(Math.min(...s)), a = null;
    i && t && t.t === "Plane" ? a = t.d.clone() : (i || s[r] < 0.4 * [...s].sort((o, l) => o - l)[1]) && (a = new U().setComponent(r, 1).transformDirection(Bi[we]), a.dot(e) < 0 && a.negate()), a && (i ? a.add(new U(-1e-4, 0, 0)) : a.lerp(e, 0.22)), An(mn([we]), a ? a.toArray() : null);
  }
  var aa = (i = 0) => {
    if (we < 0) return;
    let t = Zn;
    Tl((e) => Dt.items[e][1] === t && (i || e === we) ? 1 : i), sf(false);
  };
  function Od(i, t) {
    let e = wl(i).filter((n) => !t || Dt.items[n][2] === t);
    ar(e.find((n) => qe[n] === 1) ?? e[0]);
  }
  function rf(i) {
    let t = /* @__PURE__ */ new Map();
    i.faces.forEach((n, s) => {
      if (n[0] !== "Cylinder" || !n[5]) return;
      let [r, a, o] = [n[2], n[3], n[4]], l = a.findIndex((y) => Math.abs(y) > 0.5), c = Math.sign(a[l]), u = a.map((y) => y * c), p = r[0] * u[0] + r[1] * u[1] + r[2] * u[2], h = r.map((y, g) => (y - u[g] * p).toFixed(2)), m = [o.toFixed(3), ...h, ...u.map((y) => y.toFixed(2))].join().replace(/-0\.00\b/g, "0.00"), _ = t.get(m) || { r: o, a: 0, k: s };
      _.a += n[7], t.set(m, _);
    });
    let e = /* @__PURE__ */ new Map();
    for (let n of t.values()) if (n.a > 355) {
      let s = (n.r * 2).toFixed(3);
      (e.get(s) || e.set(s, []).get(s)).push(n.k);
    }
    return [...e].sort((n, s) => n[0] - s[0]);
  }
  function El() {
    let i = xt("info");
    if (we < 0) {
      i.replaceChildren(Ft("h3", {}, "Nothing selected"), Ft("p", { className: "sub", style: "margin:4px 0 0" }, Ui ? "Click a part in the model or the list." : "Click a part in the model or the list. Next to review isolates each custom part in turn and opens its drawing."));
      return;
    }
    let t = Dt.items[we], e = Dt.parts[Zn], n = Dt.shapes[t[0]], s = wl(Zn), r = Ae[e.n] || {}, a = Ft("dl", { style: "margin-top:8px" }), o = (h, m) => m !== "" && m != null && a.append(Ft("dt", {}, h), Ft("dd", {}, m)), l = [n.bb[3] - n.bb[0], n.bb[4] - n.bb[1], n.bb[5] - n.bb[2]].sort((h, m) => m - h);
    o("Source", Ft("span", {}, Ft("i", { className: "dot", style: `display:inline-block;margin-right:5px;background:${er[e.src][1]}` }), er[e.src][0])), o("Material", e.mat), o("In", nr[t[2]]), o("On the robot", `${s.length} placed${e.listed !== "" ? `, ${e.listed} listed` : ""}`), o("Size", l.map(ai).join(" \xD7 ") + " in"), o("Volume", n.vol.toFixed(3) + " cu in"), e.w && o("Sheet weight", `${e.w} lb` + (e.we == null ? "" : /not usable/.test(e.st) ? " (not a usable check)" : `, model ${e.we > 0 ? "+" : ""}${e.we}%`)), n.skipped && o("Mesh", "One faulty face could not be drawn"), n.solids !== 1 && o("Solids", n.solids);
    let c = [Ft("h3", {}, t[3]), Ft("div", { className: "sub" }, e.title || (e.custom ? "No title found" : "Bought part")), a], u = rf(n);
    u.length && c.push(Ft("div", { style: "margin-top:8px" }, Ft("div", { className: "sub" }, "Round holes in this piece. Holes in line with each other count once. Click to step through."), Ft("div", { className: "holes", style: "margin-top:3px" }, ...u.slice(0, 24).map(([h, m]) => Ft("button", { onclick: () => ah(h, m) }, `${m.length}\xD7 \xD8${h.replace(/^0/, "")}`))))), c.push(Ft("div", { className: "wrap" }, Ft("button", { onclick: () => aa() }, "Isolate"), Ft("button", { onclick: () => aa(2) }, "Ghost the rest"), Ft("button", { onclick: af }, "Hide"), Ft("button", { onclick: () => An(mn([we])) }, "Zoom to it"), Ft("button", { onclick: () => sf(true), title: "Uses the clicked flat face if there is one" }, "Look square at it")));
    let p = Ft("div", { className: "wrap" });
    e.page && p.append(Ft("button", { onclick: () => Oi(e.page, `${e.n} drawing, page ${e.page}`) }, "Open its drawing"));
    for (let [h, m] of e.used) m && p.append(Ft("button", { onclick: () => Oi(m, `Assembly sheet ${h}, page ${m}`) }, `Sheet ${h}`));
    if (p.children.length && c.push(p), Ui || c.push(Ft("h2", { style: "margin:14px 0 6px" }, "My verdict"), Ft("div", { className: "set" }, ...[["ok", "Looks right"], ["issue", "Issue"], ["", "Not reviewed"]].map(([h, m]) => Ft("button", { className: "v", "data-v": h, "aria-pressed": (r.v || "") === h, onclick: () => {
      Bd(e.n, { v: h }), El();
    } }, m))), Ft("textarea", { placeholder: "What did you notice?", value: r.note || "", "aria-label": "Note", oninput: (h) => Bd(e.n, { note: h.target.value }) })), e.notes.length || e.cl.length) {
      c.push(Ft("h2", { style: "margin:12px 0 2px" }, "Already known"));
      for (let [h, m] of e.notes) c.push(Ft("p", { className: "note" }, m.length > 330 && /^21 custom/.test(m) ? "2056 published no drawing for this part. Its shape was worked out from assembly views and the parts it meets." : m.replace(/`/g, "")));
      e.cl.length && c.push(Ft("p", { className: "note" }, "Overlaps found by the clash check, at rest or in travel: " + e.cl.map((h) => `${h[0]} (${h[1].toFixed(3)} cu in${h[2] > 1 ? `, ${h[2]} places` : ""})`).join(", ") + ". Screws in tapped holes and pressed inserts overlap on purpose."));
    }
    i.replaceChildren(...c), xt("right").scrollTop = 0;
  }
  function ah(i, t) {
    let e = Fd[i] = ((Fd[i] ?? -1) + 1) % t.length, n = { i: we, face: t[e] }, s = ci(n);
    n.p = s.o.clone(), Se = n, nn = null, We.selA.value.set(n.i, n.face), We.selB.value.set(-1, -1);
    let r = Math.max(0.5, s.r * 6), a = ae.position.clone().sub(Le.target).normalize(), o = s.d.clone().multiplyScalar(s.d.dot(a) < 0 ? -1 : 1).lerp(a, 0.3);
    An(new je().setFromCenterAndSize(s.o, new U(r, r, r)), o.toArray()), oa(), xt("msg").textContent = `\xD8${i.replace(/^0/, "")} hole ${e + 1} of ${t.length}`, clearTimeout(ah.t), ah.t = setTimeout(() => xt("msg").textContent = "", 2500);
  }
  function af() {
    we < 0 || (qe[we] = 0, ar(-1), or(), zi());
  }
  var ph = "lightning-2056-audit", Ae = {};
  try {
    Ae = JSON.parse(localStorage.getItem(ph)) || {};
  } catch {
  }
  function Bd(i, t) {
    Ae[i] = { ...Ae[i], ...t, t: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10) }, !Ae[i].v && !Ae[i].note && delete Ae[i];
    try {
      localStorage.setItem(ph, JSON.stringify(Ae));
    } catch {
      xt("msg").textContent = "This browser is not letting the page save. Export your review before closing.";
    }
    "v" in t && (zi(), xt("colour").value === "audit" && Sl()), mh();
  }
  function mh() {
    if (Ui) return;
    let i = Dt.parts.filter((n) => n.custom), t = i.filter((n) => (Ae[n.n] || {}).v), e = Object.values(Ae).filter((n) => n.v === "issue").length;
    xt("prog").textContent = `${t.length} of ${i.length} custom parts reviewed, ${e} marked as an issue`;
  }
  function zd() {
    let i = ["# 2056 Lightning model review", "", `Model built ${Dt.built}. Exported ${(/* @__PURE__ */ new Date()).toLocaleString()}.`];
    for (let [t, e] of [["issue", "Issues"], ["", "Notes without a verdict"], ["ok", "Looks right"]]) {
      let n = Dt.parts.filter((s) => Ae[s.n] && (Ae[s.n].v || "") === t);
      if (n.length) {
        i.push("", `## ${e}`, "");
        for (let s of n) i.push(`- **${s.n}**${s.title ? ` ${s.title}` : ""}${s.page ? ` (drawing page ${s.page})` : ""}${Ae[s.n].note ? `: ${Ae[s.n].note.replace(/\s*\n\s*/g, " ")}` : ""}`);
      }
    }
    return i.join(`
`) + `
`;
  }
  var Zs = /* @__PURE__ */ new Set(), th = [];
  function zi() {
    let i = xt("q").value.trim().toLowerCase(), t = xt("filter").value, e = {}, n = (r) => (!i || (r.n + " " + r.title).toLowerCase().includes(i)) && { all: true, custom: r.custom, bought: !r.custom, inferred: r.src === "inferred", weight: r.we != null && Math.abs(r.we) > 3 && !/not usable/.test(r.st), todo: r.custom && !(Ae[r.n] || {}).v, issue: (Ae[r.n] || {}).v === "issue" }[t];
    Dt.items.forEach((r, a) => {
      n(Dt.parts[r[1]]) && ((e[r[2]] ||= /* @__PURE__ */ new Map()).get(r[1]) || e[r[2]].set(r[1], []).get(r[1])).push(a);
    });
    let s = [];
    th = [];
    for (let r of Object.keys(nr)) {
      if (!e[r]) continue;
      let a = Dt.items.flatMap((u, p) => u[2] === r ? [p] : []), o = a.some((u) => qe[u] === 1), l = (u, p) => {
        for (let h of u) qe[h] = p ? 0 : 1;
        or(), zi();
      };
      s.push(Ft("div", { className: "grp" }, Ft("button", { className: "name", "aria-expanded": !Zs.has(r), onclick: () => {
        Zs.has(r) ? Zs.delete(r) : Zs.add(r), zi();
      } }, `${Zs.has(r) ? "\u25B8" : "\u25BE"} ${nr[r]}`), Ft("button", { className: "eye", title: "Show only this assembly", onclick: () => {
        Tl((u) => Dt.items[u][2] === r ? 1 : 0), An(mn(a));
      } }, "Only"), Ft("button", { className: "eye", onclick: () => l(a, o) }, o ? "Hide" : "Show")));
      let c = [...e[r]].sort((u, p) => Dt.parts[u[0]].n.localeCompare(Dt.parts[p[0]].n, "en", { numeric: true }));
      for (let [u] of c) th.includes(u) || th.push(u);
      if (!Zs.has(r)) for (let [u, p] of c) {
        let h = Dt.parts[u], m = (Ae[h.n] || {}).v, _ = p.some((g) => qe[g] === 1), y = Ft("div", { className: "row" + (_ ? "" : " off") }, Ft("i", { className: "dot", style: `background:${er[h.src][1]}`, title: er[h.src][0] }), Ft("button", { className: "pick", title: h.title || h.n, onclick: () => Od(u, r), ondblclick: () => {
          Od(u, r), An(mn([we]));
        } }, Ft("b", {}, h.n), Ft("span", {}, (p.length > 1 ? `\xD7${p.length} ` : "") + h.title)), Ft("i", { className: "mk " + (m || "") }, m === "ok" ? "\u2713" : m === "issue" ? "!" : ""), Ft("button", { className: "eye", onclick: () => l(p, _) }, _ ? "Hide" : "Show"));
        y.dataset.p = u, y.dataset.g = r, s.push(y);
      }
    }
    s.length || s.push(Ft("p", { className: "pad sub" }, "No parts match.")), xt("tree").replaceChildren(...s), of();
  }
  function of() {
    let i;
    for (let t of xt("tree").querySelectorAll(".row")) {
      let e = Zn != null && +t.dataset.p === Zn;
      t.classList.toggle("on", e), e && (!i || t.dataset.g === Dt.items[we][2]) && (i = t);
    }
    if (i) {
      let t = i.getBoundingClientRect(), e = xt("tree").getBoundingClientRect();
      (t.top < e.top + 30 || t.bottom > e.bottom) && i.scrollIntoView({ block: "center" });
    }
  }
  function kd() {
    let i = [...new Set(Object.keys(nr).flatMap((s) => Dt.items.flatMap((r) => r[2] === s && Dt.parts[r[1]].custom ? [r[1]] : [])))], t = i.indexOf(Zn), e = [...i.slice(t + 1), ...i.slice(0, t + 1)].find((s) => !(Ae[Dt.parts[s].n] || {}).v && s !== Zn);
    if (e == null) {
      xt("msg").textContent = "Every custom part has a verdict.";
      return;
    }
    ar(wl(e)[0]), aa();
    let n = Dt.parts[e];
    if (n.page) Oi(n.page, `${n.n} drawing, page ${n.page}`);
    else if (n.used.some((s) => s[1])) {
      let s = n.used.find((r) => r[1]);
      Oi(s[1], `${n.n} has no drawing. Assembly sheet ${s[0]}, page ${s[1]}`);
    } else Oi(0);
  }
  var ke = { x: 0, y: 0, k: 1 }, Bn = xt("sheetI"), gh = () => Bn.style.transform = `translate(${ke.x}px,${ke.y}px) scale(${ke.k})`, _h = () => {
    let i = xt("sheetBox");
    Bn.naturalWidth && (ke.k = Math.min(i.clientWidth / Bn.naturalWidth, i.clientHeight / Bn.naturalHeight), ke.x = (i.clientWidth - Bn.naturalWidth * ke.k) / 2, ke.y = (i.clientHeight - Bn.naturalHeight * ke.k) / 2, gh());
  };
  function Oi(i, t) {
    let e = xt("sheet").classList.contains("on");
    xt("sheet").classList.toggle("on", !!i), e !== !!i && (lh(), $n().length < bn && An(mn($n()))), i && (xt("sheetT").textContent = t, xt("sheetErr").style.display = "none", Bn.alt = t, Bn.src = `../render/drawings/p${String(i).padStart(3, "0")}.png`, Bn.complete && _h());
  }
  Bn.onload = _h;
  Bn.onerror = () => xt("sheetErr").style.display = "grid";
  xt("sheetBox").onwheel = (i) => {
    i.preventDefault();
    let t = xt("sheetBox").getBoundingClientRect(), e = i.clientX - t.left, n = i.clientY - t.top, s = Math.exp(-i.deltaY * 15e-4), r = zs.clamp(ke.k * s, 0.1, 8), a = r / ke.k;
    ke.x = e - (e - ke.x) * a, ke.y = n - (n - ke.y) * a, ke.k = r, gh();
  };
  xt("sheetBox").onpointerdown = (i) => {
    xt("sheetBox").setPointerCapture(i.pointerId);
    let t = [i.clientX - ke.x, i.clientY - ke.y];
    xt("sheetBox").onpointermove = (e) => {
      ke.x = e.clientX - t[0], ke.y = e.clientY - t[1], gh();
    }, xt("sheetBox").onpointerup = xt("sheetBox").onpointercancel = () => xt("sheetBox").onpointermove = null;
  };
  function Wx(i, t) {
    let e = null, n = null, s = false, r = false, a = 0, o = null, l = (u) => {
      let p = i.getBoundingClientRect();
      return [u.clientX - p.left, u.clientY - p.top];
    }, c = () => {
      oi = null, e = null, o = null, i.style.cursor = "", clearTimeout(c.t), c.t = setTimeout(() => {
        oi || (xt("msg").textContent = "");
      }, 1500);
    };
    Ve.addEventListener("pointerdown", (u) => {
      if (u.target !== i || r) return;
      if (e !== null) {
        let _ = n;
        c(), u.pointerType === "touch" && (r = true, i.dispatchEvent(new PointerEvent("pointerdown", { pointerId: _.id, pointerType: "touch", clientX: _.cx, clientY: _.cy, button: 0, buttons: 1, bubbles: true })), r = false);
        return;
      }
      if (u.button || u.ctrlKey || u.metaKey || u.shiftKey) return;
      let [p, h] = l(u), m = Ud(p, h);
      if (m) {
        u.stopPropagation(), vl(), e = u.pointerId, n = { id: e, x: p, y: h, cx: u.clientX, cy: u.clientY }, s = false, oi = m;
        try {
          i.setPointerCapture(e);
        } catch {
        }
        i.style.cursor = "grabbing";
      }
    }, true), i.addEventListener("pointermove", (u) => {
      let [p, h] = l(u);
      if (e !== null) {
        if (u.pointerId !== e || (n.cx = u.clientX, n.cy = u.clientY, !s && Math.hypot(p - n.x, h - n.y) < 4)) return;
        s || (s = true, re.explode && (re.explode = 0, is()), xt("hint")?.remove()), o || requestAnimationFrame(() => {
          oi && o && Nd(...o), o = null;
        }), o = [p, h];
        return;
      }
      if (u.buttons || u.pointerType === "touch" || !ta) return;
      let m = ++a;
      requestAnimationFrame(() => {
        m === a && e === null && (i.style.cursor = Ud(p, h) ? "grab" : "");
      });
    }), i.addEventListener("pointerup", (u) => {
      if (u.pointerId !== e) return;
      oi && s && Nd(...l(u));
      let p = s;
      c(), p || t(...l(u));
    }), i.addEventListener("pointercancel", (u) => {
      u.pointerId === e && c();
    });
  }
  function Xx() {
    xt("views").append(...Object.keys(_l).map((l) => Ft("button", { onclick: () => An(mn($n()), _l[l]) }, l)), Ft("button", { title: "F", onclick: () => An(mn($n())) }, "Fit")), xt("axes").append(...[["", "Off"], ["X", "Front/rear"], ["Y", "Side"], ["Z", "Height"]].map(([l, c]) => Ft("button", { "data-a": l, onclick: () => {
      zn = l, tr();
    } }, c)), Ft("button", { onclick: () => {
      Fi = -Fi, tr();
    } }, "Flip")), xt("cutPos").oninput = tr, xt("joints").append(...hh.map(([l, c, u, p, h]) => Ft("div", { className: "sl" }, Ft("label", { htmlFor: "j_" + l }, c), Ft("input", { id: "j_" + l, type: "range", min: u, max: p, step: h, value: re[l], oninput: (m) => {
      vl(), uh(l, +m.target.value);
    } }), Ft("output", { id: "o_" + l })))), xt("poses").append(...Object.entries(Cx).map(([l, c]) => Ft("button", { onclick: () => {
      En?.stop(), Kd({ lift: 0, arm: 0, intake: 0, climber: 60, explode: 0, ...c });
    } }, l)));
    let i = (l) => {
      li = l, xt("bMeasure").setAttribute("aria-pressed", l), rr(), cn();
    }, t = () => {
      ml = !ml, xt("bEdges").setAttribute("aria-pressed", ml), or();
    }, e = () => {
      zn = "", Tl(() => 1);
    }, n = () => {
      ta = !ta, xt("bGrab").setAttribute("aria-pressed", ta), xt("hint")?.remove(), Ie.domElement.style.cursor = "";
    };
    xt("bGrab").onclick = n, xt("bEdges").onclick = t, xt("bOrtho").onclick = () => Id(ae === Sn), xt("bMeasure").onclick = () => i(!li), xt("bAll").onclick = xt("goneB").onclick = e, xt("bUndo").onclick = Ld, xt("bRedo").onclick = Dd;
    for (let l of ["click", "pointerup", "change", "keyup"]) addEventListener(l, (c) => {
      l === "keyup" && /TEXTAREA|INPUT/.test(c.target.tagName) && c.target.type !== "range" || setTimeout(sa);
    });
    xt("colour").onchange = Sl, xt("q").oninput = xt("filter").onchange = zi, Ui || (xt("next").onclick = kd), xt("sheetX").onclick = () => Oi(0), xt("sheetFit").onclick = _h, Ui || (xt("exp").onclick = () => {
      let l = Ft("a", { href: URL.createObjectURL(new Blob([zd()], { type: "text/markdown" })), download: "lightning-review.md" });
      l.click(), setTimeout(() => URL.revokeObjectURL(l.href), 5e3);
    }), Ui || (xt("copy").onclick = async () => {
      try {
        await navigator.clipboard.writeText(zd()), xt("copy").textContent = "Copied";
      } catch {
        xt("copy").textContent = "Copy was blocked";
      }
      setTimeout(() => xt("copy").textContent = "Copy", 1800);
    }), Ui || xt("known").append(...Dt.notes.filter((l) => /Inferred|Corners|Left out|Conflicts/.test(l[0])).map((l) => Ft("p", { className: "note" }, l[1].replace(/`/g, "")))), xt("built").textContent = `Model built ${Dt.built}. ${Dt.items.length} pieces, ${Hd} distinct shapes. Units are inches.`;
    let s = null, r = Ie.domElement;
    r.addEventListener("pointerdown", (l) => s = [l.clientX, l.clientY, l.button]), Wx(r, (l, c) => o(l, c));
    let a = (l) => {
      let c = r.getBoundingClientRect();
      return [l.clientX - c.left, l.clientY - c.top];
    };
    r.addEventListener("pointerup", (l) => {
      let c = s;
      s = null, !(!c || c[2] !== 0 || Math.hypot(l.clientX - c[0], l.clientY - c[1]) > 4) && o(...a(l));
    });
    let o = (l, c) => {
      let u = kx(l, c, yl(l, c));
      if (li) {
        if (!u) return;
        let p = !u.hole && zx(u, l, c);
        p && (u.p = p), !Se || nn ? (Se = u, nn = null) : nn = u, We.selA.value.set(Se.i, Se.face), nn ? We.selB.value.set(nn.i, nn.face) : We.selB.value.set(-1, -1), oa(), cn();
      } else ar(u ? u.i : -1, u);
    };
    r.addEventListener("dblclick", (l) => {
      let c = yl(...a(l));
      if (c) {
        let u = c.p.clone().sub(Le.target);
        Le.target.copy(c.p), ae.position.add(u), Le.update(), cn();
      }
    }), addEventListener("keydown", (l) => {
      let c = /INPUT|TEXTAREA|SELECT/.test(l.target.tagName) && l.target.type !== "range", u = l.key.toLowerCase();
      if ((l.ctrlKey || l.metaKey) && !l.altKey && !c && (u === "z" || u === "y")) {
        l.preventDefault(), u === "y" || l.shiftKey ? Dd() : Ld();
        return;
      }
      if (l.ctrlKey || l.metaKey || l.altKey || /INPUT|TEXTAREA|SELECT/.test(l.target.tagName) && l.target.type !== "range") return;
      let p = l.key.toLowerCase(), h = Zn != null && Dt.parts[Zn], m = { f: () => An(mn($n())), i: () => aa(), g: () => aa(2), h: af, a: e, v: n, m: () => i(!li), e: t, o: () => Id(ae === Sn), n: () => Ui || kd(), d: () => xt("sheet").classList.contains("on") ? Oi(0) : h && h.page && Oi(h.page, `${h.n} drawing, page ${h.page}`), escape: () => {
        li && Se ? (rr(), cn()) : ar(-1);
      } }[p];
      m && (l.preventDefault(), m());
    });
  }
  (async () => {
    try {
      await bx(), xt("loadT").textContent = "Preparing the view", await new Promise((i) => setTimeout(i, 30)), Ex(), Xx(), en?.drive && xt("run") && (En = Cd({ M: Dt, el: Ft, $: xt, pose: re, applyPose: is, curM: Bi, scene: gl, solidMat: { fragmentShader: Gd.solid.fragmentShader.replace(Yd, "const vec3 vL=vec3(0.); ") }, U: We, mech: en, state: qe, texData: na, tex: ea, draw: cn, sync: or, tree: zi, commit: sa, stopGlide: vl })), is(), Sl(), mh(), El(), oa(), Tl(() => 1), lh(), An(mn($n()), _l.Corner), sa(), xt("load").remove(), window.LV = { buf: On, get run() {
        return En;
      }, DIR: _l, frame: An, mech: en, applyPose: is, setJoint: uh, bb: mn, M: Dt, state: qe, pose: re, pick: yl, geo: ci, relate: dh, select: ar, itemsOf: wl, holes: rf, curM: Bi, get cam() {
        return ae;
      }, get sel() {
        return we;
      }, scr: sr, R: Ie };
      window.dispatchEvent(new Event("lightning-ready"));
    } catch (i) {
      console.error(i), xt("loadT").textContent = "The model could not load. " + i.message, xt("loadP").remove();
    }
  })();
})();
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
