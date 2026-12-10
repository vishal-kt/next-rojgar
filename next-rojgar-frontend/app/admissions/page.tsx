"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { formatDate } from "@/lib/utils";
import { getApiBaseUrl } from "@/lib/api";

interface AdmissionItem {
  id: string;
  recruitment_id: string;
  title: string;
  description: string | null;
  official_url: string | null;
  is_trending: boolean;
  published_at: string | null;
  created_at: string;
  recruitment: {
    id: string;
    title: string;
    organization: string | null;
  } | null;
}

export default function AdmissionsPage() {
  const [admissions, setAdmissions] = useState<AdmissionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;

    async function fetchAdmissions() {
      try {
        setLoading(true);
        setError("");

        const baseUrl = getApiBaseUrl();
        const res = await fetch(`${baseUrl}/admissions`);
        if (!res.ok) {
          throw new Error(`Failed to load admissions (status ${res.status})`);
        }

        const json = await res.json();
        if (active) {
          setAdmissions(json.data ?? []);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Unable to load admissions."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchAdmissions();

    return () => {
      active = false;
    };
  }, [retryCount]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Admissions & Entrance Exams</h1>
        <p className="mt-2 text-gray-600">
          Find notifications, application guidelines, eligibility requirements, and deadlines for university, college, and national entrance examinations.
        </p>
      </div>

      {loading && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="animate-pulse rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
            >
              <div className="h-4 w-20 rounded bg-gray-200 mb-3" />
              <div className="h-6 w-3/4 rounded bg-gray-200 mb-3" />
              <div className="h-4 w-1/2 rounded bg-gray-100" />
            </div>
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
          <p className="text-base font-semibold text-red-900">Failed to load admissions</p>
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

      {!loading && !error && admissions.length === 0 && (
        <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center shadow-sm">
          <span className="text-4xl" role="img" aria-hidden="true">
            🎓
          </span>
          <h2 className="mt-3 text-xl font-semibold text-gray-900">
            No Active Admission Notices
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-gray-600">
            There are currently no active admission or entrance exam notices published. Please check back regularly for university admission drives and entrance test updates.
          </p>
          <div className="mt-6">
            <Link
              href="/"
              className="inline-flex items-center rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-700"
            >
              Back to Home
            </Link>
          </div>
        </div>
      )}

      {!loading && !error && admissions.length > 0 && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {admissions.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition hover:shadow-md"
            >
              <div>
                <div className="mb-3 flex items-center gap-2">
                  <Badge variant="outline">Admission</Badge>
                  {item.is_trending && (
                    <span className="rounded-md bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">
                      Trending
                    </span>
                  )}
                </div>

                <h2 className="text-lg font-bold text-gray-900">{item.title}</h2>

                {item.recruitment?.organization && (
                  <p className="mt-1 text-sm font-medium text-gray-600">
                    🏢 {item.recruitment.organization}
                  </p>
                )}

                {item.description && (
                  <p className="mt-3 text-sm text-gray-600">{item.description}</p>
                )}
              </div>

              <div className="mt-6 border-t border-gray-100 pt-4 flex items-center justify-between">
                <span className="text-xs text-gray-500">
                  {formatDate(item.published_at || item.created_at)}
                </span>
                {item.official_url && (
                  <a
                    href={item.official_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-700"
                  >
                    Official Portal ↗
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
