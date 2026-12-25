// The scene that src/App.tsx showed before the project became an asset browser. To see it again, render it in src/main.tsx.
import { Physics } from "@react-three/cannon";
import { OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { SceneApocalypseCity } from "./index";

function ApocalypseCityApp() {
  return (
    <Canvas
      shadows
      dpr={[1, 1.5]}
      camera={{ position: [150, 120, 170], fov: 45, near: 0.5, far: 1200 }}
    >
      <Physics gravity={[0, -9.81, 0]}>
        <SceneApocalypseCity />
      </Physics>
      <OrbitControls
        target={[0, 8, 0]}
        enableDamping
        dampingFactor={0.08}
        minDistance={40}
        maxDistance={420}
        maxPolarAngle={Math.PI / 2.05}
      />
    </Canvas>
  );
}

export default ApocalypseCityApp;
