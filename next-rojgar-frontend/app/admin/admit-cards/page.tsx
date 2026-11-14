
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const apiBaseUrl =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000/api/v1";

type Status = "draft" | "published" | "archived";

interface AdmitCard {
  id: string;
  recruitment_id: string;
  update_type: "admit_card";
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

const navigation = [
  { name: "Overview", href: "/admin/dashboard" },
  { name: "Jobs", href: "/admin/jobs" },
  { name: "Admit Cards", href: "/admin/admit-cards" },
  { name: "Results", href: "/admin/results" },
  { name: "Answer Keys", href: "/admin/answer-keys" },
  { name: "Applications", href: "/admin/applications" },
  { name: "Users", href: "/admin/users" },
  { name: "Settings", href: "/admin/settings" },
];

export default function AdmitCardsPage() {
  const router = useRouter();
  const supabase = createClient();

  const [admitCards, setAdmitCards] = useState<AdmitCard[]>([]);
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

  const getToken = useCallback(async (): Promise<string | null> => {
    const {
      data: { session },
      error: sessionError,
    } = await supabase.auth.getSession();

    if (sessionError || !session) {
      router.push("/admin/login");
      return null;
    }

    return session.access_token;
  }, [router, supabase]);

  const getErrorMessage = async (response: Response) => {
    try {
      const result = await response.json();
      return result.message || "Something went wrong.";
    } catch {
      return "Something went wrong. Please try again.";
    }
  };

  const fetchAdmitCards = useCallback(async (token: string) => {
    const response = await fetch(`${apiBaseUrl}/admin/admit-cards`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }

    const result = await response.json();
    setAdmitCards(result.data || []);
  }, []);

  const fetchRecruitments = useCallback(async (token: string) => {
    const response = await fetch(
      `${apiBaseUrl}/admin/admit-cards/recruitments`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      },
    );

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }

    const result = await response.json();
    setRecruitments(result.data || []);
  }, []);

  const loadPageData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const token = await getToken();
      if (!token) return;

      await Promise.all([
        fetchAdmitCards(token),
        fetchRecruitments(token),
      ]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load admit cards.",
      );
    } finally {
      setLoading(false);
    }
  }, [getToken, fetchAdmitCards, fetchRecruitments]);

  useEffect(() => {
    void loadPageData();
  }, [loadPageData]);

  const recruitmentMap = useMemo(() => {
    return new Map(recruitments.map((item) => [item.id, item]));
  }, [recruitments]);

  const filteredAdmitCards = useMemo(() => {
    return admitCards.filter((item) => {
      const recruitment = recruitmentMap.get(item.recruitment_id);

      const searchText = [
        item.title,
        recruitment?.title || "",
        recruitment?.organization || "",
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchText.includes(search.toLowerCase());
      const matchesStatus =
        statusFilter === "all" || item.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [admitCards, recruitmentMap, search, statusFilter]);

  const openCreateForm = () => {
    setEditingId(null);
    setForm({
      ...emptyForm,
      recruitment_id: recruitments[0]?.id || "",
    });
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const openEditForm = async (id: string) => {
    setError("");
    setSuccess("");

    try {
      const token = await getToken();
      if (!token) return;

      const response = await fetch(
        `${apiBaseUrl}/admin/admit-cards/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        },
      );

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      const result = await response.json();
      const item: AdmitCard = result.data;

      setEditingId(item.id);
      setForm({
        title: item.title || "",
        recruitment_id: item.recruitment_id || "",
        description: item.description || "",
        official_url: item.official_url || "",
        status: item.status,
        is_trending: item.is_trending,
      });

      setShowForm(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load announcement.",
      );
    }
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const token = await getToken();
      if (!token) return;

      const payload = {
        title: form.title.trim(),
        recruitment_id: form.recruitment_id,
        description: form.description.trim(),
        official_url: form.official_url.trim(),
        status: form.status,
        is_trending: form.is_trending,
      };

      const url = editingId
        ? `${apiBaseUrl}/admin/admit-cards/${editingId}`
        : `${apiBaseUrl}/admin/admit-cards`;

      const response = await fetch(url, {
        method: editingId ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      setSuccess(
        editingId
          ? "Admit card announcement updated successfully."
          : "Admit card announcement created successfully.",
      );

      closeForm();
      await fetchAdmitCards(token);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save announcement.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleArchive = async (id: string, title: string) => {
    const confirmed = window.confirm(
      `Are you sure you want to archive "${title}"?`,
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      const token = await getToken();
      if (!token) return;

      const response = await fetch(
        `${apiBaseUrl}/admin/admit-cards/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      setSuccess("Admit card announcement archived successfully.");
      await fetchAdmitCards(token);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to archive announcement.",
      );
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/admin/login");
  };

  const getStatusClasses = (status: Status) => {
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

  const formatDate = (date: string | null) => {
    if (!date) return "Not published";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-slate-100 md:flex">
      {/* Sidebar */}
      <aside className="w-full bg-slate-900 text-white md:min-h-screen md:w-64 md:shrink-0">
        <div className="border-b border-slate-700 px-6 py-5">
          <h1 className="text-xl font-bold">NextRojgar</h1>
          <p className="mt-1 text-xs text-slate-400">Admin Panel</p>
        </div>

        <nav className="flex gap-1 overflow-x-auto p-3 md:block md:space-y-1">
          {navigation.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className={`block shrink-0 rounded-lg px-4 py-3 text-sm transition ${
                item.name === "Admit Cards"
                  ? "bg-blue-600 font-semibold text-white"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              {item.name}
            </Link>
          ))}
        </nav>

        <div className="hidden border-t border-slate-700 p-4 md:block">
          <button
            onClick={handleLogout}
            className="w-full rounded-lg px-4 py-3 text-left text-sm text-red-300 hover:bg-slate-800"
          >
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1 p-4 md:p-8">
        <div className="mx-auto max-w-7xl">
          {/* Header */}
          <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">
                Admit Cards
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Manage admit card announcements and related recruitment updates.
              </p>
            </div>

            <button
              onClick={openCreateForm}
              disabled={recruitments.length === 0}
              className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              + Add Admit Card
            </button>
          </div>

          {/* Messages */}
          {error && (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-4 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
              {success}
            </div>
          )}

          {/* Summary */}
          <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Total Announcements</p>
              <p className="mt-2 text-3xl font-bold text-slate-900">
                {admitCards.length}
              </p>
            </div>

            <div className="rounded-xl bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Published</p>
              <p className="mt-2 text-3xl font-bold text-green-600">
                {admitCards.filter((item) => item.status === "published").length}
              </p>
            </div>

            <div className="rounded-xl bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Drafts</p>
              <p className="mt-2 text-3xl font-bold text-yellow-600">
                {admitCards.filter((item) => item.status === "draft").length}
              </p>
            </div>
          </div>

          {/* Create/Edit Form */}
          {showForm && (
            <section className="mb-6 rounded-xl bg-white p-5 shadow-sm md:p-6">
              <div className="mb-5 flex items-center justify-between">
                <h3 className="text-lg font-bold text-slate-900">
                  {editingId ? "Edit Admit Card" : "Create Admit Card"}
                </h3>

                <button
                  onClick={closeForm}
                  className="text-sm text-slate-500 hover:text-slate-900"
                >
                  Close ✕
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Announcement Title *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.title}
                      onChange={(e) =>
                        setForm({ ...form, title: e.target.value })
                      }
                      placeholder="e.g. Railway Group D Admit Card 2026"
                      className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Related Recruitment *
                    </label>
                    <select
                      required
                      value={form.recruitment_id}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          recruitment_id: e.target.value,
                        })
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    >
                      <option value="">Select a recruitment</option>
                      {recruitments.map((recruitment) => (
                        <option key={recruitment.id} value={recruitment.id}>
                          {recruitment.title}
                          {recruitment.organization
                            ? ` — ${recruitment.organization}`
                            : ""}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Description
                    </label>
                    <textarea
                      rows={4}
                      value={form.description}
                      onChange={(e) =>
                        setForm({ ...form, description: e.target.value })
                      }
                      placeholder="Enter announcement details..."
                      className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Official Admit Card URL
                    </label>
                    <input
                      type="url"
                      value={form.official_url}
                      onChange={(e) =>
                        setForm({ ...form, official_url: e.target.value })
                      }
                      placeholder="https://official-website.gov.in"
                      className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Status
                    </label>
                    <select
                      value={form.status}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          status: e.target.value as Status,
                        })
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                    >
                      <option value="draft">Draft</option>
                      <option value="published">Published</option>
                      <option value="archived">Archived</option>
                    </select>
                  </div>

                  <div className="flex items-center pt-7">
                    <label className="flex cursor-pointer items-center gap-3 text-sm text-slate-700">
                      <input
                        type="checkbox"
                        checked={form.is_trending}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            is_trending: e.target.checked,
                          })
                        }
                        className="h-4 w-4 rounded border-slate-300"
                      />
                      Mark as trending
                    </label>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-5">
                  <button
                    type="submit"
                    disabled={saving || !form.recruitment_id}
                    className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                  >
                    {saving
                      ? "Saving..."
                      : editingId
                        ? "Update Announcement"
                        : "Create Announcement"}
                  </button>

                  <button
                    type="button"
                    onClick={closeForm}
                    className="rounded-lg border border-slate-300 px-6 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </section>
          )}

          {/* Search and Filters */}
          <section className="mb-5 rounded-xl bg-white p-4 shadow-sm">
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search admit cards or recruitment..."
                className="min-w-0 flex-1 rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
              />

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
              >
                <option value="all">All Statuses</option>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>

              <button
                onClick={() => void loadPageData()}
                className="rounded-lg border border-slate-300 px-5 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Refresh
              </button>
            </div>
          </section>

          {/* Announcements List */}
          <section className="overflow-hidden rounded-xl bg-white shadow-sm">
            <div className="border-b border-slate-100 px-5 py-4">
              <h3 className="font-semibold text-slate-900">
                Admit Card Announcements
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                {filteredAdmitCards.length} announcement(s) found
              </p>
            </div>

            {loading ? (
              <div className="p-10 text-center text-sm text-slate-500">
                Loading admit cards...
              </div>
            ) : filteredAdmitCards.length === 0 ? (
              <div className="p-10 text-center">
                <p className="font-medium text-slate-700">
                  No admit card announcements found.
                </p>
                <p className="mt-2 text-sm text-slate-500">
                  Create an announcement to get started.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredAdmitCards.map((item) => {
                  const recruitment = recruitmentMap.get(
                    item.recruitment_id,
                  );

                  return (
                    <div
                      key={item.id}
                      className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="mb-2 flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusClasses(
                              item.status,
                            )}`}
                          >
                            {item.status}
                          </span>

                          {item.is_trending && (
                            <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold text-orange-700">
                              Trending
                            </span>
                          )}
                        </div>

                        <h4 className="font-semibold text-slate-900">
                          {item.title}
                        </h4>

                        <p className="mt-1 text-sm text-slate-500">
                          {recruitment?.title || "Recruitment not available"}
                          {recruitment?.organization
                            ? ` • ${recruitment.organization}`
                            : ""}
                        </p>

                        {item.description && (
                          <p className="mt-2 line-clamp-2 text-sm text-slate-600">
                            {item.description}
                          </p>
                        )}

                        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-400">
                          <span>
                            Created: {formatDate(item.created_at)}
                          </span>
                          <span>
                            Published: {formatDate(item.published_at)}
                          </span>
                        </div>

                        {item.official_url && (
                          <a
                            href={item.official_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-2 inline-block text-xs font-medium text-blue-600 hover:underline"
                          >
                            View official link ↗
                          </a>
                        )}
                      </div>

                      <div className="flex shrink-0 gap-2">
                        <button
                          onClick={() => void openEditForm(item.id)}
                          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                        >
                          Edit
                        </button>

                        {item.status !== "archived" && (
                          <button
                            onClick={() =>
                              void handleArchive(item.id, item.title)
                            }
                            className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                          >
                            Archive
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <div className="mt-6 text-center text-xs text-slate-400 md:hidden">
            <button onClick={handleLogout} className="text-red-500">
              Logout
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
