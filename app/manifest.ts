import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "LosMo Pay",
    short_name: "LosMo Pay",
    description: "Cumpleaños y gastos compartidos del grupo.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#570115",
    icons: [
      {
        src: "/logo-losmo-pay.png",
        sizes: "1254x1254",
        type: "image/png",
      },
    ],
  };
}
