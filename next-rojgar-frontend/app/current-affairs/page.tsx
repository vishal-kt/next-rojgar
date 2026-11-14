"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/Badge";

interface Article {
  id: string;
  category: string;
  title: string;
  date: string;
  summary: string;
  examSignificance: string;
}

const articles: Article[] = [
  {
    id: "ca-1",
    category: "National",
    title: "National Digital Public Infrastructure Expansion & e-Governance Initiatives",
    date: "November 2026",
    summary:
      "Government announces expanded interoperability frameworks for unified public registries, direct benefit transfers, and secure citizen document verification.",
    examSignificance: "UPSC GS Paper-II (Governance), SSC General Awareness, Banking Economy.",
  },
  {
    id: "ca-2",
    category: "Economy",
    title: "RBI Monetary Policy Committee Review & Macroeconomic Inflation Projections",
    date: "November 2026",
    summary:
      "The MPC assesses headline retail inflation, domestic GDP growth estimates, policy repo rates, and banking liquidity buffers for sustainable economic expansion.",
    examSignificance: "Banking Awareness (IBPS/SBI), RBI Grade B, Economics optional.",
  },
  {
    id: "ca-3",
    category: "Science & Tech",
    title: "ISRO Space Exploration Missions: Next-Generation Launch Vehicle & Lunar Programs",
    date: "October 2026",
    summary:
      "ISRO achieves critical milestones in indigenous cryogenic stage testing and autonomous docking procedures for future crewed spaceflight and space station modules.",
    examSignificance: "UPSC GS Paper-III (Science & Technology), State PSC GK, Defence exams.",
  },
  {
    id: "ca-4",
    category: "Environment",
    title: "India's Renewable Energy Installed Capacity Crosses Critical Benchmarks",
    date: "October 2026",
    summary:
      "Rapid expansion in solar parks, green hydrogen tenders, and offshore wind transmission infrastructure pushes non-fossil power capacity past national emission reduction targets.",
    examSignificance: "UPSC GS Paper-III (Environment & Ecology), Geography, Forestry.",
  },
  {
    id: "ca-5",
    category: "International",
    title: "Multilateral Trade Agreements, Global Supply Chains & Regional Summits",
    date: "October 2026",
    summary:
      "Key bilateral economic partnerships signed to diversify critical mineral access, semiconductors, and cross-border instant payment connectivity across Eurasia.",
    examSignificance: "UPSC International Relations (GS-II), Defence CDS/NDA general studies.",
  },
  {
    id: "ca-6",
    category: "Sports & Awards",
    title: "National Sports Governance Guidelines & Major Tournament Highlights",
    date: "September 2026",
    summary:
      "Implementation of standard athlete development schemes, grassroots federation elections, and achievements in international athletic championships.",
    examSignificance: "SSC CGL / CHSL General Awareness, Railway RRB NTPC, State Police SI.",
  },
];

export default function CurrentAffairsPage() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [search, setSearch] = useState("");

  const categories = ["all", "National", "Economy", "Science & Tech", "Environment", "International", "Sports & Awards"];

  const filtered = articles.filter((item) => {
    const matchesCat = selectedCategory === "all" || item.category === selectedCategory;
    const query = search.trim().toLowerCase();
    const matchesSearch =
      !query ||
      item.title.toLowerCase().includes(query) ||
      item.summary.toLowerCase().includes(query) ||
      item.examSignificance.toLowerCase().includes(query);
    return matchesCat && matchesSearch;
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Current Affairs & General Awareness</h1>
        <p className="mt-2 text-gray-600">
          Curated, exam-oriented news analysis, monthly compilations, and static GK connections for government competitive examinations.
        </p>
      </div>

      {/* Filter and Search */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                selectedCategory === cat
                  ? "bg-teal-700 text-white shadow-sm"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {cat === "all" ? "All Topics" : cat}
            </button>
          ))}
        </div>

        <div className="relative max-w-xs flex-1">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search current affairs topics..."
            className="w-full rounded-xl border border-gray-300 px-3.5 py-2 text-xs text-gray-900 focus:border-teal-600 focus:outline-none"
          />
        </div>
      </div>

      {/* Articles Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="flex flex-col justify-between rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition hover:shadow-md"
          >
            <div>
              <div className="mb-3 flex items-center justify-between">
                <Badge variant="outline">{item.category}</Badge>
                <span className="text-xs text-gray-400">{item.date}</span>
              </div>

              <h2 className="text-base font-bold text-gray-900 leading-snug">
                {item.title}
              </h2>

              <p className="mt-3 text-sm text-gray-600 leading-relaxed">
                {item.summary}
              </p>
            </div>

            <div className="mt-6 border-t border-gray-100 pt-3">
              <div className="rounded-xl bg-teal-50/70 p-3 text-xs text-teal-900 border border-teal-100">
                <strong>Exam Relevance:</strong> {item.examSignificance}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
