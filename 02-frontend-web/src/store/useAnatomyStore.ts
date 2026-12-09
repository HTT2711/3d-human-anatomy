import { create } from "zustand";
import { MODEL_CLUSTERS } from "../config/modules.config";
import type { ClusterId } from "../types/anatomy.types";

interface LayerState {
  visible: boolean;
  opacity: number;
}

interface AnatomyStoreState {
  layers: Record<ClusterId, LayerState>;
  selectedMeshId: string | null;
  animationSpeed: number;
  isBreathingPlaying: boolean;
  fps: number;
  useR2Source: boolean;

  toggleLayer: (clusterId: ClusterId) => void;
  setLayerOpacity: (clusterId: ClusterId, opacity: number) => void;
  setSelectedMeshId: (meshId: string | null) => void;
  setAnimationSpeed: (speed: number) => void;
  toggleBreathing: () => void;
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
  selectedMeshId: null,
  animationSpeed: 1.0,
  isBreathingPlaying: true,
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

  setSelectedMeshId: (meshId) => set({ selectedMeshId: meshId }),
  setAnimationSpeed: (speed) => set({ animationSpeed: speed }),
  toggleBreathing: () =>
    set((state) => ({ isBreathingPlaying: !state.isBreathingPlaying })),
  setFps: (fps) => set({ fps }),
  setUseR2Source: (useR2) => set({ useR2Source: useR2 }),
}));
