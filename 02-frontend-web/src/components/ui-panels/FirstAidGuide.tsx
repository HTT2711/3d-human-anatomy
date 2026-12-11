import { ShieldAlert, Square } from "lucide-react";
import fallbackData from "../../data/fallbackAnatomy.json";
import { type FirstAidMode, useAnatomyStore } from "../../store/useAnatomyStore";

export function FirstAidGuide() {
  const activeFirstAid = useAnatomyStore((s) => s.activeFirstAid);
  const setActiveFirstAid = useAnatomyStore((s) => s.setActiveFirstAid);
  const setLayerOpacity = useAnatomyStore((s) => s.setLayerOpacity);
  const setCameraFocus = useAnatomyStore((s) => s.setCameraFocus);

  const activeScenario = fallbackData.firstAidScenarios.find(
    (s) => s.ten_animation === activeFirstAid
  );

  const startScenario = (mode: FirstAidMode) => {
    if (activeFirstAid === mode) {
      setActiveFirstAid("none");
      return;
    }
    setActiveFirstAid(mode);
    // Tự động chỉnh vỏ cơ thể thành kính mờ 35% và bay camera cận cảnh lồng ngực
    setLayerOpacity("vo_co_the", 0.35);
    setCameraFocus({
      position: [0.18, 1.32, 0.92],
      target: [0, 1.28, -0.02],
    });
  };

  return (
    <aside className="absolute top-4 right-4 z-10 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-slate-800 bg-slate-900/85 p-4 backdrop-blur-md shadow-2xl">
      <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
        <div className="flex items-center gap-2 text-sm font-bold text-rose-400">
          <ShieldAlert className="h-4 w-4" />
          HƯỚNG DẪN SƠ CỨU 3D
        </div>
        {activeFirstAid !== "none" && (
          <button
            type="button"
            onClick={() => setActiveFirstAid("none")}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2 py-1 text-xs text-slate-300 hover:bg-slate-700"
          >
            <Square className="h-3 w-3" /> Dừng
          </button>
        )}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => startScenario("cpr")}
          className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
            activeFirstAid === "cpr"
              ? "border-rose-500 bg-rose-500/20 text-rose-300"
              : "border-slate-700 bg-slate-950/70 text-slate-200 hover:bg-slate-800"
          }`}
        >
          Ép tim (CPR)
        </button>
        <button
          type="button"
          onClick={() => startScenario("heimlich")}
          className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
            activeFirstAid === "heimlich"
              ? "border-amber-500 bg-amber-500/20 text-amber-300"
              : "border-slate-700 bg-slate-950/70 text-slate-200 hover:bg-slate-800"
          }`}
        >
          Heimlich (Hóc)
        </button>
      </div>

      {activeScenario && (
        <div className="mt-3 space-y-2 rounded-xl border border-slate-800 bg-slate-950/70 p-3">
          <div className="text-xs font-bold text-slate-100">
            {activeScenario.tieu_de}
          </div>
          <ol className="list-decimal space-y-1.5 pl-4 text-xs leading-relaxed text-slate-300">
            {activeScenario.danh_sach_buoc.map((step, idx) => (
              <li key={idx}>{step}</li>
            ))}
          </ol>
        </div>
      )}
    </aside>
  );
}
