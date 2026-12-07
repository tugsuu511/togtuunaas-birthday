import type { Metadata } from "next";
import { INVITATION, INVITATION_DATE, INVITATION_TITLE } from "@/lib/invitation";
import "./globals.css";

const description = `${INVITATION_DATE}-ны ${INVITATION.time} цагт ${INVITATION.venue}-д болох төрсөн өдрийн баярт урьж байна.`;

export const metadata: Metadata = {
  title: INVITATION_TITLE,
  description,
  icons: { icon: "/uyaral-icon.png" },
  openGraph: {
    title: INVITATION_TITLE,
    description,
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="mn"><body>{children}</body></html>;
}
