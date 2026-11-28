import express from 'express';
import { createClient } from 'redis';

const PORT = Number(process.env.PORT) || 4000;
const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';
const RATE_LIMIT_MAX = Number(process.env.RATE_LIMIT_MAX) || 5;
const RATE_LIMIT_WINDOW_SEC = Number(process.env.RATE_LIMIT_WINDOW_SEC) || 900;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const VISITS_KEY = 'portfolio:visits';
const MESSAGES_KEY = 'portfolio:messages';

const redis = createClient({ url: REDIS_URL });
redis.on('error', (err) => console.error('Redis error:', err.message));
await redis.connect();

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '16kb' }));

app.get('/api/health', async (_req, res) => {
  try {
    const pong = await redis.ping();
    res.json({ ok: pong === 'PONG', redis: 'connected' });
  } catch (err) {
    res.status(503).json({ ok: false, redis: 'disconnected', error: err.message });
  }
});

app.get('/api/visits', async (_req, res) => {
  try {
    const raw = await redis.get(VISITS_KEY);
    res.json({ visits: Number(raw || 0) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to read visit count' });
  }
});

app.post('/api/visits', async (_req, res) => {
  try {
    const visits = await redis.incr(VISITS_KEY);
    res.json({ visits });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update visit count' });
  }
});

app.post('/api/contact', async (req, res) => {
  const { name = '', email = '', topic = 'General', message = '' } = req.body ?? {};
  const trimmedName = String(name).trim();
  const trimmedEmail = String(email).trim();
  const trimmedTopic = String(topic).trim().slice(0, 80) || 'General';
  const trimmedMessage = String(message).trim();

  if (trimmedName.length < 2 || !EMAIL_PATTERN.test(trimmedEmail) || trimmedMessage.length < 10 || trimmedMessage.length > 1500) {
    return res.status(400).json({ error: 'Please provide a valid name, email, and message (10-1500 chars).' });
  }

  const clientIp = req.ip || 'unknown';
  const rateKey = `ratelimit:contact:${clientIp}`;

  try {
    const count = await redis.incr(rateKey);
    if (count === 1) {
      await redis.expire(rateKey, RATE_LIMIT_WINDOW_SEC);
    }

    if (count > RATE_LIMIT_MAX) {
      const ttl = await redis.ttl(rateKey);
      const retryAfterSeconds = ttl > 0 ? ttl : RATE_LIMIT_WINDOW_SEC;
      res.set('Retry-After', String(retryAfterSeconds));
      return res.status(429).json({
        error: 'Rate limit exceeded. Please wait before sending another message.',
        retryAfterSeconds,
      });
    }

    const entry = JSON.stringify({
      name: trimmedName,
      email: trimmedEmail,
      topic: trimmedTopic,
      message: trimmedMessage,
      ip: clientIp,
      createdAt: new Date().toISOString(),
    });

    await redis.lPush(MESSAGES_KEY, entry);
    await redis.lTrim(MESSAGES_KEY, 0, 99);

    return res.status(201).json({
      ok: true,
      remaining: Math.max(0, RATE_LIMIT_MAX - count),
    });
  } catch (err) {
    console.error('Contact handler error:', err.message);
    return res.status(500).json({ error: 'Unable to process message right now.' });
  }
});

const server = app.listen(PORT, () => {
  console.log(`Portfolio API listening on port ${PORT}`);
});

const shutdown = async () => {
  server.close();
  await redis.quit().catch(() => {});
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
