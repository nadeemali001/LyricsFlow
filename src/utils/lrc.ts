import { LyricLine, Metadata } from "@/types";

export const formatTime = (seconds: number): string => {
  const minutes = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  const centiseconds = Math.floor((seconds % 1) * 100);
  return `${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}.${String(centiseconds).padStart(2, "0")}`;
};

export const parseTime = (timeStr: string): number => {
  const parts = timeStr.split(":");
  const minutes = parseInt(parts[0], 10);
  const secsAndCenti = parts[1].split(".");
  const seconds = parseInt(secsAndCenti[0], 10);
  const centiseconds = parseInt(secsAndCenti[1] ?? "0", 10) || 0;
  return minutes * 60 + seconds + centiseconds / 100;
};

export const exportToLRC = (lyrics: LyricLine[], metadata?: Partial<Metadata>): string => {
  const lines: string[] = [];
  if (metadata?.title) lines.push(`[ti:${metadata.title}]`);
  if (metadata?.artist) lines.push(`[ar:${metadata.artist}]`);
  if (metadata?.album) lines.push(`[al:${metadata.album}]`);
  if (metadata?.editby) lines.push(`[by:${metadata.editby}]`);

  lyrics.forEach((line) => {
    if (line.startTime !== null) {
      lines.push(`[${formatTime(line.startTime)}]${line.text}`);
    }
  });

  return lines.join("\n");
};

export const parseLRC = (
  content: string
): { lyrics: Omit<LyricLine, "id">[]; metadata: Partial<Metadata> } => {
  const lines = content.split("\n").map((l) => l.trim()).filter(Boolean);
  const metadata: Partial<Metadata> = {};
  const lyrics: Omit<LyricLine, "id">[] = [];

  for (const line of lines) {
    const metaMatch = line.match(/^\[(\w+):(.+)\]$/);
    if (metaMatch) {
      const [, key, value] = metaMatch;
      if (key === "ti") metadata.title = value;
      else if (key === "ar") metadata.artist = value;
      else if (key === "al") metadata.album = value;
      else if (key === "by") metadata.editby = value;
      continue;
    }

    const timeMatch = line.match(/^\[(\d{2}:\d{2}\.\d{2})\](.*)$/);
    if (timeMatch) {
      const [, timeStr, text] = timeMatch;
      lyrics.push({ text: text.trim(), startTime: parseTime(timeStr) });
    }
  }

  return { lyrics, metadata };
};

export const downloadLRC = (content: string, filename = "lyrics.lrc") => {
  const blob = new Blob([content], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};
