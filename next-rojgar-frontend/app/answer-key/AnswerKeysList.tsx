
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Badge,
} from "@/components/ui/Badge";
import {
  Card,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/Card";
import { formatDate } from "@/lib/utils";
import { getApiBaseUrl } from "@/lib/api";

type AnswerKey = {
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
};

type ApiResponse = {
  success: boolean;
  message?: string;
  data?: AnswerKey[];
};

export default function AnswerKeysList() {
  const [answerKeys, setAnswerKeys] = useState<AnswerKey[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;

    async function fetchAnswerKeys() {
      try {
        setLoading(true);
        setError("");

        const apiBase = getApiBaseUrl();

        const response = await fetch(
          `${apiBase}/answer-keys`,
          { cache: "no-store" },
        );

        const result: ApiResponse = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to load answer keys.",
          );
        }

        if (active) {
          setAnswerKeys(result.data ?? []);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong while loading answer keys.",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchAnswerKeys();

    return () => {
      active = false;
    };
  }, [retryCount]);

  const filteredAnswerKeys = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return answerKeys;

    return answerKeys.filter((item) => {
      const searchableText = [
        item.title,
        item.description ?? "",
        item.recruitment?.title ?? "",
        item.recruitment?.organization ?? "",
      ]
        .join(" ")
        .toLowerCase();

      return searchableText.includes(query);
    });
  }, [answerKeys, search]);

  function isSafeExternalUrl(value: string | null) {
    if (!value) return false;

    try {
      const url = new URL(value);
      return url.protocol === "https:" || url.protocol === "http:";
    } catch {
      return false;
    }
  }

  if (loading) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-8 text-center text-gray-600">
        Loading answer keys...
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-lg border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700"
      >
        <p className="font-medium">{error}</p>
        <button
          type="button"
          disabled={loading}
          onClick={() => setRetryCount((c) => c + 1)}
          className="mt-4 inline-flex items-center rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-red-700 disabled:opacity-50"
        >
          {loading ? "Retrying..." : "Retry"}
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <label
          htmlFor="answer-key-search"
          className="sr-only"
        >
          Search answer keys
        </label>

        <input
          id="answer-key-search"
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by exam name, organization or answer key..."
          className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />
      </div>

      {filteredAnswerKeys.length === 0 ? (
        <div className="rounded-lg border border-gray-200 bg-white px-6 py-12 text-center">
          <div className="mb-3 text-4xl">🔑</div>

          <h2 className="text-lg font-semibold text-gray-900">
            {answerKeys.length === 0
              ? "No Answer Keys Available"
              : "No Matching Answer Keys"}
          </h2>

          <p className="mt-2 text-sm text-gray-600">
            {answerKeys.length === 0
              ? "Published answer keys will appear here when available."
              : "Try searching with a different exam name or keyword."}
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredAnswerKeys.map((item) => (
            <Card key={item.id}>
              <CardHeader>
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <Badge variant="info">Answer Key</Badge>

                  {item.is_trending && (
                    <Badge variant="warning">Trending</Badge>
                  )}
                </div>

                <CardTitle>{item.title}</CardTitle>
              </CardHeader>

              <div className="mt-2 space-y-2 text-sm text-gray-600">
                {item.recruitment && (
                  <>
                    <p className="font-medium text-gray-800">
                      {item.recruitment.title}
                    </p>

                    {item.recruitment.organization && (
                      <p>{item.recruitment.organization}</p>
                    )}
                  </>
                )}

                {item.description && (
                  <p className="whitespace-pre-line">
                    {item.description}
                  </p>
                )}
              </div>

              <CardFooter className="flex flex-col items-start gap-3 text-xs text-gray-500">
                {item.published_at && (
                  <span>
                    Published: {formatDate(item.published_at)}
                  </span>
                )}

                {isSafeExternalUrl(item.official_url) ? (
                  <a
                    href={item.official_url!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
                  >
                    View Official Answer Key
                  </a>
                ) : (
                  <span className="text-gray-500">
                    Official link not available
                  </span>
                )}
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
