import { createHash, timingSafeEqual } from "node:crypto";
import { desc } from "drizzle-orm";
import { getDb } from "@/db";
import { rsvps } from "@/db/schema";

export const dynamic = "force-dynamic";

function hash(value: string) {
  return createHash("sha256").update(value).digest();
}

export async function GET(request: Request) {
  const adminKey = process.env.RSVP_ADMIN_KEY;
  const authorization = request.headers.get("authorization");
  if (!adminKey || !authorization || !timingSafeEqual(hash(authorization), hash(`Bearer ${adminKey}`))) {
    return Response.json({ error: "unauthorized" }, { status: 401, headers: { "Cache-Control": "no-store" } });
  }

  try {
    const db = await getDb();
    const responses = await db.select().from(rsvps).orderBy(desc(rsvps.createdAt));
    return Response.json({ responses }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Could not load RSVP responses", error);
    return Response.json({ error: "server_error" }, { status: 500 });
  }
}
