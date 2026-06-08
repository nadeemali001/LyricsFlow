"use client";

import { useEffect, useState, useCallback } from "react";
import { useAudio } from "@/hooks/useAudio";
import { useLyrics } from "@/hooks/useLyrics";
import { LyricsTable } from "@/components/LyricsTable";
import { MusicPlayer } from "@/components/MusicPlayer";
import { LyricsInputModal } from "@/components/LyricsInputModal";
import { LrcPreview } from "@/components/LrcPreview";
import { exportToLRC, downloadLRC } from "@/utils/lrc";

type PreviewMode = "lrc" | "karaoke";

export default function Home() {
  const audio = useAudio();
  const lyrics = useLyrics();
  const [showLyricsModal, setShowLyricsModal] = useState(false);
  const [showMetadata, setShowMetadata] = useState(false);
  const [previewMode, setPreviewMode] = useState<PreviewMode>("lrc");
  const [showOffsetModal, setShowOffsetModal] = useState(false);
  const [offsetValue, setOffsetValue] = useState("");

  // Sync active lyric with playback position
  useEffect(() => {
    if (audio.duration > 0) {
      lyrics.updateActiveLyric(audio.currentTime);
    }
  }, [audio.currentTime, audio.duration, lyrics]);

  // Global keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;

      if (e.code === "Space") {
        e.preventDefault();
        audio.togglePlay();
      }
      if (e.code === "Enter") {
        e.preventDefault();
        const id = lyrics.selectedLyricId ?? lyrics.activeLyricId;
        if (id) lyrics.stampAndAdvance(id, audio.currentTime);
      }
      if (e.code === "ArrowDown") {
        e.preventDefault();
        const idx = lyrics.lyrics.findIndex((l) => l.id === lyrics.selectedLyricId);
        const next = lyrics.lyrics[idx + 1];
        if (next) lyrics.selectLyric(next.id);
      }
      if (e.code === "ArrowUp") {
        e.preventDefault();
        const idx = lyrics.lyrics.findIndex((l) => l.id === lyrics.selectedLyricId);
        const prev = lyrics.lyrics[idx - 1];
        if (prev) lyrics.selectLyric(prev.id);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [audio, lyrics]);

  const handleExport = useCallback(() => {
    const content = exportToLRC(lyrics.lyrics, lyrics.metadata);
    downloadLRC(content, `${lyrics.metadata.title || audio.fileName || "lyrics"}.lrc`);
  }, [lyrics.lyrics, lyrics.metadata, audio.fileName]);

  const hasTimestamps = lyrics.lyrics.some((l) => l.startTime !== null);

  return (
    <div className="flex flex-col h-screen bg-gray-950 overflow-hidden">

      {/* ── 1. Music Player (top) ── */}
      <MusicPlayer
        audioRef={audio.audioRef}
        isPlaying={audio.isPlaying}
        currentTime={audio.currentTime}
        duration={audio.duration}
        isLoading={audio.isLoading}
        fileName={audio.fileName}
        songTitle={lyrics.metadata.title}
        songArtist={lyrics.metadata.artist}
        onTogglePlay={audio.togglePlay}
        onSeek={audio.seek}
        onAudioFileSelect={audio.setAudioFile}
      />

      {/* ── 2. Toolbar ── */}
      <div className="flex-shrink-0 border-b border-gray-800 bg-gray-900/80">
        <div className="flex items-center gap-2 px-4 py-2 flex-wrap">
          {/* Logo */}
          <div className="flex items-center gap-1.5 mr-2">
            <div className="w-6 h-6 rounded-md bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <svg className="w-3.5 h-3.5 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 3v9.28c-1.657 0-3-1.343-3-3s1.343-3 3-3V3zm6 0v6.28c-2.763 0-5 2.237-5 5s2.237 5 5 5v2c-3.866 0-7-3.134-7-7s3.134-7 7-7V3z" />
              </svg>
            </div>
            <span className="text-xs font-bold text-white">LyricsFlow</span>
          </div>

          <div className="w-px h-4 bg-gray-700" />

          {/* Paste Lyrics */}
          <button
            onClick={() => setShowLyricsModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white text-xs font-medium transition-colors border border-gray-700"
          >
            <svg className="w-3.5 h-3.5 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            {lyrics.lyrics.length > 0 ? `Lyrics (${lyrics.lyrics.length})` : "Paste Lyrics"}
          </button>

          {/* Metadata */}
          <button
            onClick={() => setShowMetadata((v) => !v)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border ${
              showMetadata
                ? "bg-indigo-900/50 border-indigo-700 text-indigo-300"
                : "bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white border-gray-700"
            }`}
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A2 2 0 013 12V7a2 2 0 012-2z" />
            </svg>
            Metadata
          </button>

          <div className="w-px h-4 bg-gray-700" />

          {/* Stamp button */}
          <button
            onClick={() => {
              const id = lyrics.selectedLyricId ?? lyrics.activeLyricId;
              if (id) lyrics.stampAndAdvance(id, audio.currentTime);
            }}
            disabled={!lyrics.lyrics.length}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-semibold transition-colors"
          >
            <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" />
              <path d="M12 6v6l4 2" stroke="currentColor" strokeWidth="2" fill="none" />
            </svg>
            Stamp Line
            <kbd className="text-[10px] opacity-60 font-mono bg-indigo-800 px-1 rounded">↵</kbd>
          </button>

          {/* Set Offset */}
          <button
            onClick={() => setShowOffsetModal(true)}
            disabled={!hasTimestamps}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed text-gray-300 hover:text-white text-xs font-medium transition-colors border border-gray-700"
          >
            <svg className="w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Offset
          </button>

          {/* Restore */}
          <button
            onClick={lyrics.clearTimestamps}
            disabled={!hasTimestamps}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed text-gray-300 hover:text-white text-xs font-medium transition-colors border border-gray-700"
          >
            <svg className="w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Restore
          </button>

          {/* Export */}
          <button
            onClick={handleExport}
            disabled={!hasTimestamps}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-semibold transition-colors ml-auto"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Export .LRC
          </button>
        </div>

        {/* Metadata panel */}
        {showMetadata && (
          <div className="border-t border-gray-800 px-4 py-3 flex flex-wrap gap-3 bg-gray-900/50">
            {(
              [
                { label: "Title [ti:]", key: "title" as const, placeholder: "Song title" },
                { label: "Artist [ar:]", key: "artist" as const, placeholder: "Artist name" },
                { label: "Album [al:]", key: "album" as const, placeholder: "Album name" },
                { label: "Edit by [by:]", key: "editby" as const, placeholder: "Editor name" },
              ] as const
            ).map(({ label, key, placeholder }) => (
              <div key={key} className="flex items-center gap-2">
                <label className="text-xs text-gray-500 whitespace-nowrap">{label}</label>
                <input
                  type="text"
                  value={lyrics.metadata[key]}
                  onChange={(e) =>
                    lyrics.setMetadata({ ...lyrics.metadata, [key]: e.target.value })
                  }
                  placeholder={placeholder}
                  className="w-36 px-2 py-1 rounded text-xs bg-gray-800 border border-gray-700 text-gray-200 placeholder-gray-600 focus:border-indigo-500 focus:outline-none"
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── 3. Main Content ── */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left: Lyrics table */}
        <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
          <LyricsTable
            lyrics={lyrics.lyrics}
            activeLyricId={lyrics.activeLyricId}
            selectedLyricId={lyrics.selectedLyricId}
            currentTime={audio.currentTime}
            onStamp={lyrics.stampAndAdvance}
            onUpdateTimestamp={lyrics.updateTimestamp}
            onDeleteLyric={lyrics.deleteLyric}
            onEditLyricText={lyrics.editLyricText}
            onSelectLyric={lyrics.selectLyric}
            onJumpToTime={audio.seek}
          />
        </div>

        {/* Right: Preview panel */}
        <div className="w-64 border-l border-gray-800 flex flex-col overflow-hidden bg-gray-900/30">
          <div className="flex border-b border-gray-800 flex-shrink-0">
            <button
              onClick={() => setPreviewMode("lrc")}
              className={`flex-1 py-2 text-xs font-medium transition-colors ${
                previewMode === "lrc"
                  ? "text-indigo-400 bg-indigo-950/40 border-b-2 border-indigo-500"
                  : "text-gray-500 hover:text-gray-300"
              }`}
            >
              LRC Preview
            </button>
            <button
              onClick={() => setPreviewMode("karaoke")}
              className={`flex-1 py-2 text-xs font-medium transition-colors ${
                previewMode === "karaoke"
                  ? "text-indigo-400 bg-indigo-950/40 border-b-2 border-indigo-500"
                  : "text-gray-500 hover:text-gray-300"
              }`}
            >
              Karaoke
            </button>
          </div>
          <div className="flex-1 overflow-hidden">
            <LrcPreview
              lyrics={lyrics.lyrics}
              metadata={lyrics.metadata}
              activeLyricId={lyrics.activeLyricId}
              selectedLyricId={lyrics.selectedLyricId}
              mode={previewMode}
              onJumpToTime={audio.seek}
            />
          </div>
        </div>
      </div>

      {/* ── Modals ── */}
      <LyricsInputModal
        isOpen={showLyricsModal}
        onClose={() => setShowLyricsModal(false)}
        onSubmitText={lyrics.splitLyrics}
        onSubmitLRCFile={lyrics.importLRC}
      />

      {showOffsetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" onClick={() => setShowOffsetModal(false)}>
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
          <div
            className="relative bg-gray-900 border border-gray-700 rounded-xl shadow-2xl p-6 w-80"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-semibold text-white mb-2">Set Global Offset</h3>
            <p className="text-xs text-gray-400 mb-3">
              Shift all timestamps (ms). Negative = earlier, positive = later.
            </p>
            <input
              autoFocus
              type="number"
              value={offsetValue}
              onChange={(e) => setOffsetValue(e.target.value)}
              placeholder="e.g. -500 or 200"
              className="w-full px-3 py-2 rounded-lg bg-gray-800 border border-gray-700 text-white text-sm focus:border-indigo-500 focus:outline-none"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  const v = parseFloat(offsetValue);
                  if (!isNaN(v)) lyrics.applyOffset(v);
                  setShowOffsetModal(false);
                  setOffsetValue("");
                }
              }}
            />
            <div className="flex justify-end gap-3 mt-4">
              <button
                onClick={() => { setShowOffsetModal(false); setOffsetValue(""); }}
                className="px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  const v = parseFloat(offsetValue);
                  if (!isNaN(v)) lyrics.applyOffset(v);
                  setShowOffsetModal(false);
                  setOffsetValue("");
                }}
                className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition-colors"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
