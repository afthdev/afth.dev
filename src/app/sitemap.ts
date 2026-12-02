import type { MetadataRoute } from "next";

const base = "https://akbaralfatih.com";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: base, changeFrequency: "monthly", priority: 1 },
    { url: `${base}/cv`, changeFrequency: "monthly", priority: 0.6 },
  ];
}
