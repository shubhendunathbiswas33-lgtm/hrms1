/** Animated 3D loader: spinning cube logo with orbiting dots and a shimmering label. */
export default function PageLoader({ label = "Loading", full }: { label?: string; full?: boolean }) {
  return (
    <div className={`grid place-items-center ${full ? "min-h-screen" : "min-h-[50vh]"}`} role="status" aria-live="polite">
      <div className="flex flex-col items-center gap-6">
        <div className="loader-stage">
          <div className="loader-orbit">
            <span style={{ background: "#6366f1" }} />
            <span style={{ background: "#06b6d4" }} />
            <span style={{ background: "#f43f5e" }} />
            <span style={{ background: "#f59e0b" }} />
          </div>
          <div className="loader-cube">
            <div className="f1">H</div><div className="f2">R</div><div className="f3">M</div>
            <div className="f4">S</div><div className="f5" /><div className="f6" />
          </div>
          <div className="loader-shadow" />
        </div>
        <p className="loader-text text-sm font-semibold tracking-[0.3em] uppercase">{label}<span className="loader-dots" /></p>
      </div>
    </div>
  );
}

/** Small inline version for cards and buttons. */
export function MiniLoader() {
  return (
    <div className="flex items-center justify-center gap-1.5 py-8" role="status" aria-label="Loading">
      {[0, 1, 2, 3].map(i => <span key={i} className="mini-bar" style={{ animationDelay: `${i * 0.12}s` }} />)}
    </div>
  );
}
