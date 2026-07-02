const { createClient } = require('redis');

const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';

const pubClient = createClient({ url: REDIS_URL });
const subClient = pubClient.duplicate();
const dataClient = pubClient.duplicate();

[pubClient, subClient, dataClient].forEach((client) => {
  client.on('error', (err) => console.error('Redis Client Error:', err));
});

async function connectRedis() {
  await Promise.all([pubClient.connect(), subClient.connect(), dataClient.connect()]);
}

// ---------- Caching ----------
async function cacheGet(key) {
  const value = await dataClient.get(key);
  return value ? JSON.parse(value) : null;
}

async function cacheSet(key, value, ttlSeconds = 3600) {
  await dataClient.set(key, JSON.stringify(value), { EX: ttlSeconds });
}

async function cacheDel(key) {
  await dataClient.del(key);
}

async function cacheExpire(key, ttlSeconds) {
  await dataClient.expire(key, ttlSeconds);
}

// ---------- Leaderboard (trust score) ----------
async function leaderboardAdd(userId, score) {
  await dataClient.zAdd('leaderboard:trustscore', [{ score, value: userId.toString() }]);
}

async function leaderboardTop(count = 10) {
  return dataClient.zRange('leaderboard:trustscore', 0, count - 1, { REV: true });
}

async function leaderboardRank(userId) {
  const rank = await dataClient.zRevRank('leaderboard:trustscore', userId.toString());
  return rank === null ? null : rank + 1;
}

// ---------- Queue (list-based) ----------
async function queuePush(equipmentId, userId) {
  await dataClient.lPush(`queue:${equipmentId}:users`, userId.toString());
}

async function queuePop(equipmentId) {
  return dataClient.rPop(`queue:${equipmentId}:users`);
}

async function queueList(equipmentId) {
  return dataClient.lRange(`queue:${equipmentId}:users`, 0, -1);
}

async function queueRemove(equipmentId, userId) {
  await dataClient.lRem(`queue:${equipmentId}:users`, 0, userId.toString());
}

// ---------- Pub/Sub ----------
async function publish(channel, message) {
  await pubClient.publish(channel, JSON.stringify(message));
}

async function subscribe(channel, handler) {
  await subClient.subscribe(channel, (message) => {
    handler(JSON.parse(message));
  });
}

module.exports = {
  pubClient,
  subClient,
  dataClient,
  connectRedis,
  cacheGet,
  cacheSet,
  cacheDel,
  cacheExpire,
  leaderboardAdd,
  leaderboardTop,
  leaderboardRank,
  queuePush,
  queuePop,
  queueList,
  queueRemove,
  publish,
  subscribe
};
