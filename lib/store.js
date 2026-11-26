import { Redis } from '@upstash/redis';

const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
const redis = url && token ? new Redis({ url, token }) : null;
const mem = globalThis.__sb_mem || (globalThis.__sb_mem = new Map());

export const usingRedis = Boolean(redis);

export async function getJSON(key) {
  if (redis) return (await redis.get(key)) ?? null;
  return mem.has(key) ? JSON.parse(mem.get(key)) : null;
}

export async function setJSON(key, val) {
  if (redis) return void (await redis.set(key, val));
  mem.set(key, JSON.stringify(val));
}

export async function del(key) {
  if (redis) return void (await redis.del(key));
  mem.delete(key);
}

export async function incr(key, by, ttl) {
  if (redis) {
    const v = await redis.incrby(key, by);
    if (ttl && v === by) await redis.expire(key, ttl);
    return v;
  }
  const cur = Number(mem.get(key) || 0) + by;
  mem.set(key, String(cur));
  return cur;
}

export async function listAdd(key, id) {
  if (redis) return void (await redis.lpush(key, id));
  const l = mem.has(key) ? JSON.parse(mem.get(key)) : [];
  l.unshift(id);
  mem.set(key, JSON.stringify(l));
}

export async function listGet(key) {
  if (redis) return (await redis.lrange(key, 0, 49)) || [];
  return mem.has(key) ? JSON.parse(mem.get(key)).slice(0, 50) : [];
}

export async function listRemove(key, id) {
  if (redis) return void (await redis.lrem(key, 0, id));
  const l = mem.has(key) ? JSON.parse(mem.get(key)) : [];
  mem.set(key, JSON.stringify(l.filter((x) => x !== id)));
}

export async function hset(key, field, val) {
  if (redis) return void (await redis.hset(key, { [field]: val }));
  const h = mem.has(key) ? JSON.parse(mem.get(key)) : {};
  h[field] = val;
  mem.set(key, JSON.stringify(h));
}

export async function hgetall(key) {
  if (redis) return (await redis.hgetall(key)) || {};
  return mem.has(key) ? JSON.parse(mem.get(key)) : {};
}
