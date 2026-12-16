import type { Metadata } from "next";
import { Baloo_2, Lilita_One } from "next/font/google";
import "./globals.css";

const lilita = Lilita_One({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-lilita",
});

const baloo = Baloo_2({
  weight: ["500", "700", "800"],
  subsets: ["latin"],
  variable: "--font-baloo",
});

export const metadata: Metadata = {
  title: "Nasgor Mualaf",
  description: "Kasir warung Nasgor Mualaf",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={`${lilita.variable} ${baloo.variable}`}>
      <body>{children}</body>
    </html>
  );
}
