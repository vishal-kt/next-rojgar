"use client";

import { useState } from "react";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);

    // Simulate clean submission
    setTimeout(() => {
      setSubmitting(false);
      setSubmitted(true);
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    }, 600);
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Contact Us</h1>
        <p className="mt-2 text-base text-gray-600">
          Have an inquiry, feedback, or noticed an error in a recruitment listing? Reach out to our editorial and support team.
        </p>
      </div>

      <div className="grid gap-10 lg:grid-cols-3">
        {/* Contact Information */}
        <div className="space-y-6 lg:col-span-1">
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-bold text-gray-900">NextRojgar Support</h2>
            <div className="mt-4 space-y-4 text-xs text-gray-600">
              <div>
                <strong className="block text-gray-800">Email Address:</strong>
                <a
                  href="mailto:support@nextrojgar.in"
                  className="text-teal-700 hover:underline"
                >
                  support@nextrojgar.in
                </a>
              </div>
              <div>
                <strong className="block text-gray-800">Editorial & Corrections:</strong>
                <a
                  href="mailto:editorial@nextrojgar.in"
                  className="text-teal-700 hover:underline"
                >
                  editorial@nextrojgar.in
                </a>
              </div>
              <div>
                <strong className="block text-gray-800">Operating Hours:</strong>
                <span>Monday – Friday, 9:30 AM – 6:30 PM IST</span>
              </div>
              <div>
                <strong className="block text-gray-800">Location:</strong>
                <span>New Delhi, India</span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-teal-100 bg-teal-50/70 p-6 text-xs text-teal-900">
            <h3 className="font-bold text-teal-950">Notice to Candidates</h3>
            <p className="mt-1 leading-relaxed">
              NextRojgar is an informational portal. We do not conduct recruitment exams or issue admit cards. For candidate-specific application queries, please contact the respective recruiting department directly.
            </p>
          </div>
        </div>

        {/* Contact Form */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8 lg:col-span-2">
          {submitted ? (
            <div className="py-12 text-center">
              <span className="text-4xl">✅</span>
              <h2 className="mt-3 text-xl font-bold text-gray-900">
                Message Sent Successfully
              </h2>
              <p className="mx-auto mt-2 max-w-sm text-sm text-gray-600">
                Thank you for contacting NextRojgar. Our team will review your message and reply via email if necessary.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="mt-6 rounded-xl bg-teal-600 px-5 py-2.5 text-xs font-semibold text-white shadow hover:bg-teal-700"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h2 className="text-lg font-bold text-gray-900 mb-2">Send us a message</h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="name" className="block text-xs font-semibold text-gray-700">
                    Full Name *
                  </label>
                  <input
                    id="name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    className="mt-1 w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-sm text-gray-900 focus:border-teal-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="email" className="block text-xs font-semibold text-gray-700">
                    Email Address *
                  </label>
                  <input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="mt-1 w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-sm text-gray-900 focus:border-teal-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="subject" className="block text-xs font-semibold text-gray-700">
                  Subject *
                </label>
                <input
                  id="subject"
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g. Correction in UPSSSC notice / General inquiry"
                  className="mt-1 w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-sm text-gray-900 focus:border-teal-600 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="message" className="block text-xs font-semibold text-gray-700">
                  Your Message *
                </label>
                <textarea
                  id="message"
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe your inquiry or feedback..."
                  className="mt-1 w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-sm text-gray-900 focus:border-teal-600 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-teal-600 py-3 text-sm font-semibold text-white shadow hover:bg-teal-700 disabled:opacity-50"
              >
                {submitting ? "Sending..." : "Submit Message"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
