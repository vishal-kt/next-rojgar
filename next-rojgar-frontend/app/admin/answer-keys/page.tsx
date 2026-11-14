
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000/api/v1";

type Status = "draft" | "published" | "archived";

interface AnswerKey {
  id: string;
  title: string;
  recruitment_id: string;
  description: string | null;
  official_url: string | null;
  status: Status;
  is_trending: boolean;
  created_at?: string;
  updated_at?: string;
}

interface Recruitment {
  id: string;
  title: string;
}

interface AnswerKeyForm {
  title: string;
  recruitment_id: string;
  description: string;
  official_url: string;
  status: Status;
  is_trending: boolean;
}

const initialForm: AnswerKeyForm = {
  title: "",
  recruitment_id: "",
  description: "",
  official_url: "",
  status: "draft",
  is_trending: false,
};

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong.";
}

export default function AnswerKeysPage() {
  const router = useRouter();
  const supabase = createClient();

  const [answerKeys, setAnswerKeys] = useState<AnswerKey[]>([]);
  const [recruitments, setRecruitments] = useState<Recruitment[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<AnswerKeyForm>(initialForm);

  // --------------------------------------------------
  // AUTHENTICATION + API HELPER
  // --------------------------------------------------

  const getToken = useCallback(async () => {
    const {
      data: { session },
      error: sessionError,
    } = await supabase.auth.getSession();

    if (sessionError || !session?.access_token) {
      router.replace("/admin/login");
      throw new Error("Authentication required.");
    }

    return session.access_token;
  }, [router, supabase]);

  const apiRequest = useCallback(
    async <T,>(
      endpoint: string,
      options: RequestInit = {}
    ): Promise<T> => {
      const token = await getToken();

      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          ...options.headers,
        },
      });

      const result = await response.json().catch(() => null);

      if (!response.ok || result?.success === false) {
        throw new Error(
          result?.message || `Request failed (${response.status})`
        );
      }

      return result as T;
    },
    [getToken]
  );

  // --------------------------------------------------
  // LOAD ANSWER KEYS + RECRUITMENTS
  // --------------------------------------------------

  const loadPageData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [answerKeyResponse, recruitmentResponse] = await Promise.all([
        apiRequest<{ data: AnswerKey[] }>("/admin/answer-keys"),
        apiRequest<{ data: Recruitment[] }>(
          "/admin/answer-keys/recruitments"
        ),
      ]);

      setAnswerKeys(answerKeyResponse.data || []);
      setRecruitments(recruitmentResponse.data || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [apiRequest]);

  useEffect(() => {
    loadPageData();
  }, [loadPageData]);

  // --------------------------------------------------
  // FORM HANDLING
  // --------------------------------------------------

  function updateForm<K extends keyof AnswerKeyForm>(
    field: K,
    value: AnswerKeyForm[K]
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function openCreateForm() {
    setEditingId(null);
    setForm(initialForm);
    setError("");
    setSuccess("");
    setShowForm(true);
  }

  function openEditForm(item: AnswerKey) {
    setEditingId(item.id);

    setForm({
      title: item.title || "",
      recruitment_id: item.recruitment_id || "",
      description: item.description || "",
      official_url: item.official_url || "",
      status: item.status || "draft",
      is_trending: Boolean(item.is_trending),
    });

    setError("");
    setSuccess("");
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setForm(initialForm);
  }

  // --------------------------------------------------
  // CREATE / UPDATE ANSWER KEY
  // --------------------------------------------------

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const payload = {
        title: form.title.trim(),
        recruitment_id: form.recruitment_id,
        description: form.description.trim() || null,
        official_url: form.official_url.trim() || null,
        status: form.status,
        is_trending: form.is_trending,
        update_type: "answer_key",
      };

      if (!payload.title || !payload.recruitment_id) {
        throw new Error("Please enter a title and select a recruitment.");
      }

      if (editingId) {
        await apiRequest(`/admin/answer-keys/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });

        setSuccess("Answer key updated successfully.");
      } else {
        await apiRequest("/admin/answer-keys", {
          method: "POST",
          body: JSON.stringify(payload),
        });

        setSuccess("Answer key created successfully.");
      }

      closeForm();
      await loadPageData();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  // --------------------------------------------------
  // ARCHIVE ANSWER KEY
  // --------------------------------------------------

  async function handleArchive(item: AnswerKey) {
    const confirmed = window.confirm(
      `Are you sure you want to archive "${item.title}"?`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await apiRequest(`/admin/answer-keys/${item.id}`, {
        method: "DELETE",
      });

      setSuccess("Answer key archived successfully.");
      await loadPageData();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  // --------------------------------------------------
  // SEARCH + FILTER
  // --------------------------------------------------

  const filteredAnswerKeys = useMemo(() => {
    return answerKeys.filter((item) => {
      const matchesSearch =
        item.title.toLowerCase().includes(search.toLowerCase()) ||
        (item.description || "").toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "all" || item.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [answerKeys, search, statusFilter]);

  const publishedCount = answerKeys.filter(
    (item) => item.status === "published"
  ).length;

  const draftCount = answerKeys.filter(
    (item) => item.status === "draft"
  ).length;

  const trendingCount = answerKeys.filter(
    (item) => item.is_trending
  ).length;

  function getRecruitmentTitle(recruitmentId: string) {
    return (
      recruitments.find((item) => item.id === recruitmentId)?.title ||
      "Recruitment not found"
    );
  }

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

        {/* HEADER */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 text-sm text-gray-500">
              <Link href="/admin/dashboard" className="hover:text-blue-600">
                Admin
              </Link>
              <span className="mx-2">/</span>
              <span>Answer Keys</span>
            </div>

            <h1 className="text-3xl font-bold text-gray-900">
              Answer Keys Management
            </h1>

            <p className="mt-2 text-sm text-gray-600">
              Create, manage and publish examination answer keys.
            </p>
          </div>

          <button
            onClick={openCreateForm}
            className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
          >
            + Add Answer Key
          </button>
        </div>

        {/* ALERTS */}
        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {success}
          </div>
        )}

        {/* SUMMARY CARDS */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SummaryCard
            title="Total Answer Keys"
            value={answerKeys.length}
            icon="📄"
          />

          <SummaryCard
            title="Published"
            value={publishedCount}
            icon="✅"
          />

          <SummaryCard
            title="Drafts"
            value={draftCount}
            icon="📝"
          />

          <SummaryCard
            title="Trending"
            value={trendingCount}
            icon="🔥"
          />
        </div>

        {/* CREATE / EDIT FORM */}
        {showForm && (
          <div className="mb-8 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">
                {editingId ? "Edit Answer Key" : "Create Answer Key"}
              </h2>

              <button
                onClick={closeForm}
                className="text-2xl text-gray-400 hover:text-gray-700"
                aria-label="Close form"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* TITLE */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Answer Key Title *
                </label>

                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(event) =>
                    updateForm("title", event.target.value)
                  }
                  placeholder="e.g. RRB Technician Grade 1 Answer Key 2026"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* RECRUITMENT */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Select Recruitment *
                </label>

                <select
                  required
                  value={form.recruitment_id}
                  onChange={(event) =>
                    updateForm("recruitment_id", event.target.value)
                  }
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                >
                  <option value="">Select a recruitment</option>

                  {recruitments.map((recruitment) => (
                    <option key={recruitment.id} value={recruitment.id}>
                      {recruitment.title}
                    </option>
                  ))}
                </select>

                {recruitments.length === 0 && (
                  <p className="mt-2 text-xs text-amber-600">
                    No recruitments available. Add a recruitment first.
                  </p>
                )}
              </div>

              {/* DESCRIPTION */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Description
                </label>

                <textarea
                  rows={4}
                  value={form.description}
                  onChange={(event) =>
                    updateForm("description", event.target.value)
                  }
                  placeholder="Enter answer key details, examination information, instructions..."
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
                />
              </div>

              {/* OFFICIAL URL */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Official Answer Key URL / PDF Link
                </label>

                <input
                  type="url"
                  value={form.official_url}
                  onChange={(event) =>
                    updateForm("official_url", event.target.value)
                  }
                  placeholder="https://official-website.gov.in/answer-key.pdf"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
                />

                <p className="mt-1 text-xs text-gray-500">
                  Paste the official website or PDF link.
                </p>
              </div>

              {/* STATUS */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Publication Status
                  </label>

                  <select
                    value={form.status}
                    onChange={(event) =>
                      updateForm("status", event.target.value as Status)
                    }
                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>

                <div className="flex items-center gap-3 pt-7">
                  <input
                    id="is_trending"
                    type="checkbox"
                    checked={form.is_trending}
                    onChange={(event) =>
                      updateForm("is_trending", event.target.checked)
                    }
                    className="h-4 w-4 rounded border-gray-300 text-blue-600"
                  />

                  <label
                    htmlFor="is_trending"
                    className="text-sm font-medium text-gray-700"
                  >
                    Mark as Trending 🔥
                  </label>
                </div>
              </div>

              {/* FORM BUTTONS */}
              <div className="flex flex-wrap gap-3 border-t border-gray-100 pt-5">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Update Answer Key"
                      : "Create Answer Key"}
                </button>

                <button
                  type="button"
                  onClick={closeForm}
                  className="rounded-lg border border-gray-300 px-6 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* SEARCH + FILTER */}
        <div className="mb-6 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search answer keys..."
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
              >
                <option value="all">All Statuses</option>
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </div>
        </div>

        {/* ANSWER KEYS TABLE */}
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-gray-200 px-6 py-5">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                All Answer Keys
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                {filteredAnswerKeys.length} records found
              </p>
            </div>

            <button
              onClick={loadPageData}
              disabled={loading}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              ↻ Refresh
            </button>
          </div>

          {loading ? (
            <div className="p-12 text-center text-sm text-gray-500">
              Loading answer keys...
            </div>
          ) : filteredAnswerKeys.length === 0 ? (
            <div className="p-12 text-center">
              <div className="mb-3 text-4xl">🔑</div>

              <h3 className="font-semibold text-gray-900">
                No answer keys found
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                Create your first answer key or change your search filters.
              </p>

              <button
                onClick={openCreateForm}
                className="mt-5 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                + Add Answer Key
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-6 py-4">Answer Key</th>
                    <th className="px-6 py-4">Recruitment</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Trending</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {filteredAnswerKeys.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50">
                      <td className="px-6 py-5">
                        <div className="font-semibold text-gray-900">
                          {item.title}
                        </div>

                        <div className="mt-1 max-w-xs truncate text-xs text-gray-500">
                          {item.description || "No description"}
                        </div>

                        {item.official_url && (
                          <a
                            href={item.official_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-2 inline-block text-xs font-medium text-blue-600 hover:underline"
                          >
                            View Official Link ↗
                          </a>
                        )}
                      </td>

                      <td className="px-6 py-5 text-gray-600">
                        {getRecruitmentTitle(item.recruitment_id)}
                      </td>

                      <td className="px-6 py-5">
                        <StatusBadge status={item.status} />
                      </td>

                      <td className="px-6 py-5">
                        {item.is_trending ? (
                          <span className="font-medium text-orange-600">
                            🔥 Yes
                          </span>
                        ) : (
                          <span className="text-gray-400">No</span>
                        )}
                      </td>

                      <td className="px-6 py-5">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => openEditForm(item)}
                            className="rounded-md border border-gray-300 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-100"
                          >
                            Edit
                          </button>

                          {item.status !== "archived" && (
                            <button
                              onClick={() => handleArchive(item)}
                              className="rounded-md border border-red-200 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50"
                            >
                              Archive
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* BACK TO DASHBOARD */}
        <div className="mt-6">
          <Link
            href="/admin/dashboard"
            className="text-sm font-medium text-blue-600 hover:underline"
          >
            ← Back to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}

// --------------------------------------------------
// SUMMARY CARD COMPONENT
// --------------------------------------------------

function SummaryCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: number;
  icon: string;
}) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <span className="text-2xl">{icon}</span>
      </div>

      <p className="mt-3 text-3xl font-bold text-gray-900">{value}</p>
    </div>
  );
}

// --------------------------------------------------
// STATUS BADGE COMPONENT
// --------------------------------------------------

function StatusBadge({ status }: { status: Status }) {
  const styles: Record<Status, string> = {
    published: "bg-green-100 text-green-700",
    draft: "bg-yellow-100 text-yellow-700",
    archived: "bg-gray-100 text-gray-600",
  };

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${styles[status]}`}
    >
      {status}
    </span>
  );
}
