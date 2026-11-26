import { availableModels } from '@/lib/ai';
import { json } from '@/lib/api';

export async function GET() {
  return json(availableModels());
}
