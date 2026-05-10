import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "BeachCheck La Ceiba",
    short_name: "BeachCheck",
    description: "Weather-first beach condition scores for La Ceiba.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#071111",
    theme_color: "#0f766e",
    icons: [
      {
        src: "/icons/beachcheck.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/icon",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
