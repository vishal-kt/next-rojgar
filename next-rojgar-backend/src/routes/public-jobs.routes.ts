import { Router, type Request, type Response } from "express";
import { supabase } from "../config/supabase.js";

const router = Router();

// GET /api/v1/jobs
// Public: fetch published jobs with search, filtering, and pagination.
router.get("/", async (req: Request, res: Response) => {
  try {
    const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
    const department = typeof req.query.department === "string" ? req.query.department.trim() : "";
    const organization = typeof req.query.organization === "string" ? req.query.organization.trim() : "";
    const page = Math.max(1, parseInt(req.query.page as string, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit as string, 10) || 12));
    const offset = (page - 1) * limit;

    let query = supabase
      .from("recruitments")
      .select(
        "id, title, slug, department, organization, description, qualification, application_start, application_end, total_vacancies, official_notification_url, official_application_url, status, created_at, updated_at",
        { count: "exact" },
      )
      .eq("status", "published");

    if (search) {
      // Sanitize PostgREST filter syntax characters before interpolating into .or()
      const sanitizedSearch = search
        .replace(/[,.()]/g, " ")
        .replace(/\s+/g, " ")
        .trim();

      if (sanitizedSearch) {
        // Search across title, organization, or department
        query = query.or(
          `title.ilike.%${sanitizedSearch}%,organization.ilike.%${sanitizedSearch}%,department.ilike.%${sanitizedSearch}%`,
        );
      }
    }

    if (department) {
      query = query.ilike("department", `%${department}%`);
    }

    if (organization) {
      query = query.ilike("organization", `%${organization}%`);
    }

    query = query
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);

    const { data, count, error } = await query;

    if (error) {
      if (error.code === "PGRST103") {
        const match = (error.details || "").match(/only (\d+) rows/i);
        const total = match && match[1] ? parseInt(match[1], 10) : 0;
        return res.status(200).json({
          success: true,
          count: 0,
          total,
          page,
          totalPages: Math.ceil(total / limit) || 1,
          limit,
          data: [],
        });
      }
      console.error("Public jobs fetch error:", error.message);
      return res.status(500).json({
        success: false,
        message: "Failed to fetch jobs",
      });
    }

    const total = count ?? 0;
    const totalPages = Math.ceil(total / limit) || 1;

    return res.status(200).json({
      success: true,
      count: data?.length ?? 0,
      total,
      page,
      totalPages,
      limit,
      data: data ?? [],
    });
  } catch (error) {
    console.error("Unexpected public jobs error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
});

// GET /api/v1/jobs/:slug
// Public: fetch one published job by slug, including associated published updates.
router.get("/:slug", async (req: Request, res: Response) => {
  try {
    const slug = req.params.slug;

    if (!slug) {
      return res.status(400).json({
        success: false,
        message: "Job slug is required",
      });
    }

    const { data: job, error } = await supabase
      .from("recruitments")
      .select(
        "id, title, slug, department, organization, description, qualification, application_start, application_end, total_vacancies, official_notification_url, official_application_url, status, created_at, updated_at",
      )
      .eq("slug", slug)
      .eq("status", "published")
      .maybeSingle();

    if (error) {
      console.error("Public job details error:", error.message);
      return res.status(500).json({
        success: false,
        message: "Failed to fetch job details",
      });
    }

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    // Fetch any associated published updates (admit cards, results, answer keys) for this recruitment
    const { data: updates } = await supabase
      .from("recruitment_updates")
      .select("id, update_type, title, description, official_url, is_trending, published_at, created_at")
      .eq("recruitment_id", job.id)
      .eq("status", "published")
      .order("created_at", { ascending: false });

    return res.status(200).json({
      success: true,
      data: {
        ...job,
        updates: updates ?? [],
      },
    });
  } catch (error) {
    console.error("Unexpected public job details error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
});

export default router;
