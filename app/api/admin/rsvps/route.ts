import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { rsvps } from "@/db/schema";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const db = await getDb();
    const responses = await db.select().from(rsvps).orderBy(desc(rsvps.createdAt));
    return Response.json({ responses }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Could not load RSVP responses", error);
    return Response.json({ error: "server_error" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const id = new URL(request.url).searchParams.get("id");
  if (!id?.trim() || id.length > 128) {
    return Response.json({ error: "invalid_id" }, { status: 400 });
  }

  try {
    const db = await getDb();
    await db.delete(rsvps).where(eq(rsvps.id, id));
    return new Response(null, { status: 204 });
  } catch (error) {
    console.error("Could not delete RSVP response", error);
    return Response.json({ error: "server_error" }, { status: 500 });
  }
}
