"use client";

import { useRef, useEffect } from "react";
import { LyricLine, Metadata } from "@/types";
import { formatTime, exportToLRC } from "@/utils/lrc";

interface LrcPreviewProps {
  lyrics: LyricLine[];
  metadata: Metadata;
  activeLyricId: string | null;
  selectedLyricId: string | null;
  mode: "lrc" | "karaoke";
  onJumpToTime: (time: number) => void;
}

export const LrcPreview: React.FC<LrcPreviewProps> = ({
  lyrics,
  metadata,
  activeLyricId,
  selectedLyricId,
  mode,
  onJumpToTime,
}) => {
  const activeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (mode === "karaoke" && activeRef.current) {
      activeRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [activeLyricId, mode]);

  if (mode === "lrc") {
    const lrcContent = exportToLRC(lyrics, metadata);
    const lrcLines = lrcContent.split("\n");

    // Build a map: lrc line index -> lyric id (for timestamp lines)
    const lyricLineMap: Record<number, string> = {};
    let lyricIdx = 0;
    const metaCount = [metadata.title, metadata.artist, metadata.album, metadata.editby].filter(Boolean).length;
    for (let i = metaCount; i < lrcLines.length; i++) {
      const lyric = lyrics.filter((l) => l.startTime !== null)[lyricIdx];
      if (lyric) {
        lyricLineMap[i] = lyric.id;
        lyricIdx++;
      }
    }

    return (
      <div className="flex flex-col h-full">
        <div className="px-3 py-2.5 border-b border-gray-800 flex items-center justify-between">
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
            Live .LRC File
          </span>
          {lrcContent && (
            <span className="text-xs text-gray-600">
              {lyrics.filter((l) => l.startTime !== null).length}/{lyrics.length} stamped
            </span>
          )}
        </div>

        {lrcContent ? (
          <div className="flex-1 overflow-y-auto p-3 font-mono text-xs leading-relaxed">
            {lrcLines.map((line, i) => {
              const lyricId = lyricLineMap[i];
              const isActive = lyricId === activeLyricId;
              const isSelected = lyricId === selectedLyricId;

              return (
                <div
                  key={i}
                  onClick={() => {
                    if (lyricId) {
                      const lyric = lyrics.find((l) => l.id === lyricId);
                      if (lyric?.startTime !== null && lyric?.startTime !== undefined) {
                        onJumpToTime(lyric.startTime);
                      }
                    }
                  }}
                  className={`px-2 py-0.5 rounded transition-colors ${
                    lyricId ? "cursor-pointer" : ""
                  } ${
                    isActive
                      ? "bg-indigo-900/60 text-indigo-200"
                      : isSelected
                      ? "bg-gray-700/50 text-gray-200"
                      : "text-gray-500 hover:text-gray-300"
                  }`}
                >
                  {line || " "}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-600 text-sm text-center px-4">
            <div>
              <p>LRC preview appears here</p>
              <p className="text-xs mt-1 text-gray-700">Add timestamps to lyrics to see output</p>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Karaoke mode
  const stampedLyrics = lyrics.filter((l) => l.startTime !== null);
  const activeIndex = stampedLyrics.findIndex((l) => l.id === activeLyricId);

  return (
    <div className="flex flex-col h-full">
      <div className="px-3 py-2.5 border-b border-gray-800">
        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
          Karaoke Preview
        </span>
      </div>

      {/* Song info */}
      {(metadata.title || metadata.artist) && (
        <div className="px-4 pt-4 pb-2 text-center">
          {metadata.title && <p className="text-sm font-semibold text-white">{metadata.title}</p>}
          {metadata.artist && <p className="text-xs text-gray-400">{metadata.artist}</p>}
        </div>
      )}

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1">
        {stampedLyrics.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-600 text-sm text-center">
            <div>
              <p>Karaoke preview</p>
              <p className="text-xs mt-1 text-gray-700">Plays here as you sync lyrics</p>
            </div>
          </div>
        ) : (
          stampedLyrics.map((lyric, i) => {
            const isActive = lyric.id === activeLyricId;
            const isPast = activeIndex >= 0 && i < activeIndex;

            return (
              <div
                key={lyric.id}
                ref={isActive ? activeRef : null}
                onClick={() => onJumpToTime(lyric.startTime!)}
                className={`text-center py-1.5 px-3 rounded-lg cursor-pointer transition-all duration-300 ${
                  isActive
                    ? "text-yellow-300 text-base font-bold scale-105"
                    : isPast
                    ? "text-gray-600 text-sm"
                    : "text-gray-400 text-sm hover:text-gray-200"
                }`}
              >
                {lyric.text}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
