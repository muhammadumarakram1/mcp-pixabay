# mcp-pixabay

MCP server for the [Pixabay](https://pixabay.com) free stock image and video API. Search 4M+ royalty-free photos, illustrations, vectors, and videos directly from Claude Code.

## Tools

| Tool | Description |
|------|-------------|
| `search_images` | Search photos, illustrations, and vectors with category/orientation filters |
| `search_videos` | Search stock videos with type and dimension filters |

## Free Tier Limits

| Metric | Limit |
|--------|-------|
| Requests per minute | **100** |
| Daily limit | No hard daily limit (rate-limited per minute) |
| Results per request | Up to 200 |
| API key | Free, instant |

No paid tier required. Pixabay content is under the Pixabay License (free commercial use, no attribution required — though still appreciated).

## API Key

Sign up free at **https://pixabay.com/api/docs/** — approved immediately after email verification.

## Environment Variables

```bash
PIXABAY_API_KEY=your_api_key_here
```

## Install

```bash
cd mcp-pixabay
npm install
npm run build
```

## Claude Code `.mcp.json` Config

```json
{
  "mcpServers": {
    "pixabay": {
      "command": "node",
      "args": ["/absolute/path/to/mcp-pixabay/dist/index.js"],
      "env": {
        "PIXABAY_API_KEY": "your_key_here"
      }
    }
  }
}
```

## Example Prompts

```
Search Pixabay for technology background illustrations, horizontal orientation, 20 results
```

```
Find Pixabay videos of "coding programmer" for B-roll, filter for film type
```

## Image Types Available

- `photo` — real photographs
- `illustration` — digital illustrations
- `vector` — scalable vector graphics (great for thumbnails)
- `all` — combined

## Categories

backgrounds, fashion, nature, science, education, feelings, health, people, religion, places, animals, industry, computer, food, sports, transportation, travel, buildings, business, music

## How I Built This — Channel 1 Angle

**Video idea:** *"3 free stock libraries in one AI chat — my YouTube B-roll workflow"*

Pixabay's standout advantage over Pexels/Unsplash: **no attribution required** under the Pixabay License. For fast YouTube production, that removes a step. The API also returns up to 200 results per request vs Pexels' 80, so you get broader search coverage per quota unit.

This MCP, combined with mcp-pexels and mcp-unsplash, means Claude Code can search 3 stock libraries simultaneously and return the best matches in a single prompt — a workflow that would take 10+ minutes of tab-switching to replicate manually.

## License

MIT — see [LICENSE](LICENSE)
