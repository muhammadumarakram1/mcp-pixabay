import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  McpError,
  ErrorCode,
} from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";

const API_KEY = process.env.PIXABAY_API_KEY;
const BASE_URL = "https://pixabay.com/api";

function requireApiKey(): string {
  if (!API_KEY) {
    throw new McpError(
      ErrorCode.InvalidRequest,
      "PIXABAY_API_KEY environment variable is not set. Get a free key at https://pixabay.com/api/docs/"
    );
  }
  return API_KEY;
}

async function pixabayFetch(path: string, params: Record<string, string>): Promise<unknown> {
  const key = requireApiKey();
  const qs = new URLSearchParams({ key, ...params });
  const res = await fetch(`${BASE_URL}${path}?${qs}`);
  if (res.status === 429) {
    throw new McpError(ErrorCode.InvalidRequest, "Pixabay rate limit hit (100 requests/min). Wait 60 seconds and retry.");
  }
  if (!res.ok) {
    throw new McpError(ErrorCode.InternalError, `Pixabay API error ${res.status}: ${await res.text()}`);
  }
  return res.json();
}

const IMAGE_TYPES = ["all", "photo", "illustration", "vector"] as const;
const VIDEO_TYPES = ["all", "film", "animation"] as const;
const CATEGORIES = [
  "backgrounds", "fashion", "nature", "science", "education",
  "feelings", "health", "people", "religion", "places", "animals",
  "industry", "computer", "food", "sports", "transportation",
  "travel", "buildings", "business", "music",
] as const;
const ORDERS = ["popular", "latest"] as const;
const ORIENTATIONS = ["all", "horizontal", "vertical"] as const;

const SearchImagesSchema = z.object({
  query: z.string().min(1).describe("Search terms, URL-encoded"),
  image_type: z.enum(IMAGE_TYPES).default("all").describe("Image type filter"),
  category: z.enum(CATEGORIES).optional().describe("Filter by category"),
  orientation: z.enum(ORIENTATIONS).default("all").describe("Image orientation"),
  order: z.enum(ORDERS).default("popular").describe("Sort order"),
  per_page: z.number().int().min(3).max(200).default(20).describe("Results per page (3-200)"),
  page: z.number().int().min(1).default(1).describe("Page number"),
  safesearch: z.boolean().default(true).describe("Filter safe content only"),
});

const SearchVideosSchema = z.object({
  query: z.string().min(1).describe("Search terms"),
  video_type: z.enum(VIDEO_TYPES).default("all").describe("Video type filter"),
  order: z.enum(ORDERS).default("popular").describe("Sort order"),
  per_page: z.number().int().min(3).max(200).default(20).describe("Results per page (3-200)"),
  page: z.number().int().min(1).default(1).describe("Page number"),
  min_width: z.number().int().optional().describe("Minimum video width in pixels"),
  min_height: z.number().int().optional().describe("Minimum video height in pixels"),
});

function formatImage(img: Record<string, unknown>) {
  return {
    id: img.id,
    pageURL: img.pageURL,
    type: img.type,
    tags: img.tags,
    preview_url: img.previewURL,
    web_format_url: img.webformatURL,
    large_image_url: img.largeImageURL,
    full_hd_url: img.fullHDURL,
    image_width: img.imageWidth,
    image_height: img.imageHeight,
    downloads: img.downloads,
    likes: img.likes,
    views: img.views,
    user: img.user,
    user_image_url: img.userImageURL,
  };
}

function formatVideo(v: Record<string, unknown>) {
  return {
    id: v.id,
    pageURL: v.pageURL,
    type: v.type,
    tags: v.tags,
    duration: v.duration,
    picture_id: v.picture_id,
    videos: v.videos,
    views: v.views,
    downloads: v.downloads,
    likes: v.likes,
    user: v.user,
    userImageURL: v.userImageURL,
  };
}

const server = new Server(
  { name: "mcp-pixabay", version: "1.0.0" },
  { capabilities: { tools: {} } }
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "search_images",
      description: "Search Pixabay for free stock images (photos, illustrations, vectors). Returns URLs, dimensions, and attribution info.",
      inputSchema: {
        type: "object",
        properties: {
          query: { type: "string", description: "Search terms" },
          image_type: { type: "string", enum: IMAGE_TYPES, default: "all" },
          category: { type: "string", enum: CATEGORIES },
          orientation: { type: "string", enum: ORIENTATIONS, default: "all" },
          order: { type: "string", enum: ORDERS, default: "popular" },
          per_page: { type: "number", default: 20, minimum: 3, maximum: 200 },
          page: { type: "number", default: 1, minimum: 1 },
          safesearch: { type: "boolean", default: true },
        },
        required: ["query"],
      },
    },
    {
      name: "search_videos",
      description: "Search Pixabay for free stock videos. Returns video URLs with multiple quality options.",
      inputSchema: {
        type: "object",
        properties: {
          query: { type: "string", description: "Search terms" },
          video_type: { type: "string", enum: VIDEO_TYPES, default: "all" },
          order: { type: "string", enum: ORDERS, default: "popular" },
          per_page: { type: "number", default: 20, minimum: 3, maximum: 200 },
          page: { type: "number", default: 1, minimum: 1 },
          min_width: { type: "number", description: "Minimum width in pixels" },
          min_height: { type: "number", description: "Minimum height in pixels" },
        },
        required: ["query"],
      },
    },
  ],
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case "search_images": {
        const input = SearchImagesSchema.parse(args);
        const params: Record<string, string> = {
          q: input.query,
          image_type: input.image_type,
          orientation: input.orientation,
          order: input.order,
          per_page: String(input.per_page),
          page: String(input.page),
          safesearch: String(input.safesearch),
        };
        if (input.category) params.category = input.category;
        const data = await pixabayFetch("/", params) as Record<string, unknown>;
        return {
          content: [{
            type: "text",
            text: JSON.stringify({
              total: data.total,
              totalHits: data.totalHits,
              page: input.page,
              per_page: input.per_page,
              images: (data.hits as Array<Record<string, unknown>>).map(formatImage),
            }, null, 2),
          }],
        };
      }

      case "search_videos": {
        const input = SearchVideosSchema.parse(args);
        const params: Record<string, string> = {
          q: input.query,
          video_type: input.video_type,
          order: input.order,
          per_page: String(input.per_page),
          page: String(input.page),
        };
        if (input.min_width !== undefined) params.min_width = String(input.min_width);
        if (input.min_height !== undefined) params.min_height = String(input.min_height);
        const data = await pixabayFetch("/videos/", params) as Record<string, unknown>;
        return {
          content: [{
            type: "text",
            text: JSON.stringify({
              total: data.total,
              totalHits: data.totalHits,
              page: input.page,
              per_page: input.per_page,
              videos: (data.hits as Array<Record<string, unknown>>).map(formatVideo),
            }, null, 2),
          }],
        };
      }

      default:
        throw new McpError(ErrorCode.MethodNotFound, `Unknown tool: ${name}`);
    }
  } catch (err) {
    if (err instanceof McpError) throw err;
    if (err instanceof z.ZodError) {
      throw new McpError(ErrorCode.InvalidParams, `Invalid parameters: ${err.message}`);
    }
    throw new McpError(ErrorCode.InternalError, `Unexpected error: ${String(err)}`);
  }
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("mcp-pixabay server running on stdio");
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
