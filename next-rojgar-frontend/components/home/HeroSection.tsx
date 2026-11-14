"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";

export function HeroSection() {
  const [searchQuery, setSearchQuery] = useState("");
  const router = useRouter();

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = searchQuery.trim();
    if (query) {
      router.push(`/jobs?search=${encodeURIComponent(query)}`);
    } else {
      router.push("/jobs");
    }
  }

  return (
    <section className="relative isolate overflow-hidden bg-slate-950 text-white">
      <div
        className="absolute -right-24 -top-32 h-96 w-96 rounded-full bg-teal-400/15 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="absolute -bottom-48 left-1/4 h-96 w-96 rounded-full bg-orange-400/10 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-28">
        <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium tracking-wide text-teal-100 sm:text-sm">
          <span className="h-2 w-2 rounded-full bg-teal-300" aria-hidden="true" />
          Verified Central & State Government Recruitment Portal
        </p>
        <h1 className="mt-6 max-w-3xl text-4xl font-semibold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
          Your next opportunity starts with{" "}
          <span className="text-orange-300">clear information.</span>
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
          Explore latest government vacancies, admit card notifications, examination results, answer keys, and syllabus in one organized place.
        </p>

        <div className="relative mt-8 max-w-2xl">
          <form
            onSubmit={handleSearch}
            className="flex flex-col gap-2 rounded-2xl bg-white p-2 shadow-2xl shadow-black/20 sm:flex-row"
            role="search"
            aria-label="Search government jobs and exams"
          >
            <label htmlFor="hero-search" className="sr-only">
              Search jobs, exams, or organizations
            </label>
            <input
              id="hero-search"
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search jobs by role, department, or organization (e.g. UPSSSC, SSC, Railway)..."
              className="min-w-0 flex-1 rounded-xl border-0 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-700"
              autoComplete="off"
            />
            <Button
              type="submit"
              variant="primary"
              className="rounded-xl px-6 py-3 font-semibold sm:w-auto"
            >
              Search Jobs
            </Button>
          </form>

          {/* Quick tags */}
          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span>Popular:</span>
            <button
              type="button"
              onClick={() => router.push("/jobs?search=SSC")}
              className="rounded-md bg-white/10 px-2.5 py-1 text-slate-200 hover:bg-white/20 transition"
            >
              SSC
            </button>
            <button
              type="button"
              onClick={() => router.push("/jobs?search=Railway")}
              className="rounded-md bg-white/10 px-2.5 py-1 text-slate-200 hover:bg-white/20 transition"
            >
              Railway
            </button>
            <button
              type="button"
              onClick={() => router.push("/jobs?search=Banking")}
              className="rounded-md bg-white/10 px-2.5 py-1 text-slate-200 hover:bg-white/20 transition"
            >
              Banking
            </button>
            <button
              type="button"
              onClick={() => router.push("/jobs?search=UPSC")}
              className="rounded-md bg-white/10 px-2.5 py-1 text-slate-200 hover:bg-white/20 transition"
            >
              UPSC
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
