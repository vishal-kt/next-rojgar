"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Badge } from "@/components/ui/Badge";
import { formatDate } from "@/lib/utils";
import { getApiBaseUrl } from "@/lib/api";

interface UpdateFeedItem {
  id: string;
  type: string;
  title: string;
  summary: string;
  href: string;
  date: string;
}

const typeBadgeVariant: Record<string, "success" | "info" | "warning" | "default" | "outline"> = {
  job: "success",
  result: "info",
  admit_card: "warning",
  answer_key: "default",
  admission: "outline",
  syllabus: "outline",
};

const typeLabel: Record<string, string> = {
  job: "Job",
  result: "Result",
  admit_card: "Admit Card",
  answer_key: "Answer Key",
  admission: "Admission",
  syllabus: "Syllabus",
};

export function LatestUpdates() {
  const [updates, setUpdates] = useState<UpdateFeedItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const baseUrl = getApiBaseUrl();
        const res = await fetch(`${baseUrl}/updates?limit=8`);
        if (res.ok) {
          const json = await res.json();
          if (active && json.success && Array.isArray(json.data)) {
            setUpdates(json.data);
          }
        }
      } catch {
        // Silently handle offline/build-time fetch
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8" aria-labelledby="latest-updates-heading">
      <SectionHeading
        id="latest-updates-heading"
        title="Live Recruitment Updates"
        subtitle="Recent notices, admit cards, answer keys, and exam declarations"
      />

      {loading ? (
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white p-6 space-y-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="animate-pulse flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
              <div className="space-y-2 w-3/4">
                <div className="h-4 w-1/4 rounded bg-gray-200" />
                <div className="h-5 w-3/4 rounded bg-gray-200" />
              </div>
              <div className="h-4 w-16 rounded bg-gray-100" />
            </div>
          ))}
        </div>
      ) : updates.length === 0 ? (
        <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500 shadow-sm">
          No recent updates posted yet. Official announcements appear here as soon as published.
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          <ul className="divide-y divide-gray-100" role="list">
            {updates.map((update) => (
              <li key={update.id}>
                <Link
                  href={update.href}
                  className="flex items-start justify-between gap-4 px-6 py-4 transition-colors hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-600"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1.5">
                      <Badge variant={typeBadgeVariant[update.type] || "default"}>
                        {typeLabel[update.type] || update.type.toUpperCase()}
                      </Badge>
                      <span className="text-xs text-gray-400">
                        {formatDate(update.date)}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-gray-900 group-hover:text-teal-700">
                      {update.title}
                    </p>
                    <p className="mt-0.5 text-xs text-gray-500">
                      {update.summary}
                    </p>
                  </div>
                  <span className="shrink-0 text-gray-400 text-sm" aria-hidden="true">
                    &rarr;
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
