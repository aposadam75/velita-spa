import { useEffect, useRef, useState } from 'react';
import MagneticAuroraButton from './MagneticAuroraButton';

// Villancico navideño suave en compás 3/4 (Re mayor), estilo tiple/arpa andina colombiana
const NOTES = {
  D3: 146.83, A3: 220.0, B3: 246.94, Cs4: 277.18,
  D4: 293.66, E4: 329.63, Fs4: 369.99, G4: 392.0,
  A4: 440.0, B4: 493.88, Cs5: 554.37, D5: 587.33,
};

const MELODY = [
  ['Fs4', 0], ['A4', 1.5], ['D5', 2],
  ['Cs5', 3], ['B4', 4.5], ['A4', 5],
  ['B4', 6], ['A4', 7.5], ['Fs4', 8],
  ['G4', 9], ['E4', 11],
  ['Fs4', 12], ['G4', 13.5], ['A4', 14],
  ['B4', 15], ['D5', 16.5], ['B4', 17],
  ['A4', 18], ['G4', 19.5], ['E4', 20],
  ['Fs4', 21],
  ['B4', 24], ['Cs5', 25.5], ['D5', 26],
  ['A4', 27], ['B4', 28.5], ['A4', 29],
  ['G4', 30], ['Fs4', 31.5], ['E4', 32],
  ['A4', 33], ['G4', 35],
  ['Fs4', 36], ['A4', 37.5], ['D5', 38],
  ['B4', 39], ['A4', 40.5], ['G4', 41],
  ['Fs4', 42], ['E4', 43.5], ['E4', 44],
  ['D4', 45],
];

const CHORDS = [
  ['D3', 'A3', 'Fs4'], ['A3', 'E4', 'Cs4'], ['B3', 'Fs4', 'D4'], ['G4', 'B3', 'D4'],
  ['D3', 'A3', 'Fs4'], ['G4', 'B3', 'D4'], ['A3', 'E4', 'Cs4'], ['D3', 'A3', 'Fs4'],
  ['G4', 'B3', 'D4'], ['D3', 'A3', 'Fs4'], ['E4', 'B3', 'G4'], ['A3', 'E4', 'Cs4'],
  ['D3', 'A3', 'Fs4'], ['G4', 'B3', 'D4'], ['A3', 'E4', 'Cs4'], ['D3', 'A3', 'Fs4'],
];

const BEAT_SEC = 60 / 96; // 96 BPM
const LOOP_BEATS = 48;

export default function ChristmasMusicPlayer() {
  const [playing, setPlaying] = useState(false);
  const ctxRef = useRef(null);
  const timerRef = useRef(null);

  const playNote = (ctx, freq, time, gainVal = 0.08, dur = 1.1) => {
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, time);

    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.18, time);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(gainVal, time + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    osc.connect(gain);
    osc2.connect(g2);
    g2.connect(gain);
    gain.connect(ctx.destination);

    osc.start(time);
    osc2.start(time);
    osc.stop(time + dur + 0.05);
    osc2.stop(time + dur + 0.05);
  };

  const scheduleLoop = (ctx) => {
    const start = ctx.currentTime + 0.05;
    MELODY.forEach(([note, beat]) => {
      playNote(ctx, NOTES[note], start + beat * BEAT_SEC, 0.04, 1.25);
    });
    CHORDS.forEach(([n1, n2, n3], bar) => {
      const b0 = bar * 3;
      playNote(ctx, NOTES[n1], start + b0 * BEAT_SEC, 0.02, 1.3);
      playNote(ctx, NOTES[n2], start + (b0 + 1) * BEAT_SEC, 0.014, 0.9);
      playNote(ctx, NOTES[n3], start + (b0 + 2) * BEAT_SEC, 0.014, 0.9);
    });
  };

  const stopMusic = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (ctxRef.current) {
      ctxRef.current.close().catch(() => {});
      ctxRef.current = null;
    }
    setPlaying(false);
  };

  const startMusic = () => {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    stopMusic();
    const ctx = new AudioCtx();
    ctxRef.current = ctx;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    scheduleLoop(ctx);
    timerRef.current = setInterval(() => {
      if (ctxRef.current && ctxRef.current.state === 'running') {
        scheduleLoop(ctxRef.current);
      }
    }, LOOP_BEATS * BEAT_SEC * 1000);
    setPlaying(true);
  };

  useEffect(() => () => stopMusic(), []);

  const handleToggle = () => {
    if (playing) {
      stopMusic();
    } else {
      startMusic();
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        right: '1.25rem',
        bottom: '1.25rem',
        zIndex: 900,
      }}
    >
      <MagneticAuroraButton
        id="btn-bg-music"
        variant="nav"
        className="aurora-btn--mini"
        delayMs={0}
        onClick={handleToggle}
      >
        {playing ? '🎵 ON' : '▶ Música'}
      </MagneticAuroraButton>
    </div>
  );
}
