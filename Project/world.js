const THREE = window.Atlas3D;

let seed = 17623;
const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
const between = (min, max) => min + random() * (max - min);
const pick = (items) => items[Math.floor(random() * items.length)];
const matte = (color, options = {}) => new THREE.MeshStandardMaterial({ color, roughness: .91, flatShading: true, ...options });

function speckledStone() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const context = canvas.getContext('2d');
  context.fillStyle = '#c7c4ad';
  context.fillRect(0, 0, 128, 128);
  for (let index = 0; index < 680; index++) {
    context.fillStyle = pick(['#878d70', '#aaa393', '#e0d9bc', '#b3ae93', '#c9c3a8']);
    context.fillRect(random() * 128, random() * 128, between(1, 7), between(1, 3));
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function put(parent, geometry, material, x = 0, y = 0, z = 0, castShadow = true) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

const box = (parent, material, width, height, depth, x, y, z, shadow) =>
  put(parent, new THREE.BoxGeometry(width, height, depth), material, x, y, z, shadow);
const drum = (parent, material, top, base, height, sides, x, y, z, shadow) =>
  put(parent, new THREE.CylinderGeometry(top, base, height, sides), material, x, y, z, shadow);

function addFloor(scene, stones, soil, turf) {
  const ground = new THREE.PlaneGeometry(100, 100, 68, 68);
  ground.rotateX(-Math.PI / 2);
  const positions = ground.attributes.position;
  const colors = [];
  const base = new THREE.Color(0xffffff);
  for (let index = 0; index < positions.count; index++) {
    const distance = Math.hypot(positions.getX(index), positions.getZ(index));
    const edge = THREE.MathUtils.smoothstep(distance, 7, 16);
    positions.setY(index, -.2 + edge * between(-.5, .36));
    base.set(pick([0x798658, 0x6c7a50, 0x64744c, 0x818b59])).multiplyScalar(between(.87, 1.09));
    colors.push(base.r, base.g, base.b);
  }
  ground.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  ground.computeVertexNormals();
  put(scene, ground, matte(0xffffff, { vertexColors: true }), 0, 0, 0, false);

  drum(scene, soil, 6.36, 6.58, .3, 20, 0, -.13, -.7, false);
  drum(scene, turf, 6.24, 6.34, .12, 20, 0, .025, -.7, false);
  for (let index = 0; index < 38; index++) {
    const angle = index / 38 * Math.PI * 2;
    const rim = box(scene, pick(stones), .92, between(.2, .32), .58, Math.cos(angle) * 6.27, .05, -.7 + Math.sin(angle) * 6.27, false);
    rim.rotation.y = -angle + Math.PI / 2;
    rim.rotation.z = between(-.12, .12);
    rim.scale.set(between(.82, 1.02), 1, between(.8, 1.12));
  }

  const tileGeometry = new THREE.CircleGeometry(.68, 6, Math.PI / 6);
  tileGeometry.rotateX(-Math.PI / 2);
  for (let row = -5; row <= 5; row++) {
    for (let column = -5; column <= 5; column++) {
      const x = column * 1.05 + (row % 2) * .52;
      const z = row * .96;
      if (Math.hypot(x, z) > 5.85 || random() < .13) continue;
      const tile = put(scene, tileGeometry, pick(stones), x + between(-.06, .06), .089, z - .7, false);
      tile.scale.set(between(.80, .96), 1, between(.78, .97));
      tile.rotation.y = between(-.13, .13);
    }
  }

  for (let index = 0; index < 3; index++) {
    box(scene, stones[1], 2.5 + index * .23, .18, .58, 0, -.015 - index * .05, 5.58 + index * .46, false);
  }
}

function addWoods(scene, stones) {
  const bark = matte(0x514537);
  const needles = [0x344d3c, 0x42583c, 0x536745, 0x2d4a40, 0x627346].map((color) => matte(color));
  const trunkGeometry = new THREE.CylinderGeometry(.19, .47, 6, 6);
  const crownGeometry = new THREE.ConeGeometry(2.2, 3.4, 7);
  for (let index = 0; index < 63; index++) {
    const angle = between(0, Math.PI * 2);
    const radius = between(9, 39);
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius - 4;
    if (z > 4 && Math.abs(x) < 9.5) continue;
    const height = between(.78, 1.65);
    const width = between(.65, 1.21) * (x > 5 && z > 2 && radius < 20 ? .59 : 1);
    const trunk = put(scene, trunkGeometry, bark, x, 2.8 * height, z, radius < 18);
    trunk.scale.set(width, height, width);
    trunk.rotation.z = between(-.1, .1);
    for (let layer = 0; layer < 4; layer++) {
      const crown = put(scene, crownGeometry, pick(needles), x + between(-.34, .34), (3.62 + layer * 1.22) * height, z, radius < 17);
      const spread = width * (1 - layer * .17);
      crown.scale.set(spread, height, spread);
      crown.rotation.y = between(0, Math.PI);
    }
  }

  const rockGeometry = new THREE.DodecahedronGeometry(1);
  for (let index = 0; index < 64; index++) {
    const angle = between(0, Math.PI * 2);
    const radius = between(6.8, 17);
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    if (Math.abs(x) < 2 && z > 5) continue;
    const scale = between(.2, .96);
    const rock = put(scene, rockGeometry, pick(stones), x, -.09 + scale * .2, z);
    rock.scale.set(scale, scale * between(.55, .89), scale * between(.65, 1.25));
    rock.rotation.set(between(0, .5), between(0, 6), between(0, .5));
  }

  const grassGeometry = new THREE.BufferGeometry();
  grassGeometry.setAttribute('position', new THREE.Float32BufferAttribute([
    -.10, 0, 0, -.01, 0, 0, -.22, .48, .02,
    -.06, 0, .02, .07, 0, .03, .03, .64, -.06,
    .01, 0, -.01, .12, 0, 0, .25, .40, .04,
    0, 0, -.09, .01, 0, .12, -.04, .48, .19,
  ], 3));
  grassGeometry.computeVertexNormals();
  const grass = new THREE.InstancedMesh(grassGeometry, matte(0xffffff, { side: THREE.DoubleSide }), 830);
  const blade = new THREE.Object3D();
  const grassColors = [0x6b884b, 0x87934d, 0x56734a, 0x9b9b56, 0x446947].map((color) => new THREE.Color(color));
  for (let index = 0; index < grass.count; index++) {
    const angle = between(0, Math.PI * 2);
    const onRim = index < 260;
    const radius = onRim ? between(5.6, 6.53) : between(6.8, 23);
    blade.position.set(Math.cos(angle) * radius, onRim ? .09 : -.12, Math.sin(angle) * radius - .7);
    if (Math.abs(blade.position.x) < 1.65 && blade.position.z > 4.6) blade.position.y = -3;
    blade.rotation.y = between(0, 6.28);
    blade.scale.setScalar(onRim ? between(.28, .76) : between(.35, 1.42));
    blade.updateMatrix();
    grass.setMatrixAt(index, blade.matrix);
    grass.setColorAt(index, pick(grassColors));
  }
  scene.add(grass);

  const cap = new THREE.ConeGeometry(.19, .15, 7);
  const stem = new THREE.CylinderGeometry(.03, .04, .22, 5);
  const apricot = matte(0xb88a50);
  const cream = matte(0xc7b58a);
  for (const [x, z] of [[-5.1, 2.8], [4.6, 3.5], [-3.9, -4.1], [5.2, -.8], [-1.8, 5]]) {
    for (let index = 0; index < 4; index++) {
      const dx = x + between(-.5, .5);
      const dz = z + between(-.32, .32);
      const scale = between(.61, 1.05);
      put(scene, stem, cream, dx, .12 + .1 * scale, dz, false).scale.setScalar(scale);
      put(scene, cap, apricot, dx, .12 + .23 * scale, dz, false).scale.setScalar(scale);
    }
  }
}

function gate(group, stone, stones, gold, turf) {
  for (const side of [-1, 1]) {
    box(group, stones[1], 1.36, .28, 1.55, 1.55 * side, .17, 0);
    box(group, stone, 1.13, .23, 1.28, 1.55 * side, .42, 0);
    for (let level = 0; level < 5; level++) {
      const block = box(group, pick(stones), .87 + (level % 2) * .11, .43, 1.02, 1.55 * side, .73 + level * .45, 0);
      block.rotation.y = between(-.11, .11);
    }
    box(group, stones[1], 1.05, .23, 1.2, 1.55 * side, 2.81, 0);
    for (let index = 0; index < 5; index++) {
      const ruin = box(group, pick(stones), between(.7, 1.0), .4, .89, (2.53 + (index % 2) * .92) * side, .24 + Math.floor(index / 2) * .42, between(-.24, .17));
      ruin.rotation.y = between(-.2, .18);
    }
    const growth = put(group, new THREE.DodecahedronGeometry(.42), turf, 2.45 * side, 1.21, .11);
    growth.scale.set(1.25, .33, 1.07);
  }

  for (let index = 0; index < 13; index++) {
    const arc = new THREE.Shape();
    const start = index * Math.PI / 13 + .013;
    const end = (index + 1) * Math.PI / 13 - .013;
    arc.absarc(0, 2.89, 2.03, start, end);
    arc.lineTo(Math.cos(end) * 1.13, 2.89 + Math.sin(end) * 1.13);
    arc.absarc(0, 2.89, 1.13, end, start, true);
    arc.closePath();
    const archStone = new THREE.ExtrudeGeometry(arc, { depth: 1, bevelEnabled: false, curveSegments: 5 });
    archStone.translate(0, 0, -.5);
    put(group, archStone, index === 6 ? stone : pick(stones));
  }
  const sigil = box(group, gold, .43, .43, .12, 0, 4.48, .54);
  sigil.rotation.z = Math.PI / 4;
  const inset = box(group, stone, .27, .27, .12, 0, 4.48, .62);
  inset.rotation.z = Math.PI / 4;
  for (let index = 0; index < 9; index++) {
    const angle = .26 + index * .32;
    const moss = put(group, new THREE.IcosahedronGeometry(between(.19, .36)), turf, Math.cos(angle) * 2.03, 2.9 + Math.sin(angle) * 2.01, between(-.25, .3));
    moss.scale.set(1.6, .53, 1.3);
  }
}

function shrine(group, stone, stones, gold) {
  drum(group, stones[1], 1.33, 1.46, .16, 10, 0, .12, 0);
  drum(group, stone, 1.12, 1.24, .24, 10, 0, .31, 0);
  drum(group, stones[0], .66, .78, .65, 8, 0, .73, 0);
  drum(group, gold, .91, .87, .088, 8, 0, 1.08, 0);
  drum(group, stone, .93, .94, .17, 8, 0, 1.20, 0);
  const glaze = matte(0x2364c4, { roughness: .29, metalness: .1, flatShading: false, emissive: 0x1e4c88, emissiveIntensity: .35 });
<<<<<<< HEAD
  const instrument = put(group, createOcarinaGeometry(THREE), glaze, 0, 2.02, 0);
  instrument.name = 'Ocarina Biru';
  instrument.scale.setScalar(1.12);
  instrument.rotation.set(-1.9, -.44, .13);
=======
  const instrument = put(group, new THREE.OctahedronGeometry(.58), glaze, 0, 2.02, 0);
  instrument.scale.setScalar(1.12);
  instrument.rotation.set(.18, -.44, .13);
>>>>>>> e28babaa1f741880d848a0137794009ad44486e1
  const ring = put(group, new THREE.TorusGeometry(.87, .025, 6, 20), gold, 0, 1.47, 0);
  ring.rotation.x = Math.PI / 2;
  const light = new THREE.PointLight(0x70abff, 2.9, 4.1);
  light.position.y = 1.82;
  group.add(light);
  return light;
}

function chest(group, wood, darkWood, gold) {
  box(group, darkWood, 1.72, .71, 1.05, 0, .42, 0);
  const lid = new THREE.Shape();
  lid.moveTo(-.53, .7);
  lid.lineTo(.53, .7);
  lid.lineTo(.53, .82);
  lid.quadraticCurveTo(0, 1.45, -.53, .82);
  lid.closePath();
  const shell = new THREE.ExtrudeGeometry(lid, { depth: 1.75, bevelEnabled: false, curveSegments: 5 });
  shell.rotateY(Math.PI / 2);
  shell.translate(-.875, 0, 0);
  put(group, shell, wood);
  for (const x of [-.64, .64]) {
    box(group, gold, .12, .72, 1.12, x, .43, 0);
    const strap = shell.clone();
    strap.scale(.068, 1.022, 1.025);
    strap.translate(x, .006, 0);
    put(group, strap, gold);
  }
  for (const y of [.2, .43, .65]) box(group, wood, 1.45, .13, .035, 0, y, .546);
  box(group, gold, .31, .32, .11, 0, .69, .57);
  box(group, darkWood, .075, .12, .022, 0, .68, .633);
}

function lantern(group, darkWood, gold, stone) {
  drum(group, stone, .49, .63, .22, 6, 0, .13, 0);
  drum(group, darkWood, .105, .18, 2.55, 7, 0, 1.45, 0);
  drum(group, gold, .37, .29, .15, 6, 0, 2.22, 0);
  const flame = matte(0xffcd85, { emissive: 0xffa53d, emissiveIntensity: 1.65 });
  drum(group, flame, .26, .24, .65, 6, 0, 2.61, 0);
  for (let index = 0; index < 6; index++) {
    const angle = index * Math.PI / 3;
    box(group, darkWood, .052, .74, .052, Math.cos(angle) * .285, 2.63, Math.sin(angle) * .285);
  }
  drum(group, gold, .16, .43, .32, 6, 0, 3.08, 0);
  put(group, new THREE.OctahedronGeometry(.15), gold, 0, 3.34, 0);
  const light = new THREE.PointLight(0xffaa52, 9, 7, 1.9);
  light.position.set(0, 2.64, .32);
  group.add(light);
  return light;
}

function frame(group, wood, darkWood, gold, stone) {
  box(group, stone, 1.82, .18, .86, 0, .12, 0);
  for (const side of [-1, 1]) box(group, darkWood, .17, 1.4, .21, side * .55, .74, -.08);
  box(group, darkWood, 1.7, 1.25, .21, 0, 1.32, 0);
  box(group, gold, 1.57, 1.12, .13, 0, 1.32, .10);
  box(group, wood, 1.39, .99, .105, 0, 1.32, .14);
  const material = new THREE.MeshBasicMaterial({ color: 0xb3ab90 });
  put(group, new THREE.PlaneGeometry(1.28, .8), material, 0, 1.32, .197, false);
  for (const x of [-.73, .73]) {
    for (const y of [.83, 1.81]) {
      const rivet = box(group, gold, .12, .12, .065, x, y, .194);
      rivet.rotation.z = Math.PI / 4;
    }
  }
  return material;
}

function createWorld(scene) {
  const stoneTexture = speckledStone();
  const stones = [0x889183, 0x717e75, 0xa8a891, 0x929486, 0x7c876b].map((color) => matte(color, { map: stoneTexture }));
  const stone = matte(0xb1ae94, { map: stoneTexture });
  const soil = matte(0x655a42);
  const turf = matte(0x697b47);
  const gold = matte(0xbc884c, { metalness: .3, roughness: .52 });
  const wood = matte(0x96613b);
  const darkWood = matte(0x5a3d2c);
  const objects = new Map();

  function artifact(id, name, position, yaw, markerHeight) {
    const group = new THREE.Group();
    group.position.set(...position);
    group.rotation.y = THREE.MathUtils.degToRad(yaw);
    group.userData.artifactId = id;
    scene.add(group);
    objects.set(id, {
      name, group, markerHeight, position: group.position.clone(), rotation: group.rotation.clone(),
    });
    return group;
  }

  addFloor(scene, stones, soil, turf);
  addWoods(scene, stones);
  gate(artifact('gate', 'Gerbang Batu', [-.55, .09, -3.55], 2, 5.03), stone, stones, gold, turf);
  const ocarinaLight = shrine(artifact('ocarina', 'Ocarina Biru', [-.2, .09, .25], 0, 2.69), stone, stones, gold);
  chest(artifact('chest', 'Peti Kayu', [-3.45, .09, 2.1], 15, 1.2), wood, darkWood, gold);
  const lanternLight = lantern(artifact('lantern', 'Lentera Hutan', [3.62, .09, -1.44], -10, 3.55), darkWood, gold, stone);
  const photoMaterial = frame(artifact('photo', 'Bingkai Foto', [2.64, .09, 2.54], 15, 2), wood, darkWood, gold, stone);
  return { objects, photoMaterial, ocarinaLight, lanternLight };
}
