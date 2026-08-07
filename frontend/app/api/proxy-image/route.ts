import { NextRequest, NextResponse } from 'next/server';

// Allowlist of trusted image CDN hostnames
const ALLOWED_HOSTS = [
  'images.unsplash.com',
  'plus.unsplash.com',
  'source.unsplash.com',
  'image.canva.com',
  'thumbnail.canva.com',
  'export.canva.com',
  'picsum.photos',
  'images.adobe.io',
  'stock.adobe.io',
  'gen.pollinations.ai',
  'media.pollinations.ai',
];

export async function GET(req: NextRequest): Promise<NextResponse> {
  const { searchParams } = new URL(req.url);
  const url = searchParams.get('url');

  if (!url) {
    return NextResponse.json({ error: 'Missing URL parameter' }, { status: 400 });
  }

  // Validate the URL host is in the allowlist
  let parsedUrl: URL;
  try {
    parsedUrl = new URL(url);
  } catch {
    return NextResponse.json({ error: 'Invalid URL' }, { status: 400 });
  }

  const isAllowed = ALLOWED_HOSTS.some(
    (host) => parsedUrl.hostname === host || parsedUrl.hostname.endsWith(`.${host}`)
  );
  if (!isAllowed) {
    return NextResponse.json({ error: `Host not allowed: ${parsedUrl.hostname}` }, { status: 403 });
  }

  try {
    const res = await fetch(url);
    if (!res.ok) {
      return NextResponse.json(
        { error: `Failed to fetch remote image: ${res.statusText}` },
        { status: res.status }
      );
    }

    const contentType = res.headers.get('Content-Type') || 'image/png';
    const buffer = await res.arrayBuffer();

    const headers = new Headers();
    headers.set('Content-Type', contentType);
    headers.set('Access-Control-Allow-Origin', '*');
    headers.set('Cache-Control', 'public, max-age=86400, s-maxage=86400, stale-while-revalidate=600');

    return new NextResponse(buffer, { headers });
  } catch (err) {
    console.error('[proxy-image] Error proxying image:', err);
    return NextResponse.json({ error: 'Internal server error proxying image' }, { status: 500 });
  }
}

export const runtime = 'nodejs';
