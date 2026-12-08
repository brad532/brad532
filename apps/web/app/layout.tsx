import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "BRADO STREAMS — Live",
  description: "Discover live voices, music and culture from Kenya and beyond."
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
