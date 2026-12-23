"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import AdminLockScreen from "@/app/components/AdminLockScreen";
import { useAdminSecret } from "@/app/components/AdminSecretContext";
import { getMainSiteHref } from "@/app/lib/adminUrl";
import {
  Users,
  Search,
  CheckCircle2,
  XCircle,
  Award,
  Zap,
  Flame,
  Bot,
  FlaskConical,
  Trash2,
  RefreshCw,
  X,
  Shield,
  Mail,
  UserCheck,
  ArrowUpDown,
  ArrowDown,
  Download,
  RotateCcw,
  TrendingUp,
  ArrowUp,
  ExternalLink,
  Globe,
  MapPin,
  Clock,
  Crown,
  CreditCard,
  Sparkles,
} from "lucide-react";

interface UserListItem {
  _id: string;
  name: string;
  email: string;
  role?: "user" | "admin" | "moderator" | string;
  username?: string;
  avatar?: string;
  bio?: string;
  emailVerified: boolean;
  profileSetupComplete: boolean;
  createdAt: string;
  xp: number;
  level: number;
  streak: number;
  highestStreak?: number;
  lastActiveDate?: string;

  aiQueriesCount: number;
  completedExperimentsCount: number;
  badgesCount: number;
  subjectCount: number;
  location?: {
    ip?: string;
    city?: string;
    region?: string;
    country?: string;
    countryCode?: string;
    timezone?: string;
    lastUpdated?: string;
  } | null;
  loginHistoryCount?: number;
  introOfferUsed?: boolean;
  isPaidActive?: boolean;
  paidOrdersCount?: number;
  totalSpentInr?: number;
  subscription?: {
    planId?: string;
    planName?: string;
    status?: string;
    startedAt?: string;
    expiresAt?: string;
    razorpayPaymentId?: string;
    razorpayOrderId?: string;
  } | null;
}

interface FullUserDetail extends UserListItem {
  paymentOrders?: Array<{
    orderId?: string;
    paymentId?: string;
    planId?: string;
    amountPaise?: number;
    amountInr?: number;
    status?: string;
    createdAt?: string;
    paidAt?: string;
  }>;
  location?: {
    ip?: string;
    city?: string;
    region?: string;
    country?: string;
    countryCode?: string;
    timezone?: string;
    latitude?: number;
    longitude?: number;
    lastUpdated?: string;
  } | null;
  loginHistory?: Array<{
    ip?: string;
    city?: string;
    region?: string;
    country?: string;
    countryCode?: string;
    userAgent?: string;
    timestamp?: string;
  }>;
  badges?: Array<{ id: string; name: string; earnedAt?: string; pinned?: boolean }>;

  completedExperiments?: Array<{
    experimentId: string;
    subject: string;
    completedAt?: string;
    xpEarned?: number;
    timesVisited?: number;
  }>;
  subjectProgress?: Array<{
    subject: string;
    xp: number;
    level: number;
    experimentsCompleted: number;
  }>;
  dailyChallenges?: Array<{
    labId: string;
    date: string;
    completed: boolean;
    attempts: number;
    xpEarned: number;
  }>;
}

interface StatsData {
  totalUsers: number;
  verifiedUsers: number;
  profileCompleted: number;
  totalXpEarned: number;
  totalExperimentsCompleted: number;
  totalAiQueries: number;
  activeSubscribers?: number;
  totalRevenueInr?: number;
}

type SortField =
  | "createdAt"
  | "xp"
  | "level"
  | "streak"
  | "completedExperimentsCount"
  | "aiQueriesCount"
  | "name"
  | "email";

export default function AdminUsersDashboard() {
  const { isUnlocked, isAdmin } = useAdminSecret();
  const [rawUsers, setRawUsers] = useState<UserListItem[]>([]);
  const [stats, setStats] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Search & Filter States
  const [searchQuery, setSearchQuery] = useState("");
  const [verifiedFilter, setVerifiedFilter] = useState("all"); // "all" | "true" | "false"
  const [profileCompleteFilter, setProfileCompleteFilter] = useState("all"); // "all" | "true" | "false"
  const [activityFilter, setActivityFilter] = useState("all"); // "all" | "active7" | "inactive30"
  const [xpTierFilter, setXpTierFilter] = useState("all"); // "all" | "novice" | "intermediate" | "expert"
  const [labStatusFilter, setLabStatusFilter] = useState("all"); // "all" | "hasCompleted" | "powerUser" | "zero"
  const [subscriptionFilter, setSubscriptionFilter] = useState("all"); // "all" | "active" | "expired" | "free"

  // Sorting State
  const [sortField, setSortField] = useState<SortField>("createdAt");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");

  // Pagination
  const [pageSize, setPageSize] = useState(25);
  const [currentPage, setCurrentPage] = useState(1);

  // Selected User Modal / Drawer State
  const [selectedUser, setSelectedUser] = useState<FullUserDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [updatingRole, setUpdatingRole] = useState(false);
  const [updatingSubscription, setUpdatingSubscription] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const subParam = new URLSearchParams(window.location.search).get("sub");
      if (subParam && ["all", "active", "expired", "free"].includes(subParam)) {
        setSubscriptionFilter(subParam);
      }
    }
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/users");
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to fetch users");
      }

      setRawUsers(data.users || []);
      setStats(data.stats || null);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isUnlocked) {
      fetchUsers();
    }
  }, [isUnlocked]);

  const fetchUserDetail = async (userId: string) => {
    setLoadingDetail(true);
    try {
      const res = await fetch(`/api/admin/users/${userId}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to fetch user details");
      setSelectedUser(data.user);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleUpdateUserRole = async (userId: string, newRole: string) => {
    if (!isAdmin) {
      alert("Role mutation is restricted to Administrators only.");
      return;
    }
    setUpdatingRole(true);
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: newRole }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update role");

      setRawUsers((prev) =>
        prev.map((u) => (u._id === userId ? { ...u, role: newRole } : u))
      );
      if (selectedUser && selectedUser._id === userId) {
        setSelectedUser({ ...selectedUser, role: newRole });
      }
    } catch (err: any) {
      alert(err.message);
    } finally {
      setUpdatingRole(false);
    }
  };

  const handleUpdateSubscription = async (
    userId: string,
    subscriptionAction: "grant_monthly" | "grant_semester" | "grant_annual" | "extend_30d" | "revoke"
  ) => {
    if (!isAdmin) {
      alert("Subscription overrides are restricted to Administrators only.");
      return;
    }

    setUpdatingSubscription(true);
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subscriptionAction }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update subscription");

      const updatedSub = data.user?.subscription || null;
      const isNowActive =
        updatedSub?.status === "active" &&
        updatedSub?.expiresAt &&
        new Date(updatedSub.expiresAt).getTime() > Date.now();

      setRawUsers((prev) =>
        prev.map((u) =>
          u._id === userId
            ? { ...u, subscription: updatedSub, isPaidActive: Boolean(isNowActive) }
            : u
        )
      );
      if (selectedUser && selectedUser._id === userId) {
        setSelectedUser({
          ...selectedUser,
          subscription: updatedSub,
          isPaidActive: Boolean(isNowActive),
        });
      }
      fetchUsers();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setUpdatingSubscription(false);
    }
  };

  const handleReconcileOrder = async (userId: string, orderId: string) => {
    if (!isAdmin) {
      alert("Payment reconciliation is restricted to Administrators only.");
      return;
    }

    setUpdatingSubscription(true);
    try {
      const res = await fetch("/api/admin/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, orderId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to reconcile order");
      alert(data.message || "Checked order with Razorpay");
      fetchUsers();
      if (selectedUser && selectedUser._id === userId && data.recovered && data.subscription) {
        setSelectedUser({
          ...selectedUser,
          subscription: data.subscription,
          isPaidActive: true,
        });
      }
    } catch (err: any) {
      alert(err.message);
    } finally {
      setUpdatingSubscription(false);
    }
  };

  const handleDeleteUser = async (userId: string, userName: string) => {
    if (!isAdmin) {
      alert("User deletion is restricted to Administrators only.");
      return;
    }

    if (!confirm(`Are you sure you want to permanently delete user "${userName}"?`)) {
      return;
    }

    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: "DELETE",
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete user");

      setRawUsers((prev) => prev.filter((u) => u._id !== userId));
      if (selectedUser && selectedUser._id === userId) {
        setSelectedUser(null);
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Close details sidebar on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && selectedUser) {
        setSelectedUser(null);
      }
    };
    if (selectedUser) {
      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
    }
  }, [selectedUser]);

  const handleSortToggle = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDirection("desc");
    }
  };

  const resetAllFilters = () => {
    setSearchQuery("");
    setVerifiedFilter("all");
    setProfileCompleteFilter("all");
    setActivityFilter("all");
    setXpTierFilter("all");
    setLabStatusFilter("all");
    setSubscriptionFilter("all");
    setSortField("createdAt");
    setSortDirection("desc");
    setCurrentPage(1);
  };

  // Filtered & Sorted Users Memoization
  const processedUsers = useMemo(() => {
    let result = [...rawUsers];

    // 1. Search Query Filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (u) =>
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          (u.username && u.username.toLowerCase().includes(q)) ||
          (u.bio && u.bio.toLowerCase().includes(q))
      );
    }

    // 2. Email Verification Filter
    if (verifiedFilter === "true") {
      result = result.filter((u) => u.emailVerified);
    } else if (verifiedFilter === "false") {
      result = result.filter((u) => !u.emailVerified);
    }

    // 3. Profile Setup Filter
    if (profileCompleteFilter === "true") {
      result = result.filter((u) => u.profileSetupComplete);
    } else if (profileCompleteFilter === "false") {
      result = result.filter((u) => !u.profileSetupComplete);
    }

    // 4. Activity Filter
    const now = new Date().getTime();
    if (activityFilter === "active7") {
      result = result.filter((u) => {
        if (!u.lastActiveDate) return false;
        const activeTime = new Date(u.lastActiveDate).getTime();
        return now - activeTime <= 7 * 24 * 60 * 60 * 1000;
      });
    } else if (activityFilter === "inactive30") {
      result = result.filter((u) => {
        if (!u.lastActiveDate) return true;
        const activeTime = new Date(u.lastActiveDate).getTime();
        return now - activeTime > 30 * 24 * 60 * 60 * 1000;
      });
    }

    // 5. XP Tier Filter
    if (xpTierFilter === "novice") {
      result = result.filter((u) => u.xp < 100);
    } else if (xpTierFilter === "intermediate") {
      result = result.filter((u) => u.xp >= 100 && u.xp <= 1000);
    } else if (xpTierFilter === "expert") {
      result = result.filter((u) => u.xp > 1000);
    }

    // 6. Lab Completion Filter
    if (labStatusFilter === "hasCompleted") {
      result = result.filter((u) => u.completedExperimentsCount > 0);
    } else if (labStatusFilter === "powerUser") {
      result = result.filter((u) => u.completedExperimentsCount >= 5);
    } else if (labStatusFilter === "zero") {
      result = result.filter((u) => u.completedExperimentsCount === 0);
    }

    // 6b. Subscription / Scholar Pass Filter
    if (subscriptionFilter === "active") {
      result = result.filter((u) => Boolean(u.isPaidActive));
    } else if (subscriptionFilter === "expired") {
      result = result.filter(
        (u) =>
          !u.isPaidActive &&
          ((u.paidOrdersCount || 0) > 0 ||
            u.subscription?.status === "expired" ||
            u.subscription?.status === "cancelled")
      );
    } else if (subscriptionFilter === "free") {
      result = result.filter((u) => !u.isPaidActive && (u.paidOrdersCount || 0) === 0);
    }

    // 7. Multi-column Sorting
    result.sort((a, b) => {
      let valA: any = a[sortField];
      let valB: any = b[sortField];

      if (sortField === "createdAt") {
        valA = new Date(a.createdAt).getTime();
        valB = new Date(b.createdAt).getTime();
      } else if (typeof valA === "string") {
        valA = valA.toLowerCase();
        valB = (valB || "").toLowerCase();
      }

      if (valA < valB) return sortDirection === "asc" ? -1 : 1;
      if (valA > valB) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });

    return result;
  }, [
    rawUsers,
    searchQuery,
    verifiedFilter,
    profileCompleteFilter,
    activityFilter,
    xpTierFilter,
    labStatusFilter,
    subscriptionFilter,
    sortField,
    sortDirection,
  ]);

  // Paginated Subset
  const totalPages = Math.ceil(processedUsers.length / pageSize) || 1;
  const paginatedUsers = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return processedUsers.slice(start, start + pageSize);
  }, [processedUsers, currentPage, pageSize]);

  // Export to CSV Function
  const exportToCSV = () => {
    const headers = [
      "ID,Name,Email,Username,Verified,ProfileComplete,XP,Level,Streak,LabsCompleted,AIQueries,JoinedDate",
    ];
    const rows = processedUsers.map((u) =>
      [
        u._id,
        `"${u.name.replace(/"/g, '""')}"`,
        `"${u.email}"`,
        `"${u.username || ""}"`,
        u.emailVerified,
        u.profileSetupComplete,
        u.xp,
        u.level,
        u.streak,
        u.completedExperimentsCount,
        u.aiQueriesCount,
        u.createdAt ? new Date(u.createdAt).toISOString() : "",
      ].join(",")
    );

    const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `openlabs-users-export-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!isUnlocked) {
    return <AdminLockScreen />;
  }

  return (
    <main className="min-h-screen text-foreground py-10 px-4 sm:px-6 lg:px-8 bg-background">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-foreground flex items-center gap-3">
              <Users className="text-indigo-600" /> Platform User Telemetry
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              High-performance user management with multi-attribute filtering and instant sorting.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={exportToCSV}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold rounded-xl transition shadow-sm"
            >
              <Download size={14} /> Export CSV
            </button>
            <button
              onClick={() => fetchUsers()}
              disabled={loading}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-card hover:bg-accent border border-border text-foreground text-xs font-extrabold rounded-xl transition shadow-sm"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>
        </div>

        {/* Aggregated Telemetry Stats Cards */}
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-4">
            <div className="bg-card border border-border p-5 rounded-2xl shadow-sm space-y-1">
              <div className="flex items-center justify-between text-muted-foreground text-xs font-bold uppercase tracking-wider">
                <span>Total Users</span>
                <Users size={16} className="text-indigo-500" />
              </div>
              <p className="text-2xl font-black text-foreground">{stats.totalUsers}</p>
            </div>

            <div className="bg-card border border-border p-5 rounded-2xl shadow-sm space-y-1">
              <div className="flex items-center justify-between text-muted-foreground text-xs font-bold uppercase tracking-wider">
                <span>Verified</span>
                <CheckCircle2 size={16} className="text-emerald-500" />
              </div>
              <p className="text-2xl font-black text-foreground">{stats.verifiedUsers}</p>
            </div>

            <div className="bg-card border border-border p-5 rounded-2xl shadow-sm space-y-1">
              <div className="flex items-center justify-between text-muted-foreground text-xs font-bold uppercase tracking-wider">
                <span>Profiles Ready</span>
                <UserCheck size={16} className="text-purple-500" />
              </div>
              <p className="text-2xl font-black text-foreground">{stats.profileCompleted}</p>
            </div>

            <div className="bg-card border border-border p-5 rounded-2xl shadow-sm space-y-1">
              <div className="flex items-center justify-between text-muted-foreground text-xs font-bold uppercase tracking-wider">
                <span>Platform XP</span>
                <Zap size={16} className="text-amber-500" />
              </div>
              <p className="text-2xl font-black text-foreground">{stats.totalXpEarned.toLocaleString()}</p>
            </div>

            <div className="bg-card border border-border p-5 rounded-2xl shadow-sm space-y-1">
              <div className="flex items-center justify-between text-muted-foreground text-xs font-bold uppercase tracking-wider">
                <span>Labs Completed</span>
                <FlaskConical size={16} className="text-cyan-500" />
              </div>
              <p className="text-2xl font-black text-foreground">{stats.totalExperimentsCompleted}</p>
            </div>

            <div className="bg-card border border-border p-5 rounded-2xl shadow-sm space-y-1">
              <div className="flex items-center justify-between text-muted-foreground text-xs font-bold uppercase tracking-wider">
                <span>AI Assistant</span>
                <Bot size={16} className="text-pink-500" />
              </div>
              <p className="text-2xl font-black text-foreground">{stats.totalAiQueries}</p>
            </div>

            <div className="bg-card border border-amber-500/30 p-5 rounded-2xl shadow-sm space-y-1">
              <div className="flex items-center justify-between text-muted-foreground text-xs font-bold uppercase tracking-wider">
                <span>Scholars</span>
                <Crown size={16} className="text-amber-500" />
              </div>
              <p className="text-2xl font-black text-amber-500">{stats.activeSubscribers ?? 0}</p>
              <p className="text-[10px] font-bold text-muted-foreground">
                ₹{(stats.totalRevenueInr ?? 0).toLocaleString()} total
              </p>
            </div>
          </div>
        )}

        {/* Multi-attribute Filter & Sort Panel */}
        <div className="bg-card border border-border rounded-2xl p-5 space-y-4 shadow-sm">

          {/* Top Row: Instant Search & Reset */}
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
            <div className="relative w-full sm:w-96">
              <Search className="absolute left-3.5 top-3 text-muted-foreground" size={16} />
              <input
                type="text"
                placeholder="Search name, email, username, or bio..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full bg-muted border border-border rounded-xl pl-10 pr-4 py-2.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
              <span className="text-xs font-bold text-muted-foreground">
                Showing <strong className="text-foreground">{processedUsers.length}</strong> of {rawUsers.length} users
              </span>

              <button
                onClick={resetAllFilters}
                className="inline-flex items-center gap-1.5 px-3 py-2 bg-muted hover:bg-accent border border-border text-foreground text-xs font-bold rounded-xl transition"
              >
                <RotateCcw size={13} /> Reset Filters
              </button>
            </div>
          </div>

          {/* Bottom Row: Detailed Filter Dropdowns */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 pt-3 border-t border-border">

            {/* Email Verification Filter */}
            <div>
              <label className="text-[10px] font-extrabold uppercase text-muted-foreground block mb-1">
                Email Verification
              </label>
              <select
                value={verifiedFilter}
                onChange={(e) => {
                  setVerifiedFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full bg-muted border border-border rounded-xl px-3 py-2 text-xs font-bold text-foreground focus:outline-none cursor-pointer [&>option]:bg-card [&>option]:text-foreground [&>option]:dark:bg-slate-900 [&>option]:dark:text-slate-100"
              >
                <option value="all">All Verification</option>
                <option value="true">Verified Emails</option>
                <option value="false">Unverified Emails</option>
              </select>
            </div>

            {/* Profile Setup Filter */}
            <div>
              <label className="text-[10px] font-extrabold uppercase text-muted-foreground block mb-1">
                Profile Setup
              </label>
              <select
                value={profileCompleteFilter}
                onChange={(e) => {
                  setProfileCompleteFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full bg-muted border border-border rounded-xl px-3 py-2 text-xs font-bold text-foreground focus:outline-none cursor-pointer [&>option]:bg-card [&>option]:text-foreground [&>option]:dark:bg-slate-900 [&>option]:dark:text-slate-100"
              >
                <option value="all">All Setup Status</option>
                <option value="true">Setup Complete</option>
                <option value="false">Setup Incomplete</option>
              </select>
            </div>

            {/* Activity Filter */}
            <div>
              <label className="text-[10px] font-extrabold uppercase text-muted-foreground block mb-1">
                Activity Level
              </label>
              <select
                value={activityFilter}
                onChange={(e) => {
                  setActivityFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full bg-muted border border-border rounded-xl px-3 py-2 text-xs font-bold text-foreground focus:outline-none cursor-pointer [&>option]:bg-card [&>option]:text-foreground [&>option]:dark:bg-slate-900 [&>option]:dark:text-slate-100"
              >
                <option value="all">All Activity</option>
                <option value="active7">Active (Last 7 Days)</option>
                <option value="inactive30">Inactive (30+ Days)</option>
              </select>
            </div>

            {/* XP Tier Filter */}
            <div>
              <label className="text-[10px] font-extrabold uppercase text-muted-foreground block mb-1">
                XP Tier
              </label>
              <select
                value={xpTierFilter}
                onChange={(e) => {
                  setXpTierFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full bg-muted border border-border rounded-xl px-3 py-2 text-xs font-bold text-foreground focus:outline-none cursor-pointer [&>option]:bg-card [&>option]:text-foreground [&>option]:dark:bg-slate-900 [&>option]:dark:text-slate-100"
              >
                <option value="all">All XP Tiers</option>
                <option value="novice">Novice (&lt; 100 XP)</option>
                <option value="intermediate">Intermediate (100 - 1,000 XP)</option>
                <option value="expert">Expert (&gt; 1,000 XP)</option>
              </select>
            </div>

            {/* Lab Completion Status */}
            <div>
              <label className="text-[10px] font-extrabold uppercase text-muted-foreground block mb-1">
                Lab Activity
              </label>
              <select
                value={labStatusFilter}
                onChange={(e) => {
                  setLabStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full bg-muted border border-border rounded-xl px-3 py-2 text-xs font-bold text-foreground focus:outline-none cursor-pointer [&>option]:bg-card [&>option]:text-foreground [&>option]:dark:bg-slate-900 [&>option]:dark:text-slate-100"
              >
                <option value="all">All Lab Counts</option>
                <option value="hasCompleted">Completed ≥ 1 Lab</option>
                <option value="powerUser">Power Learners (≥ 5 Labs)</option>
                <option value="zero">Zero Labs Completed</option>
              </select>
            </div>

            {/* Scholar Pass Subscription Filter */}
            <div>
              <label className="text-[10px] font-extrabold uppercase text-muted-foreground block mb-1">
                Scholar Pass
              </label>
              <select
                value={subscriptionFilter}
                onChange={(e) => {
                  setSubscriptionFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full bg-muted border border-border rounded-xl px-3 py-2 text-xs font-bold text-foreground focus:outline-none cursor-pointer [&>option]:bg-card [&>option]:text-foreground [&>option]:dark:bg-slate-900 [&>option]:dark:text-slate-100"
              >
                <option value="all">All Plans</option>
                <option value="active">Paid Active</option>
                <option value="expired">Expired Paid</option>
                <option value="free">Free Tier</option>
              </select>
            </div>

          </div>
        </div>

        {/* Data Table */}
        <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-muted/70 border-b border-border text-[11px] font-extrabold text-muted-foreground uppercase tracking-wider select-none">

                  {/* Name Sort Header */}
                  <th
                    onClick={() => handleSortToggle("name")}
                    className="px-4 py-2.5 cursor-pointer hover:text-foreground transition"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>User</span>
                      {sortField === "name" ? (
                        sortDirection === "asc" ? <ArrowUp size={12} /> : <ArrowDown size={12} />
                      ) : (
                        <ArrowUpDown size={12} className="opacity-40" />
                      )}
                    </div>
                  </th>

                  {/* Verification Status */}
                  <th className="px-4 py-2.5">Status</th>

                  {/* Subscription Plan */}
                  <th className="px-4 py-2.5">Plan</th>

                  {/* XP & Level Sort Header */}
                  <th
                    onClick={() => handleSortToggle("xp")}
                    className="px-4 py-2.5 cursor-pointer hover:text-foreground transition"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>XP / Level</span>
                      {sortField === "xp" ? (
                        sortDirection === "asc" ? <ArrowUp size={12} /> : <ArrowDown size={12} />
                      ) : (
                        <ArrowUpDown size={12} className="opacity-40" />
                      )}
                    </div>
                  </th>

                  {/* Labs Completed Sort Header */}
                  <th
                    onClick={() => handleSortToggle("completedExperimentsCount")}
                    className="px-4 py-2.5 cursor-pointer hover:text-foreground transition"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Labs</span>
                      {sortField === "completedExperimentsCount" ? (
                        sortDirection === "asc" ? <ArrowUp size={12} /> : <ArrowDown size={12} />
                      ) : (
                        <ArrowUpDown size={12} className="opacity-40" />
                      )}
                    </div>
                  </th>

                  {/* AI Queries Sort Header */}
                  <th
                    onClick={() => handleSortToggle("aiQueriesCount")}
                    className="px-4 py-2.5 cursor-pointer hover:text-foreground transition"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>AI Queries</span>
                      {sortField === "aiQueriesCount" ? (
                        sortDirection === "asc" ? <ArrowUp size={12} /> : <ArrowDown size={12} />
                      ) : (
                        <ArrowUpDown size={12} className="opacity-40" />
                      )}
                    </div>
                  </th>

                  {/* Location Header */}
                  <th className="px-4 py-2.5">
                    <div className="flex items-center gap-1.5">
                      <Globe size={12} className="text-primary" />
                      <span>Location</span>
                    </div>
                  </th>

                  {/* Joined Date Sort Header */}
                  <th
                    onClick={() => handleSortToggle("createdAt")}
                    className="px-4 py-2.5 cursor-pointer hover:text-foreground transition"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Joined</span>
                      {sortField === "createdAt" ? (
                        sortDirection === "asc" ? <ArrowUp size={12} /> : <ArrowDown size={12} />
                      ) : (
                        <ArrowUpDown size={12} className="opacity-40" />
                      )}
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-xs">
                {paginatedUsers.map((user) => (
                  <tr
                    key={user._id}
                    onClick={() => fetchUserDetail(user._id)}
                    className="hover:bg-muted/50 transition-colors cursor-pointer group"
                    title="Click to view user details"
                  >

                    {/* User Profile Info */}
                    <td className="px-4 py-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-extrabold text-xs overflow-hidden shrink-0 shadow-sm">
                          {user.avatar ? (
                            <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                          ) : (
                            user.name.charAt(0).toUpperCase()
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="font-bold text-foreground flex items-center gap-1.5 flex-wrap leading-tight">
                            <span
                              className="group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors max-w-[150px] sm:max-w-[190px] truncate inline-block"
                              title={user.name}
                            >
                              {user.name}
                            </span>
                            {user.role === "admin" && (
                              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20 text-[9px] font-black uppercase shrink-0">
                                <Shield size={9} /> Admin
                              </span>
                            )}
                            {user.role === "moderator" && (
                              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 text-[9px] font-black uppercase shrink-0">
                                <Shield size={9} /> Mod
                              </span>
                            )}
                            {user.username && (
                              <span
                                className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/50 px-1.5 py-0.2 rounded border border-indigo-200 dark:border-indigo-800 max-w-[120px] truncate inline-block"
                                title={`@${user.username}`}
                              >
                                @{user.username}
                              </span>
                            )}
                          </div>
                          <div
                            className="text-[11px] text-muted-foreground font-mono flex items-center gap-1 max-w-[200px] truncate"
                            title={user.email}
                          >
                            <Mail size={10} className="shrink-0" />
                            <span className="truncate">{user.email}</span>
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Email Verification */}
                    <td className="px-4 py-2">
                      {user.emailVerified ? (
                        <span
                          className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 shadow-sm"
                          title="Email Verified"
                        >
                          <CheckCircle2 size={12} />
                        </span>
                      ) : (
                        <span
                          className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 shadow-sm"
                          title="Email Unverified / Pending"
                        >
                          <XCircle size={12} />
                        </span>
                      )}
                    </td>


                    {/* Scholar Pass Plan Badge */}
                    <td className="px-4 py-2 whitespace-nowrap">
                      {user.isPaidActive ? (
                        <span
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 text-[10px] font-black"
                          title={`Expires: ${user.subscription?.expiresAt ? new Date(user.subscription.expiresAt).toLocaleDateString() : "Active"}`}
                        >
                          <Crown size={10} />
                          <span>{user.subscription?.planId || "Scholar"}</span>
                        </span>
                      ) : (user.paidOrdersCount || 0) > 0 ||
                        user.subscription?.status === "expired" ||
                        user.subscription?.status === "cancelled" ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-muted text-muted-foreground border border-border text-[10px] font-bold">
                          {user.subscription?.status === "cancelled" ? "Revoked" : "Expired"}
                        </span>
                      ) : (
                        <span className="text-[10px] font-semibold text-muted-foreground/70">
                          Free
                        </span>
                      )}
                    </td>

                    {/* Gamification Stats */}
                    <td className="px-4 py-2">
                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-0.5 text-amber-500 font-bold text-xs">
                          <Zap size={12} /> {user.xp.toLocaleString()}
                        </div>
                        <div className="text-[11px] font-bold text-muted-foreground">
                          L{user.level}
                        </div>
                        {user.streak > 0 && (
                          <div className="flex items-center gap-0.5 text-orange-500 font-bold text-[11px]">
                            <Flame size={12} /> {user.streak}d
                          </div>
                        )}
                      </div>
                    </td>

                    {/* Labs Completed */}
                    <td className="px-4 py-2 text-xs font-bold text-foreground">
                      <span
                        className="px-2 py-0.5 rounded-md bg-muted border border-border text-[11px] font-mono"
                        title={`${user.completedExperimentsCount} Completed Labs`}
                      >
                        {user.completedExperimentsCount}
                      </span>
                    </td>


                    {/* AI Queries */}
                    <td className="px-4 py-2 text-xs font-bold text-pink-500">
                      <div className="flex items-center gap-1 text-[11px]">
                        <Bot size={12} /> {user.aiQueriesCount}
                      </div>
                    </td>

                    {/* Location Telemetry */}
                    <td className="px-4 py-2 whitespace-nowrap">
                      {user.location?.country ? (
                        <div className="space-y-0.5 leading-tight">
                          <div className="font-semibold text-foreground text-[11px] flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                            <span>
                              {user.location.city ? `${user.location.city}, ` : ""}{user.location.country}
                            </span>
                          </div>
                          <div className="text-[10px] text-muted-foreground font-mono flex items-center gap-1">
                            <span>{user.location.ip || user.location.timezone || "IP Recorded"}</span>
                          </div>
                        </div>
                      ) : (
                        <span className="text-[11px] text-muted-foreground/60 italic flex items-center gap-1">
                          <Clock size={10} /> Pending
                        </span>
                      )}
                    </td>

                    {/* Joined Date & Time */}
                    <td className="px-4 py-2 whitespace-nowrap font-mono text-[11px] text-muted-foreground">
                      {user.createdAt ? (
                        <div className="space-y-0.5 leading-tight">
                          <div className="font-bold text-foreground">
                            {new Date(user.createdAt).toLocaleDateString([], {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </div>
                          <div className="text-[10px] text-muted-foreground">
                            {new Date(user.createdAt).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                              hour12: true,
                            })}
                          </div>
                        </div>
                      ) : (
                        "N/A"
                      )}
                    </td>
                  </tr>
                ))}

                {paginatedUsers.length === 0 && !loading && (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-muted-foreground font-medium">
                      No users match your filters. Try resetting filters or adjusting search.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls Footer */}
          <div className="px-6 py-4 bg-muted/40 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-bold text-muted-foreground">
            <div className="flex items-center gap-2">
              <span>Rows per page:</span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="bg-card border border-border rounded-lg px-2 py-1 text-foreground font-bold focus:outline-none cursor-pointer [&>option]:bg-card [&>option]:text-foreground [&>option]:dark:bg-slate-900 [&>option]:dark:text-slate-100"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>

            <div className="flex items-center gap-4">
              <span>
                Page <strong className="text-foreground">{currentPage}</strong> of {totalPages}
              </span>
              <div className="flex items-center gap-1">
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1.5 bg-card hover:bg-accent border border-border rounded-lg text-foreground disabled:opacity-40 transition"
                >
                  Previous
                </button>
                <button
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="px-3 py-1.5 bg-card hover:bg-accent border border-border rounded-lg text-foreground disabled:opacity-40 transition"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Telemetry Modal */}
      {selectedUser && (
        <div
          onClick={() => setSelectedUser(null)}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-end cursor-pointer"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-card w-full max-w-2xl h-full overflow-y-auto border-l border-border p-4 sm:p-6 shadow-2xl space-y-6 animate-in slide-in-from-right duration-300 cursor-default"
          >

            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-black text-lg overflow-hidden flex-shrink-0">
                  {selectedUser.avatar ? (
                    <img src={selectedUser.avatar} alt={selectedUser.name} className="w-full h-full object-cover" />
                  ) : (
                    selectedUser.name.charAt(0).toUpperCase()
                  )}
                </div>
                <div>
                  <h2 className="text-xl font-black text-foreground">{selectedUser.name}</h2>
                  <p className="text-xs text-muted-foreground font-mono break-all">
                    ID: {selectedUser._id} • Joined {new Date(selectedUser.createdAt).toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" })} at {new Date(selectedUser.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true })}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSelectedUser(null)}
                className="p-2 hover:bg-muted rounded-full transition text-muted-foreground hover:text-foreground shrink-0"
              >
                <X size={20} />
              </button>
            </div>

            {loadingDetail ? (
              <div className="py-20 text-center text-muted-foreground font-bold flex flex-col items-center gap-2">
                <RefreshCw className="animate-spin text-indigo-500" size={24} />
                <span>Loading full telemetry data...</span>
              </div>
            ) : (
              <>
                {/* Core User Metadata Card */}
                <div className="bg-muted/50 border border-border p-4 rounded-2xl space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div>
                      <span className="text-muted-foreground font-bold uppercase tracking-wider block mb-0.5">Email</span>
                      <span className="font-mono text-foreground font-semibold break-all">{selectedUser.email}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground font-bold uppercase tracking-wider block mb-0.5">Username</span>
                      <span className="font-mono text-foreground font-semibold">
                        {selectedUser.username ? (
                          <a
                            href={getMainSiteHref(`/profile/${selectedUser.username}`)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1"
                          >
                            @{selectedUser.username}
                            <ExternalLink size={10} />
                          </a>
                        ) : (
                          "Unset"
                        )}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground font-bold uppercase tracking-wider block mb-0.5">Email Verification</span>
                      <span className={`font-semibold ${selectedUser.emailVerified ? "text-emerald-500" : "text-amber-500"}`}>
                        {selectedUser.emailVerified ? "Verified" : "Pending"}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground font-bold uppercase tracking-wider block mb-0.5">Profile Setup</span>
                      <span className={`font-semibold ${selectedUser.profileSetupComplete ? "text-emerald-500" : "text-amber-500"}`}>
                        {selectedUser.profileSetupComplete ? "Completed" : "Incomplete"}
                      </span>
                    </div>
                  </div>

                  {selectedUser.bio && (
                    <div className="pt-2 border-t border-border/50 text-xs">
                      <span className="text-muted-foreground font-bold uppercase tracking-wider block mb-1">Bio</span>
                      <p className="text-foreground italic">{selectedUser.bio}</p>
                    </div>
                  )}

                  {/* Role Control */}
                  <div className="pt-3 border-t border-border/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <span className="text-xs font-extrabold uppercase text-foreground block">Account Role</span>
                      <span className="text-[10px] text-muted-foreground">
                        {isAdmin ? "Change access level for this user" : "Role modification restricted to Administrators"}
                      </span>
                    </div>

                    {isAdmin ? (
                      <div className="flex items-center gap-2">
                        {updatingRole && <RefreshCw size={14} className="animate-spin text-primary" />}
                        <select
                          disabled={updatingRole}
                          value={selectedUser.role || "user"}
                          onChange={(e) => handleUpdateUserRole(selectedUser._id, e.target.value)}
                          className="px-3 py-1.5 text-xs font-bold rounded-xl border border-border bg-card text-foreground focus:ring-2 focus:ring-primary/20 focus:outline-none cursor-pointer [&>option]:bg-card [&>option]:text-foreground [&>option]:dark:bg-slate-900 [&>option]:dark:text-slate-100"
                        >
                          <option value="user">User (Student)</option>
                          <option value="moderator">Moderator</option>
                          <option value="admin">Administrator</option>
                        </select>
                      </div>
                    ) : (
                      <span className="px-2.5 py-1 rounded-lg bg-muted border border-border text-xs font-bold uppercase text-foreground">
                        {selectedUser.role || "user"}
                      </span>
                    )}
                  </div>
                </div>

                {/* Scholar Pass & Paid Membership Control */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-extrabold text-foreground uppercase tracking-wider flex items-center gap-2">
                      <Crown size={16} className="text-amber-500" /> Scholar Pass &amp; Payments
                    </h3>
                    {selectedUser.isPaidActive ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 text-[10px] font-black uppercase">
                        <Sparkles size={10} /> {selectedUser.subscription?.planName || "Active"}
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-full bg-muted text-muted-foreground border border-border text-[10px] font-bold uppercase">
                        Free Tier
                      </span>
                    )}
                  </div>

                  <div className="bg-card border border-border p-4 rounded-xl space-y-3 text-xs">
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      <div>
                        <span className="text-[10px] text-muted-foreground font-bold uppercase block">Plan</span>
                        <span className="font-bold text-foreground">
                          {selectedUser.subscription?.planName || "None"}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-muted-foreground font-bold uppercase block">Expires</span>
                        <span className="font-mono font-semibold text-foreground">
                          {selectedUser.subscription?.expiresAt
                            ? new Date(selectedUser.subscription.expiresAt).toLocaleDateString()
                            : "—"}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-muted-foreground font-bold uppercase block">Total Paid</span>
                        <span className="font-black text-emerald-600 dark:text-emerald-400">
                          ₹{(selectedUser.totalSpentInr || 0).toLocaleString()} ({selectedUser.paidOrdersCount || 0})
                        </span>
                      </div>
                    </div>

                    {isAdmin && (
                      <div className="pt-3 border-t border-border/60 space-y-2">
                        <span className="text-[10px] font-extrabold uppercase text-muted-foreground block">
                          Admin Scholar Pass Override {updatingSubscription ? "(Updating...)" : ""}
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            disabled={updatingSubscription}
                            onClick={() => handleUpdateSubscription(selectedUser._id, "grant_monthly")}
                            className="px-2.5 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-[11px] font-bold text-amber-600 dark:text-amber-400 transition disabled:opacity-50"
                          >
                            Grant Monthly (30d)
                          </button>
                          <button
                            type="button"
                            disabled={updatingSubscription}
                            onClick={() => handleUpdateSubscription(selectedUser._id, "grant_semester")}
                            className="px-2.5 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-[11px] font-bold text-amber-600 dark:text-amber-400 transition disabled:opacity-50"
                          >
                            Grant Semester (180d)
                          </button>
                          <button
                            type="button"
                            disabled={updatingSubscription}
                            onClick={() => handleUpdateSubscription(selectedUser._id, "grant_annual")}
                            className="px-2.5 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-[11px] font-bold text-amber-600 dark:text-amber-400 transition disabled:opacity-50"
                          >
                            Grant Annual (365d)
                          </button>
                          <button
                            type="button"
                            disabled={updatingSubscription}
                            onClick={() => handleUpdateSubscription(selectedUser._id, "extend_30d")}
                            className="px-2.5 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 transition disabled:opacity-50"
                          >
                            Extend +30d
                          </button>
                          <button
                            type="button"
                            disabled={updatingSubscription}
                            onClick={() => handleUpdateSubscription(selectedUser._id, "revoke")}
                            className="px-2.5 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-[11px] font-bold text-rose-600 dark:text-rose-400 transition disabled:opacity-50"
                          >
                            Revoke
                          </button>
                        </div>
                      </div>
                    )}

                    {selectedUser.paymentOrders && selectedUser.paymentOrders.length > 0 && (
                      <div className="pt-3 border-t border-border/60 space-y-1.5">
                        <span className="text-[10px] font-extrabold uppercase text-muted-foreground flex items-center gap-1">
                          <CreditCard size={11} /> Razorpay Orders ({selectedUser.paymentOrders.length})
                        </span>
                        <div className="space-y-1 max-h-32 overflow-y-auto">
                          {selectedUser.paymentOrders.slice().reverse().map((ord, idx) => (
                            <div
                              key={ord.orderId || idx}
                              className="p-2 rounded-lg bg-muted/40 border border-border/60 flex items-center justify-between text-[11px] font-mono"
                            >
                              <span className="font-bold text-foreground">
                                ₹
                                {(
                                  ord.amountInr ??
                                  (typeof ord.amountPaise === "number"
                                    ? Math.round(ord.amountPaise / 100)
                                    : 0)
                                ).toLocaleString("en-IN")}{" "}
                                ({ord.planId || "plan"})
                              </span>
                              <span
                                className={
                                  ord.status === "paid"
                                    ? "text-emerald-500 font-bold"
                                    : "text-muted-foreground flex items-center gap-2"
                                }
                              >
                                <span>
                                  {ord.status || "created"} &bull;{" "}
                                  {ord.paidAt || ord.createdAt
                                    ? new Date(ord.paidAt || ord.createdAt || "").toLocaleDateString()
                                    : "N/A"}
                                </span>
                                {isAdmin && ord.status !== "paid" && ord.orderId && (
                                  <button
                                    type="button"
                                    disabled={updatingSubscription}
                                    onClick={() => handleReconcileOrder(selectedUser._id, ord.orderId!)}
                                    className="px-2 py-0.5 rounded bg-primary/10 hover:bg-primary/20 text-primary border border-primary/25 text-[10px] font-bold transition disabled:opacity-50"
                                  >
                                    Reconcile
                                  </button>
                                )}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Geolocation & Session Telemetry */}
                <div className="space-y-3">
                  <h3 className="text-sm font-extrabold text-foreground uppercase tracking-wider flex items-center gap-2">
                    <Globe size={16} className="text-primary" /> Geolocation & Network Telemetry
                  </h3>

                  <div className="bg-card border border-border p-4 rounded-xl space-y-3">
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                      <div>
                        <span className="text-muted-foreground font-bold uppercase tracking-wider block mb-0.5">Country</span>
                        <span className="font-semibold text-foreground">
                          {selectedUser.location?.country || "Unknown"}
                          {selectedUser.location?.countryCode ? ` (${selectedUser.location.countryCode})` : ""}
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground font-bold uppercase tracking-wider block mb-0.5">City / Region</span>
                        <span className="font-semibold text-foreground">
                          {selectedUser.location?.city || "Unresolved"}
                          {selectedUser.location?.region ? `, ${selectedUser.location.region}` : ""}
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground font-bold uppercase tracking-wider block mb-0.5">IP Address</span>
                        <span className="font-mono text-foreground font-semibold">
                          {selectedUser.location?.ip || "127.0.0.1"}
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground font-bold uppercase tracking-wider block mb-0.5">Timezone</span>
                        <span className="font-mono text-foreground font-semibold">
                          {selectedUser.location?.timezone || "N/A"}
                        </span>
                      </div>
                      <div className="col-span-2">
                        <span className="text-muted-foreground font-bold uppercase tracking-wider block mb-0.5">Last Location Update</span>
                        <span className="text-muted-foreground font-mono">
                          {selectedUser.location?.lastUpdated
                            ? new Date(selectedUser.location.lastUpdated).toLocaleString()
                            : "Recorded on session"}
                        </span>
                      </div>
                    </div>

                    {/* Recent Login History */}
                    {selectedUser.loginHistory && selectedUser.loginHistory.length > 0 && (
                      <div className="pt-3 border-t border-border/50 space-y-2">
                        <span className="text-[10px] font-extrabold uppercase text-muted-foreground tracking-wider block">
                          Recent Login Sessions ({selectedUser.loginHistory.length})
                        </span>
                        <div className="space-y-1.5 max-h-32 overflow-y-auto">
                          {selectedUser.loginHistory.slice().reverse().map((login, idx) => (
                            <div
                              key={idx}
                              className="p-2 rounded-lg bg-muted/50 border border-border text-[11px] flex items-center justify-between font-mono"
                            >
                              <div className="flex items-center gap-2">
                                <MapPin size={12} className="text-emerald-500 shrink-0" />
                                <span className="font-semibold text-foreground">
                                  {login.city ? `${login.city}, ` : ""}{login.country || "IP Session"}
                                </span>
                                <span className="text-muted-foreground">({login.ip})</span>
                              </div>
                              <span className="text-muted-foreground">
                                {login.timestamp ? new Date(login.timestamp).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) : "Recent"}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Gamification Cockpit */}
                <div className="space-y-3">
                  <h3 className="text-sm font-extrabold text-foreground uppercase tracking-wider flex items-center gap-2">
                    <Zap size={16} className="text-amber-500" /> Gamification & Telemetry
                  </h3>

                  <div className="grid grid-cols-4 gap-3 text-center">
                    <div className="bg-card border border-border p-3 rounded-xl">
                      <span className="text-[10px] text-muted-foreground font-bold uppercase">XP</span>
                      <p className="text-base font-black text-amber-500">{selectedUser.xp || 0}</p>
                    </div>
                    <div className="bg-card border border-border p-3 rounded-xl">
                      <span className="text-[10px] text-muted-foreground font-bold uppercase">Level</span>
                      <p className="text-base font-black text-indigo-500">{selectedUser.level || 1}</p>
                    </div>
                    <div className="bg-card border border-border p-3 rounded-xl">
                      <span className="text-[10px] text-muted-foreground font-bold uppercase">Streak (Max)</span>
                      <p className="text-base font-black text-orange-500">
                        {selectedUser.streak || 0}d{" "}
                        <span className="text-[10px] text-amber-500 font-semibold block">
                          Best: {selectedUser.highestStreak || selectedUser.streak || 0}d
                        </span>
                      </p>
                    </div>

                    <div className="bg-card border border-border p-3 rounded-xl">
                      <span className="text-[10px] text-muted-foreground font-bold uppercase">AI Queries</span>
                      <p className="text-base font-black text-pink-500">{selectedUser.aiQueriesCount || 0}</p>
                    </div>
                  </div>
                </div>

                {/* Completed Experiments Log */}
                <div className="space-y-3">
                  <h3 className="text-sm font-extrabold text-foreground uppercase tracking-wider flex items-center gap-2">
                    <FlaskConical size={16} className="text-cyan-500" /> Completed Experiments ({selectedUser.completedExperiments?.length || 0})
                  </h3>

                  <div className="bg-card border border-border rounded-xl overflow-hidden max-h-56 overflow-y-auto">
                    {selectedUser.completedExperiments && selectedUser.completedExperiments.length > 0 ? (
                      <table className="w-full text-left text-xs">
                        <thead className="bg-muted text-muted-foreground uppercase font-bold text-[10px]">
                          <tr>
                            <th className="px-3 py-2">Lab ID</th>
                            <th className="px-3 py-2">Subject</th>
                            <th className="px-3 py-2">XP</th>
                            <th className="px-3 py-2">Visits</th>
                            <th className="px-3 py-2">Completed</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                          {selectedUser.completedExperiments.map((exp, idx) => (
                            <tr key={idx} className="hover:bg-muted/40 font-mono">
                              <td className="px-3 py-2 font-bold text-foreground">{exp.experimentId}</td>
                              <td className="px-3 py-2 capitalize">{exp.subject}</td>
                              <td className="px-3 py-2 text-amber-500 font-bold">+{exp.xpEarned || 0}</td>
                              <td className="px-3 py-2">{exp.timesVisited || 1}</td>
                              <td className="px-3 py-2 text-muted-foreground">
                                {exp.completedAt ? new Date(exp.completedAt).toLocaleDateString() : "N/A"}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    ) : (
                      <p className="p-4 text-center text-xs text-muted-foreground italic">
                        No experiments completed yet.
                      </p>
                    )}
                  </div>
                </div>

                {/* Subject Progress breakdown */}
                {selectedUser.subjectProgress && selectedUser.subjectProgress.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="text-sm font-extrabold text-foreground uppercase tracking-wider flex items-center gap-2">
                      <TrendingUp size={16} className="text-emerald-500" /> Subject Mastery Breakdown
                    </h3>
                    <div className="grid grid-cols-2 gap-3">
                      {selectedUser.subjectProgress.map((sp) => (
                        <div key={sp.subject} className="bg-muted/40 border border-border p-3 rounded-xl space-y-1">
                          <div className="flex justify-between items-center text-xs font-extrabold capitalize text-foreground">
                            <span>{sp.subject}</span>
                            <span className="text-indigo-500">Lvl {sp.level}</span>
                          </div>
                          <div className="flex justify-between items-center text-[10px] text-muted-foreground font-mono">
                            <span>{sp.xp} XP</span>
                            <span>{sp.experimentsCompleted} Labs Completed</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Earned Badges */}
                {selectedUser.badges && selectedUser.badges.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="text-sm font-extrabold text-foreground uppercase tracking-wider flex items-center gap-2">
                      <Award size={16} className="text-purple-500" /> Earned Badges ({selectedUser.badges.length})
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedUser.badges.map((b) => (
                        <span
                          key={b.id}
                          className="inline-flex items-center gap-1.5 px-3 py-1 bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 rounded-full text-xs font-bold"
                        >
                          <Award size={12} /> {b.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Danger Zone */}
                <div className="pt-6 border-t border-border space-y-3">
                  <h3 className="text-xs font-bold text-red-500 uppercase tracking-wider flex items-center gap-1">
                    <Shield size={14} /> Admin Danger Zone
                  </h3>
                  {isAdmin ? (
                    <button
                      onClick={() => handleDeleteUser(selectedUser._id, selectedUser.name)}
                      className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs rounded-xl transition shadow-sm flex items-center justify-center gap-2"
                    >
                      <Trash2 size={16} /> Permanently Delete User Account
                    </button>
                  ) : (
                    <div className="p-3 rounded-xl bg-muted/40 border border-border text-xs text-muted-foreground flex items-center justify-between">
                      <span>Account deletion is restricted to Administrators</span>
                      <span className="px-2 py-0.5 rounded bg-muted text-[10px] font-bold uppercase border border-border">
                        Moderator Clearance
                      </span>
                    </div>
                  )}
                </div>
              </>
            )}

          </div>
        </div>
      )}
    </main>
  );
}
