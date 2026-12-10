
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { getApiBaseUrl } from "@/lib/api";

type JobStatus = "draft" | "published" | "archived";

interface Job {
  id: string;
  title: string;
  slug: string;
  organization: string | null;
  department: string | null;
  description?: string | null;
  qualification?: string | null;
  total_vacancies: number | null;
  status: JobStatus;
  application_start: string | null;
  application_end: string | null;
  official_notification_url?: string | null;
  official_application_url?: string | null;
  created_at: string;
}

interface JobsResponse {
  success: boolean;
  count?: number;
  data?: Job[];
  message?: string;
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

const statusStyles: Record<JobStatus, string> = {
  draft: "bg-yellow-100 text-yellow-700",
  published: "bg-green-100 text-green-700",
  archived: "bg-gray-200 text-gray-600",
};

export default function AdminJobsPage() {
  const router = useRouter();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingJob, setEditingJob] = useState<Job | null>(null);

  const [form, setForm] = useState({
    title: "",
    slug: "",
    organization: "",
    department: "",
    description: "",
    qualification: "",
    total_vacancies: "",
    application_start: "",
    application_end: "",
    official_notification_url: "",
    official_application_url: "",
    status: "draft" as JobStatus,
  });

  const apiBaseUrl = getApiBaseUrl();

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

  const fetchJobs = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const token = await getToken();

      const response = await fetch(`${apiBaseUrl}/admin/jobs`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      const result: JobsResponse = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load jobs");
      }

      setJobs(result.data || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load jobs",
      );
    } finally {
      setLoading(false);
    }
  }, [apiBaseUrl, getToken]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/admin/login");
  }

  function resetForm() {
    setForm({
      title: "",
      slug: "",
      organization: "",
      department: "",
      description: "",
      qualification: "",
      total_vacancies: "",
      application_start: "",
      application_end: "",
      official_notification_url: "",
      official_application_url: "",
      status: "draft",
    });

    setEditingJob(null);
    setShowForm(false);
  }

  function handleTitleChange(value: string) {
    setForm((previous) => ({
      ...previous,
      title: value,
      slug: editingJob
        ? previous.slug
        : value
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, ""),
    }));
  }

  function openEditForm(job: Job) {
    setEditingJob(job);

    setForm({
      title: job.title,
      slug: job.slug,
      organization: job.organization || "",
      department: job.department || "",
      description: job.description || "",
      qualification: job.qualification || "",
      total_vacancies:
        job.total_vacancies === null
          ? ""
          : String(job.total_vacancies),
      application_start: job.application_start || "",
      application_end: job.application_end || "",
      official_notification_url: job.official_notification_url || "",
      official_application_url: job.official_application_url || "",
      status: job.status,
    });

    setShowForm(true);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");

      const token = await getToken();

      const payload = {
        ...form,
        total_vacancies:
          form.total_vacancies === ""
            ? null
            : Number(form.total_vacancies),
        application_start: form.application_start || null,
        application_end: form.application_end || null,
      };

      const url = editingJob
        ? `${apiBaseUrl}/admin/jobs/${editingJob.id}`
        : `${apiBaseUrl}/admin/jobs`;

      const response = await fetch(url, {
        method: editingJob ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to save job");
      }

      resetForm();
      await fetchJobs();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save job");
    } finally {
      setSaving(false);
    }
  }

  async function handleArchive(job: Job) {
    const confirmed = window.confirm(
      `Are you sure you want to archive "${job.title}"?`,
    );

    if (!confirmed) return;

    try {
      const token = await getToken();

      const response = await fetch(
        `${apiBaseUrl}/admin/jobs/${job.id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to archive job");
      }

      await fetchJobs();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to archive job");
    }
  }

  const filteredJobs = jobs.filter((job) => {
    const matchesSearch =
      job.title.toLowerCase().includes(search.toLowerCase()) ||
      (job.organization || "").toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "all" || job.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Mobile Header */}
      <header className="flex items-center justify-between bg-white px-5 py-4 shadow-sm lg:hidden">
        <h1 className="text-lg font-bold text-gray-900">NextRojgar</h1>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="rounded-lg border px-3 py-2 text-gray-700"
          aria-label="Toggle sidebar"
        >
          ☰
        </button>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-40 w-64 transform bg-slate-950 text-white transition-transform duration-200 lg:static lg:translate-x-0 ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex h-20 items-center border-b border-slate-800 px-6">
            <div>
              <h1 className="text-xl font-bold tracking-wide">
                Next<span className="text-blue-400">Rojgar</span>
              </h1>
              <p className="mt-1 text-xs text-slate-400">
                Administration Panel
              </p>
            </div>
          </div>

          <nav className="space-y-2 px-4 py-6">
            <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Main Menu
            </p>

            {navigation.map((item) => {
              const active = item.name === "Jobs";

              return (
                <button
                  key={item.name}
                  onClick={() => {
                    router.push(item.href);
                    setSidebarOpen(false);
                  }}
                  className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-sm font-medium transition ${
                    active
                      ? "bg-blue-600 text-white"
                      : "text-slate-300 hover:bg-slate-800 hover:text-white"
                  }`}
                >
                  <span className="text-lg">{item.icon}</span>
                  {item.name}
                </button>
              );
            })}
          </nav>

          <div className="absolute bottom-0 w-full border-t border-slate-800 p-4">
            <button
              onClick={handleLogout}
              className="w-full rounded-lg px-4 py-3 text-left text-sm text-red-400 hover:bg-slate-800"
            >
              ↪ Logout
            </button>
          </div>
        </aside>

        {sidebarOpen && (
          <div
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          />
        )}

        {/* Main Content */}
        <main className="min-h-screen w-full min-w-0">
          <header className="hidden h-20 items-center justify-between bg-white px-8 shadow-sm lg:flex">
            <div>
              <h2 className="font-semibold text-gray-800">Jobs Management</h2>
              <p className="text-xs text-gray-500">
                Create and manage recruitment notifications
              </p>
            </div>

            <span className="text-sm text-gray-600">Administrator</span>
          </header>

          <section className="p-5 md:p-8">
            <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  Recruitment Jobs
                </h2>
                <p className="mt-2 text-sm text-gray-500">
                  Manage all job notifications from one place.
                </p>
              </div>

              <button
                onClick={() => {
                  setEditingJob(null);
                  setForm({
                    title: "",
                    slug: "",
                    organization: "",
                    department: "",
                    description: "",
                    qualification: "",
                    total_vacancies: "",
                    application_start: "",
                    application_end: "",
                    official_notification_url: "",
                    official_application_url: "",
                    status: "draft",
                  });
                  setShowForm(true);
                }}
                className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
              >
                + Add New Job
              </button>
            </div>

            {error && (
              <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {error}
                <button
                  onClick={fetchJobs}
                  className="ml-3 underline"
                >
                  Retry
                </button>
              </div>
            )}

            {/* Job Form */}
            {showForm && (
              <div className="mb-8 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                <div className="mb-6 flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {editingJob ? "Edit Job" : "Create New Job"}
                  </h3>

                  <button
                    onClick={resetForm}
                    className="text-sm text-gray-500 hover:text-gray-900"
                  >
                    Close ✕
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid gap-5 md:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-sm font-medium text-gray-700">
                        Job Title *
                      </label>
                      <input
                        required
                        value={form.title}
                        onChange={(event) => handleTitleChange(event.target.value)}
                        className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
                        placeholder="e.g. RRB Technician Recruitment 2026"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-medium text-gray-700">
                        URL Slug *
                      </label>
                      <input
                        required
                        value={form.slug}
                        onChange={(event) =>
                          setForm({ ...form, slug: event.target.value })
                        }
                        className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
                        placeholder="rrb-technician-recruitment-2026"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-medium text-gray-700">
                        Organization
                      </label>
                      <input
                        value={form.organization}
                        onChange={(event) =>
                          setForm({ ...form, organization: event.target.value })
                        }
                        className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
                        placeholder="Railway Recruitment Board"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-medium text-gray-700">
                        Department
                      </label>
                      <input
                        value={form.department}
                        onChange={(event) =>
                          setForm({ ...form, department: event.target.value })
                        }
                        className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
                        placeholder="Indian Railways"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-medium text-gray-700">
                        Total Vacancies
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={form.total_vacancies}
                        onChange={(event) =>
                          setForm({ ...form, total_vacancies: event.target.value })
                        }
                        className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
                        placeholder="e.g. 2500"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-medium text-gray-700">
                        Status
                      </label>
                      <select
                        value={form.status}
                        onChange={(event) =>
                          setForm({
                            ...form,
                            status: event.target.value as JobStatus,
                          })
                        }
                        className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
                      >
                        <option value="draft">Draft</option>
                        <option value="published">Published</option>
                        <option value="archived">Archived</option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-medium text-gray-700">
                        Application Start
                      </label>
                      <input
                        type="date"
                        value={form.application_start}
                        onChange={(event) =>
                          setForm({ ...form, application_start: event.target.value })
                        }
                        className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-medium text-gray-700">
                        Application End
                      </label>
                      <input
                        type="date"
                        value={form.application_end}
                        onChange={(event) =>
                          setForm({ ...form, application_end: event.target.value })
                        }
                        className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="mb-2 block text-sm font-medium text-gray-700">
                        Qualification
                      </label>
                      <textarea
                        rows={2}
                        value={form.qualification}
                        onChange={(event) =>
                          setForm({ ...form, qualification: event.target.value })
                        }
                        className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
                        placeholder="Required educational qualification"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="mb-2 block text-sm font-medium text-gray-700">
                        Description
                      </label>
                      <textarea
                        rows={4}
                        value={form.description}
                        onChange={(event) =>
                          setForm({ ...form, description: event.target.value })
                        }
                        className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
                        placeholder="Enter recruitment details"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-medium text-gray-700">
                        Official Notification URL
                      </label>
                      <input
                        type="url"
                        value={form.official_notification_url}
                        onChange={(event) =>
                          setForm({
                            ...form,
                            official_notification_url: event.target.value,
                          })
                        }
                        className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
                        placeholder="https://..."
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-medium text-gray-700">
                        Official Application URL
                      </label>
                      <input
                        type="url"
                        value={form.official_application_url}
                        onChange={(event) =>
                          setForm({
                            ...form,
                            official_application_url: event.target.value,
                          })
                        }
                        className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
                        placeholder="https://..."
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3 border-t pt-5">
                    <button
                      type="submit"
                      disabled={saving}
                      className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                      {saving
                        ? "Saving..."
                        : editingJob
                          ? "Update Job"
                          : "Create Job"}
                    </button>

                    <button
                      type="button"
                      onClick={resetForm}
                      className="rounded-lg border border-gray-300 px-6 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Filters */}
            <div className="mb-6 flex flex-col gap-3 rounded-xl border border-gray-100 bg-white p-4 shadow-sm sm:flex-row">
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by job title or organization..."
                className="min-w-0 flex-1 rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
              />

              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
              >
                <option value="all">All Statuses</option>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>

              <button
                onClick={fetchJobs}
                className="rounded-lg border border-gray-300 px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                ↻ Refresh
              </button>
            </div>

            {/* Jobs Table */}
            <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
              <div className="flex items-center justify-between border-b px-6 py-4">
                <h3 className="font-semibold text-gray-900">
                  All Recruitment Records
                </h3>
                <span className="text-sm text-gray-500">
                  {filteredJobs.length} records
                </span>
              </div>

              {loading ? (
                <div className="p-12 text-center text-sm text-gray-500">
                  Loading jobs...
                </div>
              ) : filteredJobs.length === 0 ? (
                <div className="p-12 text-center">
                  <p className="text-lg font-semibold text-gray-800">
                    No jobs found
                  </p>
                  <p className="mt-2 text-sm text-gray-500">
                    Add your first recruitment notification to get started.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[800px] text-left text-sm">
                    <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                      <tr>
                        <th className="px-6 py-4">Job Details</th>
                        <th className="px-6 py-4">Vacancies</th>
                        <th className="px-6 py-4">Application End</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4 text-right">Actions</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-100">
                      {filteredJobs.map((job) => (
                        <tr key={job.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4">
                            <p className="font-semibold text-gray-900">
                              {job.title}
                            </p>
                            <p className="mt-1 text-xs text-gray-500">
                              {job.organization || job.department || "—"}
                            </p>
                          </td>

                          <td className="px-6 py-4 text-gray-700">
                            {job.total_vacancies ?? "—"}
                          </td>

                          <td className="px-6 py-4 text-gray-700">
                            {job.application_end
                              ? new Date(job.application_end).toLocaleDateString()
                              : "—"}
                          </td>

                          <td className="px-6 py-4">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyles[job.status]}`}
                            >
                              {job.status}
                            </span>
                          </td>

                          <td className="px-6 py-4 text-right">
                            <div className="flex justify-end gap-3">
                              <button
                                onClick={() => openEditForm(job)}
                                className="font-medium text-blue-600 hover:text-blue-800"
                              >
                                Edit
                              </button>

                              {job.status !== "archived" && (
                                <button
                                  onClick={() => handleArchive(job)}
                                  className="font-medium text-red-600 hover:text-red-800"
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
          </section>
        </main>
      </div>
    </div>
  );
}
