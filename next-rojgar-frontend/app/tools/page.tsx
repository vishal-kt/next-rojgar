"use client";

import { useState, useRef } from "react";

export default function ToolsPage() {
  const [activeTab, setActiveTab] = useState<"age" | "resizer">("age");

  // Age Calculator State
  const [dob, setDob] = useState("");
  const [asOfDate, setAsOfDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [ageResult, setAgeResult] = useState<{
    years: number;
    months: number;
    days: number;
    totalDays: number;
  } | null>(null);

  function calculateAge(e: React.FormEvent) {
    e.preventDefault();
    if (!dob || !asOfDate) return;

    const birth = new Date(dob);
    const target = new Date(asOfDate);

    if (target < birth) {
      alert("Reference date cannot be earlier than Date of Birth.");
      return;
    }

    let years = target.getFullYear() - birth.getFullYear();
    let months = target.getMonth() - birth.getMonth();
    let days = target.getDate() - birth.getDate();

    if (days < 0) {
      months -= 1;
      const prevMonthLastDay = new Date(
        target.getFullYear(),
        target.getMonth(),
        0
      ).getDate();
      days += prevMonthLastDay;
    }

    if (months < 0) {
      years -= 1;
      months += 12;
    }

    const diffTime = Math.abs(target.getTime() - birth.getTime());
    const totalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    setAgeResult({ years, months, days, totalDays });
  }

  // Image / Signature Resizer State
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [targetWidth, setTargetWidth] = useState(200);
  const [targetHeight, setTargetHeight] = useState(230);
  const [maxSizeKb, setMaxSizeKb] = useState(50);
  const [resizedImage, setResizedImage] = useState<string | null>(null);
  const [resizedSizeKb, setResizedSizeKb] = useState<number | null>(null);
  const [processing, setProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setSelectedFile(file);
    setResizedImage(null);
    setResizedSizeKb(null);

    const reader = new FileReader();
    reader.onload = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  }

  function handlePreset(type: "ssc_photo" | "ssc_sign" | "upsc_photo" | "custom") {
    if (type === "ssc_photo") {
      setTargetWidth(200);
      setTargetHeight(230);
      setMaxSizeKb(50);
    } else if (type === "ssc_sign") {
      setTargetWidth(140);
      setTargetHeight(60);
      setMaxSizeKb(20);
    } else if (type === "upsc_photo") {
      setTargetWidth(350);
      setTargetHeight(350);
      setMaxSizeKb(100);
    }
  }

  function processImage() {
    if (!imagePreview) return;
    setProcessing(true);

    const img = new Image();
    img.src = imagePreview;
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = targetWidth;
      canvas.height = targetHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        setProcessing(false);
        return;
      }

      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, targetWidth, targetHeight);
      ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

      // Binary search quality to hit target KB
      let quality = 0.92;
      let dataUrl = canvas.toDataURL("image/jpeg", quality);

      // Estimate byte length
      let approxBytes = Math.round((dataUrl.length * 3) / 4);
      let targetBytes = maxSizeKb * 1024;

      while (approxBytes > targetBytes && quality > 0.15) {
        quality -= 0.08;
        dataUrl = canvas.toDataURL("image/jpeg", quality);
        approxBytes = Math.round((dataUrl.length * 3) / 4);
      }

      setResizedImage(dataUrl);
      setResizedSizeKb(Math.round(approxBytes / 1024));
      setProcessing(false);
    };
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Page Title */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Candidate Online Utilities</h1>
        <p className="mt-2 text-gray-600">
          Free, private, browser-based utilities designed for competitive examination applicants.
          Files are processed entirely on your device and are never uploaded to any server.
        </p>
      </div>

      {/* Tabs */}
      <div className="mb-8 flex gap-2 border-b border-gray-200">
        <button
          onClick={() => setActiveTab("age")}
          className={`pb-3 px-4 text-sm font-semibold transition border-b-2 ${
            activeTab === "age"
              ? "border-teal-600 text-teal-700"
              : "border-transparent text-gray-500 hover:text-gray-700"
          }`}
        >
          🎂 Age Limit Calculator
        </button>
        <button
          onClick={() => setActiveTab("resizer")}
          className={`pb-3 px-4 text-sm font-semibold transition border-b-2 ${
            activeTab === "resizer"
              ? "border-teal-600 text-teal-700"
              : "border-transparent text-gray-500 hover:text-gray-700"
          }`}
        >
          🖼️ Photo & Signature Resizer
        </button>
      </div>

      {/* Tab 1: Age Calculator */}
      {activeTab === "age" && (
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900">Calculate Eligibility Age</h2>
            <p className="mt-1 text-xs text-gray-500">
              Government recruitment notices specify age criteria with reference to a specific cutoff date.
            </p>

            <form onSubmit={calculateAge} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700">
                  Date of Birth (DOB)
                </label>
                <input
                  type="date"
                  required
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-sm text-gray-900 focus:border-teal-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700">
                  Calculate Age As On (Cutoff Date)
                </label>
                <input
                  type="date"
                  required
                  value={asOfDate}
                  onChange={(e) => setAsOfDate(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-sm text-gray-900 focus:border-teal-600 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="mt-2 w-full rounded-xl bg-teal-600 py-2.5 text-sm font-semibold text-white shadow hover:bg-teal-700"
              >
                Calculate Age
              </button>
            </form>
          </div>

          <div className="flex flex-col justify-center rounded-2xl border border-teal-100 bg-teal-50/60 p-6 text-center">
            {ageResult ? (
              <div>
                <span className="text-4xl">🎉</span>
                <h3 className="mt-3 text-lg font-bold text-gray-900">Your Calculated Age</h3>
                <div className="my-6 grid grid-cols-3 gap-3">
                  <div className="rounded-xl bg-white p-4 shadow-sm">
                    <span className="block text-2xl font-black text-teal-700">{ageResult.years}</span>
                    <span className="text-xs text-gray-500">Years</span>
                  </div>
                  <div className="rounded-xl bg-white p-4 shadow-sm">
                    <span className="block text-2xl font-black text-teal-700">{ageResult.months}</span>
                    <span className="text-xs text-gray-500">Months</span>
                  </div>
                  <div className="rounded-xl bg-white p-4 shadow-sm">
                    <span className="block text-2xl font-black text-teal-700">{ageResult.days}</span>
                    <span className="text-xs text-gray-500">Days</span>
                  </div>
                </div>
                <p className="text-xs text-gray-600">
                  Total days lived: <strong>{ageResult.totalDays.toLocaleString()}</strong> days
                </p>
              </div>
            ) : (
              <div>
                <span className="text-4xl text-gray-400">📅</span>
                <h3 className="mt-2 text-base font-semibold text-gray-800">
                  Enter your dates to see results
                </h3>
                <p className="mt-1 text-xs text-gray-500">
                  Accurate breakdown in years, months, and days for your online application.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Document Resizer */}
      {activeTab === "resizer" && (
        <div className="grid gap-8 lg:grid-cols-2">
          {/* Controls */}
          <div className="space-y-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <div>
              <h2 className="text-lg font-bold text-gray-900">Resize Photo or Signature</h2>
              <p className="mt-1 text-xs text-gray-500">
                Fit exact requirements for SSC, UPSC, Railway, IBPS, and State PSC applications.
              </p>
            </div>

            {/* Quick Presets */}
            <div>
              <label className="block text-xs font-semibold text-gray-700">Quick Presets</label>
              <div className="mt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handlePreset("ssc_photo")}
                  className="rounded-lg border border-gray-300 bg-gray-50 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-100"
                >
                  SSC/RRB Photo (200×230)
                </button>
                <button
                  type="button"
                  onClick={() => handlePreset("ssc_sign")}
                  className="rounded-lg border border-gray-300 bg-gray-50 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-100"
                >
                  Signature (140×60)
                </button>
                <button
                  type="button"
                  onClick={() => handlePreset("upsc_photo")}
                  className="rounded-lg border border-gray-300 bg-gray-50 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-100"
                >
                  UPSC Photo (350×350)
                </button>
              </div>
            </div>

            {/* Dimension and Size Inputs */}
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-600">Width (px)</label>
                <input
                  type="number"
                  value={targetWidth}
                  onChange={(e) => setTargetWidth(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600">Height (px)</label>
                <input
                  type="number"
                  value={targetHeight}
                  onChange={(e) => setTargetHeight(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600">Max Size (KB)</label>
                <input
                  type="number"
                  value={maxSizeKb}
                  onChange={(e) => setMaxSizeKb(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900"
                />
              </div>
            </div>

            {/* File Input */}
            <div>
              <label className="block text-xs font-semibold text-gray-700">Select Image</label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="mt-1.5 w-full text-xs text-gray-500 file:mr-4 file:rounded-xl file:border-0 file:bg-teal-50 file:px-4 file:py-2 file:text-xs file:font-semibold file:text-teal-700 hover:file:bg-teal-100"
              />
            </div>

            {imagePreview && (
              <button
                type="button"
                onClick={processImage}
                disabled={processing}
                className="w-full rounded-xl bg-teal-600 py-2.5 text-sm font-semibold text-white shadow hover:bg-teal-700 disabled:opacity-50"
              >
                {processing ? "Processing..." : "Resize & Compress Image"}
              </button>
            )}
          </div>

          {/* Preview & Output */}
          <div className="flex flex-col items-center justify-center rounded-2xl border border-gray-200 bg-gray-50 p-6 text-center">
            {resizedImage ? (
              <div>
                <h3 className="text-sm font-bold text-gray-900">Resized Output</h3>
                <p className="mt-1 text-xs text-emerald-700 font-medium">
                  {targetWidth} × {targetHeight} px • ~{resizedSizeKb} KB (Target: ≤{maxSizeKb} KB)
                </p>
                <div className="my-4 inline-block overflow-hidden rounded-lg border border-gray-300 bg-white shadow-sm p-1">
                  <img
                    src={resizedImage}
                    alt="Resized output"
                    className="max-h-60 max-w-full object-contain"
                  />
                </div>
                <div>
                  <a
                    href={resizedImage}
                    download="resized-document.jpg"
                    className="inline-flex items-center rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white shadow hover:bg-emerald-700"
                  >
                    Download Resized JPEG ⬇
                  </a>
                </div>
              </div>
            ) : imagePreview ? (
              <div>
                <p className="text-xs text-gray-500 mb-2">Original Preview</p>
                <img
                  src={imagePreview}
                  alt="Original preview"
                  className="max-h-48 rounded border border-gray-200 object-contain mx-auto"
                />
                <p className="mt-3 text-xs text-gray-600">
                  Click &ldquo;Resize &amp; Compress Image&rdquo; to generate the application-ready file.
                </p>
              </div>
            ) : (
              <div>
                <span className="text-4xl text-gray-400">🖼️</span>
                <p className="mt-2 text-sm font-medium text-gray-700">No Image Selected</p>
                <p className="mt-1 text-xs text-gray-500">
                  Select a photo or signature from your device to begin.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
