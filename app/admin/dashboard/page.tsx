
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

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

interface DashboardStats {
  recruitments: {
    total: number;
    published: number;
    draft: number;
    archived: number;
  };
  updates: {
    total: number;
    byType: {
      admit_card: number;
      result: number;
      answer_key: number;
      syllabus: number;
      job: number;
      other: number;
    };
    byStatus: {
      published: number;
      draft: number;
      archived: number;
    };
  };
}

interface ApiResponse {
  success: boolean;
  data?: DashboardStats;
  message?: string;
}

export default function AdminDashboard() {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/admin/login");
  }

  async function fetchDashboardStats() {
    try {
      setLoading(true);
      setError(null);

      const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000/api/v1";
      const supabase = createClient();
      const { data: { session } } = await supabase.auth.getSession();

      if (!session?.access_token) {
        throw new Error("No active session");
      }

      const response = await fetch(`${apiBaseUrl}/admin/dashboard/stats`, {
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });

      const result: ApiResponse = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to fetch dashboard statistics");
      }

      if (result.success && result.data) {
        setStats(result.data);
      } else {
        throw new Error(result.message || "Invalid response format");
      }
    } catch (err) {
      console.error("Failed to fetch dashboard stats:", err);
      setError(err instanceof Error ? err.message : "Failed to load dashboard statistics");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const statCards = stats ? [
    { 
      title: "Total Jobs", 
      value: stats.recruitments.total.toString(), 
      icon: "▤", 
      color: "blue",
      subtitle: `${stats.recruitments.published} published, ${stats.recruitments.draft} draft, ${stats.recruitments.archived} archived`
    },
    { 
      title: "Admit Cards", 
      value: stats.updates.byType.admit_card.toString(), 
      icon: "▣", 
      color: "purple",
      subtitle: `${stats.updates.byStatus.published} published`
    },
    { 
      title: "Results", 
      value: stats.updates.byType.result.toString(), 
      icon: "◈", 
      color: "green",
      subtitle: `${stats.updates.byStatus.published} published`
    },
  ] : [
    { title: "Total Jobs", value: "—", icon: "▤", color: "blue", subtitle: "Loading..." },
    { title: "Admit Cards", value: "—", icon: "▣", color: "purple", subtitle: "Loading..." },
    { title: "Results", value: "—", icon: "◈", color: "green", subtitle: "Loading..." },
  ];

  return (
    <div className="min-h-screen bg-gray-100">

      {/* Mobile Header */}
      <header className="flex items-center justify-between bg-white px-5 py-4 shadow-sm lg:hidden">
        <h1 className="text-lg font-bold text-gray-900">
          NextRojgar
        </h1>

        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="rounded-lg border px-3 py-2 text-gray-700"
          aria-label="Toggle sidebar"
        >
          ☰
        </button>
      </header>

      <div className="flex">

        {/* Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-40 w-64 transform bg-slate-950 text-white transition-transform duration-200 lg:static lg:translate-x-0 ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex h-20 items-center border-b border-slate-800 px-6">
            <div>
              <h1 className="text-xl font-bold tracking-wide">
                Next<span className="text-blue-400">Rojgar</span>
              </h1>
              <p className="mt-1 text-xs text-slate-400">
                Administration Panel
              </p>
            </div>
          </div>

          <nav className="space-y-2 px-4 py-6">
            <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Main Menu
            </p>

            {navigation.map((item) => {
              const active = item.name === "Overview";

              return (
                <button
                  key={item.name}
                  onClick={() => {
                    router.push(item.href);
                    setSidebarOpen(false);
                  }}
                  className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-sm font-medium transition ${
                    active
                      ? "bg-blue-600 text-white"
                      : "text-slate-300 hover:bg-slate-800 hover:text-white"
                  }`}
                >
                  <span className="text-lg">{item.icon}</span>
                  {item.name}
                </button>
              );
            })}
          </nav>

          <div className="absolute bottom-0 w-full border-t border-slate-800 p-4">
            <button
              onClick={handleLogout}
              className="w-full rounded-lg px-4 py-3 text-left text-sm text-red-400 hover:bg-slate-800"
            >
              ↪ Logout
            </button>
          </div>
        </aside>

        {/* Mobile Sidebar Overlay */}
        {sidebarOpen && (
          <div
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          />
        )}

        {/* Main Content */}
        <main className="min-h-screen w-full min-w-0">

          {/* Top Navbar */}
          <header className="hidden h-20 items-center justify-between bg-white px-8 shadow-sm lg:flex">
            <div>
              <h2 className="font-semibold text-gray-800">
                Dashboard Overview
              </h2>
              <p className="text-xs text-gray-500">
                Manage your NextRojgar platform
              </p>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600">
                Administrator
              </span>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
                A
              </div>
            </div>
          </header>

          <section className="p-5 md:p-8">

            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900">
                Welcome to NextRojgar
              </h2>
              <p className="mt-2 text-sm text-gray-500">
                Here's an overview of your platform.
              </p>
            </div>

            {/* Error State */}
            {error && (
              <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4">
                <p className="text-sm text-red-700">{error}</p>
                <button
                  onClick={fetchDashboardStats}
                  className="mt-2 text-sm text-red-700 underline hover:text-red-900"
                >
                  Retry
                </button>
              </div>
            )}

            {/* Statistics Cards */}
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {statCards.map((stat) => (
                <div
                  key={stat.title}
                  className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-medium text-gray-500">
                      {stat.title}
                    </h3>

                    <span className="text-2xl text-blue-600">
                      {stat.icon}
                    </span>
                  </div>

                  <p className="mt-4 text-3xl font-bold text-gray-900">
                    {stat.value}
                  </p>

                  <p className="mt-2 text-xs text-gray-400">
                    {stat.subtitle}
                  </p>
                </div>
              ))}
            </div>

            {/* Quick Information */}
            <div className="mt-8 rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900">
                Platform Management
              </h3>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                Use the sidebar to manage job listings, admit cards,
                examination results, answer keys and user applications.
              </p>
            </div>

          </section>
        </main>
      </div>
    </div>
  );
}
