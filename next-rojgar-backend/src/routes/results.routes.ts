
import { Router, type Response } from "express";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireAdmin } from "../middleware/auth.js";
import {
  createAnnouncementSchema,
  formatZodError,
  isValidUuid,
  updateAnnouncementSchema,
} from "../validators/admin.validators.js";

const router = Router();
const createResultSchema = createAnnouncementSchema();

const getUserSupabase = (res: Response): SupabaseClient => {
  return res.locals.supabase as SupabaseClient;
};

const getSingleParam = (
  value: string | string[] | undefined,
): string | undefined => {
  return Array.isArray(value) ? value[0] : value;
};

// All Results routes require administrator authentication.
router.use(requireAdmin);

// GET /recruitments
// Used by the Results form to select a recruitment.
router.get("/recruitments", async (_req, res) => {
  try {
    const supabase = getUserSupabase(res);

    const { data, error } = await supabase
      .from("recruitments")
      .select("id, title, organization, status")
      .neq("status", "archived")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching recruitments:", error.message);
      return res.status(500).json({
        success: false,
        message: "Failed to fetch recruitments",
      });
    }

    return res.json({
      success: true,
      data: data ?? [],
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch recruitments",
    });
  }
});

// GET /
// List all result announcements.
router.get("/", async (_req, res) => {
  try {
    const supabase = getUserSupabase(res);

    const { data, error } = await supabase
      .from("recruitment_updates")
      .select("*")
      .eq("update_type", "result")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching results:", error.message);
      return res.status(500).json({
        success: false,
        message: "Failed to fetch results",
      });
    }

    return res.json({
      success: true,
      data: data ?? [],
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch results",
    });
  }
});

// POST /
// Create a result announcement.
router.post("/", async (req, res) => {
  try {
    const supabase = getUserSupabase(res);
    const parsed = createResultSchema.safeParse(req.body ?? {});

    if (!parsed.success) {
      return res.status(400).json(formatZodError(parsed.error));
    }

    const {
      title,
      recruitment_id,
      description,
      official_url,
      status,
      is_trending,
    } = parsed.data;

    const payload = {
      recruitment_id,
      update_type: "result",
      title,
      description: description ?? null,
      official_url: official_url ?? null,
      status,
      is_trending,
      created_by: res.locals.adminUserId,
      published_at:
        status === "published"
          ? new Date().toISOString()
          : null,
    };

    const { data, error } = await supabase
      .from("recruitment_updates")
      .insert(payload)
      .select("*")
      .single();

    if (error) {
      console.error("Error creating result:", error.message);
      return res.status(500).json({
        success: false,
        message: "Failed to create result",
      });
    }

    return res.status(201).json({
      success: true,
      message: "Result created successfully",
      data,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Failed to create result",
    });
  }
});

// GET /:id
// Fetch one result announcement.
router.get("/:id", async (req, res) => {
  try {
    const id = getSingleParam(req.params.id);

    if (!id || !isValidUuid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid result ID",
      });
    }

    const supabase = getUserSupabase(res);

    const { data, error } = await supabase
      .from("recruitment_updates")
      .select("*")
      .eq("id", id)
      .eq("update_type", "result")
      .maybeSingle();

    if (error) {
      console.error("Error fetching result:", error.message);
      return res.status(500).json({
        success: false,
        message: "Failed to fetch result",
      });
    }

    if (!data) {
      return res.status(404).json({
        success: false,
        message: "Result not found",
      });
    }

    return res.json({
      success: true,
      data,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch result",
    });
  }
});

// PATCH /:id
// Update a result announcement.
router.patch("/:id", async (req, res) => {
  try {
    const id = getSingleParam(req.params.id);

    if (!id || !isValidUuid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid result ID",
      });
    }

    const supabase = getUserSupabase(res);
    const parsed = updateAnnouncementSchema.safeParse(req.body ?? {});

    if (!parsed.success) {
      return res.status(400).json(formatZodError(parsed.error));
    }

    const payload: Record<string, unknown> = {};

    for (const [key, value] of Object.entries(parsed.data)) {
      if (value !== undefined) {
        payload[key] = value;
      }
    }

    if (parsed.data.status !== undefined) {
      payload.published_at =
        parsed.data.status === "published"
          ? new Date().toISOString()
          : null;
    }

    if (Object.keys(payload).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update",
      });
    }

    payload.updated_at = new Date().toISOString();

    const { data, error } = await supabase
      .from("recruitment_updates")
      .update(payload)
      .eq("id", id)
      .eq("update_type", "result")
      .select("*")
      .maybeSingle();

    if (error) {
      console.error("Error updating result:", error.message);
      return res.status(500).json({
        success: false,
        message: "Failed to update result",
      });
    }

    if (!data) {
      return res.status(404).json({
        success: false,
        message: "Result not found",
      });
    }

    return res.json({
      success: true,
      message: "Result updated successfully",
      data,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Failed to update result",
    });
  }
});

// DELETE /:id
// Soft-delete by archiving; the database row is retained.
router.delete("/:id", async (req, res) => {
  try {
    const id = getSingleParam(req.params.id);

    if (!id || !isValidUuid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid result ID",
      });
    }

    const supabase = getUserSupabase(res);

    const { data, error } = await supabase
      .from("recruitment_updates")
      .update({
        status: "archived",
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .eq("update_type", "result")
      .select("id")
      .maybeSingle();

    if (error) {
      console.error("Error archiving result:", error.message);
      return res.status(500).json({
        success: false,
        message: "Failed to archive result",
      });
    }

    if (!data) {
      return res.status(404).json({
        success: false,
        message: "Result not found",
      });
    }

    return res.json({
      success: true,
      message: "Result archived successfully",
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Failed to archive result",
    });
  }
});

export default router;
