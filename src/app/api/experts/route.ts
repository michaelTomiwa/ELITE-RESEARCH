import { NextResponse } from "next/server";
import { getExperts } from "@/lib/data";

export const dynamic = "force-dynamic";

// GET /api/experts — public directory (verified experts only)
export async function GET() {
  return NextResponse.json(await getExperts());
}
