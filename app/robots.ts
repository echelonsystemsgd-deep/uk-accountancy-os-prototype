import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/login", "/simulator"],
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
    sitemap: "https://accounting.mercianwealth.com/sitemap.xml",
    host: "https://accounting.mercianwealth.com",
  };
}
