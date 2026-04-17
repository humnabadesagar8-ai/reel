import { useMemo, useState } from "react";
import Experience from "./components/Experience";
import UIOverlay from "./components/UIOverlay";
import AudioManager from "./components/AudioManager";
import LoadingScreen from "./components/LoadingScreen";

function App() {
  const [isMuted, setIsMuted] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [activeSection, setActiveSection] = useState("hero");
  const [interactionPulse, setInteractionPulse] = useState(0);
  const [audioLevel, setAudioLevel] = useState(0);

  const cinematicState = useMemo(
    () => ({
      isLoaded,
      hasStarted,
      activeSection,
      interactionPulse,
      audioLevel
    }),
    [isLoaded, hasStarted, activeSection, interactionPulse, audioLevel]
  );

  const triggerPulse = () => {
    setInteractionPulse((value) => value + 1);
  };

  const handleStart = () => {
    setHasStarted(true);
    triggerPulse();
  };

  return (
    <div className="app-shell">
      <div className="ambient-chrome" aria-hidden="true">
        <div className="chrome-orb chrome-orb-left" />
        <div className="chrome-orb chrome-orb-right" />
        <div className="vignette-layer" />
      </div>

      {!isLoaded ? <LoadingScreen /> : null}

      <Experience cinematicState={cinematicState} onLoaded={() => setIsLoaded(true)} />

      <UIOverlay
        hasStarted={hasStarted}
        activeSection={activeSection}
        audioLevel={audioLevel}
        onStart={handleStart}
        onSectionChange={setActiveSection}
        onPulse={triggerPulse}
      />

      <AudioManager
        isMuted={isMuted}
        hasStarted={hasStarted}
        onToggleMute={() => setIsMuted((value) => !value)}
        onLevelChange={setAudioLevel}
      />
    </div>
  );
}

export default App;
