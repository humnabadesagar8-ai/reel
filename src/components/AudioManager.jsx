import { useEffect, useRef } from "react";

function AudioManager({ isMuted, onToggleMute }) {
  const audioContextRef = useRef(null);
  const masterGainRef = useRef(null);
  const startedRef = useRef(false);
  const oscillatorsRef = useRef([]);
  const lfoRef = useRef(null);

  useEffect(() => {
    let disposed = false;

    const startAudio = async () => {
      if (startedRef.current || disposed) {
        return;
      }

      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) {
        return;
      }

      const context = new AudioContextClass();
      if (context.state === "suspended") {
        await context.resume();
      }

      const masterGain = context.createGain();
      masterGain.gain.value = isMuted ? 0 : 0.045;
      masterGain.connect(context.destination);

      const frequencies = [164.81, 246.94, 329.63];
      const oscillators = frequencies.map((frequency, index) => {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.type = index === 1 ? "triangle" : "sine";
        oscillator.frequency.value = frequency;
        gain.gain.value = 0.014 + index * 0.006;
        oscillator.connect(gain);
        gain.connect(masterGain);
        oscillator.start();
        return { oscillator, gain };
      });

      const lfo = context.createOscillator();
      const lfoGain = context.createGain();
      lfo.frequency.value = 0.18;
      lfoGain.gain.value = 0.012;
      lfo.connect(lfoGain);
      lfoGain.connect(masterGain.gain);
      lfo.start();

      audioContextRef.current = context;
      masterGainRef.current = masterGain;
      oscillatorsRef.current = oscillators;
      lfoRef.current = { oscillator: lfo, gain: lfoGain };
      startedRef.current = true;
    };

    const handleUserActivation = () => {
      startAudio();
    };

    window.addEventListener("pointerdown", handleUserActivation, { once: true });
    window.addEventListener("keydown", handleUserActivation, { once: true });
    startAudio();

    return () => {
      disposed = true;
      window.removeEventListener("pointerdown", handleUserActivation);
      window.removeEventListener("keydown", handleUserActivation);

      oscillatorsRef.current.forEach(({ oscillator, gain }) => {
        oscillator.stop();
        oscillator.disconnect();
        gain.disconnect();
      });

      if (lfoRef.current) {
        lfoRef.current.oscillator.stop();
        lfoRef.current.oscillator.disconnect();
        lfoRef.current.gain.disconnect();
      }

      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  useEffect(() => {
    if (masterGainRef.current && audioContextRef.current) {
      const now = audioContextRef.current.currentTime;
      masterGainRef.current.gain.cancelScheduledValues(now);
      masterGainRef.current.gain.linearRampToValueAtTime(isMuted ? 0 : 0.045, now + 0.35);
    }
  }, [isMuted]);

  return (
    <button
      type="button"
      className="audio-toggle glass-panel"
      onClick={onToggleMute}
      aria-pressed={isMuted}
      aria-label={isMuted ? "Unmute background music" : "Mute background music"}
    >
      <span className="audio-dot" />
      {isMuted ? "Unmute Sound" : "Mute Sound"}
    </button>
  );
}

export default AudioManager;
