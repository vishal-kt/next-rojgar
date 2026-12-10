
import { Router, type RequestHandler, type Response } from "express";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireAdmin } from "../middleware/auth.js";
import {
  createAnnouncementSchema,
  formatZodError,
  isValidUuid,
  updateAnnouncementSchema,
} from "../validators/admin.validators.js";

const createAdmitCardSchema = createAnnouncementSchema();

const router = Router();

const getUserSupabase = (res: Response): SupabaseClient => {
  return res.locals.supabase as SupabaseClient;
};

const getSingleParam = (
  value: string | string[] | undefined,
): string | undefined => {
  return Array.isArray(value) ? value[0] : value;
};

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
    const parsed = createAdmitCardSchema.safeParse(req.body ?? {});

    if (!parsed.success) {
      res.status(400).json(formatZodError(parsed.error));
      return;
    }

    const {
      title,
      recruitment_id,
      description,
      official_url,
      status,
      is_trending,
    } = parsed.data;

    const payload: Record<string, unknown> = {
      recruitment_id,
      update_type: "admit_card",
      title,
      description: description ?? null,
      official_url: official_url ?? null,
      status,
      is_trending,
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

    const parsed = updateAnnouncementSchema.safeParse(req.body ?? {});

    if (!parsed.success) {
      res.status(400).json(formatZodError(parsed.error));
      return;
    }

    const payload: Record<string, unknown> = {};

    for (const [key, value] of Object.entries(parsed.data)) {
      if (value !== undefined) {
        payload[key] = value;
      }
    }

    if (parsed.data.status === "published") {
      payload.published_at = new Date().toISOString();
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
