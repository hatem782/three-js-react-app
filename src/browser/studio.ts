import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

/**
 * One renderer draws every model and copies the picture into the card's own canvas. Browsers allow only
 * about 16 WebGL contexts in a page, and a folder can hold 200 models. A model is only drawn again when it turns.
 */
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.toneMapping = THREE.NeutralToneMapping;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
const VIEW = new THREE.Vector3(0.7, 0.5, 1).normalize();

const room = new THREE.PMREMGenerator(renderer);
scene.environment = room.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.55;
room.dispose();
const key = new THREE.DirectionalLight("#fff4e2", 2.4);
key.position.set(3, 5, 4);
const rim = new THREE.DirectionalLight("#cfe0ff", 0.9);
rim.position.set(-4, 2, -3);
scene.add(key, rim);

const loader = new GLTFLoader();
const SHARED = "LOWPOLY-COLORS.003"; // the colour palette that all models use: one copy on the graphics card is enough
let palette: THREE.Material | null = null;

function disposeMaterial(material: THREE.Material) {
  for (const value of Object.values(material)) if (value instanceof THREE.Texture) value.dispose();
  material.dispose();
}

export interface Model {
  /** Turns around the middle of the model. */
  pivot: THREE.Group;
  radius: number;
}

export async function loadModel(file: string): Promise<Model> {
  const url = import.meta.env.BASE_URL + file.split("/").map(encodeURIComponent).join("/");
  const { scene: root } = await loader.loadAsync(url);
  root.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (!mesh.isMesh) return;
    const swap = (material: THREE.Material) => {
      if (material.name !== SHARED || material === palette) return material;
      if (!palette) return (palette = material);
      disposeMaterial(material);
      return palette;
    };
    mesh.material = Array.isArray(mesh.material) ? mesh.material.map(swap) : swap(mesh.material);
  });
  const sphere = new THREE.Box3().setFromObject(root, true).getBoundingSphere(new THREE.Sphere());
  root.position.sub(sphere.center);
  const pivot = new THREE.Group();
  pivot.add(root);
  return { pivot, radius: Math.max(sphere.radius, 1e-3) };
}

export function disposeModel({ pivot }: Model) {
  pivot.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.geometry.dispose();
    for (const material of [mesh.material].flat()) if (material !== palette) disposeMaterial(material);
  });
}

export function draw(model: Model, canvas: HTMLCanvasElement) {
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  const width = Math.round(canvas.clientWidth * ratio), height = Math.round(canvas.clientHeight * ratio);
  if (!width || !height) return;
  if (canvas.width !== width || canvas.height !== height) Object.assign(canvas, { width, height });
  const size = renderer.getSize(new THREE.Vector2());
  if (size.x < width || size.y < height) renderer.setSize(Math.max(size.x, width), Math.max(size.y, height), false);
  renderer.setViewport(0, 0, width, height);

  const aspect = width / height, half = THREE.MathUtils.degToRad(camera.fov / 2);
  const distance = (model.radius * 0.94) / Math.sin(Math.min(half, Math.atan(Math.tan(half) * aspect)));
  Object.assign(camera, { aspect, near: Math.max(distance - model.radius * 1.1, distance / 100), far: distance + model.radius * 1.1 });
  camera.position.copy(VIEW).multiplyScalar(distance);
  camera.lookAt(0, 0, 0);
  camera.updateProjectionMatrix();

  scene.add(model.pivot);
  renderer.render(scene, camera);
  scene.remove(model.pivot);
  const context = canvas.getContext("2d")!;
  context.clearRect(0, 0, width, height);
  const source = renderer.domElement;
  context.drawImage(source, 0, source.height - height, width, height, 0, 0, width, height);
}
