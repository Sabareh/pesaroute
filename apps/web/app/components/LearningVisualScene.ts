import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import type { VisualKind } from "../lib/learningVisuals";

const palette = { teal: 0x10aba7, purple: 0x7560df, coral: 0xe98771, ink: 0x24475d, gold: 0xe8b746, paper: 0xfffefd };

// The same geometry produces the lightweight editorial covers and the live lesson scene.
export function createLearningWorld(kind: VisualKind) {
  const root = new THREE.Group();
  const animated: { mesh: THREE.Object3D; positions: THREE.Vector3[] }[] = [];
  const materials = new Map<number, THREE.MeshStandardMaterial>();
  function material(color: number) {
    if (!materials.has(color)) materials.set(color, new THREE.MeshStandardMaterial({ color, roughness: .3, metalness: .16 }));
    return materials.get(color)!;
  }
  function box(w: number, h: number, d: number, color: number, x: number, y: number, z: number, parent: THREE.Object3D = root) {
    const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(.085, h / 3)), material(color));
    mesh.position.set(x, y, z); mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh);
    return mesh;
  }
  function move(mesh: THREE.Object3D, points: number[][]) {
    animated.push({ mesh, positions: points.map(p => new THREE.Vector3(...p as [number, number, number])) });
  }
  function tile(x: number, y: number, z: number, color: number, width = .72) {
    const group = new THREE.Group(); group.position.set(x, y, z); root.add(group);
    box(width, .17, .65, color, 0, 0, 0, group);
    box(width * .35, .009, .025, 0xffffff, -.07, .088, -.13, group);
    box(width * .5, .009, .025, 0xffffff, 0, .088, 0, group);
    return group;
  }
  function document(x: number, z: number, color: number, rotation = 0) {
    const group = new THREE.Group(); group.position.set(x, .17, z); group.rotation.y = rotation; root.add(group);
    box(2.25, .14, 3.1, palette.paper, 0, 0, 0, group);
    box(.65, .025, .13, color, -.55, .09, -1.02, group);
    for (let i = 0; i < 6; i++) box(i % 2 ? 1.6 : 1.3, .013, .045, 0xc0cdd7, -.06, .084, -.61 + i * .3, group);
    const highlight = box(1.72, .055, .22, color, 0, .11, -.32, group);
    return { group, highlight };
  }
  if (kind === "pool") {
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.42, .14, 64), material(0xb4dcd6));
    rim.position.set(.4, .03, .1); rim.receiveShadow = true; root.add(rim);
    for (let contributor = 0; contributor < 3; contributor++) {
      const x = [-2.55, -.2, 2.45][contributor];
      const z = [-1.2, -2.25, -1.35][contributor];
      box(1.1, .1, 1.05, 0xfffefd, x, .04, z);
      for (let i = 0; i < 3; i++) {
        const color = [palette.teal, palette.purple, palette.coral][contributor];
        const item = tile(x, .24 + i * .2, z, color);
        move(item, [[x, .24 + i * .2, z], [.4 + (contributor - 1) * .77, .25 + i * .2, .1], [(contributor - 1) * 1.8, .25 + i * .2, 1.8]]);
      }
    }
    for (let i = 0; i < 3; i++) box(1.05, .08, 1.1, 0xd2e5e7, (i - 1) * 1.8, 0, 1.8);
  } else if (kind === "access") {
    box(4.9, .22, 4.2, palette.paper, 0, 0, 0);
    box(4.9, .08, .7, palette.coral, 0, .15, -1.77);
    for (let i = 0; i < 7; i++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(.17, .045, 10, 28), material(palette.ink));
      ring.position.set(-1.98 + i * .66, .19, -1.85); root.add(ring);
    }
    for (let row = 0; row < 4; row++) for (let col = 0; col < 7; col++) box(.51, .04, .51, 0xe7ecf1, -1.98 + col * .66, .145, -1.02 + row * .73);
    const need = box(.52, .14, .52, palette.coral, -.66, .24, -.29);
    const access = box(.52, .15, .52, palette.purple, 1.98, .25, 1.17);
    move(need, [[-.66, .24, -.29], [-.66, .24, -.29], [-.66, .6, -.29]]);
    move(access, [[1.98, .25, 1.17], [1.98, .65, 1.17], [1.98, .25, 1.17]]);
  } else if (kind === "evidence" || kind === "agreement") {
    const colors = kind === "agreement" ? [palette.teal, palette.gold, palette.purple] : [palette.coral, palette.teal, palette.purple];
    for (let i = 0; i < 3; i++) {
      const doc = document((i - 1) * 1.9, (i === 1 ? -.6 : .5), colors[i], (i - 1) * -.16);
      move(doc.group, [[(i - 1) * 1.9, i === 0 ? .5 : .14, i === 1 ? -.6 : .5], [(i - 1) * 1.9, i === 1 ? .6 : .14, i === 1 ? -.6 : .5], [(i - 1) * 1.9, i === 2 ? .6 : .14, i === 1 ? -.6 : .5]]);
      move(doc.highlight, [[0, .11, -.32], [0, .11, .28], [0, .11, .88]]);
    }
  } else if (kind === "credit") {
    for (let i = 0; i < 5; i++) {
      const x = -2.4 + i * 1.2;
      const height = 2.7 - i * .48;
      box(.88, height, .95, i % 2 ? palette.gold : palette.coral, x, height / 2, .15);
      const payment = tile(x, height + .2, .15, palette.purple);
      move(payment, [[x, height + .2, .15], [x, .2, 1.7], [x, .2, 1.7]]);
    }
  } else {
    const count = kind === "costs" ? 12 : 15;
    for (let i = 0; i < count; i++) {
      let dest: number;
      if (kind === "costs") dest = i < 3 ? 1 : 0;
      else if (kind === "buffer") dest = i < 6 ? 0 : 1;
      else dest = Math.floor(i / 5);
      const x = kind === "allocation" ? (dest - 1) * 2 : dest ? 1.6 : -1.6;
      const layer = kind === "costs" ? (i < 3 ? i : i - 3) : kind === "buffer" ? (i < 6 ? i : i - 6) : i % 5;
      const color = kind === "costs" ? (dest ? palette.coral : palette.teal) : [palette.teal, palette.purple, palette.coral][dest];
      const item = tile(x, .23 + layer * .2, 0, color, 1.42);
      const initial = kind === "buffer" ? [x, .23 + layer * .2, 0] : [0, .23 + i * .2, 0];
      const second = kind === "buffer" && i < 3 ? [-1.6, .23 + i * .2, 1.7] : [x, .23 + layer * .2, 0];
      move(item, [initial, second, second]);
    }
    [-1.6, 1.6].forEach(x => box(2.04, .12, 1.35, 0xd5e1e9, x, .015, 0));
  }
  function setProgress(progress: number) {
    const bounded = Math.max(0, Math.min(2, progress));
    const from = Math.min(1, Math.floor(bounded));
    const t = bounded - from;
    const ease = t * t * (3 - 2 * t);
    animated.forEach(({ mesh, positions }) => {
      mesh.position.lerpVectors(positions[from], positions[from + 1], ease);
      if (kind !== "evidence" && kind !== "agreement" && positions[from].distanceToSquared(positions[from + 1]) > .5) mesh.position.y += Math.sin(t * Math.PI) * .65;
    });
  }
  function dispose() {
    root.traverse(object => { if (object instanceof THREE.Mesh) object.geometry.dispose(); });
    materials.forEach(item => item.dispose());
  }
  setProgress(0);
  return { root, setProgress, dispose };
}

export function createLearningRenderer(host: HTMLElement, kind: VisualKind, background: string) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "low-power", preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.setClearColor(background);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;
  renderer.domElement.setAttribute("aria-hidden", "true");
  renderer.domElement.dataset.learningCanvas = kind;
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const world = createLearningWorld(kind);
  scene.add(world.root);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x577287, 3));
  const light = new THREE.DirectionalLight(0xfff9ed, 5);
  light.position.set(-4, 8, 5); light.castShadow = true;
  light.shadow.mapSize.set(1024, 1024);
  Object.assign(light.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 });
  light.shadow.normalBias = .035; scene.add(light);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ opacity: .15 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -.16; floor.receiveShadow = true; scene.add(floor);
  const camera = new THREE.OrthographicCamera(-4.3, 4.3, 3.2, -3.2, .1, 100);
  camera.position.set(5.4, 8.2, 9); camera.lookAt(0, .65, 0);
  let width = 0, height = 0;
  function render(progress: number, angle = 0) {
    if (width !== host.clientWidth || height !== host.clientHeight) {
      width = host.clientWidth; height = host.clientHeight;
      if (!width || !height) return;
      const halfWidth = Math.max(4.3, 3.25 * width / height);
      camera.left = -halfWidth; camera.right = halfWidth;
      camera.top = halfWidth * height / width; camera.bottom = -camera.top;
      camera.updateProjectionMatrix(); renderer.setSize(width, height);
    }
    world.setProgress(progress); world.root.rotation.y = angle; renderer.render(scene, camera);
  }
  render(0);
  return { render, dispose() { world.dispose(); floor.geometry.dispose(); (floor.material as THREE.Material).dispose(); renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove(); } };
}
