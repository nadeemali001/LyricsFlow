"use client";

import { useRef, useEffect, useState } from "react";
import { LyricLine } from "@/types";
import { formatTime } from "@/utils/lrc";

interface LyricsTableProps {
  lyrics: LyricLine[];
  activeLyricId: string | null;
  selectedLyricId: string | null;
  currentTime: number;
  onStamp: (lyricId: string, time: number) => void;
  onUpdateTimestamp: (lyricId: string, time: number) => void;
  onDeleteLyric: (lyricId: string) => void;
  onEditLyricText: (lyricId: string, text: string) => void;
  onSelectLyric: (lyricId: string) => void;
  onJumpToTime: (time: number) => void;
}

export const LyricsTable: React.FC<LyricsTableProps> = ({
  lyrics,
  activeLyricId,
  selectedLyricId,
  currentTime,
  onStamp,
  onUpdateTimestamp,
  onDeleteLyric,
  onEditLyricText,
  onSelectLyric,
  onJumpToTime,
}) => {
  const activeRef = useRef<HTMLTableRowElement>(null);
  const selectedRef = useRef<HTMLTableRowElement>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");

  useEffect(() => {
    if (activeRef.current) {
      activeRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [activeLyricId]);

  const startEdit = (lyric: LyricLine, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(lyric.id);
    setEditText(lyric.text);
  };

  const commitEdit = (lyricId: string) => {
    if (editText.trim()) {
      onEditLyricText(lyricId, editText.trim());
    }
    setEditingId(null);
  };

  if (lyrics.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center text-gray-500">
          <svg className="w-12 h-12 mx-auto mb-3 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
          </svg>
          <p className="text-sm font-medium">No lyrics yet</p>
          <p className="text-xs text-gray-600 mt-1">Click "Paste Lyrics" above to get started</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto">
      <table className="w-full border-collapse">
        <thead className="sticky top-0 z-10">
          <tr className="bg-gray-900 border-b border-gray-800 text-xs text-gray-500 uppercase tracking-wider">
            <th className="w-10 px-3 py-2 text-right">#</th>
            <th className="w-28 px-3 py-2 text-center">Timestamp</th>
            <th className="px-3 py-2 text-left">Lyrics</th>
            <th className="w-16 px-3 py-2" />
          </tr>
        </thead>
        <tbody>
          {lyrics.map((lyric, index) => {
            const isActive = activeLyricId === lyric.id;
            const isSelected = selectedLyricId === lyric.id;

            return (
              <tr
                key={lyric.id}
                ref={isActive ? activeRef : isSelected ? selectedRef : null}
                onClick={() => onSelectLyric(lyric.id)}
                className={`group border-b border-gray-800/60 cursor-pointer transition-colors ${
                  isActive
                    ? "bg-indigo-950/60 border-b-indigo-800"
                    : isSelected
                    ? "bg-gray-800/70"
                    : "hover:bg-gray-800/30"
                }`}
              >
                {/* Line number */}
                <td className="w-10 px-3 py-2.5 text-right text-xs font-mono text-gray-600 select-none">
                  {index + 1}
                </td>

                {/* Timestamp */}
                <td className="w-28 px-3 py-2.5 text-center">
                  {lyric.startTime !== null ? (
                    <div className="flex items-center justify-center gap-1">
                      {/* Click → jump to that time */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onJumpToTime(lyric.startTime!);
                        }}
                        title="Jump to this time"
                        className={`px-2 py-0.5 rounded text-xs font-mono transition-colors ${
                          isActive
                            ? "bg-indigo-600 text-white"
                            : "bg-green-900/60 text-green-300 hover:bg-green-800/60"
                        }`}
                      >
                        {formatTime(lyric.startTime)}
                      </button>
                      {/* Re-stamp button — visible on row hover */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onStamp(lyric.id, currentTime);
                        }}
                        title="Re-stamp to current time"
                        className="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:bg-indigo-700 text-gray-500 hover:text-white transition-all"
                      >
                        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M12 2C6.486 2 2 6.486 2 12s4.486 10 10 10 10-4.486 10-10S17.514 2 12 2zm0 18c-4.411 0-8-3.589-8-8s3.589-8 8-8 8 3.589 8 8-3.589 8-8 8z"/>
                          <path d="M13 7h-2v5.414l3.293 3.293 1.414-1.414L13 11.586z"/>
                        </svg>
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onStamp(lyric.id, currentTime);
                      }}
                      className="px-2 py-0.5 rounded bg-gray-700/80 hover:bg-indigo-700 text-gray-400 hover:text-white text-xs font-medium transition-colors"
                    >
                      + stamp
                    </button>
                  )}
                </td>

                {/* Lyric text */}
                <td
                  className="px-3 py-2.5 text-sm"
                  onDoubleClick={(e) => startEdit(lyric, e)}
                >
                  {editingId === lyric.id ? (
                    <input
                      autoFocus
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      onBlur={() => commitEdit(lyric.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") commitEdit(lyric.id);
                        if (e.key === "Escape") setEditingId(null);
                        e.stopPropagation();
                      }}
                      onClick={(e) => e.stopPropagation()}
                      className="w-full bg-gray-700 text-white px-2 py-0.5 rounded focus:outline-none focus:ring-1 focus:ring-indigo-500 text-sm"
                    />
                  ) : (
                    <span
                      className={`break-words ${
                        isActive ? "text-white font-medium" : "text-gray-300"
                      }`}
                    >
                      {lyric.text}
                    </span>
                  )}
                </td>

                {/* Actions */}
                <td className="w-16 px-3 py-2.5">
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity justify-end">
                    <button
                      onClick={(e) => startEdit(lyric, e)}
                      className="p-1 rounded hover:bg-gray-600 text-gray-500 hover:text-gray-200 transition-colors"
                      title="Edit (or double-click)"
                    >
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteLyric(lyric.id);
                      }}
                      className="p-1 rounded hover:bg-red-900/50 text-gray-500 hover:text-red-400 transition-colors"
                      title="Delete"
                    >
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
