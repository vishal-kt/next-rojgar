import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "About NextRojgar",
  description:
    "Learn about NextRojgar, an independent government recruitment information portal for India.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-gray-200 pb-6">
        <h1 className="text-3xl font-bold text-gray-900">About NextRojgar</h1>
        <p className="mt-2 text-base text-gray-600">
          Empowering millions of competitive exam aspirants across India with accurate, timely, and organized employment updates.
        </p>
      </div>

      <div className="mt-8 space-y-6 text-gray-700 leading-relaxed text-sm sm:text-base">
        <p>
          <strong className="text-gray-900 font-semibold">NextRojgar</strong> is an independent, candidate-first recruitment information portal. Our objective is to simplify the discovery of central and state government job notices, examination timetables, admit cards, result announcements, and educational opportunities.
        </p>

        <p>
          Instead of having to navigate fragmented departmental websites, slow portals, or confusing bulletins, candidates can rely on NextRojgar for clean, well-formatted, and verified updates with direct links to official advertisements and application forms.
        </p>

        <div className="rounded-2xl border border-gray-200 bg-gray-50/70 p-6 sm:p-8 my-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">What We Provide</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex items-start gap-3">
              <span className="text-teal-600 text-lg">✓</span>
              <div>
                <strong className="text-gray-900 text-sm">Verified Job Notices</strong>
                <p className="text-xs text-gray-600 mt-0.5">Central and state government recruitment notifications with vacancy and deadline details.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-teal-600 text-lg">✓</span>
              <div>
                <strong className="text-gray-900 text-sm">Direct Official Links</strong>
                <p className="text-xs text-gray-600 mt-0.5">Direct links to official application portals, notifications PDFs, and hall ticket downloads.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-teal-600 text-lg">✓</span>
              <div>
                <strong className="text-gray-900 text-sm">Results & Answer Keys</strong>
                <p className="text-xs text-gray-600 mt-0.5">Prompt updates on declared results, cutoff marks, selection lists, and objection windows.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-teal-600 text-lg">✓</span>
              <div>
                <strong className="text-gray-900 text-sm">Candidate Utilities</strong>
                <p className="text-xs text-gray-600 mt-0.5">Free client-side photo/signature resizers and age eligibility calculators.</p>
              </div>
            </div>
          </div>
        </div>

        <h2 className="text-xl font-bold text-gray-900 pt-2">Our Operating Principles</h2>
        <ul className="list-disc pl-6 space-y-2 text-sm text-gray-700">
          <li><strong>Data Integrity:</strong> We never fabricate vacancy numbers, eligibility guidelines, or cutoff marks.</li>
          <li><strong>Official Sourcing:</strong> Every notice references the authentic government body or recruiting commission.</li>
          <li><strong>Zero Guesswork:</strong> If a field (such as exam date or fee) has not yet been notified, we clearly state &ldquo;To be announced&rdquo;.</li>
          <li><strong>Candidate Privacy:</strong> Online document tools operate completely in your web browser without uploading your files.</li>
        </ul>

        {/* Disclaimer Card */}
        <div className="mt-10 rounded-2xl border border-blue-200 bg-blue-50/70 p-6 text-sm text-blue-900">
          <h3 className="font-bold mb-1 text-blue-950">Important Public Disclaimer</h3>
          <p className="leading-relaxed text-xs sm:text-sm">
            {siteConfig.disclaimer}
          </p>
        </div>

        <div className="pt-6 flex gap-4">
          <Link
            href="/jobs"
            className="rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-700"
          >
            Explore Active Jobs
          </Link>
          <Link
            href="/contact"
            className="rounded-xl border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Contact Team
          </Link>
        </div>
      </div>
    </div>
  );
}
