export default function handler(_req, res) {
  const apiKey =
    typeof process.env.GEMINI_API_KEY === 'string' ? process.env.GEMINI_API_KEY.trim() : '';
  const hasGeminiKey = Boolean(apiKey && apiKey !== 'MY_GEMINI_API_KEY');

  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(
    JSON.stringify({
      ok: true,
      hasGeminiKey,
      model: 'gemini-3.5-flash-lite',
      mode: 'json+sse',
      node: process.version,
    }),
  );
}
