import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const smooth = T.MathUtils.smoothstep;
const v = (x: number, y: number, z: number) => new T.Vector3(x, y, z);
export function build(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(34, 1, 0.05, 130);
  const sun = new T.DirectionalLight(0xffecc8, 2.25);
  sun.position.set(-9, 15, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1536, 1536);
  Object.assign(sun.shadow.camera, {
    left: -13,
    right: 13,
    top: 12,
    bottom: -12,
    near: 1,
    far: 48,
  });
  sun.shadow.normalBias = 0.023;
  sun.shadow.bias = -0.0003;
  const sky = new T.HemisphereLight(0xfff9ed, 0xd7c2a3, 1.62);
  const fill = new T.DirectionalLight(0xfff6e6, 0.54);
  fill.position.set(5, 5, -8);
  scene.add(sun, sky, fill);
  const group = (parent: T.Object3D = scene) => {
    const g = new T.Group();
    parent.add(g);
    return g;
  };
  const dimensions = group();
  const plot = group(),
    plan = group(),
    foundation = group(),
    frame = group(),
    walls = group(),
    upper = group(),
    roof = group(),
    garden = group(),
    room = group(),
    door = group(),
    survey = group();
  let seed = 154;
  const rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const materials = new Map<string, T.MeshStandardMaterial>();
  function mat(color: string) {
    if (!materials.has(color))
      materials.set(
        color,
        new T.MeshStandardMaterial({ color, roughness: 0.8 }),
      );
    return materials.get(color)!;
  }
  type Finish = T.Material | string;
  function mesh(
    parent: T.Object3D,
    geo: T.BufferGeometry,
    m: Finish,
    x: number,
    y: number,
    z: number,
  ) {
    const obj = new T.Mesh(geo, typeof m === 'string' ? mat(m) : m);
    obj.position.set(x, y, z);
    obj.castShadow = true;
    obj.receiveShadow = true;
    parent.add(obj);
    return obj;
  }
  function box(
    g: T.Object3D,
    m: Finish,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r = 0,
  ) {
    return mesh(
      g,
      r ? new RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d),
      m,
      x,
      y,
      z,
    );
  }
  function cylinder(
    g: T.Object3D,
    m: Finish,
    x: number,
    y: number,
    z: number,
    a: number,
    b: number,
    h: number,
  ) {
    return mesh(g, new T.CylinderGeometry(a, b, h, 24), m, x, y, z);
  }
  function beam(
    g: T.Object3D,
    m: Finish,
    a: T.Vector3,
    b: T.Vector3,
    r: number,
  ) {
    const p = a.clone().lerp(b, 0.5),
      o = cylinder(g, m, p.x, p.y, p.z, r * 0.75, r, a.distanceTo(b));
    o.quaternion.setFromUnitVectors(v(0, 1, 0), b.clone().sub(a).normalize());
    return o;
  }
  function texture(color: string, grain: string, wood = false) {
    const c = document.createElement('canvas');
    c.width = c.height = 512;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = grain;
    for (let i = 0; i < 42000; i++) {
      ctx.globalAlpha = rand() * 0.32;
      ctx.fillRect(
        rand() * 512,
        rand() * 512,
        wood ? rand() * 55 : rand() * 4,
        rand() * 2,
      );
    }
    const map = new T.CanvasTexture(c);
    map.colorSpace = T.SRGBColorSpace;
    return new T.MeshStandardMaterial({ map, roughness: 0.84 });
  }
  const grass = texture('#a6ad73', '#525e30'),
    oak = texture('#ba7950', '#673f25', true),
    stone = texture('#ddceb2', '#9c907b'),
    white = '#f4eddf',
    black = '#2c302c',
    walnut = '#784229';
  const facade = mat('#e9dfc9');
  const glass = new T.MeshStandardMaterial({
    color: 0x81aaa8,
    transparent: true,
    opacity: 0.29,
    roughness: 0.16,
    depthWrite: false,
  });
  const lamp = new T.MeshStandardMaterial({
    color: 0xffedbb,
    emissive: 0xffad4b,
  });
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = shadowCanvas.height = 512;
  const ctx = shadowCanvas.getContext('2d')!;
  ctx.shadowBlur = 42;
  ctx.shadowColor = '#3e2f20';
  ctx.fillStyle = '#3e2f20';
  ctx.fillRect(74, 74, 364, 364);
  const shadow = mesh(
    plot,
    new T.PlaneGeometry(22, 17),
    new T.MeshBasicMaterial({
      map: new T.CanvasTexture(shadowCanvas),
      transparent: true,
      opacity: 0.29,
      depthWrite: false,
    }),
    0.28,
    -1.12,
    -0.1,
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.castShadow = false;
  box(plot, '#80563a', 0, -0.8, 0, 15.96, 0.52, 11.96, 0.08);
  box(plot, '#af7951', 0, -0.46, 0, 16, 0.24, 12, 0.04);
  box(plot, '#67472f', 0, -0.25, 0, 16, 0.2, 12);
  box(plot, grass, 0, -0.077, 0, 16.02, 0.16, 12.02, 0.04);
  // Clustered branching trees around the site boundary.
  function tree(g: T.Group, x: number, z: number, s: number) {
    const t = group(g);
    t.position.set(x, 0, z);
    t.scale.setScalar(s);
    beam(t, '#604731', v(0, 0, 0), v(0.1, 2.7, 0), 0.135);
    for (let i = 0; i < 10; i++) {
      const a = i * 2.4,
        b = v(
          Math.cos(a) * (0.5 + rand() * 0.6),
          2.1 + i * 0.18,
          Math.sin(a) * 0.86,
        );
      beam(t, '#71573a', v(0.06, 1.1 + i * 0.13, 0), b, 0.065);
      for (let j = 0; j < 4; j++) {
        const o = mesh(
          t,
          new T.DodecahedronGeometry(0.45 + rand() * 0.38, 0),
          ['#465934', '#5f7339', '#819145', '#9ca853'][
            Math.min(3, Math.floor(i / 4 + rand() * 1.4))
          ],
          b.x + rand() - 0.5,
          b.y + rand() * 0.65,
          b.z + rand() - 0.5,
        );
        o.scale.y = 0.69;
        o.rotation.y = a + j;
      }
    }
  }
  for (const [x, z, s] of [
    [-6.7, -4.42, 1.13],
    [-7, -1.7, 0.65],
    [5.96, -4.7, 0.93],
    [7, -2.1, 0.67],
    [-6.9, 3.92, 0.52],
    [6.82, 4.65, 0.46],
  ])
    tree(plot, x, z, s);
  for (let i = 0; i < 150; i++) {
    const x = (i % 2 ? 1 : -1) * (6.25 + rand() * 1.45),
      z = rand() * 11 - 5.5;
    const b = mesh(
      plot,
      new T.DodecahedronGeometry(0.1 + rand() * 0.35),
      ['#536231', '#78833b', '#8c994d', '#b9b452'][i % 4],
      x,
      0.14,
      z,
    );
    b.scale.y = 0.55 + rand();
  }
  for (let i = 0; i < 600; i++) {
    const x = rand() * 15.6 - 7.8,
      z = rand() * 11.7 - 5.85;
    mesh(
      survey,
      new T.ConeGeometry(0.026, 0.04 + rand() * 0.11, 3),
      i % 2 ? '#89914d' : '#b7bb74',
      x,
      0.03,
      z,
    );
  }
  for (const x of [-5, 5])
    for (const z of [-4.8, 2.2]) {
      box(survey, walnut, x, 0.27, z, 0.065, 0.54, 0.065);
      box(survey, '#e07737', x, 0.54, z, 0.085, 0.15, 0.085);
    }
  function line(
    g: T.Group,
    x: number,
    z: number,
    w: number,
    d: number,
    y = 0.028,
  ) {
    box(g, '#fffbe9', x, y, z, w, 0.015, d).castShadow = false;
  }
  const ink = '#576553';
  box(dimensions, ink, 0, -0.85, 6.7, 16, 0.025, 0.025);
  box(dimensions, ink, 8.7, -0.85, 0, 0.025, 0.025, 12);
  for (const sign of [-1, 1]) {
    box(dimensions, ink, 8 * sign, -0.85, 6.7, 0.028, 0.025, 0.43);
    box(dimensions, ink, 8.7, -0.85, 6 * sign, 0.43, 0.025, 0.028);
  }
  const markers = [v(0, -0.86, 7.42), v(9.42, -0.86, 0)];
  for (let i = 0; i < 30; i++)
    for (const z of [-4.8, 2.2]) line(survey, -4.9 + i / 3, z, 0.19, 0.04);
  for (let i = 0; i < 21; i++)
    for (const x of [-5, 5]) line(survey, x, -4.7 + i / 3, 0.04, 0.2);
  for (const z of [-4.8, -1.3, 2.2]) line(plan, 0, z, 10, 0.1);
  for (const x of [-5, -1, 2, 5]) line(plan, x, -1.3, 0.1, 7);
  for (let i = 0; i < 15; i++) line(plan, 3.95, 1.7 - i * 0.18, 1.5, 0.045);
  // Structural sequence. Each storey grows from its own slab.
  box(foundation, stone, 0, 0.2, -1.3, 10, 0.4, 7);
  box(foundation, oak, 0, 0.24, 2.99, 10, 0.29, 1.6);
  for (let i = 0; i < 3; i++)
    box(
      foundation,
      stone,
      0.7,
      0.06 * (i + 1),
      4.57 - i * 0.33,
      2.7,
      0.12 * (i + 1),
      0.37,
    );
  frame.position.y = 0.4;
  for (const x of [-4.89, -1.2, 2.4, 4.89])
    for (const z of [-4.68, 2.08])
      box(frame, black, x, 1.52, z, 0.2, 3.04, 0.2);
  for (const z of [-4.68, 2.08]) box(frame, black, 0, 2.9, z, 10, 0.22, 0.25);
  for (const x of [-4.88, 4.88]) box(frame, black, x, 2.9, -1.3, 0.24, 0.22, 7);
  walls.position.y = room.position.y = door.position.y = 0.4;
  box(walls, white, 0, 1.5, -4.74, 9.9, 3, 0.12);
  box(walls, facade, -4.92, 1.5, -1.31, 0.16, 3, 6.95);
  box(walls, stone, 4.93, 1.5, -2.96, 0.14, 3, 3.55);
  box(walls, glass, 4.93, 1.5, 0.49, 0.06, 3, 3.36);
  for (let i = 0; i < 4; i++)
    box(walls, black, 4.94, 1.5, -1.15 + i * 1.1, 0.1, 3, 0.07);
  box(walls, stone, 3.7, 1.5, 2.14, 2.55, 3, 0.14);
  for (let i = 0; i < 14; i++)
    box(walls, oak, 2.55 + i * 0.17, 1.5, 2.28, 0.07, 3, 0.16);
  function panes(
    g: T.Group,
    x: number,
    y: number,
    z: number,
    width: number,
    h: number,
    n: number,
  ) {
    box(g, glass, x, y, z, width, h, 0.034);
    for (let i = 0; i <= n; i++)
      box(g, black, x - width / 2 + (width * i) / n, y, z, 0.055, h, 0.06);
    for (const dir of [-1, 1])
      box(g, black, x, y + (dir * h) / 2, z, width, 0.07, 0.064);
  }
  panes(walls, -3, 1.46, 2.1, 3.7, 2.92, 3);
  panes(door, 0.57, 1.46, 2.19, 3.4, 2.92, 2);
  box(door, black, 1.98, 1.35, 2.26, 0.045, 0.66, 0.07);
  upper.position.y = 3.36;
  box(upper, white, 0, 0.15, -0.9, 11, 0.3, 8.6);
  box(upper, oak, 0, 0.31, 2.13, 10.9, 0.05, 2.44);
  box(upper, facade, -3.11, 1.71, -1.8, 4.22, 2.92, 6.1);
  box(upper, stone, 1.4, 1.71, -4.53, 6.4, 2.92, 0.28);
  box(upper, facade, 0, 1.65, -1.64, 0.25, 2.8, 5.6);
  box(upper, oak, 2.23, 1.65, -2.75, 4.7, 2.8, 0.2);
  panes(upper, 2.03, 1.72, 1.14, 5.94, 2.8, 5);
  box(upper, glass, 4.95, 1.68, -1.54, 0.05, 2.78, 5.37);
  for (let i = 0; i < 5; i++)
    box(upper, black, 4.96, 1.71, 0.95 - i * 1.31, 0.1, 2.86, 0.08);
  for (let i = 0; i < 23; i++)
    box(upper, oak, -5.15 + i * 0.18, 1.72, 1.45, 0.083, 2.87, 0.31);
  box(upper, facade, -5.29, 1.74, -0.97, 0.25, 3, 8.35);
  box(upper, facade, 5.25, 1.74, 1.95, 0.31, 3, 2.69);
  panes(upper, 0, 0.84, 3.19, 10.48, 1, 8);
  box(upper, black, 0, 1.36, 3.19, 10.52, 0.055, 0.07);
  roof.position.y = 6.46;
  box(roof, oak, 0, 0.03, -0.94, 11, 0.11, 8.72);
  box(roof, white, 0, 0.23, -0.94, 11.3, 0.33, 8.9);
  box(roof, black, 0, 0.43, -0.94, 11.32, 0.09, 8.91);
  box(roof, '#aba796', 0, 0.49, -0.98, 10.8, 0.04, 8.32);
  for (let i = 0; i < 8; i++)
    box(
      roof,
      '#374651',
      -3.75 + (i % 4) * 1.36,
      0.56,
      -2.86 + Math.floor(i / 4) * 1.8,
      1.32,
      0.08,
      1.71,
    );
  for (const g of [roof, upper])
    for (let i = 0; i < 7; i++)
      cylinder(g, lamp, -4.5 + i * 1.5, -0.035, 2.72, 0.07, 0.07, 0.025);

  // Pool, deck and planting.
  box(garden, stone, -3.44, 0.068, 4.76, 5.12, 0.13, 2.2);
  box(garden, '#479e9c', -3.44, 0.14, 4.76, 4.82, 0.035, 1.93);
  for (let i = 0; i < 53; i++)
    box(
      garden,
      '#88c6b9',
      -5.66 + rand() * 4.31,
      0.161,
      3.92 + rand() * 1.68,
      rand() * 0.23,
      0.005,
      0.012,
    );
  for (let i = 0; i < 4; i++)
    box(garden, stone, 0.7, 0.035, 4.95 + i * 0.29, 2.24, 0.07, 0.226);
  for (let i = 0; i < 20; i++) {
    const x = i % 2 ? 2.53 + rand() * 3.16 : -5.62 + 0.38 * rand(),
      z = i % 2 ? 4.1 + rand() * 1.17 : -4 + rand() * 7;
    mesh(
      garden,
      new T.IcosahedronGeometry(0.25 + rand() * 0.33, 1),
      i % 3 ? '#6c813a' : '#879744',
      x,
      0.24,
      z,
    );
  }
  for (const x of [-5.7, 5.54, 2.53, -0.99]) {
    cylinder(garden, black, x, 0.28, 5.38, 0.064, 0.064, 0.56);
    cylinder(garden, lamp, x, 0.58, 5.38, 0.066, 0.066, 0.11);
  }
  // Interior, seen through the sliding facade.
  box(room, '#c6ad89', 0, 0.012, -1.26, 9.7, 0.02, 6.77);
  for (let j = 0; j < 22; j++)
    box(room, '#a78d68', 0, 0.024, -4.48 + 0.3 * j, 9.7, 0.003, 0.009);
  box(room, '#e0ceae', -0.72, 0.04, -1.42, 5.96, 0.035, 3.85);
  for (let i = 0; i < 16; i++)
    box(room, '#b99d79', -3.55 + i * 0.36, 0.06, -1.45, 0.014, 0.008, 3.72);
  box(room, oak, -1.43, 1.52, -4.58, 4.65, 3, 0.1);
  for (let i = 0; i < 32; i++)
    box(room, walnut, -3.71 + i * 0.146, 1.5, -4.48, 0.031, 3, 0.035);
  box(room, walnut, -1.38, 0.28, -4.12, 4.72, 0.45, 0.65, 0.04);
  for (const x of [-2.4, -0.49]) {
    box(room, black, x, 1.79, -4.38, 1.52, 1.94, 0.1);
    box(room, '#f3e3c8', x, 1.79, -4.315, 1.44, 1.86, 0.04);
    const disk = cylinder(
      room,
      x < -1 ? '#b45b35' : '#59694e',
      x,
      1.94,
      -4.28,
      0.49,
      0.49,
      0.022,
    );
    disk.rotation.x = Math.PI / 2;
    box(
      room,
      x < -1 ? '#5a6547' : '#c7774a',
      x + 0.1,
      1.39,
      -4.24,
      0.93,
      0.52,
      0.035,
    );
  }
  const linen = texture('#e5d4b7', '#86715d');
  box(room, walnut, -1, 0.22, -2.86, 4.52, 0.28, 1.22, 0.08);
  box(room, linen, -1, 0.76, -3.36, 4.56, 1, 0.32, 0.125);
  for (let i = 0; i < 3; i++) {
    box(room, linen, -2.42 + 1.42 * i, 0.48, -2.84, 1.4, 0.35, 1.02, 0.15);
    box(
      room,
      linen,
      -2.42 + 1.42 * i,
      0.95,
      -3.19,
      1.38,
      0.83,
      0.32,
      0.14,
    ).rotation.x = -0.12;
  }
  for (const side of [-1, 1]) {
    box(room, linen, -1 + side * 2.21, 0.62, -2.87, 0.29, 0.83, 1.31, 0.11);
    const cushion = box(
      room,
      side > 0 ? '#a45d36' : '#737c4d',
      -1 + side * 1.67,
      0.95,
      -2.91,
      0.66,
      0.66,
      0.23,
      0.105,
    );
    cushion.rotation.set(-0.28, side * -0.21, side * 0.22);
  }
  cylinder(room, walnut, -0.92, 0.26, -1.03, 0.39, 0.51, 0.39);
  cylinder(room, stone, -0.92, 0.5, -1.03, 0.91, 0.91, 0.105);
  box(room, walnut, -1.2, 0.58, -0.95, 0.45, 0.05, 0.36).rotation.y = 0.25;
  cylinder(room, '#774a34', -0.6, 0.72, -1.13, 0.11, 0.18, 0.36);
  for (let i = 0; i < 7; i++)
    beam(
      room,
      '#5a6839',
      v(-0.6, 0.84, -1.13),
      v(-0.9 + 0.61 * rand(), 1.08 + rand() * 0.32, -1.28 + rand() * 0.3),
      0.018,
    );
  for (const x of [-4.11, 1.85]) {
    cylinder(room, '#a66342', x, 0.38, -3.55, 0.38, 0.26, 0.7);
    for (let j = 0; j < 21; j++) {
      const a = j * 2.4;
      const leaf = mesh(
        room,
        new T.SphereGeometry(1, 10, 6),
        '#465933',
        x + 0.25 * Math.cos(a),
        1 + rand() * 0.74,
        -3.55 + 0.25 * Math.sin(a),
      );
      leaf.scale.set(0.13, 0.67, 0.048);
      leaf.rotation.set(0, -a, 0.3 + rand() * 0.65);
    }
  }
  for (let i = 0; i < 3; i++) {
    const x = 2.53 + i * 0.65;
    cylinder(room, black, x, 2.59, -2.56, 0.012, 0.012, 1);
    cylinder(room, walnut, x, 2.12, -2.56, 0.09, 0.27, 0.28);
    cylinder(room, lamp, x, 1.98, -2.56, 0.23, 0.23, 0.035);
  }
  box(room, stone, 3.6, 0.52, -2.62, 2.27, 1, 1.01);
  box(room, walnut, 3.6, 1.05, -2.62, 2.42, 0.08, 1.16);
  // A suspended shade and timber fins frame the interior view.
  cylinder(room, black, -0.94, 2.82, -1.77, 0.013, 0.013, 0.36);
  cylinder(room, walnut, -0.94, 2.61, -1.77, 0.28, 0.56, 0.24);
  cylinder(room, lamp, -0.94, 2.48, -1.77, 0.52, 0.52, 0.034);
  for (let j = 0; j < 18; j++) {
    box(room, oak, -4.78, 1.49, -4.48 + j * 0.25, 0.16, 2.98, 0.085);
  }
  // Shared joinery, fittings and decorative objects in local room coordinates.
  const brass = new T.MeshStandardMaterial({
    color: '#c69a53',
    metalness: 0.38,
    roughness: 0.35,
  });
  const clay = '#bc6848',
    sage = '#6e8568',
    pine = '#274e47',
    sand = '#d5b48c',
    milk = '#fff8eb',
    blue = '#55768a';
  const lit = new T.MeshBasicMaterial({ color: '#fff0c7' });
  function oval(
    g: T.Group,
    m: Finish,
    x: number,
    y: number,
    z: number,
    a: number,
    b: number,
    c: number,
  ) {
    const o = mesh(g, new T.SphereGeometry(1, 20, 12), m, x, y, z);
    o.scale.set(a, b, c);
    return o;
  }
  function flora(g: T.Group, x: number, y: number, z: number, size: number) {
    const pot = group(g);
    pot.position.set(x, y, z);
    pot.scale.setScalar(size);
    cylinder(pot, clay, 0, 0.19, 0, 0.2, 0.14, 0.38);
    cylinder(pot, walnut, 0, 0.385, 0, 0.18, 0.18, 0.015);
    for (let i = 0; i < 12; i++) {
      const a = i * 2.4,
        h = 0.52 + (i % 5) * 0.115;
      const tip = v(0.22 * Math.cos(a), h, 0.22 * Math.sin(a));
      beam(pot, pine, v(0, 0.35, 0), tip, 0.012);
      const leaf = oval(
        pot,
        i % 2 ? sage : pine,
        tip.x,
        h,
        tip.z,
        0.095,
        0.245,
        0.037,
      );
      leaf.rotation.set(0.35, -a, -0.85);
    }
  }
  function books(g: T.Group, x: number, y: number, z: number, n: number) {
    for (let i = 0; i < n; i++) {
      const h = 0.24 + rand() * 0.15;
      const c = [clay, pine, milk, sand, blue][i % 5];
      box(g, c, x + i * 0.088, y + h / 2, z, 0.081, h, 0.21);
      box(g, brass, x + i * 0.088, y + 0.066, z + 0.108, 0.066, 0.014, 0.01);
    }
  }
  function art(
    g: T.Group,
    x: number,
    y: number,
    z: number,
    s: number,
    c: string,
  ) {
    const a = group(g);
    a.position.set(x, y, z);
    a.scale.setScalar(s);
    box(a, walnut, 0, 0, 0, 0.92, 1.16, 0.06);
    box(a, milk, 0, 0, 0.035, 0.865, 1.1, 0.02);
    oval(a, c, 0.08, 0.16, 0.06, 0.225, 0.225, 0.012);
    for (let j = 0; j < 3; j++)
      oval(
        a,
        [sand, sage, pine][j],
        (j % 2 ? 1 : -1) * 0.08,
        -0.14 - j * 0.115,
        0.08 + j * 0.025,
        0.31,
        0.125,
        0.015,
      ).rotation.z = (j % 2 ? 1 : -1) * 0.3;
  }
  function pendant(g: T.Group, x: number, z: number, y: number) {
    cylinder(g, black, x, (3.2 + y) / 2, z, 0.009, 0.009, 3.2 - y);
    cylinder(g, brass, x, y + 0.16, z, 0.055, 0.055, 0.11);
    cylinder(g, oak, x, y, z, 0.085, 0.22, 0.24);
    oval(g, lit, x, y - 0.112, z, 0.18, 0.068, 0.18);
  }
  function stools(g: T.Group, x: number, z: number, h: number) {
    cylinder(g, linen, x, h, z, 0.246, 0.243, 0.096);
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        beam(
          g,
          walnut,
          v(x + a * 0.18, 0, z + b * 0.17),
          v(x + a * 0.125, h, z + b * 0.125),
          0.024,
        );
    for (const a of [-1, 1])
      beam(
        g,
        walnut,
        v(x + a * 0.16, h, z + 0.15),
        v(x + a * 0.18, h + 0.38, z + 0.22),
        0.019,
      );
    box(g, oak, x, h + 0.34, z + 0.21, 0.51, 0.14, 0.065, 0.03);
  }
  function tap(g: T.Group, x: number, y: number, z: number) {
    cylinder(g, brass, x, y + 0.16, z, 0.021, 0.021, 0.32);
    beam(g, brass, v(x, y + 0.32, z), v(x, y + 0.32, z + 0.205), 0.025);
    cylinder(g, brass, x, y + 0.29, z + 0.205, 0.02, 0.02, 0.075);
  }
  function flasks(g: T.Group, x: number, y: number, z: number) {
    for (let i = 0; i < 3; i++) {
      const h = 0.16 + i * 0.048;
      cylinder(
        g,
        [pine, clay, milk][i],
        x + 0.145 * i,
        y + h / 2,
        z,
        0.055,
        0.056,
        h,
      );
      cylinder(g, brass, x + 0.145 * i, y + h + 0.02, z, 0.028, 0.028, 0.042);
      cylinder(g, sand, x + 0.145 * i, y + h * 0.43, z, 0.056, 0.057, 0.065);
    }
  }
  // Kitchen and breakfast counter sit inside the original living space.
  box(room, sage, 3.42, 0.48, -4.33, 2.91, 0.92, 0.69);
  box(room, stone, 3.42, 0.97, -4.32, 2.97, 0.075, 0.78);
  for (let i = 0; i < 5; i++) {
    const x = 2.26 + 0.58 * i;
    box(room, pine, x, 0.49, -3.968, 0.565, 0.84, 0.045);
    box(room, brass, x, 0.8, -3.93, 0.205, 0.017, 0.027);
    box(room, oak, x, 2.41, -4.42, 0.57, 0.88, 0.48);
    box(room, brass, x + 0.18, 2.12, -4.164, 0.018, 0.16, 0.02);
    box(room, lit, x, 1.96, -4.222, 0.57, 0.02, 0.05);
  }
  box(room, black, 3.47, 1.012, -4.26, 0.77, 0.019, 0.44, 0.008);
  tap(room, 3.47, 1.014, -4.51);
  flora(room, 4.51, 1.005, -4.32, 0.51);
  flasks(room, 2.12, 1.008, -4.32);
  for (let col = 0; col < 18; col++)
    for (let row = 0; row < 4; row++) {
      box(
        room,
        (row + col) % 3 === 0 ? '#d5d8c4' : '#e6e6d5',
        2.07 + col * 0.16,
        1.14 + row * 0.235,
        -4.652,
        0.155,
        0.23,
        0.02,
      );
    }
  for (let j = 0; j < 16; j++)
    box(room, oak, 2.55 + j * 0.14, 0.56, -2.102, 0.06, 0.89, 0.03);
  for (const x of [3, 4.04]) {
    stools(room, x, -1.62, 0.686);
    cylinder(room, sand, x, 1.097, -2.43, 0.255, 0.25, 0.014);
    cylinder(room, milk, x, 1.118, -2.43, 0.174, 0.141, 0.026);
    cylinder(room, pine, x + 0.22, 1.17, -2.77, 0.069, 0.059, 0.15);
    cylinder(room, walnut, x + 0.22, 1.25, -2.77, 0.063, 0.063, 0.006);
    box(room, brass, x - 0.21, 1.114, -2.43, 0.018, 0.012, 0.255);
  }
  oval(room, stone, 3.52, 1.16, -2.84, 0.265, 0.096, 0.21);
  for (let i = 0; i < 6; i++)
    oval(
      room,
      i % 2 ? '#ec9d34' : sage,
      3.52 + 0.14 * Math.sin(i * 1.25),
      1.26 + 0.04 * (i % 2),
      -2.84 + 0.097 * Math.cos(i * 1.25),
      0.082,
      0.085,
      0.082,
    );
  // Independent cutaway sets allow a camera inside each room without clipping the exterior.
  const suites = Array.from({ length: 4 }, (_, id) => {
    const world = new T.Scene(),
      g = group(world);
    world.background = new T.Color('#dfd9c8');
    const bathroom = id === 1,
      kids = id === 2;
    world.add(new T.HemisphereLight(0xfff6df, 0xc0ab98, 1.36));
    const light = new T.DirectionalLight(0xffebcb, 1.86);
    light.position.set(-4, 6, 3);
    light.castShadow = true;
    light.shadow.mapSize.set(1024, 1024);
    Object.assign(light.shadow.camera, {
      left: -5,
      right: 5,
      top: 5,
      bottom: -5,
      near: 0.1,
      far: 19,
    });
    light.shadow.normalBias = 0.012;
    light.shadow.bias = -0.0004;
    world.add(light);
    const lightAt = (x: number, y: number, z: number, power: number) => {
      const l = new T.PointLight(0xffbc72, power, 5);
      l.position.set(x, y, z);
      world.add(l);
    };
    lightAt(1.8, 2.45, -1.08, 3);
    lightAt(-1.76, 2.25, -1.1, 3.5);
    const wall = bathroom
      ? '#ced3c2'
      : kids
        ? '#f2dfc0'
        : id === 3
          ? '#afc2bc'
          : '#d5c1a4';
    box(g, wall, 0, 1.65, -2.65, 7.6, 3.4, 0.16);
    box(g, bathroom ? stone : oak, 0, -0.06, 0.9, 7.6, 0.12, 7.4);
    for (const side of [-1, 1]) {
      box(g, white, side * 3.72, 1.65, 0.91, 0.16, 3.35, 7.3);
      box(g, walnut, side * 3.62, 0.06, 0.92, 0.035, 0.12, 7.2);
    }
    box(g, white, 0, 3.34, 0.9, 7.6, 0.14, 7.4).castShadow = false;
    for (let j = 0; j < 22; j++)
      box(
        g,
        bathroom ? '#baa994' : '#95623f',
        0,
        0.002,
        -2.49 + j * 0.32,
        7.4,
        0.005,
        0.013,
      );
    for (let j = 0; j < 8; j++)
      cylinder(
        g,
        lit,
        -2.7 + (j % 4) * 1.8,
        3.26,
        -1.85 + Math.floor(j / 4) * 2.65,
        0.069,
        0.069,
        0.025,
      );
    // Recessed window with timber trim, voile folds and a sill.
    box(g, walnut, -3.61, 1.78, -0.41, 0.09, 2.43, 3.4);
    box(g, lit, -3.55, 1.78, -0.41, 0.036, 2.31, 3.24);
    for (let i = 0; i < 4; i++)
      box(g, black, -3.51, 1.78, -2 + i * 1.06, 0.05, 2.36, 0.042);
    box(g, oak, -3.49, 0.56, -0.41, 0.32, 0.078, 3.49);
    if (!bathroom)
      for (const side of [-1, 1])
        for (let j = 0; j < 10; j++)
          cylinder(
            g,
            j % 2 ? linen : milk,
            -3.37 + 0.04 * (j % 2),
            1.65,
            -0.41 + side * (1.14 + j * 0.078),
            0.073,
            0.085,
            3.12,
          );
    if (bathroom) {
      for (let i = 0; i < 13; i++) {
        box(g, '#acae9f', -3.6 + i * 0.6, 1.6, -2.56, 0.012, 3.2, 0.012);
        box(g, '#ae9f8c', -3.6 + i * 0.6, 0.005, 0.8, 0.011, 0.008, 7);
      }
      for (let j = 1; j < 7; j++)
        box(g, '#acae9f', 0, j * 0.5, -2.56, 7.3, 0.012, 0.013);
      // Twin basin vanity, backlit mirrors and wall taps.
      box(g, walnut, -0.65, 0.58, -2.14, 2.94, 0.58, 0.8, 0.04);
      box(g, stone, -0.65, 0.89, -2.13, 3.05, 0.095, 0.87, 0.038);
      for (let j = 0; j < 45; j++)
        box(g, oak, -2.06 + j * 0.064, 0.58, -1.727, 0.042, 0.51, 0.034);
      const mirror = new T.MeshStandardMaterial({
        color: '#a2bdbe',
        emissive: '#435254',
        roughness: 0.15,
      });
      for (const x of [-1.32, 0.05]) {
        for (const [m, r, z] of [
          [lit, 0.565, -2.528],
          [brass, 0.539, -2.503],
          [mirror, 0.51, -2.478],
        ] as const) {
          cylinder(g, m, x, 1.98, z, r, r, 0.032).rotation.x = Math.PI / 2;
        }
        for (const j of [0, 1])
          box(
            g,
            '#d6e7e2',
            x - 0.2 + j * 0.09,
            2.09,
            -2.459,
            j ? 0.022 : 0.065,
            0.57 + j * 0.09,
            0.006,
          ).rotation.z = -0.52;
        cylinder(g, white, x, 1.02, -2.025, 0.328, 0.225, 0.175);
        cylinder(g, '#d7d0be', x, 1.108, -2.025, 0.297, 0.297, 0.004);
        cylinder(g, brass, x, 1.112, -2.025, 0.032, 0.032, 0.006);
        tap(g, x, 0.94, -2.39);
      }
      flasks(g, -0.79, 0.94, -2.18);
      box(g, linen, -0.59, 0.025, -0.92, 2.12, 0.045, 0.84, 0.02);
      // Shower enclosure and recessed toiletries shelf.
      box(g, pine, 2.53, 1.57, -2.49, 2.2, 3.14, 0.12);
      for (let i = 0; i < 17; i++)
        box(g, '#51786c', 1.51 + i * 0.126, 1.57, -2.42, 0.113, 3.14, 0.045);
      box(g, black, 1.43, 1.42, -1.51, 0.046, 2.84, 0.05);
      box(g, glass, 1.43, 1.42, -1.98, 0.024, 2.84, 1.02);
      box(g, glass, 2.98, 1.42, -0.61, 1.31, 2.84, 0.025);
      box(g, black, 2.34, 1.42, -0.61, 0.04, 2.84, 0.04);
      box(g, black, 2.98, 2.83, -0.61, 1.32, 0.037, 0.039);
      cylinder(g, brass, 2.14, 1.73, -2.31, 0.026, 0.026, 1.65);
      beam(g, brass, v(2.14, 2.55, -2.31), v(2.14, 2.55, -1.8), 0.03);
      cylinder(g, brass, 2.14, 2.52, -1.8, 0.24, 0.24, 0.049);
      box(g, brass, 2.14, 1, -2.29, 0.44, 0.075, 0.08);
      box(g, stone, 3, 1.29, -2.24, 0.72, 0.055, 0.32);
      flasks(g, 2.8, 1.32, -2.2);
      cylinder(g, oak, -2.64, 0.33, -1.27, 0.268, 0.245, 0.66);
      for (let j = 0; j < 3; j++)
        box(
          g,
          j === 1 ? sage : milk,
          -2.64,
          0.72 + j * 0.108,
          -1.27,
          0.49,
          0.106,
          0.39,
          0.048,
        );
      flora(g, -2.85, 0, -2.14, 1.5);
    } else {
      const guest = id === 3,
        cx = id === 0 ? 0 : -0.91,
        w = id === 0 ? 2.36 : 1.49;
      const fabric = kids ? '#9bbaba' : guest ? '#a4ac88' : '#ebdfc8';
      const runner = kids ? '#dc8848' : guest ? pine : '#966449';
      box(g, linen, cx, 0.024, -0.51, w + 1.33, 0.045, 3.75, 0.02);
      for (let i = 0; i < 6; i++)
        box(g, sand, cx, 0.049, 0.94 + i * 0.072, w + 1.26, 0.005, 0.022);
      if (id === 0) {
        for (let j = 0; j < 74; j++)
          box(g, walnut, -3.54 + j * 0.097, 1.55, -2.485, 0.071, 3.12, 0.16);
        box(g, lit, 0, 3.11, -2.359, 7.07, 0.027, 0.04);
        for (let j = 0; j < 12; j++)
          box(
            g,
            '#92816c',
            -1.43 + j * 0.26,
            0.91,
            -2.27,
            0.258,
            1.22,
            0.18,
            0.068,
          );
        art(g, -0.49, 2.19, -2.36, 0.91, clay);
        art(g, 0.49, 2.19, -2.36, 0.91, sage);
        for (const side of [-1, 1]) {
          const x = side * 1.81;
          box(g, oak, x, 0.45, -1.97, 0.73, 0.42, 0.62, 0.046);
          box(g, brass, x, 0.49, -1.649, 0.17, 0.026, 0.023);
          pendant(g, x, -1.97, 1.82);
          if (side === 1) flora(g, x, 0.67, -1.98, 0.47);
          else
            for (let j = 0; j < 2; j++)
              box(
                g,
                j ? milk : pine,
                x,
                0.71 + j * 0.064,
                -2,
                0.39,
                0.058,
                0.3,
              );
        }
        box(g, walnut, 0, 0.23, 0.73, 1.89, 0.33, 0.51, 0.06);
        box(g, sage, 0, 0.43, 0.73, 1.98, 0.17, 0.56, 0.076);
        flora(g, -2.86, 0, -1.72, 1.64);
        for (let j = 0; j < 4; j++) {
          box(g, oak, 3.22, 1.56, -2.05 + j * 0.87, 0.74, 3.1, 0.851);
          box(g, brass, 2.84, 1.37, -1.76 + j * 0.87, 0.029, 0.67, 0.022);
        }
      } else {
        box(g, runner, cx, 0.85, -2.33, w + 0.21, 1.17, 0.21, 0.09);
        if (kids) {
          for (const side of [-1, 1]) {
            const x = cx + side * 0.9;
            box(g, oak, x, 1.04, -2.19, 0.077, 2.08, 0.081);
            beam(g, oak, v(x, 2.06, -2.19), v(cx, 2.83, -2.19), 0.061);
          }
          oval(g, '#e4a134', cx, 1.98, -2.43, 0.32, 0.32, 0.045);
          for (let j = 0; j < 8; j++) {
            const a = (j * Math.PI) / 4;
            box(
              g,
              clay,
              cx + 0.45 * Math.sin(a),
              1.98 + 0.45 * Math.cos(a),
              -2.42,
              0.038,
              0.13,
              0.041,
            ).rotation.z = -a;
          }
          for (let j = 0; j < 4; j++)
            box(
              g,
              [blue, clay, sage, sand][j],
              -2.08 + j * 0.18,
              0.147,
              0.73,
              0.18,
              0.19,
              0.185,
              0.025,
            ).rotation.y = 0.35 * j;
          for (let j = 0; j < 5; j++)
            cylinder(
              g,
              [pine, blue, clay, sand, milk][j],
              0.41,
              0.115 + j * 0.113,
              0.52,
              0.259 - 0.039 * j,
              0.259 - 0.039 * j,
              0.103,
            );
          // Teddy bear on the bed.
          oval(g, '#ab7146', -0.68, 1, -1.19, 0.18, 0.216, 0.15);
          oval(g, sand, -0.68, 1.27, -1.19, 0.208, 0.195, 0.15);
          for (const a of [-1, 1]) {
            oval(
              g,
              '#ab7146',
              -0.68 + a * 0.16,
              1.41,
              -1.19,
              0.082,
              0.08,
              0.065,
            );
            oval(
              g,
              black,
              -0.68 + a * 0.078,
              1.29,
              -1.045,
              0.018,
              0.023,
              0.012,
            );
            oval(
              g,
              '#ab7146',
              -0.68 + a * 0.164,
              0.9,
              -1.09,
              0.09,
              0.086,
              0.15,
            );
          }
          oval(g, black, -0.68, 1.212, -1.032, 0.035, 0.026, 0.024);
        } else art(g, cx, 2.03, -2.51, 1.25, clay);
        box(g, oak, 1.31, 0.8, -1.99, 2.15, 0.095, 0.89, 0.035);
        for (const x of [0.36, 2.26])
          box(g, walnut, x, 0.401, -2, 0.075, 0.806, 0.78);
        stools(g, 1.27, -1.18, 0.465);
        for (const y of [1.66, 2.32])
          box(g, oak, 1.33, y, -2.35, 2.16, 0.056, 0.42);
        books(g, 0.42, 1.698, -2.31, 7);
        books(g, 1.54, 2.352, -2.31, 6);
        flora(g, 2.06, 1.69, -2.33, 0.54);
        flora(g, 2.89, 0, -1.91, 1.48);
        if (guest) {
          box(g, black, 1.24, 1.29, -2.28, 1.05, 0.606, 0.055, 0.02);
          box(g, '#577674', 1.24, 1.29, -2.244, 0.997, 0.548, 0.023);
          box(g, black, 1.24, 0.93, -2.28, 0.11, 0.19, 0.078);
          box(g, white, 1.26, 0.87, -1.85, 0.55, 0.028, 0.19);
        } else {
          box(g, milk, 1.19, 0.87, -1.96, 0.48, 0.036, 0.31).rotation.y = 0.3;
          cylinder(g, clay, 1.91, 0.934, -2.17, 0.087, 0.078, 0.175);
          for (let j = 0; j < 5; j++)
            cylinder(
              g,
              [pine, clay, blue, sand, sage][j],
              1.86 + j * 0.026,
              1.03,
              -2.17,
              0.011,
              0.011,
              0.26,
            );
        }
        pendant(g, 0.54, -1.92, 1.39);
      }
      box(g, walnut, cx, 0.25, -1.031, w + 0.11, 0.4, 2.42, 0.067);
      box(g, milk, cx, 0.54, -1.031, w, 0.253, 2.37, 0.106);
      box(g, fabric, cx, 0.659, -0.67, w + 0.061, 0.268, 1.74, 0.125);
      for (let j = 0; j < 8; j++)
        box(
          g,
          linen,
          cx - w * 0.435 + j * w * 0.124,
          0.793,
          -0.79,
          0.017,
          0.007,
          1.12,
        );
      box(g, runner, cx, 0.755, -0.278, w + 0.085, 0.143, 0.497, 0.063);
      for (const side of [-1, 1]) {
        box(
          g,
          milk,
          cx + side * w * 0.233,
          0.894,
          -1.854,
          w * 0.45,
          0.47,
          0.285,
          0.121,
        ).rotation.x = -0.38;
        if (!kids)
          box(
            g,
            side === 1 ? sage : clay,
            cx + side * w * 0.17,
            0.956,
            -1.53,
            0.467,
            0.47,
            0.196,
            0.091,
          ).rotation.z = side * 0.155;
      }
    }
    return { world, g, light };
  });

  const glow = new T.PointLight(0xffad58, 0, 9);
  glow.position.set(-0.94, 2.42, -1.77);
  scene.add(glow);
  const secondary = new T.PointLight(0xffbf7e, 0, 8);
  secondary.position.set(3, 2.23, -2.64);
  scene.add(secondary);
  const porch = new T.PointLight(0xffab54, 0, 9);
  porch.position.set(1.12, 2.91, 3.18);
  scene.add(porch);
  // Batch stationary parts by material within each independently animated group.
  for (const g of [
    ...suites.map((s) => s.g),
    plot,
    frame,
    walls,
    plan,
    survey,
    upper,
    room,
    roof,
    garden,
    foundation,
    door,
  ]) {
    g.updateWorldMatrix(true, true);
    const inv = g.matrixWorld.clone().invert();
    const groups = new Map<T.Material, T.Mesh[]>();
    g.traverse((o) => {
      if (o instanceof T.Mesh && !o.material.transparent) {
        if (!groups.has(o.material)) groups.set(o.material, []);
        groups.get(o.material)!.push(o);
      }
    });
    groups.forEach((list, m) => {
      if (list.length < 2) return;
      const chunks = list.map((o) => {
        const geo = o.geometry.index
          ? o.geometry.toNonIndexed()
          : o.geometry.clone();
        geo.applyMatrix4(inv.clone().multiply(o.matrixWorld));
        o.removeFromParent();
        o.geometry.dispose();
        return geo;
      });
      mesh(g, mergeGeometries(chunks), m, 0, 0, 0);
      chunks.forEach((c) => c.dispose());
    });
  }
  // Dissolve between the cutaways using one reusable target only at room boundaries.
  const buffer = new T.WebGLRenderTarget(1, 1, { samples: 2 });
  const blendScene = new T.Scene(),
    flatCamera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2);
  const overlay = new T.MeshBasicMaterial({
    map: buffer.texture,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), overlay);
  quad.position.z = -1;
  blendScene.add(quad);
  const interiorCamera = new T.PerspectiveCamera(55, 1, 0.05, 40);
  let width = 0,
    height = 0;
  function render(p: number, tone: string) {
    if (width !== canvas.clientWidth || height !== canvas.clientHeight) {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      renderer.setPixelRatio(Math.min(1.75, devicePixelRatio));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
    }
    const ease = (a: number, b: number) => smooth(p, a, b);
    function raise(g: T.Group, a: number, b: number) {
      const scale = ease(a, b);
      g.visible = scale > 0;
      g.scale.y = Math.max(0.001, scale);
    }
    survey.visible = p < 0.205;
    plan.visible = p > 0.058 && p < 0.229;
    plan.scale.x = 0.001 + 0.999 * ease(0.058, 0.142);
    raise(foundation, 0.2, 0.262);
    raise(frame, 0.252, 0.353);
    raise(walls, 0.341, 0.446);
    raise(room, 0.393, 0.475);
    raise(door, 0.387, 0.451);
    raise(upper, 0.44, 0.544);
    raise(roof, 0.54, 0.588);
    raise(garden, 0.58, 0.669);
    door.position.x = -3.49 * ease(0.707, 0.809);
    facade.color.set(tone);
    const night = ease(1.695, 1.8);
    sky.intensity = 1.62 - 1.46 * night;
    sun.intensity = 2.25 * (1 - night);
    fill.intensity = 0.54 - 0.48 * night;
    glow.intensity = 4 + 3 * night;
    secondary.intensity = 3 + 6 * night;
    porch.intensity = night * 15;
    lamp.emissiveIntensity = 0.25 + night * 3;
    const enter = ease(0.675, 0.963),
      orbit = ease(0, 0.64),
      level = ease(0.31, 0.69);
    const phone = Math.max(0, Math.min(1, (1.37 - camera.aspect) / 0.91));
    camera.fov = 34 + phone * 12 + ease(0.68, 0.93) * (32 - phone * 6);
    const angle = 0.63 - 0.99 * orbit + 0.36 * ease(0.633, 0.789);
    const pitch =
      0.515 +
      0.41 * ease(0.03, 0.161) -
      0.408 * ease(0.166, 0.329) -
      0.32 * level;
    const distance =
      (41 + phone * (17 + 8 * level)) *
      (1 - 0.2 * level) *
      Math.max(1, 0.46 / camera.aspect);
    const radius = distance * Math.cos(pitch);
    const from = v(
      Math.sin(angle) * radius,
      Math.sin(pitch) * distance,
      Math.cos(angle) * radius,
    );
    const approach = ease(0.66, 0.815);
    from.lerp(v(0.67, 2.05, 5.5), approach);
    from.lerp(v(0.68, 1.93, 1.64), ease(0.812, 0.958));
    camera.position.copy(from);
    const focus = v(0, 0.9 + 0.99 * level, -0.26)
      .lerp(v(0.64, 1.86, -1.1), approach)
      .lerp(v(-1.19, 1.39, -2.79), ease(0.811, 0.991));
    const kitchen = ease(0.926, 1.04) * (1 - ease(1.55, 1.7));
    camera.position.lerp(v(2.67, 2.23, 0.53 + phone * 1.24), kitchen);
    focus.lerp(v(3.44, 1.49, -2.99), kitchen);
    camera.lookAt(focus);
    camera.setViewOffset(
      width,
      height,
      0,
      height *
        (-0.035 +
          0.062 * phone +
          0.106 * ease(0.018, 0.153) * (1 - 0.5 * phone)) *
        (1 - enter),
      width,
      height,
    );
    camera.updateProjectionMatrix();
    dimensions.visible = p < 0.196;
    const stops = [1.125, 1.275, 1.425, 1.575, 1.725];
    const index = stops.filter((t) => p >= t).length;
    function show(i: number) {
      if (i === 0 || i === 5) {
        renderer.render(scene, camera);
        return;
      }
      const amount = smooth(p, stops[i - 1] - 0.032, stops[i] + 0.032);
      const side = i % 2 === 0 ? -1 : 1;
      interiorCamera.aspect = camera.aspect;
      interiorCamera.fov = 55 + phone * (i === 2 ? 32 : 26);
      interiorCamera.position.set(
        side * (1.45 - 2.22 * amount) * (1 - phone * 0.65),
        1.56 + 0.12 * Math.sin(amount * Math.PI),
        3.1 + phone * 1.24 - 0.59 * amount,
      );
      interiorCamera.lookAt(i === 2 ? 0.35 * phone - 0.15 : 0, 1.23, -1.59);
      interiorCamera.updateProjectionMatrix();
      renderer.render(suites[i - 1].world, interiorCamera);
    }
    const cut = stops.findIndex((t) => Math.abs(p - t) < 0.032);
    if (cut < 0) show(index);
    else {
      const ratio = renderer.getPixelRatio();
      buffer.setSize(Math.floor(width * ratio), Math.floor(height * ratio));
      renderer.setRenderTarget(buffer);
      show(cut + 1);
      renderer.setRenderTarget(null);
      show(cut);
      overlay.opacity = smooth(p, stops[cut] - 0.032, stops[cut] + 0.032);
      renderer.autoClear = false;
      renderer.render(blendScene, flatCamera);
      renderer.autoClear = true;
    }
    if (dimensions.visible) {
      markers.forEach((point, i) => {
        const screen = point.clone().project(camera);
        canvas.parentElement!.style.setProperty(
          '--dx' + i,
          (screen.x + 1) * 50 + '%',
        );
        canvas.parentElement!.style.setProperty(
          '--dy' + i,
          (1 - screen.y) * 50 + '%',
        );
      });
    }
    canvas.parentElement!.style.setProperty(
      '--dims',
      dimensions.visible ? '1' : '0',
    );
  }
  return {
    render,
    dispose() {
      for (const root of [scene, ...suites.map((s) => s.world)])
        root.traverse((o) => {
          if (o instanceof T.Mesh) {
            o.geometry.dispose();
            o.material.map?.dispose();
            o.material.dispose();
          }
        });
      suites.forEach((s) => s.light.shadow.dispose());
      buffer.dispose();
      overlay.dispose();
      quad.geometry.dispose();
      sun.shadow.dispose();
      renderer.dispose();
    },
  };
}
