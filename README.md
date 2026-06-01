<div align="center">
  <img src="https://i.ibb.co/27fb01np/file-000000005e1c720b981dc4f09b414281.png" alt="LyricDrop Logo" width="120" />
  <h1>LyricDrop</h1>
  <p><strong>Turn timestamped lyrics into creator-ready videos and lyric slides instantly.</strong></p>
  
  <p>
    <a href="https://lyric-drop.vercel.app"><strong>Live Demo</strong></a>
  </p>
</div>

---

## Overview

LyricDrop is a browser-based creative tool designed for music producers, content creators, and fans. It solves the tedious process of formatting and generating lyric videos or slideshows. With LyricDrop, you can easily paste timestamped lyrics or upload an LRC file and instantly convert them into a stylized, animated sequence — right in your browser.

## Features

- **LRCLIB Lyric Search**: Find timestamped lyrics automatically without leaving the app.
- **Upload LRC Files**: Bring your own perfectly synced lyric timings.
- **Paste Timestamped Lyrics**: Support for raw LRC text input.
- **Automatic Parsing**: Instantly converts standard timings into a timeline.
- **BRAT-Inspired Typography**: High-contrast, bold visual stylings that grab attention.
- **Dynamic Layout Engine**: Renders perfectly aligned text based on timestamps.
- **MP4 Export**: Export your generated sequence as a smooth 60FPS video using our local render engine.
- **PNG & ZIP Export**: Export individual lyric slides or download them all at once.
- **Multiple Aspect Ratios**: Choose between 1:1, 9:16, or 16:9 for various social platforms.
- **Mobile Support**: Works entirely on your phone or desktop.
- **Browser-Based Workflow**: All processing (including video rendering) happens securely on your device.
- **Real-Time Preview**: Instantly preview your lyric slides.

## How It Works

1. **Search Lyrics** OR **Upload LRC** OR **Paste Lyrics** into the editor.
2. **Timeline Generation** occurs instantly, letting you choose your start and end segments.
3. **Preview** the generated slides in real-time.
4. **Customization** lets you select the visual style, typography, and aspect ratios.
5. **Export** to MP4, a ZIP of PNG frames, or save an individual frame to your device.

## Installation

To run LyricDrop locally:

```bash
# Clone the repository
git clone https://github.com/your-username/lyricdrop.git

# Navigate into the project directory
cd lyricdrop

# Install dependencies
npm install
```

## Development

To start the local development server:

```bash
npm run dev
```

The app will become available on port `3000`. Hot module replacement is disabled by default for cleaner development workflows in specific environments.

## Production Build

To build the application for production:

```bash
npm run build
```

This commands optimizes the assets, compiles the TypeScript, and bundles and minifies the application logic into the `dist/` directory.

## Deployment

LyricDrop is ready to be deployed to Vercel with zero additional configuration. 

1. Push your repository to GitHub.
2. Import the repository in [Vercel](https://vercel.com).
3. The built-in `vercel.json` ensures all internal routing resolves to the application index.
4. Deploy the project. The default Build Command (`npm run build`) and Output Directory (`dist`) are fully compatible.

## Project Structure

- `src/components/`: The core React UI components.
- `src/utils/`: Parsing utilities (`lrcParser.ts`), timeline generation, and export logic (`exportUtils.ts`).
- `src/assets/`: Styling logic.
- `public/`: Output assets like favicons, open graph images, and deployment configurations (`sitemap.xml`, `robots.txt`).
- `vercel.json`: Handles deployment rewrite semantics.

## Tech Stack

- **React 18+ (Vite)**
- **TypeScript**
- **Tailwind CSS** (for styling and layouts)
- **Lucide React** (icons)
- **html2canvas** (for frame extraction)
- **FFmpeg WebAssembly** (`@ffmpeg/ffmpeg`) (for client-side MP4 encoding)

## Performance

- **Export Optimization**: Frame capture processes are heavily pipelined.
- **Browser-Based Rendering**: Heavy video compilation is offloaded to FFmpeg's WebAssembly core, running entirely in browser memory. 
- **Mobile Optimization**: CSS optimizations reduce reflows to ensure smooth device previews.
- **Initial Load Time**: Assets are aggressively minimized to maintain quick initial page loads. 

## Roadmap

- Extended typography and visual styles.
- Support for complex text-level syncing (karaoke).
- Integrations with audio playback tracking.

## FAQ

**Q: Do I need to host a server?**
A: No, all functionality is entirely statically rendered and processed on the client device.

**Q: Why does my MP4 export take time?**
A: We leverage FFmpeg WebAssembly to render the MP4 directly on your device. Depending on your CPU and the length of the track, rendering can take up to a few minutes. 

## Contributing

We welcome contributions from the community. Please check out [CONTRIBUTING.md](./CONTRIBUTING.md) for detailed guidelines. By participating, you are expected to uphold the [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md).

## License

This project is licensed under the [MIT License](./LICENSE).

## Author

Created as a seamless toolkit for modern creators. 
