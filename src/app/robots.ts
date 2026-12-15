import type { MetadataRoute } from "next";
import { siteUrl } from "@/config/site";

export const dynamic = "force-static";

const disallowIndexing = process.env.DISALLOW_ROBOTS === "true";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      ...(disallowIndexing ? { disallow: "/" } : { allow: "/" }),
    },
    sitemap: `${siteUrl}sitemap.xml`,
  };
}
