"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/Card";
import { formatDate } from "@/lib/utils";
import { getApiBaseUrl } from "@/lib/api";

interface Job {
  id: string;
  title: string;
  slug: string;
  department: string | null;
  organization: string | null;
  description: string | null;
  qualification: string | null;
  application_start: string | null;
  application_end: string | null;
  total_vacancies: number | null;
  official_notification_url: string | null;
  official_application_url: string | null;
  created_at: string;
}

interface JobsApiResponse {
  success: boolean;
  count: number;
  total?: number;
  page?: number;
  totalPages?: number;
  data: Job[];
  message?: string;
}

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadJobs() {
      try {
        setLoading(true);
        setError("");

        const baseUrl = getApiBaseUrl();
        const params = new URLSearchParams();
        if (search.trim()) params.set("search", search.trim());
        params.set("page", page.toString());
        params.set("limit", "9");

        const res = await fetch(`${baseUrl}/jobs?${params.toString()}`);
        if (!res.ok) {
          throw new Error(`Failed to load jobs (status ${res.status})`);
        }

        const json: JobsApiResponse = await res.json();
        if (!json.success || !Array.isArray(json.data)) {
          throw new Error(json.message || "Failed to load jobs");
        }

        if (active) {
          setJobs(json.data);
          setTotalCount(json.total ?? json.count);
          setTotalPages(json.totalPages ?? 1);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load jobs at this time. Please try again."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    const timer = setTimeout(loadJobs, 250);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, page, retryCount]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Government Jobs</h1>
        <p className="mt-2 text-gray-600">
          Browse the latest verified central and state government recruitment notifications,
          vacancies, and application deadlines.
        </p>
      </div>

      {/* Search and Filters Bar */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-md flex-1">
          <label htmlFor="job-search" className="sr-only">
            Search jobs
          </label>
          <input
            id="job-search"
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by title, organization or department..."
            className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 pl-10 text-sm text-gray-900 shadow-sm placeholder:text-gray-400 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
          />
          <span
            className="pointer-events-none absolute left-3 top-3 text-gray-400 text-sm"
            aria-hidden="true"
          >
            🔍
          </span>
        </div>

        {totalCount > 0 && (
          <div className="text-sm font-medium text-gray-600">
            Showing <span className="text-gray-900">{jobs.length}</span> of{" "}
            <span className="text-gray-900">{totalCount}</span> notices
          </div>
        )}
      </div>

      {/* Loading Skeletons */}
      {loading && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="animate-pulse rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
            >
              <div className="h-4 w-24 rounded bg-gray-200 mb-3" />
              <div className="h-6 w-3/4 rounded bg-gray-200 mb-3" />
              <div className="h-4 w-full rounded bg-gray-100 mb-2" />
              <div className="h-4 w-2/3 rounded bg-gray-100 mb-4" />
              <div className="h-10 w-full rounded bg-gray-200" />
            </div>
          ))}
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
          <p className="text-base font-semibold text-red-900">Failed to load recruitment notices</p>
          <p className="mt-1 text-sm text-red-700">{error}</p>
          <button
            type="button"
            disabled={loading}
            onClick={() => setRetryCount((c) => c + 1)}
            className="mt-4 inline-flex items-center rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-red-700 disabled:opacity-50"
          >
            {loading ? "Retrying..." : "Retry"}
          </button>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && jobs.length === 0 && (
        <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center shadow-sm">
          <span className="text-4xl" role="img" aria-hidden="true">
            📋
          </span>
          <h2 className="mt-3 text-xl font-semibold text-gray-900">
            {search ? "No matching recruitment notices found" : "No recruitment notices published yet"}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-gray-600">
            {search
              ? `We couldn't find any notices matching "${search}". Try searching with different keywords.`
              : "New government job notifications are regularly reviewed and published. Please check back soon."}
          </p>
          {search && (
            <button
              onClick={() => setSearch("")}
              className="mt-4 inline-flex items-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Clear search
            </button>
          )}
        </div>
      )}

      {/* Jobs Grid */}
      {!loading && !error && jobs.length > 0 && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {jobs.map((job) => (
            <div
              key={job.id}
              className="flex flex-col justify-between rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div>
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <Badge variant="success">Active</Badge>
                  {job.department && (
                    <Badge variant="outline">{job.department}</Badge>
                  )}
                  {job.total_vacancies !== null && job.total_vacancies > 0 && (
                    <span className="rounded-md bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700">
                      {job.total_vacancies.toLocaleString()} Posts
                    </span>
                  )}
                </div>

                <Link
                  href={`/jobs/${job.slug}`}
                  className="group block text-lg font-bold text-gray-900 hover:text-teal-700"
                >
                  {job.title}
                </Link>

                {job.organization && (
                  <p className="mt-1 text-sm font-medium text-gray-600">
                    🏢 {job.organization}
                  </p>
                )}

                {job.description && (
                  <p className="mt-2 text-sm text-gray-600 line-clamp-2">
                    {job.description}
                  </p>
                )}

                <div className="mt-4 space-y-1.5 border-t border-gray-100 pt-3 text-xs text-gray-600">
                  {job.qualification && (
                    <p>
                      <strong>Eligibility:</strong> {job.qualification}
                    </p>
                  )}
                  {job.application_end && (
                    <p>
                      <strong>Last Date:</strong>{" "}
                      <span className="font-semibold text-red-600">
                        {formatDate(job.application_end)}
                      </span>
                    </p>
                  )}
                  {job.application_start && (
                    <p>
                      <strong>Application Starts:</strong>{" "}
                      {formatDate(job.application_start)}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-6 border-t border-gray-100 pt-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Link
                    href={`/jobs/${job.slug}`}
                    className="inline-flex items-center text-sm font-semibold text-teal-700 hover:text-teal-800"
                  >
                    View Details &rarr;
                  </Link>

                  <div className="flex items-center gap-2">
                    {job.official_notification_url && (
                      <a
                        href={job.official_notification_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-200"
                      >
                        Notification
                      </a>
                    )}
                    {job.official_application_url && (
                      <a
                        href={job.official_application_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-medium text-white shadow-sm hover:bg-teal-700"
                      >
                        Apply Online
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {!loading && !error && totalPages > 1 && (
        <div className="mt-10 flex items-center justify-center gap-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            Previous
          </button>
          <span className="px-4 text-sm font-medium text-gray-700">
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
