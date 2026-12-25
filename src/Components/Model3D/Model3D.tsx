import { useGLTF } from "@react-three/drei";
import { useMemo } from "react";
import * as THREE from "three";
import StaticCollider, { type Vec3 } from "./StaticCollider";

export interface Model3DProps {
  src: string;
  position: Vec3;
  rotation?: Vec3;
  scale?: number;
  collider?: boolean;
}

const NO_ROTATION: Vec3 = [0, 0, 0];

function Model3D({
  src,
  position,
  rotation = NO_ROTATION,
  scale = 1,
  collider = false,
}: Model3DProps) {
  const { scene } = useGLTF(src);

  const model = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    return clone;
  }, [scene]);

  return (
    <>
      <group position={position} rotation={rotation} scale={scale}>
        <primitive object={model} />
      </group>
      {collider && (
        <StaticCollider
          src={src}
          position={position}
          rotation={rotation}
          scale={scale}
        />
      )}
    </>
  );
}

export default Model3D;
