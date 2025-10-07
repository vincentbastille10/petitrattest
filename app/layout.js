export const metadata = {
  title: "Boutique Danse",
  description: "Pointes, justaucorps, sacs — + panneau vendeur",
};

import "./globals.css";

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
