import { taken } from './seats';
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
const navy = 0x081f46,
  blue = 0x1455d8,
  ice = 0xe7f1fc,
  metal = 0x97a6bb,
  black = 0x101621,
  glass = 0x081424;
const ease = (a: number, b: number, t: number) =>
  T.MathUtils.smoothstep(t, a, b);
export function flight(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(43, 1, 0.025, 1300);
  const pm = new T.PMREMGenerator(renderer),
    room = new RoomEnvironment(),
    env = pm.fromScene(room);
  scene.environment = env.texture;
  scene.environmentIntensity = 0.43;
  room.dispose();
  pm.dispose();
  const sun = new T.DirectionalLight(0xffe8cb, 2.2);
  sun.position.set(9, 14, 5);
  scene.add(sun, new T.HemisphereLight(0xddecff, 0x716962, 1.25));
  function group(p: T.Object3D, x = 0, y = 0, z = 0) {
    const g = new T.Group();
    p.add(g);
    g.position.set(x, y, z);
    return g;
  }
  const mats = new Map<number, T.MeshStandardMaterial>();
  function mesh(
    p: T.Object3D,
    c: number,
    geo: T.BufferGeometry,
    x: number,
    y: number,
    z: number,
  ) {
    if (!mats.has(c))
      mats.set(
        c,
        new T.MeshStandardMaterial({
          color: c,
          metalness: c === metal ? 0.82 : 0.22,
          roughness: c === glass ? 0.08 : 0.37,
          side: T.DoubleSide,
        }),
      );
    const o = new T.Mesh(geo, mats.get(c)!);
    o.position.set(x, y, z);
    p.add(o);
    return o;
  }
  const cube = new T.BoxGeometry(),
    ball = new T.SphereGeometry(1, 24, 16);
  function box(
    p: T.Object3D,
    c: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r = 0,
  ) {
    const o = mesh(
      p,
      c,
      r ? new RoundedBoxGeometry(w, h, d, 2, r) : cube,
      x,
      y,
      z,
    );
    if (!r) o.scale.set(w, h, d);
    return o;
  }
  function oval(
    p: T.Object3D,
    c: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) {
    const o = mesh(p, c, ball, x, y, z);
    o.scale.set(w, h, d);
    return o;
  }
  function skin(p: T.Object3D, c: number, points: number[][]) {
    const o = mesh(
      p,
      c,
      new T.LatheGeometry(
        points.map(([x, r]) => new T.Vector2(r, x)),
        80,
      ),
      0,
      0,
      0,
    );
    o.rotation.z = -Math.PI / 2;
    return o;
  }
  function fin(p: T.Object3D, c: number, path: number[][], d: number) {
    const shape = new T.Shape(path.map(([x, y]) => new T.Vector2(x, y)));
    return mesh(
      p,
      c,
      new T.ExtrudeGeometry(shape, {
        depth: d,
        bevelSize: 0.035,
        bevelThickness: 0.035,
        bevelSegments: 2,
      }),
      0,
      0,
      -d / 2,
    );
  }
  function sign(
    p: T.Object3D,
    text: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    color: string,
  ) {
    const el = document.createElement('canvas');
    el.width = 1024;
    el.height = 160;
    const ctx = el.getContext('2d')!;
    ctx.font = 'italic 900 138px Arial';
    ctx.textAlign = 'center';
    ctx.fillStyle = color;
    ctx.fillText(text, 512, 130, 1000);
    const map = new T.CanvasTexture(el);
    map.colorSpace = T.SRGBColorSpace;
    const o = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({
        transparent: true,
        map,
        depthWrite: false,
        side: T.DoubleSide,
      }),
    );
    p.add(o);
    o.position.set(x, y, z);
    return o;
  }
  const jet = group(scene),
    world = group(scene),
    shed = group(world),
    cabin = group(scene);
  skin(jet, ice, [
    [-18, 0],
    [-17.6, 0.37],
    [-16, 0.81],
    [-13, 1.5],
    [-10, 1.94],
    [-8, 2],
    [11.8, 2],
    [13.3, 1.96],
    [14.6, 1.82],
    [15.7, 1.49],
    [16.5, 1.08],
    [17.25, 0.76],
    [17.72, 0.49],
    [17.96, 0.22],
    [18, 0],
  ]);
  const steelColor = 0x596477;
  const wheels: T.Group[] = [];
  const fans: T.Group[] = [],
    gears: T.Group[] = [],
    doors: T.Group[] = [];
  const redColor = 0xd12e42,
    whiteLight = 0xeaf7ff,
    yellow = 0xfdbc29;
  const tail = fin(
    jet,
    blue,
    [
      [-16, 0],
      [-18.3, 7.4],
      [-16.3, 7.4],
      [-8, 0.7],
    ],
    0.28,
  );
  for (const j of [-1, 1]) {
    const wing = fin(
      jet,
      metal,
      [
        [4, 1],
        [-4.9, 16.7],
        [-6.1, 16.7],
        [-4.6, 7],
        [-5.6, 1],
      ],
      0.27,
    );
    wing.rotation.x = j * 1.49;
    wing.position.y = -0.87;
    const flap = fin(
      jet,
      ice,
      [
        [3.4, 1],
        [-5.1, 16],
        [-5.85, 16],
        [-4.4, 6],
        [-5.2, 1],
      ],
      0.29,
    );
    flap.rotation.x = wing.rotation.x;
    flap.position.y = -0.87;
    const tip = fin(
      jet,
      blue,
      [
        [-6, 0.4],
        [-6.9, 2.45],
        [-6.3, 2.45],
        [-4.9, 0.4],
      ],
      0.08,
    );
    tip.position.z = 16.6 * j;
    tip.rotation.x = 0.26 * j;
    const stab = fin(
      jet,
      ice,
      [
        [-12, 0],
        [-17.2, 6.4],
        [-18, 6.4],
        [-16.4, 0],
      ],
      0.14,
    );
    stab.rotation.x = j * 1.43;
    stab.position.y = 0.46;
    for (let i = 0; i < 3; i++)
      box(
        tail,
        ice,
        -15.1 - i * 0.54,
        4.85 - i * 0.56,
        j * 0.23,
        1.9,
        0.22,
        0.04,
      ).rotation.z = 0.42;
    for (let i = 0; i < 34; i++) {
      const x = 12.35 - i * 0.635;
      if (i === 2 || i === 31) continue;
      oval(jet, glass, x, 0.15, 1.98 * j, 0.151, 0.226, 0.045);
    }
    for (const x of [11.08, -7.34]) {
      box(jet, metal, x, -0.01, j * 1.993, 0.78, 1.77, 0.04, 0.02);
      box(jet, ice, x, -0.01, j * 2.016, 0.72, 1.71, 0.04);
      oval(jet, glass, x, 0.2, j * 2.044, 0.12, 0.17, 0.02);
      box(jet, redColor, x, -0.25, j * 2.05, 0.18, 0.034, 0.02);
    }
    for (let i = 0; i < 4; i++) {
      const pane = box(
        jet,
        glass,
        15.92 - i * 0.52,
        0.54,
        j * [1.265, 1.49, 1.66, 1.772][i],
        0.49,
        0.55,
        0.12,
        0.035,
      );
      pane.rotation.y = j * [0.54, 0.37, 0.247, 0.175][i];
      pane.rotation.x = -j * 0.39;
    }
    sign(jet, 'N A L A', 6.62, 0.9, 1.86 * j, 6.8, 0.88, '#103882').rotation.x =
      -j * 0.46;
    sign(jet, 'PK–NLA', -5.6, 0.75, 1.9 * j, 2, 0.28, '#253d63');
    const gear = group(jet, -1.8, -1.12, j * 3.28);
    gears.push(gear);
    box(gear, metal, 0, -1.43, 0, 0.22, 2.86, 0.22);
    box(gear, metal, 0.39, -1.35, 0, 0.13, 2.78, 0.15).rotation.z = -0.32;
    for (const k of [-1, 1]) wheel(gear, 0, -2.76, k * 0.32, 0.59);
    box(gear, black, 0, -1.02, 0, 0.29, 1.41, 0.29, 0.046);
    for (const y of [-0.48, -1.61, -2.28])
      box(gear, metal, 0, y, 0, 0.34, 0.143, 0.34, 0.034);
    for (const side of [-1, 1])
      box(gear, steelColor, 0.14, -1.37, 0.21 * side, 0.06, 2.1, 0.075);
    const eng = group(jet, 1.96, -2.36, j * 5.78);
    box(eng, metal, -0.34, 1.46, 0, 3.4, 1.04, 0.4, 0.14);
    skin(eng, blue, [
      [-2.4, 1.02],
      [-1.6, 1.33],
      [0.7, 1.49],
      [1.69, 1.43],
    ]);
    skin(eng, metal, [
      [1.68, 1.43],
      [1.86, 1.4],
      [1.93, 1.31],
      [1.87, 1.22],
      [1.65, 1.2],
    ]);
    skin(eng, black, [
      [-2.98, 0.74],
      [-2.33, 1.04],
      [1.66, 1.21],
    ]);
    oval(eng, black, 1.18, 0, 0, 0.06, 1.22, 1.22);
    const rotor = group(eng, 1.4);
    fans.push(rotor);

    for (const [x, r] of [
      [-1.55, 1.336],
      [0.62, 1.49],
      [1.68, 1.432],
      [-2.39, 1.03],
    ]) {
      mesh(
        eng,
        steelColor,
        new T.TorusGeometry(r, 0.018, 6, 64),
        x,
        0,
        0,
      ).rotation.y = Math.PI / 2;
    }
    skin(eng, metal, [
      [-3.16, 0.63],
      [-2.96, 0.77],
      [-2.69, 0.78],
    ]);
    skin(eng, black, [
      [-3.7, 0.05],
      [-3.1, 0.45],
      [-2.2, 0.51],
    ]);
    for (let i = 0; i < 20; i++) {
      const blade = group(rotor);
      blade.rotation.x = (i * Math.PI) / 10;
      const foil = fin(
        blade,
        i % 2 ? steelColor : 0x8191a3,
        [
          [0, 0.22],
          [0.09, 0.42],
          [0.14, 0.83],
          [0.33, 1.15],
          [0.015, 1.2],
          [-0.12, 0.81],
          [-0.091, 0.46],
        ],
        0.008,
      );
      foil.rotation.y = 1.07;
    }
    const spiral = Array.from({ length: 48 }, (_, i) => {
      const r = 0.018 + 0.0048 * i,
        a = i * 0.138;
      return new T.Vector3(
        0.132 + 0.422 * Math.sqrt(1 - (r / 0.32) ** 2),
        Math.sin(a) * r,
        Math.cos(a) * r,
      );
    });
    mesh(
      rotor,
      ice,
      new T.TubeGeometry(new T.CatmullRomCurve3(spiral), 48, 0.014, 6, false),
      0,
      0,
      0,
    );
    oval(rotor, black, 0.12, 0, 0, 0.42, 0.32, 0.32);
    oval(rotor, ice, 0.524, 0.06, 0, 0.02, 0.034, 0.04);
    sign(eng, 'NALA', 0, 0, 1.49 * j, 2, 0.56, 'white');
  }
  // Thin navigation lights and registration stripe.
  for (const j of [-1, 1]) {
    oval(
      jet,
      j === 1 ? 0x13ef9b : 0xff2718,
      -5.68,
      0.66,
      16.68 * j,
      0.13,
      0.105,
      0.125,
    );
    box(jet, blue, 1.32, -0.63, j * 1.912, 19.42, 0.07, 0.04);
  }
  function wheel(p: T.Group, x: number, y: number, z: number, r: number) {
    const hub = group(p, x, y, z);
    wheels.push(hub);
    for (const d of [-0.065, 0.065])
      mesh(
        hub,
        0x151618,
        new T.TorusGeometry(r * 0.74, r * 0.26, 14, 36),
        0,
        0,
        d,
      );
    mesh(
      hub,
      metal,
      new T.CylinderGeometry(r * 0.565, r * 0.565, 0.363, 32),
      0,
      0,
      0,
    ).rotation.x = Math.PI / 2;
    for (const side of [-1, 1]) {
      mesh(
        hub,
        steelColor,
        new T.TorusGeometry(r * 0.42, 0.032, 8, 32),
        0,
        0,
        side * 0.184,
      );
      oval(hub, metal, 0, 0, side * 0.2, r * 0.22, r * 0.22, 0.056);
      for (let n = 0; n < 10; n++) {
        const a = (n * Math.PI) / 5;
        oval(
          hub,
          black,
          r * 0.33 * Math.cos(a),
          r * 0.33 * Math.sin(a),
          side * 0.183,
          0.032,
          0.032,
          0.012,
        );
      }
    }
  }
  const nose = group(jet, 12.7, -1.45);
  box(nose, metal, 0, -1.26, 0, 0.19, 2.54, 0.19);
  box(nose, steelColor, 0.27, -1.06, 0, 0.13, 2.12, 0.12).rotation.z = -0.27;
  box(nose, metal, 0, -2.13, 0, 0.31, 0.18, 0.26);
  for (const j of [-1, 1]) wheel(nose, 0, -2.59, j * 0.21, 0.43);
  box(world, 0x525967, 0, -0.14, 0, 1500, 0.26, 90);
  box(world, 0x53684a, 0, -0.4, 0, 1500, 0.5, 650);
  for (let i = -4; i < 57; i++) {
    box(world, ice, i * 12, 0.008, 0, 6, 0.012, 0.32);
    for (const j of [-1, 1]) {
      box(world, whiteLight, i * 12, 0.09, 19 * j, 0.26, 0.16, 0.25);
      box(world, 0x667282, i * 12, 0.007, 0, 0.05, 0.008, 43);
    }
  }
  for (const j of [-1, 1]) {
    box(world, ice, 300, 0.01, j * 18, 780, 0.01, 0.15);
    box(shed, navy, 0, 10, 32 * j, 60, 20, 0.5);
    box(shed, 0x21344b, 0, 10, 31.65 * j, 59, 4, 0.1);
    for (let i = -5; i <= 5; i++) {
      box(shed, metal, i * 5, 10, 31 * j, 0.22, 20, 0.36);
      box(shed, metal, i * 5, 17.4, 27 * j, 0.36, 0.36, 10).rotation.x =
        -j * 0.46;
      box(shed, whiteLight, i * 5, 10, 31.48 * j, 4.55, 3.5, 0.09);
      box(shed, whiteLight, i * 5, 19, 12 * j, 0.6, 0.16, 13);
    }
    box(shed, yellow, 0, 0.02, j * 11, 58, 0.015, 0.16);
    const door = group(shed, 29, 10, j * 16);
    doors.push(door);
    box(door, 0x303e50, 0, 0, 0, 0.4, 20, 32);
    for (let i = -7; i <= 7; i++)
      box(door, metal, -0.24, 0, i * 2, 0.12, 20, 0.06);
    box(door, whiteLight, -0.29, 1, 0, 0.08, 1.2, 31);
  }
  box(shed, black, 0, 20, 0, 60, 0.4, 64);
  box(shed, navy, -29, 10, 0, 0.5, 20, 64);
  sign(shed, 'NALA   /   01', -28.65, 8, 0, 23, 5, 'white').rotation.y =
    Math.PI / 2;
  mats.get(whiteLight)!.emissive.set(0xc0deff);
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = shadowCanvas.height = 128;
  const ctx = shadowCanvas.getContext('2d')!,
    grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, '#020611dc');
  grad.addColorStop(1, '#02061100');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const shadow = new T.Mesh(
    new T.PlaneGeometry(48, 17),
    new T.MeshBasicMaterial({
      map: new T.CanvasTexture(shadowCanvas),
      transparent: true,
      depthWrite: false,
    }),
  );
  shadow.position.y = 0.04;
  shadow.rotation.x = -Math.PI / 2;
  scene.add(shadow);

  // Circular station seams, access hatches and curved glazing.
  const seam = 0x9aa9be;
  for (let n = -7; n <= 11; n += 1.5) {
    const ring = mesh(
      jet,
      seam,
      new T.TorusGeometry(1.999, 0.005, 5, 80),
      n,
      0,
      0,
    );
    ring.rotation.y = Math.PI / 2;
  }
  for (const j of [-1, 1]) {
    for (const x of [-7.34, 11.08]) {
      box(jet, metal, x, -0.12, j * 2.047, 0.23, 0.04, 0.025);
      box(jet, navy, x, -0.72, j * 2.045, 0.49, 0.034, 0.012);
      for (const h of [-0.57, 0.57])
        box(jet, seam, x - 0.36, h, j * 2.038, 0.067, 0.12, 0.026);
      sign(jet, 'EXIT', x, 0.64, j * 2.05, 0.38, 0.105, '#b63c39');
    }
    for (let k = 0; k < 4; k++)
      box(jet, metal, -3 + k * 1.4, -1.73, j * 0.98, 0.72, 0.05, 0.13);
    box(jet, redColor, -4.12, 0.83, j * 1.86, 0.57, 0.12, 0.032);
    box(jet, ice, -4.12, 0.71, j * 1.9, 0.57, 0.12, 0.032);
    for (let i = 0; i < 34; i++) {
      if (i === 2 || i === 31) continue;
      const x = 12.35 - i * 0.635;
      const frame = mesh(
        jet,
        metal,
        new T.TorusGeometry(0.154, 0.015, 8, 40),
        x,
        0.15,
        1.993 * j,
      );
      frame.scale.y = 1.46;
      frame.rotation.x = -j * 0.077;
      oval(jet, 0x4c6886, x, 0.243, j * 2.012, 0.107, 0.075, 0.013);
    }
  }
  for (const x of [-5, 3, 9])
    box(jet, ice, x, 2.11, 0, 0.27, 0.29, 0.058, 0.024).rotation.z = 0.32;
  oval(jet, redColor, 1, 2.02, 0, 0.12, 0.065, 0.09);
  // Render the same aisle camera into the selected porthole before crossing its rim.
  const target = new T.WebGLRenderTarget(1, 1, { samples: 2 });
  const viewport = new T.Vector2();
  const portal = new T.Mesh(
    new T.CircleGeometry(1, 64),
    new T.ShaderMaterial({
      uniforms: {
        image: { value: target.texture },
        size: { value: viewport },
        blend: { value: 0 },
      },
      vertexShader:
        'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform sampler2D image;uniform vec2 size;uniform float blend;
    void main(){gl_FragColor=vec4(mix(vec3(.02,.04,.08),texture2D(image,gl_FragCoord.xy/size).rgb,blend),1.0);
    #include <colorspace_fragment>
    }`,
    }),
  );
  portal.scale.set(0.146, 0.213, 1);
  portal.position.set(6.635, 0.15, 2.032);
  jet.add(portal);
  const interiorCam = new T.PerspectiveCamera(68, 1, 0.012, 50);
  function passenger(seat: T.Group, index: number, role = 'passenger') {
    const person = group(seat, 0, 0, -0.04);
    const skinTone = [0xba7753, 0x975339, 0xd7976d, 0xe0a27e][index % 4];
    const hair = [0x241811, 0x141315, 0x372822, 0x53443a][index % 4];
    const shirt =
      role === 'pilot'
        ? ice
        : role === 'attendant'
          ? uniform
          : [0x687856, 0x943c37, 0x9baab8, 0xc29462, 0x284563][index % 5];
    const torso = oval(person, shirt, 0, 0.963, 0.072, 0.226, 0.416, 0.148);
    torso.material.roughness = 0.86;
    torso.material.metalness = 0;
    torso.rotation.x = 0.085;
    oval(person, skinTone, 0, 1.32, 0.066, 0.088, 0.136, 0.088);
    const head = group(person, 0, 1.505, 0.038);
    head.rotation.y = ((index % 3) - 1) * 0.31;
    head.rotation.x = -0.09;
    oval(head, skinTone, 0, 0, 0, 0.147, 0.192, 0.165);
    oval(head, hair, 0, 0.077, 0.031, 0.158, 0.157, 0.165);
    oval(head, hair, 0, 0.018, 0.095, 0.148, 0.165, 0.106);
    oval(head, skinTone, 0, -0.026, -0.16, 0.022, 0.035, 0.026);
    oval(head, 0x814338, 0, -0.086, -0.145, 0.034, 0.007, 0.008);
    if (index % 3 === 1) oval(head, hair, 0, 0.07, 0.186, 0.1, 0.11, 0.085);
    for (const j of [-1, 1]) {
      oval(head, skinTone, j * 0.142, -0.012, 0.003, 0.023, 0.042, 0.03);
      oval(head, black, j * 0.061, 0.01, -0.15, 0.015, 0.007, 0.008);
      oval(head, hair, j * 0.062, 0.035, -0.147, 0.032, 0.006, 0.01);
      oval(
        person,
        shirt,
        j * 0.21,
        1.028,
        0.016,
        0.082,
        0.204,
        0.093,
      ).rotation.z = j * 0.17;
      if (role === 'attendant') {
        const forearm = oval(
          person,
          shirt,
          j * 0.157,
          0.858,
          -0.094,
          0.064,
          0.064,
          0.184,
        );
        forearm.quaternion.setFromUnitVectors(
          new T.Vector3(0, 0, 1),
          new T.Vector3(-j * 0.2, -0.05, -0.22).normalize(),
        );
        oval(person, skinTone, j * 0.035, 0.829, -0.225, 0.089, 0.042, 0.057);
        continue;
      }
      oval(
        person,
        skinTone,
        j * 0.226,
        0.847,
        -0.12,
        0.062,
        0.061,
        0.194,
      ).rotation.x = 0.24;
      oval(person, skinTone, j * 0.21, 0.8, -0.301, 0.061, 0.041, 0.088);

      oval(person, navy, j * 0.111, 0.663, -0.194, 0.11, 0.105, 0.32);
      oval(person, navy, j * 0.111, 0.369, -0.439, 0.088, 0.31, 0.089);
      oval(person, black, j * 0.111, 0.085, -0.517, 0.097, 0.086, 0.175);
    }
    if (index % 2 === 0) {
      mesh(
        head,
        black,
        new T.TorusGeometry(0.176, 0.022, 8, 22, Math.PI),
        0,
        0.029,
        0,
      );
      for (const j of [-1, 1])
        oval(head, black, 0.166 * j, 0, 0, 0.039, 0.075, 0.071);
    }
    return head;
  }
  const heads: T.Group[] = [];

  const deck = group(scene),
    crew = group(cabin, 0, 0, -5.48);
  const uniform = 0x102854,
    gold = 0xeeb655,
    skinColor = 0xc5815f;
  const hostess = group(crew);
  hostess.rotation.y = Math.PI;
  const welcome = passenger(hostess, 1, 'attendant');
  box(hostess, uniform, 0, 0.69, 0.01, 0.4, 0.49, 0.3, 0.09);
  for (const side of [-1, 1]) {
    oval(hostess, skinColor, side * 0.098, 0.32, 0.01, 0.067, 0.32, 0.077);
    oval(hostess, black, side * 0.098, 0.049, -0.054, 0.075, 0.058, 0.15);
    box(hostess, gold, side * 0.225, 0.86, -0.025, 0.145, 0.026, 0.156, 0.012);
  }
  oval(hostess, 0x1689e8, 0, 1.284, 0.027, 0.159, 0.069, 0.151);
  box(
    hostess,
    0x1987df,
    0.067,
    1.18,
    -0.095,
    0.074,
    0.236,
    0.032,
    0.01,
  ).rotation.z = 0.45;
  box(hostess, gold, -0.114, 1.14, -0.064, 0.1, 0.034, 0.016);
  for (let n = 0; n < 3; n++)
    oval(hostess, gold, 0, 0.91 + 0.08 * n, -0.113, 0.014, 0.014, 0.014);
  const pilotHeads: T.Group[] = [];
  box(deck, black, 0, 0.03, 0, 5, 0.1, 6);
  box(deck, black, 0, 2.31, 0, 5, 0.13, 6);
  box(deck, 0x303e55, 0, 0.65, -1.39, 4.6, 1.15, 0.37, 0.07);
  box(deck, black, 0, 1.23, -1.31, 4.6, 0.17, 0.53, 0.06);
  box(deck, black, 0, 1.7, -1.57, 0.074, 1.18, 0.09);
  box(deck, 0x283341, 0, 0.58, -0.26, 0.53, 0.68, 1.86, 0.07);
  for (const j of [-1, 1]) {
    box(deck, navy, j * 2, 1, 0, 0.17, 2.6, 6);
    box(deck, black, j * 1.42, 1.72, -1.55, 0.095, 1.25, 0.12).rotation.z =
      j * 0.38;
    const station = group(deck, j * 0.72, 0, 0);
    box(station, black, 0, 0.42, 0, 0.66, 0.23, 0.71, 0.06);
    box(station, 0x334255, 0, 0.89, 0.34, 0.6, 0.95, 0.21, 0.085);
    box(station, black, 0, 1.32, 0.35, 0.46, 0.22, 0.16, 0.05);
    pilotHeads.push(passenger(station, j === 1 ? 2 : 0, 'pilot'));
    for (const side of [-1, 1]) {
      box(station, black, side * 0.224, 1.203, 0, 0.13, 0.028, 0.14);
      for (let i = 0; i < 4; i++)
        box(
          station,
          gold,
          side * (0.18 + i * 0.028),
          1.22,
          0,
          0.012,
          0.012,
          0.14,
        );
    }
    for (let i = 0; i < 9; i++) {
      for (let k = 0; k < 3; k++)
        box(
          deck,
          (k + i) % 3 === 0 ? gold : metal,
          j * (0.056 + k * 0.066),
          0.939,
          0.46 - i * 0.14,
          0.032,
          0.022,
          0.061,
        );
    }
    box(deck, metal, j * 0.07, 1, -0.1, 0.033, 0.24, 0.04);
    box(deck, black, j * 0.07, 1.13, -0.1, 0.115, 0.085, 0.104, 0.022);
  }
  for (let i = -3; i <= 3; i++) {
    const panel = group(deck, i * 0.46, 1, -1.14);
    box(panel, black, 0, 0, 0, 0.44, 0.386, 0.085, 0.025);
    box(panel, 0x063c6b, 0, 0, 0.046, 0.367, 0.32, 0.014);
    box(panel, 0x118db3, 0, 0.068, 0.059, 0.35, 0.135, 0.01);
    for (let k = -3; k <= 3; k++)
      box(
        panel,
        whiteLight,
        0,
        k * 0.028,
        0.065,
        k === 0 ? 0.24 : 0.072,
        0.006,
        0.01,
      );
    for (const j of [-1, 1])
      for (let k = 0; k < 6; k++)
        box(
          panel,
          k % 2 ? gold : whiteLight,
          j * 0.143,
          0.11 - k * 0.045,
          0.068,
          0.036,
          0.009,
          0.01,
        );
    box(deck, black, i * 0.38, 2.19, -0.55, 0.357, 0.088, 1);
    for (let k = 0; k < 8; k++)
      box(
        deck,
        k % 3 ? metal : whiteLight,
        i * 0.38,
        2.131,
        -0.96 + k * 0.106,
        0.175,
        0.024,
        0.032,
      );
  }

  const places: T.Mesh[] = [];
  const ray = new T.Raycaster();

  const sky = new T.TextureLoader().load('/nala-airlines/sky.webp');
  sky.colorSpace = T.SRGBColorSpace;
  for (const side of [-1, 1]) {
    const outside = new T.Mesh(
      new T.PlaneGeometry(42, 12),
      new T.MeshBasicMaterial({ map: sky, side: T.DoubleSide }),
    );
    outside.position.set(side * 5, 1.55, 0);
    outside.rotation.y = (-side * Math.PI) / 2;
    cabin.add(outside);
    box(cabin, ice, 2.28 * side, 1.2, 10.94, 0.18, 1, 1.15);
    box(cabin, metal, 2.18 * side, 0.91, 0, 0.05, 0.04, 22);
    box(cabin, navy, side * 1.78, 1.1, 11, 0.56, 2.2, 0.14);
  }
  box(cabin, ice, 0, 1.2, 11.12, 5, 2.6, 0.17);
  box(cabin, navy, 0, 1.13, 10.95, 1.47, 2.24, 0.14, 0.06);
  sign(cabin, 'NALA', 0, 1.65, 10.855, 1, 0.3, 'white').rotation.y = Math.PI;
  box(cabin, 0x253958, 0, -0.1, 0, 5, 0.2, 23);
  box(cabin, ice, 0, 2.5, 0, 5, 0.15, 23);
  box(cabin, navy, 0, 1.2, -10, 5, 3, 0.2);
  sign(cabin, 'NALA', 0, 1.7, -9.87, 1.44, 0.4, 'white');
  for (const j of [-1, 1]) {
    box(cabin, ice, 2.28 * j, 0.45, 0, 0.18, 0.95, 23);
    box(cabin, ice, 2.28 * j, 2, 0, 0.18, 1, 23);
    box(cabin, whiteLight, j * 0.74, 2.374, 0, 0.17, 0.045, 22);
    box(cabin, 0xb8c5d1, j * 1.82, 1.886, 0, 0.78, 0.23, 22, 0.08);
    box(cabin, metal, j * 2.157, 0.19, 0, 0.085, 0.17, 22);
    box(cabin, whiteLight, 0.63 * j, 2.36, 0, 0.07, 0.08, 22);
    box(cabin, blue, 0.46 * j, 0.006, 0, 0.035, 0.01, 22);
    for (let i = 0; i < 18; i++) {
      const z = 10 - i * 1.17;

      box(cabin, 0x566979, j * 1.286, 1.846, z, 0.31, 0.055, 0.7, 0.022);
      for (const offset of [-0.2, 0, 0.2])
        oval(
          cabin,
          whiteLight,
          j * 1.285,
          1.814,
          z + offset,
          0.049,
          0.014,
          0.05,
        );
      const rim = mesh(
        cabin,
        0xb4c1d1,
        new T.TorusGeometry(0.198, 0.034, 8, 32),
        j * 2.17,
        1.22,
        z - 0.585,
      );
      rim.rotation.y = Math.PI / 2;
      rim.scale.y = 1.52;
      box(cabin, ice, 2.28 * j, 1.22, z, 0.18, 0.62, 0.8, 0.07);
      box(cabin, ice, 1.59 * j, 2.1, z, 1.41, 0.48, 1.155, 0.11);
      box(cabin, metal, 1.03 * j, 1.98, z, 0.21, 0.04, 0.26);
    }
    for (let i = 0; i < 11; i++) {
      const z = 8.2 - i * 1.43,
        business = i > 6;
      for (let k = 0; k < (business ? 1 : 2); k++) {
        const x = j * (business ? 1.33 : 0.91 + k * 0.82);
        const seat = group(cabin, x, 0, z);
        seat.name =
          String(11 - i) +
          (business
            ? j < 0
              ? 'A'
              : 'D'
            : j < 0
              ? k
                ? 'A'
                : 'B'
              : k
                ? 'D'
                : 'C');
        const index = taken.indexOf(seat.name);
        if (index >= 0) heads.push(passenger(seat, index));
        const w = business ? 1.15 : 0.72;
        box(seat, black, 0, 0.19, 0, w * 0.72, 0.35, 0.54);
        box(seat, business ? navy : 0x22487a, 0, 0.48, 0, w, 0.21, 0.82, 0.085);
        box(
          seat,
          business ? navy : 0x22487a,
          0,
          0.95,
          0.36,
          w,
          1.19,
          0.24,
          0.105,
        ).rotation.x = 0.11;
        box(
          seat,
          business ? 0xb9925a : blue,
          0,
          1.41,
          0.39,
          w * 0.84,
          0.32,
          0.24,
          0.07,
        );

        box(seat, 0x152e4b, 0, 0.64, 0.485, w * 0.78, 0.195, 0.056, 0.021);
        box(seat, ice, 0, 0.689, 0.52, w * 0.55, 0.096, 0.012);
        box(seat, metal, 0, 0.962, 0.56, 0.093, 0.014, 0.015);
        for (const side of [-1, 1]) {
          box(
            seat,
            0x172f54,
            side * w * 0.435,
            1.29,
            0.405,
            0.047,
            0.405,
            0.14,
            0.023,
          );
          box(seat, metal, side * w * 0.36, 0.746, 0.521, 0.016, 0.139, 0.018);
        }
        box(seat, black, 0, 1.13, 0.51, w * 0.76, 0.38, 0.05, 0.024);
        box(seat, 0x1159af, 0, 1.13, 0.54, w * 0.68, 0.31, 0.01);
        sign(seat, seat.name, 0, 1.13, 0.548, 0.24, 0.104, 'white');
        box(seat, metal, 0, 0.78, 0.496, w * 0.76, 0.23, 0.048, 0.02);
        for (const side of [-1, 1])
          box(
            seat,
            business ? 0xb9925a : metal,
            side * w * 0.5,
            0.68,
            0.04,
            business ? 0.16 : 0.074,
            0.1,
            0.74,
            0.035,
          );
      }
    }
  }
  cabin.traverse((o) => {
    if (o instanceof T.Mesh && o.parent?.name) places.push(o);
  });
  // Batch repeated fixed meshes. Keep original seat geometry for picking.
  cabin.updateMatrixWorld(true);
  const batches = new Map<string, T.Mesh[]>();
  cabin.traverse((o) => {
    if (!(o instanceof T.Mesh) || o.material.transparent) return;
    let parent = o.parent;
    while (parent && parent !== cabin) {
      if (parent === welcome || heads.includes(parent as T.Group)) return;
      parent = parent.parent;
    }
    const geo = o.geometry;
    const key = o.material.uuid + geo.type + JSON.stringify(geo.parameters);
    const list = batches.get(key) || [];
    list.push(o);
    batches.set(key, list);
  });
  batches.forEach((list) => {
    if (list.length < 3) return;
    const first = list[0];
    const inst = new T.InstancedMesh(
      first.geometry,
      first.material,
      list.length,
    );
    list.forEach((o, i) => {
      inst.setMatrixAt(i, o.matrixWorld);
      o.visible = false;
    });
    cabin.add(inst);
  });
  const fog = new T.FogExp2(0xdce8f5, 0.004);
  const V = T.Vector3;
  let width = 0,
    height = 0;
  return {
    seatAt(x: number, y: number) {
      if (!cabin.visible) return;
      ray.setFromCamera(new T.Vector2(x, y), cam);
      return ray.intersectObjects(places, false)[0]?.object.parent?.name;
    },
    render(t: number) {
      if (canvas.clientWidth !== width || canvas.clientHeight !== height) {
        width = canvas.clientWidth;
        height = canvas.clientHeight;
        renderer.setSize(width, height, false);
        cam.aspect = width / height;
        viewport.set(canvas.width, canvas.height);
        target.setSize(canvas.width, canvas.height);
      }
      deck.visible = t >= 0.957;
      welcome.rotation.y = 0.24 * Math.sin(t * 90);
      welcome.rotation.x = 0.08 + 0.14 * Math.sin(t * 110);
      pilotHeads.forEach(
        (h, i) => (h.rotation.y = 0.18 * Math.sin(t * 92 + i * 3)),
      );
      const small = cam.aspect < 0.95;
      const taxi = ease(0.19, 0.322, t),
        run = ease(0.28, 0.54, t),
        rise = ease(0.36, 0.545, t),
        fly = ease(0.49, 0.61, t),
        enter = ease(0.635, 0.76, t);
      const inside = t >= 0.76;
      const preview = t > 0.682 && !inside;
      portal.visible = preview;
      heads.forEach((head, i) => {
        head.rotation.y = 0.34 * Math.sin(i * 7 + t * 43);
        head.rotation.x = 0.09 * Math.sin(i + t * 61);
      });
      wheels.forEach((w) => (w.rotation.z = -((taxi * 76 + run * 530) * 1.65)));

      jet.visible = !inside;
      cabin.visible = inside;
      world.visible = t < 0.53;
      shadow.visible = t < 0.46;
      world.position.x = -taxi * 76 - run * 530;
      world.position.y = -rise * 140;
      shed.visible = t < 0.42;
      shed.scale.set(
        Math.max(1.4, 1.04 / cam.aspect),
        1,
        Math.max(1.36, 1.05 / cam.aspect),
      );
      doors.forEach(
        (g, i) =>
          (g.position.z = (i ? 1 : -1) * (16 + 32 * ease(0.012, 0.121, t))),
      );
      fans.forEach((g) => (g.rotation.x = -t * 54 - ease(0.09, 0.235, t) * 22));
      gears.forEach(
        (g, i) => (g.rotation.x = (i ? 1 : -1) * ease(0.401, 0.475, t) * 1.68),
      );
      nose.rotation.z = -1.65 * ease(0.401, 0.475, t);
      jet.rotation.z = 0.163 * (ease(0.345, 0.402, t) - fly);
      jet.rotation.x = -0.24 * (ease(0.43, 0.578, t) - ease(0.61, 0.687, t));
      jet.position.y = 4.47 + 2 * rise;
      shadow.material.opacity = 1 - ease(0.35, 0.445, t);
      scene.fog = inside ? null : fog;
      fog.density =
        0.004 + 0.043 * (ease(0.435, 0.515, t) - ease(0.515, 0.574, t));
      sun.intensity = 2.25 - 1.15 * ease(0.687, 0.757, t);
      sun.color.set(0xfff5e5).lerp(new T.Color(0xffba85), fly);
      const lens = small ? 69 : 43;
      cam.fov = T.MathUtils.lerp(lens, small ? 88 : 70, ease(0.693, 0.76, t));
      cam.updateProjectionMatrix();
      if (!inside) {
        const scale = small
          ? Math.max(1.32, 0.83 / cam.aspect)
          : Math.max(1.24, 1.78 / cam.aspect);
        const pos = new V(-21, 8, 28),
          focus = new V(0, 8.9, 0);
        const leg = (f: number, p: number[], a: number[]) => {
          pos.lerp(new V(...p), f);
          focus.lerp(new V(...a), f);
        };
        leg(ease(0.079, 0.164, t), [9, 2.58, 6.93], [3.4, 2.26, 5.78]);
        pos.z += Math.sin(Math.PI * ease(0.079, 0.164, t)) * 9;
        leg(ease(0.178, 0.295, t), [26, 6, 23], [1, 5, 0]);
        leg(ease(0.285, 0.415, t), [-6, 3.2, 31], [0, 5, 0]);
        leg(ease(0.395, 0.515, t), [-24, 13, 26], [0, 6, 0]);
        leg(ease(0.515, 0.632, t), [16, 14, 32], [0, 6, 0]);
        pos.y += 7 * Math.sin(Math.PI * ease(0.515, 0.612, t));
        // Logarithmic dolly holds the apparent speed steady on approach.
        const zoom = 1 - Math.exp(-7.6 * enter);
        leg(zoom, [6.635, 6.62, 2.052], [6.635, 6.62, 2.032]);
        if (small || t > 0.46)
          pos
            .sub(focus)
            .multiplyScalar(
              1 +
                (scale - 1) *
                  (1 - enter) *
                  (small ? 1 : ease(0.46, 0.54, t) * (1 - ease(0.57, 0.62, t))),
            )
            .add(focus);
        cam.position.copy(pos);
        cam.lookAt(focus);
      }
      if (inside || preview) {
        const aisle = ease(0.717, 0.842, t),
          walk = ease(0.822, 0.95, t);
        const eye = inside ? cam : interiorCam;
        eye.aspect = cam.aspect;
        eye.fov = cam.fov;
        eye.updateProjectionMatrix();
        eye.position.set(
          2.07 * (1 - aisle),
          1.32 + 0.34 * aisle,
          9.415 - 0.24 * aisle - 12.99 * walk,
        );
        const angle = 0.23 + aisle * (Math.PI / 2 - 0.23);
        eye.lookAt(
          eye.position.x - Math.cos(angle),
          eye.position.y - 0.078 * aisle,
          eye.position.z - Math.sin(angle),
        );
        if (preview) {
          jet.visible = false;
          cabin.visible = true;
          scene.fog = null;
          renderer.setRenderTarget(target);
          renderer.render(scene, eye);
          renderer.setRenderTarget(null);
          scene.fog = fog;
          portal.material.uniforms.blend.value = ease(0.682, 0.723, t);
          jet.visible = true;
          cabin.visible = false;
        }
      }
      if (deck.visible) {
        cabin.visible = false;
        const zoom = ease(0.957, 1, t);
        cam.fov = small ? 89 : 64;
        cam.updateProjectionMatrix();
        cam.position.set(
          -0.19 + 0.38 * zoom,
          1.84,
          (small ? 2.81 : 1.74) - 0.44 * zoom,
        );
        cam.lookAt(0, 1.39, -1.25);
      }
      renderer.render(scene, cam);
    },
    dispose() {
      scene.traverse((o) => {
        if (o instanceof T.Mesh) {
          if (o instanceof T.InstancedMesh) o.dispose();
          o.geometry.dispose();
          o.material.map?.dispose();
          o.material.dispose();
        }
      });
      sky.dispose();
      target.dispose();
      env.dispose();
      renderer.dispose();
    },
  };
}
