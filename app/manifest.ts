import type { MetadataRoute } from "next";

/** Name, colours and icons used when the site is saved to a phone's home screen. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "TETFund Centre of Excellence in Food Security, University of Jos",
    short_name: "TCoEFS",
    description: "Food security research, postgraduate study and farmer training at the University of Jos, Nigeria.",
    start_url: "/",
    display: "minimal-ui",
    background_color: "#ffffff",
    theme_color: "#0b2a1c",
    lang: "en",
    icons: [
      { src: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
