/**
 * Socket.IO Industry-Grade Server
 * --------------------------------
 * Features:
 *  - JWT auth from HttpOnly cookie (authToken) or Authorization: Bearer <token>
 *  - Redis adapter for horizontal scaling (@socket.io/redis-adapter)
 *  - Presence tracking in Redis (cross-instance)
 *  - Per-user rate limiting (Redis sliding window)
 *  - Structured logging with pino
 *  - Payload validation with zod
 *  - Rooms: each user joins a personal room (user:<id>)
 *  - Graceful shutdown
 *
 * Env:
 *  - JWTPRIVATEKEY=<jwt secret>
 *  - REDIS_URL=redis://localhost:6379
 *  - LOG_LEVEL=info|debug|warn|error
 *
 * Install:
 *  npm i socket.io @socket.io/redis-adapter ioredis jsonwebtoken zod pino cookie
 *
 * Usage:
 *  const httpServer = app.listen(PORT);
 *  const { createSocketIOServer } = require('./socketioServer');
 *  const close = await createSocketIOServer(httpServer, { messageRepo, userRepo });
 *  // call close() on shutdown
 */

/*const { Server } = require('socket.io');
const { createAdapter } = require('@socket.io/redis-adapter');
const Redis = require('ioredis');
const jwt = require('jsonwebtoken');
const { z } = require('zod');
const pino = require('pino');
const cookie = require('cookie');
const crypto = require('crypto');

const logger = pino({ level: process.env.LOG_LEVEL || 'info' });

function createRedisClients() {
  const url = process.env.REDIS_URL || 'redis://localhost:6379';
  const pub = new Redis(url);
  const sub = new Redis(url);
  const kv = new Redis(url); // general-purpose
  return { pub, sub, kv };
}

// -------- Validation --------
const MessageSendSchema = z.object({
  recipient: z.string().min(1),
  text: z.string().min(1).max(5000),
  cid: z.string().optional(),
});

// -------- Rate Limiter (sliding window) --------
async function checkRateLimit(redis, userId, limit = 20, windowSec = 1) {
  const key = `ratelimit:${userId}`;
  const count = await redis.incr(key);
  if (count === 1) await redis.expire(key, windowSec);
  return count <= limit;
}

// -------- Presence Helpers --------
async function incrementPresence(redis, userId) {
  const key = `presence:count:${userId}`;
  const newCount = await redis.incr(key);
  if (newCount === 1) await redis.sadd('presence:online', userId);
  return newCount;
}

async function decrementPresence(redis, userId) {
  const key = `presence:count:${userId}`;
  const newCount = await redis.decr(key);
  if (newCount <= 0) {
    await redis.del(key);
    await redis.srem('presence:online', userId);
  }
  return Math.max(0, newCount);
}

async function getOnlineUserIds(redis) {
  return redis.smembers('presence:online');
}

// -------- Auth Middleware for Socket.IO --------
function buildAuthMiddleware(secret) {
  return (socket, next) => {
    try {
      // Prefer cookie 'authToken'; fallback to Authorization header
      const hdrCookie = socket.handshake.headers.cookie;
      let token = null;
      if (hdrCookie) {
        const parsed = cookie.parse(hdrCookie);
        token = parsed['authToken'] || null;
      }
      if (!token) {
        const auth = socket.handshake.headers['authorization'];
        if (auth && auth.startsWith('Bearer ')) token = auth.slice(7);
      }
      if (!token) return next(new Error('Unauthorized: token missing'));

      const payload = jwt.verify(token, secret);
      if (!payload || !payload._id) return next(new Error('Unauthorized: invalid token'));

      socket.user = {
        id: String(payload._id),
        name: [payload.firstName, payload.lastName].filter(Boolean).join(' '),
      };
      return next();
    } catch (err) {
      return next(new Error('Unauthorized: ' + err.message));
    }
  };
}

// -------- Core Factory --------
async function createSocketIOServer(httpServer, deps = {}) {
  const { pub, sub, kv } = createRedisClients();

  const {
    messageRepo = createDefaultMessageRepo(),
    userRepo = createDefaultUserRepo(),
    cors = { origin: true, credentials: true },
  } = deps;

  const io = new Server(httpServer, {
    cors,
    // transports left default; Socket.IO handles fallbacks
  });

  // Redis adapter for horizontal scaling
  io.adapter(createAdapter(pub, sub));

  // Auth middleware
  io.use(buildAuthMiddleware(process.env.JWTPRIVATEKEY));

  // Utility: broadcast presence list to all clients
  async function broadcastPresence() {
    try {
      const userIds = await getOnlineUserIds(kv);
      const users = await userRepo.bulkGet(userIds);
      io.emit('presence:update', users);
    } catch (err) {
      logger.error({ err }, 'broadcastPresence failed');
    }
  }

  io.on('connection', async (socket) => {
    const userId = socket.user.id;
    const username = socket.user.name;

    try {
      // join personal room
      const room = `user:${userId}`;
      await socket.join(room);

      // presence++ and broadcast
      await incrementPresence(kv, userId);
      await broadcastPresence();

      logger.info({ userId }, 'socket connected');

      // handle message send
      socket.on('message:send', async (payload) => {
        // validate
        const parsed = MessageSendSchema.safeParse(payload);
        if (!parsed.success) {
          socket.emit('error', { code: 'VALIDATION', issues: parsed.error.issues });
          return;
        }

        // rate-limit
        const allowed = await checkRateLimit(kv, userId, 20, 1);
        if (!allowed) {
          socket.emit('error', { code: 'RATE_LIMIT', message: 'Too many messages. Slow down.' });
          return;
        }

        const { recipient, text, cid } = parsed.data;

        // ensure recipient exists
        const recipientUser = await userRepo.get(recipient);
        if (!recipientUser) {
          socket.emit('error', { code: 'INVALID_RECIPIENT' });
          return;
        }

        // persist message
        let doc;
        try {
          doc = await messageRepo.create({ sender: userId, recipient, text });
        } catch (err) {
          logger.error({ err }, 'message persist failed');
          socket.emit('error', { code: 'PERSIST_FAIL' });
          return;
        }

        // ack to sender
        socket.emit('message:ack', { cid: cid || null, id: doc.id, createdAt: doc.createdAt });

        // deliver to recipient's room
        const outbound = { id: doc.id, sender: userId, text: doc.text, createdAt: doc.createdAt };
        io.to(`user:${recipient}`).emit('message:receive', outbound);
      });

      // optional: client can ask for presence on demand
      socket.on('presence:list', async () => {
        const userIds = await getOnlineUserIds(kv);
        const users = await userRepo.bulkGet(userIds);
        socket.emit('presence:update', users);
      });

      // disconnect
      socket.on('disconnect', async (reason) => {
        try {
          await decrementPresence(kv, userId);
          await broadcastPresence();
          logger.info({ userId, reason }, 'socket disconnected');
        } catch (err) {
          logger.error({ err }, 'disconnect cleanup failed');
        }
      });
    } catch (err) {
      logger.error({ err }, 'connection setup failed');
      try { await socket.disconnect(true); } catch {}
    }
  });

  // Graceful shutdown
  async function close() {
    logger.info('Shutting down Socket.IO server');
    try { io.removeAllListeners(); } catch {}
    try { await io.close(); } catch {}
    try { pub.disconnect(); sub.disconnect(); kv.disconnect(); } catch {}
  }

  process.on('SIGINT', close);
  process.on('SIGTERM', close);

  return close;
}

// -------- Default Repos (replace with your DB layer) --------
function createDefaultMessageRepo() {
  const store = new Map();
  return {
    async create({ sender, recipient, text }) {
      const id = crypto.randomUUID();
      const createdAt = new Date().toISOString();
      const doc = { id, sender, recipient, text, createdAt };
      store.set(id, doc);
      return doc;
    },
  };
}

function createDefaultUserRepo() {
  const users = new Map();
  return {
    async get(id) {
      return users.get(id) || null;
    },
    async bulkGet(ids) {
      return ids.map((id) => users.get(id) || { id, username: `User ${id}`, avatarLink: null });
    },
  };
}

module.exports = { createSocketIOServer };*/
