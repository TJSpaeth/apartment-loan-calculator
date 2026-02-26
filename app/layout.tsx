import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  metadataBase: new URL("https://apartmentloancalculator.com"),
  title: "Apartment Loan Calculator | Stabilized Multifamily Loan Proceeds",
  description:
    "A 60‑second stabilized multifamily loan sizing tool. Estimate NOI, indicative proceeds, and a market rate range — then request a more precise review.",
  openGraph: {
    title: "Apartment Loan Calculator",
    description:
      "Estimate NOI, indicative proceeds, and a market rate range for stabilized multifamily.",
    url: "https://apartmentloancalculator.com",
    siteName: "Apartment Loan Calculator",
    type: "website",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="min-h-screen">
          {children}
        </div>
      </body>
    </html>
  );
}
