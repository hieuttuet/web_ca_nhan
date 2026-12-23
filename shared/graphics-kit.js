// GraphicsKit: nâng cấp đồ họa chung cho template Three.js r128
// - roundBoxes(): bo tròn cạnh mọi BoxGeometry (không truyền số segment)
// - envLight(): ánh sáng môi trường (IBL) dựng từ bầu trời gradient + các "softbox"
// - rim(): viền sáng fresnel cho MeshStandardMaterial
// - gradePass(): hậu kỳ màu (tương phản, ấm/lạnh, vignette, hạt phim)
// - scaleLights(): cân lại đèn của template khi đã có IBL
// - post(): bloom + hậu kỳ màu, tự hạ chất lượng khi máy chậm (cần nạp EffectComposer/UnrealBloomPass)
(function () {
  const T = () => window.THREE;

  // Bo cạnh: đặt các hàng đỉnh sát mép rồi chiếu lên mặt cong bán kính r
  function roundBoxes(opts = {}) {
    const THREE = T();
    if (!THREE || THREE.BoxGeometry.__rounded) return;
    const ratio = opts.ratio || 0.16;
    const maxR = opts.max || 0.06;
    const Base = THREE.BoxGeometry;
    class RoundedBoxGeometry extends Base {
      constructor(w = 1, h = 1, d = 1, ws, hs, ds) {
        const auto = ws === undefined && hs === undefined && ds === undefined;
        super(w, h, d, auto ? 4 : ws, auto ? 4 : hs, auto ? 4 : ds);
        const r = Math.min(maxR, Math.min(w, h, d) * ratio);
        if (auto && r > 0.002) shape(this, [w / 2, h / 2, d / 2], r);
      }
    }
    RoundedBoxGeometry.__rounded = true;
    THREE.BoxGeometry = RoundedBoxGeometry;
  }
  function shape(geo, half, r) {
    const pos = geo.attributes.position;
    const nor = geo.attributes.normal;
    const uv = geo.attributes.uv;
    const map = (v, hh) => {
      // lưới đều -hh..hh (5 hàng) -> -hh, -(hh-r), 0, hh-r, hh
      const u = v / hh;
      const a = Math.abs(u);
      const m = a <= 0.5 ? (a / 0.5) * (hh - r) : hh - r + ((a - 0.5) / 0.5) * r;
      return Math.sign(u) * m;
    };
    const p = [0, 0, 0];
    const q = [0, 0, 0];
    // UV: mỗi mặt có 25 đỉnh liên tiếp; giữ UV tỉ lệ theo vị trí mới để ảnh dán không méo
    const per = 25;
    for (let f = 0; f < pos.count / per; f++) {
      const s = f * per;
      const orig = [];
      for (let k = 0; k < per; k++) orig.push([pos.getX(s + k), pos.getY(s + k), pos.getZ(s + k)]);
      // trục u: trục thay đổi giữa đỉnh 0 và 1; trục v: giữa đỉnh 0 và 5
      const axU = [0, 1, 2].find((a) => Math.abs(orig[1][a] - orig[0][a]) > 1e-6);
      const axV = [0, 1, 2].find((a) => Math.abs(orig[5][a] - orig[0][a]) > 1e-6);
      const du = Math.sign((uv.getX(s + 1) - uv.getX(s)) * (orig[1][axU] - orig[0][axU]));
      const dv = Math.sign((uv.getY(s + 5) - uv.getY(s)) * (orig[5][axV] - orig[0][axV]));
      for (let k = 0; k < per; k++) {
        const i = s + k;
        for (let a = 0; a < 3; a++) p[a] = map(orig[k][a], half[a]);
        if (axU !== undefined) uv.setX(i, du > 0 ? (p[axU] + half[axU]) / (2 * half[axU]) : (half[axU] - p[axU]) / (2 * half[axU]));
        if (axV !== undefined) uv.setY(i, dv > 0 ? (p[axV] + half[axV]) / (2 * half[axV]) : (half[axV] - p[axV]) / (2 * half[axV]));
        for (let a = 0; a < 3; a++) q[a] = Math.max(-(half[a] - r), Math.min(half[a] - r, p[a]));
        let nx = p[0] - q[0], ny = p[1] - q[1], nz = p[2] - q[2];
        const len = Math.hypot(nx, ny, nz);
        if (len > 1e-6) {
          nx /= len; ny /= len; nz /= len;
          pos.setXYZ(i, q[0] + nx * r, q[1] + ny * r, q[2] + nz * r);
          nor.setXYZ(i, nx, ny, nz);
        } else {
          pos.setXYZ(i, p[0], p[1], p[2]);
        }
      }
    }
    pos.needsUpdate = true;
    nor.needsUpdate = true;
    uv.needsUpdate = true;
  }

  // IBL: bầu trời gradient + vài tấm sáng, nén qua PMREM rồi gán scene.environment
  function envLight(renderer, scene, o = {}) {
    const THREE = T();
    const lin = (hex, k = 1) => new THREE.Color(hex).convertSRGBToLinear().multiplyScalar(k);
    const env = new THREE.Scene();
    const sky = new THREE.Mesh(
      new THREE.SphereGeometry(50, 32, 16),
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          top: { value: lin(o.top || 0xbfd8ff, o.skyK || 1) },
          mid: { value: lin(o.horizon || 0xfff1dc, o.skyK || 1) },
          bot: { value: lin(o.bottom || 0x6b5a48, o.skyK || 1) }
        },
        vertexShader: 'varying vec3 vP; void main() { vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: 'uniform vec3 top; uniform vec3 mid; uniform vec3 bot; varying vec3 vP; void main() { float h = normalize(vP).y; vec3 c = h > 0.0 ? mix(mid, top, pow(h, 0.6)) : mix(mid, bot, pow(-h, 0.45)); gl_FragColor = linearToOutputTexel(vec4(c, 1.0)); }'
      })
    );
    env.add(sky);
    (o.panels || [{ pos: [-6, 10, 8], color: 0xffffff, k: 6, size: 9 }]).forEach((pn) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(pn.size || 6, pn.size || 6), new THREE.MeshBasicMaterial({ color: lin(pn.color, pn.k || 4), side: THREE.DoubleSide }));
      m.position.set(pn.pos[0], pn.pos[1], pn.pos[2]);
      m.lookAt(0, 0, 0);
      env.add(m);
    });
    const pm = new THREE.PMREMGenerator(renderer);
    const rt = pm.fromScene(env, 0.035);
    pm.dispose();
    scene.environment = rt.texture;
    const k = o.intensity === undefined ? 1 : o.intensity;
    // chỉnh cường độ IBL cho mọi vật liệu standard (kể cả tạo sau)
    const proto = THREE.MeshStandardMaterial.prototype;
    if (!proto.__envK) {
      Object.defineProperty(proto, 'envMapIntensity', {
        get() { return (this.__envI === undefined ? proto.__envK : this.__envI) * (proto.__envFollow ? proto.__envFollow() : 1); },
        set(v) { this.__envI = v === 1 ? undefined : v; },
        configurable: true
      });
    }
    proto.__envK = k;
    return rt.texture;
  }

  // Viền sáng fresnel: tiêm vào shader MeshStandardMaterial qua onBeforeCompile dùng chung
  const RIM = { color: null, strength: { value: 0.35 }, power: { value: 2.6 } };
  function rim(o = {}) {
    const THREE = T();
    RIM.color = RIM.color || { value: new THREE.Color() };
    RIM.color.value.set(o.color || 0xfff0e0).convertSRGBToLinear();
    RIM.strength.value = o.strength === undefined ? 0.35 : o.strength;
    RIM.power.value = o.power || 2.6;
    const proto = THREE.MeshStandardMaterial.prototype;
    if (proto.__rimPatched) return;
    proto.__rimPatched = true;
    proto.onBeforeCompile = function (shader) {
      if (this.userData && this.userData.noRim) return;
      shader.uniforms.rimColor = RIM.color;
      shader.uniforms.rimStrength = RIM.strength;
      shader.uniforms.rimPower = RIM.power;
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform vec3 rimColor; uniform float rimStrength; uniform float rimPower;')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ float fr = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), rimPower); totalEmissiveRadiance += rimColor * fr * rimStrength * diffuseColor.rgb; }');
    };
    proto.customProgramCacheKey = function () { return this.userData && this.userData.noRim ? 'norim' : 'rim'; };
  }

  // Hậu kỳ màu: thêm vào cuối composer
  function gradePass(composer, o = {}) {
    const THREE = T();
    if (!composer || !THREE.ShaderPass) return null;
    const pass = new THREE.ShaderPass({
      uniforms: {
        tDiffuse: { value: null },
        contrast: { value: o.contrast === undefined ? 1.06 : o.contrast },
        vibrance: { value: o.vibrance === undefined ? 0.12 : o.vibrance },
        tint: { value: new THREE.Vector3().fromArray(o.tint || [1.02, 1.0, 0.97]) },
        vignette: { value: o.vignette === undefined ? 0.32 : o.vignette },
        grain: { value: o.grain === undefined ? 0.025 : o.grain },
        time: { value: 0 }
      },
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: [
        'uniform sampler2D tDiffuse; uniform float contrast; uniform float vibrance; uniform vec3 tint; uniform float vignette; uniform float grain; uniform float time; varying vec2 vUv;',
        'float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233)) + time) * 43758.5453); }',
        'void main() {',
        '  vec4 c = texture2D(tDiffuse, vUv);',
        '  vec3 col = c.rgb * tint;',
        '  col = (col - 0.5) * contrast + 0.5;',
        '  float l = dot(col, vec3(0.299, 0.587, 0.114));',
        '  float mx = max(col.r, max(col.g, col.b)); float mn = min(col.r, min(col.g, col.b));',
        '  col = mix(vec3(l), col, 1.0 + vibrance * (1.0 - (mx - mn)));',
        '  vec2 d = vUv - 0.5; col *= 1.0 - vignette * smoothstep(0.25, 0.85, dot(d, d) * 2.2);',
        '  col += (hash(vUv * 731.0) - 0.5) * grain * c.a;', // canvas trong suốt: không rắc hạt lên nền CSS
        '  gl_FragColor = vec4(clamp(col, 0.0, 1.0), c.a);',
        '}'
      ].join('\n')
    });
    composer.addPass(pass);
    const tick = () => { pass.uniforms.time.value = (pass.uniforms.time.value + 0.37) % 100; requestAnimationFrame(tick); };
    if (o.grain !== 0) tick();
    return pass;
  }

  // Cân lại đèn khi đã có IBL: nhân hệ số lên cường độ (code truyện vẫn gán cường độ gốc như cũ)
  // IBL mờ/tỏ theo đèn hướng chính để các cảnh tắt đèn vẫn tối
  function scaleLights(scene, o = {}) {
    const THREE = T();
    let main = null;
    scene.traverse((l) => {
      if (!l.isLight) return;
      if (l.isDirectionalLight && (!main || (l.castShadow && !main.castShadow))) main = l;
      const k = l.isDirectionalLight ? o.dir : l.isHemisphereLight ? o.hemi : l.isAmbientLight ? o.amb : undefined;
      if (k === undefined) return;
      if (!l.__ls) {
        let raw = l.intensity;
        l.__ls = { k: 1, raw: () => raw, raw0: raw };
        Object.defineProperty(l, 'intensity', { get() { return raw * l.__ls.k; }, set(v) { raw = v; }, configurable: true });
      }
      l.__ls.k = k;
    });
    const proto = THREE.MeshStandardMaterial.prototype;
    if (main && main.__ls && main.__ls.raw0 > 0) {
      const ml = main.__ls;
      proto.__envFollow = () => ml.raw() / ml.raw0;
    }
  }

  // Hậu kỳ dùng chung: bloom + chỉnh màu. Trả về { render(), setSize(w, h) } thay cho renderer.render.
  // Đo fps sau 4s đầu; dưới ~40fps thì hạ lần lượt: pixelRatio 1.5 -> tắt hậu kỳ -> pixelRatio 1.
  function post(renderer, scene, camera, o = {}) {
    const THREE = T();
    let composer = null;
    if (THREE.EffectComposer && THREE.RenderPass && THREE.UnrealBloomPass) {
      const rtOpts = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat, encoding: renderer.outputEncoding, stencilBuffer: true };
      // Màn hình mật độ cao thì răng cưa khó thấy: bỏ MSAA cho nhẹ
      const msaa = renderer.capabilities.isWebGL2 && renderer.getPixelRatio() < 1.5;
      const rt = msaa ? new THREE.WebGLMultisampleRenderTarget(1, 1, rtOpts) : new THREE.WebGLRenderTarget(1, 1, rtOpts);
      composer = new THREE.EffectComposer(renderer, rt);
      composer.addPass(new THREE.RenderPass(scene, camera));
      const b = o.bloom || {};
      const bloom = new THREE.UnrealBloomPass(new THREE.Vector2(256, 256), b.strength === undefined ? 0.7 : b.strength, b.radius === undefined ? 0.5 : b.radius, b.threshold === undefined ? 0.8 : b.threshold);
      // Bloom chỉ là vệt mờ: tính ở nửa độ phân giải (ít hơn 4 lần điểm ảnh)
      const bloomSize = bloom.setSize.bind(bloom);
      bloom.setSize = (w, h) => bloomSize(Math.max(1, Math.round(w / 2)), Math.max(1, Math.round(h / 2)));
      // Blur của r128 trả alpha = 1 làm đen nền CSS sau canvas trong suốt: đặt alpha = độ sáng vệt (hòa kiểu screen)
      const cm = bloom.compositeMaterial;
      cm.fragmentShader = cm.fragmentShader.replace(/}\s*$/, '  gl_FragColor.a = max(gl_FragColor.r, max(gl_FragColor.g, gl_FragColor.b));\n}');
      cm.needsUpdate = true;
      composer.addPass(bloom);
      if (o.grade !== false) gradePass(composer, o.grade || {});
      // Truyền render target riêng thì EffectComposer r128 đặt pixelRatio = 1 (cảnh bị mờ, hạt to gấp đôi): gán lại cho đúng
      composer.setPixelRatio(renderer.getPixelRatio());
      composer.setSize(window.innerWidth, window.innerHeight);
    }
    const syncPR = () => { if (composer) composer.setPixelRatio(renderer.getPixelRatio()); };
    const steps = [
      () => renderer.setPixelRatio(Math.min(renderer.getPixelRatio(), 1.5)),
      () => { composer = null; },
      () => renderer.setPixelRatio(1)
    ];
    let level = 0;
    let last = performance.now();
    const t0 = last;
    let acc = 0;
    let n = 0;
    function render() {
      const now = performance.now();
      const dt = now - last;
      last = now;
      if (level < steps.length && now - t0 > 4000 && !document.hidden) {
        acc += Math.min(dt, 100);
        n++;
        if (acc > 2000) {
          if (acc / n > 25) { steps[level++](); syncPR(); }
          acc = 0;
          n = 0;
        }
      }
      if (composer) composer.render();
      else renderer.render(scene, camera);
    }
    // Template có thể tự đổi pixelRatio: đồng bộ lại mỗi lần resize
    function setSize(w, h) { if (composer) { composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(w, h); } }
    return { render, setSize, get level() { return level; } };
  }

  window.GraphicsKit = { roundBoxes, envLight, rim, gradePass, scaleLights, post };
})();
