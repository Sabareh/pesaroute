import * as THREE from "three";
import land from "../../../../shared/graphics/land-points.json";
import {
  globeFragmentShader,
  globeVertexShader,
} from "../../../../shared/graphics/shaders";
import { probeFrame } from "./graphicsDiagnostics";

export function createParticleGlobe(host: HTMLDivElement) {
  const renderer = new THREE.WebGLRenderer({
    alpha: false,
    antialias: true,
    powerPreference: "low-power",
  });
  renderer.setClearColor("#050a17");
  renderer.domElement.setAttribute("aria-hidden", "true");
  renderer.domElement.dataset.particleGlobe = "true";
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 20);
  camera.position.z = 3.5;
  const ambient = new THREE.AmbientLight("#a48fff", 1);
  const light = new THREE.DirectionalLight("#73ccff", 1);
  light.position.set(-2, 2.5, 3.2);
  scene.add(ambient, light);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(land, 3));
  const material = new THREE.ShaderMaterial({
    vertexShader: globeVertexShader,
    fragmentShader: globeFragmentShader,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uPointScale: { value: 9 },
      uAmbient: { value: ambient.color },
      uLight: { value: light.color },
      uLightDirection: { value: light.position.clone().normalize() },
    },
  });
  const points = new THREE.Points(geometry, material);
  points.rotation.set(-0.12, -0.55, 0);
  scene.add(points);
  let frames = 0,
    probeCount = 0;
  const draw = () => {
    renderer.render(scene, camera);
    renderer.domElement.dataset.rotation = points.rotation.y.toFixed(3);
    if (
      process.env.NODE_ENV !== "production" &&
      (probeCount === 0 || (probeCount === 1 && frames > 60))
    ) {
      probeFrame(renderer.getContext(), renderer.domElement);
      probeCount++;
    }
    frames++;
  };
  const resize = () => {
    const { width, height } = host.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(Math.max(1, width), Math.max(1, height));
    camera.aspect = width / Math.max(1, height);
    camera.position.z = camera.aspect < 1 ? 3.5 / camera.aspect : 3.5;
    camera.updateProjectionMatrix();
    material.uniforms.uPointScale.value = 7 * dpr;
    draw();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();
  return {
    canvas: renderer.domElement,
    render(delta: number) {
      points.rotation.y += delta * 0.065;
      draw();
    },
    rotate(amount: number) {
      points.rotation.y += amount;
      draw();
      if (process.env.NODE_ENV !== "production")
        probeFrame(renderer.getContext(), renderer.domElement);
    },
    reset() {
      points.rotation.set(-0.12, -0.55, 0);
      draw();
      if (process.env.NODE_ENV !== "production")
        probeFrame(renderer.getContext(), renderer.domElement);
    },
    dispose() {
      observer.disconnect();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
