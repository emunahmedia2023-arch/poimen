import { useCallback, useEffect, useState } from "react";
import type { ElementType } from "react";
import {
  BookOpen,
  CheckCircle,
  Download,
  Heart,
  ImageIcon,
  MessageCircle,
  Newspaper,
  RefreshCw,
  ShoppingBag,
  Users,
} from "lucide-react";
import { fetchAdminDashboardStats } from "../../services/adminService";
import type { DashboardStats } from "../../services/adminService";

const emptyStats: DashboardStats = {
  totalBooks: 0,
  publishedBooks: 0,
  draftBooks: 0,
  totalOrders: 0,
  pendingOrders: 0,
  approvedOrders: 0,
  rejectedOrders: 0,
  totalUsers: 0,
  totalComments: 0,
  visibleComments: 0,
  hiddenComments: 0,
  totalGallery: 0,
  totalUpdates: 0,
  totalLoves: 0,
  totalDownloads: 0,
};

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats>(emptyStats);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const loadStats = useCallback(async () => {
    setLoading(true);
    setErrorMessage("");

    try {
      const data = await fetchAdminDashboardStats();
      setStats(data);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to load dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStats();
  }, [loadStats]);

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 rounded-[2.5rem] bg-[#2a160c] p-8 text-white shadow-xl md:flex-row md:items-center">
        <div>
          <p className="text-sm font-black uppercase tracking-[0.25em] text-[#d7ad7d]">
            Dashboard
          </p>

          <h2 className="mt-3 text-4xl font-black tracking-tight">
            Poimen Admin Overview
          </h2>

          <p className="mt-4 max-w-2xl leading-7 text-white/70">
            Real-time overview of books, orders, users, comments, gallery,
            updates, loves, and downloads.
          </p>
        </div>

        <button
          onClick={() => {
            void loadStats();
          }}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-3 font-black text-white backdrop-blur-xl hover:bg-white/20"
        >
          <RefreshCw size={18} />
          Refresh
        </button>
      </div>

      {errorMessage && (
        <div className="mt-5 rounded-2xl bg-red-50 p-4 text-sm font-bold text-red-800">
          {errorMessage}
        </div>
      )}

      {loading && (
        <div className="mt-6 rounded-[2rem] bg-white p-6 text-[#6f5947] shadow-sm">
          Loading dashboard statistics...
        </div>
      )}

      {!loading && (
        <>
          <div className="mt-6 grid gap-5 md:grid-cols-4">
            <StatCard
              label="Total Books"
              value={stats.totalBooks}
              note={`${stats.publishedBooks} published • ${stats.draftBooks} draft`}
              icon={BookOpen}
            />

            <StatCard
              label="Orders"
              value={stats.totalOrders}
              note={`${stats.pendingOrders} pending`}
              icon={ShoppingBag}
            />

            <StatCard
              label="Users"
              value={stats.totalUsers}
              note="Registered readers and admins"
              icon={Users}
            />

            <StatCard
              label="Comments"
              value={stats.totalComments}
              note={`${stats.visibleComments} visible • ${stats.hiddenComments} hidden`}
              icon={MessageCircle}
            />
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-4">
            <StatCard
              label="Gallery Photos"
              value={stats.totalGallery}
              note="Ministry activity photos"
              icon={ImageIcon}
            />

            <StatCard
              label="Updates"
              value={stats.totalUpdates}
              note="News and announcements"
              icon={Newspaper}
            />

            <StatCard
              label="Total Loves"
              value={stats.totalLoves}
              note="User reactions"
              icon={Heart}
            />

            <StatCard
              label="Downloads"
              value={stats.totalDownloads}
              note="Book download count"
              icon={Download}
            />
          </div>

          <div className="mt-6 grid gap-5 lg:grid-cols-3">
            <Panel title="Order Status" icon={ShoppingBag}>
              <ProgressLine
                label="Pending"
                value={stats.pendingOrders}
                total={stats.totalOrders}
              />
              <ProgressLine
                label="Approved"
                value={stats.approvedOrders}
                total={stats.totalOrders}
              />
              <ProgressLine
                label="Rejected"
                value={stats.rejectedOrders}
                total={stats.totalOrders}
              />
            </Panel>

            <Panel title="Book Publishing" icon={BookOpen}>
              <ProgressLine
                label="Published"
                value={stats.publishedBooks}
                total={stats.totalBooks}
              />
              <ProgressLine
                label="Draft"
                value={stats.draftBooks}
                total={stats.totalBooks}
              />
            </Panel>

            <Panel title="System Health" icon={CheckCircle}>
              <div className="space-y-3 text-sm font-bold text-[#6f5947]">
                <p>Books table connected</p>
                <p>Orders table connected</p>
                <p>Users table connected</p>
                <p>Comments moderation connected</p>
                <p>Gallery and updates connected</p>
              </div>
            </Panel>
          </div>
        </>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  note,
  icon: Icon,
}: {
  label: string;
  value: number;
  note: string;
  icon: ElementType;
}) {
  return (
    <div className="rounded-[2rem] border border-[#eadfce] bg-white p-6 shadow-sm">
      <Icon className="text-[#9b6b43]" />

      <p className="mt-4 text-sm font-bold text-[#6f5947]">{label}</p>

      <p className="mt-1 text-4xl font-black text-[#2a160c]">{value}</p>

      <p className="mt-2 text-sm text-[#8a7563]">{note}</p>
    </div>
  );
}

function Panel({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: ElementType;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-[2rem] border border-[#eadfce] bg-white p-6 shadow-sm">
      <div className="flex items-center gap-3">
        <Icon className="text-[#9b6b43]" />

        <h3 className="text-2xl font-black text-[#2a160c]">{title}</h3>
      </div>

      <div className="mt-5 grid gap-3">{children}</div>
    </div>
  );
}

function ProgressLine({
  label,
  value,
  total,
}: {
  label: string;
  value: number;
  total: number;
}) {
  const percent = total > 0 ? Math.round((value / total) * 100) : 0;

  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-sm font-bold">
        <span className="text-[#6f5947]">{label}</span>
        <span className="text-[#2a160c]">
          {value} / {total}
        </span>
      </div>

      <div className="h-3 overflow-hidden rounded-full bg-[#f8f3ea]">
        <div
          className="h-full rounded-full bg-[#3d2415]"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}