import { useEffect, useRef } from 'react';

// Plays a quiet looping tone across the whole app.
// Pass `paused` as true to stop the tone (for example, while music is playing).
export default function useBackgroundTone(paused = false) {
  const toneRef = useRef(null);
  const startedRef = useRef(false);
  const pausedRef = useRef(paused);

  // Create the audio once
  useEffect(() => {
    const tone = new Audio('/Sounds/background-tone.mp3');
    tone.loop = true;
    tone.volume = 0.15;
    toneRef.current = tone;

    function startTone() {
      if (pausedRef.current) return;

      tone
        .play()
        .then(() => {
          startedRef.current = true;
          window.removeEventListener('pointerdown', startTone);
          window.removeEventListener('keydown', startTone);
        })
        .catch(() => {
          // Not allowed yet; the next tap will try again
        });
    }

    window.addEventListener('pointerdown', startTone);
    window.addEventListener('keydown', startTone);

    return () => {
      window.removeEventListener('pointerdown', startTone);
      window.removeEventListener('keydown', startTone);
      tone.pause();
    };
  }, []);

  // Stop or resume the tone when `paused` changes
  useEffect(() => {
    pausedRef.current = paused;
    const tone = toneRef.current;
    if (!tone) return;

    if (paused) {
      tone.pause();
    } else if (startedRef.current) {
      tone.play().catch(() => {});
    }
  }, [paused]);
}