import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CampusCompass | College Discovery Platform",
  description:
    "A full-stack college discovery MVP with search, filters, comparison, predictor, auth, and saved decisions."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
