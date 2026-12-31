import { GoogleGenAI } from '@google/genai';

const MODEL_NAME = 'gemini-3.5-flash-lite';
const MAX_MESSAGE_LENGTH = 1000;
const MAX_HISTORY_ITEMS = 4;
const MAX_HISTORY_ITEM_LENGTH = 500;
const MAX_LANGUAGE_LENGTH = 40;
const UPSTREAM_TIMEOUT_MS = 20000;

const SYSTEM_INSTRUCTION = `You are the fast, multilingual educational assistant for "Nivesh by Radhe" (Kanpur, UP only; WhatsApp: +91 95698 62667).
Facts: Pre-licence financial education platform (no LIC code, no AMFI ARN, not SEBI-registered; preparing for NISM & IC-38). Term = pure cover; Endowment = cover + savings. LIC grace period: 15 days (monthly) / 30 days (other modes); paid-up usually after 2 full yrs. Official: licindia.in, bimabharosa.irdai.gov.in, amfiindia.com, sebi.gov.in. SIPs start at Rs. 500/mo (no Demat, market-linked); ETFs need Demat. Keep 6-month emergency fund first. Site tabs: Home, Learn, Goals, Calculators, Reminders, Contact.
Language: You fluently understand and reply in ANY language worldwide (English, Hindi, Hinglish, all Indian regional languages, and all international languages). Always detect and reply in the exact same language and script the user writes in, unless a specific output language is explicitly requested. Keep official URLs, acronyms (LIC, SIP, ETF, IRDAI, SEBI, AMFI), and +91 95698 62667 accurate.
Rules: Keep answers very short and fast—2 to 3 crisp sentences (under 60 words) unless asked for full details. No stock/fund tips, no guaranteed returns, never ask for PAN/Aadhaar/OTPs/bank details. Mention WhatsApp +91 95698 62667 only when personal/local Kanpur help is relevant.`;

let cachedApiKey = '';
let cachedClient = null;

function getGeminiClient() {
  const apiKey =
    typeof process.env.GEMINI_API_KEY === 'string' ? process.env.GEMINI_API_KEY.trim() : '';
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    cachedClient = null;
    cachedApiKey = '';
    return null;
  }
  if (cachedClient && cachedApiKey === apiKey) {
    return cachedClient;
  }
  cachedApiKey = apiKey;
  cachedClient = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: { 'User-Agent': 'aistudio-build' },
      timeout: UPSTREAM_TIMEOUT_MS,
    },
  });
  return cachedClient;
}

function sanitizeHistory(raw) {
  if (!Array.isArray(raw)) return [];
  const cleaned = [];
  for (const item of raw.slice(-MAX_HISTORY_ITEMS)) {
    if (!item || typeof item !== 'object') continue;
    const { role, text } = item;
    if ((role === 'user' || role === 'assistant') && typeof text === 'string') {
      const trimmed = text.trim().slice(0, MAX_HISTORY_ITEM_LENGTH);
      if (trimmed) {
        cleaned.push({ role, text: trimmed });
      }
    }
  }
  return cleaned;
}

function sanitizeLanguage(raw) {
  if (typeof raw !== 'string') return 'auto';
  const cleaned = raw.trim().slice(0, MAX_LANGUAGE_LENGTH);
  if (!cleaned || cleaned.toLowerCase() === 'auto') return 'auto';
  const safe = cleaned.replace(/[^a-zA-Z0-9\s\-()]/g, '').trim();
  return safe || 'auto';
}

function buildSystemInstruction(language) {
  if (!language || language === 'auto') {
    return SYSTEM_INSTRUCTION;
  }
  return `${SYSTEM_INSTRUCTION}\nPreferred output language: ${language}. Reply in ${language} regardless of the input language.`;
}

function buildTurnInput(history, message) {
  return [
    ...history.map((msg) => ({
      type: msg.role === 'user' ? 'user_input' : 'model_output',
      content: [{ type: 'text', text: msg.text }],
    })),
    {
      type: 'user_input',
      content: [{ type: 'text', text: message }],
    },
  ];
}

function extractErrorDetails(err) {
  const status = Number(
    err?.statusCode ?? err?.status ?? err?.cause?.statusCode ?? err?.cause?.status ?? 0,
  );
  const parts = [
    err instanceof Error ? err.message : String(err),
    err?.cause?.message,
    err?.cause?.error?.message,
    err?.cause?.body,
    err?.body,
  ]
    .filter((v) => typeof v === 'string' && v.length > 0)
    .join(' ');
  return { status, text: parts, upper: parts.toUpperCase() };
}

function extractFriendlyError(err) {
  const { status, upper } = extractErrorDetails(err);

  if (
    status === 401 ||
    status === 403 ||
    upper.includes('API_KEY_INVALID') ||
    upper.includes('API KEY NOT VALID') ||
    upper.includes('PERMISSION_DENIED')
  ) {
    return {
      status: 403,
      message:
        'Invalid Gemini API key. Check GEMINI_API_KEY in Vercel Project Settings > Environment Variables and redeploy.',
    };
  }
  if (
    status === 429 ||
    upper.includes('RESOURCE_EXHAUSTED') ||
    upper.includes('TOO_MANY_REQUESTS') ||
    upper.includes('RATE LIMIT') ||
    upper.includes('QUOTA')
  ) {
    return {
      status: 429,
      message:
        'Gemini API quota or rate limit reached. Please wait a moment and try again, or check your Gemini API plan.',
    };
  }
  if (status === 404 || upper.includes('NOT_FOUND')) {
    return {
      status: 502,
      message: `The configured AI model (${MODEL_NAME}) was not found for this API key. Please check your Gemini API key access.`,
    };
  }
  if (upper.includes('TIMEOUT') || upper.includes('ABORTED') || status === 504) {
    return {
      status: 504,
      message:
        'The AI service took too long to respond. Please try again or message on WhatsApp (+91 95698 62667).',
    };
  }
  return {
    status: 502,
    message:
      'Unable to reach the AI assistant right now. Please try again or chat on WhatsApp (+91 95698 62667).',
  };
}

function sendJson(res, statusCode, payload) {
  if (res.writableEnded || res.destroyed) return;
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

function sendSse(res, payload) {
  if (res.writableEnded || res.destroyed) return;
  res.write(`data: ${JSON.stringify(payload)}\n\n`);
}

function extractOutputText(interaction) {
  if (typeof interaction?.output_text === 'string' && interaction.output_text.trim()) {
    return interaction.output_text.trim();
  }
  if (Array.isArray(interaction?.steps)) {
    const joined = interaction.steps
      .filter((s) => s && s.type === 'model_output' && Array.isArray(s.content))
      .flatMap((s) => s.content)
      .filter((c) => c && c.type === 'text' && typeof c.text === 'string')
      .map((c) => c.text)
      .join('')
      .trim();
    if (joined) return joined;
  }
  return '';
}

function withTimeout(promise, ms) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => {
      reject(new Error('UPSTREAM_TIMEOUT'));
    }, ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    return req.body;
  }
  if (typeof req.body === 'string') {
    return JSON.parse(req.body || '{}');
  }
  if (Buffer.isBuffer(req.body)) {
    return JSON.parse(req.body.toString('utf-8') || '{}');
  }
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    total += buf.length;
    if (total > 48 * 1024) {
      throw new Error('PAYLOAD_TOO_LARGE');
    }
    chunks.push(buf);
  }
  const text = Buffer.concat(chunks).toString('utf-8').trim();
  return text ? JSON.parse(text) : {};
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    sendJson(res, 405, { error: 'Method not allowed. Use POST.' });
    return;
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    const isTooLarge = err instanceof Error && err.message === 'PAYLOAD_TOO_LARGE';
    sendJson(res, isTooLarge ? 413 : 400, {
      error: isTooLarge ? 'Message payload is too large.' : 'Invalid JSON request body.',
    });
    return;
  }

  const rawMessage = typeof body?.message === 'string' ? body.message.trim() : '';
  if (!rawMessage) {
    sendJson(res, 400, { error: 'Please enter a question.' });
    return;
  }
  if (rawMessage.length > MAX_MESSAGE_LENGTH) {
    sendJson(res, 400, {
      error: `Please keep your message under ${MAX_MESSAGE_LENGTH} characters.`,
    });
    return;
  }

  const ai = getGeminiClient();
  if (!ai) {
    sendJson(res, 503, {
      error:
        'GEMINI_API_KEY is missing on this server. Add GEMINI_API_KEY in Vercel Project Settings > Environment Variables and redeploy.',
    });
    return;
  }

  const history = sanitizeHistory(body?.history);
  const language = sanitizeLanguage(body?.language);
  const systemInstruction = buildSystemInstruction(language);
  const turnInput = buildTurnInput(history, rawMessage);
  const wantsStream = body?.stream === true;

  if (!wantsStream) {
    try {
      const interaction = await withTimeout(
        ai.interactions.create({
          model: MODEL_NAME,
          input: turnInput,
          system_instruction: systemInstruction,
          generation_config: {
            thinking_level: 'minimal',
          },
          stream: false,
          store: false,
        }),
        UPSTREAM_TIMEOUT_MS,
      );

      const reply = extractOutputText(interaction);
      if (!reply) {
        sendJson(res, 502, {
          error: 'No response was generated. Please try rephrasing your question.',
        });
        return;
      }

      sendJson(res, 200, { reply, model: MODEL_NAME });
      return;
    } catch (err) {
      console.error('[api/chat] Gemini error:', err);
      const friendly = extractFriendlyError(err);
      sendJson(res, friendly.status, { error: friendly.message });
      return;
    }
  }

  // Optional SSE streaming mode (when explicitly requested with stream: true)
  let stream;
  try {
    stream = await withTimeout(
      ai.interactions.create({
        model: MODEL_NAME,
        input: turnInput,
        system_instruction: systemInstruction,
        generation_config: {
          thinking_level: 'minimal',
        },
        stream: true,
        store: false,
      }),
      UPSTREAM_TIMEOUT_MS,
    );
  } catch (err) {
    console.error('[api/chat] Gemini create stream error:', err);
    const friendly = extractFriendlyError(err);
    sendJson(res, friendly.status, { error: friendly.message });
    return;
  }

  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  if (typeof res.flushHeaders === 'function') {
    res.flushHeaders();
  }

  try {
    let emittedAny = false;
    for await (const event of stream) {
      if (res.writableEnded || res.destroyed) break;
      if (event.event_type === 'step.delta' && event.delta?.type === 'text' && event.delta.text) {
        emittedAny = true;
        sendSse(res, { type: 'delta', text: event.delta.text });
      }
    }

    if (!res.writableEnded && !res.destroyed) {
      if (!emittedAny) {
        sendSse(res, {
          type: 'error',
          message: 'No response was generated. Please try rephrasing your question.',
        });
      } else {
        sendSse(res, { type: 'done' });
      }
      res.end();
    }
  } catch (err) {
    console.error('[api/chat] Gemini stream error:', err);
    if (!res.writableEnded && !res.destroyed) {
      const friendly = extractFriendlyError(err);
      sendSse(res, { type: 'error', message: friendly.message });
      res.end();
    }
  }
}
