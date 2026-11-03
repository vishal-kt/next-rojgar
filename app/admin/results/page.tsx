
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const apiBaseUrl =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000/api/v1";

type Status = "draft" | "published" | "archived";

interface Result {
  id: string;
  recruitment_id: string;
  update_type: "result";
  title: string;
  description: string | null;
  official_url: string | null;
  status: Status;
  is_trending: boolean;
  published_at: string | null;
  created_at: string;
}

interface Recruitment {
  id: string;
  title: string;
  organization: string | null;
  status: string;
}

interface FormData {
  title: string;
  recruitment_id: string;
  description: string;
  official_url: string;
  status: Status;
  is_trending: boolean;
}

const emptyForm: FormData = {
  title: "",
  recruitment_id: "",
  description: "",
  official_url: "",
  status: "draft",
  is_trending: false,
};

export default function ResultsManagementPage() {
  const router = useRouter();
  const supabase = createClient();

  const [results, setResults] = useState<Result[]>([]);
  const [recruitments, setRecruitments] = useState<Recruitment[]>([]);

  const [form, setForm] = useState<FormData>(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Get authenticated admin token.
  const getToken = useCallback(async (): Promise<string | null> => {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.access_token) {
      router.push("/admin/login");
      return null;
    }

    return session.access_token;
  }, [router, supabase]);

  // Common authenticated API request.
  const apiRequest = useCallback(
    async (endpoint: string, options: RequestInit = {}) => {
      const token = await getToken();

      if (!token) {
        throw new Error("Authentication required. Please log in again.");
      }

      const response = await fetch(`${apiBaseUrl}${endpoint}`, {
        ...options,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          ...options.headers,
        },
      });

      const result = await response.json().catch(() => null);

      if (!response.ok || !result?.success) {
        throw new Error(
          result?.message || `Request failed (${response.status})`,
        );
      }

      return result;
    },
    [getToken],
  );

  // Load results and recruitments.
  const loadPageData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [resultsResponse, recruitmentsResponse] = await Promise.all([
        apiRequest("/admin/results"),
        apiRequest("/admin/results/recruitments"),
      ]);

      setResults(resultsResponse.data ?? []);
      setRecruitments(recruitmentsResponse.data ?? []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load results.",
      );
    } finally {
      setLoading(false);
    }
  }, [apiRequest]);

  useEffect(() => {
    void loadPageData();
  }, [loadPageData]);

  // Recruitment lookup.
  const recruitmentMap = useMemo(() => {
    return new Map(
      recruitments.map((recruitment) => [
        recruitment.id,
        recruitment,
      ]),
    );
  }, [recruitments]);

  // Summary counts.
  const publishedCount = results.filter(
    (item) => item.status === "published",
  ).length;

  const draftCount = results.filter(
    (item) => item.status === "draft",
  ).length;

  const trendingCount = results.filter(
    (item) => item.is_trending,
  ).length;

  // Search and status filtering.
  const filteredResults = useMemo(() => {
    return results.filter((item) => {
      const recruitment = recruitmentMap.get(item.recruitment_id);

      const searchText = [
        item.title,
        item.description ?? "",
        recruitment?.title ?? "",
        recruitment?.organization ?? "",
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchText.includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "all" || item.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [results, recruitmentMap, search, statusFilter]);

  // Open create form.
  const openCreateForm = () => {
    setEditingId(null);
    setForm({
      ...emptyForm,
      recruitment_id: recruitments[0]?.id ?? "",
    });
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  // Open edit form.
  const openEditForm = async (id: string) => {
    try {
      setError("");
      setSuccess("");

      const response = await apiRequest(`/admin/results/${id}`);
      const result: Result = response.data;

      setEditingId(id);
      setForm({
        title: result.title,
        recruitment_id: result.recruitment_id,
        description: result.description ?? "",
        official_url: result.official_url ?? "",
        status: result.status,
        is_trending: result.is_trending,
      });

      setShowForm(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load result.",
      );
    }
  };

  // Update form fields.
  const updateForm = <K extends keyof FormData>(
    field: K,
    value: FormData[K],
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  // Create or update result.
  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!form.title.trim()) {
      setError("Please enter a result title.");
      return;
    }

    if (!form.recruitment_id) {
      setError("Please select a recruitment.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = {
        title: form.title.trim(),
        recruitment_id: form.recruitment_id,
        description: form.description.trim() || null,
        official_url: form.official_url.trim() || null,
        status: form.status,
        is_trending: form.is_trending,
      };

      if (editingId) {
        await apiRequest(`/admin/results/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });

        setSuccess("Result updated successfully.");
      } else {
        await apiRequest("/admin/results", {
          method: "POST",
          body: JSON.stringify(payload),
        });

        setSuccess("Result created successfully.");
      }

      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);

      await loadPageData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save result.",
      );
    } finally {
      setSaving(false);
    }
  };

  // Archive result instead of permanently deleting it.
  const archiveResult = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to archive this result?",
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await apiRequest(`/admin/results/${id}`, {
        method: "DELETE",
      });

      setSuccess("Result archived successfully.");
      await loadPageData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to archive result.",
      );
    }
  };

  // Logout.
  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/admin/login");
  };

  const formatDate = (date: string | null) => {
    if (!date) return "Not published";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const statusClass = (status: Status) => {
    switch (status) {
      case "published":
        return "bg-green-100 text-green-700";
      case "draft":
        return "bg-yellow-100 text-yellow-700";
      case "archived":
        return "bg-gray-100 text-gray-600";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <div className="flex min-h-screen">

        {/* Sidebar */}
        <aside className="hidden w-64 shrink-0 flex-col bg-slate-950 text-white md:flex">
          <div className="border-b border-slate-800 px-6 py-6">
            <Link href="/admin/dashboard" className="text-2xl font-bold">
              Next<span className="text-blue-400">Rojgar</span>
            </Link>
            <p className="mt-1 text-xs text-slate-400">Admin Panel</p>
          </div>

          <nav className="flex-1 space-y-1 px-3 py-5">
            {[
              { label: "Overview", href: "/admin/dashboard" },
              { label: "Jobs", href: "/admin/jobs" },
              { label: "Admit Cards", href: "/admin/admit-cards" },
              { label: "Results", href: "/admin/results" },
              { label: "Answer Keys", href: "/admin/answer-keys" },
              { label: "Applications", href: "/admin/applications" },
              { label: "Users", href: "/admin/users" },
              { label: "Settings", href: "/admin/settings" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`block rounded-lg px-4 py-3 text-sm transition ${
                  item.href === "/admin/results"
                    ? "bg-blue-600 font-semibold text-white"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="border-t border-slate-800 p-4">
            <button
              onClick={handleLogout}
              className="w-full rounded-lg px-4 py-3 text-left text-sm text-slate-300 hover:bg-slate-800 hover:text-white"
            >
              Sign out
            </button>
          </div>
        </aside>

        {/* Main content */}
        <main className="min-w-0 flex-1">

          {/* Header */}
          <header className="flex flex-wrap items-center justify-between gap-4 border-b bg-white px-5 py-5 md:px-8">
            <div>
              <h1 className="text-2xl font-bold">Results Management</h1>
              <p className="mt-1 text-sm text-gray-500">
                Manage examination result announcements.
              </p>
            </div>

            <button
              onClick={openCreateForm}
              className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              + Add Result
            </button>
          </header>

          <div className="space-y-6 p-5 md:p-8">

            {/* Notifications */}
            {error && (
              <div className="flex items-start justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                <span>{error}</span>
                <button onClick={() => setError("")}>✕</button>
              </div>
            )}

            {success && (
              <div className="flex items-start justify-between gap-3 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                <span>{success}</span>
                <button onClick={() => setSuccess("")}>✕</button>
              </div>
            )}

            {/* Summary cards */}
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-xl border bg-white p-5 shadow-sm">
                <p className="text-sm text-gray-500">Total Results</p>
                <p className="mt-2 text-3xl font-bold">{results.length}</p>
              </div>

              <div className="rounded-xl border bg-white p-5 shadow-sm">
                <p className="text-sm text-gray-500">Published</p>
                <p className="mt-2 text-3xl font-bold text-green-600">
                  {publishedCount}
                </p>
              </div>

              <div className="rounded-xl border bg-white p-5 shadow-sm">
                <p className="text-sm text-gray-500">Drafts</p>
                <p className="mt-2 text-3xl font-bold text-yellow-600">
                  {draftCount}
                </p>
              </div>

              <div className="rounded-xl border bg-white p-5 shadow-sm">
                <p className="text-sm text-gray-500">Trending</p>
                <p className="mt-2 text-3xl font-bold text-blue-600">
                  {trendingCount}
                </p>
              </div>
            </section>

            {/* Create / Edit form */}
            {showForm && (
              <section className="rounded-xl border bg-white p-5 shadow-sm md:p-7">
                <div className="mb-6 flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-bold">
                      {editingId ? "Edit Result" : "Add New Result"}
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                      Enter the result announcement details.
                    </p>
                  </div>

                  <button
                    onClick={() => setShowForm(false)}
                    className="rounded-lg border px-3 py-2 text-sm hover:bg-gray-50"
                  >
                    Close
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">

                  <div>
                    <label className="mb-2 block text-sm font-medium">
                      Result Title *
                    </label>
                    <input
                      type="text"
                      value={form.title}
                      onChange={(e) => updateForm("title", e.target.value)}
                      placeholder="e.g. SSC CGL Tier 1 Result 2026"
                      required
                      className="w-full rounded-lg border px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium">
                      Select Recruitment *
                    </label>
                    <select
                      value={form.recruitment_id}
                      onChange={(e) =>
                        updateForm("recruitment_id", e.target.value)
                      }
                      required
                      className="w-full rounded-lg border bg-white px-4 py-3 outline-none focus:border-blue-500"
                    >
                      <option value="">Select a recruitment</option>
                      {recruitments.map((recruitment) => (
                        <option key={recruitment.id} value={recruitment.id}>
                          {recruitment.title}
                          {recruitment.organization
                            ? ` - ${recruitment.organization}`
                            : ""}
                        </option>
                      ))}
                    </select>

                    {recruitments.length === 0 && (
                      <p className="mt-2 text-xs text-orange-600">
                        No recruitments available. Create a recruitment first.
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium">
                      Description
                    </label>
                    <textarea
                      value={form.description}
                      onChange={(e) =>
                        updateForm("description", e.target.value)
                      }
                      rows={4}
                      placeholder="Enter result announcement details..."
                      className="w-full rounded-lg border px-4 py-3 outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium">
                      Official Result URL
                    </label>
                    <input
                      type="url"
                      value={form.official_url}
                      onChange={(e) =>
                        updateForm("official_url", e.target.value)
                      }
                      placeholder="https://official-website.gov.in/result"
                      className="w-full rounded-lg border px-4 py-3 outline-none focus:border-blue-500"
                    />
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-sm font-medium">
                        Status
                      </label>
                      <select
                        value={form.status}
                        onChange={(e) =>
                          updateForm("status", e.target.value as Status)
                        }
                        className="w-full rounded-lg border bg-white px-4 py-3 outline-none focus:border-blue-500"
                      >
                        <option value="draft">Draft</option>
                        <option value="published">Published</option>
                        <option value="archived">Archived</option>
                      </select>
                    </div>

                    <div className="flex items-center gap-3 rounded-lg border px-4 py-3">
                      <input
                        id="is_trending"
                        type="checkbox"
                        checked={form.is_trending}
                        onChange={(e) =>
                          updateForm("is_trending", e.target.checked)
                        }
                        className="h-4 w-4 accent-blue-600"
                      />
                      <label
                        htmlFor="is_trending"
                        className="cursor-pointer text-sm font-medium"
                      >
                        Mark as Trending
                      </label>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3 border-t pt-5">
                    <button
                      type="submit"
                      disabled={saving || recruitments.length === 0}
                      className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {saving
                        ? "Saving..."
                        : editingId
                          ? "Update Result"
                          : "Create Result"}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setShowForm(false);
                        setEditingId(null);
                        setForm(emptyForm);
                      }}
                      className="rounded-lg border px-6 py-3 text-sm font-medium hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </section>
            )}

            {/* Search and filters */}
            <section className="rounded-xl border bg-white p-5 shadow-sm">
              <div className="flex flex-col gap-3 md:flex-row">
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by result or recruitment name..."
                  className="min-w-0 flex-1 rounded-lg border px-4 py-3 outline-none focus:border-blue-500"
                />

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="rounded-lg border bg-white px-4 py-3 outline-none"
                >
                  <option value="all">All Statuses</option>
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                  <option value="archived">Archived</option>
                </select>

                <button
                  onClick={loadPageData}
                  disabled={loading}
                  className="rounded-lg border px-5 py-3 text-sm font-medium hover:bg-gray-50 disabled:opacity-50"
                >
                  {loading ? "Refreshing..." : "Refresh"}
                </button>
              </div>
            </section>

            {/* Results list */}
            <section className="overflow-hidden rounded-xl border bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b px-5 py-4">
                <h2 className="font-bold">Result Announcements</h2>
                <span className="text-sm text-gray-500">
                  {filteredResults.length} result(s) found
                </span>
              </div>

              {loading ? (
                <div className="p-12 text-center text-sm text-gray-500">
                  Loading results...
                </div>
              ) : filteredResults.length === 0 ? (
                <div className="p-12 text-center">
                  <p className="font-semibold text-gray-700">
                    No results found
                  </p>
                  <p className="mt-2 text-sm text-gray-500">
                    Add a result announcement or change your search filters.
                  </p>
                </div>
              ) : (
                <div className="divide-y">
                  {filteredResults.map((result) => {
                    const recruitment = recruitmentMap.get(
                      result.recruitment_id,
                    );

                    return (
                      <article
                        key={result.id}
                        className="p-5 transition hover:bg-gray-50"
                      >
                        <div className="flex flex-col justify-between gap-4 lg:flex-row">
                          <div className="min-w-0 flex-1">
                            <div className="mb-3 flex flex-wrap items-center gap-2">
                              <span
                                className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusClass(
                                  result.status,
                                )}`}
                              >
                                {result.status}
                              </span>

                              {result.is_trending && (
                                <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold text-orange-700">
                                  Trending
                                </span>
                              )}
                            </div>

                            <h3 className="text-lg font-bold">
                              {result.title}
                            </h3>

                            <p className="mt-1 text-sm text-gray-600">
                              {recruitment?.title ?? "Recruitment not found"}
                            </p>

                            {recruitment?.organization && (
                              <p className="mt-1 text-xs text-gray-500">
                                {recruitment.organization}
                              </p>
                            )}

                            {result.description && (
                              <p className="mt-3 whitespace-pre-wrap text-sm text-gray-600">
                                {result.description}
                              </p>
                            )}

                            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-gray-500">
                              <span>
                                Created: {formatDate(result.created_at)}
                              </span>
                              {result.published_at && (
                                <span>
                                  Published: {formatDate(result.published_at)}
                                </span>
                              )}
                            </div>

                            {result.official_url && (
                              <a
                                href={result.official_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-3 inline-block text-sm font-medium text-blue-600 hover:underline"
                              >
                                View Official Result ↗
                              </a>
                            )}
                          </div>

                          <div className="flex shrink-0 flex-wrap items-start gap-2">
                            <button
                              onClick={() => openEditForm(result.id)}
                              className="rounded-lg border px-4 py-2 text-sm font-medium hover:bg-gray-100"
                            >
                              Edit
                            </button>

                            {result.status !== "archived" && (
                              <button
                                onClick={() => archiveResult(result.id)}
                                className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                              >
                                Archive
                              </button>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>

          </div>
        </main>
      </div>
    </div>
  );
}
