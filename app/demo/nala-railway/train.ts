import * as T from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
const V = T.Vector3,
  pi = Math.PI,
  ease = (a: number, b: number, x: number) => T.MathUtils.smoothstep(x, a, b);
type Obj = T.Object3D;
export function createRail(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(34, 1, 0.04, 600);
  const pm = new T.PMREMGenerator(renderer),
    room = new RoomEnvironment(),
    env = pm.fromScene(room);
  scene.environment = env.texture;
  room.dispose();
  pm.dispose();
  const sun = new T.DirectionalLight(0xffefd5, 2.15);
  sun.position.set(8, 16, 10);
  const fill = new T.HemisphereLight(0xeaf6ff, 0xb1a498, 1.12);
  scene.add(sun, fill);
  function mat(color: number, metalness = 0.25, roughness = 0.4) {
    return new T.MeshStandardMaterial({
      color,
      metalness,
      roughness,
      side: T.DoubleSide,
    });
  }
  const white = mat(0xf3f4ee, 0.39, 0.24),
    navy = mat(0x10253a, 0.5, 0.26),
    ink = mat(0x101820),
    black = mat(0x080e16, 0.1),
    steel = mat(0x87919a, 0.78),
    rubber = mat(0x262930),
    orange = mat(0xff4810, 0.38, 0.22),
    windowMat = mat(0x235972, 0.46, 0.128),
    silver = mat(0xbfc8ce, 0.64),
    gold = mat(0xffac21),
    led = new T.MeshBasicMaterial({ color: 0xffffec, side: T.DoubleSide }),
    red = mat(0xac2013),
    cream = mat(0xffedcc);
  const unit = new T.BoxGeometry(),
    cylinder = new T.CylinderGeometry(1, 1, 1, 24),
    ball = new T.SphereGeometry(1, 20, 14),
    plane = new T.PlaneGeometry();
  function group(p: Obj, x = 0, y = 0, z = 0) {
    const g = new T.Group();
    p.add(g);
    g.position.set(x, y, z);
    return g;
  }
  function mesh(
    p: Obj,
    m: T.Material,
    g: T.BufferGeometry,
    x = 0,
    y = 0,
    z = 0,
  ) {
    const o = new T.Mesh(g, m);
    o.position.set(x, y, z);
    p.add(o);
    return o;
  }
  const shapes = new Map<string, T.BufferGeometry>();
  function rounded(a: number, b: number, c: number, r: number) {
    const key = [a, b, c, r].join();
    if (!shapes.has(key))
      shapes.set(key, new RoundedBoxGeometry(a, b, c, 2, r));
    return shapes.get(key)!;
  }
  function box(
    p: Obj,
    m: T.Material,
    x: number,
    y: number,
    z: number,
    a: number,
    b: number,
    c: number,
    r = 0,
  ) {
    const o = mesh(p, m, r ? rounded(a, b, c, r) : unit, x, y, z);
    if (!r) o.scale.set(a, b, c);
    return o;
  }
  function oval(
    p: Obj,
    m: T.Material,
    x: number,
    y: number,
    z: number,
    a: number,
    b: number,
    c: number,
  ) {
    const o = mesh(p, m, ball, x, y, z);
    o.scale.set(a, b, c);
    return o;
  }
  function rod(p: Obj, m: T.Material, r: number, a: number[], b: number[]) {
    const u = new V(...a),
      v = new V(...b),
      o = mesh(p, m, cylinder);
    o.position.lerpVectors(u, v, 0.5);
    o.scale.set(r, u.distanceTo(v), r);
    o.quaternion.setFromUnitVectors(new V(0, 1, 0), v.sub(u).normalize());
    return o;
  }
  function label(
    p: Obj,
    str: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    angle = 0,
    color = '#112439',
    bg = '',
  ) {
    const c = document.createElement('canvas');
    c.width = 768;
    c.height = 128;
    const ctx = c.getContext('2d')!;
    if (bg) {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 768, 128);
    }
    ctx.fillStyle = color;
    ctx.font = 'italic 900 104px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(str, 384, 102, 735);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    const o = mesh(
      p,
      new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }),
      plane,
      x,
      y,
      z,
    );
    o.scale.set(w, h, 1);
    o.rotation.y = angle;
    return o;
  }
  const trains: T.Group[] = [],
    parts: { g: T.Group; v: T.Vector3; stage: number }[][] = [[], [], []],
    coaches: T.Group[][] = [[], [], []];
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = shadowCanvas.height = 256;
  const ctx = shadowCanvas.getContext('2d')!,
    grad = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  grad.addColorStop(0, '#071527ef');
  grad.addColorStop(0.58, '#0a1329a0');
  grad.addColorStop(1, '#17273900');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const shade = new T.MeshBasicMaterial({
    map: new T.CanvasTexture(shadowCanvas),
    transparent: true,
    depthWrite: false,
  });
  function shadow(p: Obj, x: number, z: number, w: number, d: number) {
    const o = mesh(p, shade, plane, x, 0.045, z);
    o.scale.set(w, d, 1);
    o.rotation.x = -pi / 2;
  }
  const hubs: T.Group[] = [];
  const brake = new T.TorusGeometry(0.333, 0.023, 8, 40);
  const rimRing = new T.TorusGeometry(0.442, 0.021, 8, 44);
  function bogie(p: Obj, x: number) {
    box(p, black, x, 0.71, 0, 3.3, 0.43, 1.94, 0.09);
    for (const dx of [-1, 1]) {
      rod(p, black, 0.118, [x + dx, 0.48, -1.12], [x + dx, 0.48, 1.12]);
      for (const s of [-1, 1]) {
        const z = s * 0.79;
        mesh(p, silver, brake, x + dx, 0.48, s * 0.953);
        mesh(p, steel, rimRing, x + dx, 0.48, s * 0.903);
        const hub = group(p, x + dx, 0.48, s * 0.966);
        hubs.push(hub);
        for (let i = 0; i < 8; i++) {
          const a = (i * pi) / 4;
          oval(
            hub,
            silver,
            0.269 * Math.sin(a),
            0.269 * Math.cos(a),
            0,
            0.027,
            0.027,
            0.024,
          );
        }
        for (let i = 0; i < 4; i++) {
          const a = pi / 4 + (i * pi) / 2;
          oval(
            p,
            silver,
            x + dx + 0.159 * Math.sin(a),
            0.48 + 0.165 * Math.cos(a),
            s * 1.238,
            0.027,
            0.027,
            0.023,
          );
        }
        rod(
          p,
          steel,
          0.036,
          [x + dx * 0.18, 0.756, s * 1.218],
          [x + dx * 0.81, 0.437, s * 1.216],
        );
        rod(
          p,
          ink,
          0.059,
          [x + dx * 0.18, 0.756, s * 1.218],
          [x + dx * 0.547, 0.579, s * 1.217],
        );
        for (let i = 0; i < 2; i++)
          rod(
            p,
            steel,
            0.015,
            [x - 1.43, 0.853 + i * 0.053, s * 1.193],
            [x + 1.43, 0.853 + i * 0.053, s * 1.193],
          );

        rod(
          p,
          steel,
          0.466,
          [x + dx, 0.48, z - 0.108],
          [x + dx, 0.48, z + 0.108],
        );
        rod(p, ink, 0.384, [x + dx, 0.48, z], [x + dx, 0.48, s * 0.94]);
        rod(p, silver, 0.204, [x + dx, 0.48, z], [x + dx, 0.48, s * 1.04]);
        box(p, rubber, x, 0.62, s * 1.09, 2.82, 0.217, 0.183, 0.04);
        box(p, steel, x + dx, 0.48, s * 1.134, 0.397, 0.358, 0.16, 0.04);
        rod(
          p,
          black,
          0.094,
          [x + dx, 0.48, s * 1.18],
          [x + dx, 0.48, s * 1.25],
        );
        for (let k = 0; k < 5; k++)
          rod(
            p,
            k % 2 ? steel : ink,
            0.148,
            [x + dx * 0.59, 0.61 + k * 0.071, s * 1.1],
            [x + dx * 0.59, 0.681 + k * 0.071, s * 1.1],
          );
      }
    }
  }
  // Longitudinal stations define the shell, windscreen and wraparound paint bands.
  const doors: T.Group[] = [];
  function build(id: number) {
    const root = group(scene),
      fast = id === 0,
      diesel = id === 1,
      accent = diesel ? red : fast ? orange : mat(0x008d83),
      coat = diesel ? cream : fast ? white : silver;
    trains.push(root);
    function piece(stage: number, x: number, y: number, z: number) {
      const g = group(root);
      parts[id].push({ g, stage, v: new V(x, y, z) });
      return g;
    }
    const shell = piece(0.19, 0, 2, 0),
      frame = piece(0.144, 0, 0.48, 0),
      roof = piece(0.218, -0.7, 3.18, 0);
    const sections = fast
      ? [
          [-8, 1, 4.04, 1.54],
          [1, 1, 4.04, 1.54],
          [2.3, 0.96, 3.98, 1.53],
          [3.4, 0.86, 3.72, 1.5],
          [4.5, 0.74, 3.16, 1.44],
          [5.6, 0.68, 2.57, 1.35],
          [6.8, 0.66, 2.23, 1.18],
          [7.63, 0.73, 1.94, 0.86],
          [8.04, 0.9, 1.69, 0.45],
          [8.18, 1.12, 1.46, 0.025],
        ]
      : diesel
        ? [
            [-8, 1.23, 3.84, 1.19],
            [3.15, 1.23, 3.84, 1.19],
            [3.22, 1.23, 4.28, 1.51],
            [6.24, 1.23, 4.28, 1.51],
            [6.64, 1.23, 4.06, 1.4],
            [6.8, 1.23, 2.67, 1.36],
            [7.78, 1.23, 2.52, 1.21],
            [7.84, 1.23, 2.48, 0.02],
          ]
        : [
            [-8, 1, 4.04, 1.53],
            [5.9, 1, 4.04, 1.53],
            [7.04, 0.94, 4, 1.5],
            [7.58, 0.82, 3.88, 1.43],
            [7.87, 0.75, 3.51, 1.32],
            [8.08, 0.79, 2.13, 1.23],
            [8.16, 0.91, 1.79, 0.94],
            [8.18, 1.12, 1.52, 0.01],
          ];
    function surface(
      m: T.Material,
      start: number,
      end: number,
      lo: number,
      hi: number,
      pad = 0,
      side = 1,
    ) {
      const points: number[] = [],
        indices: number[] = [];
      for (let i = start; i <= end; i++) {
        const [x, b, t, w] = sections[i];
        for (let k = 0; k <= 32; k++) {
          const angle = (lo + ((hi - lo) * k) / 32) * pi,
            round = (q: number) =>
              Math.sign(q) * Math.pow(Math.abs(q), fast ? 0.69 : 0.4);
          points.push(
            x + (pad * Math.max(0, x - 4)) / 4,
            (b + t) / 2 + ((t - b) / 2 + pad) * round(Math.cos(angle)),
            side * (w + pad) * round(Math.sin(angle)),
          );
          if (i > start && k) {
            const j = points.length / 3 - 1;
            indices.push(j - 34, j - 33, j, j - 34, j, j - 1);
          }
        }
      }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(points, 3));
      g.setIndex(indices);
      g.computeVertexNormals();
      mesh(shell, m, g);
    }
    surface(coat, 0, sections.length - 1, -1, 1);
    box(frame, ink, -0.53, 1.06, 0, 14.52, 0.31, 2.55, 0.12);
    box(frame, black, -0.68, 0.642, 0, 5.6, 0.72, 2.14, 0.08);
    for (const s of [-1, 1]) {
      const wheels = piece(0.16, s * 1.82, -0.64, 0);
      bogie(wheels, s * 5.08 - 0.34);
      const side = piece(0.201, 0, 0.88, s * 2.92);
      if (fast) {
        surface(navy, 0, 8, 0.63, 0.644, 0.015, s);
        for (const x of [5.91, 6.268, 6.617]) {
          const z = s * (1.174 - (x - 5.91) * 0.144),
            y = 2.06 - (x - 5.91) * 0.232;
          oval(shell, ink, x, y, z, 0.175, 0.112, 0.119);
          oval(
            shell,
            led,
            x + 0.026,
            y + 0.022,
            z + s * 0.052,
            0.109,
            0.076,
            0.103,
          );
        }
        rod(
          shell,
          steel,
          0.015,
          [4, 3.49, s * 0.219],
          [5.38, 2.745, s * 0.736],
        );
        surface(navy, 0, 5, 0.286, 0.492, 0.012, s);
        surface(orange, 0, 8, 0.537, 0.58, 0.018, s);
        surface(navy, 0, 9, 0.739, 1, 0.016, s);
        surface(windowMat, 2, 5, -0.31, 0.31, 0.023, s);
        surface(ink, 5, 7, 0.201, 0.411, 0.025, s);
        surface(led, 5, 7, 0.258, 0.312, 0.039, s);
        rod(shell, black, 0.034, [2.34, 3.99, 0], [5.62, 2.6, 0]);
        for (let j = 0; j < 4; j++)
          box(
            side,
            windowMat,
            -6.96 + j * 1.49,
            3,
            s * 1.52,
            1.18,
            0.718,
            0.078,
            0.038,
          );
      } else if (diesel) {
        surface(red, 0, 7, 0.555, 0.743, 0.02, s);
        box(frame, red, 7.315, 0.84, 0, 1.32, 0.79, 2.88, 0.07);
        box(
          shell,
          windowMat,
          6.704,
          3.414,
          s * 0.676,
          0.081,
          1.035,
          1.137,
          0.038,
        ).rotation.z = 0.103;
        box(shell, windowMat, 5.27, 3.367, s * 1.508, 1.733, 1.11, 0.062, 0.03);
        for (let i = 0; i < 6; i++) {
          box(
            side,
            ink,
            -6.98 + i * 1.62,
            3.083,
            s * 1.213,
            1.38,
            1.105,
            0.075,
          );
          for (let j = 0; j < 10; j++)
            box(
              side,
              steel,
              -6.98 + i * 1.62,
              2.608 + j * 0.105,
              s * 1.264,
              1.34,
              0.029,
              0.047,
            );
        }
        for (let j = 0; j < 13; j++)
          rod(
            side,
            silver,
            0.026,
            [-7.72 + j * 0.88, 1.24, s * 1.56],
            [-7.72 + j * 0.88, 2.18, s * 1.56],
          );
        rod(side, gold, 0.039, [-7.73, 2.18, s * 1.56], [2.96, 2.18, s * 1.56]);
        box(frame, ink, -2.48, 1.27, s * 1.389, 10.97, 0.111, 0.58);
        for (const y of [2.08, 3.994])
          rod(
            shell,
            led,
            0.122,
            [y > 3 ? 6.56 : 7.78, y, s * (y > 3 ? 0.169 : 0.854)],
            [y > 3 ? 6.78 : 7.88, y, s * (y > 3 ? 0.169 : 0.854)],
          );
      } else {
        surface(navy, 0, 4, 0.339, 0.526, 0.012, s);
        surface(accent, 0, 6, 0.563, 0.639, 0.022, s);
        box(
          shell,
          windowMat,
          7.98,
          2.99,
          s * 0.594,
          0.14,
          1.547,
          1.179,
          0.07,
        ).rotation.z = 0.147;
        box(shell, led, 8.091, 1.964, s * 0.816, 0.085, 0.14, 0.519, 0.035);
        box(shell, windowMat, 6.74, 3, s * 1.493, 1.19, 1.03, 0.063);
        for (let j = 0; j < 6; j++)
          box(
            side,
            windowMat,
            -7.06 + j * 2.032,
            2.956,
            s * 1.513,
            1.579,
            1.04,
            0.06,
            0.028,
          );
      }
      if (!diesel)
        for (const x of fast ? [-0.77] : [-5.93, -0.025, 5.083]) {
          box(side, ink, x, 2.339, s * 1.538, 1.168, 2.407, 0.052, 0.024);
          box(side, coat, x, 2.34, s * 1.566, 1.114, 2.345, 0.035);
          box(side, windowMat, x, 2.923, s * 1.589, 0.828, 0.928, 0.044, 0.022);
          box(side, accent, x, 1.92, s * 1.593, 1.11, 0.123, 0.022);
          box(side, steel, x + 0.39, 2.15, s * 1.61, 0.042, 0.21, 0.04);
        }
      if (!diesel) {
        for (let j = 0; j < 7; j++)
          box(
            side,
            steel,
            -7.16 + j * 0.108,
            1.689,
            s * 1.437,
            0.047,
            0.274,
            0.12,
          );
        label(
          side,
          'NR  /  0' + (id + 1),
          1.64,
          1.903,
          s * 1.547,
          1.345,
          0.202,
          s > 0 ? 0 : pi,
        );
      } else {
        for (let j = 0; j < 7; j++)
          box(shell, rubber, 7.827, 1.703 + j * 0.082, 0, 0.061, 0.035, 1.032);
        for (const z of [-0.82, 0.82]) {
          rod(shell, ink, 0.155, [7.751, 2.261, z], [7.867, 2.261, z]);
          rod(shell, led, 0.1, [7.866, 2.261, z], [7.888, 2.261, z]);
          rod(shell, black, 0.021, [6.782, 2.862, z * 0.55], [6.727, 3.628, z]);
        }
      }
      const panelZ = diesel ? 1.28 : 1.541;
      for (let j = 0; j < 6; j++) {
        const x = -7.7 + j * 1.54;
        rod(side, steel, 0.009, [x, 1.558, s * panelZ], [x, 2.09, s * panelZ]);
        for (const y of [1.574, 2.072])
          oval(side, silver, x, y, s * (panelZ + 0.012), 0.019, 0.019, 0.018);
      }
      if (diesel) {
        box(side, black, 4.179, 3.266, s * 1.526, 0.626, 1.283, 0.044);
        box(side, steel, 4.179, 3.236, s * 1.551, 0.56, 1.195, 0.038);
        box(side, windowMat, 4.179, 3.422, s * 1.58, 0.434, 0.699, 0.032);
        for (let j = 0; j < 3; j++)
          box(
            side,
            steel,
            4.15,
            0.432 + j * 0.22,
            s * 1.348,
            0.717,
            0.048,
            0.301,
          );
        rod(
          side,
          gold,
          0.021,
          [3.718, 0.84, s * 1.563],
          [3.718, 2.64, s * 1.563],
        );
        rod(
          shell,
          ink,
          0.019,
          [6.757, 2.866, s * 0.212],
          [6.732, 3.467, s * 0.934],
        );
        box(shell, ink, 6.728, 4.012, 0, 0.081, 0.2, 0.993);
      } else {
        for (let j = 0; j < 3; j++)
          box(
            frame,
            steel,
            -0.61 + j * 0.232,
            0.719,
            s * 1.364,
            0.123,
            0.231,
            0.015,
          );
        for (let j = 0; j < 9; j++)
          box(
            frame,
            steel,
            1.117 + j * 0.084,
            0.733,
            s * 1.37,
            0.032,
            0.27,
            0.03,
          );
        if (!fast)
          label(
            shell,
            '01    JAKARTA',
            7.99,
            3.542,
            0,
            1.73,
            0.247,
            pi / 2,
            '#ffa84f',
            '#091321',
          );
      }
      label(
        side,
        'NALA',
        diesel ? 4.84 : -3.709,
        diesel ? 2.382 : 2.014,
        s * 1.56,
        2.19,
        0.431,
        s > 0 ? 0 : pi,
      );
      for (let j = 0; j < 4; j++)
        box(
          side,
          rubber,
          -2.33 + j * 1.21,
          0.688,
          s * 1.262,
          1.132,
          0.552,
          0.194,
          0.047,
        );
    }

    box(roof, coat, -3.26, diesel ? 3.91 : 4.071, 0, 8.81, 0.196, 2.028, 0.091);
    for (let j = 0; j < 3; j++) {
      box(
        roof,
        steel,
        -6.12 + j * 2.9,
        diesel ? 4.07 : 4.232,
        0,
        2.3,
        0.201,
        1.636,
        0.08,
      );
      for (let k = 0; k < 11; k++)
        box(
          roof,
          ink,
          -7 + j * 2.9 + k * 0.177,
          diesel ? 4.18 : 4.339,
          0,
          0.065,
          0.027,
          1.28,
        );
    }
    if (!diesel)
      for (const z of [-0.54, 0.54]) {
        rod(roof, ink, 0.046, [-4, 4.37, z], [-2.07, 4.96, z]);
        rod(roof, red, 0.043, [-2.07, 4.96, z], [-3.91, 5.58, z]);
        rod(roof, ink, 0.037, [-3.91, 5.58, -1.03], [-3.91, 5.58, 1.03]);
      }
    else box(shell, black, 8.056, 0.804, 0, 0.57, 0.325, 0.444);
    shadow(root, -0.32, 0, 24, 5.9);
    for (let i = 0; i < 4; i++) {
      const car = group(root);
      coaches[id].push(car);
      box(car, coat, 0, 2.54, 0, 15.83, 3.032, 3.024, 0.319);
      box(car, black, 8.086, 2.39, 0, 0.624, 2.72, 2.42, 0.17);
      box(car, ink, 0, 1, 0, 15.46, 0.451, 2.67);
      for (const s of [-1, 1]) {
        bogie(car, s * 5.28);
        box(car, navy, 0, 2.94, s * 1.515, 15.3, 1.094, 0.038);
        box(car, accent, 0, 2.176, s * 1.517, 15.4, 0.17, 0.04);
        for (let j = 0; j < 9; j++)
          box(
            car,
            windowMat,
            -5.64 + j * 1.41,
            2.942,
            s * 1.548,
            1.138,
            0.859,
            0.071,
            0.035,
          );
        box(car, black, s * 6.96, 2.34, 1.554, 1.16, 2.45, 0.056);
        const door = group(car);
        doors.push(door);
        box(door, silver, s * 6.96, 2.34, 1.624, 1.134, 2.42, 0.089);
        box(door, windowMat, s * 6.96, 2.951, 1.684, 0.774, 0.735, 0.041);
      }
      for (let k = 0; k < 7; k++)
        box(car, rubber, 7.939 + k * 0.061, 2.464, 0, 0.029, 2.903, 2.669);
      box(car, steel, 0, 4.091, 0, 13.764, 0.115, 1.79, 0.057);
      for (const s of [-1, 1]) {
        for (let k = 0; k < 3; k++) {
          box(
            car,
            silver,
            -4.46 + k * 4.47,
            4.224,
            0,
            2.829,
            0.211,
            1.63,
            0.09,
          );
          for (let j = 0; j < 12; j++)
            box(
              car,
              ink,
              -5.553 + k * 4.47 + j * 0.19,
              4.337,
              0,
              0.076,
              0.021,
              1.375,
            );
          box(
            car,
            ink,
            -2.61 + k * 2.66,
            0.721,
            s * 0.936,
            2.417,
            0.576,
            0.69,
            0.093,
          );
        }
        for (let j = 0; j < 9; j++) {
          const x = -5.64 + j * 1.41;
          box(car, steel, x, 2.939, s * 1.539, 1.196, 0.912, 0.029);
          box(car, silver, x, 3.305, s * 1.592, 1.096, 0.022, 0.015);
          box(car, navy, x + 0.469, 2.942, s * 1.593, 0.081, 0.806, 0.011);
        }
        for (const y of [1.292, 1.366, 1.44])
          box(car, steel, 0, y, s * 1.512, 12.669, 0.019, 0.016);
        label(
          car,
          ['01   ECONOMY', '02   EXECUTIVE', '03   LUXURY', '04   BISTRO'][i],
          4.843,
          1.837,
          s * 1.541,
          2.313,
          0.303,
          s === 1 ? 0 : pi,
        );
        label(
          car,
          'NALA',
          -4.833,
          1.821,
          s * 1.543,
          1.513,
          0.385,
          s === 1 ? 0 : pi,
        );
      }
      shadow(car, 0, 0, 23, 5);
    }
  }
  for (let i = 0; i < 3; i++) build(i);
  const track = group(scene),
    world = group(scene),
    station = group(scene),
    people = group(station),
    tunnel = group(scene);
  const bridge = group(scene),
    meadow = group(scene);
  const truss = mat(0x763f37),
    paddy = mat(0x9fac49),
    water = mat(0x33697b),
    hills = mat(0x476562),
    pine = mat(0x264c35);
  box(bridge, water, 0, -0.419, 0, 41, 0.044, 80);
  for (const side of [-1, 1]) {
    for (let j = -5; j <= 5; j++) {
      const x = j * 4;
      box(bridge, steel, x, -0.313, side * 2.168, 0.52, 1.225, 0.419);
      for (const y of [0.86, 1.214])
        box(bridge, truss, x, y, side * 2.17, 4, 0.094, 0.085);
      rod(
        bridge,
        truss,
        0.068,
        [x, -0.287, side * 2.17],
        [x, 1.242, side * 2.17],
      );
      rod(
        bridge,
        truss,
        0.052,
        [x, -0.287, side * 2.17],
        [x + 4, 1.23, side * 2.17],
      );
      if (j % 2 === 0) box(bridge, silver, x, -0.233, 0, 0.88, 0.336, 5.634);
    }
    const geom = new T.PlaneGeometry(540, 70, 270, 35);
    geom.rotateX(-pi / 2);
    const pos = geom.attributes.position;
    for (let k = 0; k < pos.count; k++) {
      const x = pos.getX(k),
        z = pos.getZ(k),
        h = 1 - Math.abs(z / 35);
      pos.setY(
        k,
        h *
          (17 +
            4 * Math.sin(x * 0.165) +
            2 * Math.cos((x + z) * 0.364) +
            Math.cos(x * 2 + z)) -
          1.84,
      );
    }
    geom.computeVertexNormals();
    mesh(world, hills, geom, 0, 0, side * 68);
  }
  const gravel = mat(0x645f54),
    grass = mat(0x739346),
    leaf = mat(0x315735),
    concrete = mat(0xaaa9a0);
  for (const s of [-1, 1]) {
    box(track, steel, 0, -0.03, s * 0.79, 350, 0.14, 0.105);
    box(track, steel, 0, -0.135, s * 0.79, 350, 0.066, 0.212);
    box(world, gravel, 0, -0.369, s * 0.91, 350, 0.27, 2.08);
    box(world, grass, 0, -1.28, s * 37, 460, 1, 70);
    for (let i = -8; i < 18; i++) {
      const x = i * 10;
      if (s < 0) box(world, steel, x, 3.36, s * 3.4, 0.144, 8.14, 0.144);
      if (s < 0) box(world, steel, x, 6.19, s * 1.65, 0.101, 0.11, 3.55);
      if (s < 0)
        rod(world, steel, 0.036, [x, 4.969, s * 3.4], [x, 6.179, s * 1.52]);
      box(world, ink, x, 5.61, 0, 10, 0.034, 0.034);
    }
    for (let i = -12; i < 77; i++) {
      const x = i * 5;
      if (x >= 35 && x <= 76) continue;
      for (let j = 0; j < 7; j++) {
        const z = s * (5.07 + j * 4.05);
        box(meadow, (j + i) % 3 ? paddy : grass, x, -0.68, z, 4.89, 0.17, 3.88);
        if ((i % 4 === 0 && j === 4) || j === 6) {
          const h = 3.5 + Math.sin(i * 23 + j);
          rod(meadow, gravel, 0.123, [x, -0.69, z], [x, h, z]);
          for (let k = 0; k < 6; k++)
            oval(
              meadow,
              k % 2 ? pine : leaf,
              x + Math.sin(k * 7),
              h + 0.56 * Math.sin(i + k),
              z + Math.cos(k),
              1.18,
              1.44,
              1.12,
            );
        }
      }
    }
    if (s === 1)
      for (let i = 0; i < 18; i++) {
        const a = (pi * i) / 17;
        const seg = box(
          tunnel,
          ink,
          0,
          2 + 6 * Math.sin(a),
          6 * Math.cos(a),
          30,
          1.26,
          0.447,
        );
        seg.rotation.x = -a;
      }
    box(tunnel, ink, 0, 0.6, s * 6, 30, 4, 0.48);
    for (let i = -13; i < 15; i += 4)
      box(tunnel, led, i, 3.91, s * 5.493, 1.52, 0.085, 0.089);
  }
  for (let i = -105; i < 204; i++)
    box(track, concrete, i * 0.72, -0.205, 0, 0.232, 0.131, 2.784);
  const ground = box(scene, gravel, 0, -0.38, 0, 340, 0.2, 4);
  box(station, concrete, -13, 0.35, 5.61, 70, 1.354, 7.29);
  box(station, gold, -13, 1.034, 2.27, 70, 0.021, 0.185);
  box(station, white, -13, 6.71, 6.17, 70, 0.248, 9.86);
  for (let j = -5; j < 4; j++) {
    const x = j * 7;
    box(station, steel, x, 3.8, 6.9, 0.235, 5.95, 0.235);
    box(station, ink, x, 6.419, 6.21, 0.244, 0.312, 9.755);
    label(
      station,
      'JAKARTA    /    01',
      x,
      5.68,
      3,
      4.25,
      0.746,
      0,
      'white',
      '#142a40',
    );
    box(station, led, x, 6.304, 4, 4, 0.066, 0.1);
  }
  const skinTones = [0xb87350, 0x864f35, 0xd99a72, 0xdeaa85].map((c) =>
    mat(c, 0, 0.79),
  );
  const cloth = [
    0x365471, 0x9b5137, 0xecd8ae, 0x537260, 0x5f4169, 0x556278,
  ].map((c) => mat(c, 0, 0.86));
  const hair = mat(0x211b1c, 0.04, 0.75),
    brass = mat(0xc99850, 0.68, 0.29);
  const strides: { joint: T.Group; phase: number; side: number }[] = [];
  function human(
    p: Obj,
    x: number,
    y: number,
    z: number,
    k: number,
    seated = false,
    engineer = false,
  ) {
    const a = group(p, x, y, z),
      skin = skinTones[k % 4],
      shirt = engineer ? white : cloth[(k + Math.floor(k / 3)) % 6],
      jacket = engineer ? navy : cloth[(k + 3) % 6];
    if (!engineer) a.scale.y = 0.97 + 0.02 * (k % 4);
    box(a, shirt, 0, 1.129, 0, 0.29, 0.523, 0.372, 0.111);
    oval(a, shirt, 0.012, 1.295, 0, 0.153, 0.106, 0.24);
    rod(a, skin, 0.073, [0, 1.329, 0], [0, 1.471, 0]);
    const head = group(a, 0.021, 1.548, 0);
    head.rotation.y = engineer ? -0.23 : Math.sin(k * 3.45) * 0.48;
    head.rotation.z = seated && !engineer ? -0.14 : 0;
    oval(head, skin, 0, 0, 0, 0.128, 0.165, 0.117);
    oval(head, skin, 0.039, -0.06, 0, 0.094, 0.094, 0.091);
    oval(head, skin, 0.127, -0.025, 0, 0.024, 0.03, 0.022);
    oval(head, hair, -0.018, 0.087, 0, 0.145, 0.114, 0.128);
    oval(head, hair, -0.084, 0.01, 0, 0.075, 0.131, 0.122);
    oval(head, red, 0.126, -0.078, 0, 0.007, 0.005, 0.032);
    for (const s of [-1, 1]) {
      oval(head, skin, -0.018, -0.015, s * 0.114, 0.028, 0.041, 0.015);
      oval(head, black, 0.122, 0.005, s * 0.046, 0.009, 0.009, 0.011);
      rod(
        head,
        hair,
        0.006,
        [0.122, 0.032, s * 0.027],
        [0.102, 0.039, s * 0.074],
      );
      rod(
        a,
        shirt,
        0.028,
        [0.063, 1.376, s * 0.083],
        [0.144, 1.302, s * 0.036],
      );
      const joint = seated ? a : group(a, 0, 0.91, 0);
      const leg = seated ? a : group(joint, 0, -0.91, 0);
      if (!seated) strides.push({ joint, phase: k * 1.8, side: s });
      const knee = [seated ? 0.41 : 0, seated ? 0.854 : 0.51, s * 0.104];
      const foot = seated ? 0.531 : 0;
      rod(leg, navy, 0.088, [0, 0.91, s * 0.104], knee);
      rod(leg, ink, 0.073, knee, [foot, 0.129, s * 0.093]);
      oval(leg, black, foot + 0.05, 0.101, s * 0.093, 0.146, 0.074, 0.076);
      box(
        leg,
        rubber,
        foot + 0.056,
        0.046,
        s * 0.093,
        0.254,
        0.041,
        0.147,
        0.02,
      );
      const elbow = [seated ? 0.087 : -s * 0.051, 1.035, s * 0.238];
      const hand = engineer
        ? [s === 1 ? 0.762 : 0.678, 1.038, s * 0.458]
        : seated
          ? [0.37, 1.011, s * 0.127]
          : [-s * 0.12, 0.81, s * 0.222];
      rod(a, shirt, 0.072, [0.014, 1.283, s * 0.192], elbow);
      rod(a, shirt, 0.059, elbow, hand);
      oval(a, skin, ...(hand as [number, number, number]), 0.077, 0.05, 0.049);
      if (engineer) {
        box(a, navy, 0, 1.39, s * 0.153, 0.137, 0.026, 0.103);
        for (let j = 0; j < 3; j++)
          box(
            a,
            brass,
            -0.041 + j * 0.036,
            1.405,
            s * 0.153,
            0.012,
            0.012,
            0.09,
          );
      }
    }
    if (engineer) {
      rod(a, navy, 0.027, [0.153, 1.342, 0], [0.151, 1.098, 0]);
      box(a, navy, 0.154, 1.245, 0.102, 0.013, 0.051, 0.081);
      oval(head, navy, -0.014, 0.164, 0, 0.173, 0.087, 0.168);
      oval(head, ink, 0.123, 0.123, 0, 0.131, 0.017, 0.138);
      oval(head, brass, 0.153, 0.174, 0, 0.013, 0.031, 0.026);
      box(a, black, -0.221, 0.969, 0, 0.122, 0.89, 0.57, 0.052);
      box(a, navy, -0.23, 1.448, 0, 0.163, 0.244, 0.435, 0.076);
    } else {
      if (k % 3 === 1) oval(head, hair, -0.115, -0.063, 0, 0.089, 0.229, 0.142);
      if (k % 4 === 2) {
        oval(head, jacket, -0.068, 0.002, 0, 0.147, 0.207, 0.155);
        oval(a, jacket, -0.015, 1.387, 0, 0.165, 0.078, 0.181);
      }
      if (!seated) {
        box(a, jacket, -0.213, 1.133, 0, 0.215, 0.457, 0.341, 0.09);
        box(a, ink, -0.318, 1.093, 0, 0.056, 0.179, 0.282, 0.024);
        for (const s of [-1, 1])
          rod(
            a,
            jacket,
            0.021,
            [-0.229, 1.334, s * 0.122],
            [0.106, 1.371, s * 0.121],
          );
        if (k % 2 === 0) {
          box(
            a,
            cloth[(k + 1) % 6],
            -0.285,
            0.337,
            0.349,
            0.288,
            0.517,
            0.347,
            0.055,
          );
          rod(a, steel, 0.014, [-0.298, 0.501, 0.349], [-0.126, 0.793, 0.257]);
          for (const s of [-1, 1])
            oval(
              a,
              black,
              -0.32,
              0.089,
              0.349 + s * 0.114,
              0.051,
              0.059,
              0.043,
            );
        }
      } else if (k % 2)
        box(a, ink, 0.364, 1.061, 0.04, 0.034, 0.19, 0.114, 0.014).rotation.z =
          -0.4;
    }
    return a;
  }
  for (let j = 0; j < 10; j++)
    human(
      people,
      -9.46 - 16.42 * (j % 3),
      1.029,
      2.27 + Math.floor(j / 3) * 0.738,
      j,
    ).rotation.y = pi * 0.5;
  const cab = group(scene),
    inside = group(scene);
  box(cab, ink, 1.23, 1.956, 0, 1.32, 0.858, 3.2, 0.146);
  box(cab, navy, 0.916, 2.396, 0, 0.93, 0.16, 2.94, 0.074);
  for (const s of [-1, 1]) {
    box(cab, rubber, 1.715, 3.126, s * 1.39, 0.301, 2.96, 0.174).rotation.z =
      0.153;
    box(cab, ink, 0.334, 3.104, s * 1.509, 3.26, 3.16, 0.15);
    box(cab, black, 0.942, 2.586, s * 0.592, 0.181, 0.449, 0.73, 0.053);
    label(
      cab,
      s === 1 ? 'NR    /    47' : '●    ONLINE',
      0.83,
      2.64,
      s * 0.593,
      0.566,
      0.121,
      -pi / 2,
      '#73f5e4',
      '#102936',
    );
    for (let i = 0; i < 7; i++)
      box(
        cab,
        i === 4 ? orange : steel,
        0.594,
        2.494,
        s * (0.332 + i * 0.09),
        0.073,
        0.045,
        0.048,
      );
    rod(cab, steel, 0.026, [0.65, 2.43, s * 1.064], [0.584, 2.75, s * 1.076]);
    box(cab, black, 0.58, 2.756, s * 1.076, 0.113, 0.074, 0.183, 0.031);
  }
  box(cab, black, 0.866, 4.126, 0, 3.36, 0.58, 3.33);
  box(cab, black, 0.99, 2.661, 0, 0.126, 0.505, 0.511, 0.045);
  label(cab, 'KM / H', 0.892, 2.521, 0, 0.308, 0.069, -pi / 2, '#8ccaca');
  const dial = group(cab, 0.878, 2.643, 0);
  for (let i = 0; i < 19; i++) {
    const a = (i * pi) / 18;
    box(
      dial,
      i > 14 ? orange : led,
      0,
      0.177 * Math.sin(a),
      0.177 * Math.cos(a),
      0.03,
      0.026,
      0.011,
    ).rotation.x = pi / 2 - a;
  }
  const needle = group(dial);
  box(needle, orange, -0.03, 0, 0.075, 0.023, 0.015, 0.154);
  human(cab, -0.324, 1.467, 0.014, 0, true, true);
  for (const s of [-1, 1]) {
    for (let j = 0; j < 4; j++) {
      box(
        cab,
        j === 2 ? red : steel,
        0.811,
        2.56,
        s * (0.393 + j * 0.113),
        0.044,
        0.033,
        0.072,
      );
      box(
        cab,
        j === 2 ? gold : led,
        0.806,
        2.715,
        s * (0.397 + j * 0.113),
        0.047,
        0.014,
        0.076,
      );
    }
    rod(cab, black, 0.014, [1.71, 2.56, s * 0.973], [1.745, 3.213, s * 0.69]);
    rod(cab, black, 0.012, [1.747, 2.913, s * 0.84], [1.747, 3.438, s * 0.57]);
  }
  const chairs: T.Group[] = [];
  box(inside, navy, 0, 1, 0, 22, 0.139, 3.18);
  box(inside, cream, 0, 3.912, 0, 22, 0.236, 3.16);
  box(inside, white, 10, 2.4, 0, 0.17, 3, 3.1);
  box(inside, navy, 9.872, 2.18, 0, 0.111, 2.36, 1.02);
  label(
    inside,
    'NALA RAILWAY',
    9.75,
    3.541,
    0,
    1.993,
    0.283,
    -pi / 2,
    'white',
    '#122944',
  );
  for (const s of [-1, 1]) {
    box(inside, white, 0, 1.64, s * 1.547, 22, 1.286, 0.12);
    box(inside, cream, 0, 3.54, s * 1.547, 22, 0.675, 0.14);
    box(inside, silver, 0, 3.36, s * 1.29, 22, 0.243, 0.489, 0.081);
    box(inside, led, 0, 3.778, s * 0.703, 22, 0.057, 0.09);
    for (let j = -6; j < 7; j++)
      box(inside, white, j * 1.61, 2.709, s * 1.567, 0.204, 1.307, 0.148);
  }
  for (const s of [-1, 1]) {
    box(inside, steel, 0, 2.144, s * 1.476, 22, 0.076, 0.105);
    for (let j = -6; j <= 6; j++) {
      box(inside, rubber, 1.61 * j, 2.713, s * 1.49, 0.233, 1.044, 0.041);
      box(inside, cream, 1.61 * j, 2.718, s * 1.453, 0.195, 1.096, 0.063);
      box(inside, ink, 1.61 * j, 3.206, s * 1.312, 0.241, 0.032, 0.089);
      box(inside, led, 1.61 * j, 3.187, s * 1.31, 0.089, 0.028, 0.073);
    }
  }
  for (let type = 0; type < 2; type++) {
    const layer = group(inside);
    chairs.push(layer);
    for (const s of [-1, 1])
      for (let j = -4; j < 6; j++) {
        const x = j * 1.55;
        for (let place = 0; place < 2; place++) {
          const z = s * (0.653 + 0.538 * place),
            col = type ? navy : cloth[3];
          box(
            layer,
            col,
            x,
            1.987,
            z,
            0.159,
            type ? 1.159 : 1.043,
            0.512,
            0.075,
          ).rotation.z = type ? 0.107 : 0.044;
          box(layer, col, x + 0.21, 1.49, z, 0.566, 0.169, 0.505, 0.072);
          box(layer, ink, x + 0.16, 1.246, z, 0.31, 0.376, 0.312);
          box(layer, cream, x - 0.051, 2.448, z, 0.193, 0.263, 0.417, 0.066);
          box(
            layer,
            rubber,
            x + 0.148,
            1.714,
            z - s * 0.244,
            0.517,
            0.083,
            0.056,
            0.027,
          );
          box(
            layer,
            type ? black : steel,
            x - 0.115,
            2.105,
            z,
            0.044,
            0.261,
            0.367,
            0.021,
          );
          if (type) {
            box(layer, windowMat, x - 0.146, 2.107, z, 0.02, 0.206, 0.326);
            box(layer, silver, x - 0.101, 1.788, z, 0.028, 0.233, 0.363);
          }
          if ((j + place + s) % 3 !== 0)
            human(layer, x + 0.177, 0.694, z, j + place + 7, true);
        }
      }
  }
  const wood = mat(0x613823, 0.09, 0.49),
    leather = mat(0x944729, 0.08, 0.52),
    linen = mat(0xe7d0a9, 0.02, 0.78);
  const glow = new T.MeshBasicMaterial({ color: 0xffd696 });
  // A shared grain map keeps the trim continuous along the carriage.
  const grain = document.createElement('canvas');
  grain.width = 512;
  grain.height = 256;
  const gc = grain.getContext('2d')!;
  gc.fillStyle = '#eed4b7';
  gc.fillRect(0, 0, 512, 256);
  for (let j = 0; j < 256; j++) {
    gc.strokeStyle =
      'rgba(75,36,11,' + (0.093 + 0.09 * Math.sin(j * 100)) + ')';
    gc.beginPath();
    gc.moveTo(0, j);
    gc.bezierCurveTo(120, j + 7 * Math.cos(j * 0.04), 400, j - 4, 512, j);
    gc.stroke();
  }
  wood.map = new T.CanvasTexture(grain);
  wood.map.colorSpace = T.SRGBColorSpace;
  const suite = group(inside);
  chairs.push(suite);
  box(suite, wood, 0, 3.734, 0, 22, 0.103, 1.34, 0.042);
  box(suite, ink, 0, 1.085, 0, 22, 0.04, 0.73);
  box(suite, wood, 9.695, 2.19, 0, 0.096, 2.287, 2.92);
  label(
    suite,
    'L U X U R Y',
    9.612,
    2.636,
    0,
    1.592,
    0.276,
    -pi / 2,
    '#f6dcaf',
  );
  for (const s of [-1, 1]) {
    box(suite, brass, 0, 1.112, s * 0.33, 22, 0.017, 0.018);
    box(suite, wood, 0, 3.323, s * 1.232, 22, 0.319, 0.534, 0.064);
    box(suite, glow, 0, 3.17, s * 1.061, 22, 0.046, 0.063);
    box(suite, glow, 0, 3.655, s * 0.625, 22, 0.036, 0.045);
    box(suite, wood, 0, 2.097, s * 1.431, 22, 0.21, 0.147);
    for (let j = -3; j <= 4; j++) {
      const x = 2.22 * j,
        z = s * 0.921;
      const pod = group(suite, x, 0, z);
      box(pod, wood, -0.229, 1.994, 0, 0.173, 1.827, 1.118, 0.076);
      box(pod, brass, -0.241, 2.907, 0, 0.141, 0.023, 1.032, 0.011);
      box(pod, wood, 0.165, 1.936, -s * 0.516, 0.935, 1.68, 0.091, 0.045);
      box(pod, linen, 0.149, 2.003, -s * 0.46, 0.832, 1.399, 0.04, 0.02);
      box(pod, glow, 0.16, 2.745, -s * 0.461, 0.803, 0.019, 0.026);
      box(pod, brass, 0.641, 1.98, -s * 0.513, 0.019, 1.481, 0.091);
      box(pod, black, -0.323, 2.336, 0, 0.077, 0.497, 0.816, 0.037);
      label(
        pod,
        'NALA   /   03',
        -0.366,
        2.347,
        0,
        0.749,
        0.339,
        -pi / 2,
        '#efd4aa',
        '#132638',
      );
      box(pod, brass, -0.36, 2.132, 0, 0.015, 0.011, 0.713);
      box(pod, ink, 0.426, 1.306, 0, 1.144, 0.399, 0.864, 0.106);
      box(pod, leather, 0.526, 1.543, 0, 0.967, 0.201, 0.807, 0.093);
      box(
        pod,
        leather,
        0.153,
        2.077,
        0,
        0.271,
        1.165,
        0.829,
        0.131,
      ).rotation.z = 0.216;
      for (const side of [-1, 1]) {
        box(
          pod,
          leather,
          0.243,
          2.067,
          side * 0.347,
          0.291,
          1.035,
          0.141,
          0.069,
        ).rotation.z = 0.19;
        box(pod, wood, 0.694, 1.547, side * 0.437, 0.968, 0.563, 0.136, 0.061);
        box(
          pod,
          leather,
          0.684,
          1.852,
          side * 0.437,
          0.94,
          0.092,
          0.141,
          0.043,
        );
        rod(
          pod,
          linen,
          0.005,
          [0.383, 1.797, side * 0.267],
          [0.217, 2.484, side * 0.267],
        );
      }
      for (let k = 0; k < 6; k++)
        box(
          pod,
          leather,
          0.344 - k * 0.022,
          1.865 + k * 0.101,
          0,
          0.05,
          0.09,
          0.522,
          0.023,
        );
      box(pod, linen, 0.167, 2.511, 0, 0.217, 0.303, 0.623, 0.093).rotation.z =
        0.162;
      box(
        pod,
        leather,
        1.153,
        1.397,
        0,
        0.525,
        0.133,
        0.744,
        0.064,
      ).rotation.z = -0.48;
      box(pod, wood, 1.504, 1.897, s * 0.228, 0.514, 0.066, 0.531, 0.032);
      rod(
        pod,
        cream,
        0.065,
        [1.484, 1.935, s * 0.254],
        [1.484, 2.069, s * 0.254],
      );
      rod(
        pod,
        wood,
        0.057,
        [1.484, 2.07, s * 0.254],
        [1.484, 2.074, s * 0.254],
      );
      rod(
        pod,
        brass,
        0.019,
        [-0.084, 2.564, s * 0.393],
        [0.263, 2.689, s * 0.393],
      );
      oval(pod, glow, 0.263, 2.677, s * 0.393, 0.069, 0.055, 0.053);
      if ((j + s) % 3 === 0 && j !== 0)
        human(pod, 0.439, 0.759, 0, j + 5, true);
      if (j === 0 && s < 0) {
        const lamp = new T.PointLight(0xffce89, 1.04, 2.95);
        lamp.position.set(0.54, 2.645, -0.221);
        pod.add(lamp);
        box(
          pod,
          linen,
          0.428,
          1.849,
          0.077,
          0.167,
          0.386,
          0.467,
          0.078,
        ).rotation.z = 0.323;
      }
    }
  }
  // Dining coach, with a service counter beyond the two-seat booths.
  const dining = group(inside),
    wash = group(inside);
  chairs.push(dining, wash);
  const jade = mat(0x12564e, 0.14, 0.54),
    tile = mat(0x90aaa6, 0.15, 0.28),
    porcelain = mat(0xfafafa, 0.12, 0.2);
  const warm = new T.MeshBasicMaterial({ color: 0xffdf9f });
  box(dining, wood, 0, 1.081, 0, 21, 0.052, 3.05);
  box(dining, wood, 0, 3.702, 0, 21, 0.124, 1.18);
  for (const s of [-1, 1]) {
    box(dining, brass, 0, 1.112, s * 0.39, 21, 0.01, 0.028);
    box(dining, wood, 0, 2.138, s * 1.427, 21, 0.144, 0.13);
    box(dining, warm, 0, 3.233, s * 1.139, 21, 0.03, 0.12);
    for (let j = -2; j <= 1; j++) {
      const x = j * 2.57,
        z = s * 0.981;
      const booth = group(dining, x, 0, z);
      rod(booth, brass, 0.059, [0, 1.09, 0], [0, 1.872, 0]);
      box(booth, wood, 0, 1.858, 0, 0.923, 0.097, 0.99, 0.04);
      box(booth, linen, 0, 1.915, 0, 0.891, 0.026, 0.97, 0.01);
      rod(booth, brass, 0.014, [0, 3.724, 0], [0, 2.981, 0]);
      rod(booth, jade, 0.166, [0, 2.966, 0], [0, 2.834, 0]);
      oval(booth, warm, 0, 2.827, 0, 0.148, 0.042, 0.148);
      for (const d of [-1, 1]) {
        box(booth, wood, d * 0.961, 1.319, 0, 0.559, 0.412, 1.014, 0.06);
        box(booth, jade, d * 0.967, 1.557, 0, 0.629, 0.176, 1.021, 0.08);
        box(booth, jade, d * 1.16, 1.952, 0, 0.194, 0.948, 1.024, 0.091);
        for (let k = -3; k <= 3; k++)
          box(
            booth,
            jade,
            d * 1.078,
            2.007,
            k * 0.128,
            0.061,
            0.68,
            0.113,
            0.028,
          );
        rod(
          booth,
          porcelain,
          0.173,
          [d * 0.239, 1.934, 0],
          [d * 0.239, 1.961, 0],
        );
        oval(booth, cream, d * 0.239, 1.98, 0, 0.103, 0.049, 0.108);
        for (let k = 0; k < 3; k++)
          oval(
            booth,
            k === 0 ? jade : orange,
            d * 0.194,
            2.014,
            k * 0.048 - 0.054,
            0.035,
            0.024,
            0.029,
          );
        rod(
          booth,
          porcelain,
          0.064,
          [d * 0.221, 1.933, s * 0.327],
          [d * 0.221, 2.074, s * 0.327],
        );
        rod(
          booth,
          wood,
          0.055,
          [d * 0.221, 2.075, s * 0.327],
          [d * 0.221, 2.079, s * 0.327],
        );
        if ((j + s + d) % 3 === 0 || (j === 0 && d === 1 && s === -1)) {
          const guest = human(booth, d * 0.932, 0.748, 0, j + 6 + d, true);
          guest.rotation.y = d > 0 ? pi : 0;
        }
      }
    }
  }
  box(dining, wood, 6.145, 1.589, 0, 1, 1.018, 2.98, 0.066);
  for (let k = -10; k <= 10; k++)
    box(dining, brass, 5.631, 1.59, k * 0.133, 0.024, 0.942, 0.019);
  box(dining, cream, 6.049, 2.126, 0, 1.033, 0.09, 3.021, 0.035);
  box(dining, jade, 8.16, 2.47, 0, 0.202, 2.826, 3.04);
  label(
    dining,
    'NALA   /   BISTRO',
    8.035,
    3.195,
    0,
    2.58,
    0.393,
    -pi / 2,
    '#ffdc9a',
    '#0f3834',
  );
  human(dining, 6.837, 1.11, 0.43, 3).rotation.y = pi;
  box(dining, steel, 6, 2.452, -0.791, 0.51, 0.568, 0.894, 0.067);
  box(dining, ink, 5.742, 2.417, -0.791, 0.059, 0.337, 0.794);
  const cafeLight = new T.PointLight(0xffdfab, 3.2, 4.8);
  cafeLight.position.set(0, 2.739, -0.89);
  dining.add(cafeLight);
  // Enclosed washroom at the end of the dining car.
  box(wash, tile, 2.208, 2.414, 0, 0.122, 2.786, 3.1);
  box(wash, concrete, 0, 1.104, 0, 5, 0.062, 3.07);
  for (let k = -4; k <= 4; k++) {
    box(wash, cream, 2.141, 2.422, k * 0.344, 0.008, 2.761, 0.009);
    box(wash, steel, 0, 1.137, k * 0.344, 5, 0.005, 0.009);
    box(wash, steel, k * 0.407, 1.137, 0, 0.009, 0.005, 3.06);
  }
  for (const s of [-1, 1]) {
    box(wash, white, 0, 2.422, s * 1.422, 5, 2.88, 0.122);
    box(wash, steel, 0, 1.207, s * 1.35, 5, 0.13, 0.036);
  }
  for (let i = 0; i < 8; i++)
    box(wash, cream, 2.141, 1.15 + i * 0.344, 0, 0.008, 0.009, 3.02);
  box(wash, wood, 1.771, 1.578, -0.686, 0.67, 0.84, 1.151, 0.042);
  box(wash, porcelain, 1.701, 2, -0.686, 0.834, 0.114, 1.24, 0.052);
  const bowl = new T.LatheGeometry(
    [
      [0, 0.012],
      [0.115, 0.014],
      [0.216, 0.063],
      [0.266, 0.143],
      [0.29, 0.153],
      [0.302, 0.145],
      [0.255, 0.003],
    ].map(([r, h]) => new T.Vector2(r, h)),
    56,
  );
  mesh(wash, porcelain, bowl, 1.645, 2.058, -0.677).scale.z = 1.44;
  rod(wash, steel, 0.032, [1.645, 2.07, -0.677], [1.645, 2.075, -0.677]);
  rod(wash, porcelain, 0.199, [1.669, 1.134, 0.565], [1.669, 1.382, 0.565]);
  rod(wash, steel, 0.034, [1.987, 2.06, -0.67], [1.987, 2.349, -0.67]);
  rod(wash, steel, 0.036, [1.987, 2.35, -0.67], [1.774, 2.35, -0.67]);
  box(wash, steel, 2.103, 2.874, -0.688, 0.073, 1.054, 1.028, 0.036);
  box(wash, silver, 2.054, 2.874, -0.688, 0.046, 0.984, 0.951, 0.022);
  for (const z of [-1.243, -0.122])
    box(wash, led, 2.074, 2.858, z, 0.069, 0.948, 0.039);
  box(wash, white, 1.568, 2.421, -1.261, 0.215, 0.369, 0.164, 0.053);
  box(wash, jade, 1.451, 2.411, -1.261, 0.016, 0.113, 0.089);
  box(wash, porcelain, 1.865, 1.831, 0.568, 0.34, 0.89, 0.708, 0.113);
  oval(wash, porcelain, 1.538, 1.411, 0.566, 0.463, 0.293, 0.361);
  oval(wash, porcelain, 1.445, 1.678, 0.566, 0.457, 0.054, 0.363);
  oval(wash, steel, 1.445, 1.709, 0.566, 0.382, 0.035, 0.285);
  oval(wash, porcelain, 1.445, 1.741, 0.566, 0.441, 0.04, 0.348);
  box(wash, silver, 2.111, 2.493, 0.542, 0.073, 0.222, 0.398, 0.034);
  for (const z of [0.453, 0.618])
    rod(wash, steel, 0.06, [2.064, 2.493, z], [2.041, 2.493, z]);
  rod(wash, steel, 0.032, [0.61, 2.03, 1.237], [1.907, 2.03, 1.237]);
  for (const x of [0.61, 1.907])
    rod(wash, steel, 0.036, [x, 2.03, 1.237], [x, 2.03, 1.367]);
  rod(wash, cream, 0.112, [1.134, 1.788, 1.235], [1.373, 1.788, 1.235]);
  box(wash, steel, 1.259, 1.91, 1.233, 0.304, 0.019, 0.231);
  label(
    wash,
    'WC    /    04',
    2.117,
    3.118,
    0.561,
    0.734,
    0.19,
    -pi / 2,
    'white',
    '#12564e',
  );
  const wcLight = new T.PointLight(0xfff7e9, 4.8, 4);
  wcLight.position.set(0.635, 3.341, 0.01);
  wash.add(wcLight);

  // Batch repeated hardware without merging animated subassemblies.
  function batch(root: Obj) {
    const sets = new Map<string, T.Mesh[]>();
    root.traverse((o) => {
      if (o instanceof T.Mesh && o.visible && !o.material.transparent) {
        const key = o.geometry.uuid + o.material.uuid;
        const list = sets.get(key) ?? [];
        list.push(o);
        sets.set(key, list);
      }
    });
    root.updateWorldMatrix(true, true);
    const inv = root.matrixWorld.clone().invert();
    sets.forEach((list) => {
      if (list.length < 3) return;
      const inst = new T.InstancedMesh(
        list[0].geometry,
        list[0].material,
        list.length,
      );
      list.forEach((o, i) => {
        inst.setMatrixAt(
          i,
          new T.Matrix4().multiplyMatrices(inv, o.matrixWorld),
        );
        o.removeFromParent();
      });
      root.add(inst);
    });
  }
  // Keep rolling hubs independent of the stationary brake assemblies.
  const moving = [...hubs, ...doors];
  const mounts = moving.map((h) => h.parent!);
  moving.forEach((h) => {
    h.removeFromParent();
    batch(h);
  });
  [
    track,
    world,
    bridge,
    meadow,
    tunnel,
    ...chairs,
    ...coaches.flat(),
    ...parts.flat().map((p) => p.g),
  ].forEach(batch);
  moving.forEach((h, i) => mounts[i].add(h));
  // Blend two moving views over the same track distance while passing the cab wall.
  const exterior = new T.WebGLRenderTarget(1, 1, { samples: 2 });
  const dissolve = new T.Scene(),
    screenCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2);
  const mixMat = new T.MeshBasicMaterial({
    map: exterior.texture,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
  mesh(dissolve, mixMat, plane, 0, 0, -1).scale.set(2, 2, 1);
  const fog = new T.FogExp2(0xcbd7de, 0.0105);
  return {
    draw(t: number, id: number, type: number) {
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      if (!w || !h) return;
      const ratio = Math.min(devicePixelRatio, 1.65);
      if (
        canvas.width !== Math.floor(w * ratio) ||
        canvas.height !== Math.floor(h * ratio)
      ) {
        renderer.setPixelRatio(ratio);
        renderer.setSize(w, h, false);
      }
      camera.aspect = w / h;
      const mobile = w / h < 0.95,
        ride = t >= 0.345,
        seat = t >= 0.812,
        pov = t >= 0.694 && !seat;
      const enter = ease(0.661, 0.694, t);
      scene.fog = ride ? fog : null;
      const dist = 270 * ease(0.426, 1, t) + Math.max(0, t - 1) * 0.4,
        night = ease(0.84, 1, t);
      fog.color.set(0xcbd7de).lerp(new T.Color(0x192344), night);
      fog.density = 0.0105 + 0.036 * night;
      fill.intensity = 0.75 - night * 0.43;
      sun.intensity = 1.36 - night * 1.14;
      scene.environmentIntensity = 0.56 - night * 0.31;
      track.visible = ground.visible = world.visible = ride;
      hubs.forEach((h) => (h.rotation.z = -dist / 0.466));
      track.position.x = -(dist % 0.72);
      bridge.visible = meadow.visible = ride;
      bridge.position.x = 55 - dist;
      meadow.position.x = -dist;
      world.position.x = -(dist % 20);
      station.visible = ride && dist < 57;
      station.position.x = -dist;
      const board = ease(0.357, 0.415, t);
      doors.forEach(
        (g) =>
          (g.position.x =
            -1.155 * (ease(0.346, 0.358, t) - ease(0.415, 0.429, t))),
      );
      for (const { joint, side, phase } of strides)
        joint.rotation.z = side * 0.309 * Math.sin(board * 21 + phase);
      people.position.z = -board * 3.72;
      people.visible = t < 0.418;
      tunnel.visible = ride && t > 0.519 && t < 0.78;
      tunnel.position.x = 121 - dist;
      inside.visible = seat;
      cab.visible = false;
      chairs.forEach((g, i) => (g.visible = i === type));
      trains.forEach((g, i) => (g.visible = i === id && !pov && !seat));
      const spread = ease(0.058, 0.131, t);
      parts[id].forEach(({ g, v, stage }) =>
        g.position
          .copy(v)
          .multiplyScalar(spread * (1 - ease(stage, stage + 0.062, t))),
      );
      coaches[id].forEach((g, i) => {
        g.visible = t > 0.263;
        g.position.x =
          -(i + 1) * (16.42 + 17 * (1 - ease(0.263 + i * 0.011, 0.334, t)));
      });
      const aim = new V(),
        eye = new V();
      if (!ride) {
        const spreadView = ease(0.025, 0.126, t),
          couple = ease(0.25, 0.338, t);
        const a =
          0.776 +
          spreadView * 0.229 -
          0.534 * ease(0.142, 0.257, t) -
          0.269 * couple;
        const d =
          (26.6 + spreadView * 6 + couple * 13) *
          Math.max(1, (mobile ? 1.028 : 1.16) / camera.aspect);
        aim.set(-couple * 8, 3.58 + spreadView * 0.357 - couple * 0.945, 0);
        eye.set(
          aim.x + d * Math.sin(a),
          aim.y + d * (0.161 + spreadView * 0.175),
          d * Math.cos(a),
        );
        // Track the front bogie while its suspension settles into the chassis.
        const inspect = ease(0.14, 0.197, t) * (1 - ease(0.214, 0.273, t));
        const gap = 1 - ease(0.16, 0.222, t);
        const center = new V(4.74 + gap * 1.82, 0.797 - gap * 0.64, 0.48);
        aim.lerp(center, inspect);
        const distance = Math.max(6.05, 4.27 / camera.aspect);
        eye.lerp(
          center.clone().add(new V(distance * 0.36, 0.483, distance)),
          inspect,
        );
        camera.fov = 34;
      } else if (!pov && !seat) {
        const a = ease(0.427, 0.53, t),
          b = ease(0.554, 0.69, t);
        const d = mobile ? 1.31 : 1;
        const depart = ease(0.383, 0.436, t);
        eye.set(
          (14 + a * 3) * d + 7 * b - (1 - depart) * (mobile ? 27.12 : 20),
          3.46 + 6.45 * a - 5.9 * b,
          (5.29 + 16 * a - 19 * b) * d - (1 - depart) * (mobile ? 0.53 : 0),
        );
        aim.set(
          (mobile ? 3.48 : 0) -
            a * 3 +
            b * 12 -
            (1 - depart) * (mobile ? 13.12 : 10.78),
          2,
          0,
        );
        // Ease alongside the train, then turn toward the windscreen.
        const dolly = ease(0.551, 0.694, t);
        eye.lerp(new V(-1.34, 3.36, 2.12), dolly);
        aim.lerp(new V(6.21, 2.89, 0.59), dolly);
        camera.fov = 49 + dolly * (mobile ? 33 : 16);
        if (enter > 0) {
          exterior.setSize(canvas.width, canvas.height);
          camera.position.copy(eye);
          camera.lookAt(aim);
          camera.updateProjectionMatrix();
          renderer.setRenderTarget(exterior);
          renderer.render(scene, camera);
          renderer.setRenderTarget(null);
        }
      } else if (seat) {
        const f = ease(0.812, 0.908, t);
        eye.set(-5.41 + 9.47 * f, 2.526, 0);
        aim.set(9, 2.315, 0);
        camera.fov = mobile ? 96 : 74;
        if (type === 3) {
          const move = ease(0.99, 1.057, t),
            look = ease(0.999, 1.027, t) * (1 - ease(1.033, 1.055, t));
          eye.set(-4.32 + 6.11 * move, 2.53 - 0.14 * look, 0.09);
          aim.set(eye.x + 1, eye.y - 0.13 - 0.163 * look, -0.926 * look);
          camera.fov = mobile ? 98 : 74;
        } else if (type === 4) {
          const turn = ease(1.056, 1.116, t);
          eye.set(mobile ? -0.97 : -0.324, 2.627, 0.016);
          aim.set(1.81, 2.153, -0.5 + turn);
          camera.fov = mobile ? 98 : 68;
        } else if (type === 2) {
          const glide = ease(0.908, 0.949, t),
            look = ease(0.926, 0.95, t),
            back = ease(0.957, 0.993, t);
          eye.set(
            -4.176 + 5.63 * glide + back * 2.11,
            2.479 - 0.16 * look + 0.16 * back,
            0.239 * look * (1 - back),
          );
          const yaw = look * (1 - back) * (mobile ? 2.27 : 2.334);
          aim.set(
            eye.x + Math.cos(yaw),
            eye.y - 0.05 - 0.132 * look * (1 - back),
            eye.z - Math.sin(yaw),
          );
          camera.fov =
            (mobile ? 92 : 76) + look * (1 - back) * (mobile ? 13 : 6);
        }
      }
      if (!seat && enter > 0) {
        trains[id].visible = false;
        cab.visible = true;
        const shoulder = ease(0.659, 0.723, t),
          forward = ease(0.716, 0.762, t);
        eye.set(
          -1.97 + 0.666 * shoulder + 1.363 * forward,
          3.342 - 0.073 * shoulder - 0.137 * forward,
          1.217 -
            (mobile ? 0.849 : 0.65) * shoulder -
            (mobile ? 0.368 : 0.567) * ease(0.747, 0.781, t),
        );
        aim.set(5.71, 2.294 - 0.547 * forward, -0.688 * (1 - forward));
        needle.rotation.x = -2.58 * ease(0.427, 0.789, t);
        camera.fov = (mobile ? 82 : 65) + forward * (mobile ? 10 : 5);
      }
      camera.position.copy(eye);
      camera.lookAt(aim);
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
      if (enter > 0 && enter < 1) {
        mixMat.opacity = 1 - enter;
        renderer.autoClear = false;
        renderer.render(dissolve, screenCam);
        renderer.autoClear = true;
      }
    },
    dispose() {
      scene.traverse((o) => {
        if (o instanceof T.Mesh) {
          o.geometry.dispose();
          o.material.map?.dispose();
          o.material.dispose();
          if (o instanceof T.InstancedMesh) o.dispose();
        }
      });
      mixMat.dispose();
      exterior.dispose();
      env.dispose();
      renderer.dispose();
    },
  };
}
