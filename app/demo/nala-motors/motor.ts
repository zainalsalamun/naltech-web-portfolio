import * as T from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
const PI = Math.PI,
  V = T.Vector3,
  ease = (a: number, b: number, t: number) => T.MathUtils.smoothstep(t, a, b);
export function motor(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(34, 1, 0.012, 180);
  const pm = new T.PMREMGenerator(renderer),
    room = new RoomEnvironment(),
    env = pm.fromScene(room);
  scene.environment = env.texture;
  scene.environmentIntensity = 0.68;
  room.dispose();
  pm.dispose();
  const key = new T.DirectionalLight(0xffeee2, 2.4),
    rim = new T.DirectionalLight(0xbcdcff, 3.4);
  key.position.set(3, 6, 4);
  rim.position.set(-2, 3, -4);
  scene.add(key, rim, new T.HemisphereLight(0xffffff, 0x56515e, 1.15));
  function mat(color: number, metalness = 0.45, roughness = 0.34) {
    return new T.MeshStandardMaterial({
      color,
      metalness,
      roughness,
      side: T.DoubleSide,
    });
  }
  const paint = mat(0xe51c12, 0.52, 0.19),
    alloy = mat(0x30343b, 0.78, 0.27),
    black = mat(0x101218),
    graphite = mat(0x272830),
    steel = mat(0xa7acaf, 0.88, 0.27),
    gold = mat(0xd99a3b, 0.78, 0.25),
    rubber = mat(0x101014, 0, 0.76),
    seat = mat(0x191b21, 0.05, 0.66),
    white = mat(0xffffff),
    red = mat(0xff210c),
    light = mat(0xd4e8ff),
    silencer = mat(0x828791, 0.81);
  red.emissive.set(0xf20e00);
  type Obj = T.Object3D;
  function group(p: Obj, x = 0, y = 0, z = 0) {
    const o = new T.Group();
    p.add(o);
    o.position.set(x, y, z);
    return o;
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
  const ball = new T.SphereGeometry(1, 28, 18),
    cube = new T.BoxGeometry();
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
    const o = mesh(
      p,
      m,
      r ? new RoundedBoxGeometry(a, b, c, 2, r) : cube,
      x,
      y,
      z,
    );
    if (!r) o.scale.set(a, b, c);
    return o;
  }
  function rod(
    p: Obj,
    m: T.Material,
    a: number[],
    b: number[],
    r: number,
    r2 = r,
  ) {
    const start = new V(...a),
      end = new V(...b),
      d = end.clone().sub(start);
    const o = mesh(p, m, new T.CylinderGeometry(r2, r, d.length(), 16));
    o.position.lerpVectors(start, end, 0.5);
    o.quaternion.setFromUnitVectors(new V(0, 1, 0), d.normalize());
    return o;
  }
  function tube(p: Obj, m: T.Material, r: number, ...pts: number[][]) {
    return mesh(
      p,
      m,
      new T.TubeGeometry(
        new T.CatmullRomCurve3(pts.map((a) => new V(...a))),
        28,
        r,
        9,
        false,
      ),
    );
  }
  function ring(
    p: Obj,
    m: T.Material,
    x: number,
    y: number,
    z: number,
    r: number,
    w: number,
  ) {
    return mesh(p, m, new T.TorusGeometry(r, w, 10, 64), x, y, z);
  }
  // Smooth transverse sections for the tank, saddle and aerodynamic shell.
  function body(p: Obj, m: T.Material, ...sections: number[][]) {
    const geo = new T.BufferGeometry(),
      v: number[] = [],
      ix: number[] = [];
    const curves = [0, 1, 2, 3].map(
      (k) =>
        new T.CatmullRomCurve3(
          sections.map((s, i) => new V(i, s[k], 0)),
          false,
          'catmullrom',
          0.36,
        ),
    );
    const n = (sections.length - 1) * 6;
    for (let i = 0; i <= n; i++) {
      const [x, y, h, w] = curves.map((c) => c.getPoint(i / n).y);
      for (let j = 0; j < 36; j++) {
        const a = (j * PI) / 18;
        v.push(
          x,
          y + h * Math.cos(a),
          w * Math.sin(a) * (1 + 0.14 * Math.cos(a)),
        );
        if (i) {
          const l = (i - 1) * 36 + j,
            k = (i - 1) * 36 + ((j + 1) % 36);
          ix.push(l, k, l + 36, k, k + 36, l + 36);
        }
      }
    }
    geo.setAttribute('position', new T.Float32BufferAttribute(v, 3));
    geo.setIndex(ix);
    geo.computeVertexNormals();
    return mesh(p, m, geo);
  }
  function panel(
    p: Obj,
    m: T.Material,
    side: number,
    z: number,
    points: number[][],
    thick = 0.015,
  ) {
    const g = new T.ExtrudeGeometry(
      new T.Shape(points.map((a) => new T.Vector2(...a))),
      {
        depth: thick,
        bevelThickness: 0.006,
        bevelSize: 0.006,
        bevelSegments: 3,
      },
    );
    return mesh(p, m, g, 0, 0, side * z - (side < 0 ? thick : 0));
  }
  const bike = group(scene),
    parts: { o: T.Group; offset: T.Vector3; start: number }[] = [];
  function part(x: number, y: number, z: number, start: number) {
    const o = group(bike);
    parts.push({ o, offset: new V(x, y, z), start });
    return o;
  }
  const machined = mat(0xb8bfc7, 0.8, 0.24),
    bronze = mat(0x84654a, 0.73, 0.29),
    cast = mat(0x41454b, 0.66, 0.49);
  const lacquer = new T.MeshPhysicalMaterial({
    color: 0x191c22,
    metalness: 0.55,
    roughness: 0.19,
    clearcoat: 1,
  });
  const satin = mat(0x22242a, 0.16, 0.57);
  const boltGeo = new T.CylinderGeometry(1, 1, 1, 6);
  const frame = part(0, 0.18, 0, 0.295),
    engine = part(0, -0.51, 0, 0.31),
    fork = part(0.41, 0.48, 0, 0.345),
    tank = part(-0.08, 0.85, 0, 0.46),
    tail = part(-0.6, 0.56, 0, 0.485),
    nose = part(0.68, 0.69, 0, 0.52),
    pipe = part(-0.47, -0.41, 0.32, 0.45);
  const wheels: T.Group[] = [],
    spokes: T.Group[] = [],
    split: T.Group[] = [];
  for (const j of [-1, 1]) {
    const x = j * 0.716,
      assembly = part(0.61 * j, -0.28, 0, 0.392),
      wheel = group(assembly, x, 0.315);
    wheels.push(wheel);
    const profile = [
      [0.224, -0.065],
      [0.267, -0.084],
      [0.293, -0.075],
      [0.311, -0.044],
      [0.315, 0],
      [0.311, 0.044],
      [0.293, 0.075],
      [0.267, 0.084],
      [0.224, 0.065],
      [0.224, -0.065],
    ];
    mesh(
      wheel,
      rubber,
      new T.LatheGeometry(
        profile.map(([a, b]) => new T.Vector2(a, b * (j === 1 ? 0.77 : 1.19))),
        80,
      ),
    ).rotation.x = PI / 2;
    const five = group(wheel),
      ten = group(wheel);
    spokes.push(five);
    split.push(ten);
    for (let n = 0; n < 5; n++) {
      const a = n * PI * 0.4;
      const g = group(five);
      g.rotation.z = a;
      rod(g, alloy, [0, 0.025, 0], [0.046, 0.226, 0], 0.023, 0.012);
      for (const s of [-1, 1]) {
        const h = group(ten);
        h.rotation.z = a;
        rod(h, alloy, [0, 0.025, 0], [s * 0.067, 0.217, 0], 0.014, 0.008);
      }
    }
    rod(wheel, alloy, [0, 0, -0.109], [0, 0, 0.109], 0.048);
    for (const s of [-1, 1]) {
      const z = s * (j === 1 ? 0.05 : 0.073);
      ring(wheel, alloy, 0, 0, z, 0.221, 0.014);
      ring(wheel, paint, 0, 0, z + s * 0.013, 0.225, 0.0025);
      ring(wheel, graphite, 0, 0, z * 1.14, 0.269, 0.002);
      const disc = part(0.61 * j, -0.28, s * 0.34, 0.425),
        rotor = group(disc, x, 0.315, s * 0.088);
      wheels.push(rotor);
      const r = j === 1 ? 0.153 : 0.117;
      mesh(rotor, steel, new T.RingGeometry(r * 0.67, r, 64));
      ring(rotor, graphite, 0, 0, 0, r * 0.66, 0.006);
      for (let i = 0; i < 10; i++) {
        const a = (i * PI) / 5;
        rod(
          rotor,
          graphite,
          [0.035 * Math.cos(a), 0.035 * Math.sin(a), 0],
          [r * 0.7 * Math.cos(a + 0.27), r * 0.7 * Math.sin(a + 0.27), 0],
          0.009,
        );
        oval(
          rotor,
          gold,
          r * 0.7 * Math.cos(a),
          r * 0.7 * Math.sin(a),
          0,
          0.006,
          0.006,
          0.006,
        );
      }
      for (let i = 0; i < 32; i++) {
        const a = (i * PI) / 16,
          d = r * (i % 2 ? 0.82 : 0.93);
        oval(
          rotor,
          black,
          d * Math.cos(a),
          d * Math.sin(a),
          s * 0.001,
          0.004,
          0.004,
          0.001,
        );
      }
      box(
        assembly,
        gold,
        x - j * r * 0.87,
        0.358,
        s * 0.096,
        0.052,
        0.108,
        0.044,
        0.018,
      ).rotation.z = -j * 0.42;
    }
  }
  const glass = mat(0x526079, 0.19, 0.12);
  glass.transparent = true;
  glass.opacity = 0.58;
  for (const s of [-1, 1]) {
    const z = s * 0.113;
    rod(fork, steel, [0.716, 0.315, z], [0.528, 0.763, z], 0.024);
    rod(fork, gold, [0.626, 0.53, z], [0.445, 0.963, z], 0.036);
    for (const y of [0.55, 0.76, 0.894])
      rod(
        fork,
        black,
        [0.848 - 0.42 * y, y, z],
        [0.84 - 0.42 * y, y + 0.02, z],
        0.04,
      );
    rod(frame, graphite, [0.42, 0.83, z], [-0.23, 0.37, z], 0.052, 0.075);
    rod(frame, black, [-0.21, 0.38, z], [-0.74, 0.83, z], 0.027);
    rod(
      frame,
      steel,
      [-0.235, 0.383, s * 0.14],
      [-0.716, 0.315, s * 0.13],
      0.052,
      0.027,
    );
    rod(
      frame,
      graphite,
      [-0.68, 0.318, s * 0.137],
      [-0.36, 0.46, s * 0.137],
      0.031,
    );
    rod(
      frame,
      steel,
      [-0.36, 0.46, s * 0.137],
      [-0.235, 0.383, s * 0.14],
      0.042,
    );
    rod(frame, steel, [-0.26, 0.4, z], [-0.265, 0.4, s * 0.254], 0.015);
    rod(engine, graphite, [-0.02, 0.418, 0], [-0.02, 0.418, s * 0.203], 0.149);
    rod(
      engine,
      black,
      [-0.02, 0.418, s * 0.203],
      [-0.02, 0.418, s * 0.214],
      0.116,
    );
    ring(engine, steel, -0.02, 0.418, s * 0.216, 0.103, 0.004);
    for (let i = 0; i < 9; i++) {
      const a = (i * 2 * PI) / 9;
      oval(
        engine,
        steel,
        -0.02 + 0.128 * Math.cos(a),
        0.418 + 0.128 * Math.sin(a),
        s * 0.205,
        0.008,
        0.008,
        0.007,
      );
    }
    const side = part(0.06, -0.04, s * 0.85, 0.49);
    for (const [x, y] of [
      [0.356, 0.74],
      [0.179, 0.661],
      [0.297, 0.356],
      [0.115, 0.225],
    ])
      bolt(side, x, y, s * 0.249, 0.006);
    for (let i = 0; i < 3; i++)
      panel(
        side,
        graphite,
        s,
        0.245,
        [
          [0.214 + i * 0.034, 0.554 + i * 0.016],
          [0.256 + i * 0.034, 0.571 + i * 0.016],
          [0.206 + i * 0.034, 0.507 + i * 0.016],
        ],
        0.004,
      );
    panel(
      side,
      black,
      s,
      0.24,
      [
        [0.434, 0.675],
        [0.309, 0.603],
        [0.263, 0.469],
        [0.384, 0.565],
      ],
      0.005,
    );
    panel(
      side,
      paint,
      s,
      0.25,
      [
        [0.409, 0.631],
        [0.258, 0.55],
        [0.351, 0.566],
      ],
      0.015,
    );
    panel(
      side,
      white,
      s,
      0.245,
      [
        [0.19, 0.25],
        [0.299, 0.369],
        [0.202, 0.249],
      ],
      0.002,
    );
    mark(side, 'R07', 0.25, 0.751, s * 0.247, 0.138, 0.046).rotation.z =
      s * 0.19;
    panel(side, black, s, 0.218, [
      [-0.264, 0.169],
      [0.157, 0.157],
      [0.237, 0.205],
      [-0.221, 0.198],
    ]);

    panel(side, paint, s, 0.211, [
      [0.52, 0.79],
      [0.32, 0.653],
      [0.054, 0.563],
      [-0.054, 0.63],
      [0.2, 0.811],
      [0.441, 0.865],
    ]);
    panel(side, paint, s, 0.209, [
      [0.47, 0.665],
      [0.344, 0.3],
      [0.16, 0.177],
      [-0.247, 0.187],
      [-0.122, 0.245],
      [0.161, 0.321],
      [0.26, 0.526],
    ]);
    panel(side, black, s, 0.228, [
      [0.34, 0.596],
      [0.189, 0.545],
      [0.105, 0.537],
      [0.245, 0.442],
    ]);
    panel(
      side,
      white,
      s,
      0.231,
      [
        [0.456, 0.745],
        [0.295, 0.655],
        [0.111, 0.594],
        [0.32, 0.689],
      ],
      0.003,
    );
    panel(
      side,
      graphite,
      s,
      0.229,
      [
        [0.372, 0.461],
        [0.153, 0.25],
        [-0.168, 0.206],
        [0.15, 0.199],
      ],
      0.003,
    );
    panel(nose, paint, s, 0.17, [
      [0.32, 0.809],
      [0.716, 1.02],
      [0.838, 0.906],
      [0.748, 0.797],
      [0.5, 0.728],
    ]);
    panel(nose, black, s, 0.19, [
      [0.548, 0.897],
      [0.806, 0.92],
      [0.774, 0.84],
      [0.672, 0.834],
    ]);
    tube(
      nose,
      light,
      0.011,
      [0.575, 0.891, s * 0.211],
      [0.71, 0.864, s * 0.21],
      [0.806, 0.884, s * 0.141],
    );
    rod(nose, black, [0.615, 1, s * 0.128], [0.532, 1.107, s * 0.327], 0.013);
    oval(nose, black, 0.516, 1.112, s * 0.351, 0.05, 0.041, 0.083);
    oval(nose, steel, 0.482, 1.113, s * 0.353, 0.018, 0.032, 0.065);
    rod(fork, black, [0.453, 0.932, z], [0.37, 0.912, s * 0.362], 0.021);
    rod(
      fork,
      steel,
      [0.428, 0.96, s * 0.224],
      [0.409, 0.946, s * 0.378],
      0.008,
    );
    box(fork, black, 0.413, 0.935, s * 0.236, 0.07, 0.079, 0.066, 0.013);
    oval(fork, red, 0.382, 0.949, s * 0.237, 0.012, 0.013, 0.015);
  }
  body(
    engine,
    graphite,
    [-0.232, 0.426, 0.01, 0.01],
    [-0.117, 0.432, 0.198, 0.182],
    [0.153, 0.481, 0.183, 0.196],
    [0.263, 0.519, 0.09, 0.145],
    [0.27, 0.52, 0.01, 0.01],
  );
  for (let i = 0; i < 7; i++)
    box(engine, steel, 0.096, 0.532 + i * 0.022, 0, 0.234, 0.009, 0.393, 0.004);
  for (let i = 0; i < 4; i++) {
    const z = (i - 1.5) * 0.07;
    tube(
      engine,
      steel,
      0.024,
      [0.162, 0.582, z],
      [0.293, 0.424, z],
      [0.239, 0.215, z],
      [-0.21, 0.165, z],
    );
  }
  tube(
    pipe,
    steel,
    0.041,
    [-0.185, 0.163, 0],
    [-0.31, 0.167, 0.16],
    [-0.455, 0.258, 0.235],
  );
  rod(
    pipe,
    silencer,
    [-0.413, 0.237, 0.232],
    [-0.815, 0.484, 0.243],
    0.073,
    0.091,
  );
  rod(pipe, black, [-0.816, 0.485, 0.243], [-0.855, 0.509, 0.243], 0.081, 0.06);
  for (const t of [0.12, 0.84])
    rod(
      pipe,
      steel,
      [-0.413 - 0.402 * t, 0.237 + 0.247 * t, 0.233],
      [-0.425 - 0.402 * t, 0.245 + 0.247 * t, 0.233],
      0.08 + 0.02 * t,
    );
  function bolt(p: Obj, x: number, y: number, z: number, r = 0.009) {
    const o = mesh(p, machined, boltGeo, x, y, z);
    o.rotation.x = PI / 2;
    o.scale.set(r, r * 0.88, r);
    oval(
      p,
      black,
      x,
      y,
      z + Math.sign(z) * r * 0.45,
      r * 0.39,
      r * 0.39,
      0.0008,
    );
  }
  function mark(
    p: Obj,
    text: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    ink = '#fff',
  ) {
    const el = document.createElement('canvas');
    el.width = 512;
    el.height = 128;
    const pen = el.getContext('2d')!;
    pen.fillStyle = ink;
    pen.font = 'italic 900 108px Arial';
    pen.textAlign = 'center';
    pen.fillText(text, 256, 104, 492);
    const map = new T.CanvasTexture(el);
    map.colorSpace = T.SRGBColorSpace;
    const o = mesh(
      p,
      new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
      new T.PlaneGeometry(w, h),
      x,
      y,
      z,
    );
    if (z < 0) o.rotation.y = PI;
    return o;
  }
  // The lathe UV follows the circumference and the cross-section of the tyre.
  const tread = document.createElement('canvas');
  tread.width = 2048;
  tread.height = 512;
  const tc = tread.getContext('2d')!;
  tc.fillStyle = '#dadada';
  tc.fillRect(0, 0, 2048, 512);
  for (let i = -1; i <= 36; i++)
    for (const side of [-1, 1]) {
      const a = i * 64 + (side > 0 ? 32 : 0);
      tc.beginPath();
      tc.moveTo(a, 228 + side * 8);
      tc.bezierCurveTo(
        a + 9,
        228 + side * 33,
        a + 52,
        228 + side * 59,
        a + 43,
        228 + side * 122,
      );
      tc.lineTo(a + 38, 228 + side * 120);
      tc.bezierCurveTo(
        a + 43,
        228 + side * 62,
        a,
        228 + side * 37,
        a,
        228 + side * 8,
      );
      tc.fillStyle = '#363636';
      tc.fill();
      tc.strokeStyle = '#818181';
      tc.lineWidth = 3;
      tc.beginPath();
      tc.moveTo(a + 7, 228 + side * 93);
      tc.lineTo(a + 17, 228 + side * 125);
      tc.stroke();
    }
  const grooves = new T.CanvasTexture(tread);
  grooves.flipY = false;
  grooves.anisotropy = 4;
  rubber.map = grooves;
  rubber.bumpMap = grooves;
  rubber.bumpScale = 0.002;
  rubber.color.setHex(0x202127);
  const back = wheels[0],
    front = wheels[3];
  for (const hub of [back, front]) {
    for (const s of [-1, 1]) {
      const width = hub === front ? 0.062 : 0.098;
      ring(hub, alloy, 0, 0, s * width * 0.76, 0.218, 0.011);
      ring(hub, steel, 0, 0, s * width * 0.93, 0.205, 0.002);
      ring(hub, graphite, 0, 0, s * width, 0.263, 0.0013);
      const stamp = mark(
        hub,
        hub === front ? '120 / 70   ZR17' : '190 / 55   ZR17',
        0,
        0.251,
        s * (width + 0.003),
        0.139,
        0.021,
        '#b1b2b3',
      );
      stamp.rotation.z = 0;
      mark(
        hub,
        'N A L A',
        0,
        -0.25,
        s * (width + 0.003),
        0.118,
        0.025,
        '#c5c6c7',
      ).rotation.z = PI;
      for (let i = 0; i < 6; i++) {
        const a = (i * PI) / 3;
        bolt(hub, 0.033 * Math.cos(a), 0.033 * Math.sin(a), s * 0.11, 0.006);
      }
      for (let i = 0; i < 3; i++) {
        const arc = mesh(
          hub,
          machined,
          new T.TorusGeometry(0.218, 0.0025, 6, 16, 0.41),
          0,
          0,
          s * width,
        );
        arc.rotation.z = (i * 2 * PI) / 3;
      }
    }
  }
  // Chain links travel on the common outer tangents of both sprockets.
  const drive = part(-0.29, -0.16, -0.49, 0.43);
  const rear = new V(-0.716, 0.315, -0.166),
    small = new V(-0.181, 0.391, -0.166);
  const R = 0.105,
    r = 0.047,
    axis = small.clone().sub(rear);
  const alpha = Math.atan2(axis.y, axis.x),
    theta = Math.acos((R - r) / axis.length());
  const at = (c: T.Vector3, radius: number, a: number) =>
    c.clone().add(new V(Math.cos(a) * radius, Math.sin(a) * radius, 0));
  const top = alpha + theta,
    bottom = alpha - theta;
  const a = at(rear, R, top),
    b = at(small, r, top),
    c0 = at(small, r, bottom),
    d = at(rear, R, bottom);
  const line = a.distanceTo(b),
    shortArc = 2 * theta * r,
    length = 2 * line + shortArc + 2 * (PI - theta) * R;
  function along(u: number) {
    if (u < line) return a.clone().lerp(b, u / line);
    u -= line;
    if (u < shortArc) return at(small, r, top - u / r);
    u -= shortArc;
    if (u < line) return c0.clone().lerp(d, u / line);
    return at(rear, R, bottom - (u - line) / R);
  }
  const sprockets = [rear, small].map((center, i) => {
    const hub = group(drive);
    hub.position.copy(center);
    const size = i ? r : R;
    ring(hub, bronze, 0, 0, 0, size - 0.011, 0.011);
    rod(hub, cast, [0, 0, -0.014], [0, 0, 0.04], size * 0.34);
    for (let k = 0; k < 6; k++) {
      const arm = group(hub);
      arm.rotation.z = (k * PI) / 3;
      rod(arm, bronze, [0, 0, 0], [0, size - 0.01, 0], 0.012, 0.007);
      bolt(arm, 0, size * 0.58, -0.013, 0.006);
    }
    for (let k = 0; k < (i ? 16 : 36); k++) {
      const angle = (k * 2 * PI) / (i ? 16 : 36);
      box(
        hub,
        steel,
        size * Math.cos(angle),
        size * Math.sin(angle),
        0,
        0.012,
        0.007,
        0.012,
      ).rotation.z = angle;
    }
    return hub;
  });
  const count = 86;
  const plates = new T.InstancedMesh(
    new RoundedBoxGeometry((length / count) * 1.42, 0.012, 0.007, 1, 0.003),
    gold,
    count,
  );
  const pins = new T.InstancedMesh(
    new T.CylinderGeometry(0.004, 0.004, 0.029, 10),
    machined,
    count,
  );
  drive.add(plates, pins);
  plates.frustumCulled = pins.frustumCulled = false;
  const link = new T.Object3D();
  function turn(distance: number) {
    const phase = (distance * R) / 0.315;
    sprockets[0].rotation.z = -phase / R;
    sprockets[1].rotation.z = -phase / r;
    for (let i = 0; i < count; i++) {
      const u = ((length * i) / count + phase) % length;
      const pos = along(u),
        next = along((u + length / count) % length);
      link.position.copy(pos);
      link.rotation.set(PI / 2, 0, 0);
      link.updateMatrix();
      pins.setMatrixAt(i, link.matrix);
      link.position.lerp(next, 0.5);
      link.position.z -= i % 2 ? 0.011 : 0.007;
      link.rotation.set(0, 0, Math.atan2(next.y - pos.y, next.x - pos.x));
      link.updateMatrix();
      plates.setMatrixAt(i, link.matrix);
    }
    pins.instanceMatrix.needsUpdate = plates.instanceMatrix.needsUpdate = true;
  }
  for (const s of [-1, 1]) {
    const z = s * 0.222;
    ring(engine, bronze, -0.02, 0.418, z, 0.085, 0.009);
    rod(engine, cast, [-0.02, 0.418, z], [-0.02, 0.418, s * 0.239], 0.082);
    ring(engine, steel, -0.02, 0.418, s * 0.24, 0.056, 0.002);
    mark(engine, 'NALA', -0.02, 0.418, s * 0.241, 0.094, 0.025);
    for (let i = 0; i < 8; i++) {
      const a = (i * PI) / 4;
      bolt(
        engine,
        -0.02 + 0.093 * Math.cos(a),
        0.418 + 0.093 * Math.sin(a),
        s * 0.232,
        0.007,
      );
      box(
        engine,
        cast,
        -0.066,
        0.538 + i * 0.012,
        s * 0.187,
        0.176,
        0.006,
        0.059,
      );
    }
    rod(
      engine,
      bronze,
      [-0.168, 0.454, s * 0.163],
      [-0.168, 0.454, s * 0.224],
      0.057,
    );
    bolt(engine, -0.168, 0.454, s * 0.225, 0.021);
    tube(
      engine,
      black,
      0.012,
      [-0.121, 0.49, z],
      [-0.207, 0.56, z],
      [-0.103, 0.67, s * 0.16],
      [0.121, 0.679, s * 0.111],
    );
    tube(
      engine,
      bronze,
      0.006,
      [-0.123, 0.356, z],
      [-0.121, 0.305, z],
      [0.037, 0.281, z],
      [0.101, 0.404, z],
    );
    tube(
      fork,
      black,
      0.006,
      [0.427, 0.94, s * 0.208],
      [0.45, 0.787, s * 0.169],
      [0.577, 0.501, s * 0.143],
      [0.593, 0.369, s * 0.127],
    );
    for (let i = 0; i < 5; i++)
      box(
        engine,
        steel,
        0.079,
        0.527 + i * 0.013,
        s * 0.204,
        0.068,
        0.005,
        0.018,
      );
    for (let i = 0; i < 11; i++)
      box(
        engine,
        black,
        0.263,
        0.406 + i * 0.019,
        s * 0.137,
        0.039,
        0.008,
        0.09,
      ).rotation.z = 0.24;
    for (const j of [-1, 1]) {
      bolt(fork, 0.716, 0.315, s * 0.145, 0.019);
      bolt(frame, -0.716, 0.315, s * 0.155, 0.019);
      box(
        fork,
        steel,
        0.439,
        0.914,
        s * (0.233 + 0.034 * j),
        0.028,
        0.05,
        0.016,
      );
    }
    tube(
      frame,
      cast,
      0.022,
      [-0.579, 0.741, s * 0.128],
      [-0.32, 0.61, s * 0.149],
      [-0.235, 0.393, s * 0.176],
    );
    tube(
      tail,
      red,
      0.005,
      [-0.964, 0.941, s * 0.046],
      [-0.816, 0.882, s * 0.123],
      [-0.672, 0.834, s * 0.14],
    );
    panel(tail, black, s, 0.14, [
      [-0.84, 0.872],
      [-0.58, 0.738],
      [-0.449, 0.717],
      [-0.61, 0.752],
    ]);
    panel(nose, graphite, s, 0.198, [
      [0.401, 0.823],
      [0.527, 0.744],
      [0.756, 0.791],
      [0.64, 0.798],
    ]);
    box(nose, black, 0.746, 0.949, s * 0.156, 0.056, 0.032, 0.045, 0.009);
    bolt(nose, 0.746, 0.948, s * 0.181, 0.008);
  }

  const spring = Array.from({ length: 110 }, (_, i) => [
    -0.42 + i * 0.0017,
    0.418 + i * 0.0023 + 0.039 * Math.cos(i * 0.51),
    0.039 * Math.sin(i * 0.51),
  ]);
  tube(frame, red, 0.01, ...spring);
  body(
    tank,
    paint,
    [-0.29, 0.737, 0.008, 0.04],
    [-0.19, 0.792, 0.096, 0.153],
    [0.036, 0.861, 0.165, 0.233],
    [0.231, 0.883, 0.148, 0.239],
    [0.396, 0.839, 0.082, 0.149],
    [0.425, 0.819, 0.01, 0.023],
  );
  rod(tank, steel, [0.108, 1.024, 0], [0.108, 1.039, 0], 0.062);
  rod(tank, black, [0.108, 1.038, 0], [0.108, 1.041, 0], 0.044);
  body(
    tail,
    paint,
    [-1.036, 0.963, 0.007, 0.015],
    [-0.851, 0.866, 0.072, 0.123],
    [-0.579, 0.736, 0.087, 0.166],
    [-0.32, 0.68, 0.081, 0.148],
    [-0.13, 0.69, 0.02, 0.035],
  );
  body(
    tail,
    seat,
    [-0.897, 0.935, 0.018, 0.063],
    [-0.667, 0.869, 0.049, 0.145],
    [-0.524, 0.801, 0.059, 0.157],
    [-0.291, 0.754, 0.044, 0.151],
    [-0.147, 0.807, 0.015, 0.04],
  );
  oval(tail, red, -0.982, 0.939, 0, 0.032, 0.023, 0.09);
  body(
    nose,
    paint,
    [0.42, 0.765, 0.025, 0.08],
    [0.651, 0.87, 0.111, 0.194],
    [0.772, 0.922, 0.08, 0.15],
    [0.852, 0.895, 0.033, 0.025],
  );
  body(
    nose,
    glass,
    [0.532, 1.172, 0.012, 0.114],
    [0.605, 1.096, 0.034, 0.173],
    [0.713, 1.003, 0.027, 0.16],
    [0.76, 0.978, 0.012, 0.09],
  );
  const logo = document.createElement('canvas');
  logo.width = 512;
  logo.height = 128;
  const pen = logo.getContext('2d')!;
  pen.font = 'italic 1000 110px Arial';
  pen.fillStyle = 'white';
  pen.fillText('NALA', 28, 105);
  const badge = new T.CanvasTexture(logo);
  for (const j of [-1, 1]) {
    const o = mesh(
      tank,
      new T.MeshBasicMaterial({
        map: badge,
        transparent: true,
        depthWrite: false,
      }),
      new T.PlaneGeometry(0.251, 0.063),
      0.123,
      0.907,
      j * 0.252,
    );
    o.rotation.y = j < 0 ? PI : 0;
    o.rotation.x = -j * 0.17;
    for (const x of [-0.716, 0.716]) {
      const hub = wheels[x < 0 ? 0 : 3];
      for (let i = 0; i < 38; i++) {
        const a = (i * PI) / 19;
        const d = x < 0 ? 0.097 : 0.065;
        box(
          hub,
          graphite,
          0.269 * Math.cos(a),
          0.269 * Math.sin(a),
          d * j,
          0.013,
          0.002,
          0.003,
        ).rotation.z = a + 0.36 * j;
      }
    }
  }
  const fender = mesh(
    fork,
    paint,
    new T.CylinderGeometry(0.353, 0.353, 0.19, 48, 1, true, -1.07, 2.03),
    0.716,
    0.315,
    0,
  );
  fender.rotation.x = -PI / 2;

  const display = document.createElement('canvas');
  display.width = 512;
  display.height = 260;
  const ctx = display.getContext('2d')!,
    map = new T.CanvasTexture(display);
  map.colorSpace = T.SRGBColorSpace;
  const dash = group(fork, 0.493, 1.012, 0);
  dash.rotation.y = -PI / 2;
  dash.rotateX(-0.38);
  box(dash, black, 0, 0, 0, 0.323, 0.163, 0.052, 0.025);
  mesh(
    dash,
    new T.MeshBasicMaterial({ map }),
    new T.PlaneGeometry(0.28, 0.137),
    0,
    0,
    0.027,
  );
  // Reuse the rotating rims, brake discs, fork and dashboard across the lineup.
  const rolling = new Set(wheels.map((o) => o.parent!));
  const sportParts = new Set(parts.map((p) => p.o));
  const scooterParts = new Map<T.Group, number>();
  const mufflers: T.Group[] = [];
  function scooter(id: number) {
    const start = parts.length;
    const compact = id === 3,
      touring = id === 1;
    const width = compact ? 0.159 : touring ? 0.222 : 0.198;
    const length = compact ? 0.92 : 1;
    const base = part(0.05, 0.1, 0, 0.295),
      unit = part(-0.26, -0.27, -0.36, 0.318);
    const fair = part(0.61, 0.48, 0, 0.51),
      bench = part(-0.36, 0.74, 0, 0.475);
    const rear = part(-0.48, 0.32, 0, 0.457),
      sil = part(-0.47, -0.29, 0.48, 0.435);
    mufflers.push(sil);
    // Underseat bin, floor, power unit and CVT enclosure.
    body(
      base,
      black,
      [-0.86, 0.634, 0.015, 0.06],
      [-0.59, 0.59, 0.129, width * 0.91],
      [-0.26, 0.534, 0.169, width],
      [-0.094, 0.43, 0.09, 0.135],
      [-0.065, 0.33, 0.043, 0.09],
    );
    box(base, black, 0.045, 0.238, 0, 0.84, 0.095, width * 2.06, 0.035);
    if (!compact)
      body(
        base,
        graphite,
        [-0.27, 0.408, 0.093, 0.12],
        [-0.09, 0.369, 0.122, 0.11],
        [0.152, 0.389, 0.137, 0.112],
        [0.36, 0.488, 0.178, 0.142],
        [0.453, 0.613, 0.052, 0.09],
      );
    body(
      unit,
      cast,
      [-0.63, 0.347, 0.061, 0.11],
      [-0.485, 0.35, 0.111, 0.135],
      [-0.317, 0.32, 0.137, 0.143],
      [-0.18, 0.346, 0.084, 0.12],
      [-0.142, 0.383, 0.012, 0.055],
    );
    box(unit, black, -0.51, 0.308, -0.14, 0.539, 0.141, 0.085, 0.061);
    for (const x of [-0.716, -0.324]) {
      rod(unit, graphite, [x, 0.303, -0.114], [x, 0.303, -0.193], 0.103);
      ring(unit, cast, x, 0.303, -0.194, 0.077, 0.006);
      bolt(unit, x, 0.303, -0.2, 0.019);
    }
    for (let k = 0; k < 8; k++)
      box(
        unit,
        steel,
        -0.414 + 0.018 * k,
        0.361,
        0.139,
        0.008,
        0.129,
        0.034,
      ).rotation.z = -0.23;
    rod(unit, graphite, [-0.71, 0.302, 0.11], [-0.294, 0.32, 0.116], 0.05);
    tube(
      sil,
      bronze,
      0.021,
      [-0.254, 0.301, 0.14],
      [-0.31, 0.177, 0.161],
      [-0.551, 0.198, 0.207],
    );
    rod(
      sil,
      black,
      [-0.48, 0.206, 0.213],
      [-0.941, 0.374, 0.213],
      0.063,
      0.086,
    );
    rod(
      sil,
      steel,
      [-0.943, 0.375, 0.213],
      [-0.972, 0.385, 0.213],
      0.063,
      0.055,
    );
    rod(sil, black, [-0.972, 0.385, 0.213], [-0.975, 0.387, 0.213], 0.042);
    panel(sil, silencer, 1, 0.282, [
      [-0.892, 0.41],
      [-0.558, 0.26],
      [-0.495, 0.184],
      [-0.782, 0.244],
      [-0.925, 0.336],
    ]);
    for (const x of [-0.86, -0.589]) bolt(sil, x, -0.36 * x + 0.022, 0.303);
    body(
      rear,
      paint,
      [-1.02 * length, 0.74, 0.012, 0.057],
      [-0.86 * length, 0.691, 0.079, width * 0.81],
      [-0.572, 0.622, 0.116, width],
      [-0.312, 0.605, 0.109, width * 0.98],
      [-0.157, 0.544, 0.088, width * 0.85],
      [-0.107, 0.454, 0.043, 0.12],
    );
    body(
      bench,
      seat,
      [-0.934 * length, 0.796, 0.024, 0.069],
      [-0.736 * length, 0.806, 0.064, width * 0.97],
      [-0.538, 0.782, 0.068, width],
      [-0.411, 0.71, 0.068, width * 0.95],
      [-0.225, 0.706, 0.061, width * 0.88],
      [-0.097, 0.734, 0.039, 0.086],
      [-0.076, 0.728, 0.01, 0.02],
    );
    oval(rear, red, -0.965 * length, 0.715, 0, 0.063, 0.046, width * 0.63);
    box(rear, black, -0.981 * length, 0.603, 0, 0.04, 0.27, 0.14).rotation.z =
      -0.4;
    box(
      rear,
      graphite,
      -1.033 * length,
      0.506,
      0,
      0.022,
      0.102,
      0.218,
      0.01,
    ).rotation.z = -0.4;
    // Front apron and split headlamp lenses.

    const tip = compact ? 0.904 : touring ? 0.842 : 0.914;
    const smoke = mat(0x161923, 0.32, 0.16);
    const lens = mat(0x536677, 0.74, 0.1);
    body(
      fair,
      black,
      [0.292, 0.483, 0.121, 0.08],
      [0.374, 0.56, 0.231, width * 0.85],
      [0.467, 0.718, 0.226, width],
      [0.582, 0.784, 0.123, width * 0.78],
      [0.64, 0.792, 0.027, 0.09],
    );
    body(
      fair,
      paint,
      [0.316, 0.877, 0.044, 0.083],
      [0.398, 0.859, 0.141, width * 0.96],
      [0.564, 0.812, 0.184, width * 0.98],
      [0.71, 0.795, 0.133, width * 0.82],
      [tip - 0.07, 0.743, 0.069, width * 0.55],
      [tip - 0.028, 0.726, 0.026, 0.048],
    );
    if (compact) {
      body(
        fair,
        paint,
        [0.357, 1.013, 0.052, 0.12],
        [0.461, 1.039, 0.067, 0.229],
        [0.591, 1.029, 0.046, 0.177],
        [0.632, 1, 0.009, 0.064],
      );
      body(
        fair,
        smoke,
        [0.413, 1.092, 0.013, 0.136],
        [0.53, 1.085, 0.035, 0.156],
        [0.652, 1.019, 0.016, 0.07],
      );
    } else {
      const top = touring ? 1.242 : 1.119;
      body(
        fair,
        smoke,
        [0.401, top, 0.009, width * 0.69],
        [0.491, top - 0.043, 0.034, width * 0.91],
        [0.604, 1.027, 0.048, width * 0.9],
        [0.758, 0.89, 0.041, 0.124],
        [tip - 0.017, 0.807, 0.01, 0.036],
      );
      for (const side of [-1, 1])
        for (const k of [0, 1])
          oval(
            fair,
            black,
            0.518 + 0.098 * k,
            top - 0.046 - (touring ? 0.127 : 0.057) * k,
            side * 0.126,
            0.011,
            0.011,
            0.011,
          );
    }
    for (const s of [-1, 1]) {
      const z = width * s;
      tube(
        base,
        cast,
        0.028,
        [-0.826, 0.669, z * 0.65],
        [-0.392, 0.49, z * 0.67],
        [-0.194, 0.278, z * 0.73],
        [0.254, 0.262, z * 0.74],
        [0.445, 0.81, z * 0.48],
      );
      rod(
        base,
        steel,
        [-0.707, 0.303, s * 0.114],
        [-0.565, 0.62, s * 0.137],
        0.023,
      );
      const coil = Array.from({ length: 94 }, (_, i) => [
        -0.682 + i * 0.0012 + 0.033 * Math.sin(i * 0.52),
        0.366 + i * 0.00239 - 0.014 * Math.sin(i * 0.52),
        s * 0.141 + 0.036 * Math.cos(i * 0.52),
      ]);
      tube(base, touring ? gold : steel, 0.006, ...coil);
      const az = width * 0.91;
      tube(
        rear,
        graphite,
        0.018,
        [-0.673, 0.723, z * 0.84],
        [-0.824 * length, 0.813, z * 0.87],
        [-0.952 * length, 0.811, z * 0.53],
        [-0.96 * length, 0.808, 0],
      );
      tube(
        bench,
        cast,
        0.003,
        [-0.807 * length, 0.811, z * 0.93],
        [-0.551, 0.798, z * 0.987],
        [-0.401, 0.724, z * 0.948],
        [-0.216, 0.725, z * 0.844],
      );
      box(
        base,
        black,
        0.082,
        0.277,
        z * 0.839,
        0.586,
        0.04,
        width * 0.64,
        0.018,
      );
      for (let k = 0; k < 6; k++)
        box(
          base,
          cast,
          0.024 + k * 0.041,
          0.3,
          z * 0.826,
          0.015,
          0.004,
          width * 0.52,
        );
      const skirt = part(0, -0.038, s * 0.65, 0.5);
      panel(skirt, paint, s, width, [
        [-0.371, 0.249],
        [0.283, 0.199],
        [0.478, 0.457],
        [0.391, 0.443],
        [0.256, 0.276],
        [-0.219, 0.286],
      ]);
      panel(skirt, black, s, width + 0.018, [
        [-0.358, 0.231],
        [0.254, 0.174],
        [0.338, 0.233],
        [-0.14, 0.245],
      ]);
      panel(
        skirt,
        paint,
        s,
        az,
        compact
          ? [
              [-0.849, 0.683],
              [-0.411, 0.518],
              [-0.236, 0.333],
              [-0.127, 0.318],
              [-0.135, 0.589],
              [-0.381, 0.651],
            ]
          : touring
            ? [
                [-0.902, 0.697],
                [-0.685, 0.571],
                [-0.44, 0.489],
                [-0.156, 0.291],
                [-0.037, 0.299],
                [-0.209, 0.617],
                [-0.488, 0.682],
              ]
            : [
                [-0.916, 0.711],
                [-0.576, 0.542],
                [-0.265, 0.426],
                [-0.029, 0.306],
                [0.201, 0.293],
                [-0.14, 0.486],
                [-0.228, 0.616],
                [-0.51, 0.679],
              ],
      );

      // Folded skins wrap around the nose from the outer shoulder to the centre seam.
      function skin(parent: Obj, material: T.Material, ...rows: number[][]) {
        const geo = new T.BufferGeometry(),
          verts: number[] = [],
          indices: number[] = [];
        rows.forEach(([x, y, a, u, v, b], i) => {
          verts.push(x, y, s * a, u, v, s * b);
          const j = 2 * i;
          if (i) indices.push(j - 2, j - 1, j, j, j - 1, j + 1);
        });
        geo.setAttribute('position', new T.Float32BufferAttribute(verts, 3));
        geo.setIndex(indices);
        geo.computeVertexNormals();
        mesh(parent, material, geo);
      }
      skin(
        rear,
        paint,
        [-0.995 * length, 0.749, 0.064, -0.981 * length, 0.696, 0.082],
        [-0.822 * length, 0.743, width * 0.89, -0.792, 0.614, width * 0.86],
        [-0.566, 0.714, width * 1.04, -0.541, 0.511, width],
        [-0.347, 0.67, width, -0.288, 0.435, width * 0.95],
        [-0.132, 0.649, width * 0.82, -0.106, 0.382, width * 0.81],
      );
      tube(
        rear,
        red,
        0.012,
        [-1.026 * length, 0.719, 0],
        [-1.007 * length, 0.701, z * 0.54],
        [-0.898 * length, 0.701, z * 0.82],
        [-0.811 * length, 0.713, z * 0.91],
      );
      panel(skirt, graphite, s, width + 0.004, [
        [-0.605, 0.55],
        [-0.32, 0.305],
        [-0.159, 0.248],
        [0.238, 0.222],
        [0.369, 0.394],
        [0.119, 0.32],
        [-0.172, 0.376],
      ]);
      if (touring) {
        panel(skirt, steel, s, width + 0.022, [
          [-0.616, 0.547],
          [-0.368, 0.539],
          [-0.106, 0.439],
          [0.133, 0.366],
          [0.279, 0.47],
          [0.311, 0.404],
          [0.164, 0.297],
          [-0.131, 0.351],
          [-0.436, 0.416],
        ]);
        tube(
          skirt,
          cast,
          0.007,
          [-0.547, 0.525, z * 1.2],
          [-0.288, 0.468, z * 1.2],
          [0.106, 0.337, z * 1.2],
          [0.291, 0.437, z * 1.2],
        );
      } else if (!compact) {
        panel(skirt, paint, s, width + 0.023, [
          [-0.766, 0.606],
          [-0.411, 0.55],
          [-0.136, 0.446],
          [0.112, 0.409],
          [0.278, 0.508],
          [0.233, 0.39],
          [0.093, 0.34],
          [-0.198, 0.393],
          [-0.512, 0.498],
        ]);
        tube(
          skirt,
          steel,
          0.005,
          [-0.779, 0.619, z * 1.22],
          [-0.368, 0.521, z * 1.22],
          [0.092, 0.385, z * 1.22],
          [0.255, 0.46, z * 1.22],
        );
      } else {
        panel(skirt, black, s, width + 0.024, [
          [-0.666, 0.552],
          [-0.281, 0.492],
          [-0.125, 0.398],
          [-0.126, 0.295],
          [-0.422, 0.394],
        ]);
        for (let k = 0; k < 3; k++)
          rod(
            skirt,
            cast,
            [-0.352 + 0.04 * k, 0.44, z * 1.3],
            [-0.304 + 0.04 * k, 0.39, z * 1.3],
            0.006,
          );
      }
      panel(skirt, paint, s, width * 1.04, [
        [-0.812, 0.71],
        [-0.59, 0.692],
        [-0.364, 0.652],
        [-0.19, 0.629],
        [-0.187, 0.538],
        [-0.465, 0.56],
        [-0.722, 0.638],
      ]);
      if (!compact)
        panel(skirt, graphite, s, width * 0.79, [
          [-0.316, 0.601],
          [-0.138, 0.633],
          [-0.032, 0.46],
          [0.138, 0.437],
          [0.326, 0.559],
          [0.327, 0.422],
          [0.093, 0.325],
          [-0.315, 0.438],
        ]);
      else
        panel(skirt, black, s, width * 0.84, [
          [-0.28, 0.604],
          [-0.111, 0.63],
          [-0.073, 0.306],
          [-0.262, 0.373],
        ]);
      mark(
        skirt,
        ['', 'NIMAX', 'PICEX', 'VAKRIYO'][id],
        -0.609,
        0.633,
        z * 1.19,
        0.181,
        0.041,
      ).rotation.z = -s * 0.234;
      panel(
        skirt,
        paint,
        s,
        width * 1.015,
        compact
          ? [
              [0.261, 0.24],
              [0.455, 0.361],
              [0.6, 0.606],
              [0.749, 0.663],
              [0.507, 0.847],
              [0.273, 0.888],
              [0.361, 0.636],
              [0.395, 0.48],
            ]
          : touring
            ? [
                [0.187, 0.226],
                [0.441, 0.331],
                [0.587, 0.627],
                [0.732, 0.702],
                [0.593, 0.939],
                [0.346, 0.961],
                [0.316, 0.815],
                [0.392, 0.552],
              ]
            : [
                [0.14, 0.214],
                [0.391, 0.294],
                [0.539, 0.564],
                [0.748, 0.695],
                [0.535, 0.859],
                [0.343, 0.903],
                [0.449, 0.69],
                [0.357, 0.535],
              ],
      );
      panel(
        skirt,
        black,
        s,
        width * 1.115,
        compact
          ? [
              [0.309, 0.334],
              [0.449, 0.4],
              [0.569, 0.592],
              [0.38, 0.642],
            ]
          : [
              [0.203, 0.246],
              [0.387, 0.351],
              [0.488, 0.544],
              [0.346, 0.441],
            ],
      );
      const w = width * 1.18;
      skin(
        fair,
        paint,
        [0.317, compact ? 0.907 : 0.994, w * 0.81, 0.359, 0.714, w * 0.96],
        [0.446, 0.989, w, 0.49, 0.604, w * 0.98],
        [0.584, 0.939, w, 0.64, 0.649, w * 0.87],
        [0.739, 0.841, w * 0.81, tip - 0.122, 0.652, w * 0.57],
        [tip - 0.036, 0.754, 0, tip - 0.031, 0.692, 0],
      );
      if (touring) {
        skin(
          fair,
          black,
          [0.511, 0.934, w + 0.006, 0.598, 0.751, w + 0.007],
          [0.735, 0.856, 0.234, 0.779, 0.684, 0.177],
          [0.857, 0.814, 0, 0.856, 0.675, 0],
        );
        skin(
          fair,
          lens,
          [0.561, 0.885, w + 0.011, 0.624, 0.794, w + 0.012],
          [0.746, 0.809, 0.209, 0.774, 0.745, 0.166],
          [0.861, 0.8, 0.028, 0.86, 0.75, 0.031],
        );
        tube(
          fair,
          light,
          0.009,
          [0.538, 0.916, s * (w + 0.013)],
          [0.719, 0.839, s * 0.227],
          [0.834, 0.802, s * 0.111],
          [0.864, 0.824, 0],
        );
        box(fair, black, 0.836, 0.725, s * 0.038, 0.058, 0.125, 0.079, 0.021);
        for (const y of [0.697, 0.75]) {
          oval(fair, steel, 0.867, y, s * 0.037, 0.008, 0.023, 0.028);
          oval(fair, light, 0.871, y, s * 0.037, 0.006, 0.013, 0.018);
        }
        for (let i = 0; i < 3; i++)
          rod(
            fair,
            graphite,
            [0.834, 0.648 + i * 0.019, 0],
            [0.797, 0.648 + i * 0.019, s * 0.121],
            0.007,
          );
      } else if (compact) {
        skin(
          fair,
          black,
          [0.414, 0.953, 0.207, 0.52, 0.851, 0.213],
          [0.658, 0.89, 0.192, 0.738, 0.792, 0.157],
          [0.87, 0.759, 0.042, 0.84, 0.751, 0.041],
        );
        tube(
          fair,
          light,
          0.009,
          [0.478, 0.92, s * 0.217],
          [0.638, 0.869, s * 0.211],
          [0.809, 0.771, s * 0.121],
        );
        skin(
          fair,
          smoke,
          [0.55, 0.804, 0.213, 0.637, 0.683, 0.198],
          [0.787, 0.746, 0.183, 0.824, 0.63, 0.139],
          [0.926, 0.734, 0, 0.911, 0.642, 0],
        );
        tube(
          fair,
          light,
          0.013,
          [0.638, 0.757, s * 0.216],
          [0.811, 0.707, s * 0.178],
          [0.921, 0.691, s * 0.034],
        );
        tube(
          fair,
          steel,
          0.006,
          [0.703, 0.686, s * 0.205],
          [0.818, 0.651, s * 0.153],
          [0.925, 0.664, 0],
        );
      } else {
        skin(
          fair,
          smoke,
          [0.342, 0.987, 0.207, 0.492, 0.819, 0.244],
          [0.613, 0.916, 0.242, 0.733, 0.725, 0.212],
          [0.871, 0.809, 0.143, 0.921, 0.687, 0.083],
          [0.92, 0.761, 0, 0.932, 0.687, 0],
        );
        skin(
          fair,
          lens,
          [0.478, 0.91, 0.247, 0.515, 0.864, 0.25],
          [0.693, 0.841, 0.247, 0.745, 0.766, 0.224],
          [0.884, 0.756, 0.139, 0.909, 0.704, 0.109],
          [0.935, 0.742, 0, 0.936, 0.697, 0],
        );
        tube(
          fair,
          light,
          0.009,
          [0.401, 0.957, s * 0.235],
          [0.648, 0.875, s * 0.255],
          [0.876, 0.785, s * 0.161],
          [0.945, 0.747, 0],
        );
        tube(
          fair,
          light,
          0.007,
          [0.724, 0.774, s * 0.242],
          [0.892, 0.699, s * 0.144],
          [0.942, 0.698, 0],
        );
      }
      tube(
        fair,
        black,
        0.011,
        [0.386, 0.972, s * 0.284],
        [0.416, 1.14, s * 0.36],
        [0.382, 1.16, s * 0.385],
      );
      oval(fair, lacquer, 0.385, 1.166, s * 0.385, 0.031, 0.047, 0.081);
      oval(fair, steel, 0.365, 1.17, s * 0.385, 0.014, 0.039, 0.067);
    }
    for (const entry of parts.slice(start)) scooterParts.set(entry.o, id);
  }
  for (const id of [1, 2, 3]) scooter(id);

  const ground = group(scene),
    road = group(scene),
    rider = group(bike),
    arms = group(bike);
  const stage = mesh(
    ground,
    graphite,
    new T.CylinderGeometry(1.52, 1.56, 0.075, 96),
    0,
    -0.04,
    0,
  );
  stage.material = mat(0x111216, 0.18, 0.76);
  ring(ground, red, 0, -0.004, 0, 1.513, 0.005).rotation.x = PI / 2;
  const cv = document.createElement('canvas');
  cv.width = cv.height = 128;
  const c = cv.getContext('2d')!,
    gr = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, '#000');
  gr.addColorStop(1, '#0000');
  c.fillStyle = gr;
  c.fillRect(0, 0, 128, 128);
  const sm = new T.MeshBasicMaterial({
    map: new T.CanvasTexture(cv),
    transparent: true,
    depthWrite: false,
  });
  for (const x of [-0.716, 0, 0.716])
    mesh(
      scene,
      sm,
      new T.PlaneGeometry(x ? 0.75 : 2.82, x ? 0.36 : 1.18),
      x,
      0.003,
      0,
    ).rotation.x = -PI / 2;
  const asphalt = mat(0x191a1d, 0, 0.9);
  box(road, asphalt, 0, -0.06, 0, 300, 0.11, 9);
  const grain = new Uint8Array(256 * 256 * 4);
  let seed = 23;
  for (let i = 0; i < grain.length; i += 4) {
    seed = (seed * 16807) % 2147483647;
    grain[i] = grain[i + 1] = grain[i + 2] = 157 + (seed % 99);
    grain[i + 3] = 255;
  }
  const texture = new T.DataTexture(grain, 256, 256);
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  texture.repeat.set(96, 3);
  texture.generateMipmaps = true;
  texture.minFilter = T.LinearMipmapLinearFilter;
  texture.needsUpdate = true;
  asphalt.map = texture;
  const tracks = group(road);
  for (const s of [-1, 1]) {
    box(road, white, 0, 0.001, s * 3.64, 300, 0.004, 0.09);
    box(road, steel, 0, 0.51, s * 4.18, 300, 0.19, 0.055);
    for (let i = -12; i < 24; i++) {
      box(tracks, graphite, i * 5, 0.28, s * 4.18, 0.058, 0.56, 0.071);
      box(tracks, red, i * 5, 0.52, s * 4.14, 0.14, 0.071, 0.028);
      if (s === 1) box(tracks, white, i * 5, 0.001, -1.57, 2.6, 0.005, 0.09);
    }
  }
  for (const s of [-1, 1]) {
    box(road, asphalt, 0, -0.65, 4.5 * s, 300, 1.28, 0.22);
    box(road, graphite, 0, 0.29, s * 4.18, 300, 0.16, 0.048);
    box(road, asphalt, 0, -0.04, 12 * s, 300, 0.06, 15);
  }
  const tunnel = group(road);
  for (const s of [-1, 1]) {
    box(tunnel, graphite, 0, 2.8, s * 4.52, 28, 5.6, 0.18);
    box(tunnel, red, 0, 1, s * 4.4, 28, 0.07, 0.05);
    for (let i = 0; i < 12; i++)
      box(tunnel, light, -13 + i * 2.36, 5.38, s * 2.92, 1.6, 0.07, 0.12);
  }
  box(tunnel, black, 0, 5.55, 0, 28, 0.2, 9);
  const shell = mat(0x252832, 0.5, 0.19),
    visor = mat(0x112135, 0.9, 0.09),
    leather = mat(0x111319, 0.07, 0.63);
  const helmet = group(rider, -0.028, 1.399);
  oval(helmet, lacquer, 0, 0.008, 0, 0.166, 0.171, 0.145);
  oval(helmet, black, -0.018, -0.069, 0, 0.139, 0.109, 0.139);
  oval(helmet, visor, 0.081, 0.012, 0, 0.121, 0.094, 0.146);
  oval(helmet, lacquer, 0.102, -0.087, 0, 0.116, 0.055, 0.123);
  box(helmet, graphite, 0.201, -0.081, 0, 0.03, 0.032, 0.084, 0.011);
  box(helmet, black, -0.143, 0.064, 0, 0.06, 0.021, 0.216, 0.009).rotation.z =
    -0.21;
  for (const s of [-1, 1]) {
    tube(
      helmet,
      paint,
      0.009,
      [-0.147, 0.064, s * 0.04],
      [-0.081, 0.145, s * 0.058],
      [0.018, 0.17, s * 0.045],
      [0.121, 0.116, s * 0.034],
    );
    tube(
      helmet,
      white,
      0.005,
      [-0.142, 0.062, s * 0.067],
      [-0.091, 0.129, s * 0.075],
      [0.018, 0.157, s * 0.075],
      [0.1, 0.119, s * 0.077],
    );
    panel(helmet, paint, s, 0.129, [
      [-0.105, 0.061],
      [-0.039, 0.031],
      [-0.098, -0.047],
      [-0.013, -0.08],
      [-0.125, -0.055],
    ]);
    rod(
      helmet,
      black,
      [0.021, 0.012, s * 0.129],
      [0.021, 0.012, s * 0.15],
      0.028,
    );
    bolt(helmet, 0.021, 0.012, s * 0.152, 0.011);
    tube(
      helmet,
      white,
      0.004,
      [0.032, -0.076, s * 0.126],
      [0.126, -0.085, s * 0.107],
      [0.202, -0.071, s * 0.056],
    );
    box(
      helmet,
      black,
      0.054,
      0.161,
      s * 0.064,
      0.06,
      0.012,
      0.03,
      0.005,
    ).rotation.z = -0.25;
  }
  oval(rider, leather, -0.009, 1.266, 0, 0.116, 0.123, 0.107);
  oval(rider, leather, -0.304, 0.89, 0, 0.151, 0.119, 0.199);
  oval(rider, leather, -0.182, 1.073, 0, 0.17, 0.318, 0.205).rotation.z = -0.67;
  oval(rider, satin, -0.232, 1.191, 0, 0.115, 0.186, 0.136).rotation.z = -0.61;
  rod(rider, leather, [-0.062, 1.209, -0.192], [-0.062, 1.209, 0.192], 0.111);
  for (const s of [-1, 1]) {
    oval(rider, shell, -0.052, 1.227, s * 0.213, 0.104, 0.089, 0.083);
    rod(
      rider,
      leather,
      [-0.052, 1.206, s * 0.205],
      [0.057, 1.032, s * 0.338],
      0.091,
      0.07,
    );
    oval(rider, graphite, 0.056, 1.037, s * 0.336, 0.077, 0.069, 0.074);
    tube(
      rider,
      paint,
      0.018,
      [-0.128, 1.262, s * 0.221],
      [-0.041, 1.291, s * 0.254],
      [0.021, 1.141, s * 0.341],
      [0.064, 1.049, s * 0.402],
    );
    tube(
      rider,
      white,
      0.008,
      [-0.126, 1.24, s * 0.264],
      [-0.044, 1.24, s * 0.296],
      [0.003, 1.144, s * 0.329],
    );
    tube(
      rider,
      paint,
      0.018,
      [-0.295, 0.93, s * 0.134],
      [-0.228, 1.013, s * 0.199],
      [-0.163, 1.15, s * 0.185],
      [-0.139, 1.217, s * 0.15],
    );
    for (let i = 0; i < 4; i++)
      tube(
        rider,
        graphite,
        0.008,
        [-0.345 + i * 0.01, 1 + i * 0.016, s * 0.059],
        [-0.283 + i * 0.01, 0.963 + i * 0.016, s * 0.158],
        [-0.213 + i * 0.01, 0.954 + i * 0.016, s * 0.166],
      );
    rod(
      rider,
      leather,
      [-0.296, 0.869, s * 0.121],
      [-0.002, 0.662, s * 0.235],
      0.119,
      0.093,
    );
    oval(rider, satin, -0.152, 0.769, s * 0.19, 0.22, 0.101, 0.098).rotation.z =
      -0.53;
    tube(
      rider,
      paint,
      0.014,
      [-0.294, 0.855, s * 0.227],
      [-0.164, 0.78, s * 0.291],
      [-0.035, 0.69, s * 0.326],
    );
    oval(rider, shell, 0, 0.655, s * 0.244, 0.1, 0.1, 0.099);
    oval(rider, graphite, 0.009, 0.652, s * 0.327, 0.064, 0.071, 0.023);
    rod(
      rider,
      leather,
      [0, 0.657, s * 0.24],
      [-0.268, 0.433, s * 0.254],
      0.084,
      0.061,
    );
    rod(
      rider,
      graphite,
      [-0.114, 0.56, s * 0.253],
      [-0.268, 0.43, s * 0.253],
      0.083,
      0.064,
    );
    rod(
      rider,
      paint,
      [-0.133, 0.547, s * 0.255],
      [-0.148, 0.534, s * 0.255],
      0.083,
    );
    oval(rider, black, -0.22, 0.433, s * 0.255, 0.124, 0.055, 0.068);
    box(rider, graphite, -0.223, 0.401, s * 0.255, 0.214, 0.024, 0.12, 0.011);
    rod(
      arms,
      leather,
      [0.064, 1.037, s * 0.336],
      [0.362, 0.928, s * 0.313],
      0.073,
      0.044,
    );
    tube(
      arms,
      white,
      0.009,
      [0.087, 1.1, s * 0.344],
      [0.197, 1.052, s * 0.339],
      [0.269, 1.004, s * 0.341],
    );
    rod(
      arms,
      paint,
      [0.249, 0.971, s * 0.32],
      [0.28, 0.96, s * 0.317],
      0.063,
      0.061,
    );
    rod(
      arms,
      satin,
      [0.28, 0.96, s * 0.317],
      [0.336, 0.94, s * 0.313],
      0.063,
      0.05,
    );
    oval(arms, leather, 0.374, 0.938, s * 0.309, 0.064, 0.052, 0.061);
    oval(arms, shell, 0.364, 0.981, s * 0.308, 0.047, 0.021, 0.052);
    for (let n = 0; n < 4; n++) {
      const z = s * (0.273 + n * 0.024);
      oval(arms, graphite, 0.394, 0.975, z, 0.021, 0.018, 0.012);
      tube(
        arms,
        leather,
        0.011,
        [0.388, 0.959, z],
        [0.424, 0.935, z],
        [0.414, 0.891, z],
        [0.38, 0.883, z],
      );
    }
    oval(arms, leather, 0.347, 0.907, s * 0.267, 0.048, 0.026, 0.022);
  }
  // Instance matching rigid parts within each independently moving group.
  const batches = new Map<Obj, Map<string, T.Mesh[]>>();
  bike.traverse((o) => {
    if (
      !(o instanceof T.Mesh) ||
      o instanceof T.InstancedMesh ||
      o.material.map ||
      o.material.transparent ||
      !o.parent
    )
      return;
    const geo = o.geometry;
    if (
      ![
        'BoxGeometry',
        'SphereGeometry',
        'CylinderGeometry',
        'TorusGeometry',
      ].includes(geo.type)
    )
      return;
    const key = o.material.uuid + geo.type + JSON.stringify(geo.parameters);
    const set = batches.get(o.parent) || new Map<string, T.Mesh[]>();
    const list = set.get(key) || [];
    list.push(o);
    set.set(key, list);
    batches.set(o.parent, set);
  });
  batches.forEach((set, p) =>
    set.forEach((list) => {
      if (list.length < 3) return;
      const first = list[0],
        inst = new T.InstancedMesh(first.geometry, first.material, list.length);
      list.forEach((m, i) => {
        m.updateMatrix();
        inst.setMatrixAt(i, m.matrix);
        p.remove(m);
        if (
          m.geometry !== first.geometry &&
          m.geometry !== cube &&
          m.geometry !== ball
        )
          m.geometry.dispose();
      });
      p.add(inst);
    }),
  );

  const lamp = new T.PointLight(0xcceaff, 0, 3);
  lamp.position.set(0.99, 0.77, 0);
  bike.add(lamp);
  let w = 0,
    h = 0,
    lastModel = -1,
    lastSpeed = -1;
  return {
    draw(
      t: number,
      angle: number,
      color: string,
      style: number,
      exhaust: number,
      model: number,
    ) {
      if (canvas.clientWidth !== w || h !== canvas.clientHeight) {
        w = canvas.clientWidth;
        h = canvas.clientHeight;
        renderer.setSize(w, h, false);
        cam.aspect = w / h;
      }
      const narrow = cam.aspect < 0.94,
        configure = t >= 1;
      paint.color.set(color);
      silencer.color.set(exhaust ? 0x272933 : 0x949ba2);
      pipe.scale.x = exhaust ? 0.85 : 1;
      for (const o of spokes) o.visible = !style;
      for (const o of split) o.visible = !!style;
      const explode = ease(0.185, 0.29, t);
      let gap = 0;
      const wheelScale = model === 0 ? 1 : model === 3 ? 0.88 : 0.834;
      mufflers.forEach((o) => (o.scale.x = exhaust ? 0.85 : 1));
      for (const { o, start, offset } of parts) {
        const rolls = rolling.has(o);
        o.visible =
          rolls ||
          o === fork ||
          (sportParts.has(o) ? model === 0 : scooterParts.get(o) === model);
        if (!o.visible) continue;
        const f = explode * (1 - ease(start, start + 0.079, t));
        gap = Math.max(gap, f);
        o.position.copy(offset).multiplyScalar(f);
        if (rolls) {
          o.scale.setScalar(wheelScale);
          const x = o.children[0].position.x;
          o.position.x += x * (1 - wheelScale);
        }
        if (o === fork) {
          const stretch = (0.315 * (1 - wheelScale)) / 0.685;
          o.scale.y = 1 + stretch;
          fender.scale.set(wheelScale, wheelScale, wheelScale / o.scale.y);
          o.position.y -= stretch;
        }
      }
      const ride = t >= 0.68 && t < 0.953,
        pov = ease(0.76, 0.904, t),
        dist = 96 * ease(0.68, 0.963, t);
      ground.visible = !ride;
      ground.position.y = -0.72 * gap;
      sm.opacity = 1 - gap;
      bike.position.y = ride ? 0 : 0.18 * gap;
      scene.environmentIntensity = ride ? 0.4 : 0.52;
      road.visible = ride;
      texture.offset.x = dist * 0.32;
      tracks.position.x = -(dist % 5);
      tunnel.position.x = 66 - dist;
      rider.visible = ride;
      turn(ride ? dist : 0);
      helmet.rotation.z = 0.046 * Math.sin(dist * 0.32);
      helmet.rotation.y = 0.065 * Math.sin(dist * 0.12);

      arms.visible = ride;
      wheels.forEach(
        (o) => (o.rotation.z = ride ? -dist / (0.315 * wheelScale) : 0),
      );
      const ignition = t > 0.597;
      light.emissive.set(ignition ? 0xb4dbff : 0x141821);
      light.emissiveIntensity = ignition ? 2 : 0;
      lamp.intensity = ignition ? 0.48 : 0;
      const speed = ride ? Math.round(96 * ease(0.68, 0.914, t)) : 0;
      if (lastModel !== model || lastSpeed !== speed || !ignition) {
        ctx.fillStyle = '#050a10';
        ctx.fillRect(0, 0, 512, 260);
        if (ignition) {
          ctx.fillStyle = '#fff';
          ctx.font = 'italic bold 153px Arial';
          ctx.fillText(String(speed), 46, 202);
          ctx.font = 'bold 30px Arial';
          ctx.fillText('km/h', 280, 200);
          ctx.fillText(
            ['R07', 'NIMAX', 'PICEX', 'VAKRIYO'][model],
            337,
            92,
            156,
          );
          for (let i = 0; i < 29; i++) {
            ctx.fillStyle = i < speed / 4 + 3 ? '#fc3421' : '#344255';
            ctx.fillRect(25 + i * 16, 25, 12, 26);
          }
        }
        map.needsUpdate = true;
        lastModel = model;
        lastSpeed = ignition ? speed : -1;
      }
      const spin = 2 * PI * ease(0.026, 0.185, t),
        az = configure
          ? angle
          : (model ? 0.72 : 0.46) +
            spin -
            0.19 * explode +
            0.58 * ease(0.535, 0.648, t);
      const scale = Math.max(1, (narrow ? 1.18 : 1.31) / cam.aspect);
      const radius = (configure ? 3.48 : 4.06 + gap * 2.32) * scale;
      cam.fov = 34;
      cam.near = 0.012;
      const aim = new V(0, (configure ? 0.58 : 0.765) + 0.43 * gap, 0);
      cam.position.set(
        Math.sin(az) * radius,
        aim.y + radius * (0.175 + 0.118 * Math.sin(spin / 2)),
        Math.cos(az) * radius,
      );
      if (ride) {
        // Move outside the right shoulder, then align just forward of the visor.
        const side = ease(0.68, 0.814, t);
        const a = 0.73 - 1.79 * side;
        const d = 4.2 * scale;
        const near = ease(0.761, 0.864, t);
        const align = ease(0.823, 0.905, t);
        cam.position
          .set(Math.sin(a) * d, 1.12 + 0.142 * d, Math.cos(a) * d)
          .lerp(new V(-0.19, 1.61, 0.49), near)
          .lerp(new V(0.18, 1.394, 0), align);
        aim
          .set(0, 1.008, 0)
          .lerp(new V(0.65, 1.105, 0.055), near)
          .lerp(new V(1.28, 0.84, 0), align);
        cam.near = 0.012 + 0.122 * ease(0.858, 0.888, t);
        cam.fov += pov * (narrow ? 82 : 59);
        cam.position.x += 0.164 * Math.sin(align * PI);
        cam.position.z += 0.164 * Math.sin(align * PI);
        cam.position.y += 0.003 * Math.sin(dist * 0.87) * pov;
      }
      cam.updateProjectionMatrix();
      cam.lookAt(aim);
      renderer.render(scene, cam);
    },
    dispose() {
      scene.traverse((o) => {
        if (o instanceof T.Mesh) {
          if (o instanceof T.InstancedMesh) o.dispose();
          o.material.map?.dispose();
          o.geometry.dispose();
          o.material.dispose();
        }
      });
      grooves.dispose();
      texture.dispose();
      badge.dispose();
      sm.map?.dispose();
      map.dispose();
      env.dispose();
      renderer.dispose();
    },
  };
}
