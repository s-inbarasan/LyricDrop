<div align="center">

<img src="https://raw.githubusercontent.com/s-inbarasan/LyricDrop/main/public/og-image.jpg" alt="LyricDrop visual preview" width="100%" />

# LyricDrop

**Turn timestamped lyrics into short videos and image slides — right in your browser.**

[Live editor](https://lyric-drop.vercel.app) · [Source code](https://github.com/s-inbarasan/LyricDrop) · [Portfolio](https://cook-inbarasan.vercel.app/)

</div>

---

## What it does

LyricDrop is a browser-based lyric-video and lyric-slide editor. It takes timestamped lyrics, turns them into an editable timeline, and renders the selected lines as animated video frames or individual images.

The workflow is built for short-form content: choose a section of a song, tune the visual style, preview the result, then export it in a format suited to the destination platform.

## Start with lyrics

There are three ways to bring lyrics into the editor:

- **Search with LRCLIB** — look up synced lyrics through the LRCLIB service when a matching entry is available.
- **Upload an LRC file** — import an existing timestamped lyric file.
- **Paste LRC text** — enter or edit timestamped lines directly.

The LRC parser reads metadata tags and timestamps, supports multiple timestamps on one line, sorts lyric entries chronologically and reports lines it cannot interpret.

## Build the sequence

Once the lyrics are loaded, the editor lets you:

- Select a continuous time range or choose individual lines.
- Edit lyric text while retaining its timestamp.
- Inspect parsing warnings and missing timestamps.
- Preview the selected sequence before exporting.
- Work with a short clip segment; the current selection interface has a 60-second limit.

## Make it yours

The style controls include:

- Background and text colours.
- Font family, weight and size.
- Text alignment, uppercase and letter spacing.
- Line spacing and animation style.
- Output aspect ratios: **9:16**, **16:9**, **1:1** and **4:5**.
- Preset looks including BRAT Green, Onyx Black, Snow White and Cyberpunk.

The canvas renderer adapts text size and line layout to the selected canvas dimensions so longer lines are less likely to overflow.

## Preview and export

The preview workspace has two creation modes:

| Mode | Output |
| --- | --- |
| Video | Animated lyric sequence exported as MP4 |
| Images | Individual lyric slides, with PNG and ZIP export options |

Video rendering is performed in the browser using canvas frame rendering and MP4 muxing. Image exports are generated from the same canvas rendering pipeline. Export performance depends on the browser, device memory, selected resolution, frame rate and clip duration.

## How to use it

1. Open the [LyricDrop editor](https://lyric-drop.vercel.app).
2. Search for synced lyrics, upload an `.lrc` file or paste timestamped text.
3. Review the parsed timeline and correct any warnings.
4. Select a range or individual lyric lines.
5. Choose video or image mode.
6. Adjust typography, colour, animation and aspect ratio.
7. Preview the sequence and export the result.

## Technology

| Area | Technology |
| --- | --- |
| UI | React 19, TypeScript |
| Build tool | Vite 6 |
| Styling | Tailwind CSS |
| Routing | React Router |
| Animation and icons | Motion, Lucide React |
| LRC parsing | Custom TypeScript parser |
| Frame rendering | HTML Canvas 2D |
| Video output | mp4-muxer |
| Image archive | JSZip |
| Lyrics lookup | LRCLIB public API |

## Run locally

### Requirements

- Node.js
- npm
- A modern browser with Canvas and the browser APIs required by the export flow

### Install and start

```bash
git clone https://github.com/s-inbarasan/LyricDrop.git
cd LyricDrop
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Starts Vite on port 3000 |
| `npm run build` | Creates the production build in `dist/` |
| `npm run preview` | Previews the production build |
| `npm run lint` | Runs TypeScript validation |
| `npm run clean` | Removes generated build output |

## Project structure

```text
LyricDrop/
├── public/
│   ├── og-image.jpg       # Social preview image
│   ├── favicon.*          # Browser and app icons
│   ├── site.webmanifest   # Web app metadata
│   └── robots.txt         # Crawler rules
├── src/
│   ├── components/
│   │   ├── Header.tsx
│   │   ├── LRCEntryPanel.tsx
│   │   ├── LandingPage.tsx
│   │   ├── LyricsSelector.tsx
│   │   ├── PreviewPlayer.tsx
│   │   ├── SEO.tsx
│   │   └── StyleCustomizer.tsx
│   ├── utils/
│   │   ├── lrcParser.ts
│   │   └── canvasRenderer.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── types.ts
├── assets/                # Supporting project assets
├── index.html             # SEO and social metadata
├── vite.config.ts
└── vercel.json            # SPA rewrite for Vercel
```

## Privacy and external services

The editor's lyric parsing, timeline selection, preview and rendering run in the browser. Lyric search is an external request to LRCLIB, so search queries are sent to that service. No application account or application database is required by the current editor flow.

Exporting a video can use substantial browser memory and CPU. For long or high-resolution clips, reduce the clip duration or export settings if the browser becomes unresponsive.

## Documentation

- [Architecture and rendering flow](./ARCHITECTURE.md)
- [Environment configuration](./ENVIRONMENT.md)
- [Deployment notes](./DEPLOYMENT.md)
- [Contributing](./CONTRIBUTING.md)
- [Security policy](./SECURITY.md)
- [Code of conduct](./CODE_OF_CONDUCT.md)

## License

The repository uses the MIT License. The project source-file SPDX headers have been aligned with the root [LICENSE](./LICENSE) file.

---

<div align="center">

Made by **Inbarasan** · [Portfolio](https://cook-inbarasan.vercel.app/)

<a href="https://buymeacoffee.com/inbarasan"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="48" /></a>

</div>
