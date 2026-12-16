import "./globals.css";

export const metadata = {
  title: "JahitKu | Dashboard Jasa Jahit",
  description: "Dashboard untuk mengelola pesanan dan layanan jasa jahit.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
