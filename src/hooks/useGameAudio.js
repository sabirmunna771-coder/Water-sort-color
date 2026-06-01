import { useState, useEffect, useRef, useCallback } from 'react';
import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import * as Haptics from 'expo-haptics';

/**
 * useGameAudio
 *
 * Centralised audio + haptics controller using the modern expo-audio package.
 *
 * Key facts about expo-audio AudioPlayer:
 *  - player.loop, player.volume, player.muted are writable properties
 *  - player.play() / player.pause() — start / stop playback
 *  - player.seekTo(0) — rewind to start (use before replay since expo-audio
 *    does NOT auto-rewind on finish, unlike expo-av)
 *  - player.remove() — frees native resources (call on cleanup)
 *  - setAudioModeAsync({ playsInSilentMode: true }) — bypasses iOS silent switch
 */
export default function useGameAudio({ soundEnabled, hapticsEnabled }) {
  // Session-level mute (resets to false each app launch — intentional)
  const [isMuted, setIsMuted] = useState(false);

  // Keep latest prop values accessible in async / callback contexts
  const soundEnabledRef   = useRef(soundEnabled);
  const hapticsEnabledRef = useRef(hapticsEnabled);
  const isMutedRef        = useRef(false);

  useEffect(() => { soundEnabledRef.current  = soundEnabled;  }, [soundEnabled]);
  useEffect(() => { hapticsEnabledRef.current = hapticsEnabled; }, [hapticsEnabled]);
  useEffect(() => { isMutedRef.current = isMuted; }, [isMuted]);

  // expo-audio player refs — never stored in state to avoid render churn
  const bgPlayerRef    = useRef(null);
  const pourPlayerRef  = useRef(null);
  const errorPlayerRef = useRef(null);
  const winPlayerRef   = useRef(null);

  // ─── Initialise Audio Engine (once on mount) ────────────────────────────
  useEffect(() => {
    let cancelled = false;

    async function initAudio() {
      try {
        // Bypass iOS silent-mode hardware switch
        await setAudioModeAsync({
          playsInSilentMode: true,          // ← KEY for iOS silent switch bypass
          shouldPlayInBackground: false,
          interruptionMode: 'doNotMix',
        });

        if (cancelled) return;

        // Create all four players
        // createAudioPlayer() is the manual lifecycle variant — we call
        // player.remove() ourselves in the cleanup below.
        const bgPlayer    = createAudioPlayer(require('../../assets/sounds/bg-music.wav'));
        const pourPlayer  = createAudioPlayer(require('../../assets/sounds/pouring.mp3'));
        const errorPlayer = createAudioPlayer(require('../../assets/sounds/error.wav'));
        const winPlayer   = createAudioPlayer(require('../../assets/sounds/win.wav'));

        if (cancelled) {
          bgPlayer.remove();
          pourPlayer.remove();
          errorPlayer.remove();
          winPlayer.remove();
          return;
        }

        // Configure BGM: loop, soft volume
        bgPlayer.loop   = true;
        bgPlayer.volume = 0;               // start silent; apply state below

        bgPlayerRef.current    = bgPlayer;
        pourPlayerRef.current  = pourPlayer;
        errorPlayerRef.current = errorPlayer;
        winPlayerRef.current   = winPlayer;

        // Apply preferences that may have settled while we were loading
        const shouldPlay = soundEnabledRef.current && !isMutedRef.current;
        bgPlayer.volume = shouldPlay ? 0.3 : 0;
        if (shouldPlay) bgPlayer.play();

      } catch (err) {
        console.warn('[useGameAudio] Audio init error:', err);
      }
    }

    initAudio();

    return () => {
      cancelled = true;
      // Release native audio resources — critical to prevent memory leaks
      bgPlayerRef.current?.remove();
      pourPlayerRef.current?.remove();
      errorPlayerRef.current?.remove();
      winPlayerRef.current?.remove();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ─── React to soundEnabled / isMuted preference changes ─────────────────
  useEffect(() => {
    const bg = bgPlayerRef.current;
    if (!bg) return;                       // not loaded yet — initAudio handles it

    if (soundEnabled && !isMuted) {
      bg.volume = 0.3;
      bg.play();
    } else {
      bg.volume = 0;
      bg.pause();
    }
  }, [soundEnabled, isMuted]);

  // ─── SFX helpers — seekTo(0) then play() to replay from beginning ────────
  // expo-audio does NOT auto-rewind on finish, so we must seekTo(0) manually.

  const pourTimeoutRef = useRef(null);

  const playPourSound = useCallback(() => {
    if (hapticsEnabledRef.current) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    const p = pourPlayerRef.current;
    if (!soundEnabledRef.current || isMutedRef.current || !p) return;
    
    if (pourTimeoutRef.current) {
      clearTimeout(pourTimeoutRef.current);
    }
    
    p.seekTo(0);
    p.play();
    
    pourTimeoutRef.current = setTimeout(() => {
      p.pause();
    }, 1200);
  }, []);

  const playErrorSound = useCallback(() => {
    if (hapticsEnabledRef.current) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
    }
    const p = errorPlayerRef.current;
    if (!soundEnabledRef.current || isMutedRef.current || !p) return;
    p.seekTo(0);
    p.play();
  }, []);

  const playWinSound = useCallback(() => {
    if (hapticsEnabledRef.current) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    }
    const p = winPlayerRef.current;
    if (!soundEnabledRef.current || isMutedRef.current || !p) return;
    p.seekTo(0);
    p.play();
  }, []);

  // ─── Mute toggle ─────────────────────────────────────────────────────────
  const toggleMute = useCallback(() => {
    if (hapticsEnabledRef.current) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    }

    setIsMuted(prev => {
      const nextMuted = !prev;
      isMutedRef.current = nextMuted; // keep ref in sync immediately

      const bg = bgPlayerRef.current;
      if (!bg) return nextMuted;

      if (!nextMuted && soundEnabledRef.current) {
        bg.volume = 0.3;
        bg.play();
      } else {
        bg.volume = 0;
        bg.pause();
      }
      return nextMuted;
    });
  }, []);

  return { isMuted, toggleMute, playPourSound, playErrorSound, playWinSound };
}
