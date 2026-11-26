import { getJSON, incr } from './store';

export const DAILY_LIMIT = 100; // manga pages per user per day (UTC)

const key = (uid) => `usage:${uid}:${new Date().toISOString().slice(0, 10)}`;

export async function getUsage(uid) {
  return Number((await getJSON(key(uid))) ?? 0);
}

export async function reserve(uid, n) {
  const used = await getUsage(uid);
  if (used + n > DAILY_LIMIT) return { ok: false, used };
  const total = await incr(key(uid), n, 90_000);
  return { ok: true, used: total };
}

export async function release(uid, n) {
  await incr(key(uid), -n);
}
