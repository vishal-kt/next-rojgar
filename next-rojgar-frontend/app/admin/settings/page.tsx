"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { getApiBaseUrl } from "@/lib/api";

const navigation = [
  { name: "Overview", icon: "◫", href: "/admin/dashboard" },
  { name: "Jobs", icon: "▤", href: "/admin/jobs" },
  { name: "Admit Cards", icon: "▣", href: "/admin/admit-cards" },
  { name: "Results", icon: "◈", href: "/admin/results" },
  { name: "Answer Keys", icon: "☷", href: "/admin/answer-keys" },
  { name: "Applications", icon: "▧", href: "/admin/applications" },
  { name: "Users", icon: "♙", href: "/admin/users" },
  { name: "Settings", icon: "⚙", href: "/admin/settings" },
];

export default function AdminSettingsPage() {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [backendHealth, setBackendHealth] = useState<string>("Checking...");
  const [healthTimestamp, setHealthTimestamp] = useState<string>("");
  const [checking, setChecking] = useState(false);

  const checkHealth = useCallback(async () => {
    try {
      setChecking(true);
      const baseUrl = getApiBaseUrl();
      const res = await fetch(`${baseUrl}/health`);
      if (res.ok) {
        const json = await res.json();
        setBackendHealth(json.message || "Backend is running smoothly.");
        setHealthTimestamp(json.timestamp || new Date().toISOString());
      } else {
        setBackendHealth(`Backend responded with status ${res.status}`);
      }
    } catch {
      setBackendHealth("Unable to connect to backend API server.");
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    async function verifyAndLoad() {
      const supabase = createClient();
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.access_token) {
        router.push("/admin/login");
        return;
      }

      try {
        const meRes = await fetch(`${getApiBaseUrl()}/admin/me`, {
          headers: {
            Authorization: `Bearer ${session.access_token}`,
          },
        });

        if (!meRes.ok) {
          await supabase.auth.signOut();
          router.push("/admin/login");
          return;
        }

        setAuthorized(true);
        await checkHealth();
      } catch {
        router.push("/admin/login");
      }
    }

    verifyAndLoad();
  }, [checkHealth, router]);

  if (!authorized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-600">
        Verifying administrator session...
      </div>
    );
  }

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/admin/login");
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="w-64 border-r border-slate-200 bg-white p-6 hidden md:block">
        <div className="mb-8">
          <Link href="/admin/dashboard" className="text-xl font-bold text-slate-900">
            Next<span className="text-orange-600">Rojgar</span> Admin
          </Link>
        </div>
        <nav className="space-y-1">
          {navigation.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                item.name === "Settings"
                  ? "bg-teal-50 text-teal-800 font-semibold"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <span className="text-base">{item.icon}</span>
              {item.name}
            </Link>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 sm:p-10">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Portal & System Settings</h1>
            <p className="mt-1 text-sm text-slate-500">
              Inspect backend service health, API connectivity, and administrative session controls.
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="rounded-xl border border-red-300 bg-white px-4 py-2 text-xs font-semibold text-red-600 shadow-sm hover:bg-red-50"
          >
            Log Out Session
          </button>
        </div>

        <div className="space-y-8 max-w-4xl">
          {/* Backend Diagnostics Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Backend API Status</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Endpoint: <code>{getApiBaseUrl()}/health</code>
                </p>
              </div>
              <button
                onClick={checkHealth}
                disabled={checking}
                className="rounded-xl bg-slate-100 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
              >
                {checking ? "Checking..." : "Recheck Health"}
              </button>
            </div>

            <div className="mt-4 rounded-xl border border-emerald-100 bg-emerald-50/60 p-4">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-600" />
                <span className="text-xs font-bold text-emerald-900">{backendHealth}</span>
              </div>
              {healthTimestamp && (
                <p className="mt-1 text-[11px] text-emerald-700">
                  Last verified: {new Date(healthTimestamp).toLocaleString()}
                </p>
              )}
            </div>
          </div>

          {/* Portal Information Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-slate-900">Platform Configuration</h2>
            <div className="grid gap-4 sm:grid-cols-2 text-xs text-slate-700">
              <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
                <span className="font-semibold text-slate-500 block">Frontend Framework</span>
                <span className="font-bold text-slate-900 mt-1 block">Next.js 16 (App Router + React 19)</span>
              </div>
              <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
                <span className="font-semibold text-slate-500 block">Backend Server</span>
                <span className="font-bold text-slate-900 mt-1 block">Express 5 + TypeScript on Node.js</span>
              </div>
              <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
                <span className="font-semibold text-slate-500 block">Database & Auth</span>
                <span className="font-bold text-slate-900 mt-1 block">Supabase PostgreSQL + Row Level Security</span>
              </div>
              <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
                <span className="font-semibold text-slate-500 block">Public Content Policy</span>
                <span className="font-bold text-slate-900 mt-1 block">Strict Published-Only Filter</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
