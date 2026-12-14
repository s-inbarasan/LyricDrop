# LyricDrop deployment

LyricDrop is a Vite single-page application. The repository includes a Vercel rewrite that routes application paths to `index.html`.

## Vercel

1. Import `s-inbarasan/LyricDrop` into Vercel.
2. Select the Vite framework preset.
3. Use `npm install` for dependency installation.
4. Use `npm run build` as the build command.
5. Set `dist` as the output directory.
6. Deploy and verify the editor route and asset paths.

No application database is required for the core editing workflow. LRCLIB search requires network access to the external service.

## Local production preview

```bash
npm install
npm run build
npm run preview
```

## Release checks

- Confirm the live editor loads on desktop and mobile.
- Test LRC upload, pasted text and LRCLIB search.
- Test malformed timestamps and parser warnings.
- Test range and multi-select modes.
- Test video and image exports in a current desktop browser.
- Check social preview metadata and the `public/og-image.jpg` asset.
- Confirm the intended project licence is consistent with source-file notices before making the repository public.
