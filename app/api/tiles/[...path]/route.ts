import { auth } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";

const TILE_ORIGIN = "https://tiles.openfreemap.org";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> },
) {
  // A01: Broken Access Control — require authentication (skip in Electron mode)
  if (process.env.ELECTRON_MODE !== "1") {
    const session = await auth();
    if (!session) return new NextResponse(null, { status: 401 });
  }

  const { path } = await params;

  // A10: SSRF — validate every path segment; decode first to catch encoded traversal
  // Allow comma (font-stack glyph URLs: "Noto Sans Regular,Noto Sans Italic") and
  // @ (sprite @2x requests: "sprites@2x.json").
  const SAFE_SEGMENT_RE = /^[a-zA-Z0-9._\-@, ]+$/;
  const isValid =
    path.length > 0 &&
    path.every((seg) => {
      let decoded = seg;
      try {
        decoded = decodeURIComponent(seg);
      } catch {
        /* keep raw */
      }
      return !decoded.includes("..") && SAFE_SEGMENT_RE.test(decoded);
    });
  if (!isValid) return new NextResponse(null, { status: 400 });

  // Re-encode segments cleanly before building the upstream URL
  const safePath = path
    .map((seg) => {
      try {
        return encodeURIComponent(decodeURIComponent(seg));
      } catch {
        return encodeURIComponent(seg);
      }
    })
    .join("/");

  const upstreamUrl = `${TILE_ORIGIN}/${safePath}`;

  let res: Response;
  try {
    res = await fetch(upstreamUrl, {
      next: { revalidate: 86400, tags: ["tiles"] },
    });
  } catch {
    return new NextResponse(null, { status: 502 });
  }

  if (!res.ok) return new NextResponse(null, { status: res.status });

  const body = await res.arrayBuffer();

  // Do NOT forward Content-Encoding: Node.js fetch automatically decompresses
  // the response body before exposing it to JS. Re-sending the original header
  // would tell the browser to decompress already-decompressed data, causing
  // ERR_CONTENT_DECODING_FAILED → TypeError: "Failed to fetch" in MapLibre.
  return new NextResponse(body, {
    headers: {
      "Content-Type":
        res.headers.get("Content-Type") ?? "application/octet-stream",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=604800",
    },
  });
}
