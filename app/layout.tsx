import type { Metadata } from "next";
import "./globals.css";

const siteUrl = "https://nos-liens-nos-enfants-contre-l-ase.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  verification: {
    google: "Ylb55vJ9XgoaTwbtG5MkjiBCRnkROCCs_9pjr2CfGaE",
  },
  title: {
    default: "Protection de l’enfance, ASE et témoignages | Nos liens, nos enfants",
    template: "%s | Nos liens, nos enfants",
  },
  description:
    "Témoignages de familles, informations et ressources sur la protection de l’enfance et l’ASE : placements contestés, dysfonctionnements signalés, droits des parents et liens familiaux.",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    title: "Protection de l’enfance et témoignages sur l’ASE | Nos liens, nos enfants",
    description:
      "Un espace de témoignages et de ressources pour comprendre la protection de l’enfance, les difficultés signalées auprès de l’ASE et les droits des familles.",
    url: siteUrl,
    siteName: "Nos liens, nos enfants",
    locale: "fr_FR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Protection de l’enfance et témoignages sur l’ASE",
    description:
      "Témoignages, ressources et réflexion sur la protection de l’enfance, l’ASE et les liens familiaux.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" data-scroll-behavior="smooth">
      <body>
        <a href="#contenu" className="skip-link">Aller au contenu</a>
        {children}
      </body>
    </html>
  );
}
