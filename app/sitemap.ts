import type { MetadataRoute } from "next";
import { APP_URL } from "@/lib/constants";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const routes: MetadataRoute.Sitemap = [
    { url: `${APP_URL}/`, lastModified: now, priority: 1 },
    { url: `${APP_URL}/pricing`, lastModified: now, priority: 0.9 },
    { url: `${APP_URL}/login`, lastModified: now, priority: 0.5 },
    { url: `${APP_URL}/signup`, lastModified: now, priority: 0.5 },
    { url: `${APP_URL}/docs`, lastModified: now, priority: 0.6 },
  ];
  return routes;
}
