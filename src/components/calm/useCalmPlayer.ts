import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';

import type { CalmSound } from '@/data/sounds';

const VOLUME = 0.6;

// One looping player for calm sounds. Tapping the playing sound pauses it;
// tapping another switches to it. Stops when the screen is left.
export function useCalmPlayer() {
  const playerRef = useRef<AudioPlayer | null>(null);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const fadeTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    // Plays even when an iPhone's ring switch is on silent, and mixes politely with other audio.
    setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'mixWithOthers' }).catch(() => {});
    return () => {
      // Free the player when the screen goes away.
      if (fadeTimer.current) clearInterval(fadeTimer.current);
      playerRef.current?.remove();
      playerRef.current = null;
    };
  }, []);

  // Created the first time a sound is tapped, then reused.
  const getPlayer = useCallback(() => {
    if (!playerRef.current) playerRef.current = createAudioPlayer(null);
    return playerRef.current;
  }, []);

  const clearFade = useCallback(() => {
    if (fadeTimer.current) clearInterval(fadeTimer.current);
    fadeTimer.current = null;
  }, []);

  const stop = useCallback(() => {
    clearFade();
    try {
      playerRef.current?.pause();
    } catch {
      // player already released
    }
    setCurrentId(null);
  }, [clearFade]);

  const toggle = useCallback(
    (sound: CalmSound) => {
      clearFade();
      if (currentId === sound.id) {
        stop();
        return;
      }
      const player = getPlayer();
      player.replace(sound.source);
      player.loop = true;
      player.volume = VOLUME;
      player.play();
      setCurrentId(sound.id);
    },
    [getPlayer, currentId, stop, clearFade]
  );

  // Gently lowers the volume over a few seconds, then stops (used by the sleep timer).
  const fadeOut = useCallback(
    (seconds = 6) => {
      clearFade();
      const player = playerRef.current;
      if (!player) return;
      const steps = seconds * 10;
      let i = 0;
      fadeTimer.current = setInterval(() => {
        i += 1;
        player.volume = Math.max(0, VOLUME * (1 - i / steps));
        if (i >= steps) stop();
      }, 100);
    },
    [stop, clearFade]
  );

  // Stop the music when leaving the screen.
  useFocusEffect(useCallback(() => () => stop(), [stop]));

  return { currentId, toggle, stop, fadeOut };
}
