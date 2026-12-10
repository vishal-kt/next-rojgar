
import { Router, type Response } from "express";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireAdmin } from "../middleware/auth.js";

const getUserSupabase = (res: Response): SupabaseClient => {
  return res.locals.supabase as SupabaseClient;
};

const router = Router();

// Test whether the current user is an authorized administrator.
router.get("/me", requireAdmin, (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Administrator authenticated successfully",
    userId: res.locals.adminUserId,
  });
});

// Get dashboard statistics
router.get("/dashboard/stats", requireAdmin, async (_req, res) => {
  try {
    const userSupabase = getUserSupabase(res);

    // Fetch total recruitments with status breakdown
    const { data: recruitments, error: recruitmentsError } = await userSupabase
      .from("recruitments")
      .select("status");

    if (recruitmentsError) {
      console.error("Error fetching recruitments:", recruitmentsError.message);
      return res.status(500).json({
        success: false,
        message: "Failed to fetch recruitment statistics",
      });
    }

    // Fetch recruitment updates with type and status breakdown
    const { data: updates, error: updatesError } = await userSupabase
      .from("recruitment_updates")
      .select("update_type, status");

    if (updatesError) {
      console.error("Error fetching recruitment updates:", updatesError.message);
      return res.status(500).json({
        success: false,
        message: "Failed to fetch update statistics",
      });
    }

    // Explicitly define result types for TypeScript
    const recruitmentRows = (recruitments ?? []) as {
      status: string;
    }[];

    const updateRows = (updates ?? []) as {
      update_type: string;
      status: string;
    }[];

    // Calculate recruitment statistics
    const totalRecruitments = recruitmentRows.length;

    const publishedRecruitments = recruitmentRows.filter(
      (r) => r.status === "published"
    ).length;

    const draftRecruitments = recruitmentRows.filter(
      (r) => r.status === "draft"
    ).length;

    const archivedRecruitments = recruitmentRows.filter(
      (r) => r.status === "archived"
    ).length;

    // Calculate update statistics by type
    const admitCardUpdates = updateRows.filter(
      (u) => u.update_type === "admit_card"
    ).length;

    const resultUpdates = updateRows.filter(
      (u) => u.update_type === "result"
    ).length;

    const answerKeyUpdates = updateRows.filter(
      (u) => u.update_type === "answer_key"
    ).length;

    const syllabusUpdates = updateRows.filter(
      (u) => u.update_type === "syllabus"
    ).length;

    const jobUpdates = updateRows.filter(
      (u) => u.update_type === "job"
    ).length;

    const otherUpdates = updateRows.filter(
      (u) => u.update_type === "other"
    ).length;

    // Calculate update statistics by status
    const publishedUpdates = updateRows.filter(
      (u) => u.status === "published"
    ).length;

    const draftUpdates = updateRows.filter(
      (u) => u.status === "draft"
    ).length;

    const archivedUpdates = updateRows.filter(
      (u) => u.status === "archived"
    ).length;

    // Send dashboard statistics
    res.status(200).json({
      success: true,
      data: {
        recruitments: {
          total: totalRecruitments,
          published: publishedRecruitments,
          draft: draftRecruitments,
          archived: archivedRecruitments,
        },
        updates: {
          total: updateRows.length,
          byType: {
            admit_card: admitCardUpdates,
            result: resultUpdates,
            answer_key: answerKeyUpdates,
            syllabus: syllabusUpdates,
            job: jobUpdates,
            other: otherUpdates,
          },
          byStatus: {
            published: publishedUpdates,
            draft: draftUpdates,
            archived: archivedUpdates,
          },
        },
      },
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
});

export default router;
