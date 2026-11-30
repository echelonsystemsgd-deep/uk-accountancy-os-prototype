import { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/siteConfig";

export default function sitemap(): MetadataRoute.Sitemap {
  const currentDate = new Date().toISOString();

  // Public indexable routes with exact canonical URLs based on all current site pages
  const routes = [
    {
      path: "",
      priority: 1.0,
      changeFrequency: "daily" as const,
    },
    {
      path: "/custom-software",
      priority: 0.95,
      changeFrequency: "weekly" as const,
    },
    {
      path: "/work",
      priority: 0.9,
      changeFrequency: "weekly" as const,
    },
    {
      path: "/about",
      priority: 0.9,
      changeFrequency: "monthly" as const,
    },
    {
      path: "/simulator",
      priority: 0.85,
      changeFrequency: "weekly" as const,
    },
    {
      path: "/contact",
      priority: 0.8,
      changeFrequency: "monthly" as const,
    },
    {
      path: "/login",
      priority: 0.8,
      changeFrequency: "monthly" as const,
    },
    {
      path: "/privacy",
      priority: 0.5,
      changeFrequency: "yearly" as const,
    },
  ];

  return routes.map((r) => ({
    url: `${SITE_URL}${r.path}`,
    lastModified: currentDate,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));
}
