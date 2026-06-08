"use client";

import { useState, useRef, useEffect } from "react";

interface LyricsInputModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitText: (text: string) => void;
  onSubmitLRCFile: (content: string) => void;
}

export const LyricsInputModal: React.FC<LyricsInputModalProps> = ({
  isOpen,
  onClose,
  onSubmitText,
  onSubmitLRCFile,
}) => {
  const [tab, setTab] = useState<"paste" | "file">("paste");
  const [text, setText] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (isOpen && tab === "paste") {
      setTimeout(() => textareaRef.current?.focus(), 50);
    }
  }, [isOpen, tab]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handlePaste = () => {
    if (!text.trim()) return;
    onSubmitText(text);
    setText("");
    onClose();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const content = ev.target?.result as string;
      if (file.name.endsWith(".lrc")) {
        onSubmitLRCFile(content);
      } else {
        onSubmitText(content);
      }
      onClose();
    };
    reader.readAsText(file);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      onClick={onClose}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />

      {/* Modal */}
      <div
        className="relative w-full max-w-lg mx-4 bg-gray-900 border border-gray-700 rounded-xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-800">
          <h2 className="text-base font-semibold text-white">Import Lyrics</h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded hover:bg-gray-700 text-gray-400 hover:text-white transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-800">
          <button
            onClick={() => setTab("paste")}
            className={`flex-1 py-2.5 text-sm font-medium transition-colors ${
              tab === "paste"
                ? "text-indigo-400 border-b-2 border-indigo-500"
                : "text-gray-500 hover:text-gray-300"
            }`}
          >
            Paste Text
          </button>
          <button
            onClick={() => setTab("file")}
            className={`flex-1 py-2.5 text-sm font-medium transition-colors ${
              tab === "file"
                ? "text-indigo-400 border-b-2 border-indigo-500"
                : "text-gray-500 hover:text-gray-300"
            }`}
          >
            Import File (.txt / .lrc)
          </button>
        </div>

        {/* Body */}
        <div className="p-5">
          {tab === "paste" ? (
            <>
              <p className="text-xs text-gray-500 mb-3">
                Paste your song lyrics below — one line per lyric line.
              </p>
              <textarea
                ref={textareaRef}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={"When I am down and all my soul's surrond me\nAnd troubles come and my heart burdened be\n..."}
                rows={10}
                className="w-full px-3 py-2.5 rounded-lg bg-gray-800 border border-gray-700 text-gray-100 text-sm placeholder-gray-600 focus:border-indigo-500 focus:outline-none resize-none font-mono leading-relaxed"
              />
              <div className="flex justify-end gap-3 mt-4">
                <button
                  onClick={onClose}
                  className="px-4 py-2 rounded-lg text-sm text-gray-400 hover:text-white hover:bg-gray-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handlePaste}
                  disabled={!text.trim()}
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium transition-colors"
                >
                  Use Lyrics ({text.split("\n").filter((l) => l.trim()).length} lines)
                </button>
              </div>
            </>
          ) : (
            <>
              <p className="text-xs text-gray-500 mb-4">
                Import a <code className="text-indigo-400">.txt</code> file with plain lyrics or an existing{" "}
                <code className="text-indigo-400">.lrc</code> file (timestamps will be preserved).
              </p>
              <label className="flex flex-col items-center justify-center w-full h-36 border-2 border-dashed border-gray-700 rounded-lg cursor-pointer hover:border-indigo-500 transition-colors bg-gray-800/50 hover:bg-gray-800">
                <svg className="w-8 h-8 text-gray-500 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                <span className="text-sm text-gray-400">Click to choose file</span>
                <span className="text-xs text-gray-600 mt-1">.txt or .lrc</span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".txt,.lrc,text/plain"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
