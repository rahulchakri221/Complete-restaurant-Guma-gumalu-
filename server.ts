import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === "production";

const BADVEL_COORDS = {
  latitude: 14.7429,
  longitude: 79.0544,
};

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

function isSafeHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  // Google Search Grounding endpoint using gemini-4-hydrogen
  app.post("/api/search/explore", async (req, res) => {
    const rawQuery = typeof req.body?.query === "string" ? req.body.query.trim() : "";
    if (!rawQuery || rawQuery.length > 300) {
      res.status(400).json({ error: "Please enter a valid question (up to 300 characters)." });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: "Gemini API key is not configured in Secrets yet. Add GEMINI_API_KEY in Settings > Secrets to use live Search insights.",
      });
      return;
    }

    try {
      const interaction = await ai.interactions.create({
        model: "gemini-4-hydrogen",
        input: `You are a helpful culinary and travel guide for guests visiting Guma Gumalu A/C Family Restaurant at SH 57, Chinthaputhayapalli, Badvel, Andhra Pradesh 516233. Answer clearly in 2-4 concise paragraphs with practical details. Guest question: ${rawQuery}`,
        tools: [{ type: "google_search" }],
        store: false,
      });

      const sources: Array<{ url: string; title: string }> = [];
      const seenUrls = new Set<string>();
      for (const step of interaction.steps ?? []) {
        if (step.type === "model_output") {
          for (const block of step.content ?? []) {
            if (block.type === "text") {
              for (const ann of block.annotations ?? []) {
                if (ann.type === "url_citation" && ann.url && isSafeHttpUrl(ann.url) && !seenUrls.has(ann.url)) {
                  seenUrls.add(ann.url);
                  sources.push({
                    url: ann.url,
                    title: ann.title?.trim() || ann.url,
                  });
                }
              }
            }
          }
        }
      }

      res.json({
        answer: interaction.output_text ?? "No details found for that query.",
        sources,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Unable to fetch search insights right now.";
      res.status(502).json({ error: message });
    }
  });

  // Google Maps Grounding endpoint using gemini-4-hydrogen
  app.post("/api/maps/grounding", async (req, res) => {
    const rawQuery = typeof req.body?.query === "string" ? req.body.query.trim() : "";
    if (!rawQuery || rawQuery.length > 300) {
      res.status(400).json({ error: "Please enter a valid location or landmark query (up to 300 characters)." });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: "Gemini API key is not configured in Secrets yet. Add GEMINI_API_KEY in Settings > Secrets to use live Maps grounding.",
      });
      return;
    }

    try {
      const lat =
        typeof req.body?.latitude === "number" && Number.isFinite(req.body.latitude)
          ? req.body.latitude
          : BADVEL_COORDS.latitude;
      const lng =
        typeof req.body?.longitude === "number" && Number.isFinite(req.body.longitude)
          ? req.body.longitude
          : BADVEL_COORDS.longitude;

      const interaction = await ai.interactions.create({
        model: "gemini-4-hydrogen",
        input: `Context: Guma Gumalu A/C Family Restaurant, P3RC+XPV, SH 57, Chinthaputhayapalli, Badvel, Andhra Pradesh 516233. Help a visitor with accurate local Badvel directions, nearby landmarks, or dining info: ${rawQuery}`,
        tools: [
          {
            type: "google_maps",
            latitude: lat,
            longitude: lng,
          },
        ],
        store: false,
      });

      const placesByUrl = new Map<
        string,
        { name: string; url: string; reviewSnippets: string[] }
      >();

      for (const step of interaction.steps ?? []) {
        if (step.type === "google_maps_result") {
          for (const resItem of step.result ?? []) {
            for (const place of resItem.places ?? []) {
              if (place.url && isSafeHttpUrl(place.url)) {
                const snippets = Array.isArray(place.review_snippets)
                  ? place.review_snippets
                      .map((s) => (typeof s === "string" ? s : ""))
                      .filter(Boolean)
                  : [];
                placesByUrl.set(place.url, {
                  name: place.name?.trim() || "View on Google Maps",
                  url: place.url,
                  reviewSnippets: snippets,
                });
              }
            }
          }
        } else if (step.type === "model_output") {
          for (const block of step.content ?? []) {
            if (block.type === "text") {
              for (const ann of block.annotations ?? []) {
                if (ann.type === "place_citation" && ann.url && isSafeHttpUrl(ann.url) && !placesByUrl.has(ann.url)) {
                  const snippets = Array.isArray(ann.review_snippets)
                    ? ann.review_snippets
                        .map((s) => (typeof s === "string" ? s : ""))
                        .filter(Boolean)
                    : [];
                  placesByUrl.set(ann.url, {
                    name: ann.name?.trim() || "View Place on Maps",
                    url: ann.url,
                    reviewSnippets: snippets,
                  });
                } else if (ann.type === "url_citation" && ann.url && isSafeHttpUrl(ann.url) && !placesByUrl.has(ann.url)) {
                  placesByUrl.set(ann.url, {
                    name: ann.title?.trim() || "Google Maps Link",
                    url: ann.url,
                    reviewSnippets: [],
                  });
                }
              }
            }
          }
        }
      }

      res.json({
        answer: interaction.output_text ?? "No local map details found.",
        places: Array.from(placesByUrl.values()),
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Unable to fetch Google Maps insights right now.";
      res.status(502).json({ error: message });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      const indexFile = path.join(distPath, "index.html");
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send("Not found");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
