# LyricDrop architecture

## Application flow

```text
LRC search / file upload / pasted text
                 │
                 ▼
           LRCEntryPanel
                 │
                 ▼
          parseLRC(lrcText)
                 │
        Parsed lyric lines + warnings
                 │
                 ▼
           LyricsSelector
       range or multi-line selection
                 │
                 ▼
          StyleCustomizer
                 │
          StyleSettings state
                 │
                 ▼
            PreviewPlayer
              /       \
             ▼         ▼
        Video mode   Images mode
             │         │
      Canvas frames   Canvas frames
             │         │
       MP4 muxing    PNG / JSZip
             │         │
             ▼         ▼
          Download generated files
```

## Main modules

| File | Responsibility |
| --- | --- |
| `src/App.tsx` | Routes, editor state and component composition |
| `src/components/LRCEntryPanel.tsx` | LRC text entry and file upload |
| `src/components/LyricsSelector.tsx` | Timeline inspection, selection and line editing |
| `src/components/LyricsSelector.tsx` | Range and multi-select interaction |
| `src/components/StyleCustomizer.tsx` | Typography, colour, animation and aspect-ratio controls |
| `src/components/PreviewPlayer.tsx` | Playback preview and export workflow |
| `src/utils/lrcParser.ts` | LRC metadata/timestamp parsing and validation |
| `src/utils/canvasRenderer.ts` | Draws lyric frames to a Canvas 2D context |
| `src/types.ts` | Shared lyric, style and creator-mode types |

## Parsing

The parser recognises LRC metadata tags and timestamp tokens, supports multiple timestamps on one lyric line, converts time values into seconds and sorts parsed lines chronologically. Unrecognised tags and lines without timestamps are returned as diagnostics for the editor.

## Rendering

The canvas renderer calculates text layout against the selected aspect ratio, font settings and available canvas area. The preview player drives the active lyric line and animation progress. Video mode encodes rendered frames through the MP4 muxing dependency; image mode exports individual frames and can package them in a ZIP archive.

## External boundary

LRCLIB is used for lyric search. The core editing and rendering flow is client-side. The repository does not require a user account or application database for its main workflow.
