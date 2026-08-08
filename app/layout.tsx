import type { Metadata } from "next";
import { Imbue, Victor_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const imbue = Imbue({
  subsets: ["latin"],
  variable: "--font-imbue",
});

const victorMono = Victor_Mono({
  subsets: ["latin"],
  variable: "--font-victor-mono",
});

export const metadata: Metadata = {
  title: "HH Goa Builder Studio",
  description: "Less Noise. More Signal.",
  icons: {
    icon: "/assets/icons/icon-app-icon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${imbue.variable} ${victorMono.variable} antialiased`}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
