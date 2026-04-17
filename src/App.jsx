import { useState } from "react";
import Experience from "./components/Experience";
import UIOverlay from "./components/UIOverlay";
import AudioManager from "./components/AudioManager";

function App() {
  const [isMuted, setIsMuted] = useState(false);

  return (
    <div className="app-shell">
      <div className="ambient-chrome" aria-hidden="true">
        <div className="chrome-orb chrome-orb-left" />
        <div className="chrome-orb chrome-orb-right" />
        <div className="vignette-layer" />
      </div>
      <Experience />
      <UIOverlay />
      <AudioManager isMuted={isMuted} onToggleMute={() => setIsMuted((value) => !value)} />
    </div>
  );
}

export default App;
