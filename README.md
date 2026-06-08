# LyricsFlow

A fast, clean desktop + web app for syncing song lyrics with audio and exporting `.lrc` files.

Import an MP3, paste your lyrics, hit **Enter** in time with the music — done.

---

## Features

- **Music player at the top** — album art, progress bar, volume, ±10 s skip
- **Paste or import lyrics** — plain text or existing `.lrc` file (timestamps preserved)
- **One-key stamping** — press `Enter` to stamp the current line, auto-advances to the next
- **Re-stamp** — hover a timestamped line to reveal the re-stamp (clock) button
- **Live LRC preview** — right panel shows the `.lrc` file updating in real time
- **Karaoke preview** — scrolling karaoke display synced to playback
- **Metadata** — `[ti:]` `[ar:]` `[al:]` `[by:]` tags written into the exported file
- **Set global offset** — shift all timestamps by ±ms in one click
- **Restore** — reset all timestamps back to unstamped state
- **Export `.lrc`** — one-click download
- **Inline edit** — double-click any lyric line to edit it

### Keyboard shortcuts

| Key | Action |
|-----|--------|
| `Space` | Play / Pause |
| `Enter` | Stamp selected line + advance to next |
| `↑` / `↓` | Move selection up / down |

---

## Installation (Mac)

Download the latest DMG from [Releases](../../releases):

| File | For |
|------|-----|
| `LyricsFlow-x.x.x-arm64.dmg` | Apple Silicon (M1 / M2 / M3 / M4) |
| `LyricsFlow-x.x.x.dmg` | Intel Mac |

1. Open the `.dmg`
2. Drag **LyricsFlow** into `/Applications`
3. First launch: right-click the app → **Open** (required because the app is not notarized)

---

## Run in the browser

```bash
git clone https://github.com/nadeemali001/LyricsFlow.git
cd LyricsFlow
npm install
./start.sh          # opens http://localhost:3000
```

---

## Development

```bash
npm run dev              # Next.js dev server only
npm run electron:dev     # Electron window + Next.js dev server together
```

### Build the Mac app

```bash
npm run build:mac        # produces arm64 + x64 DMGs in dist/
```

The build pipeline:
1. `NEXT_PUBLIC_BUILD_TARGET=electron next build` — Next.js static export with relative asset paths
2. `electron-builder --mac` — packages into `.app` + wraps in a `.dmg`

### Project structure

```
src/
  app/          Next.js App Router (page.tsx, layout.tsx)
  components/   MusicPlayer  LyricsTable  LrcPreview  LyricsInputModal
  hooks/        useAudio  useLyrics
  utils/        lrc.ts  (format · parse · export)
  types/        shared TypeScript interfaces
electron/
  main.js       Electron main process (window, menu, protocol)
```

---

## Tech stack

| | |
|---|---|
| [Next.js 16](https://nextjs.org/) | Framework + static export |
| [React 18](https://react.dev/) | UI |
| [Tailwind CSS 3](https://tailwindcss.com/) | Styling |
| [Electron 42](https://www.electronjs.org/) | Desktop wrapper |
| [electron-builder](https://www.electron.build/) | DMG packaging |

---

## License

MIT
