import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ReqRun Next.js Route Handler Example",
  description:
    "Runnable Next.js example that proxies OpenAI-compatible requests through ReqRun from an App Router route handler.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
