"use client";

import { useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";

interface StudySection {
  id: string;
  subject: string;
  icon: string;
  topics: { name: string; keyPoints: string }[];
  recommendedFor: string[];
}

const studySections: StudySection[] = [
  {
    id: "quant",
    subject: "Quantitative Aptitude & Mathematics",
    icon: "📐",
    topics: [
      { name: "Percentage & Profit/Loss", keyPoints: "Fraction-to-percentage conversions, successive discounts, marked price relationships." },
      { name: "Time, Speed & Distance", keyPoints: "Relative speed, train crossings, boats and streams, average speed formulas." },
      { name: "Data Interpretation (DI)", keyPoints: "Pie charts, bar graphs, radar graphs, missing DI caselets for banking exams." },
      { name: "Algebra & Number System", keyPoints: "Divisibility rules, unit digits, remainders theorem, quadratic equations." },
    ],
    recommendedFor: ["SSC CGL", "IBPS PO", "RRB NTPC", "SBI Clerk"],
  },
  {
    id: "reasoning",
    subject: "General Intelligence & Reasoning",
    icon: "🧩",
    topics: [
      { name: "Seating Arrangement & Puzzles", keyPoints: "Circular, linear, square and multi-variable floor/box puzzles." },
      { name: "Syllogism & Logical Deduction", keyPoints: "'Only a few', 'Some not', Venn diagram representation and conditional deductions." },
      { name: "Blood Relations & Direction Sense", keyPoints: "Coded family trees, angle rotations, shortest distance calculations." },
      { name: "Coding-Decoding & Analogy", keyPoints: "Pattern shifts, matrix coding, letter-number substitutions." },
    ],
    recommendedFor: ["All SSC Exams", "Banking", "Railways", "Defence"],
  },
  {
    id: "gk-gs",
    subject: "General Knowledge & General Studies",
    icon: "🌍",
    topics: [
      { name: "Indian Polity & Constitution", keyPoints: "Fundamental Rights (Articles 12-35), DPSP, Parliament procedures, Constitutional Amendments." },
      { name: "Modern Indian History", keyPoints: "1857 Revolt, Indian National Congress sessions, Gandhian era, Governor Generals & Viceroys." },
      { name: "Geography & Mapping", keyPoints: "River systems of India, mountain passes, soil classification, national parks and biosphere reserves." },
      { name: "General Science (Physics, Chem, Bio)", keyPoints: "Human physiology, vitamins & diseases, everyday chemistry, fundamental physics laws." },
    ],
    recommendedFor: ["UPSC CSE", "State PSCs", "SSC CGL", "Railway Group D"],
  },
  {
    id: "english",
    subject: "English Language & Comprehension",
    icon: "📖",
    topics: [
      { name: "Reading Comprehension", keyPoints: "Tone analysis, inference-based questions, central idea identification." },
      { name: "Grammar & Error Spotting", keyPoints: "Subject-verb agreement, tenses, preposition rules, conditional sentences." },
      { name: "Vocabulary & Idioms", keyPoints: "High-frequency root words, phrasal verbs, antonyms & synonyms, one-word substitutions." },
      { name: "Sentence Rearrangement (Para Jumbles)", keyPoints: "Pronoun linking, mandatory pairs, opening sentence identification." },
    ],
    recommendedFor: ["Banking Exams", "SSC CGL/CHSL", "NDA/CDS", "State Exams"],
  },
];

export default function StudyMaterialPage() {
  const [selectedSubject, setSelectedSubject] = useState("all");

  const filtered = studySections.filter(
    (item) => selectedSubject === "all" || item.id === selectedSubject
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Study Materials & Preparation Guides</h1>
        <p className="mt-2 text-gray-600">
          Structured subject-wise revision notes, high-yield formula sheets, and key conceptual summaries for government job aspirants.
        </p>
      </div>

      {/* Subject Filter */}
      <div className="mb-8 flex flex-wrap gap-2">
        <button
          onClick={() => setSelectedSubject("all")}
          className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
            selectedSubject === "all"
              ? "bg-teal-700 text-white shadow-sm"
              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
          }`}
        >
          All Subjects
        </button>
        {studySections.map((sec) => (
          <button
            key={sec.id}
            onClick={() => setSelectedSubject(sec.id)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
              selectedSubject === sec.id
                ? "bg-teal-700 text-white shadow-sm"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            {sec.icon} {sec.subject.split("&")[0]}
          </button>
        ))}
      </div>

      {/* Subject Cards */}
      <div className="grid gap-8 lg:grid-cols-2">
        {filtered.map((section) => (
          <div
            key={section.id}
            className="flex flex-col justify-between rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8"
          >
            <div>
              <div className="flex items-center gap-3">
                <span className="text-3xl" role="img" aria-hidden="true">
                  {section.icon}
                </span>
                <h2 className="text-xl font-bold text-gray-900">{section.subject}</h2>
              </div>

              {/* Topics */}
              <div className="mt-6 space-y-4">
                {section.topics.map((t, idx) => (
                  <div key={idx} className="rounded-xl border border-gray-100 bg-gray-50/70 p-4">
                    <h3 className="text-sm font-bold text-gray-900">{t.name}</h3>
                    <p className="mt-1 text-xs text-gray-600 leading-relaxed">{t.keyPoints}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 border-t border-gray-100 pt-4">
              <span className="text-xs font-semibold text-gray-500">Recommended For:</span>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {section.recommendedFor.map((exam, i) => (
                  <Badge key={i} variant="outline">
                    {exam}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
