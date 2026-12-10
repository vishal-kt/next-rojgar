
import { Router, type Request, type Response } from "express";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireAdmin } from "../middleware/auth.js";
import {
  createAnnouncementSchema,
  formatZodError,
  updateAnnouncementSchema,
} from "../validators/admin.validators.js";

const createAnswerKeySchema = createAnnouncementSchema({ requireStatus: true });

const router = Router();

type Status = "draft" | "published" | "archived";

const allowedStatuses: Status[] = [
  "draft",
  "published",
  "archived",
];

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function getUserSupabase(res: Response): SupabaseClient | null {
  return (res.locals.supabase as SupabaseClient | undefined) ?? null;
}

function getSingleParam(value: string | string[] | undefined): string | null {
  if (typeof value !== "string") return null;
  return value;
}

function isValidUUID(value: unknown): value is string {
  return typeof value === "string" && UUID_REGEX.test(value);
}

function isValidStatus(value: unknown): value is Status {
  return (
    typeof value === "string" &&
    allowedStatuses.includes(value as Status)
  );
}

// All endpoints require an authenticated admin.
router.use(requireAdmin);

// --------------------------------------------------
// GET RECRUITMENTS FOR ANSWER KEY FORM
// GET /api/v1/admin/answer-keys/recruitments
// --------------------------------------------------

router.get("/recruitments", async (_req: Request, res: Response) => {
  const supabase = getUserSupabase(res);

  if (!supabase) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  const { data, error } = await supabase
    .from("recruitments")
    .select("id, title, organization, status")
    .neq("status", "archived")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Answer key recruitment fetch error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch recruitments",
    });
  }

  return res.status(200).json({
    success: true,
    data: data ?? [],
  });
});

// --------------------------------------------------
// GET ALL ANSWER KEYS
// GET /api/v1/admin/answer-keys
// --------------------------------------------------

router.get("/", async (_req: Request, res: Response) => {
  const supabase = getUserSupabase(res);

  if (!supabase) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  const { data, error } = await supabase
    .from("recruitment_updates")
    .select("*")
    .eq("update_type", "answer_key")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Answer keys fetch error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch answer keys",
    });
  }

  return res.status(200).json({
    success: true,
    data: data ?? [],
  });
});

// --------------------------------------------------
// GET SINGLE ANSWER KEY
// GET /api/v1/admin/answer-keys/:id
// --------------------------------------------------

router.get("/:id", async (req: Request, res: Response) => {
  const supabase = getUserSupabase(res);
  const id = getSingleParam(req.params.id);

  if (!supabase) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  if (!isValidUUID(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid answer key ID",
    });
  }

  const { data, error } = await supabase
    .from("recruitment_updates")
    .select("*")
    .eq("id", id)
    .eq("update_type", "answer_key")
    .maybeSingle();

  if (error) {
    console.error("Single answer key fetch error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch answer key",
    });
  }

  if (!data) {
    return res.status(404).json({
      success: false,
      message: "Answer key not found",
    });
  }

  return res.status(200).json({
    success: true,
    data,
  });
});

// --------------------------------------------------
// CREATE ANSWER KEY
// POST /api/v1/admin/answer-keys
// --------------------------------------------------

router.post("/", async (req: Request, res: Response) => {
  const supabase = getUserSupabase(res);

  if (!supabase) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  const parsed = createAnswerKeySchema.safeParse(req.body ?? {});

  if (!parsed.success) {
    return res.status(400).json(formatZodError(parsed.error));
  }

  const {
    recruitment_id,
    title,
    description,
    official_url,
    status,
    is_trending,
  } = parsed.data;

  // Verify that the recruitment exists.
  const { data: recruitment, error: recruitmentError } = await supabase
    .from("recruitments")
    .select("id")
    .eq("id", recruitment_id)
    .maybeSingle();

  if (recruitmentError) {
    console.error("Recruitment validation error:", recruitmentError);

    return res.status(500).json({
      success: false,
      message: "Failed to validate recruitment",
    });
  }

  if (!recruitment) {
    return res.status(404).json({
      success: false,
      message: "Recruitment not found",
    });
  }

  const adminUserId = res.locals.adminUserId;

  const payload = {
    recruitment_id,
    update_type: "answer_key",
    title,
    description: description ?? null,
    official_url: official_url ?? null,
    status,
    is_trending,
    created_by: adminUserId,
    published_at:
      status === "published" ? new Date().toISOString() : null,
  };

  const { data, error } = await supabase
    .from("recruitment_updates")
    .insert(payload)
    .select("*")
    .single();

  if (error) {
    console.error("Answer key creation error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create answer key",
    });
  }

  return res.status(201).json({
    success: true,
    message: "Answer key created successfully",
    data,
  });
});

// --------------------------------------------------
// UPDATE ANSWER KEY
// PATCH /api/v1/admin/answer-keys/:id
// --------------------------------------------------

router.patch("/:id", async (req: Request, res: Response) => {
  const supabase = getUserSupabase(res);
  const id = getSingleParam(req.params.id);

  if (!supabase) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  if (!isValidUUID(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid answer key ID",
    });
  }

  const parsed = updateAnnouncementSchema.safeParse(req.body ?? {});

  if (!parsed.success) {
    return res.status(400).json(formatZodError(parsed.error));
  }

  const {
    recruitment_id,
    title,
    description,
    official_url,
    status,
    is_trending,
  } = parsed.data;

  if (
    recruitment_id === undefined &&
    title === undefined &&
    description === undefined &&
    official_url === undefined &&
    status === undefined &&
    is_trending === undefined
  ) {
    return res.status(400).json({
      success: false,
      message: "No valid fields provided for update",
    });
  }

  // Confirm that the record is an answer key.
  const { data: existing, error: existingError } = await supabase
    .from("recruitment_updates")
    .select("id, status")
    .eq("id", id)
    .eq("update_type", "answer_key")
    .maybeSingle();

  if (existingError) {
    console.error("Answer key lookup error:", existingError);

    return res.status(500).json({
      success: false,
      message: "Failed to find answer key",
    });
  }

  if (!existing) {
    return res.status(404).json({
      success: false,
      message: "Answer key not found",
    });
  }

  if (recruitment_id !== undefined) {
    const { data: recruitment, error: recruitmentError } = await supabase
      .from("recruitments")
      .select("id")
      .eq("id", recruitment_id)
      .maybeSingle();

    if (recruitmentError) {
      console.error("Recruitment validation error:", recruitmentError);

      return res.status(500).json({
        success: false,
        message: "Failed to validate recruitment",
      });
    }

    if (!recruitment) {
      return res.status(404).json({
        success: false,
        message: "Recruitment not found",
      });
    }
  }

  const updatePayload: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if (recruitment_id !== undefined) {
    updatePayload.recruitment_id = recruitment_id;
  }

  if (title !== undefined) {
    updatePayload.title = title;
  }

  if (description !== undefined) {
    updatePayload.description = description;
  }

  if (official_url !== undefined) {
    updatePayload.official_url = official_url;
  }

  if (is_trending !== undefined) {
    updatePayload.is_trending = is_trending;
  }

  if (status !== undefined) {
    updatePayload.status = status;
    updatePayload.published_at =
      status === "published" ? new Date().toISOString() : null;
  }

  const { data, error } = await supabase
    .from("recruitment_updates")
    .update(updatePayload)
    .eq("id", id)
    .eq("update_type", "answer_key")
    .select("*")
    .single();

  if (error) {
    console.error("Answer key update error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update answer key",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Answer key updated successfully",
    data,
  });
});

// --------------------------------------------------
// ARCHIVE ANSWER KEY
// DELETE /api/v1/admin/answer-keys/:id
// --------------------------------------------------

router.delete("/:id", async (req: Request, res: Response) => {
  const supabase = getUserSupabase(res);
  const id = getSingleParam(req.params.id);

  if (!supabase) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  if (!isValidUUID(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid answer key ID",
    });
  }

  const { data: existing, error: existingError } = await supabase
    .from("recruitment_updates")
    .select("id")
    .eq("id", id)
    .eq("update_type", "answer_key")
    .maybeSingle();

  if (existingError) {
    console.error("Answer key lookup error:", existingError);

    return res.status(500).json({
      success: false,
      message: "Failed to find answer key",
    });
  }

  if (!existing) {
    return res.status(404).json({
      success: false,
      message: "Answer key not found",
    });
  }

  // Soft archive: preserve the database record.
  const { data, error } = await supabase
    .from("recruitment_updates")
    .update({
      status: "archived",
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("update_type", "answer_key")
    .select("*")
    .single();

  if (error) {
    console.error("Answer key archive error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to archive answer key",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Answer key archived successfully",
    data,
  });
});

export default router;
