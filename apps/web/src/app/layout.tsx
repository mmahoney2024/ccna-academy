import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { ThemeScript } from "@/components/theme/theme-script";
import { ThemeProvider } from "@/components/theme/theme-provider";

export const metadata: Metadata = {
  title: {
    default: "CCNA Academy",
    template: "%s · CCNA Academy",
  },
  description:
    "Practice exams, adaptive learning, an IOS CLI simulator, flashcards, and an AI tutor for the Cisco CCNA 200-301 exam.",
  applicationName: "CCNA Academy",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
