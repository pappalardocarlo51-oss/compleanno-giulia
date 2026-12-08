import { list, put } from '@vercel/blob';

const BLOB_PATH = 'giulia/watchlist.json';

export async function GET() {
  try {
    const { blobs } = await list({ prefix: BLOB_PATH, limit: 1 });
    if (blobs.length === 0) {
      return Response.json({ items: null }, { headers: { 'Cache-Control': 'no-store' } });
    }

    const res = await fetch(`${blobs[0].url}?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) {
      return Response.json({ items: null }, { headers: { 'Cache-Control': 'no-store' } });
    }
    const items = await res.json();
    return Response.json({ items }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : 'Failed to read watchlist' },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const body = (await request.json()) as { items?: unknown };
    if (!Array.isArray(body.items)) {
      return Response.json({ error: 'Invalid items payload' }, { status: 400 });
    }

    await put(BLOB_PATH, JSON.stringify(body.items), {
      access: 'public',
      addRandomSuffix: false,
      allowOverwrite: true,
      cacheControlMaxAge: 0,
      contentType: 'application/json',
    });

    return Response.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : 'Failed to save watchlist' },
      { status: 500 }
    );
  }
}
