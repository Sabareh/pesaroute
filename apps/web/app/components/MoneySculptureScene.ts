import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { allocationTiles, type AllocationExample } from "../lib/moneyScene";

type Settings = { model: AllocationExample; motion: boolean; onError: () => void };

export function createMoneySculpture(host: HTMLDivElement, settings: Settings) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = .9;
  renderer.domElement.setAttribute("aria-hidden", "true");
  renderer.domElement.dataset.moneyCanvas = "true";
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-7, 7, 4, -4, .1, 70);
  camera.position.set(6, 7, 12);
  camera.lookAt(0, 1.8, 0);
  const root = new THREE.Group();
  scene.add(root);

  const environment = new RoomEnvironment();
  const generator = new THREE.PMREMGenerator(renderer);
  const environmentMap = generator.fromScene(environment, .04);
  scene.environment = environmentMap.texture;
  environment.dispose();
  generator.dispose();
  scene.add(new THREE.HemisphereLight(0xffffff, 0x7c969f, 1));
  const sun = new THREE.DirectionalLight(0xfff5e7, 3);
  sun.position.set(-4, 8, 5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 7, bottom: -7, far: 30 });
  sun.shadow.normalBias = .035;
  scene.add(sun);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(100, 100), new THREE.ShadowMaterial({ opacity: .13 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -.12;
  floor.receiveShadow = true;
  scene.add(floor);

  const tileGeometry = new RoundedBoxGeometry(1.95, .2, 1.18, 3, .065);
  const insetGeometry = new RoundedBoxGeometry(.64, .014, .065, 2, .012);
  const colors = [0x10ada5, 0x6552e7, 0xf08069];
  const materials = colors.map(color => new THREE.MeshPhysicalMaterial({
    color, metalness: .28, roughness: .28, clearcoat: .7, clearcoatRoughness: .25
  }));
  const detailMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: .45, roughness: .3 });
  const baseMaterial = new THREE.MeshPhysicalMaterial({ color: 0xe0eaea, metalness: .15, roughness: .4, clearcoat: .8 });
  const baseGeometry = new RoundedBoxGeometry(2.8, .14, 2.05, 4, .07);
  const basePositions = [-3.35, 0, 3.35];
  basePositions.forEach(x => {
    const base = new THREE.Mesh(baseGeometry, baseMaterial);
    base.position.set(x, -.005, 0);
    base.receiveShadow = true;
    base.castShadow = true;
    root.add(base);
  });

  // The recessed connectors show the split from a single amount to its different jobs.
  const railMaterial = new THREE.MeshStandardMaterial({ color: 0xb8d2d4, roughness: .55, metalness: .15 });
  [-1, 1].forEach(direction => {
    const path = new THREE.CubicBezierCurve3(
      new THREE.Vector3(0, -.025, .9), new THREE.Vector3(0, -.025, 2.2),
      new THREE.Vector3(direction * 3.35, -.025, 2.2), new THREE.Vector3(direction * 3.35, -.025, .9)
    );
    root.add(new THREE.Mesh(new THREE.TubeGeometry(path, 36, .025, 6, false), railMaterial));
  });

  const tiles = Array.from({ length: 20 }, (_, index) => {
    const group = new THREE.Group();
    const body = new THREE.Mesh(tileGeometry, materials[1]);
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);
    for (let line = 0; line < 3; line++) {
      const inset = new THREE.Mesh(insetGeometry, detailMaterial);
      inset.position.set(-.42, .102, -.28 + line * .16);
      group.add(inset);
    }
    group.position.set(0, .22 + index * .235, 0);
    root.add(group);
    return { group, body, from: group.position.clone(), to: group.position.clone(), delay: index * 18 };
  });

  let motion = settings.motion;
  let visible = true;
  let disposed = false;
  let frame = 0;
  let started = 0;
  let yaw = motion ? -.28 : 0;
  let targetYaw = 0;
  let targetTilt = 0;
  let tilt = 0;
  let model = settings.model;
  let pausedAt: number | null = null;

  function render(time: number) {
    frame = 0;
    if (disposed || !visible || document.hidden) return;
    let moving = false;
    tiles.forEach(tile => {
      if (pausedAt !== null) return;
      const progress = motion ? Math.min(1, Math.max(0, (time - started - tile.delay) / 1400)) : 1;
      const ease = 1 - Math.pow(1 - progress, 4);
      tile.group.position.lerpVectors(tile.from, tile.to, ease);
      if (tile.from.distanceToSquared(tile.to) > .01) {
        tile.group.position.y += motion ? Math.sin(progress * Math.PI) * 1.5 : 0;
        tile.group.rotation.y = motion ? Math.sin(progress * Math.PI) * .16 : 0;
      }
      moving ||= progress < 1;
    });
    yaw += (targetYaw - yaw) * (motion ? .1 : 1);
    tilt += (targetTilt - tilt) * (motion ? .1 : 1);
    root.rotation.y = yaw;
    root.rotation.x = tilt;
    moving ||= Math.abs(targetYaw - yaw) > .0005 || Math.abs(targetTilt - tilt) > .0005;
    renderer.render(scene, camera);
    if (moving) frame = requestAnimationFrame(render);
  }
  function wake() {
    if (!disposed && visible && !document.hidden && !frame) frame = requestAnimationFrame(render);
  }
  function update(next: AllocationExample) {
    pausedAt = null;
    model = next;
    const destinations = allocationTiles(model);
    tiles.forEach((tile, index) => {
      const { destination, layer } = destinations[index];
      tile.from.copy(tile.group.position);
      tile.to.set(basePositions[destination], .22 + layer * .235, 0);
      tile.body.material = materials[destination];
    });
    started = performance.now();
    wake();
  }
  function resize() {
    const width = host.clientWidth;
    const height = host.clientHeight;
    if (!width || !height) return;
    const aspect = width / height;
    const halfWidth = Math.max(6.2, 3.1 * aspect);
    camera.left = -halfWidth;
    camera.right = halfWidth;
    camera.top = halfWidth / aspect;
    camera.bottom = -halfWidth / aspect;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
    wake();
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(host);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible && frame) { cancelAnimationFrame(frame); frame = 0; }
    wake();
  });
  observer.observe(host);
  function visibilityChange() {
    if (document.hidden && frame) { cancelAnimationFrame(frame); frame = 0; }
    wake();
  }
  document.addEventListener("visibilitychange", visibilityChange);

  let pointer: { id: number; x: number; y: number } | null = null;
  function pointerDown(event: PointerEvent) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
    renderer.domElement.setPointerCapture(event.pointerId);
  }
  function pointerMove(event: PointerEvent) {
    if (!pointer || pointer.id !== event.pointerId) return;
    targetYaw = THREE.MathUtils.clamp(targetYaw + (event.clientX - pointer.x) * .005, -.55, .55);
    targetTilt = THREE.MathUtils.clamp(targetTilt + (event.clientY - pointer.y) * .002, -.1, .12);
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    wake();
  }
  function pointerUp() { pointer = null; }
  function contextLost(event: Event) {
    event.preventDefault();
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    settings.onError();
  }
  renderer.domElement.addEventListener("pointerdown", pointerDown);
  renderer.domElement.addEventListener("pointermove", pointerMove);
  renderer.domElement.addEventListener("pointerup", pointerUp);
  renderer.domElement.addEventListener("pointercancel", pointerUp);
  renderer.domElement.addEventListener("webglcontextlost", contextLost);
  update(model);
  resize();

  return {
    update,
    setMotion(value: boolean) { motion = value; wake(); },
    setPaused(value: boolean) {
      if (value && pausedAt === null) {
        pausedAt = performance.now();
        cancelAnimationFrame(frame);
        frame = 0;
      } else if (!value && pausedAt !== null) {
        started += performance.now() - pausedAt;
        pausedAt = null;
        wake();
      }
    },
    rotate(direction: number) {
      targetYaw = direction === 0 ? 0 : THREE.MathUtils.clamp(targetYaw + direction * .2, -.55, .55);
      targetTilt = 0;
      wake();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", visibilityChange);
      renderer.domElement.removeEventListener("pointerdown", pointerDown);
      renderer.domElement.removeEventListener("pointermove", pointerMove);
      renderer.domElement.removeEventListener("pointerup", pointerUp);
      renderer.domElement.removeEventListener("pointercancel", pointerUp);
      renderer.domElement.removeEventListener("webglcontextlost", contextLost);
      const geometries = new Set<THREE.BufferGeometry>();
      const allMaterials = new Set<THREE.Material>();
      scene.traverse(object => {
        if (!(object instanceof THREE.Mesh)) return;
        geometries.add(object.geometry);
        (Array.isArray(object.material) ? object.material : [object.material]).forEach(material => allMaterials.add(material));
      });
      geometries.forEach(geometry => geometry.dispose());
      allMaterials.forEach(material => material.dispose());
      // Include unused colour materials when one destination has no tiles.
      materials.forEach(material => material.dispose());
      environmentMap.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    }
  };
}
