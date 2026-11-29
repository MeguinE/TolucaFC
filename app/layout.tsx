import type { Metadata } from "next";
import { Geist, Barlow_Condensed } from "next/font/google";
import { ThemeProvider } from "next-themes";
import "./globals.css";

const defaultUrl = process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(defaultUrl),
  title: "Toluca Altas Montañas — Academia de Fútbol",
  description:
    "Academia filial de Club Toluca en la región Altas Montañas. Formación, disciplina y mentalidad ganadora para niños y jóvenes.",
  openGraph: {
    title: "Toluca Altas Montañas — Academia de Fútbol",
    description:
      "Niños y jóvenes de 4 a 17 años en Río Blanco y Jalapilla. Solicita tu prueba.",
    locale: "es_MX",
    type: "website",
  },
};

const geistSans = Geist({
  variable: "--font-geist-sans",
  display: "swap",
  subsets: ["latin"],
});

const display = Barlow_Condensed({
  variable: "--font-display",
  display: "swap",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body className={`${geistSans.className} ${display.variable} antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
