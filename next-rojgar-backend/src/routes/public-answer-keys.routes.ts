
import { Router, type Request, type Response } from "express";
import { createClient } from "@supabase/supabase-js";

const router = Router();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error("Missing Supabase environment variables");
}

const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
});

// GET /api/v1/answer-keys
// Public: return published answer keys only.
router.get("/", async (_req: Request, res: Response) => {
  try {
    const { data: answerKeys, error } = await supabase
      .from("recruitment_updates")
      .select(
        "id, recruitment_id, title, description, official_url, is_trending, published_at, created_at",
      )
      .eq("update_type", "answer_key")
      .eq("status", "published")
      .order("published_at", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Public answer keys fetch error:", error.message);

      return res.status(500).json({
        success: false,
        message: "Failed to fetch answer keys",
      });
    }

    const recruitmentIds = [
      ...new Set((answerKeys ?? []).map((item) => item.recruitment_id)),
    ];

    let recruitmentMap = new Map<
      string,
      { id: string; title: string; organization: string | null }
    >();

    if (recruitmentIds.length > 0) {
      const { data: recruitments, error: recruitmentError } = await supabase
        .from("recruitments")
        .select("id, title, organization")
        .in("id", recruitmentIds);

      if (recruitmentError) {
        console.error(
          "Public recruitment details fetch error:",
          recruitmentError.message,
        );

        return res.status(500).json({
          success: false,
          message: "Failed to fetch recruitment details",
        });
      }

      recruitmentMap = new Map(
        (recruitments ?? []).map((item) => [item.id, item]),
      );
    }

    const data = (answerKeys ?? []).map((item) => ({
      ...item,
      recruitment: recruitmentMap.get(item.recruitment_id) ?? null,
    }));

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    console.error("Unexpected public answer keys error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
});

export default router;
