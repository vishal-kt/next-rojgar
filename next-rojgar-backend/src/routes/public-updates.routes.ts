import { Router, type Request, type Response } from "express";
import { supabase } from "../config/supabase.js";

const router = Router();

// GET /api/v1/updates
// Public: fetch latest published updates across recruitments and announcements.
router.get("/", async (req: Request, res: Response) => {
  try {
    const limit = Math.min(20, Math.max(1, parseInt(req.query.limit as string, 10) || 10));

    // Fetch latest published recruitments
    const { data: recruitments, error: recError } = await supabase
      .from("recruitments")
      .select("id, title, slug, department, organization, created_at")
      .eq("status", "published")
      .order("created_at", { ascending: false })
      .limit(limit);

    if (recError) {
      console.error("Updates fetch recruitments error:", recError.message);
    }

    // Fetch latest published updates (admit cards, results, answer keys, etc.)
    const { data: updates, error: updError } = await supabase
      .from("recruitment_updates")
      .select(`
        id,
        update_type,
        title,
        description,
        official_url,
        is_trending,
        published_at,
        created_at,
        recruitment:recruitments (
          id,
          title,
          slug,
          organization
        )
      `)
      .eq("status", "published")
      .order("created_at", { ascending: false })
      .limit(limit);

    if (updError) {
      console.error("Updates fetch announcements error:", updError.message);
    }

    // Transform into a unified feed
    const jobItems = (recruitments ?? []).map((j) => ({
      id: `job-${j.id}`,
      type: "job" as const,
      title: j.title,
      summary: j.organization ? `${j.organization} ${j.department ? `• ${j.department}` : ""}` : "Recruitment Notification",
      href: `/jobs/${j.slug}`,
      date: j.created_at,
    }));

    const announcementItems = (updates ?? []).map((u) => {
      let href = "/";
      if (u.update_type === "admit_card") href = "/admit-card";
      else if (u.update_type === "result") href = "/results";
      else if (u.update_type === "answer_key") href = "/answer-key";
      else if (u.update_type === "admission") href = "/admissions";
      else if (u.update_type === "syllabus") href = "/syllabus";

      const rec = Array.isArray(u.recruitment) ? u.recruitment[0] : u.recruitment;
      return {
        id: `update-${u.id}`,
        type: u.update_type,
        title: u.title,
        summary: rec?.organization || u.description || "Official update",
        href,
        date: u.published_at || u.created_at,
      };
    });

    const combined = [...jobItems, ...announcementItems].sort((a, b) =>
      new Date(b.date).getTime() - new Date(a.date).getTime()
    ).slice(0, limit);

    return res.status(200).json({
      success: true,
      count: combined.length,
      data: combined,
    });
  } catch (error) {
    console.error("Unexpected public updates error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
});

export default router;
