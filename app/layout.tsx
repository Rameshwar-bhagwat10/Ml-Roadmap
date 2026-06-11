import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DevRoadmap | Track Your Coding Journey",
  description: "Accelerate your developer skills with our interactive weekly roadmap, progress tracking, and group learning dashboards.",
  keywords: ["roadmap", "developer", "learning path", "progress tracker", "coding", "software engineering"],
  authors: [{ name: "DevRoadmap Team" }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}
