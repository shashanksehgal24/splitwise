import "./globals.css";

export const metadata = {
  title: "Trip Split",
  description: "Shared trip expenses for Shashank, Tiya, Shivam & Trisha",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#12312C",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600;700&family=Space+Mono:wght@400;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
