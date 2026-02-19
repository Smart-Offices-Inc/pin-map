import { auth } from "@/lib/auth";
import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

export async function POST() {
  if (process.env.ELECTRON_MODE !== "1") {
    const session = await auth();
    if (!session) return new NextResponse(null, { status: 401 });
  }

  revalidateTag("tiles");
  return NextResponse.json({ ok: true });
}
