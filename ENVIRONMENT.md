# LyricDrop environment configuration

The checked-in `.env.example` contains two values used by the original AI Studio deployment template:

| Variable | Purpose |
| --- | --- |
| `GEMINI_API_KEY` | Gemini API credential for an AI Studio runtime integration |
| `APP_URL` | Hosted application URL used by the template runtime |

The current lyric editor's core LRC parsing, preview and export flow does not require either value. The current `package.json` does not define a server-side AI feature as part of the primary editor workflow.

## Local development

```bash
npm install
npm run dev
```

No environment file is required for the core editor. Do not add private API keys to browser-exposed `VITE_*` variables.

If an optional integration is introduced later, document the exact variable name, runtime location and whether it is exposed to the browser before adding it to this file.
