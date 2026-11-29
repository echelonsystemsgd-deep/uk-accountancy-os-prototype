import { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://accounting.mercianwealth.com";
  const currentDate = new Date().toISOString();

  // Public indexable routes with exact canonical URLs
  const routes = [
    {
      path: "",
      priority: 1.0,
      changeFrequency: "daily" as const,
    },
    {
      path: "/simulator",
      priority: 0.9,
      changeFrequency: "weekly" as const,
    },
    {
      path: "/login",
      priority: 0.8,
      changeFrequency: "monthly" as const,
    },
  ];

  return routes.map((r) => ({
    url: `${baseUrl}${r.path}`,
    lastModified: currentDate,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));
}
