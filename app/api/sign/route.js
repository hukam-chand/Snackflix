import { NextResponse } from "next/server";
import { signMovie } from "../../../lib/r2";

export const dynamic = "force-dynamic";

export async function GET(req) {
  const key = new URL(req.url).searchParams.get("key");
  if (!key) {
    return NextResponse.json({ error: "Missing key" }, { status: 400 });
  }

  try {
    const url = await signMovie(key);
    return NextResponse.json({ url });
  } catch (err) {
    return NextResponse.json({ error: "Could not sign link" }, { status: 500 });
  }
}
