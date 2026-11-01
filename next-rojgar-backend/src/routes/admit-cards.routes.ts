
import { Router, type RequestHandler, type Response } from "express";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireAdmin } from "../middleware/auth.js";

const router = Router();

const getUserSupabase = (res: Response): SupabaseClient => {
  return res.locals.supabase as SupabaseClient;
};

const getSingleParam = (
  value: string | string[] | undefined,
): string | undefined => {
  return Array.isArray(value) ? value[0] : value;
};

const allowedStatuses = ["draft", "published", "archived"] as const;

const isValidStatus = (value: unknown): boolean =>
  typeof value === "string" &&
  allowedStatuses.includes(value as (typeof allowedStatuses)[number]);

const isValidUuid = (value: string): boolean =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );

// All Admit Card routes require administrator authentication.
router.use(requireAdmin);

// GET /api/v1/admin/admit-cards/recruitments
// Fetch recruitments for the admit card form dropdown.
const listRecruitments: RequestHandler = async (_req, res, next) => {
  try {
    const { data, error } = await getUserSupabase(res)
      .from("recruitments")
      .select("id, title, organization, status")
      .neq("status", "archived")
      .order("created_at", { ascending: false });

    if (error) throw error;

    res.status(200).json({
      success: true,
      count: data.length,
      data,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/v1/admin/admit-cards
// List all admit card announcements.
const listAdmitCards: RequestHandler = async (_req, res, next) => {
  try {
    const { data, error } = await getUserSupabase(res)
      .from("recruitment_updates")
      .select("*")
      .eq("update_type", "admit_card")
      .order("created_at", { ascending: false });

    if (error) throw error;

    res.status(200).json({
      success: true,
      count: data.length,
      data,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/v1/admin/admit-cards
// Create an admit card announcement.
const createAdmitCard: RequestHandler = async (req, res, next) => {
  try {
    const body = (req.body ?? {}) as Record<string, unknown>;

    if (
      typeof body.title !== "string" ||
      !body.title.trim()
    ) {
      res.status(400).json({
        success: false,
        message: "Announcement title is required",
      });
      return;
    }

    if (
      typeof body.recruitment_id !== "string" ||
      !isValidUuid(body.recruitment_id)
    ) {
      res.status(400).json({
        success: false,
        message: "Please select a valid recruitment",
      });
      return;
    }

    if (body.status !== undefined && !isValidStatus(body.status)) {
      res.status(400).json({
        success: false,
        message: "Invalid announcement status",
      });
      return;
    }

    if (
      body.is_trending !== undefined &&
      typeof body.is_trending !== "boolean"
    ) {
      res.status(400).json({
        success: false,
        message: "Trending must be true or false",
      });
      return;
    }

    const status = body.status ?? "draft";

    const payload: Record<string, unknown> = {
      recruitment_id: body.recruitment_id,
      update_type: "admit_card",
      title: body.title.trim(),
      description:
        typeof body.description === "string"
          ? body.description.trim()
          : null,
      official_url:
        typeof body.official_url === "string" && body.official_url.trim()
          ? body.official_url.trim()
          : null,
      status,
      is_trending: body.is_trending ?? false,
      created_by: res.locals.adminUserId,
      published_at:
        status === "published" ? new Date().toISOString() : null,
    };

    const { data, error } = await getUserSupabase(res)
      .from("recruitment_updates")
      .insert(payload)
      .select("*")
      .single();

    if (error) throw error;

    res.status(201).json({
      success: true,
      message: "Admit card announcement created successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/v1/admin/admit-cards/:id
// Fetch one admit card announcement.
const getAdmitCard: RequestHandler = async (req, res, next) => {
  try {
    const id = getSingleParam(req.params.id);

    if (!id || !isValidUuid(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid admit card ID",
      });
      return;
    }

    const { data, error } = await getUserSupabase(res)
      .from("recruitment_updates")
      .select("*")
      .eq("id", id)
      .eq("update_type", "admit_card")
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      res.status(404).json({
        success: false,
        message: "Admit card announcement not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/v1/admin/admit-cards/:id
// Update an admit card announcement.
const updateAdmitCard: RequestHandler = async (req, res, next) => {
  try {
    const id = getSingleParam(req.params.id);

    if (!id || !isValidUuid(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid admit card ID",
      });
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const payload: Record<string, unknown> = {};

    if (body.title !== undefined) {
      if (typeof body.title !== "string" || !body.title.trim()) {
        res.status(400).json({
          success: false,
          message: "Announcement title cannot be empty",
        });
        return;
      }

      payload.title = body.title.trim();
    }

    if (body.recruitment_id !== undefined) {
      if (
        typeof body.recruitment_id !== "string" ||
        !isValidUuid(body.recruitment_id)
      ) {
        res.status(400).json({
          success: false,
          message: "Please select a valid recruitment",
        });
        return;
      }

      payload.recruitment_id = body.recruitment_id;
    }

    if (body.description !== undefined) {
      if (body.description !== null && typeof body.description !== "string") {
        res.status(400).json({
          success: false,
          message: "Description must be text",
        });
        return;
      }

      payload.description =
        typeof body.description === "string"
          ? body.description.trim()
          : null;
    }

    if (body.official_url !== undefined) {
      if (body.official_url !== null && typeof body.official_url !== "string") {
        res.status(400).json({
          success: false,
          message: "Official URL must be text",
        });
        return;
      }

      payload.official_url =
        typeof body.official_url === "string" && body.official_url.trim()
          ? body.official_url.trim()
          : null;
    }

    if (body.status !== undefined) {
      if (!isValidStatus(body.status)) {
        res.status(400).json({
          success: false,
          message: "Invalid announcement status",
        });
        return;
      }

      payload.status = body.status;

      if (body.status === "published") {
        payload.published_at = new Date().toISOString();
      }
    }

    if (body.is_trending !== undefined) {
      if (typeof body.is_trending !== "boolean") {
        res.status(400).json({
          success: false,
          message: "Trending must be true or false",
        });
        return;
      }

      payload.is_trending = body.is_trending;
    }

    if (Object.keys(payload).length === 0) {
      res.status(400).json({
        success: false,
        message: "No valid fields provided for update",
      });
      return;
    }

    payload.updated_at = new Date().toISOString();

    const { data, error } = await getUserSupabase(res)
      .from("recruitment_updates")
      .update(payload)
      .eq("id", id)
      .eq("update_type", "admit_card")
      .select("*")
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      res.status(404).json({
        success: false,
        message: "Admit card announcement not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Admit card announcement updated successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/v1/admin/admit-cards/:id
// Soft delete: archive the announcement.
const archiveAdmitCard: RequestHandler = async (req, res, next) => {
  try {
    const id = getSingleParam(req.params.id);

    if (!id || !isValidUuid(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid admit card ID",
      });
      return;
    }

    const { data, error } = await getUserSupabase(res)
      .from("recruitment_updates")
      .update({
        status: "archived",
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .eq("update_type", "admit_card")
      .select("id, title, status")
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      res.status(404).json({
        success: false,
        message: "Admit card announcement not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Admit card announcement archived successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};

// Register specific routes before the /:id route.
router.get("/recruitments", listRecruitments);
router.get("/", listAdmitCards);
router.post("/", createAdmitCard);
router.get("/:id", getAdmitCard);
router.patch("/:id", updateAdmitCard);
router.delete("/:id", archiveAdmitCard);

export default router;
