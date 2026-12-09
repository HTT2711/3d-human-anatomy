import { Activity, Eye, EyeOff, Pause, Play, Sliders } from "lucide-react";
import { MODEL_CLUSTERS } from "../../config/modules.config";
import fallbackData from "../../data/fallbackAnatomy.json";
import { useAnatomyStore } from "../../store/useAnatomyStore";

export function LayerControl() {
  const layers = useAnatomyStore((s) => s.layers);
  const toggleLayer = useAnatomyStore((s) => s.toggleLayer);
  const setLayerOpacity = useAnatomyStore((s) => s.setLayerOpacity);
  const selectedMeshId = useAnatomyStore((s) => s.selectedMeshId);
  const animationSpeed = useAnatomyStore((s) => s.animationSpeed);
  const setAnimationSpeed = useAnatomyStore((s) => s.setAnimationSpeed);
  const isBreathingPlaying = useAnatomyStore((s) => s.isBreathingPlaying);
  const toggleBreathing = useAnatomyStore((s) => s.toggleBreathing);
  const fps = useAnatomyStore((s) => s.fps);

  const selectedPart = fallbackData.anatomyParts.find(
    (p) => p.ma_mesh_3d === selectedMeshId
  );

  return (
    <aside className="absolute top-4 left-4 z-10 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-slate-800 bg-slate-900/85 p-4 backdrop-blur-md shadow-2xl">
      {/* Tiêu đề & Chỉ số FPS */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div>
          <h1 className="text-sm font-bold text-sky-400">
            GIẢI PHẪU 3D TƯƠNG TÁC
          </h1>
          <p className="text-xs text-slate-400">
            Giai đoạn 0 • Nền móng 1.75m
          </p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-400">
          <Activity className="h-3.5 w-3.5" />
          {fps} FPS
        </span>
      </div>

      {/* Điều khiển lớp cơ thể */}
      <div className="mt-4 space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
          <Sliders className="h-3.5 w-3.5" />
          Lớp Giải Phẫu Đa Tầng
        </div>

        {MODEL_CLUSTERS.map((cluster) => {
          const state = layers[cluster.ma_cum];
          const isLockedFutureStage = cluster.giai_doan > 0;

          return (
            <div
              key={cluster.ma_cum}
              className={`rounded-xl border p-2.5 transition ${
                isLockedFutureStage
                  ? "border-slate-800/60 bg-slate-950/40 opacity-55"
                  : "border-slate-800 bg-slate-950/70"
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-medium text-slate-100">
                    {cluster.ten_hien_thi}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {isLockedFutureStage
                      ? `Sẽ mở ở Giai đoạn ${cluster.giai_doan}`
                      : "Đã sẵn sàng • Shader Hologram"}
                  </div>
                </div>
                <button
                  type="button"
                  disabled={isLockedFutureStage}
                  onClick={() => toggleLayer(cluster.ma_cum)}
                  className="rounded-lg border border-slate-700 bg-slate-800 p-1.5 text-slate-200 hover:bg-slate-700 disabled:cursor-not-allowed"
                  title={state.visible ? "Ẩn lớp" : "Hiện lớp"}
                >
                  {state.visible ? (
                    <Eye className="h-4 w-4 text-sky-400" />
                  ) : (
                    <EyeOff className="h-4 w-4 text-slate-500" />
                  )}
                </button>
              </div>

              {!isLockedFutureStage && state.visible && (
                <div className="mt-2.5 flex items-center gap-2">
                  <span className="text-[11px] text-slate-400 w-16">
                    Độ mờ: {Math.round(state.opacity * 100)}%
                  </span>
                  <input
                    type="range"
                    min={0.1}
                    max={1}
                    step={0.05}
                    value={state.opacity}
                    onChange={(e) =>
                      setLayerOpacity(cluster.ma_cum, Number(e.target.value))
                    }
                    className="h-1.5 w-full cursor-pointer accent-sky-400"
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Điều khiển nhịp thở */}
      <div className="mt-4 flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 p-2.5">
        <button
          type="button"
          onClick={toggleBreathing}
          className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500/20 px-3 py-1.5 text-xs font-medium text-sky-300 hover:bg-sky-500/30"
        >
          {isBreathingPlaying ? (
            <>
              <Pause className="h-3.5 w-3.5" /> Tạm dừng thở
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5" /> Tiếp tục thở
            </>
          )}
        </button>

        <div className="flex items-center gap-1">
          {[0.25, 1.0].map((spd) => (
            <button
              key={spd}
              type="button"
              onClick={() => setAnimationSpeed(spd)}
              className={`rounded-md px-2 py-1 text-xs font-medium ${
                animationSpeed === spd
                  ? "bg-sky-500 text-slate-950"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              {spd}x
            </button>
          ))}
        </div>
      </div>

      {/* Thông tin bộ phận đang chọn */}
      {selectedPart && (
        <div className="mt-3 rounded-xl border border-sky-500/30 bg-sky-950/40 p-3 text-xs">
          <div className="font-semibold text-sky-300">{selectedPart.ten_vi}</div>
          <div className="italic text-slate-400">{selectedPart.ten_latin}</div>
          <p className="mt-1.5 leading-relaxed text-slate-300">
            {selectedPart.mo_ta}
          </p>
        </div>
      )}
    </aside>
  );
}
