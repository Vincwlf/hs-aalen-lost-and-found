import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Digitales Campus-Fundbüro | Studentischer Prototyp",
  description:
    "Nicht-kommerzieller studentischer Prototyp für ein digitales Campus-Fundbüro im Rahmen einer Lehrveranstaltung.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="de">
      <body className={`${inter.className} bg-[#F3F5F7] text-[#344054] antialiased selection:bg-[#173653] selection:text-white`}>
        <div className="bg-amber-50 border-b border-amber-200 text-amber-950 px-4 py-2 text-center text-xs sm:text-sm">
          <strong>Studentischer Prototyp:</strong> Nicht-kommerzielles Studienprojekt – kein offizielles Angebot der Hochschule Aalen. Bitte nur{" "}
          <strong>fiktive Testdaten</strong> eingeben.{" "}
          <a
            href="/impressum"
            className="underline font-semibold hover:text-amber-800 ml-1"
          >
            Info & Datenschutz
          </a>
        </div>
        {children}
      </body>
    </html>
  );
}