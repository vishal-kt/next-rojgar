import type { MetadataRoute } from "next";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://nextrojgar.in";
  const now = new Date();

  const staticRoutes = [
    "",
    "/jobs",
    "/admit-card",
    "/results",
    "/answer-key",
    "/syllabus",
    "/admissions",
    "/current-affairs",
    "/study-material",
    "/tools",
    "/about",
    "/contact",
  ].map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: now,
    changeFrequency: (route === "" || route === "/jobs" || route === "/results" || route === "/admit-card"
      ? "hourly"
      : "daily") as "hourly" | "daily",
    priority: route === "" ? 1.0 : route === "/jobs" ? 0.9 : 0.8,
  }));

  return staticRoutes;
}
