import { Activity, Eye, EyeOff, Heart, Pause, Play, Sliders } from "lucide-react";
import { MODEL_CLUSTERS } from "../../config/modules.config";
import fallbackData from "../../data/fallbackAnatomy.json";
import { useAnatomyStore } from "../../store/useAnatomyStore";

export function LayerControl() {
  const layers = useAnatomyStore((s) => s.layers);
  const toggleLayer = useAnatomyStore((s) => s.toggleLayer);
  const setLayerOpacity = useAnatomyStore((s) => s.setLayerOpacity);
  const heartVisible = useAnatomyStore((s) => s.heartVisible);
  const setHeartVisible = useAnatomyStore((s) => s.setHeartVisible);
  const heartOpacity = useAnatomyStore((s) => s.heartOpacity);
  const setHeartOpacity = useAnatomyStore((s) => s.setHeartOpacity);
  const lungsVisible = useAnatomyStore((s) => s.lungsVisible);
  const setLungsVisible = useAnatomyStore((s) => s.setLungsVisible);
  const lungsOpacity = useAnatomyStore((s) => s.lungsOpacity);
  const setLungsOpacity = useAnatomyStore((s) => s.setLungsOpacity);
  const selectedMeshId = useAnatomyStore((s) => s.selectedMeshId);
  const animationSpeed = useAnatomyStore((s) => s.animationSpeed);
  const setAnimationSpeed = useAnatomyStore((s) => s.setAnimationSpeed);
  const isBreathingPlaying = useAnatomyStore((s) => s.isBreathingPlaying);
  const toggleBreathing = useAnatomyStore((s) => s.toggleBreathing);
  const heartRateBpm = useAnatomyStore((s) => s.heartRateBpm);
  const setHeartRateBpm = useAnatomyStore((s) => s.setHeartRateBpm);
  const isSmokingLung = useAnatomyStore((s) => s.isSmokingLung);
  const setIsSmokingLung = useAnatomyStore((s) => s.setIsSmokingLung);
  const fps = useAnatomyStore((s) => s.fps);

  const selectedPart = fallbackData.anatomyParts.find(
    (p) => p.ma_mesh_3d === selectedMeshId
  );

  return (
    <aside className="absolute top-4 left-4 z-10 max-h-[calc(100vh-2rem)] w-80 max-w-[calc(100vw-2rem)] overflow-y-auto rounded-2xl border border-slate-800 bg-slate-900/85 p-4 backdrop-blur-md shadow-2xl">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div>
          <h1 className="text-sm font-bold text-sky-400">
            GIẢI PHẪU 3D TƯƠNG TÁC
          </h1>
          <p className="text-xs text-slate-400">Giai đoạn 1 • Tim &amp; Phổi</p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-400">
          <Activity className="h-3.5 w-3.5" />
          {fps} FPS
        </span>
      </div>

      <div className="mt-4 space-y-2.5">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
          <Sliders className="h-3.5 w-3.5" />
          Lớp Giải Phẫu Đa Tầng
        </div>

        {MODEL_CLUSTERS.map((cluster) => {
          const state = layers[cluster.ma_cum];
          const isLockedFutureStage = cluster.giai_doan > 1;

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
                      : "Đã sẵn sàng"}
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
                <div className="mt-2.5 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="w-16 text-[11px] text-slate-400">
                      Độ mờ: {Math.round(state.opacity * 100)}%
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={state.opacity}
                      onChange={(e) =>
                        setLayerOpacity(cluster.ma_cum, Number(e.target.value))
                      }
                      className="h-1.5 w-full cursor-pointer accent-sky-400"
                    />
                  </div>

                  {cluster.ma_cum === "tim_phoi" && (
                    <div className="space-y-2 border-t border-slate-800/80 pt-2">
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setHeartVisible(!heartVisible)}
                          className={`rounded-md px-2 py-1 text-[11px] font-medium ${
                            heartVisible
                              ? "bg-rose-500/20 text-rose-300"
                              : "bg-slate-800 text-slate-500"
                          }`}
                        >
                          {heartVisible ? "Hiện Tim" : "Ẩn Tim"}
                        </button>
                        <input
                          type="range"
                          min={0}
                          max={1}
                          step={0.05}
                          value={heartOpacity}
                          onChange={(e) =>
                            setHeartOpacity(Number(e.target.value))
                          }
                          className="h-1 w-full cursor-pointer accent-rose-400"
                        />
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setLungsVisible(!lungsVisible)}
                          className={`rounded-md px-2 py-1 text-[11px] font-medium ${
                            lungsVisible
                              ? "bg-pink-500/20 text-pink-300"
                              : "bg-slate-800 text-slate-500"
                          }`}
                        >
                          {lungsVisible ? "Hiện Phổi" : "Ẩn Phổi"}
                        </button>
                        <input
                          type="range"
                          min={0}
                          max={1}
                          step={0.05}
                          value={lungsOpacity}
                          onChange={(e) =>
                            setLungsOpacity(Number(e.target.value))
                          }
                          className="h-1 w-full cursor-pointer accent-pink-400"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Nhịp tim & Hô hấp */}
      <div className="mt-4 space-y-2.5 rounded-xl border border-slate-800 bg-slate-950/70 p-3">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-400">
            <Heart className="h-3.5 w-3.5" />
            Nhịp tim: {heartRateBpm} BPM
          </span>
          <div className="flex items-center gap-1">
            {[0.25, 1.0].map((spd) => (
              <button
                key={spd}
                type="button"
                onClick={() => setAnimationSpeed(spd)}
                className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${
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
        <input
          type="range"
          min={50}
          max={150}
          step={2}
          value={heartRateBpm}
          onChange={(e) => setHeartRateBpm(Number(e.target.value))}
          className="h-1.5 w-full cursor-pointer accent-rose-500"
        />

        <div className="flex items-center justify-between pt-1">
          <button
            type="button"
            onClick={toggleBreathing}
            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500/20 px-2.5 py-1.5 text-xs font-medium text-sky-300 hover:bg-sky-500/30"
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

          <button
            type="button"
            onClick={() => setIsSmokingLung(!isSmokingLung)}
            className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
              isSmokingLung
                ? "bg-amber-500/25 text-amber-300 border border-amber-500/40"
                : "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
            }`}
          >
            {isSmokingLung ? "Phổi hút thuốc" : "Phổi khỏe mạnh"}
          </button>
        </div>
      </div>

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
