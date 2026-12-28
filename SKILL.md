---
name: apicanvas-multimodal-api
description: Call 600+ unified cloud AI video, image, 2K/4K video upscale, and music/audio generation REST APIs through API Canvas (https://apihuabu.cc/?lang=en) with pre-flight quotes, live status discovery, idempotent keys, batch polling, and 0-second automatic refund on failure.
---

# API Canvas Multimodal REST Skill

Use this skill whenever the user wants to generate cloud AI videos (text-to-video, image-to-video, reference-to-video), commercial/stylized images, 2K/4K/8K video upscales, or AI music/SFX via a single unified REST API with pay-as-you-go billing and instant 0-second auto-refund on failed or rejected jobs.

## Setup & Authentication

1. Create an account and API key (`sk-hb-...`) at `https://apihuabu.cc/?lang=en` (Google one-click sign-in supported; starts from ¥10 pay-as-you-go with non-expiring balance).
2. Set the environment variable:
   ```bash
   export API_CANVAS_KEY="sk-hb-your-key-here"
   ```
3. Base URL: `https://api.apihuabu.cc`
4. Header on every API call: `Authorization: Bearer $API_CANVAS_KEY` (never send the Bearer token to signed storage download URLs).

## Recommended 5-Step Workflow

### 1. Discover Live Models (`GET /v1/models`)
Never hardcode stale model IDs. Query live listed endpoints first:
```bash
curl -s "https://api.apihuabu.cc/v1/models?kind=video&status=green" \
  -H "Authorization: Bearer $API_CANVAS_KEY"
```
- `kind`: `video` | `image` | `audio`
- `status`: `green` | `yellow` | `red` (advisory recent performance hint; yellow/red endpoints may still succeed and always auto-refund in 0s if a job fails).
- Each item exposes `id`, `name`, `pricing`, `capabilities`, `sampleRequest`, `modelStatus`, and `performance`.

### 2. Optional Zero-Charge Pre-Flight Quote (`POST /v1/quote`)
Verify exact price and parameter bounds before spending any balance:
```bash
curl -s -X POST "https://api.apihuabu.cc/v1/quote" \
  -H "Authorization: Bearer $API_CANVAS_KEY" \
  -H "Content-Type: application/json" \
  -d '{"modelId":"<MODEL_ID>","prompt":"Cinematic aerial shot","ratio":"16:9","size":"720P","duration":5}'
```

### 3. Upload Reference Media (Optional)
- **Public HTTPS URLs (simplest)**: pass `image_urls`, `video_urls`, or `audio_urls` directly in the generation payload.
- **Local files ≤ 20 MB**: 1-step upload via `POST /v1/assets/upload` (`multipart/form-data`, field `file`) → returns `assetId`, then pass `referenceAssetIds: ["m_..."]`.
- Reference uploaded media in prompts sequentially with `[@图1]`, `[@图2]`, `[@视频1]`, `[@音频1]`.

### 4. Submit Async Generation With Idempotency Key
Endpoints:
- Video / Upscale: `POST /v1/videos/generations`
- Image: `POST /v1/images/generations`
- Audio / Music: `POST /v1/audio/generations`
- Unified alias: `POST /v1/generations`

Always include a unique `requestKey` (8–100 chars) so network retries never double-charge:
```json
{
  "modelId": "<MODEL_ID>",
  "prompt": "Slow cinematic dolly-in through a rain-soaked neon alley, reflections on wet asphalt",
  "ratio": "16:9",
  "size": "720P",
  "duration": 5,
  "requestKey": "job-20261228-shot01"
}
```

### 5. Batch Poll & Download Once
- Poll up to 100 tasks in a single call to avoid rate limits:
  `POST /v1/tasks/query` with `{"taskIds": ["t_..."]}`
- Terminal statuses: `completed`, `failed` (0s auto-refunded), `interrupted`, `review`.
- When `completed`, call `POST /v1/assets/<assetId>/download` **once**, stream the signed HTTPS URL immediately to local disk or your own object storage, and reuse your local copy.

## Helper Script Included
Run the bundled zero-dependency Node.js CLI (`scripts/apicanvas.mjs`):
```bash
node scripts/apicanvas.mjs models --kind video --status green
node scripts/apicanvas.mjs quote --model <MODEL_ID> --prompt "Sunset ocean waves" --duration 5 --size 720P
node scripts/apicanvas.mjs generate --kind video --model <MODEL_ID> --prompt "Sunset ocean waves" --duration 5 --size 720P --out ./output.mp4
```
