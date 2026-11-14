"use client";

import { useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";

interface ExamSyllabus {
  id: string;
  category: string;
  name: string;
  organization: string;
  stages: string[];
  subjects: string[];
  patternSummary: string;
}

const syllabuses: ExamSyllabus[] = [
  {
    id: "ssc-cgl",
    category: "SSC",
    name: "SSC CGL (Combined Graduate Level)",
    organization: "Staff Selection Commission",
    stages: ["Tier-I (Computer Based Exam)", "Tier-II (Computer Based Exam)"],
    subjects: [
      "General Intelligence & Reasoning",
      "General Awareness",
      "Quantitative Aptitude",
      "English Comprehension",
      "Computer Knowledge Test",
    ],
    patternSummary:
      "Tier-I: 100 questions (200 marks) in 60 minutes. Tier-II: Mathematical Abilities, Reasoning, English, General Awareness & Computer Proficiency.",
  },
  {
    id: "upsc-cse",
    category: "UPSC",
    name: "UPSC Civil Services Examination (IAS/IPS)",
    organization: "Union Public Service Commission",
    stages: ["Preliminary Examination", "Mains Examination", "Personality Test (Interview)"],
    subjects: [
      "General Studies Paper-I (History, Polity, Geography, Economy)",
      "CSAT (General Studies Paper-II)",
      "Essay Paper",
      "Optional Subject (2 Papers)",
    ],
    patternSummary:
      "Prelims has 2 objective papers of 200 marks each (CSAT qualifying with 33%). Mains has 9 subjective written papers, followed by the Personality Test (275 marks).",
  },
  {
    id: "ibps-po",
    category: "Banking",
    name: "IBPS PO (Probationary Officer)",
    organization: "Institute of Banking Personnel Selection",
    stages: ["Preliminary Exam", "Main Exam", "Common Interview"],
    subjects: [
      "English Language",
      "Quantitative Aptitude / Data Analysis",
      "Reasoning Ability & Computer Aptitude",
      "General Economy & Banking Awareness",
    ],
    patternSummary:
      "Prelims: 100 questions (100 marks) in 60 minutes with sectional timing. Mains includes Objective and Descriptive English Writing sections.",
  },
  {
    id: "rrb-ntpc",
    category: "Railway",
    name: "RRB NTPC (Non-Technical Popular Categories)",
    organization: "Railway Recruitment Control Board",
    stages: ["1st Stage CBT", "2nd Stage CBT", "Typing Skill Test / CBAT", "Document Verification"],
    subjects: [
      "General Awareness (Current Events, Science, History)",
      "Mathematics",
      "General Intelligence and Reasoning",
    ],
    patternSummary:
      "Stage 1 CBT: 100 questions (40 GA, 30 Maths, 30 Reasoning) in 90 minutes. 1/3 negative marking.",
  },
  {
    id: "nda-cds",
    category: "Defence",
    name: "NDA & NA Examination",
    organization: "Union Public Service Commission",
    stages: ["Written Examination", "SSB Interview (5 Days)"],
    subjects: [
      "Mathematics (Algebra, Trigonometry, Calculus, Statistics)",
      "General Ability Test (English & General Knowledge)",
    ],
    patternSummary:
      "Mathematics: 300 marks (2.5 hours). GAT: 600 marks (2.5 hours). SSB Interview: 900 marks.",
  },
  {
    id: "state-psc",
    category: "State PSC",
    name: "State Public Service Commission Examinations (PCS)",
    organization: "State Public Service Commissions",
    stages: ["Preliminary Test", "Main Written Examination", "Interview"],
    subjects: [
      "General Studies & State Specific GK",
      "State History, Geography & Culture",
      "Administrative Ethics & Governance",
      "Language Papers",
    ],
    patternSummary:
      "State-specific preliminary screening exam followed by written descriptive papers and personal interview.",
  },
];

export default function SyllabusPage() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [search, setSearch] = useState("");

  const categories = ["all", "SSC", "UPSC", "Banking", "Railway", "Defence", "State PSC"];

  const filtered = syllabuses.filter((item) => {
    const matchesCat = selectedCategory === "all" || item.category === selectedCategory;
    const query = search.trim().toLowerCase();
    const matchesSearch =
      !query ||
      item.name.toLowerCase().includes(query) ||
      item.organization.toLowerCase().includes(query) ||
      item.subjects.some((s) => s.toLowerCase().includes(query));
    return matchesCat && matchesSearch;
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Examination Syllabus & Pattern</h1>
        <p className="mt-2 text-gray-600">
          Comprehensive curriculum outlines, exam patterns, marks distribution, and subject breakdowns for major competitive examinations.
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
              {cat === "all" ? "All Exams" : cat}
            </button>
          ))}
        </div>

        <div className="relative max-w-xs flex-1">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search syllabus or subject..."
            className="w-full rounded-xl border border-gray-300 px-3.5 py-2 text-xs text-gray-900 focus:border-teal-600 focus:outline-none"
          />
        </div>
      </div>

      {/* Cards Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="flex flex-col justify-between rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition hover:shadow-md"
          >
            <div>
              <div className="mb-3 flex items-center justify-between">
                <Badge variant="outline">{item.category}</Badge>
                <span className="text-xs text-gray-400">🏢 {item.organization}</span>
              </div>

              <h2 className="text-lg font-bold text-gray-900">{item.name}</h2>

              {/* Stages */}
              <div className="mt-4">
                <span className="text-xs font-bold uppercase tracking-wider text-teal-800">
                  Selection Stages:
                </span>
                <ul className="mt-1 space-y-1 text-xs text-gray-700">
                  {item.stages.map((stage, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <span className="text-teal-600 font-bold">•</span>
                      <span>{stage}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Key Subjects */}
              <div className="mt-4">
                <span className="text-xs font-bold uppercase tracking-wider text-teal-800">
                  Curriculum Subjects:
                </span>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {item.subjects.map((sub, idx) => (
                    <span
                      key={idx}
                      className="rounded-md bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-700"
                    >
                      {sub}
                    </span>
                  ))}
                </div>
              </div>

              {/* Pattern */}
              <div className="mt-4 rounded-xl bg-gray-50 p-3 text-xs text-gray-600 leading-relaxed border border-gray-100">
                <strong>Pattern:</strong> {item.patternSummary}
              </div>
            </div>

            <div className="mt-6 border-t border-gray-100 pt-4">
              <Link
                href="/jobs"
                className="text-xs font-semibold text-teal-700 hover:text-teal-900"
              >
                Find related job openings &rarr;
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
