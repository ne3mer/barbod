import type { MetadataRoute } from "next";
import { APP_NAME } from "@/config/app";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${APP_NAME} — Budapest Barber Atelier`,
    short_name: APP_NAME,
    description:
      "Precision haircuts, skin fades, and traditional beard grooming in Budapest. Book your appointment online.",
    start_url: "/",
    display: "standalone",
    background_color: "#0B0C0E",
    theme_color: "#C5A059",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  };
}
