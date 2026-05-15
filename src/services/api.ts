import { SandalwoodTree, SecurityAlert } from '../types';

async function parseJson<T>(res: Response): Promise<T> {
  const text = await res.text();
  if (!res.ok) {
    let detail = text;
    try {
      const j = JSON.parse(text) as { error?: string };
      if (j?.error) detail = j.error;
    } catch {
      /* ignore */
    }
    throw new Error(detail || res.statusText);
  }
  return text ? (JSON.parse(text) as T) : ({} as T);
}

export async function fetchTrees(): Promise<SandalwoodTree[]> {
  const res = await fetch('/api/trees');
  return parseJson<SandalwoodTree[]>(res);
}

export async function createTree(
  body: Omit<SandalwoodTree, 'id' | 'createdAt' | 'lastUpdated'> & { id?: string },
): Promise<SandalwoodTree> {
  const res = await fetch('/api/trees', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return parseJson<SandalwoodTree>(res);
}

export async function deleteTree(id: string): Promise<void> {
  const res = await fetch(`/api/trees/${encodeURIComponent(id)}`, { method: 'DELETE' });
  if (!res.ok) await parseJson(res);
}

export async function fetchAlerts(): Promise<SecurityAlert[]> {
  const res = await fetch('/api/alerts');
  return parseJson<SecurityAlert[]>(res);
}

export async function fetchStats(): Promise<{
  treeCount: number;
  avgTreeAge: number;
  estimatedMaturityPercent: number;
}> {
  const res = await fetch('/api/stats');
  return parseJson(res);
}

export async function postPanic(body: {
  lat?: number | null;
  lng?: number | null;
  message?: string;
}): Promise<SecurityAlert> {
  const res = await fetch('/api/panic', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return parseJson<SecurityAlert>(res);
}
