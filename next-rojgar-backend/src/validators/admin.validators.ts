import { z } from "zod";

export const ALLOWED_STATUSES = ["draft", "published", "archived"] as const;

export const statusSchema = z.enum(ALLOWED_STATUSES, {
  message: "Invalid status. Must be draft, published, or archived",
});

export const uuidRegex =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const isValidUuid = (value: unknown): value is string =>
  typeof value === "string" && uuidRegex.test(value);

export const uuidSchema = (message = "Invalid ID") =>
  z.string({ message }).regex(uuidRegex, message);

export const nonEmptyStringSchema = (message: string) =>
  z.string({ message }).trim().min(1, message);

export const optionalTrimmedStringSchema = z
  .union([z.string(), z.null()])
  .transform((val) => {
    if (val === null) return null;
    const trimmed = val.trim();
    return trimmed.length > 0 ? trimmed : null;
  });

export const isValidHttpUrl = (value: string): boolean => {
  try {
    const parsed = new URL(value);
    return (
      (parsed.protocol === "http:" || parsed.protocol === "https:") &&
      Boolean(parsed.hostname)
    );
  } catch {
    return false;
  }
};

export const optionalHttpUrlSchema = z
  .union([z.string(), z.null()])
  .transform((val) => {
    if (val === null) return null;
    const trimmed = val.trim();
    return trimmed.length > 0 ? trimmed : null;
  })
  .refine((val) => val === null || isValidHttpUrl(val), {
    message: "URL must be a valid http:// or https:// URL",
  });

const totalVacanciesSchema = z
  .union([z.number(), z.string(), z.null()])
  .transform((val, ctx) => {
    if (val === null) return null;
    if (typeof val === "string") {
      const trimmed = val.trim();
      if (!trimmed) return null;
      const num = Number(trimmed);
      if (!Number.isInteger(num) || num < 0) {
        ctx.addIssue({
          code: "custom",
          message: "Total vacancies must be a non-negative integer",
        });
        return z.NEVER;
      }
      return num;
    }
    if (!Number.isInteger(val) || val < 0) {
      ctx.addIssue({
        code: "custom",
        message: "Total vacancies must be a non-negative integer",
      });
      return z.NEVER;
    }
    return val;
  });

export const createJobSchema = z.object({
  title: nonEmptyStringSchema("Job title is required"),
  slug: nonEmptyStringSchema("Job slug is required"),
  status: statusSchema.optional().default("draft"),
  department: optionalTrimmedStringSchema.optional(),
  organization: optionalTrimmedStringSchema.optional(),
  description: optionalTrimmedStringSchema.optional(),
  qualification: optionalTrimmedStringSchema.optional(),
  application_start: optionalTrimmedStringSchema.optional(),
  application_end: optionalTrimmedStringSchema.optional(),
  official_notification_url: optionalHttpUrlSchema.optional(),
  official_application_url: optionalHttpUrlSchema.optional(),
  total_vacancies: totalVacanciesSchema.optional(),
});

export const updateJobSchema = z.object({
  title: nonEmptyStringSchema("Job title cannot be empty").optional(),
  slug: nonEmptyStringSchema("Job slug cannot be empty").optional(),
  status: statusSchema.optional(),
  department: optionalTrimmedStringSchema.optional(),
  organization: optionalTrimmedStringSchema.optional(),
  description: optionalTrimmedStringSchema.optional(),
  qualification: optionalTrimmedStringSchema.optional(),
  application_start: optionalTrimmedStringSchema.optional(),
  application_end: optionalTrimmedStringSchema.optional(),
  official_notification_url: optionalHttpUrlSchema.optional(),
  official_application_url: optionalHttpUrlSchema.optional(),
  total_vacancies: totalVacanciesSchema.optional(),
});

export const createAnnouncementSchema = (options?: {
  requireStatus?: boolean;
}) =>
  z.object({
    title: nonEmptyStringSchema("Title is required"),
    recruitment_id: uuidSchema("A valid recruitment must be selected"),
    description: optionalTrimmedStringSchema.optional(),
    official_url: optionalHttpUrlSchema.optional(),
    status: options?.requireStatus
      ? statusSchema
      : statusSchema.optional().default("draft"),
    is_trending: z
      .boolean({ message: "is_trending must be true or false" })
      .optional()
      .default(false),
  });

export const updateAnnouncementSchema = z.object({
  title: nonEmptyStringSchema("Title cannot be empty").optional(),
  recruitment_id: uuidSchema("Invalid recruitment ID").optional(),
  description: optionalTrimmedStringSchema.optional(),
  official_url: optionalHttpUrlSchema.optional(),
  status: statusSchema.optional(),
  is_trending: z
    .boolean({ message: "is_trending must be true or false" })
    .optional(),
});

export function formatZodError(error: z.ZodError) {
  const issues = error.issues.map((issue) => ({
    field: issue.path.join(".") || "body",
    message: issue.message,
  }));

  return {
    success: false,
    message: issues[0]?.message ?? "Validation failed",
    errors: issues,
  };
}
