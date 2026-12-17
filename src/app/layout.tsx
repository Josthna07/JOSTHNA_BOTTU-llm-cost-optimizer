import type { Metadata } from "next";
import "./global.css";

export const metadata: Metadata = {
  title: "LLM Cost Optimizer",
  description: "Analyze and optimize your LLM API costs.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}