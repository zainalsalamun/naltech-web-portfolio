import * as T from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export const metals = [
  { name: 'Champagne', base: '#f2bf7d', trim: '#bf874d', edge: '#ffe0aa' },
  { name: 'Platinum', base: '#dadddf', trim: '#9a9fa9', edge: '#fbfaff' },
  { name: 'Rose', base: '#f0a58c', trim: '#ba7458', edge: '#ffcdb4' },
];
export const dials = [
  ['Malachite', '#1d6154'],
  ['Midnight', '#213955'],
  ['Obsidian', '#29292b'],
];
export type Style = { metal: number; dial: number; bracelet: boolean };

// Linear HDR studio map with broad softboxes and narrow reflection strips.
function studio(renderer: T.WebGLRenderer) {
  const w = 512,
    h = 256,
    pixels = new Float32Array(w * h * 4);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const x = i / w,
        y = j / h;
      const panel = (cx: number, cy: number, a: number, b: number) =>
        Math.exp(-(((x - cx) / a) ** 8 + ((y - cy) / b) ** 8));
      const power =
        0.046 +
        panel(0.25, 0.68, 0.12, 0.08) * 3.1 +
        panel(0.72, 0.43, 0.047, 0.22) * 2.3 +
        panel(0.55, 0.74, 0.028, 0.21) * 6 +
        panel(0.05, 0.43, 0.014, 0.32) * 5 +
        panel(0.37, 0.36, 0.022, 0.24) * 3 +
        panel(0.88, 0.67, 0.083, 0.15) * 3.7 +
        panel(0.61, 0.17, 0.19, 0.024) * 1.5;
      pixels.set([power * 1.03, power, power * 0.94, 1], (j * w + i) * 4);
    }
  const map = new T.DataTexture(pixels, w, h, T.RGBAFormat, T.FloatType);
  map.mapping = T.EquirectangularReflectionMapping;
  map.needsUpdate = true;
  const gen = new T.PMREMGenerator(renderer),
    env = gen.fromEquirectangular(map);
  map.dispose();
  gen.dispose();
  return env;
}
export function mount(view: HTMLCanvasElement, ready: (ok: boolean) => void) {
  const renderer = new T.WebGLRenderer({
    canvas: view,
    alpha: true,
    antialias: true,
  });
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.14;
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-5, 5, 5, -5, 0.1, 100);
  camera.position.z = 30;
  const env = studio(renderer);
  scene.environment = env.texture;
  const light = new T.DirectionalLight(0xfff0dd, 2.1);
  light.position.set(-3, 4, 5);
  scene.add(light, new T.HemisphereLight(0xfff5eb, 0xb3c5ea, 0.69));
  const pivot = new T.Group();
  scene.add(pivot);
  const nodes: Record<string, T.Object3D> = {},
    materials: Record<string, T.MeshStandardMaterial> = {};
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let dead = false,
    loaded = false,
    visible = true,
    frame = 0,
    progress = 0,
    custom: Style = { metal: 0, dial: 0, bracelet: false },
    yaw = 0,
    tilt = 0,
    previous = 0,
    elapsed = 0;
  function paint() {
    if (!loaded) return;
    const alloy = metals[custom.metal];
    materials.Alloy.color.set(alloy.base);
    materials.Brushed.color.set(alloy.trim);
    materials.Edge.color.set(alloy.edge);
    materials.Dial.color.set(dials[custom.dial][1]);
    nodes.Hide.visible = !custom.bracelet;
    nodes.Bracelet.visible = custom.bracelet;
  }
  function disposeTree(root: T.Object3D) {
    root.traverse((o) => {
      if (o instanceof T.Mesh) {
        o.geometry.dispose();
        o.material.map?.dispose();
        o.material.dispose();
      }
    });
  }
  new GLTFLoader()
    .loadAsync('/nala-timepiece/aureum.glb')
    .then(({ scene: model }) => {
      if (dead) {
        disposeTree(model);
        return;
      }
      model.traverse((o) => {
        if (o.name) nodes[o.name] = o;
        if (o instanceof T.Mesh) {
          const mat = o.material as T.MeshStandardMaterial;
          materials[mat.name] = mat;
          if (mat.map)
            mat.map.anisotropy = Math.min(
              8,
              renderer.capabilities.getMaxAnisotropy(),
            );
          if (mat.name === 'Sapphire') mat.depthWrite = false;
        }
      });
      pivot.add(model);
      loaded = true;
      paint();
      ready(true);
      queue();
    })
    .catch((err) => {
      if (!dead) {
        console.error(err);
        ready(false);
      }
    });
  let width = 0,
    height = 0;
  function render(time: number) {
    frame = 0;
    if (!visible || dead || !loaded || document.hidden) return;
    const dt = Math.min(70, time - previous) / 1000;
    previous = time;
    if (!reduce.matches) elapsed += dt;
    if (width !== view.clientWidth || height !== view.clientHeight) {
      width = view.clientWidth;
      height = view.clientHeight;
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
      renderer.setSize(width, height, false);
    }
    const p = progress,
      e = (a: number, b: number) => T.MathUtils.smoothstep(p, a, b);
    const mobile = width <= 760 && height > width * 0.96;
    const open = e(0.34, 0.5) - e(0.764, 0.91);
    const close = e(0.21, 0.315) - e(0.323, 0.438);
    const macro = e(0.528, 0.658) - e(0.729, 0.835);
    const end = e(0.865, 0.98);
    const aspect = width / height;
    const size = mobile
      ? Math.max(10.8, 5.78 / aspect)
      : Math.max(9.48, 10.14 / aspect);
    const span =
      size *
      (1 -
        (mobile ? 0.25 : 0.36) * close +
        0.32 * open -
        (mobile ? 0.77 : 0.854) * macro +
        (mobile ? 0.335 : 0.05) * end);
    camera.top = span / 2;
    camera.bottom = -span / 2;
    camera.left = (-span * aspect) / 2;
    camera.right = -camera.left;
    camera.updateProjectionMatrix();
    const handed = mobile ? -0.065 : 0.178;
    pivot.position.set(
      mobile
        ? 0
        : span *
            aspect *
            (handed + 0.024 * close - 0.016 * open + 0.025 * macro),
      mobile ? span * (0.01 + 0.047 * end) : -0.04,
      0,
    );
    const spin = reduce.matches ? 0 : Math.PI * 2 * e(0.037, 0.229);
    const angle =
      -0.58 + 0.46 * e(0, 0.32) + 1.19 * open - 1.26 * macro - 0.43 * end;
    pivot.rotation.set(
      0.23 - 0.22 * close - 0.15 * open + 0.22 * macro + tilt,
      angle + spin + yaw,
      -0.34 +
        0.32 * e(0, 0.32) +
        (mobile ? 1.43 : 0.08) * open -
        (mobile ? 1.49 : 0.21) * macro -
        0.21 * end,
      'ZXY',
    );
    const split = (mobile ? 1 : 1.08) * open;
    const fly = e(0.516, 0.611) - e(0.756, 0.822);
    for (const [key, dist] of Object.entries({
      Crystal: 3.42,
      Bezel: 2.27,
      Face: 1.16,
      Minute: 1.16,
      Hour: 1.16,
      Second: 1.16,
      Back: -2.33,
      Shell: -1.1,
      Hide: -1.1,
      Bracelet: -1.1,
    })) {
      const node = nodes[key];
      node.position.z = dist * split;
      node.position.x = dist > 0 ? fly * 6.1 : 0;
      if (dist > 0) node.visible = fly < 0.998;
    }
    const date = new Date(),
      sec = date.getSeconds() + date.getMilliseconds() / 1000,
      min = date.getMinutes() + sec / 60;
    nodes.Hour.rotation.z = (-(date.getHours() + min / 60) * Math.PI) / 6;
    nodes.Minute.rotation.z = (-min * Math.PI) / 30;
    nodes.Second.rotation.z = (-sec * Math.PI) / 30;
    // Common tooth speed and alternating directions keep the gear train in mesh.
    [16, 24, 12, 22, 14].forEach((count, i) => {
      nodes['Gear' + i].rotation.z = ((i % 2 ? -1 : 1) * elapsed * 12) / count;
    });
    nodes.Balance.rotation.z = Math.sin(elapsed * 12) * 1.24;
    renderer.render(scene, camera);
    if (!reduce.matches) queue();
  }
  function queue() {
    if (!frame && visible && !dead) frame = requestAnimationFrame(render);
  }
  // Keep local time current when continuous movement is disabled.
  const clock = window.setInterval(() => {
    if (reduce.matches && visible && !document.hidden) queue();
  }, 1000);
  const resize = new ResizeObserver(queue);
  resize.observe(view);
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    queue();
  });
  visibility.observe(view);
  document.addEventListener('visibilitychange', queue);
  reduce.addEventListener('change', queue);
  return {
    update(p: number) {
      progress = p;
      if (p < 0.92) {
        yaw = 0;
        tilt = 0;
      }
      queue();
    },
    choose(style: Style) {
      custom = style;
      paint();
      queue();
    },
    rotate(x: number, y: number) {
      yaw += x;
      tilt = T.MathUtils.clamp(tilt + y, -1, 1);
      queue();
    },
    reset() {
      yaw = 0;
      tilt = 0;
      queue();
    },
    dispose() {
      dead = true;
      window.clearInterval(clock);
      cancelAnimationFrame(frame);
      visibility.disconnect();
      resize.disconnect();
      document.removeEventListener('visibilitychange', queue);
      reduce.removeEventListener('change', queue);
      disposeTree(pivot);
      env.dispose();
      renderer.dispose();
    },
  };
}
