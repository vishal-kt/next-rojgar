"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { formatDate } from "@/lib/utils";
import { getApiBaseUrl } from "@/lib/api";

interface AdmitCardItem {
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
    slug?: string;
    organization: string | null;
    department?: string | null;
  } | null;
}

interface ApiResponse {
  success: boolean;
  count: number;
  total?: number;
  page?: number;
  totalPages?: number;
  data: AdmitCardItem[];
  message?: string;
}

export default function AdmitCardPage() {
  const [admitCards, setAdmitCards] = useState<AdmitCardItem[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;

    async function fetchAdmitCards() {
      try {
        setLoading(true);
        setError("");

        const baseUrl = getApiBaseUrl();
        const params = new URLSearchParams();
        if (search.trim()) params.set("search", search.trim());
        params.set("page", page.toString());
        params.set("limit", "9");

        const res = await fetch(`${baseUrl}/admit-cards?${params.toString()}`);
        if (!res.ok) {
          throw new Error(`Failed to load admit cards (status ${res.status})`);
        }

        const json: ApiResponse = await res.json();
        if (!json.success || !Array.isArray(json.data)) {
          throw new Error(json.message || "Failed to load admit cards");
        }

        if (active) {
          setAdmitCards(json.data);
          setTotalCount(json.total ?? json.count);
          setTotalPages(json.totalPages ?? 1);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load admit cards. Please try again later."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    const timer = setTimeout(fetchAdmitCards, 250);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, page, retryCount]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Admit Cards</h1>
        <p className="mt-2 text-gray-600">
          Find and download official hall tickets, examination call letters, and test schedule notifications.
        </p>
      </div>

      {/* Search Bar */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-md flex-1">
          <label htmlFor="admit-search" className="sr-only">
            Search admit cards
          </label>
          <input
            id="admit-search"
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by exam name or organization..."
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
            Showing <span className="text-gray-900">{admitCards.length}</span> of{" "}
            <span className="text-gray-900">{totalCount}</span> admit cards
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
              <div className="h-4 w-20 rounded bg-gray-200 mb-3" />
              <div className="h-6 w-3/4 rounded bg-gray-200 mb-3" />
              <div className="h-4 w-1/2 rounded bg-gray-100 mb-4" />
              <div className="h-10 w-full rounded bg-gray-200" />
            </div>
          ))}
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
          <p className="text-base font-semibold text-red-900">Failed to load admit cards</p>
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
      {!loading && !error && admitCards.length === 0 && (
        <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center shadow-sm">
          <span className="text-4xl" role="img" aria-hidden="true">
            🎫
          </span>
          <h2 className="mt-3 text-xl font-semibold text-gray-900">
            {search ? "No matching admit cards found" : "No admit cards released yet"}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-gray-600">
            {search
              ? `No admit card notices found matching "${search}".`
              : "Admit cards and hall tickets will appear here as soon as recruiting authorities publish them."}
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

      {/* Admit Cards Grid */}
      {!loading && !error && admitCards.length > 0 && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {admitCards.map((card) => {
            const org = card.recruitment?.organization;
            const recTitle = card.recruitment?.title;
            const recSlug = card.recruitment?.slug;

            return (
              <div
                key={card.id}
                className="flex flex-col justify-between rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div>
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <Badge variant="warning">Admit Card</Badge>
                    {card.is_trending && (
                      <span className="rounded-md bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">
                        🔥 Trending
                      </span>
                    )}
                  </div>

                  <h2 className="text-lg font-bold text-gray-900">
                    {card.title}
                  </h2>

                  {org && (
                    <p className="mt-1 text-sm font-medium text-gray-600">
                      🏢 {org}
                    </p>
                  )}

                  {recTitle && (
                    <p className="mt-1 text-xs text-gray-500">
                      Recruitment:{" "}
                      {recSlug ? (
                        <Link
                          href={`/jobs/${recSlug}`}
                          className="font-medium text-teal-700 hover:underline"
                        >
                          {recTitle}
                        </Link>
                      ) : (
                        <span className="font-medium text-gray-700">{recTitle}</span>
                      )}
                    </p>
                  )}

                  {card.description && (
                    <p className="mt-3 text-sm text-gray-600">
                      {card.description}
                    </p>
                  )}
                </div>

                <div className="mt-6 border-t border-gray-100 pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs text-gray-500">
                      Released: {formatDate(card.published_at || card.created_at)}
                    </span>

                    {card.official_url ? (
                      <a
                        href={card.official_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-teal-700"
                      >
                        Download Admit Card ↗
                      </a>
                    ) : (
                      <span className="text-xs italic text-gray-400">
                        Official link pending
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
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
