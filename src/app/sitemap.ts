import type { MetadataRoute } from "next";

const base = "https://akbaralfatih.com";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: base, changeFrequency: "monthly", priority: 1 },
    { url: `${base}/project`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/cv`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/play`, changeFrequency: "monthly", priority: 0.4 },
  ];
}
