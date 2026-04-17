import { useEffect, useRef } from "react";

function AudioManager({ isMuted, hasStarted, onToggleMute, onLevelChange }) {
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const masterGainRef = useRef(null);
  const pulseGainRef = useRef(null);
  const animationFrameRef = useRef(0);
  const sequenceRef = useRef(0);
  const startedRef = useRef(false);

  useEffect(() => {
    let disposed = false;
    let pulseTimer = 0;

    const bootScore = async () => {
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
        masterGain.gain.value = isMuted ? 0 : 0.045;

      const analyser = context.createAnalyser();
      analyser.fftSize = 256;

      masterGain.connect(analyser);
      analyser.connect(context.destination);

      const padFrequencies = [110, 164.81, 246.94];
      padFrequencies.forEach((frequency, index) => {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.type = index === 0 ? "sawtooth" : "triangle";
        oscillator.frequency.value = frequency;
        gain.gain.value = 0.008 + index * 0.004;
        oscillator.connect(gain);
        gain.connect(masterGain);
        oscillator.start();
      });

      const shimmerOscillator = context.createOscillator();
      const shimmerGain = context.createGain();
      shimmerOscillator.type = "sine";
      shimmerOscillator.frequency.value = 523.25;
      shimmerGain.gain.value = 0.003;
      shimmerOscillator.connect(shimmerGain);
      shimmerGain.connect(masterGain);
      shimmerOscillator.start();

      const lfo = context.createOscillator();
      const lfoGain = context.createGain();
      lfo.type = "sine";
      lfo.frequency.value = 0.11;
      lfoGain.gain.value = 0.015;
      lfo.connect(lfoGain);
      lfoGain.connect(masterGain.gain);
      lfo.start();

      const pulseOscillator = context.createOscillator();
      const pulseGain = context.createGain();
      pulseOscillator.type = "triangle";
      pulseOscillator.frequency.value = 55;
      pulseGain.gain.value = 0;
      pulseOscillator.connect(pulseGain);
      pulseGain.connect(masterGain);
      pulseOscillator.start();

      const data = new Uint8Array(analyser.frequencyBinCount);
      const sampleAudio = () => {
        analyser.getByteFrequencyData(data);
        const total = data.reduce((sum, value) => sum + value, 0);
        onLevelChange(total / data.length / 255);
        animationFrameRef.current = window.requestAnimationFrame(sampleAudio);
      };

      const pulseLoop = () => {
        const now = context.currentTime;
        const phrase = sequenceRef.current % 8;
        pulseOscillator.frequency.setValueAtTime(phrase < 4 ? 55 : 82.41, now);
        pulseGain.gain.cancelScheduledValues(now);
        pulseGain.gain.setValueAtTime(0, now);
        pulseGain.gain.linearRampToValueAtTime(0.03, now + 0.06);
        pulseGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.3);
        shimmerOscillator.frequency.setValueAtTime(phrase % 2 === 0 ? 523.25 : 659.25, now);
        sequenceRef.current += 1;
      };

      pulseLoop();
      pulseTimer = window.setInterval(pulseLoop, 1800);
      sampleAudio();

      audioContextRef.current = context;
      masterGainRef.current = masterGain;
      analyserRef.current = analyser;
      pulseGainRef.current = pulseGain;
      startedRef.current = true;
    };

    const activate = () => {
      bootScore();
    };

    if (hasStarted) {
      window.addEventListener("pointerdown", activate, { once: true });
      window.addEventListener("keydown", activate, { once: true });
      bootScore();
    }

    return () => {
      disposed = true;
      window.removeEventListener("pointerdown", activate);
      window.removeEventListener("keydown", activate);
      window.clearInterval(pulseTimer);
      window.cancelAnimationFrame(animationFrameRef.current);
      onLevelChange(0);

      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, [hasStarted, onLevelChange]);

  useEffect(() => {
    if (!audioContextRef.current || !masterGainRef.current) {
      return;
    }

    const now = audioContextRef.current.currentTime;
    masterGainRef.current.gain.cancelScheduledValues(now);
    masterGainRef.current.gain.linearRampToValueAtTime(isMuted ? 0 : 0.045, now + 0.4);
  }, [isMuted]);

  return (
    <button
      type="button"
      className="audio-toggle glass-panel"
      onClick={onToggleMute}
      aria-pressed={isMuted}
      aria-label={isMuted ? "Unmute soundtrack" : "Mute soundtrack"}
    >
      <span className="audio-dot" />
      {isMuted ? "Enable Score" : "Mute Score"}
    </button>
  );
}

export default AudioManager;
