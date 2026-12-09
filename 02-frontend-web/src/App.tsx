import { AnatomyCanvas } from "./components/3d-engine/AnatomyCanvas";
import { LayerControl } from "./components/ui-panels/LayerControl";

export function App() {
  return (
    <main className="relative h-screen w-screen overflow-hidden bg-slate-950">
      <LayerControl />
      <AnatomyCanvas />

      <div className="pointer-events-none absolute bottom-4 right-4 z-10 rounded-xl border border-slate-800/80 bg-slate-900/70 px-3 py-2 text-xs text-slate-400 backdrop-blur">
        Kéo chuột để xoay • Cuộn để thu phóng • Bấm vào mô hình để xem thông tin
      </div>
    </main>
  );
}

export default App;
