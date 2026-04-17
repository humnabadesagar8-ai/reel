import { useEffect, useState } from "react";

function LoadingScreen() {
  const [progress, setProgress] = useState(4);

  useEffect(() => {
    const startedAt = Date.now();
    const timer = window.setInterval(() => {
      const elapsed = Date.now() - startedAt;
      setProgress(Math.min(97, 4 + elapsed / 24));
    }, 45);

    return () => {
      window.clearInterval(timer);
    };
  }, []);

  return (
    <div className="loading-screen">
      <div className="loading-panel glass-panel">
        <span className="loading-kicker">Initializing NeuroSphere</span>
        <h2>Rendering an AI universe for human decisions.</h2>
        <div className="loading-track">
          <span style={{ transform: `scaleX(${progress / 100})` }} />
        </div>
        <div className="loading-meta">
          <strong>{Math.round(progress)}%</strong>
          <span>Calibrating cinematic environment, neural lattice, and mission interface.</span>
        </div>
      </div>
    </div>
  );
}

export default LoadingScreen;
