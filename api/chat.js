import { GoogleGenAI } from '@google/genai';

const MODEL_NAME = 'gemini-helium';
const MAX_MESSAGE_LENGTH = 1000;
const MAX_HISTORY_ITEMS = 6;
const MAX_HISTORY_ITEM_LENGTH = 800;

const SYSTEM_INSTRUCTION = `You are the fast, helpful educational assistant for "Nivesh by Radhe" (Kanpur, Uttar Pradesh only; WhatsApp/Phone: +91 95698 62667).

Core facts:
- Status: Pre-licence independent financial education platform. No LIC Agent Code, no AMFI ARN, not a SEBI-registered Investment Adviser; preparing for NISM & IC-38 exams.
- Insurance: Term = pure life cover; Endowment = lower cover + savings. Grace period: 15 days (monthly) / 30 days (other modes). Paid-up: typically 2 full years paid (older bonds: 3 yrs). Verify/pay at licindia.in; grievances at bimabharosa.irdai.gov.in.
- Mutual Funds & ETFs: Market-linked, not guaranteed. Many SIPs start at Rs. 500/month (no Demat needed). ETFs track indices/gold and need a Demat account. Keep a 6-month emergency fund in bank/FD first. Portals: amfiindia.com, sebi.gov.in.
- Site sections: Home (28 Dec 2026 delayed snapshot), Learn (comparisons, timeline, glossary, scam checks), Goals (inflation table), Calculators (SIP, Education, Retirement), Reminders (local device reminders & call booking), Contact (direct WhatsApp inquiry).

Style & rules:
- Reply in the user's language (simple English, Hindi, or Hinglish).
- Be concise, direct, and easy to scan (2–4 short sentences or up to 4 short bullets).
- Never give stock tips, fund picks, or promise guaranteed returns. Never ask for PAN, Aadhaar, OTPs, bank details, or passwords.
- For personal guidance or local Kanpur help, suggest WhatsApp at +91 95698 62667.`;

let cachedApiKey = '';
let cachedClient = null;

function getGeminiClient() {
  const apiKey = typeof process.env.GEMINI_API_KEY === 'string' ? process.env.GEMINI_API_KEY.trim() : '';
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
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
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

function extractFriendlyError(err) {
  const raw = err instanceof Error ? err.message : String(err);
  const upper = raw.toUpperCase();
  if (
    upper.includes('API_KEY_INVALID') ||
    upper.includes('API KEY NOT VALID') ||
    upper.includes('PERMISSION_DENIED') ||
    upper.includes('403')
  ) {
    return {
      status: 403,
      message:
        'Invalid Gemini API key. Check GEMINI_API_KEY in Vercel Project Settings > Environment Variables (or Settings > Secrets) and redeploy.',
    };
  }
  if (upper.includes('RESOURCE_EXHAUSTED') || upper.includes('429') || upper.includes('QUOTA')) {
    return {
      status: 429,
      message:
        'API quota or rate limit reached. Please try again shortly or verify your Gemini API plan.',
    };
  }
  if (upper.includes('NOT_FOUND') || upper.includes('404')) {
    return {
      status: 502,
      message:
        'The configured AI model (gemini-helium) was not found for this API key. Please check your Gemini API key access.',
    };
  }
  return {
    status: 502,
    message:
      'Unable to reach the AI assistant right now. Please try again or chat on WhatsApp (+91 95698 62667).',
  };
}

function sendJson(res, statusCode, payload) {
  if (res.writableEnded) return;
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

function sendSse(res, payload) {
  res.write(`data: ${JSON.stringify(payload)}\n\n`);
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
  const turnInput = buildTurnInput(history, rawMessage);

  let stream;
  try {
    stream = await ai.interactions.create({
      model: MODEL_NAME,
      input: turnInput,
      system_instruction: SYSTEM_INSTRUCTION,
      generation_config: {
        thinking_level: 'minimal',
      },
      stream: true,
      store: false,
    });
  } catch (err) {
    console.error('[api/chat] Gemini create error:', err);
    const friendly = extractFriendlyError(err);
    sendJson(res, friendly.status, { error: friendly.message });
    return;
  }

  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  try {
    if (res.socket && typeof res.socket.setNoDelay === 'function') {
      res.socket.setNoDelay(true);
    }
  } catch {
    // Ignore socket tuning error on serverless adapters
  }
  if (typeof res.flushHeaders === 'function') {
    res.flushHeaders();
  }

  let closed = false;
  res.on('close', () => {
    if (!res.writableEnded) {
      closed = true;
    }
  });

  try {
    let emittedAny = false;
    for await (const event of stream) {
      if (closed) break;
      if (event.event_type === 'step.delta' && event.delta?.type === 'text' && event.delta.text) {
        emittedAny = true;
        sendSse(res, { type: 'delta', text: event.delta.text });
      }
    }

    if (!closed) {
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
    if (!closed) {
      const friendly = extractFriendlyError(err);
      sendSse(res, { type: 'error', message: friendly.message });
      res.end();
    }
  }
}
