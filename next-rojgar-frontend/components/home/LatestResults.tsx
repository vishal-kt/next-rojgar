"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardHeader, CardTitle, CardFooter } from "@/components/ui/Card";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Badge } from "@/components/ui/Badge";
import { formatDate } from "@/lib/utils";
import { getApiBaseUrl } from "@/lib/api";

interface UpdateItem {
  id: string;
  title: string;
  official_url: string | null;
  published_at: string | null;
  created_at: string;
  recruitment: {
    id: string;
    title: string;
    slug?: string;
    organization: string | null;
  } | null;
}

export function LatestResults() {
  const [results, setResults] = useState<UpdateItem[]>([]);
  const [admitCards, setAdmitCards] = useState<UpdateItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const baseUrl = getApiBaseUrl();
        const [resResults, resAdmit] = await Promise.all([
          fetch(`${baseUrl}/results?limit=5`),
          fetch(`${baseUrl}/admit-cards?limit=5`),
        ]);

        if (resResults.ok) {
          const jsonRes = await resResults.json();
          if (active && jsonRes.success && Array.isArray(jsonRes.data)) {
            setResults(jsonRes.data);
          }
        }

        if (resAdmit.ok) {
          const jsonAdmit = await resAdmit.json();
          if (active && jsonAdmit.success && Array.isArray(jsonAdmit.data)) {
            setAdmitCards(jsonAdmit.data);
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
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-2">
        {/* Latest Results Column */}
        <div>
          <SectionHeading
            id="latest-results-heading"
            title="Latest Exam Results"
            subtitle="Declared merit lists and scorecard links"
            viewAllHref="/results"
          />

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((n) => (
                <div key={n} className="animate-pulse rounded-xl border border-gray-200 bg-white p-4">
                  <div className="h-5 w-3/4 rounded bg-gray-200 mb-2" />
                  <div className="h-4 w-1/3 rounded bg-gray-100" />
                </div>
              ))}
            </div>
          ) : results.length === 0 ? (
            <div className="rounded-xl border border-gray-200 bg-white p-6 text-center text-xs text-gray-500">
              No results announced yet. Declared results will appear here in real time.
            </div>
          ) : (
            <div className="space-y-3">
              {results.map((res) => (
                <Card key={res.id} href="/results">
                  <CardHeader className="mb-0">
                    <div className="flex items-start justify-between gap-3">
                      <CardTitle className="text-base">{res.title}</CardTitle>
                      <Badge variant="info" className="shrink-0">Result</Badge>
                    </div>
                  </CardHeader>
                  <CardFooter className="flex-wrap items-center justify-between text-xs text-gray-500">
                    <span>🏢 {res.recruitment?.organization || "Official Release"}</span>
                    <span>{formatDate(res.published_at || res.created_at)}</span>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Latest Admit Cards Column */}
        <div>
          <SectionHeading
            id="latest-admit-cards-heading"
            title="Admit Cards & Hall Tickets"
            subtitle="Examination call letters and schedules"
            viewAllHref="/admit-card"
          />

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((n) => (
                <div key={n} className="animate-pulse rounded-xl border border-gray-200 bg-white p-4">
                  <div className="h-5 w-3/4 rounded bg-gray-200 mb-2" />
                  <div className="h-4 w-1/3 rounded bg-gray-100" />
                </div>
              ))}
            </div>
          ) : admitCards.length === 0 ? (
            <div className="rounded-xl border border-gray-200 bg-white p-6 text-center text-xs text-gray-500">
              No admit cards released yet. Exam hall tickets will appear here when issued.
            </div>
          ) : (
            <div className="space-y-3">
              {admitCards.map((card) => (
                <Card key={card.id} href="/admit-card">
                  <CardHeader className="mb-0">
                    <div className="flex items-start justify-between gap-3">
                      <CardTitle className="text-base">{card.title}</CardTitle>
                      <Badge variant="warning" className="shrink-0">Admit Card</Badge>
                    </div>
                  </CardHeader>
                  <CardFooter className="flex-wrap items-center justify-between text-xs text-gray-500">
                    <span>🏢 {card.recruitment?.organization || "Official Release"}</span>
                    <span>{formatDate(card.published_at || card.created_at)}</span>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
