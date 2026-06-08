"use client";

import { useState, useCallback, useRef } from "react";
import { LyricLine, Metadata } from "@/types";
import { parseLRC } from "@/utils/lrc";

export const useLyrics = () => {
  const [lyrics, setLyrics] = useState<LyricLine[]>([]);
  const [activeLyricId, setActiveLyricId] = useState<string | null>(null);
  const [selectedLyricId, setSelectedLyricId] = useState<string | null>(null);
  const [metadata, setMetadata] = useState<Metadata>({
    title: "",
    artist: "",
    album: "",
    editby: "",
  });
  const snapshotRef = useRef<LyricLine[]>([]);

  const splitLyrics = useCallback((text: string) => {
    const lines = text
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => l.length > 0);

    const newLyrics: LyricLine[] = lines.map((t, i) => ({
      id: `${Date.now()}-${i}`,
      text: t,
      startTime: null,
    }));

    snapshotRef.current = newLyrics;
    setLyrics(newLyrics);
    setActiveLyricId(null);
    setSelectedLyricId(newLyrics[0]?.id ?? null);
  }, []);

  const importLRC = useCallback((content: string) => {
    const { lyrics: parsed, metadata: parsedMeta } = parseLRC(content);
    const newLyrics: LyricLine[] = parsed.map((l, i) => ({
      id: `${Date.now()}-${i}`,
      text: l.text,
      startTime: l.startTime,
    }));
    snapshotRef.current = newLyrics.map((l) => ({ ...l, startTime: null }));
    setLyrics(newLyrics);
    setMetadata((m) => ({ ...m, ...parsedMeta }));
    setActiveLyricId(null);
    setSelectedLyricId(newLyrics[0]?.id ?? null);
  }, []);

  const stampAndAdvance = useCallback((lyricId: string, time: number) => {
    setLyrics((prev) => {
      const idx = prev.findIndex((l) => l.id === lyricId);
      const updated = prev.map((l) =>
        l.id === lyricId ? { ...l, startTime: time } : l
      );
      const next = updated[idx + 1];
      if (next) setSelectedLyricId(next.id);
      return updated;
    });
  }, []);

  const updateTimestamp = useCallback((lyricId: string, time: number) => {
    setLyrics((prev) =>
      prev.map((l) => (l.id === lyricId ? { ...l, startTime: time } : l))
    );
  }, []);

  const deleteLyric = useCallback((lyricId: string) => {
    setLyrics((prev) => prev.filter((l) => l.id !== lyricId));
    setActiveLyricId((a) => (a === lyricId ? null : a));
    setSelectedLyricId((s) => (s === lyricId ? null : s));
  }, []);

  const editLyricText = useCallback((lyricId: string, text: string) => {
    setLyrics((prev) =>
      prev.map((l) => (l.id === lyricId ? { ...l, text } : l))
    );
  }, []);

  const selectLyric = useCallback((id: string) => {
    setSelectedLyricId(id);
  }, []);

  const updateActiveLyric = useCallback(
    (currentTime: number) => {
      const withTime = lyrics.filter((l) => l.startTime !== null);
      let active: string | null = null;

      for (let i = 0; i < withTime.length; i++) {
        const cur = withTime[i];
        const nxt = withTime[i + 1];
        if (
          cur.startTime !== null &&
          currentTime >= cur.startTime &&
          (!nxt || nxt.startTime === null || currentTime < nxt.startTime)
        ) {
          active = cur.id;
          break;
        }
      }

      setActiveLyricId(active);
    },
    [lyrics]
  );

  const clearTimestamps = useCallback(() => {
    setLyrics(snapshotRef.current.map((l) => ({ ...l })));
    setActiveLyricId(null);
    setSelectedLyricId(snapshotRef.current[0]?.id ?? null);
  }, []);

  const clearAll = useCallback(() => {
    setLyrics([]);
    snapshotRef.current = [];
    setActiveLyricId(null);
    setSelectedLyricId(null);
  }, []);

  const applyOffset = useCallback((offsetMs: number) => {
    const offset = offsetMs / 1000;
    setLyrics((prev) =>
      prev.map((l) => ({
        ...l,
        startTime:
          l.startTime !== null ? Math.max(0, l.startTime + offset) : null,
      }))
    );
  }, []);

  return {
    lyrics,
    activeLyricId,
    selectedLyricId,
    metadata,
    setMetadata,
    splitLyrics,
    importLRC,
    stampAndAdvance,
    updateTimestamp,
    deleteLyric,
    editLyricText,
    selectLyric,
    updateActiveLyric,
    clearTimestamps,
    clearAll,
    applyOffset,
  };
};
