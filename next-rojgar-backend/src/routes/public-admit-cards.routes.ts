import { Router, type Request, type Response } from "express";
import { supabase } from "../config/supabase.js";
import { isValidUuid } from "../validators/admin.validators.js";

const router = Router();

// GET /api/v1/admit-cards
// Public: fetch published admit card announcements.
router.get("/", async (req: Request, res: Response) => {
  try {
    const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
    const page = Math.max(1, parseInt(req.query.page as string, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit as string, 10) || 12));
    const offset = (page - 1) * limit;

    let query = supabase
      .from("recruitment_updates")
      .select(
        `
        id,
        recruitment_id,
        update_type,
        title,
        description,
        official_url,
        status,
        is_trending,
        published_at,
        created_at,
        updated_at,
        recruitment:recruitments (
          id,
          title,
          slug,
          organization,
          department
        )
      `,
        { count: "exact" },
      )
      .eq("update_type", "admit_card")
      .eq("status", "published");

    if (search) {
      query = query.ilike("title", `%${search}%`);
    }

    query = query
      .order("published_at", { ascending: false, nullsFirst: false })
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
      console.error("Public admit cards fetch error:", error.message);
      return res.status(500).json({
        success: false,
        message: "Failed to fetch admit cards",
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
    console.error("Unexpected public admit cards error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
});

// GET /api/v1/admit-cards/:id
// Public: fetch single published admit card announcement.
router.get("/:id", async (req: Request, res: Response) => {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

    if (!isValidUuid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid admit card ID",
      });
    }

    const { data, error } = await supabase
      .from("recruitment_updates")
      .select(
        `
        id,
        recruitment_id,
        update_type,
        title,
        description,
        official_url,
        status,
        is_trending,
        published_at,
        created_at,
        updated_at,
        recruitment:recruitments (
          id,
          title,
          slug,
          organization,
          department
        )
      `,
      )
      .eq("id", id)
      .eq("update_type", "admit_card")
      .eq("status", "published")
      .maybeSingle();

    if (error) {
      console.error("Public admit card details error:", error.message);
      return res.status(500).json({
        success: false,
        message: "Failed to fetch admit card details",
      });
    }

    if (!data) {
      return res.status(404).json({
        success: false,
        message: "Admit card not found",
      });
    }

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    console.error("Unexpected public admit card details error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
});

export default router;
