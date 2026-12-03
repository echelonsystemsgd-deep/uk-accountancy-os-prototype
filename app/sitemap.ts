import { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/siteConfig";

const LAST_MODIFIED = "2026-12-03";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    {
      path: "",
      priority: 1.0,
      changeFrequency: "weekly" as const,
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
      path: "/privacy",
      priority: 0.5,
      changeFrequency: "yearly" as const,
    },
  ];

  return routes.map((r) => ({
    url: `${SITE_URL}${r.path}`,
    lastModified: LAST_MODIFIED,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));
}
