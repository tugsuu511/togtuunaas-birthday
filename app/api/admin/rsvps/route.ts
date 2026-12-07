import { desc } from "drizzle-orm";
import { getDb } from "@/db";
import { rsvps } from "@/db/schema";
import { isRsvpAdminHost } from "@/lib/rsvp-admin";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!isRsvpAdminHost(request.headers.get("host"))) {
    return Response.json({ error: "forbidden" }, { status: 403, headers: { "Cache-Control": "no-store" } });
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
