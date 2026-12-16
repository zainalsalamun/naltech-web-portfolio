import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const dark = 0x192232,
  blue = 0x0756a5,
  white = 0xe8ebed,
  yellow = 0xffb510,
  red = 0xc63820;
const ramp = (a: number, b: number, t: number) =>
  T.MathUtils.smoothstep(t, a, b);
export function create(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-10, 10, 10, -10, 0.1, 220);
  function group(parent: T.Object3D, x = 0, y = 0, z = 0) {
    const g = new T.Group();
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  }
  const yard = group(scene),
    road = group(yard),
    ship = group(scene);
  const light = new T.DirectionalLight(0xfff5df, 2.45);
  light.position.set(10, 22, 12);
  light.castShadow = true;
  Object.assign(light.shadow.camera, {
    left: -19,
    right: 19,
    top: 19,
    bottom: -19,
    far: 80,
  });
  light.shadow.mapSize.set(1536, 1536);
  light.shadow.normalBias = 0.025;
  scene.add(light, new T.HemisphereLight(0xffffff, 0xa1acbf, 1.3));
  const mats = new Map<number, T.MeshStandardMaterial>();
  const cube = new T.BoxGeometry();
  function box(
    p: T.Object3D,
    c: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) {
    if (!mats.has(c))
      mats.set(
        c,
        new T.MeshStandardMaterial({
          color: c,
          roughness: 0.68,
          metalness: 0.14,
        }),
      );
    const o = new T.Mesh(cube, mats.get(c));
    o.position.set(x, y, z);
    o.scale.set(w, h, d);
    o.castShadow = o.receiveShadow = true;
    p.add(o);
    return o;
  }
  // Batch static details per moving assembly.
  function batch(p: T.Group) {
    const sets = new Map<T.Material, T.BufferGeometry[]>();
    for (const o of [...p.children])
      if (o instanceof T.Mesh && o.geometry === cube) {
        o.updateMatrix();
        const parts = sets.get(o.material) || [];
        parts.push(cube.clone().applyMatrix4(o.matrix));
        sets.set(o.material, parts);
        p.remove(o);
      }
    sets.forEach((parts, m) => {
      const mesh = new T.Mesh(mergeGeometries(parts), m);
      mesh.castShadow = mesh.receiveShadow = true;
      p.add(mesh);
      parts.forEach((g) => g.dispose());
    });
  }
  function label(
    p: T.Group,
    str: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    top = false,
    ink = '#152340',
  ) {
    const el = document.createElement('canvas');
    el.width = 1024;
    el.height = 256;
    const ctx = el.getContext('2d')!;
    ctx.font = 'italic 1000 196px Arial';
    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    ctx.fillText(str, 512, 198, 990);
    const map = new T.CanvasTexture(el);
    map.colorSpace = T.SRGBColorSpace;
    const mesh = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
    );
    mesh.position.set(x, y, z);
    if (top) mesh.rotation.x = -Math.PI / 2;
    p.add(mesh);
  }

  function rod(p: T.Object3D, c: number, a: number[], b: number[], r: number) {
    const v = new T.Vector3(...b).sub(new T.Vector3(...a));
    const mesh = box(
      p,
      c,
      (a[0] + b[0]) / 2,
      (a[1] + b[1]) / 2,
      (a[2] + b[2]) / 2,
      r,
      v.length(),
      r,
    );
    mesh.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize());
  }
  const steel = 0x738293,
    silver = 0xcbd0d0,
    glass = 0x19303d;
  function container(p: T.Group, c: number, x: number, y: number, z: number) {
    const g = group(p, x, y, z);
    box(g, c, 0, 0, 0, 6, 2.35, 2.35);
    for (let i = -16; i <= 16; i++) {
      box(g, c, i * 0.175, 0, 1.18, 0.09, 2.22, 0.062);
      box(g, c, i * 0.175, 1.18, 0, 0.09, 0.06, 2.26);
    }
    for (const j of [-1, 1]) {
      box(g, c, 0, 1.14 * j, 1.19, 6, 0.11, 0.09);
      box(g, c, 2.94 * j, 0, 1.2, 0.12, 2.34, 0.08);
      for (const k of [-1, 1])
        box(g, 0xb0b6bc, 3.01 * j, 0, 0.65 * k, 0.05, 2.23, 0.05);
    }

    const shade = new T.Color(c).multiplyScalar(0.48).getHex();
    for (const j of [-1, 1]) {
      for (const k of [-1, 1]) {
        box(g, shade, j * 2.91, k * 1.1, 1.234, 0.15, 0.13, 0.02);
        box(g, shade, j * 2.91, 1.193, k * 1.09, 0.15, 0.04, 0.13);
      }
      box(g, shade, 0, 1.19, j * 1.124, 5.8, 0.04, 0.065);
      box(g, shade, 3.016 * j, 0, 0, 0.025, 2.23, 0.04);
      for (const z of [-0.87, -0.29, 0.29, 0.87]) {
        box(g, silver, j * 3.046, 0, z, 0.045, 2.17, 0.04);
        for (const y of [-0.91, -0.36, 0.91])
          box(g, dark, 3.05 * j, y, z, 0.05, 0.062, 0.11);
      }
    }
    if (p === yard) {
      for (let i = -16; i <= 16; i++)
        box(g, shade, i * 0.175 - 0.055, 0, 1.19, 0.018, 2.18, 0.021);
      label(
        g,
        'NLCU  2048  /  22G1',
        2.12,
        0.83,
        1.235,
        1.25,
        0.19,
        false,
        c === white ? 'black' : 'white',
      );
      for (let n = 0; n < 5; n++)
        box(g, silver, 2.41, 0.53 - 0.06 * n, 1.223, 0.48, 0.03, 0.008);
      box(g, white, -2.37, -0.64, 1.23, 0.34, 0.34, 0.015).rotation.z = 0.785;
      box(g, red, -2.37, -0.64, 1.24, 0.25, 0.25, 0.015).rotation.z = 0.785;
      if (c !== yellow)
        label(
          g,
          'NALA',
          0,
          0,
          1.23,
          2.9,
          0.86,
          false,
          c === white ? '#25394a' : 'white',
        );
    }
    batch(g);
    return g;
  }
  const cargo = container(yard, yellow, -4, 1.2, 0);
  scene.add(cargo);
  label(cargo, 'NALA', 0, 0, 1.23, 3.8, 1.18);
  label(cargo, 'NALA', 0, 1.23, 0, 3.8, 1.18, true);
  const ground = new T.Mesh(
    new T.PlaneGeometry(190, 140),
    new T.ShadowMaterial({ opacity: 0.24 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  yard.add(ground);
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < (i === 1 ? 1 : 2); j++)
      container(
        yard,
        [blue, red, white, blue, red, white][(i + j * 2) % 6],
        -10 + i * 6.15,
        1.2 + j * 2.4,
        -6,
      );
  for (const x of [-9, 10]) {
    for (const z of [-2.3, 2.3]) {
      box(yard, blue, x, 5, z, 0.52, 10, 0.55);
      box(yard, dark, x, 0.4, z, 0.92, 0.8, 1.8);
      box(yard, blue, x, 8.6, z, 3.9, 0.3, 0.36).rotation.z =
        (x < 0 ? 1 : -1) * 0.76;
    }
    box(yard, blue, x, 9.8, 0, 0.65, 0.56, 5);
  }
  for (const z of [-2.3, 2.3]) {
    box(yard, blue, 0.5, 10, z, 21.5, 0.83, 0.55);
    box(yard, white, 0.5, 10.47, z, 21.5, 0.12, 0.56);
    for (let i = -10; i <= 11; i++)
      box(yard, dark, i, 10.8, z, 0.045, 0.7, 0.04);
    box(yard, dark, 0.5, 11.13, z, 21.2, 0.045, 0.045);
  }
  label(
    yard,
    'NALA   /   TERMINAL  01',
    0.4,
    10,
    2.59,
    5.8,
    0.65,
    false,
    'white',
  );

  for (const x of [-9, 10]) {
    for (const z of [-2.3, 2.3]) {
      box(yard, steel, x, 0.055, z, 3.5, 0.11, 0.26);
      box(yard, blue, x, 0.95, z, 2.5, 0.43, 0.8);
      for (const j of [-1, 1]) {
        rod(yard, blue, [x + j, 1, z], [x, 4.2, z], 0.18);
        box(yard, dark, x + j * 0.87, 0.46, z, 0.77, 0.72, 0.64);
        box(yard, yellow, x + j * 0.87, 0.74, z + 0.34, 0.77, 0.13, 0.04);
        box(yard, 0x064584, x + j * 0.25, 5, z + 0.28, 0.085, 8.3, 0.048);
      }
      for (let n = 0; n < 15; n++)
        box(yard, steel, x, 1.5 + n * 0.52, z + 0.28, 0.45, 0.035, 0.04);
    }
    for (const j of [-1, 1])
      rod(yard, blue, [x, 5, j * 2.3], [x, 9.7, -j * 2.3], 0.19);
    for (const j of [-1, 1])
      box(yard, silver, x + 0.46 + j * 0.21, 5.38, 2.7, 0.05, 9.4, 0.06);
    for (let i = 0; i < 32; i++)
      box(yard, silver, x + 0.46, 0.85 + i * 0.29, 2.7, 0.46, 0.04, 0.05);
    for (let i = 0; i < 6; i++)
      box(
        yard,
        i % 2 ? dark : yellow,
        x - 0.86 + i * 0.34,
        1,
        2.73,
        0.18,
        0.32,
        0.04,
      ).rotation.z = -0.38;
  }
  for (let i = -9; i <= 10; i++) {
    box(yard, 0x053568, i, 9.64, 2.6, 0.98, 0.07, 0.1);
    box(yard, steel, i, 10.83, 2.3, 1, 0.038, 0.04);
    box(yard, blue, i, 10, 2.59, 0.055, 0.82, 0.08);
  }
  batch(yard);
  const trolley = group(yard),
    lift = group(trolley);
  box(trolley, dark, 0, 9.65, 0, 4, 0.47, 5.55);
  box(trolley, blue, 0, 10.45, 0, 2.7, 1.25, 3);
  box(lift, dark, 0, 0.14, 0, 5.3, 0.28, 2);
  for (let i = -8; i <= 8; i++)
    box(lift, yellow, i * 0.3, 0.14, 1.02, 0.15, 0.26, 0.035).rotation.z = -0.4;
  const cables = [-2, 2].flatMap((x) =>
    [-0.9, 0.9].map((z) => box(trolley, dark, x, 0, z, 0.045, 1, 0.045)),
  );

  box(trolley, white, 1.44, 9.15, 2.55, 1.34, 1.98, 1.32);
  box(trolley, glass, 1.44, 9.29, 2.56, 1.36, 1.27, 1.36);
  for (const x of [0.8, 1.45, 2.09])
    box(trolley, steel, x, 9.29, 3.25, 0.06, 1.32, 0.05);
  box(trolley, blue, 1.44, 10.16, 2.62, 1.56, 0.16, 1.57);
  box(trolley, yellow, 1.44, 10.36, 2.65, 0.16, 0.23, 0.16);
  for (let n = 0; n < 12; n++)
    box(trolley, steel, -1.8 + 0.22 * n, 10.75, 1.51, 0.08, 0.5, 0.05);
  for (const j of [-1, 1]) {
    box(lift, steel, 0, 0.35, j * 0.82, 5.35, 0.12, 0.16);
    for (const k of [-1, 1])
      box(lift, yellow, 2.59 * j, 0.11, k * 0.96, 0.28, 0.4, 0.25);
  }
  batch(lift);
  const truck = group(yard);
  box(truck, dark, 0, 0.84, 0, 6.5, 0.32, 2.42);
  box(truck, red, 0, 1.04, 0, 6.36, 0.09, 2.44);
  box(truck, dark, 3.55, 0.72, 0, 3, 0.28, 2.1);
  box(truck, blue, 4.27, 1.61, 0, 2.16, 1.46, 2.38);
  box(truck, 0x152836, 4.35, 2.64, 0, 1.95, 0.86, 2.32);
  box(truck, blue, 4.17, 3.15, 0, 2.14, 0.27, 2.42);
  box(truck, blue, 3.55, 2.76, 0, 0.8, 1.55, 2.39);
  box(truck, blue, 5.25, 2.7, 1.16, 0.1, 0.94, 0.12);
  box(truck, dark, 5.37, 1.54, 0, 0.08, 1.12, 1.59);
  label(truck, 'NALA', 4.56, 1.94, 1.21, 1, 0.35, false, 'white');
  for (let i = 0; i < 6; i++)
    box(truck, 0x889099, 5.43, 1.11 + i * 0.16, 0, 0.06, 0.055, 1.45);
  for (const j of [-1, 1]) {
    box(truck, white, 5.38, 1.18, j * 0.98, 0.08, 0.22, 0.37);
    box(truck, dark, 5.1, 2.56, j * 1.35, 0.21, 0.44, 0.2);
    for (const x of [-2.53, -1.55, 2.12, 4.65]) {
      for (const [r, c, d] of [
        [0.48, 0x11151b, 1.06],
        [0.29, 0x929aa0, 1.235],
        [0.16, dark, 1.26],
      ]) {
        const wheel = new T.Mesh(
          new T.CylinderGeometry(r, r, r === 0.48 ? 0.36 : 0.048, 28),
          new T.MeshStandardMaterial({ color: c }),
        );
        wheel.rotation.x = Math.PI / 2;
        wheel.position.set(x, 0.48, d * j);
        wheel.castShadow = true;
        truck.add(wheel);
      }
    }
  }

  const hubs: T.Group[] = [];
  for (const j of [-1, 1]) {
    for (const x of [-2.53, -1.55, 2.12, 4.65]) {
      const hub = group(truck, x, 0.48, 1.291 * j);
      hubs.push(hub);
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        box(
          hub,
          silver,
          0.135 * Math.cos(a),
          0.135 * Math.sin(a),
          0,
          0.04,
          0.04,
          0.025,
        );
        box(
          hub,
          0x17191c,
          0.226 * Math.cos(a),
          0.226 * Math.sin(a),
          -0.024 * j,
          0.053,
          0.066,
          0.03,
        ).rotation.z = a;
      }
      batch(hub);
      box(truck, dark, x, 1.01, 1.19 * j, 1, 0.08, 0.16);
      box(truck, dark, x - 0.48, 0.48, j * 1.09, 0.046, 0.7, 0.33);
    }
    box(truck, steel, 0.2, 0.64, 1.09 * j, 2.04, 0.6, 0.25);
    for (const x of [-0.65, 0.98])
      box(truck, dark, x, 0.64, 1.226 * j, 0.09, 0.62, 0.04);
    for (let i = 0; i < 13; i++)
      box(
        truck,
        i % 2 ? white : red,
        -2.96 + i * 0.49,
        1.036,
        1.235 * j,
        0.44,
        0.061,
        0.02,
      );
    box(truck, glass, 4.06, 1.72, 1.197 * j, 0.028, 1.19, 0.016);
    box(truck, silver, 4.25, 2.16, 1.209 * j, 0.24, 0.055, 0.035);
    box(truck, blue, 5.22, 2.72, 1.16 * j, 0.11, 0.94, 0.11).rotation.z = 0.1;
    box(truck, silver, 4.64, 2.34, 1.187 * j, 1.16, 0.045, 0.03);
    box(truck, yellow, 5.24, 1.29, 1.2 * j, 0.16, 0.07, 0.025);
    box(truck, dark, 5.1, 2.84, 1.24 * j, 0.06, 0.06, 0.32);
    for (let i = 0; i < 3; i++)
      box(truck, silver, 3.89, 0.55 + i * 0.17, 1.1 * j, 0.38, 0.065, 0.24);
    box(truck, white, 5.48, 1.12, 0.98 * j, 0.05, 0.11, 0.34);
    box(truck, steel, 4.01, 3.36, 0.83 * j, 1.5, 0.08, 0.1);
    rod(truck, dark, [5.35, 2.27, j * 0.18], [5.35, 2.42, j * 1.04], 0.035);
  }
  box(truck, blue, 4.23, 3.37, 0, 0.98, 0.36, 2.25).rotation.z = -0.28;
  box(truck, dark, 5.39, 0.91, 0, 0.16, 0.24, 2.38);
  box(truck, yellow, 5.49, 0.93, 0, 0.025, 0.15, 0.48);
  box(truck, dark, 5.36, 3.04, 0, 0.24, 0.1, 2.45);
  batch(truck);
  box(road, 0x202530, 25, -0.1, 0, 110, 0.16, 9);
  for (const z of [-3.85, 3.85]) box(road, white, 25, 0.01, z, 110, 0.02, 0.11);
  for (let i = -3; i < 16; i++) box(road, white, i * 5, 0.01, 2, 2, 0.02, 0.12);

  for (let n = 0; n < 21; n++) {
    const x = 9 + n * 3.5;
    for (const j of [-1, 1]) {
      box(road, n % 2 ? yellow : dark, x, 0.13, 4.21 * j, 3.48, 0.25, 0.23);
      box(road, 0x30333a, x, 0.002, j * 0.88, 3.49, 0.01, 0.13);
    }
    box(road, 0x687378, x, -0.22, 5.72, 3.49, 0.37, 2.68);
    box(road, dark, x, -0.28, 7.14, 0.8, 0.78, 0.36);
    box(road, yellow, x, 0.02, 6.65, 3.47, 0.04, 0.11);
  }
  box(road, 0x363d46, 34, -0.44, -8.5, 84, 0.18, 20);
  batch(road);
  // Quayside bridge spans the lane and the open slot in the vessel.
  const dock = group(yard, 50, 0, 0),
    spreader = group(dock),
    bridge = group(dock);
  for (const j of [-1, 1]) {
    for (const z of [-5, 5]) {
      box(dock, blue, j * 3.7, 4, z, 0.42, 8, 0.45);
      box(dock, dark, j * 3.7, 0.43, z, 1.1, 0.86, 1);
    }
    box(dock, blue, 3.7 * j, 8, 6, 0.42, 0.6, 24);
    box(dock, white, 3.7 * j, 8.33, 6, 0.13, 0.08, 24);
    box(spreader, steel, j * 2.34, 0, 0, 0.19, 0.24, 2.1);
    box(spreader, yellow, 0, 0, j * 0.91, 5, 0.2, 0.19);
    box(bridge, blue, 0, 0, j * 1.22, 7.68, 0.2, 0.16);
  }
  batch(dock);
  batch(spreader);
  const lines = [-2.34, 2.34].flatMap((x) =>
    [-0.91, 0.91].map((z) => box(bridge, dark, x, 0, z, 0.04, 1, 0.04)),
  );
  scene.add(light.target);

  const hull = new T.Shape();
  hull.moveTo(-23, -5);
  hull.lineTo(16, -5);
  hull.quadraticCurveTo(23, -4.6, 26, 0);
  hull.quadraticCurveTo(23, 4.6, 16, 5);
  hull.lineTo(-23, 5);
  hull.closePath();
  const deck = new T.Mesh(
    new T.ExtrudeGeometry(hull, {
      depth: 1.5,
      bevelThickness: 0.2,
      bevelSize: 0.18,
    }),
    new T.MeshStandardMaterial({ color: 0x283a4a }),
  );
  deck.rotation.x = -Math.PI / 2;
  deck.position.y = -1.8;
  ship.add(deck);
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 4; j++) {
      const key = i === 3 && j === 1;
      if (key) continue;
      container(
        ship,
        [blue, red, white, 0x009484, 0x95291c][(i * 3 + j * 7 + i * j) % 5],
        -15.9 + i * 6.17,
        1,
        (j - 1.5) * 2.46,
      );
    }
  box(ship, white, -20.65, 1, 0, 3.1, 4, 8);
  box(ship, dark, -20.45, 3, 0, 1.85, 0.45, 9);
  box(ship, white, -20.45, 3.4, 0, 2.1, 0.45, 9);
  for (const z of [-3, 3]) box(ship, red, -21, 4, z, 0.66, 1, 0.8);
  for (let i = 0; i < 4; i++)
    box(ship, white, 19.7 + i, 0, 0, 0.25, 0.25, 6 - i);

  for (const j of [-1, 1]) {
    box(ship, red, -3, -0.44, j * 5.08, 40, 1.03, 0.16);
    box(ship, white, -3, 0.12, j * 5.08, 40, 0.09, 0.08);
    for (let n = 0; n < 20; n++)
      box(ship, silver, -22 + n * 2, 0.29, j * 5.05, 0.045, 0.52, 0.045);
    box(ship, white, -3, 0.56, 5.05 * j, 40, 0.044, 0.05);
    rod(ship, white, [17, 0.13, j * 5], [25.6, 0.13, 0], 0.092);
    box(ship, steel, -21.1, 4.41, 3 * j, 0.9, 0.14, 1);
    box(ship, dark, -21.1, 4.5, 3 * j, 0.54, 0.1, 0.67);
    for (let n = 0; n < 5; n++)
      box(ship, steel, -19.74, 3.68, j * (0.37 + n * 0.71), 0.33, 0.13, 0.44);
    box(ship, 0xc18634, 20.44, 0.45, 1.76 * j, 1.44, 0.77, 0.94);
    box(ship, dark, 20.44, 0.89, 1.76 * j, 0.87, 0.15, 1.08);
    rod(ship, steel, [20.44, 1, 1.76 * j], [23.2, 0.3, 1.48 * j], 0.14);
  }
  box(ship, white, -20, 4.9, 0, 0.15, 3, 0.15);
  box(ship, silver, -20, 6, 0, 0.19, 0.16, 3);
  box(ship, white, -20, 6.53, 0, 0.69, 0.27, 0.29);

  for (const side of [-1, 1]) {
    for (const z of [-2.65, -1.4, 0, 1.4, 2.65]) {
      box(ship, steel, -20.46 + side * 0.86, 3.69, z, 0.12, 0.09, 0.76);
    }
    box(ship, white, -22.3, 3, side * 2.1, 0.53, 0.14, 3.56);
    box(ship, 0xf37423, -22.3, 3.15, side * 2.1, 0.41, 0.23, 1.58);
    for (let i = 0; i < 8; i++)
      box(
        ship,
        steel,
        18.5 + i * 0.52,
        0.18,
        side * (4.03 - 0.21 * i),
        0.23,
        0.28,
        0.25,
      );
  }
  batch(ship);
  const sea = new T.Mesh(
    new T.PlaneGeometry(360, 360),
    new T.ShaderMaterial({
      transparent: true,
      uniforms: { fade: { value: 0 }, speed: { value: 0 }, time: { value: 0 } },
      vertexShader:
        'varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 v;uniform float time,speed,fade;
float hash(vec2 a){return fract(sin(dot(mod(a,250.),vec2(43.31,19.37)))*4573.53);}
float noise(vec2 a){vec2 i=floor(a),f=fract(a);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
void main(){
vec2 p=v+vec2(time,0.);
float n=noise(p*.18)*.38+noise(p*vec2(1.6,.66))*.35+noise(p*4.)*.18+noise(p*9.)*.09;
float d=26.-v.x;
float edge=abs(v.y)-min(5.,d*.72)-max(0.,d-6.)*.112;
float foam=exp(-abs(edge+2.*n-1.)*.64)*smoothstep(0.,2.,d)+step(49.,d)*exp(-abs(v.y)*.15);
vec3 col=mix(vec3(.009,.075,.24),vec3(.01,.34,.72),n)+vec3(.03,.12,.22)*smoothstep(.63,.83,n);
gl_FragColor=vec4(mix(col,vec3(.85,.97,1.),clamp(speed*foam*(.12+smoothstep(.32,.72,n))*1.5,0.,1.)),fade);}`,
    }),
  );
  sea.rotation.x = -Math.PI / 2;
  sea.position.y = -1;
  ship.add(sea);
  let width = 0,
    height = 0;
  return {
    draw(t: number, time: number) {
      if (width !== canvas.clientWidth || height !== canvas.clientHeight) {
        width = canvas.clientWidth;
        height = canvas.clientHeight;
        renderer.setSize(width, height, false);
      }
      const aspect = width / height,
        small = aspect < 0.84;

      const move = ramp(0.13, 0.235, t),
        drive = ramp(0.335, 0.56, t),
        over = ramp(0.396, 0.573, t);
      const load = ramp(0.55, 0.606, t),
        cross = ramp(0.606, 0.704, t),
        lower = ramp(0.704, 0.748, t);
      const sail = ramp(0.772, 1.045, t),
        far = ramp(0.745, 1, t);
      const distance = 115 * sail,
        offshore = 26 * ramp(0.77, 0.973, t);
      ship.position.set(47.39 + distance, 0, 14.23 + offshore);
      ship.visible = t > 0.396;
      sea.material.uniforms.fade.value = ramp(0.396, 0.477, t);
      dock.visible = t > 0.396;
      yard.visible = true;
      const x = -4 + 6 * move + drive * 48;
      const y = 1.2 + 4.65 * ramp(0.01, 0.13, t) - 3.57 * ramp(0.235, 0.319, t);
      cargo.position.set(
        x + distance,
        y + 3.1 * load - 4.38 * lower,
        13 * cross + offshore,
      );
      truck.position.x = 2 + drive * 48 + 14 * ramp(0.605, 0.745, t);
      for (const hub of hubs) hub.rotation.z = -truck.position.x / 0.48;
      trolley.position.x = -4 + 6 * move;
      lift.position.y = y + 1.22 + 5 * ramp(0.319, 0.373, t);
      for (const cable of cables) {
        cable.scale.y = 9.5 - lift.position.y;
        cable.position.y = 9.5 - cable.scale.y / 2;
      }
      bridge.position.z = 13 * (cross - ramp(0.758, 0.84, t));
      spreader.position.set(
        0,
        cargo.position.y +
          1.37 +
          3.14 * (1 - ramp(0.515, 0.55, t)) +
          4.5 * ramp(0.748, 0.772, t),
        bridge.position.z,
      );
      for (const line of lines) {
        line.scale.y = 8 - spreader.position.y;
        line.position.y = 8 - line.scale.y / 2;
      }
      road.visible = t > 0.323;
      road.scale.z = Math.max(0.001, ramp(0.323, 0.392, t));
      sea.material.uniforms.time.value = time * 0.7 + distance;
      sea.material.uniforms.speed.value = ramp(0.775, 0.858, t);
      const zoom = ramp(0.258, 0.435, t),
        focus = ramp(0.54, 0.651, t);
      const mix = T.MathUtils.lerp;
      const span = mix(
        mix(
          mix(Math.max(20.5, 26 / aspect), Math.max(11.8, 12 / aspect), zoom),
          Math.max(14, 8.6 / aspect),
          focus,
        ),
        Math.max(small ? 88 : 76, 32 / aspect),
        far,
      );
      camera.left = -(camera.right = (span * aspect) / 2);
      camera.bottom = -(camera.top = span / 2);
      camera.updateProjectionMatrix();

      const angle = 0.135 + over * 1.394 - 0.18 * far,
        az = 0.31 - over * (0.31 + Math.PI / 2);
      const aim = new T.Vector3(
        cargo.position.x +
          4 * (1 - move) * (1 - zoom) +
          zoom * (1 - focus) * 1.05 +
          focus * (small ? span * 0.106 : 0) -
          2.61 * far,
        mix(5.5 + span * (small ? 0.085 : 0.098), 2.35 + span * 0.075, zoom) *
          (1 - focus) +
          focus * cargo.position.y,
        cargo.position.z + far * 1.23,
      );
      light.target.position.copy(aim);
      light.position.copy(aim).add(new T.Vector3(10, 22, 12));
      camera.position
        .copy(aim)
        .add(
          new T.Vector3(
            Math.sin(az) * Math.cos(angle),
            Math.sin(angle),
            Math.cos(az) * Math.cos(angle),
          ).multiplyScalar(70),
        );
      camera.lookAt(aim);
      renderer.render(scene, camera);
    },
    dispose() {
      scene.traverse((o) => {
        if (o instanceof T.Mesh) {
          o.geometry.dispose();
          o.material.map?.dispose();
          o.material.dispose();
        }
      });
      light.shadow.dispose();
      cube.dispose();
      renderer.dispose();
    },
  };
}
