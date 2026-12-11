import { create } from "zustand";
import { MODEL_CLUSTERS } from "../config/modules.config";
import type { CameraFocus, ClusterId } from "../types/anatomy.types";

export type FirstAidMode = "none" | "cpr" | "heimlich";

interface LayerState {
  visible: boolean;
  opacity: number;
}

interface AnatomyStoreState {
  layers: Record<ClusterId, LayerState>;
  heartVisible: boolean;
  heartOpacity: number;
  lungsVisible: boolean;
  lungsOpacity: number;
  selectedMeshId: string | null;
  animationSpeed: number;
  isBreathingPlaying: boolean;
  heartRateBpm: number;
  isSmokingLung: boolean;
  activeFirstAid: FirstAidMode;
  cameraFocus: CameraFocus | null;
  fps: number;
  useR2Source: boolean;

  toggleLayer: (clusterId: ClusterId) => void;
  setLayerOpacity: (clusterId: ClusterId, opacity: number) => void;
  setHeartVisible: (visible: boolean) => void;
  setHeartOpacity: (opacity: number) => void;
  setLungsVisible: (visible: boolean) => void;
  setLungsOpacity: (opacity: number) => void;
  setSelectedMeshId: (meshId: string | null) => void;
  setAnimationSpeed: (speed: number) => void;
  toggleBreathing: () => void;
  setHeartRateBpm: (bpm: number) => void;
  setIsSmokingLung: (smoking: boolean) => void;
  setActiveFirstAid: (mode: FirstAidMode) => void;
  setCameraFocus: (focus: CameraFocus | null) => void;
  setFps: (fps: number) => void;
  setUseR2Source: (useR2: boolean) => void;
}

const initialLayers = MODEL_CLUSTERS.reduce(
  (acc, item) => {
    acc[item.ma_cum] = {
      visible: item.kich_hoat_mac_dinh,
      opacity: item.do_mo_mac_dinh,
    };
    return acc;
  },
  {} as Record<ClusterId, LayerState>
);

export const useAnatomyStore = create<AnatomyStoreState>((set) => ({
  layers: initialLayers,
  heartVisible: true,
  heartOpacity: 1.0,
  lungsVisible: true,
  lungsOpacity: 1.0,
  selectedMeshId: null,
  animationSpeed: 1.0,
  isBreathingPlaying: true,
  heartRateBpm: 72,
  isSmokingLung: false,
  activeFirstAid: "none",
  cameraFocus: null,
  fps: 60,
  useR2Source: false,

  toggleLayer: (clusterId) =>
    set((state) => ({
      layers: {
        ...state.layers,
        [clusterId]: {
          ...state.layers[clusterId],
          visible: !state.layers[clusterId].visible,
        },
      },
    })),

  setLayerOpacity: (clusterId, opacity) =>
    set((state) => ({
      layers: {
        ...state.layers,
        [clusterId]: {
          ...state.layers[clusterId],
          opacity: Math.max(0, Math.min(1, opacity)),
        },
      },
    })),

  setHeartVisible: (visible) => set({ heartVisible: visible }),
  setHeartOpacity: (opacity) =>
    set({ heartOpacity: Math.max(0, Math.min(1, opacity)) }),
  setLungsVisible: (visible) => set({ lungsVisible: visible }),
  setLungsOpacity: (opacity) =>
    set({ lungsOpacity: Math.max(0, Math.min(1, opacity)) }),

  setSelectedMeshId: (meshId) => set({ selectedMeshId: meshId }),
  setAnimationSpeed: (speed) => set({ animationSpeed: speed }),
  toggleBreathing: () =>
    set((state) => ({ isBreathingPlaying: !state.isBreathingPlaying })),
  setHeartRateBpm: (bpm) => set({ heartRateBpm: bpm }),
  setIsSmokingLung: (smoking) => set({ isSmokingLung: smoking }),
  setActiveFirstAid: (mode) => set({ activeFirstAid: mode }),
  setCameraFocus: (focus) => set({ cameraFocus: focus }),
  setFps: (fps) => set({ fps }),
  setUseR2Source: (useR2) => set({ useR2Source: useR2 }),
}));
