
import "dotenv/config";
import type { RequestHandler } from "express";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error("Missing Supabase environment variables");
}

export const requireAdmin: RequestHandler = async (req, res, next) => {
  try {
    const authorization = req.headers.authorization;

    if (!authorization?.startsWith("Bearer ")) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });
      return;
    }

    const token = authorization.slice(7).trim();

    if (!token) {
      res.status(401).json({
        success: false,
        message: "Invalid authentication token",
      });
      return;
    }

    // Create a client using this user's access token.
    // This also forwards the token to PostgreSQL for RLS checks.
    const userSupabase = createClient(supabaseUrl, supabaseKey, {
      global: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    });

    // Verify the token with Supabase Auth.
    const {
      data: { user },
      error: authError,
    } = await userSupabase.auth.getUser(token);

    if (authError || !user) {
      res.status(401).json({
        success: false,
        message: "Invalid or expired session",
      });
      return;
    }

    // Check whether the authenticated user is an administrator.
    const { data: admin, error: adminError } = await userSupabase
      .from("admin_users")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (adminError) {
      console.error("Admin authorization check failed:", adminError.message);

      res.status(500).json({
        success: false,
        message: "Unable to verify administrator permissions",
      });
      return;
    }

    if (!admin) {
      res.status(403).json({
        success: false,
        message: "Administrator access denied",
      });
      return;
    }

    // Make the verified user ID and authenticated Supabase client
// available to protected routes.
res.locals.adminUserId = user.id;
res.locals.supabase = userSupabase;

next();
  } catch (error) {
    next(error);
  }
};
