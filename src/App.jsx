import { useState } from "react";
import Experience from "./components/Experience";
import UIOverlay from "./components/UIOverlay";
import AudioManager from "./components/AudioManager";
import LoadingScreen from "./components/LoadingScreen";

function App() {
  const [isMuted, setIsMuted] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [activeSection, setActiveSection] = useState("intro");
  const [audioLevel, setAudioLevel] = useState(0);
  const [selectedNode, setSelectedNode] = useState("origin");
  const [interactionPulse, setInteractionPulse] = useState(0);

  const handleStart = () => {
    setHasStarted(true);
    setInteractionPulse((value) => value + 1);
    window.requestAnimationFrame(() => {
      document.getElementById("problem")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const handleNodeSelect = (nodeId) => {
    setSelectedNode(nodeId);
    setInteractionPulse((value) => value + 1);
  };

  return (
    <div className="app-shell">
      <div className="background-chrome" aria-hidden="true">
        <div className="background-gradient background-gradient-a" />
        <div className="background-gradient background-gradient-b" />
        <div className="background-grid" />
        <div className="background-vignette" />
      </div>

      {!isLoaded ? <LoadingScreen /> : null}

      <Experience
        activeSection={activeSection}
        audioLevel={audioLevel}
        hasStarted={hasStarted}
        interactionPulse={interactionPulse}
        selectedNode={selectedNode}
        onLoaded={() => setIsLoaded(true)}
        onNodeSelect={handleNodeSelect}
      />

      <UIOverlay
        activeSection={activeSection}
        audioLevel={audioLevel}
        hasStarted={hasStarted}
        selectedNode={selectedNode}
        onActivatePulse={() => setInteractionPulse((value) => value + 1)}
        onNodeSelect={handleNodeSelect}
        onSectionChange={setActiveSection}
        onStart={handleStart}
      />

      <AudioManager
        hasStarted={hasStarted}
        isMuted={isMuted}
        onLevelChange={setAudioLevel}
        onToggleMute={() => setIsMuted((value) => !value)}
      />
    </div>
  );
}

export default App;
