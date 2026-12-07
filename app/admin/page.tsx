import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { isRsvpAdminHost, RSVP_ADMIN_HOST } from "@/lib/rsvp-admin";
import AdminDashboard from "./AdminDashboard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Ирцийн хариу · Г.Уяралын төрсөн өдөр",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  if (!RSVP_ADMIN_HOST) notFound();
  if (!isRsvpAdminHost((await headers()).get("host"))) {
    redirect(`https://${RSVP_ADMIN_HOST}/admin`);
  }
  return <AdminDashboard />;
}
