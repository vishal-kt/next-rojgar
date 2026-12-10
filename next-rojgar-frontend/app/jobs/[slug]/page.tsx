"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { formatDate } from "@/lib/utils";
import { getApiBaseUrl } from "@/lib/api";

interface UpdateItem {
  id: string;
  update_type: string;
  title: string;
  description: string | null;
  official_url: string | null;
  is_trending: boolean;
  published_at: string | null;
  created_at: string;
}

interface JobDetail {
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
  status: string;
  created_at: string;
  updated_at: string;
  updates: UpdateItem[];
}

export default function JobDetailPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params?.slug as string;

  const [job, setJob] = useState<JobDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (!slug) return;

    let active = true;

    async function loadJob() {
      try {
        setLoading(true);
        setError("");
        setNotFound(false);

        const baseUrl = getApiBaseUrl();
        const res = await fetch(`${baseUrl}/jobs/${encodeURIComponent(slug)}`);

        if (res.status === 404) {
          if (active) setNotFound(true);
          throw new Error("Job notification not found or has been archived.");
        }

        if (!res.ok) {
          throw new Error(`Failed to load job details (status ${res.status})`);
        }

        const json = await res.json();
        if (!json.success || !json.data) {
          throw new Error(json.message || "Failed to load job details");
        }

        if (active) {
          setJob(json.data);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load job notification."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadJob();

    return () => {
      active = false;
    };
  }, [slug, retryCount]);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="animate-pulse space-y-6">
          <div className="h-4 w-40 rounded bg-gray-200" />
          <div className="h-10 w-3/4 rounded bg-gray-200" />
          <div className="h-6 w-1/2 rounded bg-gray-200" />
          <div className="h-48 rounded-2xl bg-gray-100" />
        </div>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <span className="text-5xl" role="img" aria-hidden="true">
          ⚠️
        </span>
        <h1 className="mt-4 text-2xl font-bold text-gray-900">
          {error || "Recruitment Notice Not Found"}
        </h1>
        <p className="mt-2 text-gray-600">
          The requested recruitment listing might have been archived or moved.
        </p>
        <div className="mt-6 flex justify-center gap-4">
          {!notFound && (
            <button
              type="button"
              disabled={loading}
              onClick={() => setRetryCount((c) => c + 1)}
              className="inline-flex items-center rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-700 disabled:opacity-50"
            >
              {loading ? "Retrying..." : "Retry"}
            </button>
          )}
          <Link
            href="/jobs"
            className="rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-700"
          >
            Browse All Jobs
          </Link>
          <Link
            href="/"
            className="rounded-xl border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumbs */}
      <nav className="mb-6 flex items-center gap-2 text-xs text-gray-500" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-gray-900">
          Home
        </Link>
        <span>/</span>
        <Link href="/jobs" className="hover:text-gray-900">
          Government Jobs
        </Link>
        <span>/</span>
        <span className="text-gray-800 font-medium truncate max-w-xs sm:max-w-md">
          {job.title}
        </span>
      </nav>

      {/* Main Header Card */}
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="success">Active Recruitment</Badge>
          {job.department && <Badge variant="outline">{job.department}</Badge>}
          {job.total_vacancies !== null && job.total_vacancies > 0 && (
            <span className="rounded-md bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
              {job.total_vacancies.toLocaleString()} Total Vacancies
            </span>
          )}
        </div>

        <h1 className="mt-4 text-2xl font-bold text-gray-900 sm:text-3xl lg:text-4xl">
          {job.title}
        </h1>

        {job.organization && (
          <p className="mt-2 text-base font-medium text-gray-600">
            🏢 {job.organization}
          </p>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-gray-500">
          <span>Posted: {formatDate(job.created_at)}</span>
          {job.updated_at && job.updated_at !== job.created_at && (
            <span>• Updated: {formatDate(job.updated_at)}</span>
          )}
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex flex-wrap gap-3 border-t border-gray-100 pt-6">
          {job.official_application_url && (
            <a
              href={job.official_application_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center rounded-xl bg-teal-600 px-6 py-3 text-sm font-semibold text-white shadow hover:bg-teal-700"
            >
              Apply Online Now ↗
            </a>
          )}
          {job.official_notification_url && (
            <a
              href={job.official_notification_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center rounded-xl border border-gray-300 bg-white px-6 py-3 text-sm font-semibold text-gray-800 shadow-sm hover:bg-gray-50"
            >
              Download Official Notification (PDF) ↗
            </a>
          )}
        </div>
      </div>

      {/* Grid: Details and Important Dates */}
      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        {/* Left Column: Description and Eligibility */}
        <div className="space-y-6 lg:col-span-2">
          {/* Eligibility Card */}
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900">
              Educational Qualification & Eligibility
            </h2>
            <div className="mt-3 text-sm leading-relaxed text-gray-700">
              {job.qualification ? (
                <p>{job.qualification}</p>
              ) : (
                <p className="italic text-gray-500">
                  Please refer to the official notification PDF for complete post-wise eligibility and educational criteria.
                </p>
              )}
            </div>
          </div>

          {/* Description Card */}
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900">
              Recruitment Description & Details
            </h2>
            <div className="mt-3 space-y-4 text-sm leading-relaxed text-gray-700">
              {job.description ? (
                <p className="whitespace-pre-line">{job.description}</p>
              ) : (
                <p>
                  Official recruitment notification released by {job.organization || "the department"}.
                  Interested and eligible candidates can review the notification guidelines and submit their application through the official website before the deadline.
                </p>
              )}
            </div>
          </div>

          {/* Connected Updates Card (Admit Cards, Results, Answer Keys) */}
          {job.updates && job.updates.length > 0 && (
            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-gray-900">
                Related Updates & Announcements
              </h2>
              <ul className="mt-4 divide-y divide-gray-100" role="list">
                {job.updates.map((item) => (
                  <li key={item.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={
                            item.update_type === "admit_card"
                              ? "warning"
                              : item.update_type === "result"
                              ? "info"
                              : "default"
                          }
                        >
                          {item.update_type.replace("_", " ").toUpperCase()}
                        </Badge>
                        <span className="font-semibold text-gray-900 text-sm">{item.title}</span>
                      </div>
                      {item.description && (
                        <p className="mt-1 text-xs text-gray-600">{item.description}</p>
                      )}
                    </div>
                    {item.official_url && (
                      <a
                        href={item.official_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-semibold text-teal-800 hover:bg-gray-200"
                      >
                        Open Link ↗
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Right Column: Important Dates Card */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900">Important Dates</h2>
            <div className="mt-4 space-y-4">
              <div>
                <span className="block text-xs font-medium text-gray-500">
                  Notification Date
                </span>
                <span className="text-sm font-semibold text-gray-900">
                  {formatDate(job.created_at)}
                </span>
              </div>

              <div>
                <span className="block text-xs font-medium text-gray-500">
                  Application Start Date
                </span>
                <span className="text-sm font-semibold text-gray-900">
                  {job.application_start ? formatDate(job.application_start) : "Check Notification"}
                </span>
              </div>

              <div>
                <span className="block text-xs font-medium text-gray-500">
                  Last Date to Apply
                </span>
                <span className="text-sm font-semibold text-red-600">
                  {job.application_end ? formatDate(job.application_end) : "Check Notification"}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Notice Card */}
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6">
            <h3 className="text-sm font-bold text-amber-900">Notice for Applicants</h3>
            <p className="mt-2 text-xs leading-relaxed text-amber-800">
              Always verify eligibility criteria, exam fees, syllabus, and official instructions from the official recruitment brochure before applying or making any payment.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
