import { useEffect, useState } from "react";

function LoadingScreen() {
  const [progress, setProgress] = useState(8);

  useEffect(() => {
    const startedAt = Date.now();
    const timer = window.setInterval(() => {
      const elapsed = Date.now() - startedAt;
      const nextProgress = Math.min(96, 8 + elapsed / 26);
      setProgress(nextProgress);
    }, 60);

    return () => {
      window.clearInterval(timer);
    };
  }, []);

  return (
    <div className="loading-screen">
      <div className="loading-panel glass-panel">
        <span className="loading-kicker">Initializing Future Innovation Lab</span>
        <h2>Building a cinematic decision universe.</h2>
        <div className="loading-bar">
          <span style={{ transform: `scaleX(${progress / 100})` }} />
        </div>
        <div className="loading-meta">
          <span>{Math.round(progress)}%</span>
          <span>Rendering volumetric environment and story cues</span>
        </div>
      </div>
    </div>
  );
}

export default LoadingScreen;
