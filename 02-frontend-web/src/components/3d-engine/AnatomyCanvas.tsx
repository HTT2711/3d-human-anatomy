import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Grid } from "@react-three/drei";
import { CameraController } from "./CameraController";
import { ModelLoader } from "./ModelLoader";
import { useAnatomyStore } from "../../store/useAnatomyStore";

function FpsTracker() {
  const setFps = useAnatomyStore((s) => s.setFps);
  const frames = useRef(0);
  const lastTime = useRef(performance.now());

  useFrame(() => {
    frames.current += 1;
    const now = performance.now();
    if (now - lastTime.current >= 500) {
      setFps(Math.round((frames.current * 1000) / (now - lastTime.current)));
      frames.current = 0;
      lastTime.current = now;
    }
  });

  return null;
}

export function AnatomyCanvas() {
  const setSelectedMeshId = useAnatomyStore((s) => s.setSelectedMeshId);

  return (
    <div className="w-full h-full bg-slate-950">
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 1.15, 2.55], fov: 42, near: 0.05, far: 50 }}
        onPointerMissed={() => setSelectedMeshId(null)}
      >
        <color attach="background" args={["#020617"]} />

        <ambientLight intensity={0.5} />
        <directionalLight position={[3, 4, 3]} intensity={1.2} color="#f8fafc" />
        <directionalLight position={[-3, 2, -2]} intensity={0.65} color="#38bdf8" />
        <Environment preset="studio" />

        <Grid
          position={[0, 0, 0]}
          args={[8, 8]}
          cellSize={0.25}
          cellThickness={0.5}
          cellColor="#1e293b"
          sectionSize={1}
          sectionThickness={1}
          sectionColor="#0ea5e9"
          fadeDistance={6}
          infiniteGrid
        />

        <ModelLoader />
        <FpsTracker />
        <CameraController />
      </Canvas>
    </div>
  );
}
