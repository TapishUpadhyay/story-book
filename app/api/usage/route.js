import { getUser } from '@/lib/auth';
import { getUsage, DAILY_LIMIT } from '@/lib/limits';
import { json, fail } from '@/lib/api';

export async function GET() {
  const user = await getUser();
  if (!user) return fail('Sign in to continue.', 401);
  return json({ used: await getUsage(user.id), limit: DAILY_LIMIT });
}
