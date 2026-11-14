"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Badge } from "@/components/ui/Badge";
import { formatDate } from "@/lib/utils";
import { getApiBaseUrl } from "@/lib/api";

interface RecruitmentApplication {
  id: string;
  title: string;
  organization: string | null;
  department: string | null;
  total_vacancies: number | null;
  application_start: string | null;
  application_end: string | null;
  official_application_url: string | null;
  status: string;
}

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

export default function AdminApplicationsPage() {
  const router = useRouter();
  const [items, setItems] = useState<RecruitmentApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const getToken = useCallback(async () => {
    const supabase = createClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.access_token) {
      router.push("/admin/login");
      throw new Error("Your session has expired. Please log in again.");
    }
    return session.access_token;
  }, [router]);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        setLoading(true);
        setError("");
        const token = await getToken();

        const baseUrl = getApiBaseUrl();
        const res = await fetch(`${baseUrl}/admin/jobs`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!res.ok) {
          throw new Error(`Failed to load applications (status ${res.status})`);
        }

        const json = await res.json();
        if (active && json.success && Array.isArray(json.data)) {
          setItems(json.data);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load application cycles."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [getToken]);

  const filtered = items.filter((item) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      (item.organization && item.organization.toLowerCase().includes(q))
    );
  });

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
                item.name === "Applications"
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
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Recruitment Applications Tracking</h1>
            <p className="mt-1 text-sm text-slate-500">
              Overview of active government recruitment application windows, deadlines, and official candidate application portals.
            </p>
          </div>
          <Link
            href="/admin/jobs"
            className="inline-flex items-center rounded-xl bg-teal-600 px-4 py-2 text-xs font-semibold text-white shadow hover:bg-teal-700"
          >
            Manage Recruitment Notices &rarr;
          </Link>
        </div>

        {/* Search */}
        <div className="mb-6 max-w-md">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by job title or organization..."
            className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
          />
        </div>

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Loading recruitment application cycles...
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700">
            {error}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            No recruitment applications found.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-4">Recruitment Drive</th>
                  <th className="px-6 py-4">Organization</th>
                  <th className="px-6 py-4">Application Window</th>
                  <th className="px-6 py-4">Vacancies</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Application Link</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-4 font-semibold text-slate-900">
                      {item.title}
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {item.organization || "—"}
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-600">
                      <div>Start: {item.application_start ? formatDate(item.application_start) : "TBD"}</div>
                      <div className="text-red-600 font-medium">End: {item.application_end ? formatDate(item.application_end) : "TBD"}</div>
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {item.total_vacancies ? `${item.total_vacancies.toLocaleString()} Posts` : "—"}
                    </td>
                    <td className="px-6 py-4">
                      <Badge
                        variant={
                          item.status === "published"
                            ? "success"
                            : item.status === "draft"
                            ? "warning"
                            : "default"
                        }
                      >
                        {item.status.toUpperCase()}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-xs">
                      {item.official_application_url ? (
                        <a
                          href={item.official_application_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold text-teal-700 hover:underline"
                        >
                          Official Portal ↗
                        </a>
                      ) : (
                        <span className="text-slate-400 italic">No link set</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
