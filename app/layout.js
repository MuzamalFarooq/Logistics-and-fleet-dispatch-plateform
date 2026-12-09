import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  metadataBase: new URL("https://cargonex.muzamal.site"),
  title: {
    default: "Fleet Operations",
    template: "%s · Fleet Operations",
  },
  description:
    "Set up an organization workspace, manage team roles, and invite members. Fleet and dispatch modules are planned.",
  openGraph: {
    type: "website",
    title: "Fleet Operations",
    description:
      "A workspace foundation for logistics teams, with member roles and invitations available today.",
    siteName: "Fleet Operations",
  },
  twitter: {
    card: "summary",
    title: "Fleet Operations",
    description:
      "A workspace foundation for logistics teams, with member roles and invitations available today.",
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body>{children}</body>
    </html>
  );
}
