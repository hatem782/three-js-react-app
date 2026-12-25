import { useBox } from "@react-three/cannon";
import { useGLTF } from "@react-three/drei";
import { useMemo } from "react";
import * as THREE from "three";

export type Vec3 = [number, number, number];

interface StaticColliderProps {
  src: string;
  position: Vec3;
  rotation?: Vec3;
  scale?: number;
}

function StaticCollider({
  src,
  position,
  rotation = [0, 0, 0],
  scale = 1,
}: StaticColliderProps) {
  const { scene } = useGLTF(src);

  const { args, center } = useMemo(() => {
    const bounds = new THREE.Box3().setFromObject(scene);
    const size = bounds.getSize(new THREE.Vector3());
    const center = bounds
      .getCenter(new THREE.Vector3())
      .multiplyScalar(scale)
      .applyEuler(new THREE.Euler(...rotation))
      .add(new THREE.Vector3(...position));

    return {
      args: [
        Math.max(size.x * scale, 0.2),
        Math.max(size.y * scale, 0.2),
        Math.max(size.z * scale, 0.2),
      ] as Vec3,
      center: [center.x, center.y, center.z] as Vec3,
    };
  }, [scene, position, rotation, scale]);

  const [ref] = useBox<THREE.Group>(
    () => ({
      type: "Static",
      args,
      position: center,
      rotation,
    }),
    undefined,
    [args, center, rotation]
  );

  return <group ref={ref} visible={false} />;
}

export default StaticCollider;
