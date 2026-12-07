import type { Metadata } from "next";
import { INVITATION, INVITATION_DATE, INVITATION_ORIGIN, INVITATION_TITLE } from "@/lib/invitation";
import "./globals.css";

const siteUrl = new URL(INVITATION_ORIGIN);
const shareTitle = `${INVITATION.name} ${INVITATION.age} нас хүрлээ!`;
const description = `${INVITATION_DATE} · ${INVITATION.time} · ${INVITATION.venue}. Анхны төрсөн өдрийн баярт урьж байна.`;
const shareImage = {
  url: new URL("/uyaral-share.jpg", siteUrl),
  width: 1200,
  height: 630,
  type: "image/jpeg",
  alt: "Г.Уяралын зурагтай нэг насны төрсөн өдрийн урилга",
};

export const metadata: Metadata = {
  title: INVITATION_TITLE,
  description,
  icons: { icon: "/uyaral-icon.png" },
  openGraph: {
    title: shareTitle,
    description,
    type: "website",
    url: siteUrl,
    locale: "mn_MN",
    images: [shareImage],
  },
  twitter: {
    card: "summary_large_image",
    title: shareTitle,
    description,
    images: [{ url: shareImage.url, alt: shareImage.alt }],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="mn"><body>{children}</body></html>;
}
