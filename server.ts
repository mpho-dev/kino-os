import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const ttsAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const agentPlanSchema = {
  type: Type.OBJECT,
  properties: {
    summary: {
      type: Type.STRING,
      description:
        'A concise 1-sentence human summary of the workflow or answer to display on the compact feature phone screen.',
    },
    spokenResponse: {
      type: Type.STRING,
      description:
        'A brief, friendly spoken confirmation (under 22 words) suitable for voice readback.',
    },
    steps: {
      type: Type.ARRAY,
      description:
        'Ordered list of OS actions to execute sequentially without manual intervention. Leave empty only if the user is just asking a question without requesting any OS action.',
      items: {
        type: Type.OBJECT,
        properties: {
          app: {
            type: Type.STRING,
            description:
              'Target OS app: home, messages, social, commerce, media, browser, calendar, files, or settings.',
          },
          action: {
            type: Type.STRING,
            description:
              'Exact action name: send_message, create_social_post, like_social_post, set_feed_ranking, search_commerce, order_commerce, play_media, browse_web, create_calendar_event, update_calendar_event, delete_calendar_event, create_file, move_file, rename_file, delete_file, update_settings, or open_app.',
          },
          description: {
            type: Type.STRING,
            description:
              'Short plain-language description of this step (max 9 words).',
          },
          params: {
            type: Type.OBJECT,
            description: 'Parameters required for the selected action.',
            properties: {
              contactName: { type: Type.STRING },
              messageText: { type: Type.STRING },
              channel: {
                type: Type.STRING,
                description: 'Messaging app bridge: SMS, WhatsApp, Telegram, or Signal',
              },
              platform: {
                type: Type.STRING,
                description: 'Social network: Reddit, Facebook, X, or LinkedIn',
              },
              subreddit: {
                type: Type.STRING,
                description: 'Subreddit name for Reddit posts, e.g. r/dumbphones',
              },
              postTitle: { type: Type.STRING },
              postText: { type: Type.STRING },
              topic: { type: Type.STRING },
              postId: { type: Type.STRING },
              feedSortMode: {
                type: Type.STRING,
                description: 'agent (Local AI priority) or recent (chronological)',
              },
              commerceQuery: {
                type: Type.STRING,
                description: 'Search term for Commerce Hub, e.g. pizza, coffee, ride, groceries',
              },
              commerceCategory: {
                type: Type.STRING,
                description: 'All, Food, Groceries, or Rides',
              },
              commerceSort: {
                type: Type.STRING,
                description: 'eta (fastest delivery/pickup) or price (lowest cost)',
              },
              commerceOfferId: {
                type: Type.STRING,
                description: 'Optional exact offer ID from Commerce catalog when placing an order',
              },
              mediaType: {
                type: Type.STRING,
                description: 'music or video',
              },
              mediaQuery: {
                type: Type.STRING,
                description: 'Track or video title to play',
              },
              webQuery: {
                type: Type.STRING,
                description: 'Search query or URL to browse in Reader Web',
              },
              eventId: { type: Type.STRING },
              eventTitle: { type: Type.STRING },
              eventDate: {
                type: Type.STRING,
                description: 'YYYY-MM-DD or Today / Tomorrow',
              },
              eventTime: {
                type: Type.STRING,
                description: '24-hour HH:MM format, e.g. 16:30',
              },
              durationMinutes: { type: Type.NUMBER },
              location: { type: Type.STRING },
              notes: { type: Type.STRING },
              fileId: { type: Type.STRING },
              fileName: { type: Type.STRING },
              folder: {
                type: Type.STRING,
                description: 'One of Documents, Notes, Receipts, Archive',
              },
              targetFolder: {
                type: Type.STRING,
                description: 'One of Documents, Notes, Receipts, Archive',
              },
              newName: { type: Type.STRING },
              fileContent: { type: Type.STRING },
              formFactor: {
                type: Type.STRING,
                description: 'Hardware shell: keypad (feature phone) or touch (budget AMOLED smartphone)',
              },
              useServiceTokens: {
                type: Type.BOOLEAN,
                description: 'Apply per-service theme.json brand accent colors',
              },
              themeMode: {
                type: Type.STRING,
                description: 'One of light, dark, timer',
              },
              darkStartTime: {
                type: Type.STRING,
                description: '24-hour HH:MM format, e.g. 19:00',
              },
              darkEndTime: {
                type: Type.STRING,
                description: '24-hour HH:MM format, e.g. 07:00',
              },
              accent: {
                type: Type.STRING,
                description:
                  'Theme accent: pine, cobalt, ochre, crimson, sage, or mono',
              },
              surfaceStyle: {
                type: Type.STRING,
                description: 'Surface style: tonal or outlined',
              },
              textSize: {
                type: Type.STRING,
                description: 'standard, large, or xlarge',
              },
              highContrast: { type: Type.BOOLEAN },
              screenReader: { type: Type.BOOLEAN },
              monoAudio: { type: Type.BOOLEAN },
              reducedMotion: { type: Type.BOOLEAN },
              wifiEnabled: { type: Type.BOOLEAN },
              bluetoothEnabled: { type: Type.BOOLEAN },
              inputMode: {
                type: Type.STRING,
                description: 'voice, keyboard, or t9',
              },
              voiceReadback: { type: Type.BOOLEAN },
              targetApp: {
                type: Type.STRING,
                description:
                  'home, messages, social, commerce, media, browser, calendar, files, or settings',
              },
            },
          },
        },
        required: ['app', 'action', 'description', 'params'],
      },
    },
  },
  required: ['summary', 'spokenResponse', 'steps'],
};

interface NormalizedApiError {
  statusCode: number;
  message: string;
  isQuotaOrRateLimit: boolean;
  isTransient: boolean;
}

function normalizeGeminiError(
  error: unknown,
  fallbackMessage: string,
): NormalizedApiError {
  const rawMessage = error instanceof Error ? error.message : String(error ?? '');
  const statusFromObj =
    typeof error === 'object' && error !== null && 'status' in error
      ? Number((error as { status?: unknown }).status)
      : NaN;

  let parsedCode = Number.isFinite(statusFromObj) ? statusFromObj : 0;
  let parsedStatus = '';
  let parsedMessage = rawMessage;

  const jsonStart = rawMessage.indexOf('{');
  if (jsonStart >= 0) {
    try {
      const payload = JSON.parse(rawMessage.slice(jsonStart)) as {
        error?: { code?: number; status?: string; message?: string };
      };
      if (payload.error?.code) parsedCode = payload.error.code;
      if (payload.error?.status) parsedStatus = payload.error.status;
      if (payload.error?.message) parsedMessage = payload.error.message;
    } catch {
      // Keep raw message if not JSON
    }
  }

  const lower = `${parsedStatus} ${parsedMessage}`.toLowerCase();
  const isQuotaOrRateLimit =
    parsedCode === 429 ||
    parsedStatus === 'RESOURCE_EXHAUSTED' ||
    lower.includes('quota') ||
    lower.includes('rate limit') ||
    lower.includes('resource_exhausted');

  const isAuthError =
    parsedCode === 401 ||
    parsedCode === 403 ||
    parsedStatus === 'PERMISSION_DENIED' ||
    lower.includes('api_key_invalid') ||
    lower.includes('api key not valid');

  const isTransient =
    isQuotaOrRateLimit ||
    parsedCode === 503 ||
    parsedCode === 502 ||
    parsedCode === 504 ||
    parsedStatus === 'UNAVAILABLE';

  if (isQuotaOrRateLimit) {
    return {
      statusCode: 429,
      message:
        'Gemini API quota reached. Wait a moment and retry, or select a billing-enabled API key in Settings > Secrets to increase your quota.',
      isQuotaOrRateLimit: true,
      isTransient: true,
    };
  }

  if (isAuthError) {
    return {
      statusCode: parsedCode === 401 || parsedCode === 403 ? parsedCode : 403,
      message:
        'Gemini API key is invalid or unauthorized. Please check your key in Settings > Secrets.',
      isQuotaOrRateLimit: false,
      isTransient: false,
    };
  }

  if (parsedCode === 503 || parsedStatus === 'UNAVAILABLE') {
    return {
      statusCode: 503,
      message: 'AI service is temporarily busy. Please try again in a moment.',
      isQuotaOrRateLimit: false,
      isTransient: true,
    };
  }

  const cleanMessage =
    parsedMessage && parsedMessage.length < 220 && !parsedMessage.includes('{"error"')
      ? parsedMessage
      : fallbackMessage;

  return {
    statusCode:
      parsedCode >= 400 && parsedCode < 600 ? parsedCode : 500,
    message: cleanMessage,
    isQuotaOrRateLimit: false,
    isTransient,
  };
}

async function withBackoffRetry<T>(
  operation: () => Promise<T>,
  maxAttempts = 2,
  baseDelayMs = 900,
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await operation();
    } catch (err) {
      lastError = err;
      const info = normalizeGeminiError(err, 'Request failed.');
      if (!info.isTransient || attempt === maxAttempts) {
        throw err;
      }
      const jitter = Math.floor(Math.random() * 250);
      await new Promise((resolve) =>
        setTimeout(resolve, baseDelayMs * attempt + jitter),
      );
    }
  }
  throw lastError;
}

interface CachedBrowserPage {
  title: string;
  domain: string;
  summary: string;
  paragraphs: string[];
  sources: { title: string; uri: string }[];
  cachedAt: number;
}

const BROWSER_CACHE_TTL_MS = 10 * 60 * 1000;
const browserCache = new Map<string, CachedBrowserPage>();

function getCachedBrowserPage(key: string): CachedBrowserPage | null {
  const entry = browserCache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.cachedAt > BROWSER_CACHE_TTL_MS) {
    browserCache.delete(key);
    return null;
  }
  return entry;
}

function setCachedBrowserPage(
  key: string,
  page: Omit<CachedBrowserPage, 'cachedAt'>,
): void {
  if (browserCache.size >= 50) {
    const oldestKey = browserCache.keys().next().value;
    if (oldestKey) browserCache.delete(oldestKey);
  }
  browserCache.set(key, { ...page, cachedAt: Date.now() });
}

function isSafePublicHttpUrl(rawUrl: string): URL | null {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    const host = parsed.hostname.toLowerCase();
    if (
      !host ||
      host === 'localhost' ||
      host.endsWith('.local') ||
      host.endsWith('.internal') ||
      host.startsWith('[') ||
      host.includes(':')
    ) {
      return null;
    }
    const ipv4Match = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
    if (ipv4Match) {
      const [a, b] = [Number(ipv4Match[1]), Number(ipv4Match[2])];
      if (
        a === 0 ||
        a === 10 ||
        a === 127 ||
        (a === 169 && b === 254) ||
        (a === 172 && b >= 16 && b <= 31) ||
        (a === 192 && b === 168)
      ) {
        return null;
      }
    }
    return parsed;
  } catch {
    return null;
  }
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&#(\d+);/g, (_m, code) => String.fromCharCode(Number(code)))
    .replace(/\s+/g, ' ')
    .trim();
}

async function fetchDirectReaderPage(
  rawUrl: string,
): Promise<Omit<CachedBrowserPage, 'cachedAt'> | null> {
  const safeUrl = isSafePublicHttpUrl(rawUrl);
  if (!safeUrl) return null;

  try {
    const res = await fetch(safeUrl.toString(), {
      headers: {
        'User-Agent': 'KinoOS-Reader/1.0',
        Accept: 'text/html, text/plain;q=0.8',
      },
      redirect: 'follow',
      signal: AbortSignal.timeout(6000),
    });

    if (!res.ok) return null;
    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    if (!contentType.includes('text/html') && !contentType.includes('text/plain')) {
      return null;
    }

    const html = (await res.text()).slice(0, 260000);
    const domain = safeUrl.hostname.replace(/^www\./, '');

    if (contentType.includes('text/plain')) {
      const blocks = html
        .split(/\r?\n\r?\n+/)
        .map((p) => p.replace(/\s+/g, ' ').trim())
        .filter((p) => p.length > 25)
        .slice(0, 5);
      if (blocks.length === 0) return null;
      return {
        title: domain,
        domain,
        summary: blocks[0].slice(0, 180),
        paragraphs: blocks,
        sources: [{ title: domain, uri: safeUrl.toString() }],
      };
    }

    const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const title = titleMatch ? decodeHtmlEntities(titleMatch[1]) : domain;

    const cleaned = html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
      .replace(/<svg[\s\S]*?<\/svg>/gi, ' ');

    const paragraphs: string[] = [];
    const pRegex = /<p\b[^>]*>([\s\S]*?)<\/p>/gi;
    let match: RegExpExecArray | null;
    while ((match = pRegex.exec(cleaned)) !== null && paragraphs.length < 5) {
      const text = decodeHtmlEntities(match[1].replace(/<[^>]+>/g, ' '));
      if (text.length >= 45 && !paragraphs.includes(text)) {
        paragraphs.push(text.slice(0, 420));
      }
    }

    if (paragraphs.length === 0) return null;

    return {
      title: title.slice(0, 90),
      domain,
      summary: paragraphs[0].slice(0, 180),
      paragraphs,
      sources: [{ title: title.slice(0, 80), uri: safeUrl.toString() }],
    };
  } catch {
    return null;
  }
}

function parseReaderBrowserResponse(
  rawText: string,
  trimmedQuery: string,
  hasUrl: boolean,
  groundingChunks: unknown[],
): Omit<CachedBrowserPage, 'cachedAt'> {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  let title = trimmedQuery;
  let summary = '';
  const paragraphs: string[] = [];

  for (const line of lines) {
    if (/^TITLE:\s*/i.test(line)) {
      title = line.replace(/^TITLE:\s*/i, '').replace(/^#+\s*/, '').trim();
    } else if (/^SUMMARY:\s*/i.test(line)) {
      summary = line.replace(/^SUMMARY:\s*/i, '').trim();
    } else {
      const clean = line
        .replace(/^#+\s*/, '')
        .replace(/\*\*(.*?)\*\*/g, '$1')
        .replace(/\*(.*?)\*/g, '$1')
        .trim();
      if (clean) paragraphs.push(clean);
    }
  }

  if (!summary && paragraphs.length > 0) {
    summary = paragraphs[0];
  }

  const seenUris = new Set<string>();
  const sources: { title: string; uri: string }[] = [];

  for (const chunk of groundingChunks) {
    const web = (chunk as { web?: { uri?: string; title?: string } }).web;
    if (web?.uri && !seenUris.has(web.uri)) {
      seenUris.add(web.uri);
      sources.push({
        title: web.title || web.uri,
        uri: web.uri,
      });
    }
  }

  let domain = 'web.reader';
  if (hasUrl) {
    try {
      domain = new URL(trimmedQuery).hostname.replace(/^www\./, '');
    } catch {
      domain = 'web.reader';
    }
  } else if (sources[0]?.uri) {
    try {
      domain = new URL(sources[0].uri).hostname.replace(/^www\./, '');
    } catch {
      domain = 'web.reader';
    }
  }

  return {
    title,
    domain,
    summary,
    paragraphs:
      paragraphs.length > 0
        ? paragraphs
        : ['No readable summary could be extracted for this query.'],
    sources: sources.slice(0, 5),
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  app.post('/api/agent/plan', async (req, res) => {
    try {
      const { prompt, osState } = req.body as {
        prompt?: string;
        osState?: Record<string, unknown>;
      };

      if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
        res.status(400).json({ error: 'Command prompt is required.' });
        return;
      }

      if (!process.env.GEMINI_API_KEY) {
        res.status(500).json({
          error:
            'GEMINI_API_KEY is not configured. Please check your Secrets panel.',
        });
        return;
      }

      const systemInstruction = `You are the compact, local-first AI agent built into Kino OS, an intent-centric headless operating system for budget mobile hardware.
Your role is to interpret voice or typed commands and plan reliable single-step or multi-step workflows across the OS hubs (Comms via SMS/WhatsApp/Telegram/Signal, Feed Hub via Reddit/Facebook/X/LinkedIn, Commerce Hub for Food/Groceries/Rides, Media, Reader Web Browser, Calendar, Files, Settings) without manual intervention.

Rules:
1. Read the provided OS state carefully so you use exact existing IDs (eventId, fileId, postId) and contact names whenever modifying, moving, deleting, or replying to existing items.
2. Break complex requests into clean sequential steps across multiple hubs.
3. For messaging, match the requested bridge channel (SMS, WhatsApp, Telegram, Signal) if specified, otherwise preserve the contact's existing channel.
4. For social posts, set platform to "Reddit" (with subreddit like "r/dumbphones" and postTitle), "Facebook", "X", or "LinkedIn" based on user intent. Use set_feed_ranking with feedSortMode ("agent" or "recent") when asked to sort or rank the feed.
5. For food delivery, groceries, or rides (e.g. "search pizza", "book a ride", "compare prices"), emit search_commerce (with commerceQuery, commerceCategory, commerceSort: "eta" or "price") or order_commerce if the user asks to place an order immediately.
6. For playing music or video, emit play_media with mediaType ("music" or "video") and mediaQuery.
7. For internet search or opening websites, emit browse_web with webQuery.
8. For file organization tasks (e.g. "move all receipts to Receipts"), inspect every matching file in the state and emit a move_file step for each matching fileId.
9. For theme, hardware form factor (keypad vs budget AMOLED touch), service theme.json tokens, connectivity, or accessibility commands, use update_settings with formFactor, useServiceTokens, themeMode, darkStartTime, darkEndTime, accent, surfaceStyle, textSize, highContrast, screenReader, monoAudio, reducedMotion, wifiEnabled, bluetoothEnabled, inputMode, or voiceReadback.
10. Keep text messages, social posts, and summaries concise, natural, and crisp.`;

      const userContent = `Current OS State:\n${JSON.stringify(osState ?? {}, null, 2)}\n\nUser Command:\n"${prompt.trim()}"`;

      let response;
      try {
        response = await withBackoffRetry(() =>
          ai.models.generateContent({
            model: 'gemini-4-hydrogen',
            contents: userContent,
            config: {
              systemInstruction,
              responseMimeType: 'application/json',
              responseSchema: agentPlanSchema,
              thinkingConfig: {
                thinkingLevel: ThinkingLevel.LOW,
              },
            },
          }),
        );
      } catch (primaryErr) {
        const primaryInfo = normalizeGeminiError(
          primaryErr,
          'Failed to plan agent workflow.',
        );
        if (!primaryInfo.isQuotaOrRateLimit) {
          throw primaryErr;
        }
        // Fallback to separate free-tier quota bucket on gemini-3.1-flash-lite
        response = await ai.models.generateContent({
          model: 'gemini-3.1-flash-lite',
          contents: userContent,
          config: {
            systemInstruction,
            responseMimeType: 'application/json',
            responseSchema: agentPlanSchema,
          },
        });
      }

      const raw = (response.text ?? '').trim();
      if (!raw) {
        res.status(502).json({ error: 'Agent returned an empty plan.' });
        return;
      }

      const parsed = JSON.parse(raw);
      res.json(parsed);
    } catch (error) {
      const info = normalizeGeminiError(
        error,
        'Failed to plan agent workflow.',
      );
      if (info.statusCode >= 500) {
        console.error('Agent plan error:', info.message);
      }
      res.status(info.statusCode).json({ error: info.message });
    }
  });

  app.post('/api/browser/browse', async (req, res) => {
    try {
      const { query } = req.body as { query?: string };
      if (!query || typeof query !== 'string' || !query.trim()) {
        res.status(400).json({ error: 'Enter a search query or web address.' });
        return;
      }

      const trimmed = query.trim();
      const cacheKey = trimmed.toLowerCase();
      const cached = getCachedBrowserPage(cacheKey);
      if (cached) {
        res.json({
          title: cached.title,
          domain: cached.domain,
          summary: cached.summary,
          paragraphs: cached.paragraphs,
          sources: cached.sources,
        });
        return;
      }

      if (!process.env.GEMINI_API_KEY) {
        res.status(500).json({
          error:
            'GEMINI_API_KEY is not configured. Please check your Secrets panel.',
        });
        return;
      }

      const hasUrl = /^https?:\/\//i.test(trimmed);
      const tools: Array<Record<string, unknown>> = [{ googleSearch: {} }];
      if (hasUrl) {
        tools.push({ urlContext: {} });
      }

      const browserSystemInstruction = `You are Kino Reader Web, a minimalist feature-phone web browser renderer.
Format your response cleanly as plain readable prose optimized for a small display:
- Line 1: A concise page title prefixed with "TITLE: " (max 8 words).
- Line 2: A 1-sentence TL;DR prefixed with "SUMMARY: ".
- Following lines: 3 to 4 crisp, factual, clutter-free paragraphs separated by blank lines. Avoid markdown tables, heavy bullet nesting, or raw URLs in the prose.`;

      const browserPrompt = hasUrl
        ? `Read and distill the web page at ${trimmed} for a compact 2.8-inch feature phone Reader Browser.`
        : `Search the live web for "${trimmed}" and produce a clean, accurate Reader Browser page for a compact 2.8-inch feature phone screen.`;

      let response;
      try {
        response = await withBackoffRetry(() =>
          ai.models.generateContent({
            model: 'gemini-4-hydrogen',
            contents: browserPrompt,
            config: {
              systemInstruction: browserSystemInstruction,
              tools,
              thinkingConfig: {
                thinkingLevel: ThinkingLevel.LOW,
              },
            },
          }),
        );
      } catch (primaryErr) {
        const primaryInfo = normalizeGeminiError(
          primaryErr,
          'Unable to load web page.',
        );
        if (!primaryInfo.isQuotaOrRateLimit) {
          throw primaryErr;
        }

        // If user entered a direct public URL, try direct live HTML reader fetch first
        if (hasUrl) {
          const directPage = await fetchDirectReaderPage(trimmed);
          if (directPage) {
            setCachedBrowserPage(cacheKey, directPage);
            res.json(directPage);
            return;
          }
        }

        // Try separate model quota bucket with Google Search grounding
        try {
          response = await ai.models.generateContent({
            model: 'gemini-3.1-flash-lite',
            contents: browserPrompt,
            config: {
              systemInstruction: browserSystemInstruction,
              tools,
            },
          });
        } catch (liteSearchErr) {
          const liteSearchInfo = normalizeGeminiError(
            liteSearchErr,
            'Unable to load web page.',
          );
          if (!liteSearchInfo.isQuotaOrRateLimit) {
            throw liteSearchErr;
          }
          // If Google Search grounding tool quota is exhausted, try ungrounded reader summary on gemini-3.1-flash-lite
          response = await ai.models.generateContent({
            model: 'gemini-3.1-flash-lite',
            contents: `Provide a concise, factual Reader Browser overview for "${trimmed}" formatted for a compact 2.8-inch feature phone screen.`,
            config: {
              systemInstruction: browserSystemInstruction,
            },
          });
        }
      }

      const rawText = (response.text ?? '').trim();
      const groundingChunks =
        response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];

      const page = parseReaderBrowserResponse(
        rawText,
        trimmed,
        hasUrl,
        groundingChunks,
      );
      setCachedBrowserPage(cacheKey, page);
      res.json(page);
    } catch (error) {
      const info = normalizeGeminiError(error, 'Unable to load web page.');
      if (info.statusCode >= 500) {
        console.error('Browser route error:', info.message);
      }
      res.status(info.statusCode).json({ error: info.message });
    }
  });

  app.post('/api/audio/transcribe', async (req, res) => {
    try {
      const { audioBase64, mimeType } = req.body as {
        audioBase64?: string;
        mimeType?: string;
      };

      if (!audioBase64 || typeof audioBase64 !== 'string') {
        res
          .status(400)
          .json({ error: 'Audio data is required for transcription.' });
        return;
      }

      if (!process.env.GEMINI_API_KEY) {
        res.status(500).json({
          error:
            'GEMINI_API_KEY is not configured. Please check your Secrets panel.',
        });
        return;
      }

      const response = await withBackoffRetry(() =>
        ai.models.generateContent({
          model: 'gemini-3.5-transcribe',
          contents: {
            parts: [
              {
                inlineData: {
                  mimeType: mimeType || 'audio/webm',
                  data: audioBase64,
                },
              },
              {
                text: 'Transcribe this voice recording accurately as clean plain text without timestamps or extra commentary.',
              },
            ],
          },
        }),
      );

      const transcript = (response.text ?? '').trim();
      res.json({ transcript });
    } catch (error) {
      const info = normalizeGeminiError(error, 'Failed to transcribe audio.');
      if (info.statusCode >= 500) {
        console.error('Audio transcription error:', info.message);
      }
      res.status(info.statusCode).json({ error: info.message });
    }
  });

  app.post('/api/audio/speak', async (req, res) => {
    try {
      const { text } = req.body as { text?: string };
      if (!text || typeof text !== 'string' || !text.trim()) {
        res.status(400).json({ error: 'Text is required for speech output.' });
        return;
      }

      if (!process.env.GEMINI_API_KEY) {
        res.status(500).json({
          error:
            'GEMINI_API_KEY is not configured. Please check your Secrets panel.',
        });
        return;
      }

      const response = await withBackoffRetry(() =>
        ttsAi.models.generateContent({
          model: 'gemini-3.8-flash-lite-tts',
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: text.trim(),
                  speechMetadata: {
                    style: 'Calm, concise, clear pocket assistant voice',
                  },
                },
              ],
            },
          ],
          config: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: 'Kore' },
              },
            },
          },
        }),
      );

      const base64Audio =
        response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

      if (!base64Audio) {
        res.status(502).json({ error: 'No audio was generated.' });
        return;
      }

      res.json({ audioBase64: base64Audio, mimeType: 'audio/wav' });
    } catch (error) {
      const info = normalizeGeminiError(error, 'Failed to generate speech.');
      if (info.statusCode >= 500) {
        console.error('TTS generation error:', info.message);
      }
      res.status(info.statusCode).json({ error: info.message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Kino OS server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
