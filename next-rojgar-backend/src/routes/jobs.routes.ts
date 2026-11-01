import {
  Router,
  type RequestHandler,
  type Response,
} from "express";

import type { SupabaseClient } from "@supabase/supabase-js";
import { requireAdmin } from "../middleware/auth.js";

const getUserSupabase = (res: Response): SupabaseClient => {
  return res.locals.supabase as SupabaseClient;
};

const router = Router();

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

// All Jobs routes require administrator authentication.
router.use(requireAdmin);

// GET /api/v1/admin/jobs
// List all recruitments.
const listJobs: RequestHandler = async (req, res, next) => {
  try {
    let query = getUserSupabase(res)
      .from("recruitments")
      .select("*")
      .order("created_at", { ascending: false });

    const status = req.query.status;

    if (status !== undefined) {
      if (!isValidStatus(status)) {
        res.status(400).json({
          success: false,
          message: "Invalid status filter",
        });
        return;
      }

      query = query.eq("status", status);
    }

    const { data, error } = await query;

    if (error) {
      throw error;
    }

    res.status(200).json({
      success: true,
      count: data.length,
      data,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/v1/admin/jobs
// Create a new recruitment.
const createJob: RequestHandler = async (req, res, next) => {
  try {
    const body = (req.body ?? {}) as Record<string, unknown>;

    if (
      typeof body.title !== "string" ||
      !body.title.trim() ||
      typeof body.slug !== "string" ||
      !body.slug.trim()
    ) {
      res.status(400).json({
        success: false,
        message: "Job title and slug are required",
      });
      return;
    }

    if (body.status !== undefined && !isValidStatus(body.status)) {
      res.status(400).json({
        success: false,
        message: "Invalid job status",
      });
      return;
    }

    if (
      body.total_vacancies !== undefined &&
      body.total_vacancies !== null &&
      (!Number.isInteger(Number(body.total_vacancies)) ||
        Number(body.total_vacancies) < 0)
    ) {
      res.status(400).json({
        success: false,
        message: "Total vacancies must be a non-negative integer",
      });
      return;
    }

    const payload: Record<string, unknown> = {
      title: body.title.trim(),
      slug: body.slug.trim(),
      status: body.status ?? "draft",
      created_by: res.locals.adminUserId,
    };

    const optionalFields = [
      "department",
      "organization",
      "description",
      "qualification",
      "application_start",
      "application_end",
      "official_notification_url",
      "official_application_url",
    ];

    for (const field of optionalFields) {
      if (body[field] !== undefined) {
        payload[field] = body[field];
      }
    }

    if (body.total_vacancies !== undefined) {
      payload.total_vacancies =
        body.total_vacancies === null
          ? null
          : Number(body.total_vacancies);
    }

    const { data, error } = await getUserSupabase(res)
      .from("recruitments")
      .insert(payload)
      .select("*")
      .single();

    if (error) {
      if (error.code === "23505") {
        res.status(409).json({
          success: false,
          message: "A job with this slug already exists",
        });
        return;
      }

      throw error;
    }

    res.status(201).json({
      success: true,
      message: "Job created successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/v1/admin/jobs/:id
// Get a single recruitment.
const getJob: RequestHandler = async (req, res, next) => {
  try {
    const id = getSingleParam(req.params.id);

    if (!id || !isValidUuid(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid job ID",
      });
      return;
    }

    const { data, error } = await getUserSupabase(res)
      .from("recruitments")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) {
      throw error;
    }

    if (!data) {
      res.status(404).json({
        success: false,
        message: "Job not found",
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

// PATCH /api/v1/admin/jobs/:id
// Update an existing recruitment.
const updateJob: RequestHandler = async (req, res, next) => {
  try {
    const id = getSingleParam(req.params.id);

    if (!id || !isValidUuid(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid job ID",
      });
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const payload: Record<string, unknown> = {};

    const editableFields = [
      "title",
      "slug",
      "department",
      "organization",
      "description",
      "qualification",
      "application_start",
      "application_end",
      "official_notification_url",
      "official_application_url",
    ];

    for (const field of editableFields) {
      if (body[field] !== undefined) {
        payload[field] = body[field];
      }
    }

    if (body.status !== undefined) {
      if (!isValidStatus(body.status)) {
        res.status(400).json({
          success: false,
          message: "Invalid job status",
        });
        return;
      }

      payload.status = body.status;
    }

    if (body.total_vacancies !== undefined) {
      if (
        body.total_vacancies !== null &&
        (!Number.isInteger(Number(body.total_vacancies)) ||
          Number(body.total_vacancies) < 0)
      ) {
        res.status(400).json({
          success: false,
          message: "Total vacancies must be a non-negative integer",
        });
        return;
      }

      payload.total_vacancies =
        body.total_vacancies === null
          ? null
          : Number(body.total_vacancies);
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
      .from("recruitments")
      .update(payload)
      .eq("id", id)
      .select("*")
      .maybeSingle();

    if (error) {
      if (error.code === "23505") {
        res.status(409).json({
          success: false,
          message: "A job with this slug already exists",
        });
        return;
      }

      throw error;
    }

    if (!data) {
      res.status(404).json({
        success: false,
        message: "Job not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Job updated successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/v1/admin/jobs/:id
// Soft delete: archive the job instead of permanently deleting it.
const archiveJob: RequestHandler = async (req, res, next) => {
  try {
    const id = getSingleParam(req.params.id);

    if (!id || !isValidUuid(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid job ID",
      });
      return;
    }

    const { data, error } = await getUserSupabase(res)
      .from("recruitments")
      .update({
        status: "archived",
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select("id, title, status")
      .maybeSingle();

    if (error) {
      throw error;
    }

    if (!data) {
      res.status(404).json({
        success: false,
        message: "Job not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Job archived successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};

router.get("/", listJobs);
router.post("/", createJob);
router.get("/:id", getJob);
router.patch("/:id", updateJob);
router.delete("/:id", archiveJob);

export default router;
