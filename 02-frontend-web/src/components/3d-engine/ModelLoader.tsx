import { Suspense, useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useAnimations, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import {
  LOCAL_MODEL_BASE_URL,
  MODEL_CLUSTERS,
  R2_PUBLIC_BASE_URL,
} from "../../config/modules.config";
import { MESH_PREFIXES } from "../../config/naming.constants";
import { createHologramMaterial } from "../../shaders/hologramShader";
import { useAnatomyStore } from "../../store/useAnatomyStore";
import type { ModelClusterConfig } from "../../types/anatomy.types";

interface ClusterMeshProps {
  cluster: ModelClusterConfig;
  url: string;
  opacity: number;
}

function ClusterModel({ cluster, url, opacity }: ClusterMeshProps) {
  // useGLTF mặc định tích hợp sẵn bộ giải nén Draco của drei
  const gltf = useGLTF(url);
  const groupRef = useRef<THREE.Group>(null);
  const { actions, names } = useAnimations(gltf.animations, groupRef);

  const animationSpeed = useAnatomyStore((s) => s.animationSpeed);
  const isBreathingPlaying = useAnatomyStore((s) => s.isBreathingPlaying);
  const setSelectedMeshId = useAnatomyStore((s) => s.setSelectedMeshId);

  const hologramMat = useMemo(
    () =>
      cluster.ma_cum === "vo_co_the" ? createHologramMaterial(opacity) : null,
    [cluster.ma_cum]
  );

  // Áp dụng Shader kính mờ Hologram cho các mesh tiền tố vo_co_the_
  useEffect(() => {
    if (!hologramMat) return;
    gltf.scene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        if (mesh.name.startsWith(MESH_PREFIXES.BODY_SHELL)) {
          mesh.material = hologramMat;
        }
      }
    });
  }, [gltf.scene, hologramMat]);

  // Phát animation đứng thở nhẹ nhàng (Tho_Nhe_Nhang)
  useEffect(() => {
    if (names.length === 0) return;
    const firstAction = actions[names[0]];
    if (!firstAction) return;

    firstAction.reset().fadeIn(0.3).play();
    return () => {
      firstAction.fadeOut(0.3);
    };
  }, [actions, names]);

  // Cập nhật tốc độ / tạm dừng animation & uniforms của Hologram Shader ở 60 FPS
  useFrame((state) => {
    if (hologramMat) {
      hologramMat.uniforms.uTime.value = state.clock.elapsedTime;
      hologramMat.uniforms.uOpacity.value = opacity;
      const shouldWriteDepth = opacity >= 0.95;
      if (hologramMat.depthWrite !== shouldWriteDepth) {
        hologramMat.depthWrite = shouldWriteDepth;
        hologramMat.needsUpdate = true;
      }
    }

    if (names.length > 0) {
      const firstAction = actions[names[0]];
      if (firstAction) {
        firstAction.paused = !isBreathingPlaying;
        firstAction.timeScale = animationSpeed;
      }
    }
  });

  return (
    <group
      ref={groupRef}
      onClick={(e) => {
        e.stopPropagation();
        if (e.object?.name) {
          setSelectedMeshId(e.object.name);
        }
      }}
    >
      <primitive object={gltf.scene} />
    </group>
  );
}

/**
 * Nạp các cụm .glb theo cơ chế Lazy Loading:
 * Chỉ tải & render những cụm đang được bật visible trong Zustand.
 */
export function ModelLoader() {
  const layers = useAnatomyStore((s) => s.layers);
  const useR2Source = useAnatomyStore((s) => s.useR2Source);
  const baseUrl = useR2Source ? R2_PUBLIC_BASE_URL : LOCAL_MODEL_BASE_URL;

  return (
    <group>
      {MODEL_CLUSTERS.map((cluster) => {
        const layerState = layers[cluster.ma_cum];
        if (!layerState?.visible) return null;

        // Chỉ cụm Giai đoạn 0 (vo_co_the) đã có file .glb ở bước này;
        // các cụm giai đoạn sau sẽ được bật khi có file tương ứng.
        if (cluster.giai_doan > 0) return null;

        const modelUrl = `${baseUrl}/${cluster.file_name}`;
        return (
          <Suspense key={cluster.ma_cum} fallback={null}>
            <ClusterModel
              cluster={cluster}
              url={modelUrl}
              opacity={layerState.opacity}
            />
          </Suspense>
        );
      })}
    </group>
  );
}
