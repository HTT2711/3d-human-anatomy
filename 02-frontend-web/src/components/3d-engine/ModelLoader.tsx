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

const HEALTHY_LUNG_COLOR = new THREE.Color("#db747a");
const SMOKER_LUNG_COLOR = new THREE.Color("#494246");

interface ClusterMeshProps {
  cluster: ModelClusterConfig;
  url: string;
  opacity: number;
}

function ClusterModel({ cluster, url, opacity }: ClusterMeshProps) {
  const gltf = useGLTF(url);
  const groupRef = useRef<THREE.Group>(null);
  const { actions, names } = useAnimations(gltf.animations, groupRef);

  const heartVisible = useAnatomyStore((s) => s.heartVisible);
  const heartOpacity = useAnatomyStore((s) => s.heartOpacity);
  const lungsVisible = useAnatomyStore((s) => s.lungsVisible);
  const lungsOpacity = useAnatomyStore((s) => s.lungsOpacity);
  const animationSpeed = useAnatomyStore((s) => s.animationSpeed);
  const isBreathingPlaying = useAnatomyStore((s) => s.isBreathingPlaying);
  const heartRateBpm = useAnatomyStore((s) => s.heartRateBpm);
  const isSmokingLung = useAnatomyStore((s) => s.isSmokingLung);
  const activeFirstAid = useAnatomyStore((s) => s.activeFirstAid);
  const setSelectedMeshId = useAnatomyStore((s) => s.setSelectedMeshId);

  const hologramMat = useMemo(
    () =>
      cluster.ma_cum === "vo_co_the" ? createHologramMaterial(opacity) : null,
    [cluster.ma_cum]
  );

  const organRefs = useRef<{
    heart: THREE.Mesh | null;
    heartUniforms: {
      uBeatTime: { value: number };
      uBpm: { value: number };
      uCprActive: { value: number };
      uMinY: { value: number };
      uMaxY: { value: number };
      uCenterX: { value: number };
      uHalfW: { value: number };
    };
    lungs: THREE.Mesh[];
    lungGroupMeshes: THREE.Mesh[];
    diaphragm: THREE.Mesh | null;
    heartMaterials: THREE.MeshStandardMaterial[];
    lungMaterials: THREE.MeshStandardMaterial[];
    lungGroupMaterials: THREE.MeshStandardMaterial[];
    basePositions: Map<string, THREE.Vector3>;
  }>({
    heart: null,
    heartUniforms: {
      uBeatTime: { value: 0 },
      uBpm: { value: 72 },
      uCprActive: { value: 0 },
      uMinY: { value: -0.07 },
      uMaxY: { value: 0.07 },
      uCenterX: { value: 0.0 },
      uHalfW: { value: 0.05 },
    },
    lungs: [],
    lungGroupMeshes: [],
    diaphragm: null,
    heartMaterials: [],
    lungMaterials: [],
    lungGroupMaterials: [],
    basePositions: new Map(),
  });

  useEffect(() => {
    const refs = organRefs.current;
    refs.heart = null;
    refs.lungs = [];
    refs.lungGroupMeshes = [];
    refs.diaphragm = null;
    refs.heartMaterials = [];
    refs.lungMaterials = [];
    refs.lungGroupMaterials = [];

    gltf.scene.traverse((child) => {
      if (!(child as THREE.Mesh).isMesh) return;
      const mesh = child as THREE.Mesh;

      if (hologramMat && mesh.name.startsWith(MESH_PREFIXES.BODY_SHELL)) {
        mesh.material = hologramMat;
        return;
      }

      if (!refs.basePositions.has(mesh.name)) {
        refs.basePositions.set(mesh.name, mesh.position.clone());
      }

      const mat = mesh.material as THREE.MeshStandardMaterial;

      if (mesh.name.startsWith(MESH_PREFIXES.HEART)) {
        if (mat && mat.isMeshStandardMaterial) {
          refs.heartMaterials.push(mat);
        }
      } else if (mesh.name.startsWith(MESH_PREFIXES.RESPIRATORY)) {
        refs.lungGroupMeshes.push(mesh);
        if (mat && mat.isMeshStandardMaterial) {
          refs.lungGroupMaterials.push(mat);
        }
      }

      if (mesh.name === "tim_buong_tim") {
        refs.heart = mesh;
        mesh.geometry.computeBoundingBox();
        if (mesh.geometry.boundingBox) {
          const bb = mesh.geometry.boundingBox;
          refs.heartUniforms.uMinY.value = bb.min.y;
          refs.heartUniforms.uMaxY.value = bb.max.y;
          refs.heartUniforms.uCenterX.value = (bb.min.x + bb.max.x) * 0.5;
          refs.heartUniforms.uHalfW.value = Math.max((bb.max.x - bb.min.x) * 0.5, 0.01);
        }
        if (mat && mat.isMeshStandardMaterial && !mat.userData.cardiacShader) {
          mat.userData.cardiacShader = true;
          mat.roughness = 0.28;
          mat.metalness = 0.05;
          const u = refs.heartUniforms;
          mat.onBeforeCompile = (shader) => {
            shader.uniforms.uBeatTime = u.uBeatTime;
            shader.uniforms.uBpm = u.uBpm;
            shader.uniforms.uCprActive = u.uCprActive;
            shader.uniforms.uMinY = u.uMinY;
            shader.uniforms.uMaxY = u.uMaxY;
            shader.uniforms.uCenterX = u.uCenterX;
            shader.uniforms.uHalfW = u.uHalfW;

            shader.vertexShader =
              `
              uniform float uBeatTime;
              uniform float uBpm;
              uniform float uCprActive;
              uniform float uMinY;
              uniform float uMaxY;
              uniform float uCenterX;
              uniform float uHalfW;
              ` + shader.vertexShader;

            shader.vertexShader = shader.vertexShader.replace(
              "#include <begin_vertex>",
              `
              #include <begin_vertex>
              if (uCprActive < 0.5) {
                float hNorm = clamp((position.y - uMinY) / max(uMaxY - uMinY, 0.001), 0.0, 1.0);
                float xNorm = (position.x - uCenterX) / uHalfW;
                float phase = fract(uBeatTime * (uBpm / 60.0));

                float rightSide = 1.0 - smoothstep(-0.15, 0.15, xNorm);
                float leftSide = smoothstep(-0.15, 0.15, xNorm);

                // 1. Tĩnh mạch chủ trên (phía trên bên phải giải phẫu) phồng nhẹ khi máu về
                float venaMask = rightSide * smoothstep(0.68, 0.85, hNorm);
                float venaWave = exp(-pow((phase - 0.06) * 9.0, 2.0));

                // 2. Tâm nhĩ phải co trước (nút xoang), rồi tới Tâm nhĩ trái
                float atriaBand = smoothstep(0.44, 0.56, hNorm) * (1.0 - smoothstep(0.64, 0.74, hNorm));
                float raWave = exp(-pow((phase - 0.12) * 10.0, 2.0));
                float laWave = exp(-pow((phase - 0.18) * 10.0, 2.0));

                // 3. Tâm thất phải bóp trước nhẹ, rồi tới Tâm thất trái bóp mạnh tống máu
                float ventBand = 1.0 - smoothstep(0.42, 0.56, hNorm);
                float rvWave = exp(-pow((phase - 0.29) * 9.0, 2.0));
                float lvWave = exp(-pow((phase - 0.35) * 8.5, 2.0));

                // 4. Động mạch chủ, Động mạch phổi & 3 nhánh đỉnh phồng vừa phải (0.7-1.1mm) + nhích nhẹ theo nhịp đẩy máu
                float archBand = smoothstep(0.62, 0.70, hNorm);
                float topTaper = mix(1.0, 0.55, smoothstep(0.80, 0.96, hNorm));
                float arteryMask = archBand * (1.0 - venaMask * 0.7);
                float arteryWave = exp(-pow((phase - 0.42 - (hNorm - 0.65) * 0.22) * 8.0, 2.0));

                // Độ dịch chuyển theo pháp tuyến bề mặt: âm = co thắt vào, dương = phồng giãn ra
                float disp = 0.0;
                disp += venaWave * venaMask * 0.0010;
                disp -= (raWave * rightSide + laWave * leftSide) * atriaBand * 0.0032;
                disp -= (rvWave * rightSide * 0.85 + lvWave * leftSide * 1.15) * ventBand * 0.0042;
                disp += arteryWave * arteryMask * topTaper * 0.0011;

                transformed += normalize(objectNormal) * disp;
                transformed.y += arteryWave * arteryMask * 0.0012;

                // Xoắn sinh lý nhẹ khi tâm thất trái bóp ở đáy tim
                float twist = lvWave * ventBand * 0.035;
                float c = cos(twist);
                float s = sin(twist);
                transformed.xz = vec2(transformed.x * c - transformed.z * s, transformed.x * s + transformed.z * c);
              }
              `
            );
          };
          mat.needsUpdate = true;
        }
      } else if (
        mesh.name === "hohap_phoi_trai" ||
        mesh.name === "hohap_phoi_phai"
      ) {
        refs.lungs.push(mesh);
        if (mat && mat.isMeshStandardMaterial) {
          refs.lungMaterials.push(mat);
        }
      } else if (mesh.name === "hohap_co_hoanh") {
        refs.diaphragm = mesh;
      }
    });
  }, [gltf.scene, hologramMat]);

  useEffect(() => {
    if (names.length === 0) return;
    const firstAction = actions[names[0]];
    if (!firstAction) return;

    firstAction.reset().fadeIn(0.3).play();
    return () => {
      firstAction.fadeOut(0.3);
    };
  }, [actions, names]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;

    if (hologramMat) {
      hologramMat.uniforms.uTime.value = t;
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

    if (cluster.ma_cum !== "tim_phoi") return;
    const refs = organRefs.current;

    // Cập nhật ẩn/hiện và độ mờ riêng biệt cho Tim & Phổi
    const effectiveHeartOp = opacity * heartOpacity;
    if (refs.heart) {
      refs.heart.visible = heartVisible && effectiveHeartOp > 0.01;
    }
    for (const hMat of refs.heartMaterials) {
      hMat.transparent = effectiveHeartOp < 0.99;
      hMat.opacity = effectiveHeartOp;
    }

    const effectiveLungOp = opacity * lungsOpacity;
    for (const lMesh of refs.lungGroupMeshes) {
      lMesh.visible = lungsVisible && effectiveLungOp > 0.01;
    }
    for (const lgMat of refs.lungGroupMaterials) {
      lgMat.transparent = effectiveLungOp < 0.99;
      lgMat.opacity = effectiveLungOp;
    }

    // Chuyển màu phổi sạch <-> phổi hút thuốc
    const targetLungColor = isSmokingLung
      ? SMOKER_LUNG_COLOR
      : HEALTHY_LUNG_COLOR;
    for (const lMat of refs.lungMaterials) {
      lMat.color.lerp(targetLungColor, 0.08);
    }

    // Nhịp co thắt tuần tự Tâm nhĩ -> Tâm thất trên GPU (hoặc ép tim CPR)
    if (refs.heart) {
      refs.heartUniforms.uBeatTime.value = t * animationSpeed;
      refs.heartUniforms.uBpm.value = heartRateBpm;
      refs.heartUniforms.uCprActive.value = activeFirstAid === "cpr" ? 1.0 : 0.0;

      const basePos = refs.basePositions.get(refs.heart.name);
      if (activeFirstAid === "cpr") {
        const cprPhase = Math.max(0, Math.sin(t * (110 / 60) * Math.PI * 2));
        const squeeze = 1.0 - cprPhase * 0.14;
        refs.heart.scale.set(1.0 + cprPhase * 0.06, squeeze, 1.0);
        if (basePos) {
          refs.heart.position.set(basePos.x, basePos.y, basePos.z - cprPhase * 0.028);
        }
      } else {
        refs.heart.scale.setScalar(1.0);
        if (basePos) {
          refs.heart.position.copy(basePos);
        }
      }
    }

    // Phổi nở/xẹp đồng bộ nhịp thở & lực đẩy cơ hoành trong Heimlich
    const breathAmp = isSmokingLung ? 0.025 : 0.055;
    const breathCycle = isBreathingPlaying
      ? 0.5 + 0.5 * Math.sin(t * 1.57 * animationSpeed)
      : 0.25;

    if (activeFirstAid === "heimlich") {
      const thrust = Math.pow(Math.max(0, Math.sin(t * 3.8)), 3);
      if (refs.diaphragm) {
        const baseD = refs.basePositions.get(refs.diaphragm.name);
        if (baseD) {
          refs.diaphragm.position.set(baseD.x, baseD.y + thrust * 0.032, baseD.z);
        }
      }
      for (const lung of refs.lungs) {
        lung.scale.set(1 - thrust * 0.06, 1 - thrust * 0.09, 1 - thrust * 0.06);
      }
    } else {
      for (const lung of refs.lungs) {
        const s = 1.0 + breathCycle * breathAmp;
        lung.scale.set(s, 1.0 + breathCycle * (breathAmp * 0.7), s);
      }
      if (refs.diaphragm) {
        const baseD = refs.basePositions.get(refs.diaphragm.name);
        if (baseD) {
          refs.diaphragm.position.set(
            baseD.x,
            baseD.y - breathCycle * 0.014,
            baseD.z
          );
        }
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

export function ModelLoader() {
  const layers = useAnatomyStore((s) => s.layers);
  const useR2Source = useAnatomyStore((s) => s.useR2Source);
  const baseUrl = useR2Source ? R2_PUBLIC_BASE_URL : LOCAL_MODEL_BASE_URL;

  return (
    <group>
      {MODEL_CLUSTERS.map((cluster) => {
        const layerState = layers[cluster.ma_cum];
        if (!layerState?.visible || cluster.giai_doan > 1) return null;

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
