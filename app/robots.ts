import { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/siteConfig";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/custom-software",
          "/work",
          "/about",
          "/contact",
          "/simulator",
          "/login",
          "/privacy",
        ],
        disallow: [
          "/api/",
          "/dashboard",
          "/banking",
          "/properties",
          "/sales",
          "/expenses",
          "/ledger",
          "/dla",
          "/tax",
          "/reporting",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
