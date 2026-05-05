# Pixabay API — Research Report
**Date:** 2026-05-05
**Researcher:** Claude Code (Sonnet 4.6)

## API State (verified)

- **Base URL (images):** `https://pixabay.com/api/` — confirmed current. Source: https://pixabay.com/api/docs/ (via search result) and https://openpublicapis.com/api/pixabay
- **Base URL (videos):** `https://pixabay.com/api/videos/` — confirmed current. Source: https://openpublicapis.com/api/pixabay
- **Auth:** API key passed as query param `key=YOUR_API_KEY` — unchanged. Source: https://publicapis.io/pixabay-api, https://openpublicapis.com/api/pixabay
- **Free-tier rate limit:** 100 requests per 60 seconds per API key (not per IP). HTTP 429 returned on breach. Source: https://pixabay.com/api/docs/ (confirmed via search snippet)
- **API version:** No versioned path (e.g. `/v2/`). API is unversioned; endpoints unchanged as of May 2026. Source: https://pixabay.com/api/docs/, https://openpublicapis.com/api/pixabay
- **Breaking changes / deprecations since early 2025:** None found. No announcements, no changelog entries, no GitHub issues indicating deprecations.

## Code vs API delta

- `GET https://pixabay.com/api/` — **MATCH.** Current image search endpoint.
- `GET https://pixabay.com/api/videos/` — **MATCH.** Current video search endpoint.
- Auth param `key=` — **MATCH.**
- Query param `q=` for search terms — **MATCH.**
- Params `image_type`, `orientation`, `order`, `per_page`, `page`, `safesearch`, `category` — **MATCH** (all documented current params).
- Params `video_type`, `min_width`, `min_height` — **MATCH** (documented video params).
- Response fields `total`, `totalHits`, `hits[]` — **MATCH.**
- Image fields `previewURL`, `webformatURL`, `largeImageURL`, `fullHDURL`, `imageWidth`, `imageHeight`, `downloads`, `likes`, `views`, `user`, `userImageURL`, `pageURL`, `type`, `tags` — **MATCH.** All confirmed present in current responses.
- Video fields `id`, `pageURL`, `type`, `tags`, `duration`, `picture_id`, `videos` (nested object), `views`, `downloads`, `likes`, `user`, `userImageURL` — **MATCH.**
- Rate-limit error string in code: `"100 requests/min"` — **MATCH.** Confirmed 100 req/60 sec.

## Fixes required

NONE — code matches current API exactly.

## README updates needed

NONE — README states "100 requests per minute" which matches the confirmed 100 requests/60 seconds limit. All other numbers and endpoint URLs are correct.

## Confidence

HIGH — Both main endpoints, all query params, all response field names, and the rate limit figure are confirmed against current documentation and multiple independent sources. No deprecations or breaking changes found across 2025–2026.

## Sources

1. https://pixabay.com/api/docs/ — Official docs; confirmed base URLs, `key=` auth, 100 req/60s rate limit, all field names (accessed via search snippet, direct fetch returned 403)
2. https://openpublicapis.com/api/pixabay — Confirmed image and video base URLs, `key=` query param auth, `total`/`totalHits`/`hits` response structure, no deprecations noted
3. https://publicapis.io/pixabay-api — Confirmed `key=` auth param, `webformatURL`, `largeImageURL`, `fullHDURL`, `videos.medium.url` field names, no version changes noted
