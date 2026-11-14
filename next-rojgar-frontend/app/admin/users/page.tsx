"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Badge } from "@/components/ui/Badge";
import { getApiBaseUrl } from "@/lib/api";

const navigation = [
  { name: "Overview", icon: "◫", href: "/admin/dashboard" },
  { name: "Jobs", icon: "▤", href: "/admin/jobs" },
  { name: "Admit Cards", icon: "▣", href: "/admin/admit-cards" },
  { name: "Results", icon: "◈", href: "/admin/results" },
  { name: "Answer Keys", icon: "☷", href: "/admin/answer-keys" },
  { name: "Applications", icon: "▧", href: "/admin/applications" },
  { name: "Users", icon: "♙", href: "/admin/users" },
  { name: "Settings", icon: "⚙", href: "/admin/settings" },
];

export default function AdminUsersPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<{
    id: string;
    email?: string;
    role: string;
    lastSignIn?: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  const checkUser = useCallback(async () => {
    try {
      const supabase = createClient();
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.access_token) {
        router.push("/admin/login");
        return;
      }

      const baseUrl = getApiBaseUrl();
      const meRes = await fetch(`${baseUrl}/admin/me`, {
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });

      if (!meRes.ok) {
        throw new Error("Admin verification failed");
      }

      const meData = await meRes.json();

      setCurrentUser({
        id: session.user.id,
        email: session.user.email,
        role: "Super Administrator",
        lastSignIn: session.user.last_sign_in_at,
      });
    } catch {
      router.push("/admin/login");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    checkUser();
  }, [checkUser]);

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="w-64 border-r border-slate-200 bg-white p-6 hidden md:block">
        <div className="mb-8">
          <Link href="/admin/dashboard" className="text-xl font-bold text-slate-900">
            Next<span className="text-orange-600">Rojgar</span> Admin
          </Link>
        </div>
        <nav className="space-y-1">
          {navigation.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                item.name === "Users"
                  ? "bg-teal-50 text-teal-800 font-semibold"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <span className="text-base">{item.icon}</span>
              {item.name}
            </Link>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 sm:p-10">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900">Administrator User Management</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage authenticated administrative staff accounts, verify security roles, and enforce least-privilege database policies.
          </p>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Verifying administrative access permissions...
          </div>
        ) : (
          <div className="space-y-8 max-w-4xl">
            {/* Active Admin Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900 mb-4">Active Administrator Session</h2>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                  <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Admin Email</th>
                      <th className="px-4 py-3">User UUID</th>
                      <th className="px-4 py-3">Role</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    <tr>
                      <td className="px-4 py-3 font-semibold text-slate-900">
                        {currentUser?.email || "admin@nextrojgar.in"}
                      </td>
                      <td className="px-4 py-3 text-xs font-mono text-slate-500">
                        {currentUser?.id}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="outline">{currentUser?.role}</Badge>
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                          Authenticated
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Security Architecture Guidelines Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900 mb-2">Security & Access Control Architecture</h2>
              <p className="text-xs text-slate-600 mb-4">
                NextRojgar uses a dual-layer security model combining Supabase Auth with PostgreSQL Row Level Security (RLS).
              </p>

              <div className="space-y-3 text-xs text-slate-700">
                <div className="flex items-start gap-2">
                  <span className="text-teal-700 font-bold">1.</span>
                  <span><strong>Server-Side Verification:</strong> Every admin request carries a bearer token verified directly by the Express backend via <code>/api/v1/admin/me</code>.</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-teal-700 font-bold">2.</span>
                  <span><strong>Admin Table Authorization:</strong> Administrators must be present in the protected <code>admin_users</code> table to execute mutations.</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-teal-700 font-bold">3.</span>
                  <span><strong>Row Level Security:</strong> Direct database mutations from public clients are blocked at the database engine level.</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-teal-700 font-bold">4.</span>
                  <span><strong>Zero Secret Exposure:</strong> Service-role keys and password hashes are never exposed in client code.</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
