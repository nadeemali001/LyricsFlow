"use client";

import { useState, useCallback, useRef } from "react";
import { formatTime } from "@/utils/lrc";

interface MusicPlayerProps {
  audioRef: (el: HTMLAudioElement | null) => void;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  isLoading: boolean;
  fileName: string | null;
  songTitle: string;
  songArtist: string;
  onTogglePlay: () => void;
  onSeek: (time: number) => void;
  onAudioFileSelect: (file: File) => void;
}

export const MusicPlayer: React.FC<MusicPlayerProps> = ({
  audioRef: externalAudioRef,
  isPlaying,
  currentTime,
  duration,
  isLoading,
  fileName,
  songTitle,
  songArtist,
  onTogglePlay,
  onSeek,
  onAudioFileSelect,
}) => {
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const localElRef = useRef<HTMLAudioElement | null>(null);

  // Combined ref: forwards to both useAudio's callback ref and local ref for volume
  const combinedRef = useCallback((el: HTMLAudioElement | null) => {
    localElRef.current = el;
    externalAudioRef(el);
  }, [externalAudioRef]);

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;
  const displayTitle = songTitle || fileName || "No audio loaded";
  const displayArtist = songArtist || (fileName ? "Unknown Artist" : "");

  const handleVolumeChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const v = Number(e.target.value);
      setVolume(v);
      setIsMuted(v === 0);
      if (localElRef.current) localElRef.current.volume = v;
    },
    []
  );

  const toggleMute = useCallback(() => {
    const el = localElRef.current;
    if (!el) return;
    if (isMuted) {
      el.volume = volume || 0.8;
      setIsMuted(false);
    } else {
      el.volume = 0;
      setIsMuted(true);
    }
  }, [isMuted, volume]);

  const skipBack = useCallback(() => {
    onSeek(Math.max(0, currentTime - 10));
  }, [currentTime, onSeek]);

  const skipForward = useCallback(() => {
    onSeek(Math.min(duration, currentTime + 10));
  }, [currentTime, duration, onSeek]);

  return (
    <div className="flex-shrink-0 bg-gray-900 border-b border-gray-800">
      {/* Hidden audio element — combinedRef attaches to both useAudio and local volume control */}
      <audio ref={combinedRef} />

      <div className="flex items-center gap-4 px-4 py-3">
        {/* ── Album Art ── */}
        <label className="flex-shrink-0 cursor-pointer group relative" title="Import audio file">
          <div
            className={`w-14 h-14 rounded-lg flex items-center justify-center overflow-hidden relative ${
              fileName
                ? "bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600"
                : "bg-gray-800 border-2 border-dashed border-gray-700 hover:border-indigo-500"
            } transition-all`}
          >
            {isPlaying && (
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 animate-pulse opacity-70 rounded-lg" />
            )}
            {fileName ? (
              <svg
                className="w-6 h-6 text-white relative z-10"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M12 3v9.28c-1.657 0-3-1.343-3-3s1.343-3 3-3V3zm6 0v6.28c-2.763 0-5 2.237-5 5s2.237 5 5 5v2c-3.866 0-7-3.134-7-7s3.134-7 7-7V3z" />
              </svg>
            ) : (
              <svg
                className="w-5 h-5 text-gray-600 group-hover:text-indigo-400 transition-colors"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M12 4v16m8-8H4"
                />
              </svg>
            )}
          </div>
          <input
            type="file"
            accept="audio/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) { onAudioFileSelect(f); e.target.value = ""; }
            }}
          />
        </label>

        {/* ── Song Info ── */}
        <div className="w-44 flex-shrink-0">
          <p className="text-sm font-semibold text-white truncate leading-tight">
            {displayTitle}
          </p>
          {displayArtist && (
            <p className="text-xs text-gray-400 truncate mt-0.5">{displayArtist}</p>
          )}
          {!fileName && (
            <p className="text-xs text-gray-600 mt-0.5">Click art to import</p>
          )}
        </div>

        {/* ── Controls + Progress ── */}
        <div className="flex-1 flex flex-col justify-center gap-1.5 min-w-0">
          {/* Control buttons */}
          <div className="flex items-center justify-center gap-4">
            {/* Skip back 10s */}
            <button
              onClick={skipBack}
              disabled={!duration}
              className="text-gray-500 hover:text-white disabled:opacity-30 transition-colors"
              title="−10s"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12.5 3C8.4 3 5 6.4 5 10.5S8.4 18 12.5 18H15v2H12.5C7.3 20 3 15.7 3 10.5S7.3 1 12.5 1C16.1 1 19.2 3 20.7 6H18.4C17.2 4.1 15 3 12.5 3z"/>
                <path d="M22 8.5L17 4v3H12v3h5v3l5-4.5z"/>
              </svg>
            </button>

            {/* Play / Pause */}
            <button
              onClick={onTogglePlay}
              disabled={!fileName}
              className="w-10 h-10 rounded-full bg-white hover:bg-gray-100 disabled:opacity-30 flex items-center justify-center transition-all shadow-lg hover:scale-105 active:scale-95"
              title="Play / Pause  (Space)"
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-gray-400 border-t-gray-900 rounded-full animate-spin" />
              ) : isPlaying ? (
                <svg className="w-4 h-4 text-gray-900 fill-current" viewBox="0 0 24 24">
                  <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
                </svg>
              ) : (
                <svg className="w-4 h-4 text-gray-900 fill-current ml-0.5" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
              )}
            </button>

            {/* Skip forward 10s */}
            <button
              onClick={skipForward}
              disabled={!duration}
              className="text-gray-500 hover:text-white disabled:opacity-30 transition-colors"
              title="+10s"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M11.5 3C14 3 16.2 4.1 17.4 6H15.1C13.7 5 12.2 4.5 10.6 4.5"/>
                <path d="M11.5 1C6.3 1 2 5.3 2 10.5S6.3 20 11.5 20H14v-2H11.5C7.4 18 4 14.6 4 10.5S7.4 3 11.5 3z"/>
                <path d="M2 8.5L7 4v3h5v3H7v3L2 8.5z"/>
              </svg>
            </button>
          </div>

          {/* Seek bar + time */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-gray-500 w-14 text-right tabular-nums flex-shrink-0">
              {formatTime(currentTime)}
            </span>

            <div className="flex-1 relative h-4 flex items-center group/seek">
              {/* Track */}
              <div className="w-full h-1 bg-gray-700 rounded-full relative">
                {/* Fill */}
                <div
                  className="absolute left-0 top-0 h-full bg-white rounded-full transition-none"
                  style={{ width: `${progress}%` }}
                />
              </div>
              {/* Thumb — shown on hover */}
              <div
                className="absolute h-3 w-3 bg-white rounded-full shadow-md opacity-0 group-hover/seek:opacity-100 transition-opacity pointer-events-none"
                style={{ left: `calc(${progress}% - 6px)` }}
              />
              <input
                type="range"
                min="0"
                max={duration || 0}
                step="0.01"
                value={currentTime}
                onChange={(e) => onSeek(Number(e.target.value))}
                className="absolute inset-0 w-full opacity-0 cursor-pointer h-full"
              />
            </div>

            <span className="text-xs font-mono text-gray-500 w-14 tabular-nums flex-shrink-0">
              {formatTime(duration)}
            </span>
          </div>
        </div>

        {/* ── Volume ── */}
        <div className="flex items-center gap-2 flex-shrink-0 w-32">
          <button
            onClick={toggleMute}
            className="text-gray-500 hover:text-white transition-colors flex-shrink-0"
          >
            {isMuted || volume === 0 ? (
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z" />
              </svg>
            ) : volume < 0.5 ? (
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M18.5 12c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM5 9v6h4l5 5V4L9 9H5z" />
              </svg>
            ) : (
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" />
              </svg>
            )}
          </button>
          <div className="flex-1 relative h-3 flex items-center group/vol">
            <div className="w-full h-0.5 bg-gray-700 rounded-full relative">
              <div
                className="absolute left-0 top-0 h-full bg-gray-400 rounded-full"
                style={{ width: `${isMuted ? 0 : volume * 100}%` }}
              />
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={isMuted ? 0 : volume}
              onChange={handleVolumeChange}
              className="absolute inset-0 w-full opacity-0 cursor-pointer h-full"
            />
          </div>
        </div>

        {/* ── Keyboard hints ── */}
        <div className="flex-shrink-0 hidden lg:flex flex-col gap-1 text-[10px] text-gray-700 border-l border-gray-800 pl-4">
          <span className="flex items-center gap-1.5">
            <kbd className="bg-gray-800 border border-gray-700 rounded px-1 font-mono text-gray-500">Space</kbd>
            play
          </span>
          <span className="flex items-center gap-1.5">
            <kbd className="bg-gray-800 border border-gray-700 rounded px-1 font-mono text-gray-500">↵</kbd>
            stamp
          </span>
          <span className="flex items-center gap-1.5">
            <kbd className="bg-gray-800 border border-gray-700 rounded px-1 font-mono text-gray-500">↑↓</kbd>
            select
          </span>
        </div>
      </div>
    </div>
  );
};
