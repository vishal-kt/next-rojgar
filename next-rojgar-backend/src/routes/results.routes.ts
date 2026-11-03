
import { Router, type Response } from "express";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireAdmin } from "../middleware/auth.js";

const router = Router();

type Status = "draft" | "published" | "archived";

const allowedStatuses: Status[] = ["draft", "published", "archived"];

const getUserSupabase = (res: Response): SupabaseClient => {
  return res.locals.supabase as SupabaseClient;
};

const getSingleParam = (
  value: string | string[] | undefined,
): string | undefined => {
  return Array.isArray(value) ? value[0] : value;
};

const isValidStatus = (value: unknown): value is Status => {
  return (
    typeof value === "string" &&
    allowedStatuses.includes(value as Status)
  );
};

const isValidUuid = (value: string): boolean => {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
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
      return res.status(500).json({
        success: false,
        message: error.message,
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
      return res.status(500).json({
        success: false,
        message: error.message,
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
    const {
      title,
      recruitment_id,
      description,
      official_url,
      status,
      is_trending,
    } = req.body ?? {};

    if (typeof title !== "string" || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: "Result title is required",
      });
    }

    if (
      typeof recruitment_id !== "string" ||
      !isValidUuid(recruitment_id)
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid recruitment must be selected",
      });
    }

    if (status !== undefined && !isValidStatus(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status",
      });
    }

    if (
      is_trending !== undefined &&
      typeof is_trending !== "boolean"
    ) {
      return res.status(400).json({
        success: false,
        message: "is_trending must be true or false",
      });
    }

    if (
      description !== undefined &&
      description !== null &&
      typeof description !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Description must be text",
      });
    }

    if (
      official_url !== undefined &&
      official_url !== null &&
      typeof official_url !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Official URL must be text",
      });
    }

    const selectedStatus: Status = status ?? "draft";

    const payload = {
      recruitment_id,
      update_type: "result",
      title: title.trim(),
      description:
        typeof description === "string" && description.trim()
          ? description.trim()
          : null,
      official_url:
        typeof official_url === "string" && official_url.trim()
          ? official_url.trim()
          : null,
      status: selectedStatus,
      is_trending: is_trending ?? false,
      created_by: res.locals.adminUserId,
      published_at:
        selectedStatus === "published"
          ? new Date().toISOString()
          : null,
    };

    const { data, error } = await supabase
      .from("recruitment_updates")
      .insert(payload)
      .select("*")
      .single();

    if (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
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
      return res.status(500).json({
        success: false,
        message: error.message,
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
    const {
      title,
      recruitment_id,
      description,
      official_url,
      status,
      is_trending,
    } = req.body ?? {};

    const payload: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };

    if (title !== undefined) {
      if (typeof title !== "string" || !title.trim()) {
        return res.status(400).json({
          success: false,
          message: "Title cannot be empty",
        });
      }
      payload.title = title.trim();
    }

    if (recruitment_id !== undefined) {
      if (
        typeof recruitment_id !== "string" ||
        !isValidUuid(recruitment_id)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid recruitment ID",
        });
      }
      payload.recruitment_id = recruitment_id;
    }

    if (description !== undefined) {
      if (
        description !== null &&
        typeof description !== "string"
      ) {
        return res.status(400).json({
          success: false,
          message: "Description must be text",
        });
      }
      payload.description =
        typeof description === "string" && description.trim()
          ? description.trim()
          : null;
    }

    if (official_url !== undefined) {
      if (
        official_url !== null &&
        typeof official_url !== "string"
      ) {
        return res.status(400).json({
          success: false,
          message: "Official URL must be text",
        });
      }
      payload.official_url =
        typeof official_url === "string" && official_url.trim()
          ? official_url.trim()
          : null;
    }

    if (status !== undefined) {
      if (!isValidStatus(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid status",
        });
      }

      payload.status = status;
      payload.published_at =
        status === "published"
          ? new Date().toISOString()
          : null;
    }

    if (is_trending !== undefined) {
      if (typeof is_trending !== "boolean") {
        return res.status(400).json({
          success: false,
          message: "is_trending must be true or false",
        });
      }
      payload.is_trending = is_trending;
    }

    const { data, error } = await supabase
      .from("recruitment_updates")
      .update(payload)
      .eq("id", id)
      .eq("update_type", "result")
      .select("*")
      .maybeSingle();

    if (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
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
      return res.status(500).json({
        success: false,
        message: error.message,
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
