# Listen library — R2 upload

The app bundles [`data/listen-essentials.json`](../data/listen-essentials.json) as offline metadata fallback. Production catalog and media live on R2.

## Upload

1. Create R2 bucket `heylinda-listen`
2. Enable public access + custom domain `cdn.heylinda.com`
3. Apply CORS policy for the Pages origin:

```bash
wrangler r2 bucket cors put heylinda-listen --file docs/cloudflare-r2-cors.json
```
4. Run:

```bash
node scripts/upload-listen-to-r2.mjs \
  --mirror-dir "path/to/medito-mirror-sample" \
  --legacy-dir "path/to/legacy-mp3s"
```

Legacy MP3 filenames expected under `--legacy-dir`: `1.mp3`, `2.mp3`, … `17.mp3` (from former Netlify URLs).

## Catalog files

| Repo path | R2 key |
|-----------|--------|
| `catalog/essentials.json` | `catalog/essentials.json` |
| `data/listen-essentials.json` | Bundled in app (bootstrap URLs until R2 is live) |

After R2 is live, update `data/listen-essentials.json` session `audioUrl` fields to relative paths (`audio/legacy/1.mp3`) to match `catalog/essentials.json`.
