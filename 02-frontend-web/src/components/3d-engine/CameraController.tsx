import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import { useAnatomyStore } from "../../store/useAnatomyStore";

export function CameraController() {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();
  const cameraFocus = useAnatomyStore((s) => s.cameraFocus);
  const setCameraFocus = useAnatomyStore((s) => s.setCameraFocus);

  const desiredPos = useRef(new THREE.Vector3(0, 1.15, 2.55));
  const desiredTarget = useRef(new THREE.Vector3(0, 0.92, 0));
  const isTransitioning = useRef(false);

  useEffect(() => {
    if (!cameraFocus) return;
    desiredPos.current.set(...cameraFocus.position);
    desiredTarget.current.set(...cameraFocus.target);
    isTransitioning.current = true;
  }, [cameraFocus]);

  useFrame((_, delta) => {
    if (!isTransitioning.current || !controlsRef.current) return;

    const alpha = Math.min(1, delta * 5.5);
    camera.position.lerp(desiredPos.current, alpha);
    controlsRef.current.target.lerp(desiredTarget.current, alpha);
    controlsRef.current.update();

    if (
      camera.position.distanceTo(desiredPos.current) < 0.01 &&
      controlsRef.current.target.distanceTo(desiredTarget.current) < 0.01
    ) {
      isTransitioning.current = false;
      setCameraFocus(null);
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      target={[0, 0.92, 0]}
      enableDamping
      dampingFactor={0.08}
      minDistance={0.35}
      maxDistance={5.5}
      maxPolarAngle={Math.PI * 0.52}
      onStart={() => {
        isTransitioning.current = false;
      }}
    />
  );
}
