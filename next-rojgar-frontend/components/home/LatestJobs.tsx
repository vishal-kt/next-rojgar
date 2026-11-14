"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/Card";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Badge } from "@/components/ui/Badge";
import { formatDate } from "@/lib/utils";
import { getApiBaseUrl } from "@/lib/api";

interface Job {
  id: string;
  title: string;
  slug: string;
  department: string | null;
  organization: string | null;
  description: string | null;
  total_vacancies: number | null;
  application_end: string | null;
  created_at: string;
}

export function LatestJobs() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const baseUrl = getApiBaseUrl();
        const res = await fetch(`${baseUrl}/jobs?limit=6`);
        if (res.ok) {
          const json = await res.json();
          if (active && json.success && Array.isArray(json.data)) {
            setJobs(json.data);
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
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8" aria-labelledby="latest-jobs-heading">
      <SectionHeading
        id="latest-jobs-heading"
        title="Latest Government Jobs"
        subtitle="Newly published central and state recruitment notifications"
        viewAllHref="/jobs"
      />

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="animate-pulse rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <div className="h-4 w-20 rounded bg-gray-200 mb-3" />
              <div className="h-6 w-3/4 rounded bg-gray-200 mb-3" />
              <div className="h-4 w-1/2 rounded bg-gray-100" />
            </div>
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <p className="text-sm text-gray-500">
            No recruitment notices published yet. New notifications will appear here immediately once announced.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {jobs.map((job) => (
            <Card key={job.id} href={`/jobs/${job.slug}`}>
              <CardHeader>
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <Badge variant="success">Active</Badge>
                  {job.department && <Badge variant="outline">{job.department}</Badge>}
                  {job.total_vacancies !== null && job.total_vacancies > 0 && (
                    <span className="rounded-md bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700">
                      {job.total_vacancies.toLocaleString()} Posts
                    </span>
                  )}
                </div>
                <CardTitle>{job.title}</CardTitle>
              </CardHeader>

              <CardDescription>
                {job.description || "Official government recruitment notice with eligibility details."}
              </CardDescription>

              <CardFooter className="flex-wrap items-center justify-between text-xs text-gray-500">
                <span>🏢 {job.organization || "Govt Department"}</span>
                {job.application_end && (
                  <span className="font-semibold text-red-600">
                    Last Date: {formatDate(job.application_end)}
                  </span>
                )}
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
