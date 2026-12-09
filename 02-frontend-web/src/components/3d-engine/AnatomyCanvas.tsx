import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Grid, OrbitControls } from "@react-three/drei";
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
      const currentFps = Math.round(
        (frames.current * 1000) / (now - lastTime.current)
      );
      setFps(currentFps);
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

        {/* Ánh sáng Studio IBL có sẵn, không tốn dung lượng texture */}
        <ambientLight intensity={0.45} />
        <directionalLight position={[3, 4, 3]} intensity={1.1} color="#e0f2fe" />
        <directionalLight position={[-3, 2, -2]} intensity={0.6} color="#38bdf8" />
        <Environment preset="studio" />

        {/* Lưới mặt sàn chuẩn gốc tọa độ (0,0,0) */}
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

        <OrbitControls
          target={[0, 0.92, 0]}
          enableDamping
          dampingFactor={0.08}
          minDistance={0.8}
          maxDistance={5.5}
          maxPolarAngle={Math.PI * 0.52}
        />
      </Canvas>
    </div>
  );
}
