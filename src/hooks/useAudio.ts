"use client";

import { useRef, useState, useCallback } from "react";

export const useAudio = () => {
  const elRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);

  // Handlers are created once (lazy init) so the same function references
  // can be added AND removed from the audio element.
  const h = useRef<{
    onMeta: () => void;
    onTime: () => void;
    onEnded: () => void;
    onStart: () => void;
    onError: () => void;
  } | null>(null);

  if (!h.current) {
    h.current = {
      onMeta: () => {
        const el = elRef.current;
        if (el) { setDuration(el.duration); setIsLoading(false); }
      },
      onTime: () => {
        if (elRef.current) setCurrentTime(elRef.current.currentTime);
      },
      onEnded: () => setIsPlaying(false),
      onStart: () => setIsLoading(true),
      onError: () => setIsLoading(false),
    };
  }

  // Callback ref — React calls this with the DOM node when <audio> mounts/unmounts.
  // Using a callback ref (not useRef + useEffect) guarantees it fires even when the
  // element is conditionally rendered.
  const audioRef = useCallback((el: HTMLAudioElement | null) => {
    const { onMeta, onTime, onEnded, onStart, onError } = h.current!;

    if (elRef.current) {
      elRef.current.removeEventListener("loadedmetadata", onMeta);
      elRef.current.removeEventListener("timeupdate", onTime);
      elRef.current.removeEventListener("ended", onEnded);
      elRef.current.removeEventListener("loadstart", onStart);
      elRef.current.removeEventListener("error", onError);
    }

    elRef.current = el;

    if (el) {
      el.addEventListener("loadedmetadata", onMeta);
      el.addEventListener("timeupdate", onTime);
      el.addEventListener("ended", onEnded);
      el.addEventListener("loadstart", onStart);
      el.addEventListener("error", onError);
    }
  }, []); // stable — deps are all refs, never stale

  const togglePlay = useCallback(() => {
    const el = elRef.current;
    if (!el) return;
    if (el.paused) {
      el.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    } else {
      el.pause();
      setIsPlaying(false);
    }
  }, []);

  const seek = useCallback((time: number) => {
    const el = elRef.current;
    if (el) {
      el.currentTime = time;
      setCurrentTime(time);
    }
  }, []);

  const setAudioFile = useCallback((file: File) => {
    const el = elRef.current;
    if (!el) return;
    // Revoke previous blob URL to avoid memory leaks
    if (el.src?.startsWith("blob:")) URL.revokeObjectURL(el.src);
    el.src = URL.createObjectURL(file);
    el.load();
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setFileName(file.name.replace(/\.[^/.]+$/, ""));
  }, []);

  return {
    audioRef,      // pass as ref={audio.audioRef} on <audio>
    isPlaying,
    currentTime,
    duration,
    isLoading,
    fileName,
    togglePlay,
    seek,
    setAudioFile,
  };
};
