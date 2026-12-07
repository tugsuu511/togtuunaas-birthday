// This generated Vercel hostname is behind the project's Standard Protection.
export const RSVP_ADMIN_HOST = process.env.VERCEL === "1" ? process.env.RSVP_ADMIN_HOST : undefined;

export function isRsvpAdminHost(host: string | null) {
  return Boolean(RSVP_ADMIN_HOST && host === RSVP_ADMIN_HOST);
}
