import { useEffect, useRef } from "react";

function AudioManager({ hasStarted, isMuted, onLevelChange, onToggleMute }) {
  const audioContextRef = useRef(null);
  const masterGainRef = useRef(null);
  const analyserRef = useRef(null);
  const animationFrameRef = useRef(0);
  const loopIntervalRef = useRef(0);
  const startedRef = useRef(false);
  const voiceTriggeredRef = useRef(false);

  useEffect(() => {
    let disposed = false;

    const boot = async () => {
      if (disposed || startedRef.current || !hasStarted) {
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
      masterGain.gain.value = isMuted ? 0 : 0.055;

      const analyser = context.createAnalyser();
      analyser.fftSize = 128;
      masterGain.connect(analyser);
      analyser.connect(context.destination);

      const data = new Uint8Array(analyser.frequencyBinCount);

      const createDrone = (type, frequency, gainValue, detune = 0) => {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.type = type;
        oscillator.frequency.value = frequency;
        oscillator.detune.value = detune;
        gain.gain.value = gainValue;
        oscillator.connect(gain);
        gain.connect(masterGain);
        oscillator.start();
        return { oscillator, gain };
      };

      const layers = [
        createDrone("sine", 55, 0.018),
        createDrone("triangle", 110, 0.01, 4),
        createDrone("sawtooth", 220, 0.0035, -3)
      ];

      const shimmer = createDrone("triangle", 659.25, 0.0015);
      const pulse = createDrone("sine", 82.41, 0);

      const filter = context.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 950;

      layers.forEach((layer) => {
        layer.gain.disconnect();
        layer.gain.connect(filter);
      });
      shimmer.gain.disconnect();
      shimmer.gain.connect(filter);
      pulse.gain.disconnect();
      pulse.gain.connect(filter);
      filter.connect(masterGain);

      let step = 0;
      const phraseFrequencies = [82.41, 123.47, 164.81, 220];

      const runPhrase = () => {
        const now = context.currentTime;
        const phrase = phraseFrequencies[step % phraseFrequencies.length];
        pulse.oscillator.frequency.setValueAtTime(phrase, now);
        shimmer.oscillator.frequency.setValueAtTime(step % 2 === 0 ? 659.25 : 783.99, now);
        pulse.gain.gain.cancelScheduledValues(now);
        pulse.gain.gain.setValueAtTime(0.0001, now);
        pulse.gain.gain.linearRampToValueAtTime(0.045, now + 0.1);
        pulse.gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);
        step += 1;
      };

      const sample = () => {
        analyser.getByteFrequencyData(data);
        const total = data.reduce((sum, value) => sum + value, 0);
        onLevelChange(total / data.length / 255);
        animationFrameRef.current = window.requestAnimationFrame(sample);
      };

      loopIntervalRef.current = window.setInterval(runPhrase, 2400);
      runPhrase();
      sample();

      if (!voiceTriggeredRef.current && "speechSynthesis" in window) {
        const narration = new SpeechSynthesisUtterance(
          "NeuroSphere online. Mapping every decision into a new universe."
        );
        narration.rate = 0.95;
        narration.pitch = 0.9;
        narration.volume = isMuted ? 0 : 0.45;
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(narration);
        voiceTriggeredRef.current = true;
      }

      audioContextRef.current = context;
      masterGainRef.current = masterGain;
      analyserRef.current = analyser;
      startedRef.current = true;
    };

    const activate = () => {
      boot();
    };

    if (hasStarted) {
      window.addEventListener("pointerdown", activate, { once: true });
      window.addEventListener("keydown", activate, { once: true });
      boot();
    }

    return () => {
      disposed = true;
      window.removeEventListener("pointerdown", activate);
      window.removeEventListener("keydown", activate);
      window.clearInterval(loopIntervalRef.current);
      window.cancelAnimationFrame(animationFrameRef.current);
      onLevelChange(0);

      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }

      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, [hasStarted, isMuted, onLevelChange]);

  useEffect(() => {
    if (!masterGainRef.current || !audioContextRef.current) {
      return;
    }
    const now = audioContextRef.current.currentTime;
    masterGainRef.current.gain.cancelScheduledValues(now);
    masterGainRef.current.gain.linearRampToValueAtTime(isMuted ? 0 : 0.055, now + 0.35);
  }, [isMuted]);

  return (
    <button
      type="button"
      className="audio-toggle glass-panel"
      aria-pressed={isMuted}
      aria-label={isMuted ? "Unmute soundtrack" : "Mute soundtrack"}
      onClick={onToggleMute}
    >
      <span className="audio-toggle-dot" />
      {isMuted ? "Unmute Score" : "Mute Score"}
    </button>
  );
}

export default AudioManager;
